# Task: DocumentType enum

## ID

`002-02`

## Spec

`specs/002-document-ingestion.md`

## ADR

none

## Plan

`plans/002-02-document-type-enum.md`

## Status

READY

## Goal

DocumentType: FORM_16 | AIS | FORM_26AS | INTEREST_CERTIFICATE | BANK_STATEMENT | UNKNOWN. Mutable after classification. Extractors live in `003` / `008` / `009` / `011`.

## Current State

Depends on `002-01`.

## Out of Scope

Classifier behavior (`003`). Extraction of reserved types.

## Implementation Outline

1. Closed enum (six values per READY spec).
2. Allow UNKNOWN → FORM_16 after classify.

## Acceptance Criteria

- [x] Enum is closed to the six READY values.
- [x] documentType may start UNKNOWN.

## Tests

- [x] Closed set / mutation after classify

## Security

Lane A: log type not bytes. Lane B: deferred (`000`).

## Risks

Adding BANK_STATEMENT here without a spec.

## Definition of Done

- [ ] Plan exists and was followed
- [ ] Tests passed
- [ ] Spec ACs for this slice verified
- [ ] `docs/WORK_PROGRESS.md` updated
- [ ] Task moved to `tasks/completed/`
