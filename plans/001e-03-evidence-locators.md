# Implementation Plan: Evidence locator rules

## Task

`tasks/active/001e-03-evidence-locators.md`

## Parent Spec

`specs/001-evidence.md`

## ADR

`docs/adr/0002-evidence-topology.md`

## Goal

Validate locators: USER_ENTRY needs no page; paged amount rows need `pageNumber`; empty text cannot be STRONG; bbox is PDF user-space when present.

## Current State

Locator is an unvalidated stub.

## Files To Inspect

- `specs/001-evidence.md` locator + quality bands
- `packages/evidence/src/evidence.ts`

## Files Expected To Change

- `packages/evidence/src/evidence.ts`
- `packages/evidence/src/quality.ts` (create)
- `packages/evidence/src/locator.test.ts` (create)
- `packages/evidence/src/index.ts`
- `docs/WORK_PROGRESS.md`

## Implementation Steps

1. Failing tests: USER_ENTRY without page; paged amount missing page; quality STRONG vs PARTIAL vs ABSENT; invalid bbox.
2. `createEvidence`: `method=user` ⇒ `locatorKind=USER_ENTRY`, no page required; otherwise require integer `pageNumber` ≥ 1 (do not default to 1).
3. `boundingBox` if present: four finite numbers.
4. `evidenceQuality`: ABSENT / PARTIAL / STRONG per spec table. Missing `extractedText` on an amount row is not STRONG.
5. Tests + typecheck.

## Data Changes

None.

## API Changes

`evidenceQuality`. Tighter `createEvidence`.

## AI Changes

None.

## Tax Changes

None.

## Security

Lane A: quality/logs still omit `extractedText`. Lane B: deferred.

## Risks

Inventing page 1. Treating a whole page as one observation (not enforced beyond one Evidence row per create).

## Test Plan

UNIT: USER_ENTRY vs paged; STRONG requires text+page-or-user; ABSENT with no row.

## Verification Against Spec

USER_ENTRY without page; paged amount needs pageNumber; missing text ≠ STRONG.

## Rollback / Recovery

Revert locator validation.

## Definition of Done

- [x] Tests pass
- [x] Task completed
