# Implementation Plan: Approval + hash

## Task

`tasks/active/007-04-approval-hash.md`

## Parent Spec

`specs/007-validate-approve.md`

## ADR

none

## Goal

Taxpayer approval binds SHA-256 of the exact bytes.

## Current State

`VALIDATED` reachable after gates.

## Files To Inspect

- `specs/007-validate-approve.md` approval section

## Files Expected To Change

- `packages/validate-approve/src/hash.ts`
- `packages/validate-approve/src/approve.ts`

## Implementation Steps

1. SHA-256 hex of UTF-8 `JSON.stringify(payload)` (same bytes as download).
2. `approveItrPrep` requires `VALIDATED`, matching hash, schema still valid, `approvedBy` + `approvedAt`.
3. `invalidateOnRecompile` → `DRAFT_JSON`, drop approved fields, new hash.

## Data Changes

None.

## API Changes

None.

## AI Changes

None. No LLM approve.

## Tax Changes

None.

## Security

Lane A: log hash not payload. Lane B: deferred (`000`).

## Risks

Canonicalization drift vs download.

## Test Plan

Approve stores hash; schema-invalid refuse; recompile clears; same-hash re-approve ok.

## Verification Against Spec

Hash recorded; recompile invalidates; no LLM.

## Rollback / Recovery

Remove approve module.

## Definition of Done

Approval tests pass.
