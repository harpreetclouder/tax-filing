# Task: Review-policy weak-evidence tests

## ID

`001r-03`

## Spec

`specs/001-review-policy.md`

## ADR

`docs/adr/0003-composite-review-policy.md`

## Plan

`plans/001r-03-review-policy-tests.md`

## Status

DONE

## Goal

Tests: high confidence + weak evidence cannot auto-candidate MATERIAL fields. Policy cannot set ACCEPTED.

## Current State

Depends on `001r-01` and `001r-02`.

## Out of Scope

Golden-dataset calibration.

## Implementation Outline

1. Spec AC tests only.

## Acceptance Criteria

- [x] High confidence + weak evidence → NEEDS_REVIEW for MATERIAL.
- [x] Policy cannot set ACCEPTED.

## Tests

- [x] Named tests matching spec ACs

## Security

Lane A: redacted fixtures. Lane B: deferred (`000`).

## Risks

None new.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec ACs verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
