# Implementation Plan: Conflict resolution

## Task

`tasks/active/004-03-conflict-resolution.md`

## Parent Spec

`specs/004-reconciliation.md`

## ADR

none

## Goal

`resolveConflict` taxpayer-only; losers via `transitionFact` to REJECTED or SUPERSEDED; winner stays CANDIDATE/NEEDS_REVIEW (not ACCEPTED).

## Files To Inspect

- `packages/tax-domain/src/tax-fact.ts` (`transitionFact`, `replaceFact`)
- `packages/tax-domain/src/fact-state.ts`

## Files Expected To Change

- `packages/reconciliation/src/resolve.ts`
- tests

## Implementation Steps

1. Input: conflict, facts, acceptedFactId, loserDisposition REJECTED|SUPERSEDED, resolvedBy must be `taxpayer`, resolvedAt.
2. Reject if acceptedFactId not in conflict.factIds; reject resolvedBy llm/system-auto.
3. Reject if conflict already RESOLVED.
4. Return { conflict: RESOLVED with resolution, facts: updated via transitionFact }.
5. Do not call createExtractedFact with ACCEPTED.

## Security

Logs: ids only.

## Test Plan

- Winner not ACCEPTED
- Losers REJECTED
- Missing acceptedFactId throws
- resolvedBy `llm` throws

## Verification Against Spec

Resolution uses 001 transitions; LLM cannot resolve.

## Definition of Done

Plan followed; tests pass.
