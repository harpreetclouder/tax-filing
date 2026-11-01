# Task: ITR prep state machine

## ID

`007-01`

## Spec

`specs/007-validate-approve.md`

## ADR

none

## Plan

`plans/007-01-prep-state.md`

## Status

IN_PROGRESS

## Goal

Parallel `ItrPrep` states `DRAFT_JSON` → `VALIDATED` → `APPROVED` → `DOWNLOADED`. Never replace `TaxCase.status`. No `SUBMITTED`.

## Current State

No validate-approve package. Compiler stops at JSON.

## Out of Scope

Schema gate, official PDF rules, download, submit (`013`).

## Implementation Outline

1. Scaffold `@tax-platform/validate-approve`.
2. `createItrPrep` / illegal transitions.

## Acceptance Criteria

- [ ] Illegal `DRAFT_JSON` → `DOWNLOADED` refused
- [ ] No `SUBMITTED` state
- [ ] `TaxCase.status` unchanged

## Tests

- [ ] Closed state set and illegal transitions

## Security

Lane A: states/ids only in logs. Lane B: deferred (`000`).

## Risks

Merging prep into `TaxCase.status`.

## Definition of Done

- [ ] Plan exists and was followed
- [ ] Tests passed
- [ ] Spec acceptance criteria covered by this task are verified
- [ ] `docs/WORK_PROGRESS.md` updated
- [ ] Task moved to `tasks/completed/`
