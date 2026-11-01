# Task: Evidence locator rules

## ID

`001e-03`

## Spec

`specs/001-evidence.md`

## ADR

`docs/adr/0002-evidence-topology.md`

## Plan

`plans/001e-03-evidence-locators.md`

## Status

DONE

## Goal

Locators: page + text + optional PDF bbox; USER_ENTRY needs no page.

## Current State

No locator type.

## Out of Scope

OCR, reviewer UI.

## Implementation Outline

1. Locator kinds including USER_ENTRY.
2. Amount observations on PDFs require pageNumber.
3. bbox in PDF user-space points when present.

## Acceptance Criteria

- [x] USER_ENTRY allowed without page.
- [x] Paged amount evidence requires pageNumber.
- [x] Missing evidence text for a claimed amount cannot be STRONG.

## Tests

- [x] USER_ENTRY vs paged amount locators

## Security

Lane A: do not log extractedText. Lane B: deferred (`000`).

## Risks

Dumping a whole page as one evidence for all fields.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec ACs for this slice verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
