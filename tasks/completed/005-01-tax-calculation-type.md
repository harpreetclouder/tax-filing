# Task: TaxCalculation type

## ID

`005-01`

## Spec

`specs/005-tax-calculation.md`

## ADR

`docs/adr/0004-tax-rules-as-data.md`

## Plan

`plans/005-01-tax-calculation-type.md`

## Status

DONE

## Goal

`TaxCalculation` type with `assessmentYear`, `ruleVersion`, `policyProfile`, and `policyPackVersion` required. All money fields are INR `amountMinor` (paise).

## Current State

No tax-engine package. `tax-domain` has no `calculateTax` export.

## Out of Scope

Rule-pack loader, slab arithmetic, HTTP.

## Implementation Outline

1. Scaffold `@tax-platform/tax-engine`.
2. `TaxCalculation` + `createTaxCalculation` pin/money invariants.

## Acceptance Criteria

- [x] Every calculation names AY, `ruleVersion`, `policyProfile`, `policyPackVersion`.
- [x] Amounts are integer paise; no float.

## Tests

- [x] Missing any pin is rejected
- [x] Negative / non-integer amounts rejected

## Security

Lane A: type holds amounts but logs use a separate redaction helper (005-06). Lane B: deferred (`000`).

## Risks

Putting `TaxCalculation` on TaxFact.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec acceptance criteria covered by this task are verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
