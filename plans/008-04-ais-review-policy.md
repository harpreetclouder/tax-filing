# Implementation Plan: AIS review-policy

## Task

`tasks/active/008-04-ais-review-policy.md`

## Parent Spec

`specs/008-ais-extraction.md`

## ADR

none

## Goal

Apply `review-policy/v1`. Never ACCEPTED.

## Files To Inspect

- `packages/form16-extraction/src/apply-review-policy.ts`
- `packages/review-policy/src/decision.ts`

## Files Expected To Change

- `packages/ais-extraction/src/apply-review-policy.ts`

## Implementation Steps

1. Same composite decideReview as 003.
2. Defense: throw if ACCEPTED.
3. No tax-engine / itr-compiler imports.

## Data / API / AI / Tax

None.

## Security

Lane A. Lane B: deferred (`000`).

## Test Plan

Policy records; no ACCEPTED; no tax/ITR import.

## Verification Against Spec

No ACCEPTED; no tax/ITR/filing.

## Rollback / Recovery

Remove apply-review-policy.

## Definition of Done

Policy tests pass.
