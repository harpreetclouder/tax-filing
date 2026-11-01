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

DONE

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

- [x] Enum is closed to the four values.
- [x] documentType may start UNKNOWN.

## Tests

- [x] Closed set / mutation after classify

## Security

Lane A: log type not bytes. Lane B: deferred (`000`).

## Risks

Adding BANK_STATEMENT here without a spec.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec ACs for this slice verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
