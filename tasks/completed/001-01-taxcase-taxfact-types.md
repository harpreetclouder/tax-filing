# Task: TaxCase / TaxFact types and invariants

## ID

`001-01`

## Spec

`specs/001-tax-domain.md`

## ADR

`docs/adr/0001-inr-integer-paise.md`

## Plan

`plans/001-01-taxcase-taxfact-types.md`

## Status

DONE

## Goal

Create `packages/tax-domain` with constructable `TaxCase` and `TaxFact` types that enforce first-slice invariants. No tax calculation, persistence, evidence records, or ITR JSON.

## Current State

No application packages. Spec `001-tax-domain` is READY. ADR-0001 is Accepted.

## Out of Scope

- Exhaustive kind/income-head catalog helpers (`001-02`)
- Full fact-state machine (`001-03`)
- Full acceptance-criteria suite as a separate package (`001-04` completes remaining coverage)
- Evidence graph, documents, extraction, tax engine, ITR compiler
- Real taxpayer data, APIs, UI

## Implementation Outline

1. Scaffold `packages/tax-domain` (TypeScript, vitest).
2. Implement `TaxCase` / `TaxFact` constructors and invariant checks.
3. Implement INR `amountMinor` money value and `UNKNOWN`.
4. Implement AY/PY calendar pairing from s. 2(9) / s. 3.
5. Safe log-field helper (no `amountMinor`, `tan`, PAN, Aadhaar).

## Acceptance Criteria

- [x] A `TaxCase` cannot exist without `assessmentYear` and `previousYear`.
- [x] A `TaxFact` cannot exist without `caseId`, `assessmentYear`, `kind`, `category`, and `state`.
- [x] Income facts require an s. 14 `incomeHead`.
- [x] `TDS` cannot have `category = INCOME`.
- [x] Extraction cannot create `ACCEPTED` facts.
- [x] `UNKNOWN` is representable without a guessed number.
- [x] Two disagreeing `SALARY_GROSS` candidates on one case are both retained.
- [x] No tax calculation function is part of this domain model.
- [x] Money facts use integer `amountMinor` paise, not floats.
- [x] `factId` is unique; two `SALARY_GROSS` facts may exist on one case.
- [x] Application logs do not contain `amountMinor`.

## Tests

- [x] Constructor / invariant unit tests listed in the plan
- [x] AY 2025-26 ↔ previous year 2024-25 pairing
- [x] Safe-log payload never includes `amountMinor` or `tan`

## Security

Lane A: synthetic UUIDs and employer names only. No PAN/Aadhaar fields. Do not log `amountMinor` or `tan`.

Lane B: deferred (`specs/000-security-privacy.md`). Not waived.

## Risks

Constructors that silently default AY/PY or accept floats would leak into later tax/ITR work.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec acceptance criteria covered by this task are verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
