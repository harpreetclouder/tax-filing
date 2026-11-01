# Implementation Plan: 26AS log redaction

## Task

`tasks/active/009-05-form26as-logs.md`

## Parent Spec

`specs/009-form26as-extraction.md`

## ADR

none

## Goal

`safeForm26AsLogFields` omits PII.

## Files To Inspect

- `packages/ais-extraction/src/logging.ts`

## Files Expected To Change

- `packages/form26as-extraction/src/logging.ts`
- WORK_PROGRESS, AGENTS, specs README

## Implementation Steps

1. Log ids, classification, tdsRowCount, skip class.
2. No PAN/TAN/amounts/text.
3. Complete 009 ACs.

## Data / API / AI / Tax

None.

## Security

Lane A. Lane B: deferred (`000`).

## Test Plan

Redaction.

## Verification Against Spec

Logs omit PAN, TAN, amounts, evidence text.

## Rollback / Recovery

Remove logging.

## Definition of Done

009 COMPLETED; tasks moved.
