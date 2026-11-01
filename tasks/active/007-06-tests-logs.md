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

IN_PROGRESS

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

- [ ] Logs omit JSON and PAN
- [ ] All spec ACs checked

## Tests

- [ ] Log redaction
- [ ] Full UC-1 path
- [ ] No submit symbol

## Security

Lane A. Lane B: deferred (`000`).

## Risks

Leaking payload in error messages.

## Definition of Done

- [ ] Plan exists and was followed
- [ ] Tests passed
- [ ] Spec acceptance criteria covered by this task are verified
- [ ] `docs/WORK_PROGRESS.md` updated
- [ ] Task moved to `tasks/completed/`
