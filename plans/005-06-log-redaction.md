# Implementation Plan: Tax calculation log redaction

## Task

`tasks/active/005-06-log-redaction.md`

## Parent Spec

`specs/005-tax-calculation.md`

## ADR

`docs/adr/0004-tax-rules-as-data.md`

## Goal

Safe log fields: ids + pins + outcome class. No amounts.

## Current State

No helper.

## Files To Inspect

- `packages/tax-domain/src/logging.ts`
- `packages/reconciliation/src/logging.ts`

## Files Expected To Change

- `packages/tax-engine/src/logging.ts`
- `packages/tax-engine/src/logging.test.ts`

## Implementation Steps

1. `safeCalculationLogFields({ caseId, assessmentYear, ruleVersion, policyProfile, policyPackVersion, outcome })`.
2. Test stringify omits `amountMinor`, fixture figures, PAN/Aadhaar/TAN.

## Data Changes

None.

## API Changes

None.

## AI Changes

None.

## Tax Changes

None.

## Security

Lane A: never log PAN, Aadhaar, amounts, DOB, TAN. Lane B: deferred (`000`).

## Risks

Logging breakdown.

## Test Plan

JSON contract test with a real calculation result.

## Verification Against Spec

AC: logs omit amounts.

## Rollback / Recovery

Delete logging helper.

## Definition of Done

Redaction tests pass.
