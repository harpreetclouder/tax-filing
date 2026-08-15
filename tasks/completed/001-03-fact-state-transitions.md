# Task: Fact state transitions

## ID

`001-03`

## Spec

`specs/001-tax-domain.md`

## ADR

`docs/adr/0003-composite-review-policy.md`

## Plan

`plans/001-03-fact-state-transitions.md`

## Status

DONE

## Goal

Explicit, immutable `TaxFact` state transitions. Extraction cannot write `ACCEPTED`. Material salary/TDS cannot be `ACCEPTED` without evidence. Invalid moves are rejected.

## Current State

`createExtractedFact` blocks `ACCEPTED`. There is no transition function or allowed-next table.

## Out of Scope

- Review-policy composite scoring (`001-review-policy` implementation)
- Evidence records (`001-evidence`)
- Tax engine, ITR JSON

## Implementation Outline

1. Allowed-next table from the spec.
2. `transitionFact` / `replaceFact` / `supersedeFact`.
3. `ACCEPTED` guards on create and transition.
4. Tests.

## Acceptance Criteria

- [x] Extraction cannot create or transition to `ACCEPTED`.
- [x] `SALARY_GROSS` / `TDS` `ACCEPTED` requires `evidenceIds`.
- [x] `UNKNOWN` value cannot become `ACCEPTED`.
- [x] Illegal transitions throw; `REJECTED` / `SUPERSEDED` stay on the case.

## Tests

- [x] Allowed and illegal matrix samples
- [x] Evidence requirement
- [x] Supersede retains old fact

## Security

Lane A: no amounts in errors. Lane B: deferred (`000`).

## Risks

Treating `CANDIDATE` as tax-engine input.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec acceptance criteria covered by this task are verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
