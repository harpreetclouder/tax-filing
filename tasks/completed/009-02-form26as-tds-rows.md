# Task: Form 26AS labeled TDS rows

## ID

`009-02`

## Spec

`specs/009-form26as-extraction.md`

## ADR

none

## Plan

`plans/009-02-form26as-tds-rows.md`

## Status

DONE

## Goal

Each labeled TDS row is a `TDS` fact + Evidence. Zero is `0`, missing is `UNKNOWN`. Do not invent `TDS_NON_SALARY`.

## Out of Scope

AY/deductor (`009-03`). Summing.

## Acceptance Criteria

- [x] Labeled TDS → paise candidates with Evidence
- [x] Missing TDS → UNKNOWN

## Tests

- [x] Salary + other TDS as two facts; zero vs missing

## Security

Lane A. Lane B: deferred (`000`).

## Definition of Done

- [x] Plan followed
- [x] Tests passed
- [x] Task completed when 009 done
