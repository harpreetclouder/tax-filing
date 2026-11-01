# Spec: Form 26AS Extraction

## Status

READY

Labeled 26AS TDS rows; reuse `TDS`. TAN on the row feeds `004`. No kind split. Layout: labeled text like `003` (no invented official XML map).

Tasks may be created. Production code only after a task file and its plan exist.

## Summary

Classify Form 26AS and extract labeled TDS (and AY, deductors) as evidence-backed TaxFact candidates. Rules first, tiny LLM last. Not the tax engine. Not reconciliation.

## Problem

PRODUCT_PLAN §56 requires 26AS in the V1 upload set. `002` only reserves `FORM_26AS`. `004` needs 26AS TDS facts to disagree with Form 16 TDS without averaging.

## Goals

- Classify 26AS vs not. Guessing is forbidden (`UNKNOWN`).
- Extract labeled TDS rows/totals as stated; do not net or recompute.
- Candidates only; Evidence per field; `001-review-policy`.
- Preserve per-deductor rows when the document shows them (do not collapse into one TDS unless a single labeled total is the only figure).

## Non-Goals

- AIS extraction (`008`)
- Form 16 (`003`)
- Challans / advance tax as tax-engine inputs (later if `001` adds kinds)
- Mapping section codes (194C, etc.) to ITR schedules without pinned official 26AS layout
- Reconciliation (`004`)
- Tax / ITR / filing
- Portal scrape

## Current Behavior

`FORM_26AS` is a reserved `DocumentType`. `003` treats 26AS as a negative Form 16 fixture. No extractor.

## Proposed Behavior

Input: `002` Document (typically PDF; synthetic fixtures).

Output: `Form26AsExtractionResult` (classification, evidence, candidates, policy decisions).

### Classifier

Rules: “Form 26AS” / tax credit statement language, Part structure if present. LLM only on `UNCERTAIN`.

### Field list (V1)

| Kind | What to extract | If missing |
|---|---|---|
| `ASSESSMENT_YEAR` | AY as printed | `UNKNOWN` |
| `TDS` | Each labeled TDS amount (salary TDS and other TDS **as separate facts** if the document separates them) | `UNKNOWN` |
| `EMPLOYER` | Deductor name + TAN when printed on that row | `UNKNOWN` |

Do not invent a `TDS_NON_SALARY` kind. Non-salary TDS rows still emit `TDS` with evidence showing the row label. Skip only when the line is not labeled as TDS (`skipped_unsupported_section`).

Amounts → integer paise. Do not sum Part A + Part B in code unless a single labeled grand total exists.

### Parser cascade

Same as `003` / `008`. PDF native text first. No whole-PDF LLM. No real 26AS in git.

## User Flow

Document on case → classify → extract → candidates → `004` can conflict with Form 16 TDS.

## Architecture

```text
002 Document
    → classify
    → extract labeled TDS/AY/deductor
    → Evidence + TaxFact candidates
    → 001-review-policy
```

## Domain Model Impact

Uses `TDS`, `ASSESSMENT_YEAR`, `EMPLOYER`. May require a later `001` kind split for salary vs non-salary TDS (open).

## API Impact

No HTTP API. `extractForm26As(document) -> Form26AsExtractionResult`.

## Database Impact

None in this spec.

## AI Impact

Optional per-field LLM after rules. Schema-validate. Abstain.

## Tax Impact

No tax-rule changes. TDS facts are credits, not income (`001`).

## Security & Privacy

Lane A: 26AS contains PAN, TAN, amounts. Never log those, PDF text, or prompts. Synthetic PAN-shaped fixtures only. No Aadhaar.

Lane B: Deferred — encryption, RBAC, DPDP, retention, OCR/LLM processors (`000`, `security-guardrails.md`). Not N/A.

Waiver: none.

## Failure Modes

| Failure | Required behavior |
|---|---|
| Not 26AS | Do not extract as 26AS |
| Scanned unreadable | UNKNOWN / NEEDS_REVIEW |
| Multiple rows, ambiguous total | Do not pick a total; emit rows or UNKNOWN |
| Invented section mapping | Forbidden |

## Edge Cases

- Revised 26AS
- Zero TDS (amount `0` vs missing `UNKNOWN`)
- TAN present without amount
- Salary vs non-salary parts

## Observability

`caseId`, `documentId`, row count (not amounts), failure class. No PAN/TAN in logs.

## Acceptance Criteria

- [ ] 26AS classified on synthetic fixtures.
- [ ] Form 16 / AIS not extracted as 26AS.
- [ ] Labeled TDS → paise candidates with Evidence.
- [ ] Missing TDS → `UNKNOWN`.
- [ ] No silent sum of unlabeled parts.
- [ ] No `ACCEPTED`.
- [ ] No tax/ITR/filing.
- [ ] Logs omit PAN, TAN, amounts, evidence text.

## Test Strategy

### Unit Tests

Classifier, row vs total, UNKNOWN, paise, zero vs missing.

### Integration Tests

Fixture PDF/pages; tax engine not called.

### Regression Tests

Pinned layout golden set when official sample structure is copied.

### Security Tests

Redacted fixtures; log redaction.

### AI Evaluation

No hallucinated deductors or amounts.

## Rollout / Migration

After `002`/`003` exist.

## Open Questions

None critical. TCS/challan parts remain skipped.

## Dependencies

- `001`, `001e`, `001r`, `002`, `004`
- `000` Lane B

## Related ADRs

`0001`–`0003` Accepted. `ADR: none`.

## Implementation Tasks

After READY only:

1. `009-01` Classification + negatives
2. `009-02` Labeled TDS rows + Evidence
3. `009-03` AY / deductor
4. `009-04` No-sum / no-ACCEPTED tests
5. `009-05` Log redaction
