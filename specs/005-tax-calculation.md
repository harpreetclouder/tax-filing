# Spec: Deterministic Tax Calculation

## Status

COMPLETED

Official AY 2026-27 slabs, 87A, surcharge, and 4% cess copied from the Income Tax Department salaried help page (citation in Tax Impact). ADR-0004 Accepted.

**Do not copy rates from news blogs.** Corrections = new `ruleVersion`.

Standard deduction is **not** in pack `itd-help-salaried-v1` (not on that page). Do not invent ₹75,000.

Implemented in `@tax-platform/tax-engine`. Pack: `rules/ay-2026-27/itd-help-salaried-v1`.

## Summary

Compute tax for one TaxCase and one assessment year from **ACCEPTED** facts only, using a versioned rule pack. Output is a `TaxCalculation` with provenance of `ruleVersion` **and** compliance pins (`policyProfile`, `policyPackVersion`) so the run is reproducible against living-compliance packs. The LLM must not compute tax.

## Problem

ITR JSON needs tax payable / refund figures. Those must be reproducible: same ACCEPTED facts + same AY + same rule version → same paise amounts.

## Goals

- Explicit `assessmentYear` on every calculation.
- Versioned rules (`ruleVersion`). Never edit a published pack in place.
- Compliance pins on every calculation: `policyProfile` + `policyPackVersion` (see `docs/architecture/document-gate-llm-gateway-design.md` §9). Twin of ADR-0004 for privacy/gateway policy — **not** tax slabs.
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
- Inventing standard deduction, 80C-family, or 87A marginal relief beyond the cited tables

## Current Behavior

`packages/tax-domain` forbids a `calculateTax` export. No rule packs. ITR research notes integer rupees at the JSON edge only.

## Proposed Behavior

```text
ACCEPTED TaxFacts (paise)
+ assessmentYear
+ ruleVersion
+ policyProfile
+ policyPackVersion
        ↓
deterministic engine (reads tax rule pack only for rates)
        ↓
TaxCalculation {
  taxPayable, rebate, cess, interest?, total, refundOrPayable, breakdown[],
  assessmentYear, ruleVersion, policyProfile, policyPackVersion
}
```

Refuse if:

- any MATERIAL `004` conflict is OPEN
- no ACCEPTED `SALARY_GROSS`
- `taxRegime` is `UNKNOWN`
- taxpayer DOB missing (`010`) so the age-band table cannot be selected
- `assessmentYear` missing or ≠ case
- `ruleVersion` unknown
- `policyProfile` or `policyPackVersion` missing (engine must not run “unpinned”)
- caller attempts to use LLM / gateway for arithmetic (forbidden; gateway purpose `TAX_CALC` denied)

Tax **rates** come only from `rules/<assessmentYear>/<ruleVersion>/` (ADR-0004).  
Compliance / gateway / residency controls come only from the pinned `compliance/<policyProfile>/<policyPackVersion>/` pack (design §9). The engine **does not** fetch live law mid-calculation.
TDS: optional. No ACCEPTED `TDS` → credit `0` (not UNKNOWN arithmetic). OPEN/NEEDS_REVIEW TDS still blocks if it is MATERIAL and unresolved (`004`).

`taxRegime` is a `TaxCase` field (`001`). V1 pack implements `NEW_115BAC` and `OLD` from the cited tables. Default on the portal is new regime; the product must not guess — user sets the field.

Breakdown lines are code-defined headings (e.g. tax-on-TI, rebate, cess), not LLM text.

Rule packs live under `rules/<assessmentYear>/<ruleVersion>/` (ADR-0004). Historical packs are immutable.

First pack: `ay-2026-27/itd-help-salaried-v1`.

## User Flow

1. Conflicts resolved; required facts ACCEPTED.
2. User/system selects regime if the law requires a choice.
3. Engine runs for the pinned AY + ruleVersion + policyProfile + policyPackVersion.
4. Result shown for review. Not filed. Not compiled to ITR until `006`.
5. In-flight calculations keep their pins if a newer compliance pack becomes Active (re-validate to adopt) — design §9.

## Architecture

```text
004 no OPEN MATERIAL conflicts
        ↓
ACCEPTED facts (001)
        ↓
005 engine + versioned tax rules
  + pinned policyProfile / policyPackVersion (compliance design §9)
        ↓
TaxCalculation (all pins on output)
        ↓
006 compiler (later)
        ↓
007 verification checkers read the same pins
```

Fits MASTER_PLAN: AI does not calculate final tax. LLM gateway must never receive purpose `TAX_CALC`.

**Mandatory engineer reference before implementing `005` tasks:**

- `docs/architecture/document-gate-llm-gateway-design.md` (Stages 0–2, §9 living compliance)
- `docs/architecture/tax-engine-compliance-pins.md` (pin checklist)
- `docs/adr/0004-tax-rules-as-data.md`
- `docs/adr/0005-llm-gateway.md` (Proposed — egress blocked until Accepted with `000`)
- `docs/architecture/security-guardrails.md` (Lane A)

## Domain Model Impact

Introduces `TaxCalculation`. Does not change Evidence or Document. Does not emit ITR or filing state.

## API Impact

No HTTP in this spec.

## Database Impact

No database now.

## AI Impact

No AI. If a model suggests a figure, discard it as a tax result.

## Tax Impact

Assessment year: **AY 2026-27**, previous year 2025-26.

Source (retrieved 2026-08-16): [Salaried individuals AY 2026-27](https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1). Page disclaimer: overview only; Income Tax Act, Rules, and notifications prevail. If they differ, publish a new pack.

Amounts below are **rupees** as printed. Engine storage remains **paise** (×100).

### New regime u/s 115BAC (all ages on that page)

| Slab (₹) | Rate |
|---|---|
| Up to 4,00,000 | Nil |
| 4,00,001 – 8,00,000 | 5% above 4,00,000 |
| 8,00,001 – 12,00,000 | 20,000 + 10% above 8,00,000 |
| 12,00,001 – 16,00,000 | 60,000 + 15% above 12,00,000 |
| 16,00,001 – 20,00,000 | 1,20,000 + 20% above 16,00,000 |
| 20,00,001 – 24,00,000 | 2,00,000 + 25% above 20,00,000 |
| Above 24,00,000 | 3,00,000 + 30% above 24,00,000 |

### Old regime (individual < 60 years during PY)

| Slab (₹) | Rate |
|---|---|
| Up to 2,50,000 | Nil |
| 2,50,001 – 5,00,000 | 5% above 2,50,000 |
| 5,00,001 – 10,00,000 | 12,500 + 20% above 5,00,000 |
| Above 10,00,000 | 1,12,500 + 30% above 10,00,000 |

### Old regime (60 years or more but less than 80 during PY)

| Slab (₹) | Rate |
|---|---|
| Up to 3,00,000 | Nil |
| 3,00,001 – 5,00,000 | 5% above 3,00,000 |
| 5,00,001 – 10,00,000 | 10,000 + 20% above 5,00,000 |
| Above 10,00,000 | 1,10,000 + 30% above 10,00,000 |

### Old regime (80 years or more during PY)

| Slab (₹) | Rate |
|---|---|
| Up to 5,00,000 | Nil |
| 5,00,001 – 10,00,000 | 20% above 5,00,000 |
| Above 10,00,000 | 1,00,000 + 30% above 10,00,000 |

The 80+ nil upper bound is the complement of the first published 20% band (starts at ₹5,00,001). New-regime slabs on that page are the same for all ages. DOB still selects the age band.

### 87A (resident individual)

| Regime | Max rebate (₹) | Condition |
|---|---|---|
| New | 60,000 | Taxable income shall not exceed 12,00,000 |
| Old | 12,500 | Taxable income shall not exceed 5,00,000 |

Do not invent extra 87A marginal-relief formulas beyond this table.

### Surcharge (from the same page)

| Income | New | Old |
|---|---|---|
| Up to 50 lakh | Nil | Nil |
| 50 lakh – 1 crore | 10% | 10% |
| 1 – 2 crore | 15% | 15% |
| 2 – 5 crore | 25% | 25% |
| Above 5 crore | 25% | 37% |

ITR-1 V1 cases are within 50 lakh (`006`); surcharge is still encoded for exact tests.

### Cess

Health & education cess **4%** on income tax plus surcharge (same page note).

### Not in this pack

Standard deduction, Chapter VIA, 234 interest, 87A relief above the tabulated cap, special-rate income (112A). `BANK_INTEREST` may be added to TI in a later pack version when `011` facts are ACCEPTED; v1 pack TI = sum of ACCEPTED `SALARY_GROSS` only.

## Security & Privacy

Lane A: log `caseId`, `assessmentYear`, `ruleVersion`, `policyProfile`, `policyPackVersion`. Never log PAN, Aadhaar, `amountMinor`, TAN.

Lane B: encryption, RBAC, DPDP, compliance retrieval workers — deferred `000` + design §9. Not N/A.

Waiver: none.

## Failure Modes

| Failure | Behavior |
|---|---|
| Missing ruleVersion | Reject |
| Missing policyProfile / policyPackVersion | Reject |
| OPEN MATERIAL conflict | Reject |
| Regime unknown | Do not calculate |
| LLM tax | Forbidden |
| Mutating old rule pack | Forbidden |
| Mutating old policy pack | Forbidden |
| Live-fetch law mid-calc | Forbidden |

## Edge Cases

- Zero income
- Leftover paise on facts (`itrIntegerRupees` is `006`, engine stays paise)
- ACCEPTED TDS with UNKNOWN salary (blocked until 004/required-fact list says otherwise)
- AY 2026-27 vs later years (separate rule packs)

## Observability

`caseId`, AY, ruleVersion, policyProfile, policyPackVersion, success/fail class. No amounts in logs.

## Acceptance Criteria

Verified in `@tax-platform/tax-engine` (tasks `005-01`–`005-07`).

- [x] Same inputs + AY + `itd-help-salaried-v1` → identical paise outputs.
- [x] No LLM in the engine.
- [x] Every calculation names `assessmentYear` and `ruleVersion`.
- [x] Every calculation names `policyProfile` and `policyPackVersion`.
- [x] OPEN MATERIAL conflict refuses the run.
- [x] `UNKNOWN` regime or missing DOB refuses the run.
- [x] Historical rule packs are immutable.
- [x] Historical policy packs are immutable (corrections = new version).
- [x] Pack numbers match the cited ITD tables (exact rupee boundaries).
- [x] Logs omit amounts.

## Test Strategy

### Unit Tests

Once rates are in the pack: exact, boundary (slab edges, 87A caps), invalid input, AY, regression.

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

None critical.

Follow-on (do not block this READY bar):

- Standard deduction from a cited Act/notification into a new pack
- 87A marginal relief if a later official note specifies it
- `BANK_INTEREST` in TI
- 234 interest / late fee

## Dependencies

- `001` READY (including `taxRegime`)
- `004` READY
- `010` DOB for age band
- ADR-0004 Accepted
- `000` Lane B DRAFT

## Related ADRs

- `docs/adr/0004-tax-rules-as-data.md` — Accepted
- `docs/adr/0005-llm-gateway.md` — Proposed (no TAX_CALC via gateway)
- Design: `docs/architecture/document-gate-llm-gateway-design.md`
- `docs/adr/0001-inr-integer-paise.md` — Accepted

## Implementation Tasks

After READY only.

1. `005-01` TaxCalculation type (include `policyProfile` + `policyPackVersion`)
2. `005-02` Rule pack loader (immutable `itd-help-salaried-v1`)
3. `005-03` Engine for cited AY 2026-27 pack
4. `005-04` Exact tests (slabs, 87A, cess)
5. `005-05` Conflict/missing-input refusal (including missing compliance pins)
6. `005-06` Log redaction
7. `005-07` Golden tests pin both `ruleVersion` and `policyPackVersion`