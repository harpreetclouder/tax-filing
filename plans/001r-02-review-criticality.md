# Implementation Plan: Review-policy criticality

## Task

`tasks/active/001r-02-review-criticality.md`

## Parent Spec

`specs/001-review-policy.md`

## ADR

`docs/adr/0003-composite-review-policy.md`

## Goal

MATERIAL vs LOW catalog. MATERIAL + PARTIAL/ABSENT → `NEEDS_REVIEW`. `not_yet_known` allowed.

## Files Expected To Change

- `packages/review-policy/src/criticality.ts`
- `packages/review-policy/src/decision.ts` (use catalog)
- tests

## Implementation Steps

1. `criticalityForKind`: SALARY_GROSS, TDS, ASSESSMENT_YEAR, BANK_INTEREST → MATERIAL; EMPLOYER → LOW.
2. Tests: weak MATERIAL; STRONG + not_yet_known → CANDIDATE_AUTO.

## Security

Lane A: no amounts. Lane B: deferred.

## Definition of Done

- [x] Tests pass
- [x] Task completed
