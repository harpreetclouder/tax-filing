# Implementation Plan: DocumentType enum

## Task

`tasks/active/002-02-document-type-enum.md`

## Parent Spec

`specs/002-document-ingestion.md`

## ADR

none

## Goal

Closed `DocumentType`: `FORM_16` | `AIS` | `FORM_26AS` | `INTEREST_CERTIFICATE` | `BANK_STATEMENT` | `UNKNOWN`. Mutable after classification (`UNKNOWN` → `FORM_16`). No extraction in this package.

## Current State

`002-01` Document with default `UNKNOWN`. Task file text still says “four values”; **spec wins** (six values including bank-related reserved types).

## Files To Inspect

- `specs/002-document-ingestion.md`
- `packages/document-domain/src/`

## Files Expected To Change

- `packages/document-domain/src/document-type.ts` (or equivalent)
- `packages/document-domain/src/document.ts` (`setDocumentType`)
- tests
- task file aligned to six enum values
- `docs/WORK_PROGRESS.md`

## Implementation Steps

1. Export closed `DOCUMENT_TYPES` const + type.
2. Reject unknown strings at create / set.
3. `setDocumentType(doc, type)` returns updated Document (immutable record update).
4. Tests: all six exist; start UNKNOWN; change to FORM_16; reject open string.
5. Align task AC text with READY spec.

## Data Changes

Enum only.

## API Changes

None HTTP. Domain: `setDocumentType`, `DOCUMENT_TYPES`.

## AI Changes

None (classifier is `003`).

## Tax Changes

None.

## Security

Lane A: log type not bytes. Lane B: deferred (`000`).

## Risks

Extracting AIS/26AS in this package (out of scope).

## Test Plan

- Closed set of six
- UNKNOWN → FORM_16 allowed
- Invalid type rejected

## Verification Against Spec

- [ ] DocumentType includes FORM_16 and UNKNOWN
- [ ] AIS, FORM_26AS, INTEREST_CERTIFICATE, BANK_STATEMENT exist
- [ ] documentType can change UNKNOWN → FORM_16
- [ ] Spec does not extract salary

## Rollback / Recovery

Revert enum file; keep identity from `002-01`.

## Definition of Done

- [ ] Plan followed
- [ ] Tests pass
- [ ] Spec ACs verified
- [ ] `docs/WORK_PROGRESS.md` updated
- [ ] Task moved to `tasks/completed/`
