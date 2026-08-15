# Spec Dependency Analysis

## Status

ANALYSIS ONLY

This is not a feature specification.
It does not authorize tasks, plans, or production code.
It does not mark any spec READY.
It does not accept an ADR.

`specs/003-form16-extraction.md` remains DRAFT.

This spec is not READY. Do not create tasks, plans, or production code from it.

---

## Question

What is the minimum set of prerequisite specifications before `003` can become READY?

---

## Conclusion

`003` is correctly blocked. Prerequisite specs now exist as **DRAFT** and are not READY:

- `001-tax-domain`
- `001-evidence` (ADR-0002 Proposed)
- `001-review-policy` (ADR-0003 Proposed)
- `002-document-ingestion` (contract)

Do not make `003` READY until those specs are READY and required ADRs are Accepted.

All four evaluated items are required:

| Prerequisite | Required before 003 READY? |
|---|---|
| Tax domain / TaxCase / TaxFact | Yes — minimum slice |
| Evidence / provenance model | Yes — highest leverage |
| Document contract / ingestion | Yes — input boundary |
| Confidence and review policy | Yes — decision policy, not numeric thresholds |

Not required before `003` READY:

- Reconciliation (`004`)
- Tax calculation (`005`)
- ITR compiler (`006`)
- Filing (`007`)
- Full upload product, OCR vendor, or every V1 document type

Do not make `003` READY until the four prerequisite specs are themselves READY and their required ADRs are Accepted.

---

## What 003 is trying to consume

`003` cannot define these itself without inventing the platform:

```text
Document            input identity, pages, type
    ↓
Evidence            provenance: what was seen, where
    ↓
TaxFact candidate   salary / TDS / AY / employer
    ↓
Review decision     auto-accept candidate | REVIEW | UNKNOWN
```

`PRODUCT_PLAN.md` sketches a TaxCase and nests `source` inside `TaxFact`. That sketch is not a specification, and it is not an accepted ADR. Treat it as a conflict to resolve, not as settled design.

---

## 1. Tax domain / canonical fact model

**Proposed spec:** `specs/001-tax-domain.md`

**Required?** Yes.

### Why

`003` must emit canonical values, not prompt JSON. Without TaxCase / TaxFact, Form 16 extraction invents a private schema that AIS, 26AS, and reconciliation cannot share.

### What 003 depends on

- `TaxCase` identity: `caseId`, `assessmentYear`
- `TaxFact`: kind, value, unit/currency, assessment year, verification state
- First fact kinds Form 16 needs: salary, TDS, assessment year, employer
- Domain states: `UNKNOWN`, `NEEDS_REVIEW`, and an explicit **candidate vs accepted** distinction
- Rule: extraction may create **candidates**; it must not write a filing-ready TaxCase

### Out of scope for this prerequisite

- Full PRODUCT_PLAN income tree (capital gains, house property, business)
- Tax slabs, regime choice, rebates, cess
- ITR form selection and ITR payload
- Filing state
- User Q&A flows except fact verification state

Keep `001` a type system plus the Form 16 fact kinds. Do not specify the entire V1 TaxCase in order to unblock `003`.

### ADR likely?

Yes, but narrow:

- How a fact is identified over time (stable fact id vs rewrite in place)
- Candidate vs accepted fact (extraction must not silently accept into the canonical case)

Do not put the full TaxCase TypeScript sketch from `PRODUCT_PLAN.md` into an ADR and call it decided.

---

## 2. Evidence / provenance model

**Proposed spec:** `specs/001-evidence.md`

**Required?** Yes. This is the contract that must not stay vague.

### Why

Every `003` acceptance criterion about salary/TDS/evidence is untestable until Evidence is a first-class object. Nested `TaxFact.source` cannot later explain:

```text
Form 16 salary evidence ──┐
                          ├── Salary TaxFact
AIS salary evidence     ──┘
                          ↓
                    Reconciliation
```

### What 003 depends on

- Evidence as its own record, not a JSON blob inside a fact
- Evidence always belongs to a Document
- A TaxFact cites one or more Evidence records
- Locators: page, extracted text, optional bounding box
- Method and versions: ocr / llm / rule / user / official, plus model/prompt/schema version when AI is used
- Missing evidence ⇒ the fact cannot become accepted
- Multiple evidence items from one Form 16 (salary, TDS, employer) without collapsing them into one blob

### Out of scope for this prerequisite

- Which source wins when Form 16 ≠ AIS (`004`)
- Reviewer UI
- Retention / legal hold policy beyond “evidence is retained with the case”
- Storage engine (object store vs rows) — keep the contract storage-agnostic

### ADR likely?

**Required.** Do not decide this inside `003` or inside implementation.

Conflicting shapes already exist:

**A. Nested (current PRODUCT_PLAN sketch)**

```text
TaxFact
  └── source / Evidence
```

Simple for one document. Weak for cross-document explanation.

**B. Graph (recommended to take to ADR, not accepted here)**

```text
Document
  └── Evidence 1 → cited by Salary candidate
  └── Evidence 2 → cited by TDS candidate
  └── Evidence 3 → cited by Employer candidate
```

Later:

```text
Document (Form 16) → Evidence
Document (AIS)     → Evidence
                         ↓
                    Salary TaxFact
                         ↓
                    Reconciliation
```

Extraction-time view can still be “one document produced these evidence records.”
Reconciliation-time view requires **one fact, many evidence citations**.

The ADR must choose topology and citation cardinality. This analysis does not accept either shape.

---

## 3. Document ingestion / document contract

**Proposed spec:** `specs/002-document-ingestion.md`

**Required?** Yes, as a **document contract**. The full intake product is not required before `003` READY.

### Why

`003` currently says “input is a Form 16 PDF” with no `documentId`, hash, pages, or ownership. Evidence locators have nothing stable to point at. Tests cannot distinguish two uploads.

### What 003 depends on

- `Document`: `documentId`, `caseId`, content hash, MIME type, byte size, page count
- Content access by page (PDF bytes and/or page images/text once produced)
- `DocumentType` including at least `FORM_16` and `UNKNOWN`
- Reserved types needed for “not Form 16” tests: `AIS`, `FORM_26AS` (values only; do not extract them in `002` or `003`)
- Lifecycle enough for fixtures: document exists and is readable
- Classification **slot**: `002` owns the type enum; `003` owns Form-16-vs-not classification behavior

### Out of scope for unblocking 003

- Web upload UX
- Virus scan implementation details (production requirement, not a `003` schema blocker)
- OCR vendor choice
- Extraction of AIS, 26AS, bank statements
- Duplicate-document product policy beyond storing a hash

`002` can be written so its READY bar is the contract above, with upload/OCR as later tasks inside the same spec or a follow-on spec. Do not wait for every PRODUCT_PLAN pipeline box.

### ADR likely?

Not required for the contract itself.

Likely later, and not on the `003` READY critical path:

- Blob store vs database bytes
- OCR engine

Classifier **model vs rules baseline** is a `003` (or later 003 ADR) question, after `DocumentType` exists. It is not a fourth foundational domain spec.

---

## 4. Confidence and review policy

**Proposed spec:** `specs/001-review-policy.md`

**Required?** Yes, as a **policy contract**. Numeric cutoffs are not required now.

### Why

`003` currently asks for “review vs auto-accept confidence thresholds.” Hardcoding `confidence > 0.995` would treat model score as truth. `PRODUCT_PLAN.md` already says confidence alone is not sufficient, then still prints `≥ 0.995` as an example. That example must not become an implementation default.

### What 003 depends on

A decision function, not a magic number:

```text
model confidence
  + evidence quality
  + field criticality
  + cross-document consistency (if known)
        ↓
extraction decision
```

Example policy (architectural, not calibrated):

| Situation | Decision |
|---|---|
| High model confidence + strong evidence + no known conflict | candidate for auto-accept **as extraction candidate** |
| High model confidence + weak or missing evidence | REVIEW |
| Any conflict | REVIEW (do not pick) |
| Missing value | UNKNOWN (success) |
| Material field (salary, TDS) vs low-criticality formatting | stricter path for material fields |

Define:

- Evidence quality bands from the evidence spec (locator present, method, completeness) — not a second confidence score pretending to be fact
- Field criticality for Form 16 material fields vs non-material
- That “auto-accept candidate” ≠ “accepted into filing TaxCase”
- That numerical thresholds are configuration, calibrated only after a golden dataset exists

At Form 16 extraction time, cross-document consistency is usually **unknown**. Policy must allow `consistency = not_yet_known` and must not fake AIS agreement.

### Out of scope for this prerequisite

- Concrete floats (`0.995`, `0.95`) as product law
- Golden-dataset calibration
- Reviewer product UI
- Tax impact of a conflict (`004`)
- Filing-gate evidence coverage (`007`)

### ADR likely?

**Required.** Choice: composite policy vs scalar model threshold.

Do not accept `PRODUCT_PLAN.md` §18 numbers in an ADR. Those are examples to supersede.

---

## Classifier, schema, and other 003-local questions

These are **not** separate foundation specs. They stay on `003` until the contracts above exist.

| Open item | Belongs on |
|---|---|
| Canonical extraction result schema | `003`, typed using `001` + `001-evidence` + `002` |
| Form 16 vs not-Form-16 classifier approach | `003` (ADR only if model architecture is chosen) |
| Form 16 field list and exact salary components | `003` |
| Numeric confidence thresholds | config after golden dataset; referenced by `001-review-policy` |

---

## Proposed specification dependency graph

```text
                 PRODUCT_PLAN / MASTER_PLAN
                            │
                            ▼
                   001-tax-domain
                   TaxCase / TaxFact
                      /          \
                     /            \
                    ▼              ▼
            001-evidence     001-review-policy
            provenance       composite decision
                    \            /
                     \          /
                      ▼        ▼
               002-document-ingestion
               Document + DocumentType contract
                            │
                            ▼
                  003-form16-extraction
                  DRAFT until the above are READY
                            │
                            ▼
                    004-reconciliation
                            │
                            ▼
                    005-tax-calculation
                            │
                            ▼
                      006-itr-compiler
                            │
                            ▼
                        007-filing
```

`004`–`007` are the later platform spine. They must not be written as blockers for `003` READY. `003` must not make them impossible (especially `004` + evidence graph).

Recommended creation order for DRAFT specs (still not this analysis):

1. `001-tax-domain.md`
2. `001-evidence.md` + ADR for topology (Proposed, not Accepted until reviewed)
3. `001-review-policy.md` + ADR for composite vs scalar confidence
4. `002-document-ingestion.md` (contract-first READY bar)
5. Return to `003` and replace open questions with those contracts
6. Only then consider `003` READY

---

## READY gate for 003

Do not mark `003` READY until every item is true:

- [ ] `001-tax-domain` is READY
- [ ] `001-evidence` is READY
- [ ] Evidence topology ADR is Accepted
- [ ] `001-review-policy` is READY
- [ ] Composite-confidence ADR is Accepted
- [ ] `002-document-ingestion` contract is READY
- [ ] `003` extraction schema is defined in terms of those contracts
- [ ] No critical open question remains on `003` itself
- [ ] Numeric thresholds remain configuration, not spec law

---

## Explicit non-decisions

This document does **not**:

- Accept Document → Evidence → TaxFact (only recommends it as the ADR proposal)
- Reject nested `TaxFact.source` (only flags conflict with cross-document explanation)
- Set confidence numbers
- Choose OCR, storage, or LLM vendor
- Accept ADRs, tasks, or implementation plans
- Mark any spec READY

Those are the next specification and ADR interactions, not implementation.
