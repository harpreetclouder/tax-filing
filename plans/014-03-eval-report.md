# Implementation Plan: Benchmark report

## Task

`tasks/active/014-03-eval-report.md`

## Parent Spec

`specs/014-scenario-evals.md`

## ADR

none

## Goal

`buildReport` + `npm run eval`.

## Files Expected To Change

- `packages/scenario-evals/src/report.ts`
- `packages/scenario-evals/src/logging.ts`
- root `package.json` script `eval`
- `evaluation/regression/.gitignore` if writing last-run.json

## Implementation Steps

1. Rates: extractExact, taxExact, schemaValid, refusalAccuracy.
2. Timings: p50/p95 durationMs.
3. `safeEvalLogFields` / report JSON omit PAN/Aadhaar/account/pageTexts.
4. Root script `eval`.

## Security

Lane A. Lane B deferred.

## Test Plan

Redaction; eval script invokes tests.

## Rollback

Remove script.

## Definition of Done

014 ACs checked; WORK_PROGRESS.
