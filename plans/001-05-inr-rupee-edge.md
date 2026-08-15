# Implementation Plan: INR paise ↔ integer-rupee edge conversion

## Task

`tasks/active/001-05-inr-rupee-edge.md`

## Parent Spec

`specs/001-tax-domain.md`

## ADR

`docs/adr/0001-inr-integer-paise.md`

## Goal

Edge helpers so ITR JSON can take integer rupees without replacing paise storage.

## Current State

`packages/tax-domain/src/money.ts` only validates `amountMinor`.

## Files To Inspect

- `specs/001-tax-domain.md` Value section
- `docs/adr/0001-inr-integer-paise.md`
- `packages/tax-domain/src/money.ts`
- `packages/tax-domain/src/index.ts`

## Files Expected To Change

- `packages/tax-domain/src/money.ts`
- `packages/tax-domain/src/money.test.ts` (create)
- `packages/tax-domain/src/index.ts`
- `specs/001-tax-domain.md` (conversion AC)
- `docs/WORK_PROGRESS.md`

## Implementation Steps

1. Write failing tests.
2. Add `PAISE_PER_INR`, `splitAmountMinorToRupees`, `itrIntegerRupees`, `amountMinorFromWholeRupees`.
3. `itrIntegerRupees` rejects nonzero remainder (`MONEY_PAISE_REMAINDER`).
4. Errors omit numeric amounts.
5. Export. Typecheck and test.

## Data Changes

None.

## API Changes

None (package helpers only).

## AI Changes

None.

## Tax Changes

Calendar-free integer conversion only. No slabs. No leftover-paise rounding rule.

## Security

Lane A: no `amountMinor` in errors/logs. Lane B: none for this task; deferred to `000`.

## Risks

Treating ITR rupees as the stored model (forbidden by ADR-0001).

## Test Plan

Vitest: 184250000 → 1842500; remainder 50 rejects ITR helper; 0; 99 paise; round-trip whole rupees; floats rejected.

## Verification Against Spec

New AC: paise convert to integer rupees without floats; leftover paise are not dropped.

## Rollback / Recovery

Remove helpers; storage already paise.

## Definition of Done

Tests and typecheck pass. Spec AC checked. Task moved to completed.
