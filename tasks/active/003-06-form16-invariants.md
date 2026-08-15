# Task: Form 16 log redaction and no-tax-engine

## ID

`003-06`

## Spec

`specs/003-form16-extraction.md`

## ADR

none

## Plan

`plans/003-06-form16-invariants.md`

## Status

READY

## Goal

Extraction logs omit PII. Layer does not calculate tax or emit ITR JSON.

## Current State

Depends on `003-02`.

## Out of Scope

Tax engine spec.

## Implementation Outline

1. Safe log tests.
2. Assert no tax/ITR functions in extraction package.

## Acceptance Criteria

- [ ] No PII in logs.
- [ ] No tax calculation or ITR in this layer.

## Tests

- [ ] Export and log assertions

## Security

Lane A required. Lane B: deferred (`000`).

## Risks

Logging OCR text.

## Definition of Done

- [ ] Plan exists and was followed
- [ ] Tests passed
- [ ] Spec ACs verified
- [ ] `docs/WORK_PROGRESS.md` updated
- [ ] Task moved to `tasks/completed/`
