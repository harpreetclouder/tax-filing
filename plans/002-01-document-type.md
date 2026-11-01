# Implementation Plan: Document identity contract

## Task

`tasks/active/002-01-document-identity.md`

## Parent Spec

`specs/002-document-ingestion.md`

## ADR

none

## Goal

`Document` with required `documentId`, `caseId`, SHA-256 `contentHash` (hex), `mimeType`, `byteSize`; optional `pageCount` (omit if unknown, never invent).

## Current State

No `packages/document-domain`. Evidence cites opaque `documentId` strings.

## Files To Inspect

- `specs/002-document-ingestion.md`
- `packages/evidence/` (package layout)
- `packages/tax-domain/` (factory / DomainError pattern)

## Files Expected To Change

- `packages/document-domain/` (create)
- `docs/WORK_PROGRESS.md`
- task → `tasks/completed/` when done

## Implementation Steps

1. Scaffold `@tax-platform/document-domain` like evidence (package.json, tsconfig, vitest).
2. Failing tests: reject missing `caseId` / empty `contentHash`; reject non-SHA-256-hex hash; omit `pageCount` when unknown.
3. `createDocument` + `sha256Hex(bytes)` helper; `byteSize` must match bytes length when bytes supplied.
4. Default `documentType` to `UNKNOWN` (full enum closed in `002-02`).
5. Run package tests + root typecheck.

## Data Changes

Logical Document only. No DB.

## API Changes

None HTTP. Domain: `createDocument`, `sha256Hex`.

## AI Changes

None.

## Tax Changes

None. No salary extraction or tax calc.

## Security

Lane A: no document bytes in logs/errors; synthetic fixtures only; no Aadhaar.

Lane B: encryption / virus scan deferred (`000`).

## Risks

Inventing `pageCount` when unknown. Treating unknown MIME as PDF.

## Test Plan

- Reject missing caseId / contentHash
- contentHash is 64-char lowercase hex
- pageCount absent when not provided
- sha256Hex matches known fixture bytes

## Verification Against Spec

- [ ] Document requires documentId, caseId, SHA-256 contentHash, MIME type
- [ ] This slice does not extract salary or calculate tax

## Rollback / Recovery

Delete `packages/document-domain` if abandoned.

## Definition of Done

- [ ] Plan followed
- [ ] Tests pass
- [ ] Spec ACs for this slice verified
- [ ] `docs/WORK_PROGRESS.md` updated
- [ ] Task moved to `tasks/completed/`
