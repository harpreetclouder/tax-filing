# Task: Remaining 001 acceptance tests

## ID

`001-04`

## Spec

`specs/001-tax-domain.md`

## ADR

`docs/adr/0001-inr-integer-paise.md`

## Plan

`plans/001-04-tax-domain-ac-tests.md`

## Status

READY

## Goal

Close remaining `001` acceptance-criteria tests: no tax-calc export, catalogs, transitions, money, logs.

## Current State

40 tests already cover most ACs. This task is the verification sweep, not new tax behavior.

## Out of Scope

Evidence package, parser, ITR JSON.

## Implementation Outline

1. Map each `001` AC to a test.
2. Add only missing cases.
3. Confirm `calculateTax` is not exported.

## Acceptance Criteria

- [ ] Every checked AC in `specs/001-tax-domain.md` has a named test.
- [ ] Package exports no tax calculation function.

## Tests

- [ ] AC matrix documented in the plan

## Security

Lane A: no PII in fixtures. Lane B: deferred (`000`).

## Risks

Weakening an AC to match code.

## Definition of Done

- [ ] Plan exists and was followed
- [ ] Tests passed
- [ ] Spec ACs verified
- [ ] `docs/WORK_PROGRESS.md` updated
- [ ] Task moved to `tasks/completed/`
