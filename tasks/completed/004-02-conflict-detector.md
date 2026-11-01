# Task: Conflict detector

## ID

`004-02`

## Spec

`specs/004-reconciliation.md`

## ADR

none

## Plan

`plans/004-02-conflict-detector.md`

## Status

DONE

## Goal

Deterministic scan: same conflict key + disagreeing comparable values → OPEN Conflict. Two employers not merged. Same amount → no Conflict (keep two facts). UNKNOWN vs amount is a conflict. Zero is a value.

## Current State

Depends on `004-01`.

## Out of Scope

Resolution, LLM, 005 engine.

## Implementation Outline

1. Conflict keys: SALARY_GROSS by employerFactId?; TDS by tan?; else kind.
2. `detectConflicts(taxCase, facts, options?)`.

## Acceptance Criteria

- [x] Disagreeing same-key amounts produce OPEN Conflict.
- [x] Two employers’ salaries are not merged.
- [x] Same amount is not a Conflict.
- [x] No averaging.

## Tests

- [x] Detection matrix including two-employer negative, zero vs UNKNOWN

## Security

Lane A: logs omit amounts. Lane B: deferred (`000`).

## Risks

Preferring AIS / latest document.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec ACs for this slice verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
