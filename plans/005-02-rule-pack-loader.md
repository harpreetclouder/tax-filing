# Implementation Plan: Rule pack loader

## Task

`tasks/active/005-02-rule-pack-loader.md`

## Parent Spec

`specs/005-tax-calculation.md`

## ADR

`docs/adr/0004-tax-rules-as-data.md`

## Goal

Cite-and-freeze `itd-help-salaried-v1` from the ITD salaried help page. Pin-only `compliance/IN-DPDP/v1`.

## Current State

No packs on disk.

## Files To Inspect

- Spec Tax Impact tables
- ITD page https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1
- ADR-0004 path layout

## Files Expected To Change

- `rules/ay-2026-27/itd-help-salaried-v1/pack.json`
- `rules/ay-2026-27/itd-help-salaried-v1/SOURCE.md`
- `compliance/IN-DPDP/v1/pack.json`
- `packages/tax-engine/src/load-rule-pack.ts`
- `packages/tax-engine/src/load-policy-pack.ts`
- tests

## Implementation Steps

1. Copy rupee slabs / 87A / surcharge / 4% cess from the cited page into pack JSON. No standard deduction.
2. Old-regime senior (60–79) and super-senior (80+) from the same page.
3. Loader reads `rules/ay-<AY>/<ruleVersion>/pack.json`; unknown → reject; deep-freeze.
4. Policy loader reads `compliance/<profile>/<version>/pack.json`; pin-only, no DPDP product.

## Data Changes

Versioned files under `rules/` and `compliance/`.

## API Changes

None.

## AI Changes

None. Pack is data, not a prompt.

## Tax Changes

AY 2026-27 rates as cited. Engine still does not run.

## Security

Lane A: no taxpayer data in packs. Lane B: deferred (`000`). Policy pack does not implement DPDP.

## Risks

Inventing missing HTML rows. Super-senior old nil band is implied by the published 20% band starting at ₹5,00,001 — record that in SOURCE.md.

## Test Plan

- Load known pack
- Reject unknown ruleVersion / policy pack
- Frozen object
- Cited boundary rupees present in pack

## Verification Against Spec

ACs: pack matches ITD tables; historical packs immutable; missing pins refuse.

## Rollback / Recovery

Delete `rules/` + `compliance/` + loader files.

## Definition of Done

Pack + loader tests pass.
