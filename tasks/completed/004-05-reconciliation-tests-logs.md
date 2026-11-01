# Task: Reconciliation tests and log redaction

## ID

`004-05`

## Spec

`specs/004-reconciliation.md`

## ADR

none

## Plan

`plans/004-05-reconciliation-tests-logs.md`

## Status

DONE

## Goal

Safe log helper: caseId, conflictId, kind, state. Never amountMinor, PAN, evidence text, TAN. Close remaining spec ACs.

## Current State

Depends on `004-01`–`004-04`.

## Out of Scope

HTTP.

## Implementation Outline

1. `safeConflictLogFields`.
2. Regression: never average golden pair.
3. Mark spec ACs; spec COMPLETED if all slices done.

## Acceptance Criteria

- [x] Logs omit amounts.
- [x] No averaging golden pair.
- [x] LLM cannot resolve (covered).

## Tests

- [x] Log redaction + average forbidden

## Security

Lane A required. Lane B: deferred (`000`).

## Risks

Logging TAN from employer facts.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec ACs verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
