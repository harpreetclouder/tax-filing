# Implementation Plan: AIS labeled fields

## Task

`tasks/active/008-02-ais-fields.md`

## Parent Spec

`specs/008-ais-extraction.md`

## ADR

none

## Goal

Page-text labeled extract + Evidence. No summing. No FY→AY.

## Files To Inspect

- `packages/form16-extraction/src/extract-fields.ts`
- `packages/form16-extraction/src/amount-parse.ts`

## Files Expected To Change

- `packages/ais-extraction/src/extract-fields.ts`
- `packages/ais-extraction/src/amount-parse.ts`

## Implementation Steps

1. Copy tested paise parser (ADR-0001).
2. Labels: salary/employment income; TDS; Assessment Year YYYY-YY; Employer/Deductor + TAN.
3. One fact per labeled row (do not merge). Missing kind → UNKNOWN.
4. Interest/dividend/SFT/property/CG → skip codes, no BANK_INTEREST.

## Data / API / AI / Tax

None / none / none / none.

## Security

Lane A. Lane B: deferred (`000`).

## Test Plan

Labeled salary+TDS paise; missing UNKNOWN; skip interest; FY not AY.

## Verification Against Spec

Labeled only; no new kinds; no overwrite of TaxCase.assessmentYear.

## Rollback / Recovery

Remove extract-fields.

## Definition of Done

Field tests pass.
