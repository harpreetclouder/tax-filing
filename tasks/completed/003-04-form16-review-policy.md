# Task: Form 16 review-policy integration

## ID

`003-04`

## Spec

`specs/003-form16-extraction.md`

## ADR

`docs/adr/0003-composite-review-policy.md`

## Plan

`plans/003-04-form16-review-policy.md`

## Status

DONE

## Goal

Each extracted fact gets a policyDecision. MATERIAL + weak evidence → NEEDS_REVIEW. Never ACCEPTED.

## Current State

Depends on `001r-*` and `003-02`.

## Out of Scope

Threshold calibration.

## Implementation Outline

1. Call review policy per field.
2. Attach policyVersion.

## Acceptance Criteria

- [x] policyDecisions present on extraction result.
- [x] Extraction cannot emit ACCEPTED.

## Tests

- [x] Weak evidence path

## Security

Lane A: no PII in policy logs. Lane B: deferred (`000`).

## Risks

Auto-accepting salary from LLM confidence.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec ACs for this slice verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
