# Task: Form 16 negative fixtures

## ID

`003-05`

## Spec

`specs/003-form16-extraction.md`

## ADR

none

## Plan

`plans/003-05-form16-negative-fixtures.md`

## Status

READY

## Goal

AIS, FORM_26AS, malformed PDF fixtures must not extract as Form 16. Pipeline must not crash.

## Current State

Depends on `003-01`.

## Out of Scope

Real taxpayer files.

## Implementation Outline

1. Synthetic negative fixtures.
2. Classifier UNKNOWN / non-match.
3. Malformed PDF → recorded failure.

## Acceptance Criteria

- [ ] AIS/26AS not extracted as Form 16.
- [ ] Malformed documents do not crash.

## Tests

- [ ] Negative fixtures

## Security

Lane A: synthetic only. Lane B: deferred (`000`).

## Risks

Using a real AIS dump.

## Definition of Done

- [ ] Plan exists and was followed
- [ ] Tests passed
- [ ] Spec ACs for this slice verified
- [ ] `docs/WORK_PROGRESS.md` updated
- [ ] Task moved to `tasks/completed/`
