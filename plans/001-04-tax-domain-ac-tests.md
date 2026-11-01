# Implementation Plan: Remaining 001 acceptance tests

## Task

`tasks/active/001-04-tax-domain-ac-tests.md`

## Parent Spec

`specs/001-tax-domain.md`

## ADR

`docs/adr/0001-inr-integer-paise.md`

## Goal

Close the `001` AC sweep: name a test for every listed AC, export no tax engine, and match the spec’s later catalog (`taxRegime`, `BANK_INTEREST`).

## Current State

`packages/tax-domain` already covers most ACs (construction, money, transitions, logs, no `calculateTax`). Gaps vs current spec:

- `TaxCase.taxRegime` is not on the type (`UNKNOWN` | `NEW_115BAC` | `OLD`)
- `BANK_INTEREST` is not in `FACT_KINDS`
- No explicit AY 2026-27 / PY 2025-26 pairing test
- No same-case UNKNOWN salary + present TDS test
- No two-`EMPLOYER` retain test
- Negative TDS not asserted (salary is)

## Files To Inspect

- `specs/001-tax-domain.md` Acceptance Criteria, TaxCase, catalog extensions
- `packages/tax-domain/src/*.ts` and `*.test.ts`
- `packages/tax-domain/src/index.ts`

## Files Expected To Change

- `packages/tax-domain/src/tax-case.ts`
- `packages/tax-domain/src/kinds.ts`
- `packages/tax-domain/src/index.ts`
- `packages/tax-domain/src/tax-domain.test.ts`
- `packages/tax-domain/src/kinds.test.ts`
- `docs/WORK_PROGRESS.md`
- `tasks/active/001-04-tax-domain-ac-tests.md` → `tasks/completed/`

## Implementation Steps

1. Add failing tests: `taxRegime` default/invalid; `BANK_INTEREST` OTHER_SOURCES; AY 2026-27 pairing; UNKNOWN salary + TDS; two employers; negative TDS.
2. Implement `taxRegime` on `createTaxCase` (default `UNKNOWN`).
3. Add `BANK_INTEREST` kind rule (INCOME / OTHER_SOURCES / MONEY|UNKNOWN).
4. Run `npm test` and `npm run typecheck` in `packages/tax-domain`.
5. Fill the AC → test matrix below. Move the task to completed.

## Data Changes

Logical `taxRegime` on TaxCase. No database.

## API Changes

`createTaxCase` / `TaxCase` gain `taxRegime`. Catalog gain `BANK_INTEREST`. No HTTP. No `calculateTax`.

## AI Changes

None.

## Tax Changes

No slabs. `taxRegime` is a case field for later `005`. `BANK_INTEREST` is a kind only.

## Security

Lane A: fixtures use synthetic employer names/TAN-shaped tokens already; logs still omit `amountMinor` and `tan`. No Aadhaar.

Lane B: deferred (`000`).

## Risks

Treating `BANK_INTEREST` as a tax-engine input (it stays a candidate kind). Guessing standard deduction (not this package).

## Test Plan

Unit tests listed in the matrix. `npm test` + `npm run typecheck`.

### AC matrix

| Spec AC | Test |
|---|---|
| TaxCase needs AY + PY | `TaxCase` / cannot exist without assessmentYear and previousYear |
| TaxFact needs caseId, AY, kind, category, state | `TaxFact` / cannot exist without … |
| Income facts need incomeHead | `TaxFact` / requires an s. 14 incomeHead |
| TDS not INCOME | `TaxFact` / rejects TDS marked as INCOME |
| Extraction cannot ACCEPTED | `TaxFact` + `create and extraction` |
| UNKNOWN without guessed number | `TaxFact` / represents UNKNOWN … |
| Two disagreeing SALARY_GROSS retained | `TaxFact` / retains two disagreeing SALARY_GROSS … |
| No tax calculation export | `domain boundary` / does not export a tax calculation function |
| Integer amountMinor | `TaxFact` / stores money as integer paise |
| Paise ↔ rupees leftover | `INR edge conversion` / does not drop leftover paise |
| Unique factId, two SALARY_GROSS | same retain test |
| Logs omit amountMinor | `domain boundary` / omits amountMinor and tan |
| SALARY_GROSS/TDS ACCEPTED needs evidence | `transitionFact` / lets a candidate become ACCEPTED only with evidence |
| Invalid transitions; REJECTED/SUPERSEDED retained | `transitionFact` + `supersedeFact` |

Added this task (spec body, not old AC checkboxes):

| Spec rule | Test |
|---|---|
| taxRegime default UNKNOWN; closed set | new TaxCase tests |
| BANK_INTEREST OTHER_SOURCES | new kinds tests |
| AY 2026-27 ↔ PY 2025-26 | new pairing test |
| UNKNOWN salary + TDS allowed | new TaxFact test |
| Two EMPLOYER facts retained | new TaxFact test |

## Verification Against Spec

Run the matrix. Confirm `index.ts` still has no tax engine. Confirm logs still omit amounts/TAN.

## Rollback / Recovery

Revert the tax-domain files for this task.

## Definition of Done

- [x] Tests pass
- [x] Typecheck passes
- [x] AC matrix covered
- [x] WORK_PROGRESS updated
- [x] Task in `tasks/completed/`
