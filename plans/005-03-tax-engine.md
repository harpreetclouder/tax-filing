# Implementation Plan: Deterministic tax engine

## Task

`tasks/active/005-03-tax-engine.md`

## Parent Spec

`specs/005-tax-calculation.md`

## ADR

`docs/adr/0004-tax-rules-as-data.md`

## Goal

`calculateTax` for ACCEPTED facts, cited pack, required pins. Integer paise. No LLM.

## Current State

Type + loader.

## Files To Inspect

- `packages/reconciliation/src/tax-engine-gate.ts`
- `packages/tax-domain/src/tax-case.ts` (`taxRegime`)
- `packages/tax-domain/src/money.ts`
- Pack JSON

## Files Expected To Change

- `packages/tax-engine/src/calculate.ts`
- `packages/tax-engine/src/age-band.ts`
- `packages/tax-engine/src/index.ts`
- tests

## Implementation Steps

1. Require `assessmentYear`, `ruleVersion`, `policyProfile`, `policyPackVersion`, `dateOfBirth`, `conflicts`.
2. Load packs; `assertNoOpenMaterialConflicts`; refuse UNKNOWN regime / missing DOB / no ACCEPTED `SALARY_GROSS`.
3. Age band = completed years on previous-year end (31 Mar). New-regime slabs identical all ages; still require DOB.
4. TI = sum ACCEPTED `SALARY_GROSS` paise. TDS credit = sum ACCEPTED `TDS` or 0.
5. Integer slab tax → 87A (tabulated cap only) → surcharge rate → 4% cess on tax+surcharge.
6. Breakdown headings code-defined.

## Data Changes

None beyond reading packs.

## API Changes

None.

## AI Changes

None. No gateway call. Deny `TAX_CALC` by not existing.

## Tax Changes

AY 2026-27 pack only. No standard deduction. No 234 interest.

## Security

Lane A: amounts not logged. DOB used for age band only, never logged. Lane B: deferred (`000`).

## Risks

Float; using CANDIDATE facts; inventing 87A marginal relief.

## Test Plan

- New regime ₹12,00,000 → rebate clears tax
- Repeat call identical
- Source has no LLM imports

## Verification Against Spec

ACs: identical paise; no LLM; pins on output.

## Rollback / Recovery

Remove `calculate.ts`.

## Definition of Done

Engine + tests for happy path.
