# Task: Form 16 paise conversion

## ID

`003-03`

## Spec

`specs/003-form16-extraction.md`

## ADR

`docs/adr/0001-inr-integer-paise.md`

## Plan

`plans/003-03-form16-paise.md`

## Status

READY

## Goal

Parsed Form 16 amounts become amountMinor via tested conversion. No IEEE float in the domain.

## Current State

`packages/tax-domain` has `amountMinorFromWholeRupees`. This task is the extraction parser → paise path.

## Out of Scope

ITR rupee rounding (`006`).

## Implementation Outline

1. Explicit parse of labeled rupee strings to paise.
2. Reject floats as stored values.

## Acceptance Criteria

- [ ] Extracted salary/TDS are integer paise.
- [ ] No silent float.

## Tests

- [ ] Exact paise for fixture totals including leftover paise if labeled

## Security

Lane A: no amounts in logs. Lane B: deferred (`000`).

## Risks

Using Number() on rupee strings.

## Definition of Done

- [ ] Plan exists and was followed
- [ ] Tests passed
- [ ] Spec ACs for this slice verified
- [ ] `docs/WORK_PROGRESS.md` updated
- [ ] Task moved to `tasks/completed/`
