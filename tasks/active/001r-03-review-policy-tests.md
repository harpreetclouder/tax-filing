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

READY

## Goal

Tests: high confidence + weak evidence cannot auto-candidate MATERIAL fields. Policy cannot set ACCEPTED.

## Current State

Depends on `001r-01` and `001r-02`.

## Out of Scope

Golden-dataset calibration.

## Implementation Outline

1. Spec AC tests only.

## Acceptance Criteria

- [ ] High confidence + weak evidence → NEEDS_REVIEW for MATERIAL.
- [ ] Policy cannot set ACCEPTED.

## Tests

- [ ] Named tests matching spec ACs

## Security

Lane A: redacted fixtures. Lane B: deferred (`000`).

## Risks

None new.

## Definition of Done

- [ ] Plan exists and was followed
- [ ] Tests passed
- [ ] Spec ACs verified
- [ ] `docs/WORK_PROGRESS.md` updated
- [ ] Task moved to `tasks/completed/`
