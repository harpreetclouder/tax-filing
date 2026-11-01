# Implementation Plan: Reconciliation logs and remaining ACs

## Task

`tasks/active/004-05-reconciliation-tests-logs.md`

## Parent Spec

`specs/004-reconciliation.md`

## ADR

none

## Goal

`safeConflictLogFields`; golden no-average; mark spec COMPLETED if all ACs pass.

## Files Expected To Change

- `packages/reconciliation/src/logging.ts` + tests
- `specs/004-reconciliation.md` ACs + Status COMPLETED
- AGENTS.md, specs/README.md, README, backlog, WORK_PROGRESS
- move `004-01`…`004-05` to `tasks/completed/`

## Implementation Steps

1. Log: caseId, conflictId, kind, state, factId count — never amountMinor, PAN, TAN, evidence text.
2. Test stringify omit.
3. Check spec ACs; COMPLETED.
4. npm test + typecheck workspaces.

## Security

Lane A required.

## Verification Against Spec

All ACs checked.

## Definition of Done

Plan followed; tests; docs; tasks completed.
