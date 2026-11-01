# Implementation Plan: Block 005 on OPEN MATERIAL conflicts

## Task

`tasks/active/004-04-block-tax-engine.md`

## Parent Spec

`specs/004-reconciliation.md`

## ADR

none

## Goal

`assertNoOpenMaterialConflicts(conflicts)` throws if any OPEN SALARY_GROSS or TDS conflict. 005 will import this later. No calculateTax export.

## Files Expected To Change

- `packages/reconciliation/src/tax-engine-gate.ts`
- tests
- index: do **not** export calculateTax

## Implementation Steps

1. MATERIAL_CONFLICT_KINDS = SALARY_GROSS, TDS.
2. DomainError code OPEN_MATERIAL_CONFLICT; message without amounts.
3. Tests pass/fail; export scan of package keys.

## Security

Error text: caseId/kind/conflictId only.

## Test Plan

- OPEN salary conflict throws
- RESOLVED only passes
- LOW kind OPEN (if any) does not block unless MATERIAL
- No calculateTax export

## Verification Against Spec

OPEN MATERIAL blocks 005 gate.

## Definition of Done

Plan followed; tests pass.
