# Task: Block 005 on OPEN MATERIAL conflicts

## ID

`004-04`

## Spec

`specs/004-reconciliation.md`

## ADR

none

## Plan

`plans/004-04-block-tax-engine.md`

## Status

DONE

## Goal

Export a gate `assertNoOpenMaterialConflicts` that 005 will call. OPEN MATERIAL (SALARY_GROSS, TDS) refuses. No calculateTax in this package.

## Current State

No 005 engine yet. Gate lives in reconciliation for 005 to import later.

## Out of Scope

Implementing tax slabs / calculateTax.

## Implementation Outline

1. MATERIAL kinds SALARY_GROSS, TDS.
2. Throw DomainError if any OPEN conflict of those kinds.

## Acceptance Criteria

- [x] OPEN MATERIAL conflict blocks the gate.
- [x] No OPEN MATERIAL → gate passes.
- [x] No tax calculation in this layer.

## Tests

- [x] Gate pass/fail

## Security

Lane A: error messages omit amounts. Lane B: deferred (`000`).

## Risks

Implementing calculateTax here.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec ACs for this slice verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
