# Spec: Evidence and Provenance

## Status

COMPLETED

Depends on `specs/001-tax-domain.md` and Accepted `docs/adr/0002-evidence-topology.md`.

Lane A binds. `000-security-privacy` remains DRAFT (Lane B deferred).

Tasks may be created. Production code only after a task file and its plan exist.

## Summary

Define Evidence as a first-class record owned by a Document and cited by `TaxFact`s, so extraction and later reconciliation can explain why a number is believed. This spec does not extract Form 16, does not choose a document store, and does not set confidence thresholds.

## Problem

`003` requires every material field to have evidence. Nested `TaxFact.source` (PRODUCT_PLAN §6) cannot later show Form 16 and AIS supporting one salary fact without clobbering provenance.

## Goals

- Evidence is not a JSON blob inside a fact.
- Every Evidence row belongs to one Document.
- A TaxFact cites Evidence via `evidenceIds`.
- One Form 16 can produce several Evidence rows (salary, TDS, employer).
- Locators: page, extracted text, optional bounding box, extraction method, versions.
- Missing evidence ⇒ fact cannot become `ACCEPTED` (enforced with `001`).
- Logging of evidence text is forbidden (Lane A).

## Non-Goals

- Document upload, OCR vendor, `DocumentType` catalog (`002`)
- Form 16 field mapping (`003`)
- Who wins Form 16 vs AIS (`004`)
- Numeric confidence thresholds (`001-review-policy`)
- Reviewer UI
- Storage engine
- Encryption at rest (Lane B / `000`)

## Current Behavior

`packages/evidence` and `packages/tax-domain` implement Evidence + `evidenceIds` citations. PRODUCT_PLAN nested `source` is not accepted.

## Proposed Behavior

Accepted topology (ADR-0002):

```text
Document 1──* Evidence *──* TaxFact
```

### Evidence record (logical)

- `evidenceId` (opaque UUID)
- `documentId` (required; `002` Document)
- `caseId`
- `locator`:
  - paged documents: `pageNumber` required for amount observations
  - `extractedText` (may be empty only for `UNKNOWN` facts)
  - optional `boundingBox` in **PDF user-space points** when the source is a PDF page (`x, y, width, height`)
  - `method = user`: `locatorKind = USER_ENTRY` (no page required)
- `method`: `ocr` | `llm` | `rule` | `user` | `official-prefill`
- `modelVersion` / `promptVersion` / `schemaVersion` when method is `llm`
- `recordedAt`

Store `extractedText` in full on the Evidence record (logical). Encryption at rest is Lane B (`000`), not a hash-only design.

### Citation

- `TaxFact.evidenceIds` lists citations.
- Cardinality: one fact, many evidence; one evidence record supports one observation (do not dump a whole page as one evidence for all fields).

### Acceptance invariant

A material fact (`SALARY_GROSS`, `TDS`, and later material kinds) cannot move to `ACCEPTED` with empty `evidenceIds`. `UNKNOWN` facts have no guessed value and do not require a locator for a number that does not exist.

### Confidence

Not stored as “this is true.” Model scores belong to `001-review-policy`. Evidence quality bands used by that policy:

| Band | Meaning |
|---|---|
| `STRONG` | page (or USER_ENTRY) + extracted text + method |
| `PARTIAL` | method present but locator incomplete |
| `ABSENT` | no evidence row |

Until `002` implementation exists, tests may inject a Document fixture with a `documentId`.

## User Flow

Extraction creates Evidence then candidate TaxFacts that cite it. Reviewers later see Document → Evidence → Fact (UI not in this spec).

## Architecture

```text
002 Document
    → Evidence (this spec)
        → cited by 001 TaxFact
            → 004 reconciliation may add citations
```

Fits `MASTER_PLAN.md` Evidence layer. Does not call the tax engine.

## Domain Model Impact

Introduces Evidence and citations. Does not change tax calculation, ITR, or filing.

## API Impact

No API changes.

## Database Impact

No database changes now. Logical model only.

## AI Impact

LLM extraction must emit locators + versions, then Evidence rows after schema validation. Malformed locator ⇒ no `ACCEPTED` fact.

## Tax Impact

No tax-rule changes.

## Security & Privacy

Lane A: Evidence `extractedText` is taxpayer data. Never log it. Never commit real Form 16 text. Use redacted fixtures.

Lane B: Deferred encryption, RBAC, retention, processor DPA for OCR/LLM — `docs/architecture/security-guardrails.md`. Not N/A.

Waiver: none.

## Failure Modes

| Failure | Behavior |
|---|---|
| Evidence without `documentId` | Reject |
| `ACCEPTED` fact, no evidence, material kind | Reject |
| Locator missing for a claimed amount | Cannot auto-accept (review policy); do not invent page 1 |
| Log evidence text | Forbidden |

## Edge Cases

- Duplicate evidence for the same locator (retain; do not silently merge until `004`)
- Multi-page salary table
- User-supplied value: `method = user`, locator may be “user entry” without a PDF page — allowed, still cited

## Observability

Log `caseId`, `documentId`, `evidenceId`, method, version ids. Do not log `extractedText`.

## Acceptance Criteria

Cannot be implemented without a task + plan.

- [x] Evidence requires `documentId`.
- [x] Material `ACCEPTED` facts require at least one `evidenceId`.
- [x] Two documents can cite the same salary fact without deleting prior evidence.
- [x] `TaxFact` has no page/bbox fields.
- [x] Tests never require PII in logs.

## Test Strategy

### Unit Tests

Construction invariants; citation cardinality; accepted-without-evidence rejected.

### Security Tests

Evidence fixtures redacted; logger contract if logging exists.

### AI Evaluation

None in this spec.

## Rollout / Migration

Logical model first in `packages` when tasks run. No production data.

## Open Questions

None critical.

Non-blocking: OCR vendor, blob store, Lane B encryption of `extractedText`.

## Dependencies

- `001-tax-domain` (READY)
- `002-document-ingestion`
- `000-security-privacy` (DRAFT, Lane B)
- Accepted ADR-0002

## Related ADRs

- `docs/adr/0002-evidence-topology.md` — Accepted
- `docs/adr/0001-inr-integer-paise.md` — Accepted (amounts on facts, not on evidence)

## Implementation Tasks

1. `001e-01` Evidence type and document ownership
2. `001e-02` Citations (`evidenceIds`) and ACCEPTED invariant
3. `001e-03` Locator rules including USER_ENTRY
4. `001e-04` Tests (including log redaction)
