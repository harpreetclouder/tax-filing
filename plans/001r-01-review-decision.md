# Implementation Plan: Review-policy decision function

## Task

`tasks/active/001r-01-review-decision.md`

## Parent Spec

`specs/001-review-policy.md`

## ADR

`docs/adr/0003-composite-review-policy.md`

## Goal

`decideReview` with `policyVersion`. Outputs never include `ACCEPTED`. No `0.995` in code.

## Current State

No policy module.

## Files Expected To Change

- `packages/review-policy/` (create)
- `docs/WORK_PROGRESS.md`

## Implementation Steps

1. Scaffold package (workspace, like evidence).
2. Enums + `decideReview` + `toFactState`.
3. Tests for spec table and “never ACCEPTED”.

## Data / API / AI / Tax

None. Domain function only.

## Security

Lane A: ids and decision enum only. Lane B: deferred (`000`).

## Verification Against Spec

Policy is composite. Cannot emit `ACCEPTED`.

## Definition of Done

- [x] Tests pass
- [x] Task completed
