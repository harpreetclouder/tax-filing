# Task: Document fixture injector

## ID

`002-03`

## Spec

`specs/002-document-ingestion.md`

## ADR

none

## Plan

`plans/002-03-document-fixtures.md`

## Status

DONE

## Goal

In-memory/fixture-injectable storage so tests can supply synthetic PDFs/pages without an object store.

## Current State

Depends on `002-01`.

## Out of Scope

S3/R2, virus scan.

## Implementation Outline

1. Fixture store keyed by documentId.
2. Synthetic files only.

## Acceptance Criteria

- [x] Tests can inject a Document without network storage.
- [x] Duplicate hash on same case is recorded, not silently replaced.

## Tests

- [x] Inject and retrieve fixture
- [x] Duplicate hash retained

## Security

Lane A: redacted/synthetic fixtures only. Lane B: deferred (`000`).

## Risks

Real Form 16 in git.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec ACs for this slice verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
