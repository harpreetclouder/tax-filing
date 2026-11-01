# Implementation Plan: Types + schema validations

## Task

`tasks/active/012-01-refund-types.md`

## Parent Spec

`specs/012-refund-bank-account.md`

## ADR

none

## Goal

Types + schema validations

## Files To Inspect

- `specs/012-refund-bank-account.md`
- `packages/itr-compiler/src/inputs.ts`

## Files Expected To Change

- `packages/` matching the spec

## Implementation Steps

1. Implement the slice in the dedicated package.
2. Add tests and an eval scenario where the slice is observable.
3. Do not invent tax rules or official layouts.

## Data / API / AI / Tax

None / none / none / none.

## Security

Lane A. Lane B: deferred (`000`).

## Test Plan

Package tests + `npm run eval` catalog additions.

## Verification Against Spec

Parent ACs for this slice.

## Rollback / Recovery

Remove the package/module.

## Definition of Done

Tests pass.
