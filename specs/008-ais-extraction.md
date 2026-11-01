# Spec: AIS Extraction

## Status

READY

READY bar matches `003`: labeled totals, rules first, no official AIS JSON pin required. Reuse `SALARY_GROSS` / `TDS` (not new kinds). Per-TAN TDS rows when TAN is labeled.

Tasks may be created. Production code only after a task file and its plan exist.

## Summary

Classify an AIS document and extract labeled, evidence-backed TaxFact candidates (assessment year, salary-like employment income, TDS). Same cascade as `003`: rules first, tiny LLM last. Do not calculate tax. Do not reconcile (that is `004`).

## Problem

PRODUCT_PLAN §56 V1 loop requires Form 16 **and** AIS. `002` reserves `DocumentType.AIS` for negative tests only. Without this spec, `004` cannot compare Form 16 salary/TDS to AIS.

## Goals

- Classify AIS vs not-AIS. Insufficient signals → `UNKNOWN` (not AIS).
- Extract labeled values only. Do not sum AIS parts into a new total (that is calculation).
- Emit `CANDIDATE` / `UNKNOWN` / `NEEDS_REVIEW` only. Never `ACCEPTED`.
- One Evidence row per field attempted (`001-evidence`).
- Run `001-review-policy`. Conflicts with Form 16 are retained for `004`.

## Non-Goals

- Form 16 extraction (`003`)
- Form 26AS extraction (`009`)
- Bank interest (`011`)
- Dividend, SFT, capital-gains AIS parts (later specs + `001` kind catalog)
- Reconciliation winner (`004`)
- Tax engine / ITR / filing
- Official portal scrape or logged-in AIS download
- Inventing an official AIS JSON schema. Fixtures are synthetic labeled totals.

## Current Behavior

`002` enum includes `AIS`. `003` uses AIS fixtures as **negatives**. No AIS extractor. First-slice kinds in `001` are `SALARY_GROSS`, `TDS`, `ASSESSMENT_YEAR`, `EMPLOYER`.

## Proposed Behavior

Input: `002` Document (PDF, JSON, or CSV fixture). Synthetic data only.

Output: `AisExtractionResult` (same shape as Form 16 result: classification, evidence, fact candidates, policy decisions).

### Classifier

Rules baseline required (title/language “Annual Information Statement” / AIS structure). LLM only if rules return `UNCERTAIN`, structured output + schema. Malformed model JSON → `UNKNOWN`.

### Field list (V1)

Do not invent AIS box numbers. Extract **labeled** values when present.

| Kind | What to extract | If missing |
|---|---|---|
| `ASSESSMENT_YEAR` | AY printed / in file metadata matching `YYYY-YY` | `UNKNOWN` |
| `SALARY_GROSS` | Amount labeled as salary / employment income for the year | `UNKNOWN` |
| `TDS` | Amount labeled as TDS related to that salary/employment | `UNKNOWN` |
| `EMPLOYER` | Deductor/employer name and TAN if labeled next to that income | `UNKNOWN` name |

Amounts → `amountMinor` paise (ADR-0001). No IEEE float.

Other AIS sections (interest, dividend, SFT, property, CG) are **ignored** in this spec (no guessed kinds). Record a non-PII skip class in logs (`skipped_unsupported_section`), not the section payload.

Multiple salary/TDS rows: multiple facts. Do not merge.

### Parser cascade (locked with `003`)

1. Classify with rules.
2. Native text/tables/JSON/CSV **code parse**.
3. OCR only if scanned PDF and native text empty.
4. Per-field LLM crop + schema if still UNCERTAIN.
5. Never dump the whole AIS file into one LLM call.

CSV/JSON: parse in code. Do not send full files to an LLM.

## User Flow

1. AIS document associated with a TaxCase.
2. Classify → extract → evidence → review-policy.
3. Facts sit as candidates until `004` / human accept.

## Architecture

```text
002 Document (type AIS or UNKNOWN)
    → classify (rules, optional LLM)
    → structured extraction
    → schema validation
    → Evidence
    → TaxFact candidates
    → 001-review-policy
```

## Domain Model Impact

Uses existing `001` kinds. Does not add CG/interest kinds. Does not change ITR or filing.

## API Impact

No HTTP API. Domain function: `extractAis(document) -> AisExtractionResult`.

## Database Impact

No database schema in this spec.

## AI Impact

Same contract as `003`: optional LLM, versions on Evidence, no unchecked `JSON.parse`, abstention required.

## Tax Impact

No tax-rule changes. AY is an extracted fact; do not overwrite `TaxCase.assessmentYear`.

## Security & Privacy

Lane A: AIS is taxpayer data. Never log PAN, document bytes, evidence text, raw prompts, TAN, or amounts. Synthetic fixtures only. No Aadhaar fields.

Lane B: Encryption, RBAC, DPDP, retention, processor (OCR/LLM) — deferred (`docs/architecture/security-guardrails.md`, `000-security-privacy`). Not N/A.

Waiver: none.

## Failure Modes

| Failure | Required behavior |
|---|---|
| Not AIS | Do not extract as AIS |
| Malformed file | Record failure; no crash |
| Missing labeled salary | `UNKNOWN` for that kind |
| No labeled salary/TDS | UNKNOWN for that kind |
| Model JSON invalid | Reject; fallback or UNKNOWN |

## Edge Cases

- AIS JSON vs PDF vs CSV
- Password-protected PDF (fail closed; do not guess)
- Partial year / revised AIS
- Amounts already whole rupees in file (×100 paise)
- Two AIS files on one case

## Observability

Log `caseId`, `documentId`, classification, skip class, model/prompt version. No PII.

## Acceptance Criteria

- [ ] AIS classified as `AIS` by rules baseline on synthetic fixtures.
- [ ] Form 16 / 26AS fixtures are not extracted as AIS.
- [ ] Labeled salary and TDS become integer paise when present.
- [ ] Missing labels → `UNKNOWN`.
- [ ] No `ACCEPTED` from this layer.
- [ ] No tax/ITR/filing.
- [ ] Unsupported AIS sections are skipped, not guessed as new kinds.
- [ ] Whole-file LLM dump forbidden (test or review).
- [ ] Logs have no PAN / evidence text.

## Test Strategy

### Unit Tests

Classify, labeled parse, UNKNOWN, paise, skip unsupported sections.

### Integration Tests

Fixture AIS through extractor; no tax engine.

### Regression Tests

Golden synthetic AIS once format is pinned.

### Security Tests

Log redaction; no real AIS files in git.

### AI Evaluation

Exact amounts, abstention, hallucination of extra sections.

## Rollout / Migration

Not until `002`/`003` types exist in code.

## Open Questions

None critical. Official AIS JSON pin is a later enhancement.

## Dependencies

- `001`, `001-evidence`, `001-review-policy`, `002`, `003`, `004`
- `000` Lane B

## Related ADRs

`0001`, `0002`, `0003` Accepted. `ADR: none` for kind reuse.

## Implementation Tasks

After READY only:

1. `008-01` Classification rules + negatives
2. `008-02` Labeled salary/TDS/AY/employer + Evidence
3. `008-03` JSON/CSV code parse (no whole-file LLM)
4. `008-04` Review-policy + no-ACCEPTED tests
5. `008-05` Log redaction
