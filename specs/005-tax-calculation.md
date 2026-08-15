# Spec: Deterministic Tax Calculation

## Status

DRAFT

Do not create tasks, plans, or production code from this spec.

**Do not invent tax rates, slabs, rebate, or cess.** Unverified numbers must stay open questions.

## Summary

Compute tax for one TaxCase and one assessment year from **ACCEPTED** facts only, using a versioned rule pack. Output is a `TaxCalculation` with provenance of `ruleVersion`. The LLM must not compute tax.

## Problem

ITR JSON needs tax payable / refund figures. Those must be reproducible: same ACCEPTED facts + same AY + same rule version → same paise amounts.

## Goals

- Explicit `assessmentYear` on every calculation.
- Versioned rules (`ruleVersion`). Never edit a published pack in place.
- Inputs: ACCEPTED facts only. Refuse OPEN MATERIAL conflicts (`004`).
- Output: `TaxCalculation` in **paise** (`amountMinor`). Convert to ITR integer rupees only in `006`.
- Deterministic, no LLM arithmetic.

## Non-Goals

- Inventing Finance Act slabs, 87A rebate, cess, surcharge, or 234A/B/C/F
- ITR JSON field mapping (`006`)
- Eligibility ITR-1 vs ITR-2 (`006`)
- Reconciliation (`004`)
- Filing
- Residential status tests until sourced
- Old vs new regime default until sourced

## Current Behavior

`packages/tax-domain` forbids a `calculateTax` export. No rule packs. ITR research notes integer rupees at the JSON edge only.

## Proposed Behavior

```text
ACCEPTED TaxFacts (paise)
+ assessmentYear
+ ruleVersion
        ↓
deterministic engine
        ↓
TaxCalculation { taxPayable, rebate, cess, interest?, total, refundOrPayable, breakdown[] }
```

Refuse if:

- any MATERIAL `004` conflict is OPEN
- a required MATERIAL fact is not ACCEPTED (list is an open question)
- `assessmentYear` missing or ≠ case
- `ruleVersion` unknown

Breakdown lines are code-defined headings (e.g. tax-on-TI, rebate, cess), not LLM text.

Rule packs live under `rules/<assessmentYear>/<ruleVersion>/` once sourced from official text. Historical packs are immutable.

Regime (old/new) is an input fact or case field — **not guessed**. If unknown → do not calculate; `NEEDS_REVIEW`.

## User Flow

1. Conflicts resolved; required facts ACCEPTED.
2. User/system selects regime if the law requires a choice.
3. Engine runs for the pinned AY + ruleVersion.
4. Result shown for review. Not filed. Not compiled to ITR until `006`.

## Architecture

```text
004 no OPEN MATERIAL conflicts
        ↓
ACCEPTED facts (001)
        ↓
005 engine + versioned rules
        ↓
TaxCalculation
        ↓
006 compiler (later)
```

Fits MASTER_PLAN: AI does not calculate final tax.

## Domain Model Impact

Introduces `TaxCalculation`. Does not change Evidence or Document. Does not emit ITR or filing state.

## API Impact

No HTTP in this spec.

## Database Impact

No database now.

## AI Impact

No AI. If a model suggests a figure, discard it as a tax result.

## Tax Impact

Assessment year: pin **AY 2026-27** as the first product pack target (same pin as ITR schemas), previous year 2025-26.

Rates, slabs, 87A, health-and-education cess, surcharge, standard deduction, 115BAC: **not specified here**. Must be copied from official sources into a versioned pack before READY.

Official sources to retrieve (not yet extracted into this spec):

- Finance Act / CBDT notifications for AY 2026-27
- Income-tax Act provisions as in force for that AY
- Notified ITR-1 / ITR-2 for AY 2026-27

Until those numbers are in-repo with citations, this spec stays DRAFT.

## Security & Privacy

Lane A: log `caseId`, `assessmentYear`, `ruleVersion`. Never log PAN, Aadhaar, `amountMinor`, TAN.

Lane B: encryption, RBAC, DPDP — deferred `000`. Not N/A.

Waiver: none.

## Failure Modes

| Failure | Behavior |
|---|---|
| Missing ruleVersion | Reject |
| OPEN MATERIAL conflict | Reject |
| Regime unknown | Do not calculate |
| LLM tax | Forbidden |
| Mutating old rule pack | Forbidden |

## Edge Cases

- Zero income
- Leftover paise on facts (`itrIntegerRupees` is `006`, engine stays paise)
- ACCEPTED TDS with UNKNOWN salary (blocked until 004/required-fact list says otherwise)
- AY 2026-27 vs later years (separate rule packs)

## Observability

`caseId`, AY, ruleVersion, success/fail class. No amounts in logs.

## Acceptance Criteria

Unchecked until READY + implementation.

- [ ] Same inputs + AY + ruleVersion → identical paise outputs.
- [ ] No LLM in the engine.
- [ ] Every calculation names `assessmentYear` and `ruleVersion`.
- [ ] OPEN MATERIAL conflict refuses the run.
- [ ] Historical rule packs are immutable.
- [ ] Logs omit amounts.

## Test Strategy

### Unit Tests

Once rates are cited: exact, boundary, invalid input, AY, regression. **Not** until numbers exist.

### Integration Tests

After persistence.

### Regression Tests

Golden TaxCalculation fixtures (synthetic).

### Security Tests

No amounts in logs.

### AI Evaluation

None.

## Rollout / Migration

First pack AY 2026-27 only. No production taxpayer data until `000` Lane B.

## Open Questions

Critical (block READY):

1. Official slab/rebate/cess/surcharge tables for AY 2026-27 (cite Act/notification).
2. Required ACCEPTED facts to even start (salary only? TDS optional?).
3. Regime field on TaxCase vs a TaxFact.
4. Standard deduction and salary exemptions: engine vs pre-accepted facts from Form 16.
5. ADR: rules as data files vs code tables.

Non-blocking: 234 interest, late fee — may be `006`/`007`.

## Dependencies

- `001` READY, `004` (DRAFT)
- Official finance/tax sources (not yet copied)
- `000` Lane B DRAFT
- `itrIntegerRupees` exists for later `006`, not used as the tax formula

## Related ADRs

Required before READY: tax-rule pack format (data vs code). `ADR: not written`.

## Implementation Tasks

After READY only.

1. `005-01` TaxCalculation type
2. `005-02` Rule pack loader (immutable)
3. `005-03` Engine for cited AY 2026-27 pack
4. `005-04` Exact tests
5. `005-05` Conflict/missing-input refusal
6. `005-06` Log redaction
