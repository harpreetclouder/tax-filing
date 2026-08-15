# Implementation Plan: Fact-kind and income-head closed sets

## Task

`tasks/active/001-02-fact-kind-closed-sets.md`

## Parent Spec

`specs/001-tax-domain.md`

## ADR

`docs/adr/0001-inr-integer-paise.md`

## Goal

Runtime catalogs matching the first-slice table in `001`.

## Current State

`tax-fact.ts` has TypeScript unions and some TDS/incomeHead checks. No catalog module.

## Files To Inspect

- `specs/001-tax-domain.md` first-slice table
- `packages/tax-domain/src/tax-fact.ts`

## Files Expected To Change

- `packages/tax-domain/src/kinds.ts` (create)
- `packages/tax-domain/src/kinds.test.ts` (create)
- `packages/tax-domain/src/tax-fact.ts`
- `packages/tax-domain/src/index.ts`
- `docs/WORK_PROGRESS.md`

## Implementation Steps

1. Failing tests: catalogs, SALARY head mismatch, unknown kind, TDS as income (already), EMPLOYER/AY rules.
2. Add `FACT_KINDS`, `INCOME_HEADS`, `FACT_CATEGORIES`, `assertKindRules`.
3. Call `assertKindRules` from `buildFact`.
4. Re-export catalogs.

## Data Changes

None.

## API Changes

None.

## AI Changes

None.

## Tax Changes

s. 14 heads only. No rates.

## Security

Lane A: no `amountMinor`/`tan` in errors. Lane B: none this task; deferred `000`.

## Risks

Inventing `INTEREST` / sixth head.

## Test Plan

Vitest `kinds.test.ts`. Runtime unknown kind via `as FactKind`.

## Verification Against Spec

First-slice table + TDS not income + income heads s. 14.

## Rollback / Recovery

Delete `kinds.ts`; unions remain.

## Definition of Done

Tests/typecheck pass. Task completed.
