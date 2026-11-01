# Task: Tax calculation log redaction

## ID

`005-06`

## Spec

`specs/005-tax-calculation.md`

## ADR

`docs/adr/0004-tax-rules-as-data.md`

## Plan

`plans/005-06-log-redaction.md`

## Status

DONE

## Goal

`safeCalculationLogFields` logs `caseId`, AY, `ruleVersion`, `policyProfile`, `policyPackVersion`, success/fail class. Never amounts, PAN, Aadhaar, TAN.

## Current State

No calculation log helper.

## Out of Scope

Lane B telemetry, persistence.

## Implementation Outline

1. `safeCalculationLogFields`.
2. Test JSON cannot contain `amountMinor` or fixture amounts.

## Acceptance Criteria

- [x] Logs omit amounts.

## Tests

- [x] Payload has pins + caseId; omits amounts and PII keys

## Security

Lane A mandatory. Lane B: deferred (`000`).

## Risks

Logging breakdown lines.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec acceptance criteria covered by this task are verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
