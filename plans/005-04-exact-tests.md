# Implementation Plan: Exact slab / 87A / cess tests

## Task

`tasks/active/005-04-exact-tests.md`

## Parent Spec

`specs/005-tax-calculation.md`

## ADR

`docs/adr/0004-tax-rules-as-data.md`

## Goal

Exact `amountMinor` tests at published boundaries.

## Current State

Engine happy path.

## Files To Inspect

- Spec Tax Impact
- `rules/ay-2026-27/itd-help-salaried-v1/pack.json`

## Files Expected To Change

- `packages/tax-engine/src/exact.test.ts`

## Implementation Steps

1. Helper: ACCEPTED salary/TDS facts, synthetic DOB per age band.
2. New-regime edges: 4L, 4L+1, 8L, 12L, 12L+1, 24L.
3. Old <60: 2.5L, 5L, 5L+1, 10L.
4. Old senior / super-senior nil and first rate band.
5. Cess 4% on tax after rebate + surcharge (ITR-1 incomes → surcharge 0).

## Data Changes

None.

## API Changes

None.

## AI Changes

None.

## Tax Changes

Assert cited numbers only.

## Security

Synthetic DOB/amounts. Lane B: deferred (`000`).

## Risks

`toBeCloseTo` on money.

## Test Plan

Exact equality only.

## Verification Against Spec

AC: pack numbers match cited tables.

## Rollback / Recovery

Delete `exact.test.ts`.

## Definition of Done

Boundary tests pass.
