# Task: Tests and log redaction

## ID

`007-06`

## Spec

`specs/007-validate-approve.md`

## ADR

none

## Plan

`plans/007-06-tests-logs.md`

## Status

DONE

## Goal

Cover spec ACs. Logs omit JSON and PAN. No LLM approve/patch.

## Current State

Package functions exist.

## Out of Scope

New behavior.

## Implementation Outline

1. UC-1 validate → approve → download.
2. `safePrepLogFields` redaction.
3. Confirm no submit / no LLM exports.

## Acceptance Criteria

- [x] Logs omit JSON and PAN
- [x] All spec ACs checked

## Tests

- [x] Log redaction
- [x] Full UC-1 path
- [x] No submit symbol

## Security

Lane A. Lane B: deferred (`000`).

## Risks

Leaking payload in error messages.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec acceptance criteria covered by this task are verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
