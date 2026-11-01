# Task: Schema validation gate

## ID

`007-02`

## Spec

`specs/007-validate-approve.md`

## ADR

none

## Plan

`plans/007-02-schema-gate.md`

## Status

DONE

## Goal

Vendored AY 2026-27 JSON Schema must pass before `VALIDATED`. Invalid schema cannot be approved.

## Current State

`validateItr1Schema` lives in `@tax-platform/itr-compiler`.

## Out of Scope

Invented business rules. Full PDF transcription (`007-03`). Submit.

## Implementation Outline

1. Reuse ITR-1 schema validator.
2. ITR-1 payload against ITR-2 schema fails.
3. Schema fail stays `DRAFT_JSON`.

## Acceptance Criteria

- [x] Invalid schema cannot be approved
- [x] ITR-1 payload through ITR-2 schema fails

## Tests

- [x] UC-1 schema pass
- [x] Tampered AssessmentYear fail
- [x] Wrong-form schema fail

## Security

Lane A: no JSON/PAN in logs. Lane B: deferred (`000`).

## Risks

Duplicating schema files.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec acceptance criteria covered by this task are verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
