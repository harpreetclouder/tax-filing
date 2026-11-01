# Implementation Plan: Form 26AS classifier

## Task

`tasks/active/009-01-form26as-classifier.md`

## Parent Spec

`specs/009-form26as-extraction.md`

## ADR

none

## Goal

`classifyForm26AsByRules`.

## Files To Inspect

- `packages/ais-extraction/src/classify.ts`
- `packages/form16-extraction/src/fixtures/synthetic-pages.ts`

## Files Expected To Change

- `packages/form26as-extraction/` (create)

## Implementation Steps

1. Scaffold like AIS extraction.
2. Strong: Form 26AS. Support: tax credit statement, Part, TDS. Negative: Form 16, AIS.
3. Title alone → UNCERTAIN.

## Data / API / AI / Tax

None / extract later / no LLM / none.

## Security

Lane A. Lane B: deferred (`000`).

## Test Plan

26AS fixture; Form 16 / AIS / title-only.

## Verification Against Spec

Classify 26AS vs not; no guessing.

## Rollback / Recovery

Delete package.

## Definition of Done

Classifier tests pass.
