# Task: Form 26AS AY and deductor

## ID

`009-03`

## Spec

`specs/009-form26as-extraction.md`

## ADR

none

## Plan

`plans/009-03-form26as-ay-deductor.md`

## Status

DONE

## Goal

Extract printed AY and deductor name + TAN. TAN without amount is employer only.

## Out of Scope

Section-code mapping.

## Acceptance Criteria

- [x] AY as printed or UNKNOWN
- [x] Deductor + TAN when labeled

## Tests

- [x] AY; TAN-only row; skip TCS/challan

## Security

Lane A: TAN never logged. Lane B: deferred (`000`).

## Definition of Done

- [x] Plan followed
- [x] Tests passed
- [x] Task completed when 009 done
