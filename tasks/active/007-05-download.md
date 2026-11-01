# Task: Download approved bytes

## ID

`007-05`

## Spec

`specs/007-validate-approve.md`

## ADR

none

## Plan

`plans/007-05-download.md`

## Status

IN_PROGRESS

## Goal

Download returns the approved bytes only. Blocked without approval, without pins, or when download flag is off. No submit API.

## Current State

Approval hash exists after `007-04`.

## Out of Scope

Portal submit (`013`). Payment. Aadhaar e-verify.

## Implementation Outline

1. `downloadApprovedBytes` requires `APPROVED`/`DOWNLOADED` + matching hash + `downloadEnabled`.
2. Repeat download same hash allowed.
3. Missing calculation pins block validate (hence download).

## Acceptance Criteria

- [ ] Approval required before download
- [ ] Download blocked if TaxCalculation lacks pins
- [ ] No submit API

## Tests

- [ ] Unapproved download refused
- [ ] Second download same hash ok
- [ ] Missing pins stay DRAFT_JSON
- [ ] No submit export

## Security

Lane A: do not log bytes. Lane B: deferred (`000`).

## Risks

Returning a recompiled payload.

## Definition of Done

- [ ] Plan exists and was followed
- [ ] Tests passed
- [ ] Spec acceptance criteria covered by this task are verified
- [ ] `docs/WORK_PROGRESS.md` updated
- [ ] Task moved to `tasks/completed/`
