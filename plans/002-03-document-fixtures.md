# Implementation Plan: Document fixture injector

## Task

`tasks/active/002-03-document-fixtures.md`

## Parent Spec

`specs/002-document-ingestion.md`

## ADR

none

## Goal

In-memory fixture store keyed by `documentId` so tests inject synthetic documents/bytes without object storage. Duplicate hash on same case records both documents; never silently replace.

## Current State

Document create exists. No store.

## Files To Inspect

- `packages/document-domain/src/document.ts`
- `specs/002-document-ingestion.md` (duplicate hash edge case)

## Files Expected To Change

- `packages/document-domain/src/fixture-store.ts`
- tests
- `docs/WORK_PROGRESS.md`

## Implementation Steps

1. `DocumentFixtureStore`: `put(document, bytes?)`, `get(documentId)`, `getBytes(documentId)`, `listByCase(caseId)`.
2. On put with same `documentId`, reject or replace-by-id only when explicitly same id; **different** documentIds with same hash+caseId both retained.
3. Synthetic bytes only in tests (e.g. `Buffer.from("synthetic-form16-v1")`).
4. Optional page text map later; not required for contract ACs.

## Data Changes

In-memory only.

## API Changes

None HTTP.

## AI Changes

None.

## Tax Changes

None.

## Security

Lane A: synthetic fixtures only; never commit real Form 16 / PAN. Lane B: deferred (`000`).

## Risks

Real taxpayer PDFs in git.

## Test Plan

- Inject and retrieve by documentId
- Two docs same case + same contentHash both listed
- No network calls

## Verification Against Spec

- [ ] Fixture-injectable for tests
- [ ] Duplicate hash on same case recorded, not silently replaced

## Rollback / Recovery

Remove fixture-store module.

## Definition of Done

- [ ] Plan followed
- [ ] Tests pass
- [ ] Spec ACs verified
- [ ] `docs/WORK_PROGRESS.md` updated
- [ ] Task moved to `tasks/completed/`
