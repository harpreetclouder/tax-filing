# Task: Rupee conversion gate

## ID

`006-04`

## Spec

`specs/006-itr-compiler.md`

## ADR

`docs/adr/0001-inr-integer-paise.md`

## Plan

`plans/006-04-rupee-gate.md`

## Status

DONE

## Goal

All ITR money via `itrIntegerRupees`. Leftover paise → do not emit JSON.

## Current State

Mapper converts amounts.

## Out of Scope

Changing `005` (stays paise).

## Implementation Outline

1. Convert every money field only through `itrIntegerRupees`.
2. Catch `MONEY_PAISE_REMAINDER`; refuse compile.

## Acceptance Criteria

- [x] `itrIntegerRupees` used; remainder rejects compile.

## Tests

- [x] Whole-rupee salary compiles
- [x] Salary `amountMinor` with remainder → no JSON

## Security

Error codes only. Lane B: deferred (`000`).

## Risks

Manual `/ 100`.

## Definition of Done

- [x] Plan followed
- [x] Tests passed
- [x] Spec AC
- [x] WORK_PROGRESS when 006 done
- [x] Task completed
