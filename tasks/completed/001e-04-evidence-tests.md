# Task: Evidence tests and log redaction

## ID

`001e-04`

## Spec

`specs/001-evidence.md`

## ADR

`docs/adr/0002-evidence-topology.md`

## Plan

`plans/001e-04-evidence-tests.md`

## Status

DONE

## Goal

Verify `001-evidence` ACs including no evidence text in logs.

## Current State

Depends on `001e-01`–`001e-03`.

## Out of Scope

New locator kinds, extraction.

## Implementation Outline

1. Map spec ACs to tests.
2. Safe-log helper omits extractedText.

## Acceptance Criteria

- [x] Spec test strategy for evidence covered.
- [x] Logs cannot contain evidence text.

## Tests

- [x] Redaction assertions

## Security

Lane A: redaction tests required. Lane B: deferred (`000`).

## Risks

Logging snippets in test debug.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec ACs verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
