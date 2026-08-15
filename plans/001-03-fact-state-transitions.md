# Implementation Plan: Fact state transitions

## Task

`tasks/active/001-03-fact-state-transitions.md`

## Parent Spec

`specs/001-tax-domain.md`

## ADR

`docs/adr/0003-composite-review-policy.md`

## Goal

Immutable transitions matching the spec table. `CANDIDATE_AUTO` is still `CANDIDATE`.

## Current State

Extraction `ACCEPTED` is blocked only at `createExtractedFact`.

## Files To Inspect

- `specs/001-tax-domain.md` Fact state
- `packages/tax-domain/src/tax-fact.ts`

## Files Expected To Change

- `packages/tax-domain/src/fact-state.ts` (create)
- `packages/tax-domain/src/fact-state.test.ts` (create)
- `packages/tax-domain/src/tax-fact.ts`
- `packages/tax-domain/src/index.ts`
- `specs/001-tax-domain.md` (transition table; already updated)
- `docs/WORK_PROGRESS.md`

## Implementation Steps

1. Failing tests for matrix, evidence, supersede.
2. `FACT_STATES`, `ALLOWED_NEXT`, `transitionFact`.
3. Guard `ACCEPTED` on create (non-extraction) and transition.
4. `replaceFact`, `supersedeFact` keep old facts.

## Data Changes

None.

## API Changes

None.

## AI Changes

None.

## Tax Changes

None. No calculation.

## Security

Lane A: no PII/amounts in errors. Lane B: none this task; deferred `000`.

## Risks

Allowing `UNKNOWN` → `ACCEPTED`.

## Test Plan

Vitest `fact-state.test.ts`.

## Verification Against Spec

New ACs: extraction `ACCEPTED`; evidence for salary/TDS; illegal transitions retained.

## Rollback / Recovery

Delete `fact-state.ts`.

## Definition of Done

Tests/typecheck pass. Task completed.
