# Task: Document log redaction tests

## ID

`002-04`

## Spec

`specs/002-document-ingestion.md`

## ADR

none

## Plan

`plans/002-04-document-logs.md`

## Status

DONE

## Goal

Logs: caseId, documentId, documentType, MIME, pageCount. Never bytes, PAN-like names, hashes-as-PAN.

## Current State

Depends on `002-01`.

## Out of Scope

Upload API.

## Implementation Outline

1. Safe log fields.
2. Redaction tests.

## Acceptance Criteria

- [x] Document logs omit bytes and file contents.

## Tests

- [x] Safe payload assertions

## Security

Lane A required. Lane B: deferred (`000`).

## Risks

Logging contentHash next to PAN in filenames.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec ACs verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
