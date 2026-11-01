# Task: AIS classification rules

## ID

`008-01`

## Spec

`specs/008-ais-extraction.md`

## ADR

none (kinds reuse ADR-0001/0002/0003)

## Plan

`plans/008-01-ais-classifier.md`

## Status

DONE

## Goal

Rules classify AIS vs not-AIS. Form 16 / 26AS are negatives. Title alone is UNCERTAIN.

## Out of Scope

Field extract, LLM classify, tax.

## Acceptance Criteria

- [x] Synthetic AIS title+structure → `AIS`
- [x] Form 16 / 26AS not classified AIS

## Tests

- [x] Positive and negative fixtures

## Security

Lane A: signal codes only. Lane B: deferred (`000`).

## Definition of Done

- [x] Plan followed
- [x] Tests passed
- [x] Task completed when 008 done
