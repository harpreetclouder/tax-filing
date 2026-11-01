# Implementation Plan: Evidence citations and ACCEPTED invariant

## Task

`tasks/active/001e-02-evidence-citations.md`

## Parent Spec

`specs/001-evidence.md`

## ADR

`docs/adr/0002-evidence-topology.md`

## Goal

`evidenceIds` must resolve to Evidence on the same case. Material salary/TDS cannot become `ACCEPTED` with empty or dangling citations. One fact may cite many documents.

## Current State

`transitionFact(..., "ACCEPTED")` only checks non-empty strings. Dangling ids pass. No helper to append a second document’s evidence.

## Files To Inspect

- `specs/001-evidence.md` Citation + Acceptance invariant
- `packages/tax-domain/src/fact-state.ts` `assertAcceptedAllowed`
- `packages/evidence/src/evidence.ts`

## Files Expected To Change

- `packages/evidence/src/citations.ts` (create)
- `packages/evidence/src/citations.test.ts` (create)
- `packages/evidence/src/index.ts`
- `docs/WORK_PROGRESS.md`
- task → `tasks/completed/`

## Implementation Steps

1. Failing tests: dangling id; empty ACCEPTED salary; two document citations retained.
2. `assertCitations(fact, evidence[])` — each id exists and `caseId` matches. No `extractedText` in errors.
3. `appendCitation(fact, evidence)` — same case; keep prior ids; skip duplicate id.
4. `acceptCitedFact(fact, evidence[])` — `assertCitations` then `transitionFact(..., "ACCEPTED")`.
5. `npm test` and typecheck.

## Data Changes

None.

## API Changes

Domain functions only. No HTTP.

## AI Changes

None.

## Tax Changes

None.

## Security

Lane A: errors/logs use ids only. Lane B: deferred (`000`).

## Risks

Accepting dangling string ids.

## Test Plan

- Broken citation rejected (`CITATION_MISSING`)
- Wrong-case Evidence rejected
- Empty evidenceIds cannot ACCEPTED salary/TDS
- One fact cites two Evidence rows (two `documentId`s); prior id kept

## Verification Against Spec

- Material ACCEPTED needs at least one resolving `evidenceId`
- Two documents can cite the same salary fact without deleting prior evidence

## Rollback / Recovery

Remove `citations.ts` and tests.

## Definition of Done

- [x] Tests pass
- [x] Task completed
- [x] WORK_PROGRESS updated
