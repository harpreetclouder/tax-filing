# Task: Approval + payload hash

## ID

`007-04`

## Spec

`specs/007-validate-approve.md`

## ADR

none

## Plan

`plans/007-04-approval-hash.md`

## Status

IN_PROGRESS

## Goal

Explicit taxpayer approval stores `approvedBy`, `approvedAt`, SHA-256 of approved bytes. Recompile clears approval.

## Current State

`ItrPrep` states exist after `007-01`.

## Out of Scope

LLM approve. RBAC (`000`). Submit.

## Implementation Outline

1. `approveItrPrep` only from `VALIDATED`.
2. Hash of exact payload bytes.
3. `invalidateOnRecompile` → `DRAFT_JSON`, approval cleared.

## Acceptance Criteria

- [ ] Approval required before download (with `007-05`)
- [ ] Approval records payload hash
- [ ] Recompile clears approval
- [ ] Invalid schema cannot be approved

## Tests

- [ ] Hash stored
- [ ] Recompile wipes approvedBy/hash
- [ ] DRAFT_JSON cannot approve

## Security

Lane A: log hash + caseId, not JSON/PAN. Lane B: deferred (`000`).

## Risks

Hashing a different serialization than download.

## Definition of Done

- [ ] Plan exists and was followed
- [ ] Tests passed
- [ ] Spec acceptance criteria covered by this task are verified
- [ ] `docs/WORK_PROGRESS.md` updated
- [ ] Task moved to `tasks/completed/`
