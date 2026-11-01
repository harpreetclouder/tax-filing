# Implementation Plan: Schema tests + logs

## Task

`tasks/active/006-06-schema-tests-logs.md`

## Parent Spec

`specs/006-itr-compiler.md`

## ADR

none

## Goal

Golden UC-1 + Lane A logs + no LLM/submit.

## Files To Inspect

- compile, validate, eligibility
- `packages/tax-engine/src/logging.ts` pattern

## Files Expected To Change

- `packages/itr-compiler/src/logging.ts`
- `packages/itr-compiler/src/logging.test.ts`
- `packages/itr-compiler/src/golden.test.ts`
- `packages/itr-compiler/src/no-llm.test.ts`

## Implementation Steps

1. `safeCompileLogFields`: caseId, form (`ITR-1`|`INELIGIBLE`), validToSchema boolean, ruleVersion, policyPackVersion. No json, PAN, amounts, IFSC, account.
2. Golden: UC-1 from `005` 12L new-regime calculation (or equivalent createTaxCalculation) + synthetic identity/refund → schema-valid, AssessmentYear `2026`, Digest `-`.
3. Source scan: no fetch, no openai, no submitFiling.

## Data / API / AI / Tax

None.

## Security

Synthetic only. Lane B: deferred (`000`).

## Risks

Real PAN fixture.

## Test Plan

Log redaction; golden equality; no submit export.

## Verification Against Spec

All READY-bar ACs.

## Rollback

Delete tests/logging.

## Definition of Done

006 ACs checked; WORK_PROGRESS; tasks to completed.
