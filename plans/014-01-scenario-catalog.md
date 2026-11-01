# Implementation Plan: Scenario catalog

## Task

`tasks/active/014-01-scenario-catalog.md`

## Parent Spec

`specs/014-scenario-evals.md`

## ADR

none

## Goal

`datasets/evaluation/scenarios.ts` — typed synthetic cases.

## Files To Inspect

- `docs/architecture/itr-json-ay-2026-27-research.md` UC table
- `specs/005-tax-calculation.md` slab/87A numbers
- `packages/form16-extraction/src/fixtures/synthetic-pages.ts`

## Files Expected To Change

- `datasets/evaluation/scenarios.ts`
- `packages/scenario-evals/` scaffold

## Implementation Steps

1. Scenario type: id, title, stages[], expected outcomes (no real PII).
2. IDs: `UC-1`, `UC-2`, `UC-3`, `UC-4`, `UC-5`, `UC-6`, `SLAB-12L`, `SLAB-12L-PLUS`, `SLAB-24L`, `SLAB-OLD-10L`, `EXTRACT-AIS`, `PAISE-REMAINDER`.
3. Expected tax copied from existing exact tests / cited tables.

## Security

Synthetic PAN only `AAAAA9999A`. Lane B deferred.

## Test Plan

Unique IDs; forbidden real-looking PAN patterns besides the one fixture.

## Rollback

Delete catalog.

## Definition of Done

Catalog file + ID test.
