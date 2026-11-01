# Task: AIS log redaction

## ID

`008-05`

## Spec

`specs/008-ais-extraction.md`

## ADR

none

## Plan

`plans/008-05-ais-logs.md`

## Status

DONE

## Goal

Logs: caseId, documentId, classification, skip class. No PAN, TAN, amounts, evidence text.

## Acceptance Criteria

- [x] Logs have no PAN / evidence text

## Tests

- [x] safeExtractLogFields redaction

## Security

Lane A. Lane B: deferred (`000`).

## Definition of Done

- [x] Plan followed
- [x] Tests passed
- [x] Spec ACs checked
- [x] WORK_PROGRESS updated
- [x] Task completed
