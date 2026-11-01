# Implementation Plan: Tests and log redaction

## Task

`tasks/active/007-06-tests-logs.md`

## Parent Spec

`specs/007-validate-approve.md`

## ADR

none

## Goal

Verify all `007` ACs. Redact logs.

## Current State

Package modules exist.

## Files To Inspect

- `packages/validate-approve/src/*.ts`
- `packages/itr-compiler/src/test-helpers.ts`

## Files Expected To Change

- `packages/validate-approve/src/*.test.ts`
- `packages/validate-approve/src/logging.ts`

## Implementation Steps

1. `safePrepLogFields`: caseId, state, rule ids, pass/fail, payload hash. No JSON/PAN/account/amounts.
2. UC-1 integration: compile → validate → approve → download.
3. Assert package exports have no submit.

## Data Changes

None.

## API Changes

None.

## AI Changes

None.

## Tax Changes

None.

## Security

Lane A. Lane B: deferred (`000`). Synthetic PAN in fixtures only, never in logs.

## Risks

Error messages embedding payload.

## Test Plan

Redaction; UC-1 path; AC sweep.

## Verification Against Spec

Every acceptance criterion checked or explicitly incremental (`007-03` empty PDF rows).

## Rollback / Recovery

None.

## Definition of Done

Workspace tests + typecheck; spec COMPLETED; WORK_PROGRESS; tasks moved.
