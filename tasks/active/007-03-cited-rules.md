# Task: Cited official validation rules

## ID

`007-03`

## Spec

`specs/007-validate-approve.md`

## ADR

none

## Plan

`plans/007-03-cited-rules.md`

## Status

IN_PROGRESS

## Goal

Registry for CBDT Category A/B rules. Each implemented rule has id + PDF citation. Untranscribed rows skipped, not invented.

## Current State

PDFs cited in `schemas/itr/ay-2026-27/SOURCE.md`. No rows transcribed.

## Out of Scope

Inventing rules from memory. ITR-2 emit. Submit.

## Implementation Outline

1. `defineOfficialRule` requires citation.
2. Transcribed set may be empty this increment.
3. Platform gates (conflicts, pins, §9 checkers) are not PDF rules.

## Acceptance Criteria

- [ ] Implemented rule ids cite the CBDT PDF
- [ ] Uncited rule objects rejected
- [ ] Verification checkers use pinned pack only (no live crawl)

## Tests

- [ ] Uncited rule rejected
- [ ] Empty transcribed set does not invent rows

## Security

Lane A: log ruleId only. Lane B: deferred (`000`).

## Risks

Guessing PDF rule text.

## Definition of Done

- [ ] Plan exists and was followed
- [ ] Tests passed
- [ ] Spec acceptance criteria covered by this task are verified
- [ ] `docs/WORK_PROGRESS.md` updated
- [ ] Task moved to `tasks/completed/`
