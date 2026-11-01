# Task: Conflict resolution via 001 transitions

## ID

`004-03`

## Spec

`specs/004-reconciliation.md`

## ADR

none

## Plan

`plans/004-03-conflict-resolution.md`

## Status

DONE

## Goal

Taxpayer resolution: acceptedFactId; losers REJECTED or SUPERSEDED via 001 transitions. Winner does not auto-ACCEPTED. LLM cannot resolve.

## Current State

Depends on `004-01`.

## Out of Scope

HTTP API, tax engine.

## Implementation Outline

1. `resolveConflict` with resolvedBy taxpayer.
2. Use `transitionFact` only.

## Acceptance Criteria

- [x] Resolution cites factIds.
- [x] Uses 001 transitions; no new fact state.
- [x] Winner not auto-ACCEPTED.
- [x] LLM cannot resolve (no llm resolvedBy).

## Tests

- [x] Resolve happy path + reject missing factIds / LLM resolver

## Security

Lane A: log ids/kind/state only. Lane B: RBAC deferred (`000`).

## Risks

Auto-ACCEPT winner.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec ACs verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
