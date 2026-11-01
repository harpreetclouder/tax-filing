# Implementation Plan: Form 16 review-policy integration

## Task

`tasks/active/003-04-form16-review-policy.md`

## Parent Spec

`specs/003-form16-extraction.md`

## ADR

`docs/adr/0003-composite-review-policy.md`

## Goal

After field extraction, run `decideReview` per fact. Attach `policyDecisions` (`factId`, `decision`, `policyVersion`). Align fact states to policy. Never `ACCEPTED`.

## Current State

`extractForm16` returns classification, evidence, facts. Review-policy package exists (`review-policy/v1`).

## Files To Inspect

- `packages/review-policy/src/decision.ts`
- `packages/evidence/src/quality.ts`
- `packages/form16-extraction/src/extract.ts`

## Files Expected To Change

- `packages/form16-extraction/package.json` (dep on review-policy)
- `packages/form16-extraction/src/apply-review-policy.ts`
- `packages/form16-extraction/src/extract.ts` (wire + `policyDecisions`)
- `packages/form16-extraction/src/logging.ts`
- tests
- `docs/WORK_PROGRESS.md`
- task → completed

## Implementation Steps

1. Add `@tax-platform/review-policy` dependency.
2. For each fact: `evidenceQuality` from first cited Evidence (or ABSENT); `missingValue` if value UNKNOWN; `consistency` = `conflict` if extract already marked NEEDS_REVIEW with multi-evidence / conflict path, else `not_yet_known`; `confidence` = `n/a` (rules).
3. `decideReview` → record `{ factId, decision, policyVersion }`; set fact.state to `factState` from policy (never ACCEPTED).
4. Extend `Form16ExtractionResult` with `policyDecisions`.
5. Tests: strong path CANDIDATE; missing → UNKNOWN decision; weak/PARTIAL → NEEDS_REVIEW; no ACCEPTED; safe logs omit PII.

## Security

Lane A: use `safeReviewLogFields` / extract logs without amounts/text. Lane B: deferred (`000`).

## Risks

Treating CANDIDATE_AUTO as ACCEPTED — map only to CANDIDATE.

## Test Plan

- Synthetic Form 16: policyDecisions length = facts; salary CANDIDATE_AUTO or NEEDS_REVIEW per quality
- Missing amounts: decision UNKNOWN
- Weak evidence fixture → NEEDS_REVIEW
- No fact.state ACCEPTED

## Verification Against Spec

- [ ] policyDecisions on result
- [ ] No ACCEPTED from extraction
- [ ] MATERIAL + weak evidence → NEEDS_REVIEW

## Rollback

Remove apply-review-policy; keep extract fields.

## Definition of Done

Plan followed; tests pass; WORK_PROGRESS; task completed.
