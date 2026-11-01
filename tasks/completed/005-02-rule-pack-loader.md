# Task: Rule pack loader

## ID

`005-02`

## Spec

`specs/005-tax-calculation.md`

## ADR

`docs/adr/0004-tax-rules-as-data.md`

## Plan

`plans/005-02-rule-pack-loader.md`

## Status

DONE

## Goal

Immutable pack `rules/ay-2026-27/itd-help-salaried-v1/` from the cited ITD salaried help page. Loader refuses unknown `ruleVersion`. Compliance pin pack `compliance/IN-DPDP/v1/` exists for pin checks only.

## Current State

No `rules/` or `compliance/` packs on disk.

## Out of Scope

Engine arithmetic, standard deduction, mutating packs, Lane B DPDP product.

## Implementation Outline

1. Write pack JSON + SOURCE citation.
2. `loadRulePack` / `loadPolicyPack`; freeze returned objects.
3. Unknown version → reject.

## Acceptance Criteria

- [x] Pack numbers match cited ITD tables (including old-regime senior / super-senior).
- [x] Historical packs are immutable (corrections = new version).
- [x] Unknown `ruleVersion` or missing policy pins refuse load.

## Tests

- [x] Load `itd-help-salaried-v1` succeeds
- [x] Unknown version rejected
- [x] Returned pack is frozen

## Security

Lane A: pack has rates only, no taxpayer PII. Lane B: deferred (`000`). Policy pack is pin-only.

## Risks

Copying blog rates; inventing standard deduction.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec acceptance criteria covered by this task are verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
