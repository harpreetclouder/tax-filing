# Implementation Plan: Golden TaxCalculation fixtures

## Task

`tasks/active/005-07-golden-tests.md`

## Parent Spec

`specs/005-tax-calculation.md`

## ADR

`docs/adr/0004-tax-rules-as-data.md`

## Goal

Frozen synthetic golden pins `itd-help-salaried-v1` + `IN-DPDP`/`v1`. Repeatable paise. No LLM.

## Current State

Exact tests exist.

## Files To Inspect

- `packages/tax-engine/src/calculate.ts`
- pack files

## Files Expected To Change

- `packages/tax-engine/src/golden.test.ts`
- `packages/tax-engine/src/no-llm.test.ts`

## Implementation Steps

1. Golden: new regime, ACCEPTED salary ₹12,00,000, DOB 1990-06-15, no TDS, pins set.
2. Expect taxPayable 0, rebate ₹60,000 = 6_000_000 paise, cess 0, pins equal.
3. Call twice; `expect(second).toEqual(first)` except we compare money/pins (recorded timestamps N/A — calculation has no clock).
4. Read `src/**/*.ts` excluding tests: forbid openai/anthropic/llm-gateway/`TAX_CALC` as a call.

## Data Changes

None.

## API Changes

None.

## AI Changes

None. Forbidden.

## Tax Changes

Pins the cited pack; in-place pack edit fails golden.

## Security

Synthetic. Lane B: deferred (`000`).

## Risks

Real identifiers in golden.

## Test Plan

Golden equality + source scan.

## Verification Against Spec

ACs: identical paise; pins; no LLM; immutability via golden.

## Rollback / Recovery

Delete golden tests.

## Definition of Done

Golden + no-LLM tests pass; spec ACs checked.
