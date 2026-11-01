# Implementation Plan: Form 16 paise conversion

## Task

`tasks/active/003-03-form16-paise.md`

## Parent Spec

`specs/003-form16-extraction.md`

## ADR

`docs/adr/0001-inr-integer-paise.md`

## Goal

Harden `parseLabeledInrToPaise`: labeled INR strings → integer `amountMinor` only. No IEEE float stored. Exact leftover-paise cases covered.

## Current State

`parseLabeledInrToPaise` exists from `003-02` with basic tests. This task expands edge cases and documents the extraction→paise contract.

## Files To Inspect

- `packages/form16-extraction/src/amount-parse.ts`
- `packages/tax-domain/src/money.ts`
- `docs/adr/0001-inr-integer-paise.md`

## Files Expected To Change

- `packages/form16-extraction/src/amount-parse.ts` (harden rejects)
- `packages/form16-extraction/src/amount-parse.test.ts` (dedicated)
- `docs/WORK_PROGRESS.md`
- task → completed

## Implementation Steps

1. Reject: empty, letters, multiple dots, scientific notation, negative, float Number coercion paths.
2. Accept: Indian grouping, plain digits, `.5` / `.50` leftover paise.
3. Ensure return type is always integer (never float).
4. Dedicated test file; keep extract tests green.
5. Run package + workspace tests.

## Data / API / AI / Tax

None beyond parse helper. No tax engine.

## Security

Lane A: no amounts in logs. Lane B: deferred (`000`).

## Risks

`Number("12,00,000")` NaN if commas not stripped first — already strip commas.

## Test Plan

- Exact paise for `12,00,000`, `1,20,000`, `100.50`, `100.5`
- Reject float-like junk, `1e5`, negatives, empty
- `Number.isInteger` on all successes

## Verification Against Spec

- [ ] Extracted salary/TDS path uses integer paise
- [ ] No silent float

## Rollback

Revert amount-parse changes; keep 003-02 extract.

## Definition of Done

- [ ] Plan followed; tests pass; WORK_PROGRESS; task completed
