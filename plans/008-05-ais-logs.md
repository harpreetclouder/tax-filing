# Implementation Plan: AIS log redaction

## Task

`tasks/active/008-05-ais-logs.md`

## Parent Spec

`specs/008-ais-extraction.md`

## ADR

none

## Goal

`safeAisLogFields` omits PII. Skip class included.

## Files To Inspect

- `packages/form16-extraction/src/logging.ts`

## Files Expected To Change

- `packages/ais-extraction/src/logging.ts`
- docs: WORK_PROGRESS, AGENTS, specs README

## Implementation Steps

1. Log caseId, documentId, classification, skip codes, fact counts/kinds/states.
2. No PAN, TAN, amounts, evidence text, page text.
3. Complete spec ACs.

## Data / API / AI / Tax

None.

## Security

Lane A. Lane B: deferred (`000`).

## Test Plan

Redaction against a dirty extract result.

## Verification Against Spec

Logs have no PAN / evidence text.

## Rollback / Recovery

Remove logging helper.

## Definition of Done

008 COMPLETED; tasks moved.
