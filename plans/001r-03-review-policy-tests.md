# Implementation Plan: Review-policy AC tests

## Task

`tasks/active/001r-03-review-policy-tests.md`

## Parent Spec

`specs/001-review-policy.md`

## ADR

`docs/adr/0003-composite-review-policy.md`

## Goal

Named tests for spec ACs: no sole cutoff; high+weak MATERIAL ≠ CANDIDATE_AUTO; never ACCEPTED; no `0.995` in source.

## Files Expected To Change

- `packages/review-policy/src/decision.test.ts`

## Implementation Steps

1. AC tests including `readFile` assertion that `decision.ts` has no `0.995`.

## Security

Redacted fixtures. Lane B: deferred.

## Definition of Done

- [x] Tests pass
- [x] Task completed
