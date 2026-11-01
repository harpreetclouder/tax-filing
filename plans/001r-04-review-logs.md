# Implementation Plan: Review-policy log contract

## Task

`tasks/active/001r-04-review-logs.md`

## Parent Spec

`specs/001-review-policy.md`

## ADR

`docs/adr/0003-composite-review-policy.md`

## Goal

`safeReviewLogFields`: caseId, factId, kind, decision, policyVersion. No PAN, amounts, evidence text, prompts.

## Files Expected To Change

- `packages/review-policy/src/logging.ts`
- `packages/review-policy/src/logging.test.ts`

## Implementation Steps

1. Helper + JSON.stringify test (no amountMinor, tan, extractedText, 0.995).

## Security

Lane A required. Lane B: deferred (`000`).

## Definition of Done

- [x] Tests pass
- [x] Task completed
