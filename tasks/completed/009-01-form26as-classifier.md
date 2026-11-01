# Task: Form 26AS classification

## ID

`009-01`

## Spec

`specs/009-form26as-extraction.md`

## ADR

none

## Plan

`plans/009-01-form26as-classifier.md`

## Status

DONE

## Goal

Rules classify FORM_26AS vs not. Form 16 / AIS are negatives.

## Out of Scope

Field extract, LLM, tax.

## Acceptance Criteria

- [x] Synthetic 26AS → `FORM_26AS`
- [x] Form 16 / AIS not classified 26AS

## Tests

- [x] Positive and negative fixtures

## Security

Lane A: codes only. Lane B: deferred (`000`).

## Definition of Done

- [x] Plan followed
- [x] Tests passed
- [x] Task completed when 009 done
