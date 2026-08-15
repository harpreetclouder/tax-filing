# Spec: Form 16 Extraction

## Status

READY

Prerequisites READY: `001-tax-domain`, `001-evidence`, `001-review-policy`, `002-document-ingestion`. ADRs 0001–0003 Accepted.

Lane A binds. `000-security-privacy` remains DRAFT (Lane B deferred).

Tasks may be created. Production code only after a task file and its plan exist.

## Summary

Extract verified financial facts from Form 16 documents into evidence-backed domain values. Tax calculation, ITR generation, and filing are out of scope.

## Problem

Salaried V1 filings need salary, TDS, assessment year, and employer data from Form 16. Unverified extraction must not enter the canonical TaxCase.

## Goals

- Classify a document as Form 16 or not.
- Extract assessment year, salary, TDS, and employer information.
- Attach evidence and provenance to every material value.
- Return UNKNOWN instead of guessing.
- Surface conflicting values instead of silently choosing one.

## Non-Goals

- Tax calculation
- ITR generation
- Filing / submission
- Reconciliation against AIS / 26AS (separate spec)
- Document upload platform (separate spec)

## Current Behavior

No application code exists.

No document classifier, extractor, or evidence store exists in this repository.

## Proposed Behavior

Input: a `002` Document whose bytes are a PDF (or test fixture pages).

Output: `Form16ExtractionResult`:

- `documentId`
- `classification`: `{ documentType, method: rule | llm, modelVersion?, promptVersion? }`
- `evidence`: Evidence records (one observation per field attempted)
- `facts`: TaxFact candidates only (`CANDIDATE` | `UNKNOWN` | `NEEDS_REVIEW` | `REJECTED`)
- `policyDecisions`: `{ factId, decision, policyVersion }` from `001-review-policy`

No tax engine, ITR, or filing.

### Classifier (V1)

**Rules baseline is required.** Signals include certificate language such as Form 16 / section 203, Part A / Part B structure, and salary/TDS tables. If signals are insufficient → `UNKNOWN` (not FORM_16). Do not guess.

An LLM classifier is **optional fallback** only when rules return `UNCERTAIN`. It must use structured output + schema validation. Malformed model JSON → treat as `UNKNOWN`, do not crash.

Reserved types `AIS` and `FORM_26AS` are used only as negative fixtures.

### Field list (V1)

Do not invent Form 16 box numbers. Extract labeled totals only; **do not sum components** (that would be calculation).

| Kind | What to extract | If missing |
|---|---|---|
| `SALARY_GROSS` | Amount labeled as gross salary / total salary income on the certificate | `UNKNOWN` |
| `TDS` | Total tax deducted/deposited as stated for salary TDS | `UNKNOWN` |
| `ASSESSMENT_YEAR` | AY printed on the certificate (`YYYY-YY`) | `UNKNOWN` |
| `EMPLOYER` | `{ legalName, tan? }` from employer block | `UNKNOWN` name |

Amounts: parse to `amountMinor` paise via an explicit tested converter (ADR-0001). No IEEE float in the domain.

Each extracted material value gets its own Evidence row (page + text + optional bbox). Then `001-review-policy` runs. Extraction must not set `ACCEPTED`.

Multiple employers / duplicate Form 16: multiple fact+evidence sets; no silent overwrite.

## User Flow

1. A Form 16 document is available to the pipeline.
2. The document is classified.
3. If it is Form 16, fields are extracted with evidence.
4. Results enter review / canonical fact candidacy.
5. No tax engine, ITR compiler, or filing adapter is invoked.

## Architecture

```text
002 Document
    → classify (rules, optional LLM fallback)
    → structured extraction
    → schema validation
    → Evidence rows (001-evidence)
    → TaxFact candidates (001-tax-domain)
    → 001-review-policy
    → CANDIDATE / UNKNOWN / NEEDS_REVIEW
```

Must preserve `MASTER_PLAN.md` boundaries. Extraction is not the tax engine.

## Domain Model Impact

Uses `Document`, `Evidence`, and `TaxFact` from `002` / `001-evidence` / `001-tax-domain`. Does not change tax calculation, ITR, or filing.

## API Impact

No public HTTP API in this spec. Domain function: `extractForm16(document) -> Form16ExtractionResult`.

## Database Impact

No database schema in this spec. Persistence of results is a later application task using these types.

## AI Impact

LLM is optional fallback for classification and optional for extraction after the rules/schema path. If used:

- explicit input and output schemas
- model and prompt versions on Evidence / classification
- no `JSON.parse` without schema validation
- `UNKNOWN` / `NEEDS_REVIEW` allowed
- fallback when the model is unavailable: keep rules result or `UNKNOWN`

Classifier vs model: **rules required**, LLM optional on `UNCERTAIN` only.

## Tax Impact

No tax-rule changes.

Assessment year must be identified as a extracted fact. It must not be guessed. No tax calculation occurs in this spec.

## Security & Privacy

Lane A: Form 16 contains PAN, employer, and income. Never log those, document bytes, evidence text, or raw prompts.

Lane B: Encryption, access control, DPDP, retention — deferred (`docs/architecture/security-guardrails.md`). Not unresolved-as-N/A.

Waiver: none.

## Failure Modes

| Failure | Required behavior |
|---|---|
| Not a Form 16 | Do not extract as Form 16. Return non-match / UNKNOWN type. |
| Malformed PDF | Pipeline does not crash. Record failure. |
| Poor OCR | Low confidence or UNKNOWN. Do not guess. |
| Missing field | UNKNOWN for that field. |
| Multiple candidates | Conflict. Do not silently pick. |
| Invalid model JSON | Reject. Use fallback. Do not JSON.parse unchecked. |

## Edge Cases

- scanned Form 16
- poor OCR
- missing fields
- duplicate Form 16
- wrong assessment year
- multiple employers
- conflicting values inside one document

## Observability

Log case/document id, stage, model/prompt version if used, confidence band, and failure class.

Do not log taxpayer PII or document contents.

## Acceptance Criteria

- [ ] Valid Form 16 classified correctly.
- [ ] Salary extracted exactly.
- [ ] TDS extracted exactly.
- [ ] Assessment year extracted.
- [ ] Every material field has evidence.
- [ ] Missing values produce UNKNOWN.
- [ ] Malformed documents do not crash the pipeline.
- [ ] No tax calculation occurs in this layer.
- [ ] No ITR generation or filing occurs in this layer.

These criteria cannot pass until tests and fixtures exist under later tasks.

- [ ] Valid Form 16 classified as `FORM_16` by the rules baseline.
- [ ] Non-Form-16 fixtures (`AIS`, `FORM_26AS`, unknown) are not extracted as Form 16.
- [ ] `SALARY_GROSS` and `TDS` extracted as integer paise when present.
- [ ] Assessment year and employer extracted or `UNKNOWN`.
- [ ] Every material claimed amount has Evidence.
- [ ] Missing values produce `UNKNOWN` (no guess, no component sum).
- [ ] Malformed documents do not crash the pipeline.
- [ ] No tax calculation, ITR, or filing in this layer.
- [ ] No `ACCEPTED` facts from this layer.
- [ ] No PII in logs.

## Test Strategy

### Unit Tests

Classification, field parse, evidence attachment, UNKNOWN, and conflict detection.

### Integration Tests

PDF through classifier and extractor without calling tax engine.

### Regression Tests

Golden Form 16 fixtures once they exist.

### Security Tests

PII is absent from logs.

### AI Evaluation

Exact monetary match, evidence coverage, hallucination rate, abstention quality.

Fixture classes already identified:

- normal Form 16
- scanned Form 16
- poor OCR
- missing fields
- duplicate Form 16
- wrong assessment year
- multiple employers
- conflicting documents

## Rollout / Migration

Not applicable until an application and persistence exist.

## Open Questions

None critical for V1 of this spec.

Later (not blocking READY):

- Fine-grained Part B component lines (basic, allowances, perquisites) — only if a later spec needs them; this spec extracts labeled totals only
- Golden dataset calibration of numeric confidence bands (`001-review-policy`)
- OCR vendor (`002` follow-on)

## Dependencies

- `001-tax-domain` (READY)
- `001-evidence` (READY)
- `001-review-policy` (READY)
- `002-document-ingestion` (READY)

Not blocked on `004`–`007`. `000-security-privacy` remains DRAFT; Lane A still binds.

## Related ADRs

- `docs/adr/0001-inr-integer-paise.md` — Accepted
- `docs/adr/0002-evidence-topology.md` — Accepted
- `docs/adr/0003-composite-review-policy.md` — Accepted

## Implementation Tasks

1. `003-01` Classification rules baseline + UNKNOWN
2. `003-02` Extraction of SALARY_GROSS, TDS, AY, EMPLOYER with Evidence
3. `003-03` Paise conversion (tested)
4. `003-04` Review-policy integration
5. `003-05` Negative fixtures (AIS, 26AS, malformed)
6. `003-06` Log redaction and no-tax-engine invariant tests
