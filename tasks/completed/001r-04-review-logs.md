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

DONE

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

- [x] Logs omit PII and amounts.

## Tests

- [x] JSON.stringify of log fields has no amountMinor

## Security

Lane A required. Lane B: deferred (`000`).

## Risks

Logging raw model output.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec ACs verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
