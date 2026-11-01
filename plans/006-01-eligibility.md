# Implementation Plan: ITR-1 eligibility

## Task

`tasks/active/006-01-eligibility.md`

## Parent Spec

`specs/006-itr-compiler.md`

## ADR

none

## Goal

`determineITRForm` + scaffold `@tax-platform/itr-compiler`.

## Current State

No package. `005` produces `TaxCalculation`.

## Files To Inspect

- `specs/006-itr-compiler.md`
- `packages/tax-engine/src/tax-calculation.ts`
- `packages/reconciliation/src/tax-engine-gate.ts`
- ITD page exclusions (spec Proposed Behavior)

## Files Expected To Change

- `packages/itr-compiler/` (create)

## Implementation Steps

1. Package like tax-engine (package.json, tsconfig, vitest, errors).
2. `determineITRForm({ taxCase, calculation, conflicts, residentialStatus })`.
3. ITR-1 when: AY `2026-27`, `residentialStatus === "RESIDENT"`, TI (calculation.totalIncome) ≤ ₹50,00,000 paise, no OPEN MATERIAL conflict, calculation present, fact kinds ⊆ {SALARY_GROSS, TDS, EMPLOYER, ASSESSMENT_YEAR, BANK_INTEREST}.
4. Else `{ form: "INELIGIBLE", reason }` — never emit ITR-2.
5. Do not invent director/CG/foreign-asset tests we have no facts for.

## Data / API / AI / Tax

None / none / none / no new rates.

## Security

Lane A: reasons use codes, not PAN. Lane B: deferred (`000`).

## Risks

Guessing residency.

## Test Plan

- Happy ITR-1
- TI 50,00,001 rupees ineligible
- RNOR/NR/missing residency ineligible
- OPEN conflict refuse
- No calculation refuse

## Verification Against Spec

Form by rules + reason.

## Rollback

Delete package.

## Definition of Done

Eligibility tests pass.
