# Task: Review-policy decision function

## ID

`001r-01`

## Spec

`specs/001-review-policy.md`

## ADR

`docs/adr/0003-composite-review-policy.md`

## Plan

`plans/001r-01-review-decision.md`

## Status

READY

## Goal

Composite decision: UNKNOWN / NEEDS_REVIEW / CANDIDATE_AUTO / REJECT. Must not write TaxFact ACCEPTED.

## Current State

No policy module. Domain CANDIDATE ≠ tax-engine ACCEPTED.

## Out of Scope

Numeric 0.995 threshold, reviewer UI, extraction.

## Implementation Outline

1. Inputs: confidence optional, evidence quality, criticality, consistency.
2. Outputs map to fact states except CANDIDATE_AUTO → CANDIDATE.
3. Policy cannot emit ACCEPTED.

## Acceptance Criteria

- [ ] Decision function exists with version field.
- [ ] Output never ACCEPTED.

## Tests

- [ ] Mapping table from spec

## Security

Lane A: no PII in policy logs. Lane B: deferred (`000`).

## Risks

Hardcoding 0.995.

## Definition of Done

- [ ] Plan exists and was followed
- [ ] Tests passed
- [ ] Spec ACs for this slice verified
- [ ] `docs/WORK_PROGRESS.md` updated
- [ ] Task moved to `tasks/completed/`
