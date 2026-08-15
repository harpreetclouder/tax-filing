# Task: Form 16 classification rules

## ID

`003-01`

## Spec

`specs/003-form16-extraction.md`

## ADR

none

## Plan

`plans/003-01-form16-classifier.md`

## Status

READY

## Goal

Rules baseline classifies FORM_16 vs UNKNOWN. LLM only if rules UNCERTAIN. Do not guess.

## Current State

Document contract required first (`002`).

## Out of Scope

Field extraction, tax, ITR. Full-document LLM classify.

## Implementation Outline

1. Rule signals: Form 16 / s. 203, Part A/B, salary/TDS tables.
2. Insufficient → UNKNOWN.
3. Optional LLM fallback later; not required to finish this task if rules suffice for fixtures.

## Acceptance Criteria

- [ ] Valid Form 16 fixture classified FORM_16 by rules.
- [ ] AIS/26AS fixtures not classified FORM_16.

## Tests

- [ ] Positive and negative fixtures (synthetic)

## Security

Lane A: no document text in logs. Lane B: deferred (`000`).

## Risks

Sending whole PDF to an LLM.

## Definition of Done

- [ ] Plan exists and was followed
- [ ] Tests passed
- [ ] Spec ACs for this slice verified
- [ ] `docs/WORK_PROGRESS.md` updated
- [ ] Task moved to `tasks/completed/`
