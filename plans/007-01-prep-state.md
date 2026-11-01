# Implementation Plan: ITR prep state machine

## Task

`tasks/active/007-01-prep-state.md`

## Parent Spec

`specs/007-validate-approve.md`

## ADR

none

## Goal

`ItrPrep` parallel state machine. Does not replace `TaxCase.status`.

## Current State

No package.

## Files To Inspect

- `specs/007-validate-approve.md`
- `packages/tax-domain/src/tax-case.ts`

## Files Expected To Change

- `packages/validate-approve/` (create)

## Implementation Steps

1. Scaffold package (package.json, tsconfig, vitest, errors) like `itr-compiler`.
2. Closed set `DRAFT_JSON | VALIDATED | APPROVED | DOWNLOADED`.
3. `createItrPrep` starts `DRAFT_JSON` with payload SHA-256.
4. Transition helper refuses `DRAFT_JSON` → `DOWNLOADED` and any `SUBMITTED`.

## Data Changes

None.

## API Changes

None.

## AI Changes

None.

## Tax Changes

None.

## Security

Lane A: no payload in logs. Lane B: deferred (`000`).

## Risks

Putting prep states on `TaxCase`.

## Test Plan

Closed set; illegal transitions; `TaxCase.status` still OPEN/CLOSED.

## Verification Against Spec

Prep states are logical, not ITD ack; no submit state.

## Rollback / Recovery

Delete package.

## Definition of Done

Package compiles; state tests pass.
