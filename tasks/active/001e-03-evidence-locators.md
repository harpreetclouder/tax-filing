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

READY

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

- [ ] USER_ENTRY allowed without page.
- [ ] Paged amount evidence requires pageNumber.
- [ ] Missing evidence text for a claimed amount cannot be STRONG.

## Tests

- [ ] USER_ENTRY vs paged amount locators

## Security

Lane A: do not log extractedText. Lane B: deferred (`000`).

## Risks

Dumping a whole page as one evidence for all fields.

## Definition of Done

- [ ] Plan exists and was followed
- [ ] Tests passed
- [ ] Spec ACs for this slice verified
- [ ] `docs/WORK_PROGRESS.md` updated
- [ ] Task moved to `tasks/completed/`
