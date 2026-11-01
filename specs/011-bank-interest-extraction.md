# Spec: Bank Interest Extraction

## Status

COMPLETED

V1 extracts **interest certificates** only (`INTEREST_CERTIFICATE`). Kind `BANK_INTEREST` is in `001`. `BANK_STATEMENT` stays reserved on `002`. Labeled totals only. TDS-on-interest out of this bar. ADR: none.

Tasks may be created. Production code only after a task file and its plan exist.

## Summary

Extract **labeled bank interest** (other sources) from interest certificates or bank-statement exports into evidence-backed candidates. CSV/PDF parsed in code first. Not refund bank account (`012`). Not AIS (`008`).

## Problem

PRODUCT_PLAN V1 salaried scope includes bank interest. `002` explicitly does not extract bank statements. `001` first slice has no interest kind. ITR-1 has other-sources interest fields that `006` cannot fill without facts.

## Goals

- Extend `002` `DocumentType` with `INTEREST_CERTIFICATE` and reserved `BANK_STATEMENT`.
- `001` kind `BANK_INTEREST` (category `INCOME`, head `OTHER_SOURCES`).
- Extract labeled interest credited for the previous year / as printed. Do not annualize by multiplying months.
- Candidates + Evidence; never `ACCEPTED` from extraction.
- Parser cascade: CSV columns in code; PDF native text; OCR if scanned; per-field LLM last. Never whole-file LLM.

## Non-Goals

- Refund IFSC/account (`012`)
- Full bank-statement bookkeeping / P&L
- AIS interest lines (`008` skip; later merge via `004`)
- Dividend, broker CG, salary slips
- Tax calculation of OS income
- Logging full account numbers (Lane A)

## Current Behavior

No bank types in `002` enum. No interest kind in `001`. No extractor.

## Proposed Behavior

Input: Document typed `INTEREST_CERTIFICATE` or `BANK_STATEMENT` after classification.

Output: `BankInterestExtractionResult`.

### Classifier

Rules: “interest certificate”, Form 16A interest, bank statement interest column headers. Uncertain → `UNKNOWN`, not BANK_STATEMENT.

### Field list (V1)

| Kind | What to extract | If missing |
|---|---|---|
| `ASSESSMENT_YEAR` or previous-year label as printed | Map to case AY only as data; conflict retained | `UNKNOWN` |
| `BANK_INTEREST` | Labeled interest amount for the period | `UNKNOWN` |

Do not extract running balance, salary credits, or card spends as interest.

Multiple accounts → multiple `BANK_INTEREST` facts. Do not sum across banks unless a labeled total exists on **one** certificate.

Account number on a statement: **do not** copy full account onto the TaxFact. Refund account is `012`.

### Paise

ADR-0001. Whole rupees in CSV × 100.

## User Flow

Upload certificate/statement (later UX) → classify → extract interest candidates → user/`004` → `005` if ACCEPTED.

## Architecture

```text
002 Document (new types)
    → classify
    → CSV/PDF parse
    → BANK_INTEREST candidates + Evidence
    → 001-review-policy
```

## Domain Model Impact

Requires `001` kind catalog extension and `002` enum extension. Does not introduce filing.

## API Impact

No HTTP API. `extractBankInterest(document)`.

## Database Impact

None now.

## AI Impact

Optional per-field LLM. CSV must not go to LLM as a whole file.

## Tax Impact

No slabs. Interest is income under s. 14 other sources **once `001` says so**. Engine treatment is `005` (sections 80TTA/TTB etc. **must not be invented here**).

## Security & Privacy

Lane A: never log full account numbers, IFSC, PAN, statement text, amounts. Fixtures: masked accounts (`XXXX1234`). No Aadhaar.

Lane B: encryption, RBAC, DPDP, processors — deferred (`000`). Not N/A.

Waiver: none.

## Failure Modes

| Failure | Required behavior |
|---|---|
| Statement with no interest label | `UNKNOWN`, not guess from cashflow |
| CSV unknown headers | UNKNOWN / NEEDS_REVIEW; do not invent mapping |
| Password PDF | Fail closed |

## Edge Cases

- TDS on interest printed on certificate (could be `TDS` fact — open)
- FD vs savings interest (one kind in V1 unless labeled separately and `001` splits)
- Joint account names

## Observability

`caseId`, `documentId`, documentType, parse path (`csv`/`pdf`/`ocr`). No account numbers.

## Acceptance Criteria

- [x] `002` contains the two new types before implementation tasks.
- [x] `BANK_INTEREST` exists in `001` before implementation tasks.
- [x] Labeled interest → paise candidates with Evidence.
- [x] Unlabeled statements do not invent interest.
- [x] No full account number on TaxFact or in logs.
- [x] No `ACCEPTED` from extraction.
- [x] No whole-file LLM.
- [x] No tax-rule invention (80TTA etc.).

## Test Strategy

### Unit Tests

CSV header map (once pinned), UNKNOWN, paise, masking.

### Integration Tests

Fixture CSV/PDF; no tax engine.

### Regression Tests

Synthetic golden interest amounts.

### Security Tests

No full account in logs/diffs.

### AI Evaluation

No hallucinated interest from spend lines.

## Rollout / Migration

`001`/`002` catalog already lists the kind and types.

## Open Questions

None critical. CSV column maps are fixture-defined in tasks, not unofficial bank layouts.

## Dependencies

- `001`, `002`, `003` cascade
- `004` / `005` later

## Related ADRs

`0001`–`0003`. `ADR: none`.

## Implementation Tasks

After READY only:

1. `011-01` Classifier (`INTEREST_CERTIFICATE`)
2. `011-02` Labeled interest + Evidence
3. `011-03` CSV code parse for certificate-shaped fixtures
4. `011-04` Masking and log tests
