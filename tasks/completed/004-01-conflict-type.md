# Task: Conflict type

## ID

`004-01`

## Spec

`specs/004-reconciliation.md`

## ADR

none

## Plan

`plans/004-01-conflict-type.md`

## Status

DONE

## Goal

First-class `Conflict` record: conflictId, caseId, assessmentYear, kind, factIds (≥2), state OPEN|RESOLVED, resolution only when RESOLVED.

## Current State

No reconciliation package. TaxFacts can coexist; no Conflict type.

## Out of Scope

Detector, resolution, tax engine, HTTP.

## Implementation Outline

1. Scaffold `@tax-platform/reconciliation`.
2. `createConflict` invariants.

## Acceptance Criteria

- [x] Conflict requires ≥2 factIds, matching caseId/AY/kind.
- [x] OPEN has no resolution; RESOLVED requires resolution payload.

## Tests

- [x] Construction rejects invalid OPEN/RESOLVED shapes

## Security

Lane A: no amounts in Conflict type itself. Lane B: deferred (`000`).

## Risks

Nesting Conflict on TaxFact.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec ACs for this slice verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
