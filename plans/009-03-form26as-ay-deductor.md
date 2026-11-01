# Implementation Plan: 26AS AY / deductor

## Task

`tasks/active/009-03-form26as-ay-deductor.md`

## Parent Spec

`specs/009-form26as-extraction.md`

## ADR

none

## Goal

AY + deductor/TAN. Skip TCS/challan.

## Files To Inspect

- `specs/009-form26as-extraction.md` field list

## Files Expected To Change

- `packages/form26as-extraction/src/extract-fields.ts`

## Implementation Steps

1. Assessment Year YYYY-YY only.
2. Deductor/Employer + TAN.
3. TCS / challan / advance tax → skip codes.

## Data / API / AI / Tax

None.

## Security

Lane A. Lane B: deferred (`000`).

## Test Plan

AY present; TAN without amount; skip TCS.

## Verification Against Spec

No section-code mapping.

## Rollback / Recovery

Drop those collectors.

## Definition of Done

AY/deductor tests pass.
