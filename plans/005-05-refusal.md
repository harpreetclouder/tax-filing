# Implementation Plan: Conflict / missing-input refusal

## Task

`tasks/active/005-05-refusal.md`

## Parent Spec

`specs/005-tax-calculation.md`

## ADR

`docs/adr/0004-tax-rules-as-data.md`

## Goal

Each refuse condition from the spec throws a coded `DomainError`.

## Current State

Happy path calculates.

## Files To Inspect

- `packages/reconciliation/src/tax-engine-gate.ts`
- `packages/reconciliation/src/conflict.ts`
- `calculate.ts`

## Files Expected To Change

- `packages/tax-engine/src/calculate.ts` (if gaps)
- `packages/tax-engine/src/refuse.test.ts`

## Implementation Steps

1. OPEN MATERIAL conflict → `OPEN_MATERIAL_CONFLICT`.
2. `taxRegime === UNKNOWN` → `TAX_REGIME`.
3. Missing/invalid DOB → `DOB_REQUIRED`.
4. Missing policy pins → `POLICY_PIN_REQUIRED`; unknown pack → `POLICY_PACK_UNKNOWN`.
5. Unknown `ruleVersion` → `RULE_VERSION_UNKNOWN`.
6. AY ≠ case → `AY_MISMATCH`.
7. No ACCEPTED `SALARY_GROSS` → `NO_ACCEPTED_SALARY`.

## Data Changes

None.

## API Changes

None.

## AI Changes

None.

## Tax Changes

None (no result emitted).

## Security

Error messages: codes + ids, not amounts. Lane B: deferred (`000`).

## Risks

Skipping the conflict gate when `conflicts` omitted — require the array.

## Test Plan

One assertion per code.

## Verification Against Spec

ACs: OPEN MATERIAL, UNKNOWN regime, missing DOB, missing pins.

## Rollback / Recovery

Revert refusal branches.

## Definition of Done

Refusal tests pass.
