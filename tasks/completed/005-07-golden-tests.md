# Task: Golden TaxCalculation fixtures

## ID

`005-07`

## Spec

`specs/005-tax-calculation.md`

## ADR

`docs/adr/0004-tax-rules-as-data.md`

## Plan

`plans/005-07-golden-tests.md`

## Status

DONE

## Goal

Golden synthetic runs pin `ruleVersion` and `policyPackVersion`. Repeat call yields identical paise. No LLM.

## Current State

Exact unit tests exist; no golden pin snapshot.

## Out of Scope

ITR JSON, production data.

## Implementation Outline

1. Frozen golden object for new-regime salaried synthetic case.
2. Assert pins + exact `amountMinor`.
3. Source scan: no LLM client / `TAX_CALC` purpose.

## Acceptance Criteria

- [x] Same inputs + AY + `itd-help-salaried-v1` → identical paise.
- [x] Golden pins both `ruleVersion` and `policyPackVersion`.
- [x] No LLM in the engine.
- [x] Historical packs immutable (golden breaks if pack edited in place).

## Tests

- [x] Golden equality
- [x] Repeatability
- [x] Source forbids LLM

## Security

Lane A: synthetic only. Lane B: deferred (`000`).

## Risks

Golden with real PAN.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec acceptance criteria covered by this task are verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
