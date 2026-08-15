# Task: Document identity contract

## ID

`002-01`

## Spec

`specs/002-document-ingestion.md`

## ADR

none

## Plan

`plans/002-01-document-type.md`

## Status

READY

## Goal

Document: documentId, caseId, SHA-256 contentHash, mimeType, byteSize, pageCount (omit if unknown).

## Current State

No document package.

## Out of Scope

Upload UX, virus scan, OCR vendor, extraction.

## Implementation Outline

1. Document type in `packages/document-domain`.
2. Reject missing caseId or hash.

## Acceptance Criteria

- [ ] Document cannot exist without caseId and contentHash.
- [ ] Hash is SHA-256 hex of original bytes.

## Tests

- [ ] Construction invariants

## Security

Lane A: do not log bytes or PAN-like filenames. Lane B: deferred (`000`).

## Risks

Pretending unknown MIME is PDF.

## Definition of Done

- [ ] Plan exists and was followed
- [ ] Tests passed
- [ ] Spec ACs for this slice verified
- [ ] `docs/WORK_PROGRESS.md` updated
- [ ] Task moved to `tasks/completed/`
