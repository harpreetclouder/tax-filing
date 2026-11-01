# Implementation Plan: Schema validation gate

## Task

`tasks/active/007-02-schema-gate.md`

## Parent Spec

`specs/007-validate-approve.md`

## ADR

none

## Goal

Schema layer of validate. Invalid JSON stays `DRAFT_JSON`.

## Current State

`validateItr1Schema` in `packages/itr-compiler`.

## Files To Inspect

- `packages/itr-compiler/src/validate.ts`
- `schemas/itr/ay-2026-27/SOURCE.md`

## Files Expected To Change

- `packages/validate-approve/src/schema-gate.ts`

## Implementation Steps

1. ITR-1: reuse `validateItr1Schema`.
2. ITR-2 schema loader from vendored file (fail-closed for ITR-1 payload).
3. `validateItrPrep` requires schema pass to leave `DRAFT_JSON`.

## Data Changes

None.

## API Changes

None.

## AI Changes

None.

## Tax Changes

None.

## Security

Lane A: log schema pass/fail only. Lane B: deferred (`000`).

## Risks

Re-vendoring schemas.

## Test Plan

UC-1 pass; AssessmentYear `2025` fail; ITR-1 vs ITR-2 schema fail.

## Verification Against Spec

JSON Schema layer required from first implementation.

## Rollback / Recovery

Remove schema-gate module.

## Definition of Done

Schema fail cannot reach `VALIDATED`.
