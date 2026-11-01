# Implementation Plan: Schema validate

## Task

`tasks/active/006-03-schema-validate.md`

## Parent Spec

`specs/006-itr-compiler.md`

## ADR

none

## Goal

Draft-04 validate against vendored ITR-1 schema. Fail closed.

## Files To Inspect

- `schemas/itr/ay-2026-27/ITR-1_2026_Main_V1.1.json`
- `schemas/itr/ay-2026-27/SOURCE.md` SHA-256 `6a0ef9f64065431879dcc724869d8455a640bcf11279d1818eb19f11448ce763`

## Files Expected To Change

- `packages/itr-compiler/src/validate.ts`
- package.json dependency (`ajv` draft-04 — use Ajv v6 or `ajv-draft-04`)

## Implementation Steps

1. Read schema from repo `schemas/itr/ay-2026-27/`.
2. Validate `{ ITR: { ITR1 } }`.
3. Invalid → `SCHEMA_INVALID`, no payload.
4. Test SHA-256 of schema file equals SOURCE.md.

## Data / API / AI / Tax

None.

## Security

Do not log validator errors that echo PAN/JSON body — codes + schema path only. Lane B: deferred (`000`).

## Risks

Draft-07 Ajv silently mis-validates.

## Test Plan

UC-1 valid; mutate AssessmentYear to `2025` → fail.

## Verification Against Spec

Schema validation AC.

## Rollback

Remove validator.

## Definition of Done

Validate tests pass.
