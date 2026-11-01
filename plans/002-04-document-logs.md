# Implementation Plan: Document log redaction

## Task

`tasks/active/002-04-document-logs.md`

## Parent Spec

`specs/002-document-ingestion.md`

## ADR

none

## Goal

`safeDocumentLogFields`: `caseId`, `documentId`, `documentType`, `mimeType`, optional `pageCount`. Never bytes, filename, extracted text, or `contentHash`.

## Current State

Document + fixture store. No log helper.

## Files To Inspect

- `packages/evidence/src/logging.ts` (pattern)
- `specs/002-document-ingestion.md` Observability / Security

## Files Expected To Change

- `packages/document-domain/src/logging.ts`
- logging tests
- `docs/WORK_PROGRESS.md`
- mark `specs/002-document-ingestion.md` ACs when all `002` tasks done

## Implementation Steps

1. `safeDocumentLogFields(document)` returns allowlisted fields only.
2. Tests assert JSON has no `contentHash`, bytes, filename, or body keys.
3. Run full workspace tests + typecheck.
4. Check off spec ACs; update README / backlog / WORK_PROGRESS.

## Data Changes

None.

## API Changes

None HTTP.

## AI Changes

None.

## Tax Changes

None.

## Security

Lane A required. Lane B: deferred (`000`).

## Risks

Logging contentHash next to sensitive filenames.

## Test Plan

- Safe payload shape
- Round-trip serialize omits forbidden keys

## Verification Against Spec

- [ ] No document contents in logs

## Rollback / Recovery

Remove logging helper; keep domain types.

## Definition of Done

- [ ] Plan followed
- [ ] Tests pass
- [ ] Spec ACs verified
- [ ] `docs/WORK_PROGRESS.md` updated
- [ ] Task moved to `tasks/completed/`
