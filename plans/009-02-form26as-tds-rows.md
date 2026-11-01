# Implementation Plan: 26AS TDS rows

## Task

`tasks/active/009-02-form26as-tds-rows.md`

## Parent Spec

`specs/009-form26as-extraction.md`

## ADR

none

## Goal

Per-row `TDS` facts. Reuse kind `TDS`.

## Files To Inspect

- `packages/ais-extraction/src/extract-fields.ts`

## Files Expected To Change

- `packages/form26as-extraction/src/extract-fields.ts`

## Implementation Steps

1. Copy paise parser.
2. Row labels (TDS on salary / other TDS) → one fact each.
3. Zero parses to 0. Missing label → UNKNOWN.

## Data / API / AI / Tax

None.

## Security

Lane A. Lane B: deferred (`000`).

## Test Plan

Two rows; zero; missing.

## Verification Against Spec

No `TDS_NON_SALARY` kind.

## Rollback / Recovery

Remove extract-fields.

## Definition of Done

Row tests pass.
