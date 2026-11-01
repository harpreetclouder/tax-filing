# Task: Deterministic tax engine

## ID

`005-03`

## Spec

`specs/005-tax-calculation.md`

## ADR

`docs/adr/0004-tax-rules-as-data.md`

## Plan

`plans/005-03-tax-engine.md`

## Status

DONE

## Goal

`calculateTax` reads ACCEPTED facts + cited pack + compliance pins. Integer paise. No LLM. V1 TI = sum of ACCEPTED `SALARY_GROSS`. TDS credit 0 if none ACCEPTED.

## Current State

Type + loader (005-01, 005-02). No engine.

## Out of Scope

ITR JSON (`006`), 234 interest, standard deduction, Chapter VIA, live-fetch law.

## Implementation Outline

1. Age band from DOB vs previous-year end.
2. Slab / 87A / surcharge / 4% cess from pack.
3. Output `TaxCalculation` with all pins.

## Acceptance Criteria

- [x] Same inputs + AY + `itd-help-salaried-v1` → identical paise.
- [x] No LLM in the engine.
- [x] Every result names AY, `ruleVersion`, `policyProfile`, `policyPackVersion`.

## Tests

- [x] New-regime 87A at ₹12,00,000 → tax 0 after rebate
- [x] Engine source has no LLM client

## Security

Lane A: no PII in engine logs (005-06). Lane B: deferred (`000`). Gateway `TAX_CALC` never called.

## Risks

Float arithmetic; guessing DOB; applying CANDIDATE facts.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec acceptance criteria covered by this task are verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
