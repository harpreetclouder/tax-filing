# Task: Review-policy log contract

## ID

`001r-04`

## Spec

`specs/001-review-policy.md`

## ADR

`docs/adr/0003-composite-review-policy.md`

## Plan

`plans/001r-04-review-logs.md`

## Status

READY

## Goal

Policy logs decision, policyVersion, factId, kind — never PAN, amounts, evidence text.

## Current State

Depends on `001r-01`.

## Out of Scope

Telemetry vendor.

## Implementation Outline

1. Safe log fields helper.
2. Tests that payload cannot contain amountMinor.

## Acceptance Criteria

- [ ] Logs omit PII and amounts.

## Tests

- [ ] JSON.stringify of log fields has no amountMinor

## Security

Lane A required. Lane B: deferred (`000`).

## Risks

Logging raw model output.

## Definition of Done

- [ ] Plan exists and was followed
- [ ] Tests passed
- [ ] Spec ACs verified
- [ ] `docs/WORK_PROGRESS.md` updated
- [ ] Task moved to `tasks/completed/`
