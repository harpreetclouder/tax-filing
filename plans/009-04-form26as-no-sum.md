# Implementation Plan: 26AS no-sum / policy

## Task

`tasks/active/009-04-form26as-no-sum.md`

## Parent Spec

`specs/009-form26as-extraction.md`

## ADR

none

## Goal

Rows over totals. Never ACCEPTED.

## Files To Inspect

- `packages/ais-extraction/src/apply-review-policy.ts`

## Files Expected To Change

- `packages/form26as-extraction/src/extract.ts`

## Implementation Steps

1. If any row-level TDS exists, emit rows only (ignore grand total).
2. If only a labeled total exists, emit that one TDS.
3. review-policy/v1. No tax/ITR imports.

## Data / API / AI / Tax

None.

## Security

Lane A. Lane B: deferred (`000`).

## Test Plan

Part A + Part B not summed; no ACCEPTED.

## Verification Against Spec

No silent sum; no ACCEPTED; no tax/ITR.

## Rollback / Recovery

Remove extract.

## Definition of Done

Invariant tests pass.
