# Implementation Plan: Conflict detector

## Task

`tasks/active/004-02-conflict-detector.md`

## Parent Spec

`specs/004-reconciliation.md`

## ADR

none

## Goal

`detectConflicts(input)` → OPEN Conflict[] . Deterministic. No merge, no average, no LLM.

## Files To Inspect

- `specs/004-reconciliation.md` conflict key table
- `packages/tax-domain/src/fact-value.ts`

## Files Expected To Change

- `packages/reconciliation/src/detect.ts`
- tests
- index exports

## Implementation Steps

1. Inputs: taxCase, facts[], optional employer facts for TAN / employerFactId attribution.
2. Keys:
   - SALARY_GROSS: `(kind, employerFactId?)` — pass attribution map factId→employerFactId when known; missing → one bucket.
   - TDS: `(kind, tan?)` from attributed EMPLOYER.tan
   - else: `(kind)`
3. Within a key, comparable facts: skip pairs that are both UNKNOWN; UNKNOWN vs MONEY/structured = presence conflict; two MONEY disagree if amountMinor differs; two same amount → no conflict.
4. Zero (0) is a value; UNKNOWN is not zero.
5. Ignore SUPERSEDED/REJECTED facts for detection (only CANDIDATE/NEEDS_REVIEW/UNKNOWN/ACCEPTED if present).
6. Never mutate facts; never average.

## Security

No amounts in detector logs.

## Test Plan

- Two salaries same employer different amounts → 1 OPEN
- Two salaries different employerFactId → 0 conflicts
- Same amount two facts → 0 conflicts, both retained
- UNKNOWN vs amount → OPEN
- 0 vs UNKNOWN → OPEN
- Do not average (assert no new amount created)

## Verification Against Spec

ACs: disagreeing amounts; two employers; no averaging.

## Definition of Done

Plan followed; tests pass.
