# Implementation Plan: Evidence AC tests and log redaction

## Task

`tasks/active/001e-04-evidence-tests.md`

## Parent Spec

`specs/001-evidence.md`

## ADR

`docs/adr/0002-evidence-topology.md`

## Goal

Sweep `001-evidence` ACs. Confirm logs never contain `extractedText`.

## Current State

Covered by `001e-01`–`001e-03` tests. This task is verification, not new locators.

## Files To Inspect

- `specs/001-evidence.md` Acceptance Criteria
- `packages/evidence/src/*.test.ts`

## Files Expected To Change

- `docs/WORK_PROGRESS.md`
- `specs/001-evidence.md` (check ACs)
- task → completed

## Implementation Steps

1. Map each spec AC to an existing test name.
2. Confirm redaction tests still pass (`npm test`).
3. Mark spec ACs and complete the task.

## AC matrix

| Spec AC | Test |
|---|---|
| Evidence requires documentId | `createEvidence` / cannot exist without documentId |
| Material ACCEPTED needs evidenceId | `acceptCitedFact` / cannot ACCEPTED salary with empty evidenceIds |
| Two documents cite one salary | `appendCitation` / two documents without dropping the first |
| TaxFact has no page/bbox | `createEvidence` / stores extractedText on Evidence, not on TaxFact |
| Logs omit evidence text | `safeEvidenceLogFields` / omits extractedText |

## Data / API / AI / Tax

None.

## Security

Lane A: redaction tests. Lane B: deferred (`000`).

## Verification Against Spec

Full AC list checked after `npm test`.

## Rollback / Recovery

None (docs-only if no new tests).

## Definition of Done

- [x] Tests pass
- [x] Spec ACs checked
- [x] Task completed
