# Task: Evidence type and document ownership

## ID

`001e-01`

## Spec

`specs/001-evidence.md`

## ADR

`docs/adr/0002-evidence-topology.md`

## Plan

`plans/001e-01-evidence-type.md`

## Status

DONE

## Goal

First-class Evidence record owned by a Document (`documentId` required). Not nested `TaxFact.source`.

## Current State

`TaxFact.evidenceIds` is an opaque string list. No Evidence type.

## Out of Scope

Form 16 extraction, object store, OCR vendor.

## Implementation Outline

1. Evidence type: evidenceId, documentId, caseId, locator stubs, method, recordedAt.
2. Reject Evidence without documentId.
3. Package `packages/evidence` or colocated domain as the plan decides — prefer `packages/evidence` per PRODUCT_PLAN.

## Acceptance Criteria

- [x] Evidence cannot exist without `documentId` and `caseId`.
- [x] Evidence is not stored inside TaxFact.

## Tests

- [x] Construction rejects missing documentId

## Security

Lane A: never log extractedText. Lane B: deferred (`000`).

## Risks

Nesting source on TaxFact again.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec ACs for this slice verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
