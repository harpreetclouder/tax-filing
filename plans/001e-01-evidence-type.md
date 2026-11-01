# Implementation Plan: Evidence type and document ownership

## Task

`tasks/active/001e-01-evidence-type.md`

## Parent Spec

`specs/001-evidence.md`

## ADR

`docs/adr/0002-evidence-topology.md`

## Goal

First-class `Evidence` owned by a Document (`documentId` required). Not nested `TaxFact.source`. Locator rules wait for `001e-03`.

## Current State

`TaxFact.evidenceIds` is opaque. No Evidence type. No `002` Document package yet; tests inject `documentId`.

## Files To Inspect

- `specs/001-evidence.md`
- `docs/adr/0002-evidence-topology.md`
- `packages/tax-domain/src/tax-fact.ts`

## Files Expected To Change

- `packages/evidence/` (create)
- `docs/WORK_PROGRESS.md`
- this task → `tasks/completed/`

## Implementation Steps

1. Scaffold `packages/evidence` like `tax-domain` (workspace).
2. Failing tests: missing `documentId` / `caseId`; log helper omits `extractedText`; TaxFact has no `source` / page / bbox.
3. `createEvidence`: UUID, required ids, `method` closed set, store `extractedText` on the record, stub `locator`.
4. `safeEvidenceLogFields`: caseId, documentId, evidenceId, method, versions. Never `extractedText`.
5. `npm test` + typecheck workspaces.

## Data Changes

Logical Evidence only.

## API Changes

None HTTP. Domain: `createEvidence`.

## AI Changes

None (method may be `llm` as a tag only).

## Tax Changes

None.

## Security

Lane A: no `extractedText` in logs or error messages; redacted fixtures (`[redacted]` text). No Aadhaar.

Lane B: encryption of `extractedText` deferred (`000`).

## Risks

Putting locators on TaxFact. Logging evidence text.

## Test Plan

- Construction rejects missing documentId/caseId
- Evidence is a separate object from TaxFact
- TaxFact JSON/keys have no `source`, `pageNumber`, `boundingBox`
- Logs omit extractedText

## Verification Against Spec

- [ ] Evidence requires `documentId`
- [ ] Evidence requires `caseId`
- [ ] TaxFact has no page/bbox fields (this slice)

`001e-02` covers ACCEPTED-without-evidence. `001e-03` locators.

## Rollback / Recovery

Delete `packages/evidence`.

## Definition of Done

- [x] Tests pass
- [x] Task completed
- [x] WORK_PROGRESS updated
