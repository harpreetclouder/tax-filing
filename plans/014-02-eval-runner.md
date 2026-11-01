# Implementation Plan: Eval runner

## Task

`tasks/active/014-02-eval-runner.md`

## Parent Spec

`specs/014-scenario-evals.md`

## ADR

none

## Goal

`runCatalog()` in `@tax-platform/scenario-evals`.

## Files To Inspect

- extractForm16, detectConflicts, calculateTax, compileItr1
- itr-compiler inputs

## Files Expected To Change

- `packages/scenario-evals/src/run.ts`
- `packages/scenario-evals/src/score.ts`

## Implementation Steps

1. Extract stage: compare documentType + salary/TDS paise or failure class.
2. Reconcile: OPEN MATERIAL or none.
3. Calculate: exact amountMinor or refusal code.
4. Compile: schema valid + AY 2026 or refusal/ineligible code.
5. Exact equality only.

## Security

Do not log page text. Lane B deferred.

## Test Plan

Catalog run all pass vs expected.

## Rollback

Delete runner.

## Definition of Done

Catalog integration test green.
