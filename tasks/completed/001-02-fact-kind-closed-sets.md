# Task: Fact-kind and income-head closed sets

## ID

`001-02`

## Spec

`specs/001-tax-domain.md`

## ADR

`docs/adr/0001-inr-integer-paise.md`

## Plan

`plans/001-02-fact-kind-closed-sets.md`

## Status

DONE

## Goal

Lock first-slice `kind` / `category` / `incomeHead` catalogs. Unknown kinds and s. 14 mismatches are rejected. Do not add interest, CG, or deduction kinds.

## Current State

Unions exist on `TaxFact`, but SALARY_GROSS can take a wrong `incomeHead`, and unknown kinds are not checked at runtime.

## Out of Scope

- State machine (`001-03`)
- New fact kinds beyond the spec table
- Tax calc, ITR JSON, evidence

## Implementation Outline

1. Catalog constants for kinds, categories, s. 14 heads.
2. Kind → category / incomeHead rules.
3. Kind → allowed value type.
4. Wire into `createTaxFact`. Tests.

## Acceptance Criteria

- [x] Only `SALARY_GROSS`, `TDS`, `ASSESSMENT_YEAR`, `EMPLOYER` are first-slice kinds.
- [x] Income heads are the five s. 14 heads only.
- [x] `SALARY_GROSS` is `INCOME` + `SALARIES` only.
- [x] `TDS` is `TAX_CREDIT` with no `incomeHead`.
- [x] Unknown kinds (e.g. `INTEREST`) are rejected.

## Tests

- [x] Exhaustive catalog lists
- [x] Kind/category/head mismatches
- [x] Unknown kind at runtime

## Security

Lane A: no amounts/TAN in errors. Lane B: deferred (`000`).

## Risks

Adding extra kinds here would fork `003` and ITR mapping.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec acceptance criteria covered by this task are verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
