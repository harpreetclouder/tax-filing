# Task: Exact slab / 87A / cess tests

## ID

`005-04`

## Spec

`specs/005-tax-calculation.md`

## ADR

`docs/adr/0004-tax-rules-as-data.md`

## Plan

`plans/005-04-exact-tests.md`

## Status

DONE

## Goal

Exact equality tests for slab edges, 87A caps, 4% cess, old-regime age bands. Whole-rupee synthetic facts.

## Current State

Engine exists; coverage of cited tables incomplete.

## Out of Scope

Golden snapshot file (005-07), HTTP.

## Implementation Outline

1. Boundary tests at each published slab edge.
2. 87A: at cap vs ₹1 over cap (no invented marginal relief).
3. Cess = 4% of (tax after rebate + surcharge).

## Acceptance Criteria

- [x] Pack numbers match cited ITD tables (exact rupee boundaries).

## Tests

- [x] New and old (<60, 60–79, 80+) edges
- [x] 87A new ₹12L / old ₹5L
- [x] Cess 4%

## Security

Lane A: synthetic amounts only. Lane B: deferred (`000`).

## Risks

Fuzzy match on money.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec acceptance criteria covered by this task are verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
