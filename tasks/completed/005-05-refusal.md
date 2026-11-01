# Task: Conflict / missing-input refusal

## ID

`005-05`

## Spec

`specs/005-tax-calculation.md`

## ADR

`docs/adr/0004-tax-rules-as-data.md`

## Plan

`plans/005-05-refusal.md`

## Status

DONE

## Goal

Refuse calculation when OPEN MATERIAL conflicts, UNKNOWN regime, missing DOB, missing/unknown pins, missing ACCEPTED salary, or AY mismatch.

## Current State

Engine runs the happy path.

## Out of Scope

Resolving conflicts (`004`), identity aggregate (`010` beyond DOB input).

## Implementation Outline

1. Call `assertNoOpenMaterialConflicts`.
2. Validate pins, regime, DOB, accepted salary.
3. Tests for each refusal class.

## Acceptance Criteria

- [x] OPEN MATERIAL conflict refuses the run.
- [x] `UNKNOWN` regime or missing DOB refuses the run.
- [x] Missing `policyProfile` / `policyPackVersion` refuses.

## Tests

- [x] One test per refusal code

## Security

Lane A: error messages use ids/codes, not amounts/PAN. Lane B: deferred (`000`).

## Risks

Calculating with CANDIDATE facts when ACCEPTED salary exists alongside OPEN conflict.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec acceptance criteria covered by this task are verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
