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

DocumentType: FORM_16 | AIS | FORM_26AS | UNKNOWN. Type is mutable after classification. AIS/26AS reserved, not extracted in `002`.

## Current State

Depends on `002-01`.

## Out of Scope

Classifier behavior (`003`). Bank document types.

## Implementation Outline

1. Closed enum.
2. Allow UNKNOWN → FORM_16 after classify.

## Acceptance Criteria

- [ ] Enum is closed to the four values.
- [ ] documentType may start UNKNOWN.

## Tests

- [ ] Closed set / mutation after classify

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
