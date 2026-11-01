# Implementation Plan: AIS classifier

## Task

`tasks/active/008-01-ais-classifier.md`

## Parent Spec

`specs/008-ais-extraction.md`

## ADR

none

## Goal

`classifyAisByRules` → AIS | UNKNOWN | UNCERTAIN.

## Files To Inspect

- `packages/form16-extraction/src/classify.ts`
- `packages/form16-extraction/src/fixtures/synthetic-pages.ts`

## Files Expected To Change

- `packages/ais-extraction/` (create)

## Implementation Steps

1. Scaffold package like form16-extraction.
2. Strong: “Annual Information Statement”. Support: information category / salary / TDS. Negative: Form 16, 26AS.
3. Title alone → UNCERTAIN. Title+support → AIS. Form 16/26AS → not AIS.

## Data / API / AI / Tax

None / `extractAis` later / no LLM this task / none.

## Security

Lane A: codes only. Lane B: deferred (`000`).

## Test Plan

AIS fixture → AIS. Form 16 / 26AS / noise → not AIS. Title-only → UNCERTAIN.

## Verification Against Spec

Classify AIS vs not-AIS; insufficient → UNKNOWN.

## Rollback / Recovery

Delete package.

## Definition of Done

Classifier tests pass.
