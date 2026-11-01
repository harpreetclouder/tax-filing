# Task: AIS labeled fields + Evidence

## ID

`008-02`

## Spec

`specs/008-ais-extraction.md`

## ADR

none

## Plan

`plans/008-02-ais-fields.md`

## Status

DONE

## Goal

Labeled salary/TDS/AY/employer → paise + Evidence. Missing → UNKNOWN. Multiple rows stay multiple facts. Unsupported sections skipped.

## Out of Scope

JSON/CSV (`008-03`). Review-policy (`008-04`).

## Acceptance Criteria

- [x] Labeled salary/TDS become integer paise
- [x] Missing labels → UNKNOWN
- [x] Unsupported sections not new kinds

## Tests

- [x] Labeled extract; skip interest/dividend; no FY→AY guess

## Security

Lane A: no page text in logs. Lane B: deferred (`000`).

## Definition of Done

- [x] Plan followed
- [x] Tests passed
- [x] Task completed when 008 done
