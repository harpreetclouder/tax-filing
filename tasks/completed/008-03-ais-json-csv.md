# Task: AIS JSON/CSV code parse

## ID

`008-03`

## Spec

`specs/008-ais-extraction.md`

## ADR

none

## Plan

`plans/008-03-ais-json-csv.md`

## Status

DONE

## Goal

Parse synthetic JSON/CSV in code. No whole-file LLM. Malformed JSON does not crash.

## Out of Scope

Official AIS JSON schema. OCR. LLM.

## Acceptance Criteria

- [x] JSON/CSV labeled rows extract
- [x] Whole-file LLM dump forbidden

## Tests

- [x] JSON + CSV fixtures; malformed JSON → MALFORMED

## Security

Lane A. Synthetic only. Lane B: deferred (`000`).

## Definition of Done

- [x] Plan followed
- [x] Tests passed
- [x] Task completed when 008 done
