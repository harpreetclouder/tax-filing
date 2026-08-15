# Research: Canonical tax domain (spec 001)

Date: 2026-08-15

This note supports `specs/001-tax-domain.md`. It is not a spec, not an ADR, and not permission to implement.

`001` stays DRAFT until open questions on that spec are resolved.

---

## Purpose

Define what a `TaxCase` / `TaxFact` is so Form 16 extraction (`003`) does not invent a private schema.

Do not define evidence topology, review thresholds, document ingestion, tax calculation, ITR, or filing here.

---

## Official sources used

| Claim | Source | Use in 001 |
|---|---|---|
| Income is classified under five heads | Income-tax Act, 1961, s. 14. Official text: [Heads of income](https://incometaxindia.gov.in/Acts/Income-tax%20Act,%201961/2006/102120000000020697.htm) | `IncomeHead` enum. Do not invent a sixth head. |
| Assessment year = 12 months from 1 April | Income-tax Act, 1961, s. 2(9). Official text: [Section 2](https://www.incometaxindia.gov.in/w/section-2-9) | Every `TaxCase` has an assessment year. |
| Previous year = financial year immediately preceding the AY | Income-tax Act, 1961, s. 3, via s. 2(34) | Store both AY and previous year; do not conflate them. |
| TDS is a collection/credit mechanism, not an income head | Income-tax Act, Chapter XVII (collection and recovery), not s. 14 | `TDS` is `FactCategory.TAX_CREDIT`, not `INCOME`. |
| INR has two minor units | [ISO 4217](https://www.iso.org/iso-4217-currency-codes.html) currency INR | Monetary values should be integer minor units (paise). Confirm in ADR. |

Secondary commentary (Taxmann / TaxGuru) was used only to locate the Act sections. Spec language follows the Act, not commentary examples.

---

## Heads of income (s. 14)

Official classification:

- A — Salaries
- C — Income from house property
- D — Profits and gains of business or profession
- E — Capital gains
- F — Income from other sources

Head B (interest on securities) was omitted by Finance Act, 1988 w.e.f. 1-4-1989. Do not restore it.

`001` must allow these heads as a closed set for **income** facts. V1 only needs to *use* Salaries first. House property, PGBP, capital gains, and other sources remain valid enum values with no field schema yet.

---

## What is not a head of income

| Item | Why | Spec treatment |
|---|---|---|
| TDS | Collection/credit, not s. 14 income | `TAX_CREDIT` fact |
| Advance tax / self-assessment tax | Payments | `TAX_PAYMENT` (reserved, not in 001 first slice) |
| Employer name / TAN | Party identity | `PARTY` fact, linked to salary facts later |
| Assessment year on a document | Case metadata extracted from a document | `CASE_METADATA` fact; must not replace `TaxCase.assessmentYear` silently |

---

## Assessment year vs previous year

Example used only as illustration, not as a product default:

- Previous year 2024-25 (1 Apr 2024 – 31 Mar 2025) is assessed in AY 2025-26.

The platform must:

- Require `assessmentYear` on every case and every material fact
- Derive or store `previousYear` consistently with s. 2(9) / s. 3
- Never mix tax-rule versions across assessment years (`MASTER_PLAN.md` §8–9)

Target AY for V1 remains an open product question. `001` must not hardcode it.

---

## Product-plan conflict (do not silently adopt)

`PRODUCT_PLAN.md` §5 sketches a nested `TaxCase.income.salary[]` tree plus ITR and filing fields on the same object.

`PRODUCT_PLAN.md` §6 nests `source` / confidence inside `TaxFact`.

That nested source shape is the evidence-topology question. It belongs to `001-evidence` and an ADR. `001-tax-domain` must:

- Define `TaxFact` as a value + kind + state, **without** embedding document locators
- Reserve `evidenceIds` as an opaque list to be specified by `001-evidence`
- Not copy the full PRODUCT_PLAN TypeScript into this spec and call it decided

W3C PROV ([PROV-DM](https://www.w3.org/TR/prov-dm/)) is used only as a mapping check:

| PROV | This platform |
|---|---|
| Entity | TaxFact, Document |
| Activity | extraction, reconciliation, calculation |
| Agent | model version, user, reviewer |

`001` specifies the Entity (`TaxFact`). Derivation (`wasDerivedFrom` / evidence graph) is `001-evidence`.

---

## Candidate vs accepted

`MASTER_PLAN.md` and `00-core.mdc`: AI must not independently decide filing-ready values.

Therefore `001` distinguishes:

- `CANDIDATE` — extraction/user/prefill output; not a tax-engine input
- `ACCEPTED` — allowed as tax-engine input only after evidence + policy + (later) reconciliation rules
- `UNKNOWN` / `NEEDS_REVIEW` — success states, not failures
- `REJECTED` / `SUPERSEDED` — retained, not deleted

This is a domain invariant already in the constitution. It does not need a separate ADR unless identity/overwrite rules stay disputed.

---

## Money

Do not use IEEE floats for INR.

Proposed (not accepted): integer **paise** (`INR` minor units), with `currency = INR`.

Exact representation is an ADR before `001` can be READY, because `003` salary/TDS exact-match tests depend on it.

---

## First slice of fact kinds (minimum for 003)

Only these kinds are specified now. Others may be added by later specs without breaking the type system.

| Kind | Category | Income head | Needed by 003 |
|---|---|---|---|
| `SALARY_GROSS` | INCOME | A — Salaries | Yes |
| `TDS` | TAX_CREDIT | none | Yes |
| `ASSESSMENT_YEAR` | CASE_METADATA | none | Yes |
| `EMPLOYER` | PARTY | none | Yes |

`SALARY_GROSS` is a placeholder kind meaning “gross salary as stated on a source.” The Form 16 Part-B line mapping (basic, allowances, perquisites, exemptions) belongs to `003`, not this spec. Do not invent that breakdown here.

Multiple employers ⇒ multiple salary/TDS facts. Do not overwrite.

---

## What this research does not decide

- Evidence graph vs nested `TaxFact.source`
- Confidence numbers
- Document storage
- Residential status tests (s. 6) beyond storing an official category later
- ITR-1 vs ITR-2 eligibility
- Tax slabs / regime
