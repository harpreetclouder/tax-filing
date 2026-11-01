# Implementation Plan: Download approved bytes

## Task

`tasks/active/007-05-download.md`

## Parent Spec

`specs/007-validate-approve.md`

## ADR

none

## Goal

Return approved bytes only. No submit.

## Current State

Approval hash exists.

## Files To Inspect

- `specs/007-validate-approve.md` download / non-goals

## Files Expected To Change

- `packages/validate-approve/src/download.ts`
- `packages/validate-approve/src/index.ts`

## Implementation Steps

1. `downloadApprovedBytes({ prep, payload, downloadEnabled })`.
2. Require `downloadEnabled === true`, state `APPROVED` or `DOWNLOADED`, hash equals `approvedHash`.
3. Repeat download allowed. Feature flag off → refuse.
4. Do not export submit / portal / ITD client.

## Data Changes

None.

## API Changes

None (in-process only).

## AI Changes

None.

## Tax Changes

None.

## Security

Lane A: no bytes in logs. Lane B: deferred (`000`). Feature-flag download; synthetic only.

## Risks

Serving unapproved or recompiled JSON.

## Test Plan

Unapproved refuse; flag off refuse; twice same hash; missing pins never validate.

## Verification Against Spec

Approval before download; no submit; pins required.

## Rollback / Recovery

Remove download module.

## Definition of Done

Download tests pass; no submit export.
