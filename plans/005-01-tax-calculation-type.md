# Implementation Plan: TaxCalculation type

## Task

`tasks/active/005-01-tax-calculation-type.md`

## Parent Spec

`specs/005-tax-calculation.md`

## ADR

`docs/adr/0004-tax-rules-as-data.md`

## Goal

Scaffold `@tax-platform/tax-engine` with `TaxCalculation` requiring AY + `ruleVersion` + `policyProfile` + `policyPackVersion`. Money is INR paise.

## Current State

No package. Tax domain forbids `calculateTax`.

## Files To Inspect

- `specs/005-tax-calculation.md`
- `docs/architecture/tax-engine-compliance-pins.md`
- `packages/tax-domain/src/money.ts`
- `packages/reconciliation/` (scaffold pattern)

## Files Expected To Change

- `packages/tax-engine/` (create)
- `docs/WORK_PROGRESS.md`

## Implementation Steps

1. Package.json / tsconfig / vitest / errors like reconciliation.
2. `TaxCalculation` fields: pins, regime, ageBand, totalIncome, taxOnTotalIncome, rebate87A, surcharge, cess, tdsCredit, taxPayable, refundOrPayable, breakdown[].
3. `createTaxCalculation` rejects missing pins, non-integer/negative amounts.

## Data Changes

Logical type only.

## API Changes

None (no HTTP).

## AI Changes

None.

## Tax Changes

Output type only; no rates yet.

## Security

Lane A: type may store amounts; do not log them here. Lane B: deferred (`000`).

## Risks

Optional pins that let the engine run unpinned.

## Test Plan

- Missing each pin rejected
- `amountMinor` must be safe non-negative integer

## Verification Against Spec

ACs: every calculation names AY, ruleVersion, policyProfile, policyPackVersion.

## Rollback / Recovery

Delete `packages/tax-engine`.

## Definition of Done

Type + tests; pins required.
