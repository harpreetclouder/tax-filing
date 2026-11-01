# Implementation Plan: Rupee conversion gate

## Task

`tasks/active/006-04-rupee-gate.md`

## Parent Spec

`specs/006-itr-compiler.md`

## ADR

`docs/adr/0001-inr-integer-paise.md`

## Goal

Every ITR integer rupee goes through `itrIntegerRupees`. Remainder → no JSON.

## Files To Inspect

- `packages/tax-domain/src/money.ts`
- compile.ts

## Files Expected To Change

- compile.ts (if any `/ 100` remains)
- `packages/itr-compiler/src/rupee-gate.test.ts`

## Implementation Steps

1. Grep compile for `/ 100` / `Math.round` / `Math.floor` on money — remove.
2. Test ACCEPTED salary `amountMinor` 10001 (₹100.01) → `MONEY_PAISE_REMAINDER` / compile failure.

## Data / API / AI / Tax

Conversion only.

## Security

No amounts in logs. Lane B: deferred (`000`).

## Risks

Silent truncate.

## Test Plan

Whole rupee vs remainder.

## Verification Against Spec

`itrIntegerRupees` AC.

## Rollback

Revert compile money helper.

## Definition of Done

Remainder test passes.
