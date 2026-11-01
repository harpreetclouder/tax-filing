# Task: Review-policy criticality table

## ID

`001r-02`

## Spec

`specs/001-review-policy.md`

## ADR

`docs/adr/0003-composite-review-policy.md`

## Plan

`plans/001r-02-review-criticality.md`

## Status

DONE

## Goal

MATERIAL = SALARY_GROSS, TDS, AY mismatch. LOW = employer formatting. MATERIAL + PARTIAL/ABSENT → NEEDS_REVIEW.

## Current State

Depends on `001r-01`.

## Out of Scope

Calibration floats.

## Implementation Outline

1. Criticality catalog.
2. Required combinations from spec.

## Acceptance Criteria

- [x] MATERIAL + weak evidence cannot be CANDIDATE_AUTO.
- [x] consistency not_yet_known is allowed at Form 16 time.

## Tests

- [x] MATERIAL vs LOW cases

## Security

Lane A: no amounts in logs. Lane B: deferred (`000`).

## Risks

Treating CANDIDATE_AUTO as ACCEPTED.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec ACs for this slice verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
