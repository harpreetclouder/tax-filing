# Task: ITR-1 schema validate

## ID

`006-03`

## Spec

`specs/006-itr-compiler.md`

## ADR

none

## Plan

`plans/006-03-schema-validate.md`

## Status

DONE

## Goal

Validate compiled JSON against vendored `ITR-1_2026_Main_V1.1.json` (draft-04). Fail closed. No LLM fix-up.

## Current State

Mapper exists.

## Out of Scope

ITR-2 schema, portal upload.

## Implementation Outline

1. Load vendored schema; SHA-256 pin from `schemas/itr/ay-2026-27/SOURCE.md`.
2. Draft-04 validate; invalid → structured failure, no payload.

## Acceptance Criteria

- [x] Schema validation against vendored files.

## Tests

- [x] UC-1 payload validates
- [x] Tampered AssessmentYear fails
- [x] Schema file hash matches SOURCE.md

## Security

Do not log JSON body. Lane B: deferred (`000`).

## Risks

Ajv draft-04 mismatch.

## Definition of Done

- [x] Plan followed
- [x] Tests passed
- [x] Spec AC
- [x] WORK_PROGRESS when 006 done
- [x] Task completed
