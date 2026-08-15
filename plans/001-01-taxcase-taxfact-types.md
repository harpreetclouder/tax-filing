# Implementation Plan: TaxCase / TaxFact types

## Task

`tasks/active/001-01-taxcase-taxfact-types.md`

## Parent Spec

`specs/001-tax-domain.md`

## ADR

`docs/adr/0001-inr-integer-paise.md`

## Goal

Stand up `packages/tax-domain` so `TaxCase` and `TaxFact` can only be built when spec invariants hold. Destination remains ITR JSON later; this slice does not emit JSON or calculate tax.

## Current State

Empty application tree. CONTRIBUTING authorizes creating `packages/` on the first READY-spec implementation.

## Files To Inspect

- `specs/001-tax-domain.md`
- `docs/adr/0001-inr-integer-paise.md`
- `PRODUCT_PLAN.md` §30 (package name `tax-domain` only; do not copy nested `source` sketch)

## Files Expected To Change

Create:

- `package.json` (npm workspaces)
- `tsconfig.base.json`
- `packages/tax-domain/package.json`
- `packages/tax-domain/tsconfig.json`
- `packages/tax-domain/vitest.config.ts`
- `packages/tax-domain/src/errors.ts`
- `packages/tax-domain/src/assessment-year.ts`
- `packages/tax-domain/src/money.ts`
- `packages/tax-domain/src/fact-value.ts`
- `packages/tax-domain/src/tax-case.ts`
- `packages/tax-domain/src/tax-fact.ts`
- `packages/tax-domain/src/logging.ts`
- `packages/tax-domain/src/index.ts`
- `packages/tax-domain/src/tax-domain.test.ts`
- `docs/WORK_PROGRESS.md` (progress entry)

No ITR, tax-engine, or apps.

## Implementation Steps

1. Write failing tests for case/fact construction, money, conflicts, extraction `ACCEPTED`, and safe logs.
2. Run tests; confirm they fail on missing modules.
3. Add TypeScript workspace + `packages/tax-domain`.
4. Implement constructors: `createTaxCase`, `createTaxFact`, `addFact`.
5. Reject floats, negatives for salary/TDS, missing AY/PY, AY mismatch, income without `incomeHead`, TDS as `INCOME`, extraction `ACCEPTED`.
6. AY/PY: `2025-26` requires previous year `2024-25`.
7. `safeFactLogFields` omits value/`amountMinor`/`tan`.
8. Export no `calculateTax` (or equivalent).
9. Typecheck, test, verify spec checkboxes this task owns.

TDD: no production module until its tests fail first.

## Data Changes

In-memory types only. No database.

## API Changes

None (no HTTP). Package export is the TypeScript contract.

## AI Changes

None.

## Tax Changes

AY/PY pairing is calendar logic from s. 2(9) and s. 3. No rates, slabs, or tax functions.

## Security

Lane A: synthetic fixtures; no PAN/Aadhaar; no `amountMinor`/`tan` in log helper output.

Lane B: none for this task (in-memory types). Deferred: `specs/000-security-privacy.md`.

## Risks

- Copying PRODUCT_PLAN `TaxFact.source` (forbidden; evidence is `evidenceIds` opaque list).
- Silent AY defaulting.
- Treating this package as an ITR JSON emitter.

## Test Plan

Vitest in `packages/tax-domain`. Exact integer paise equality. Assert `JSON.stringify(safeFactLogFields(fact))` has no `amountMinor` or `tan`. Assert package exports do not include a tax calculator.

## Verification Against Spec

All acceptance criteria in `specs/001-tax-domain.md` listed on the task, except remaining catalog/state-machine depth reserved for `001-02`–`001-04`. This task must still make those criteria pass for the constructors it introduces.

## Rollback / Recovery

Delete `packages/tax-domain` and root workspace files. Spec unchanged.

## Definition of Done

- Tests and typecheck pass
- Spec criteria above hold
- Lane A holds in tests
- `docs/WORK_PROGRESS.md` updated
- Task moved to `tasks/completed/`
