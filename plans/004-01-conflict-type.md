# Implementation Plan: Conflict type

## Task

`tasks/active/004-01-conflict-type.md`

## Parent Spec

`specs/004-reconciliation.md`

## ADR

none

## Goal

`Conflict` type + `createConflict` in `@tax-platform/reconciliation`.

## Current State

No package.

## Files To Inspect

- `specs/004-reconciliation.md`
- `packages/tax-domain/` (DomainError, TaxFact, TaxCase)
- `packages/evidence/` (scaffold)

## Files Expected To Change

- `packages/reconciliation/` (create)
- tests
- `docs/WORK_PROGRESS.md`

## Implementation Steps

1. Scaffold package like evidence (package.json, tsconfig, vitest, errors.ts).
2. Types: ConflictState OPEN|RESOLVED; Resolution { acceptedFactId, rejectedOrSupersededFactIds, resolvedBy, resolvedAt }.
3. `createConflict`: require caseId, AY, kind, ≥2 unique factIds; OPEN forbids resolution; RESOLVED requires it; resolvedBy closed: `taxpayer` only (no llm).
4. Tests for invariants.

## Data / API / AI / Tax

Logical only. No HTTP. No AI. No tax calc.

## Security

Lane A: Conflict record stores ids not amounts. Lane B: deferred (`000`).

## Risks

Storing amounts on Conflict.

## Test Plan

- Reject <2 factIds, duplicate ids, empty caseId
- OPEN + resolution rejected
- RESOLVED without resolution rejected

## Verification Against Spec

Conflict fields as Proposed Behavior.

## Rollback

Delete package.

## Definition of Done

Plan followed; tests; WORK_PROGRESS; task completed when whole 004 done or per-slice.
