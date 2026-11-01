# Implementation Plan: Incomplete identity blocks 006

## Task

`tasks/active/010-04-identity-compile-gate.md`

## Parent Spec

`specs/010-taxpayer-identity.md`

## ADR

none

## Goal

Incomplete identity blocks 006

## Files To Inspect

- `specs/010-taxpayer-identity.md`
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
