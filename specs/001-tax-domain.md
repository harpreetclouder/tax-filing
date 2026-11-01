# Spec: Canonical Tax Domain

## Status

READY

Research: `docs/architecture/001-tax-domain-research.md`  
Path to READY: `docs/architecture/001-tax-domain-path-to-ready.md`

Tasks may be created. Production code only after a task file and its plan exist.
## Summary

Define the minimum canonical `TaxCase` and `TaxFact` contracts so later extraction, evidence, and tax-engine specs share one type system. This spec does not calculate tax, extract documents, or store evidence locators.

## Problem

Form 16 work (`003`) needs to emit salary, TDS, assessment year, and employer as platform facts. No canonical model exists. If `003` defines its own JSON, AIS / 26AS / reconciliation cannot share it, and unsupported values can become filing inputs.

## Goals

- Define `TaxCase` identity, assessment year, and previous year.
- Define `TaxFact` as the unit of a claimed value, with kind, state, and money/non-money value.
- Classify income facts using Income-tax Act s. 14 heads only.
- Treat TDS as a tax credit, not as an income head.
- Distinguish candidate facts from accepted facts.
- Support `UNKNOWN` and `NEEDS_REVIEW` as successful states.
- Specify only the fact kinds `003` needs, without inventing Form 16 line items.
- Leave evidence topology to `001-evidence`.

## Non-Goals

- Evidence / provenance storage and graph
- Document ingestion and `DocumentType`
- Confidence / auto-accept policy and numeric thresholds
- Form 16 field mapping and classification
- Reconciliation (Form 16 vs AIS vs 26AS)
- Deterministic tax calculation, slabs, regime, rebate, cess
- ITR form selection, ITR schema, filing
- Residential-status determination tests
- Full V1 income tree (house property, capital gains, business, deductions)
- Persistence technology, APIs, or UI

## Current Behavior

No application code exists.

`PRODUCT_PLAN.md` §5–6 contains an example `TaxCase` / `TaxFact` TypeScript sketch. That sketch is not an accepted contract. It nests document `source` inside `TaxFact` and nests a full income/ITR/filing tree on `TaxCase`.


## Proposed Behavior

### TaxCase

A `TaxCase` is the aggregate for one taxpayer and one assessment year.

Required:

- `caseId`
- `assessmentYear` (s. 2(9): twelve months commencing 1 April)
- `previousYear` (s. 3: financial year immediately preceding that AY)
- `status`: `OPEN` | `CLOSED` (case lifecycle only; not fact state and not filing state)
- `taxRegime`: `UNKNOWN` | `NEW_115BAC` | `OLD` (user-selected; default `UNKNOWN`; `005` refuses `UNKNOWN`)

A case does not become filing-ready because extraction ran.

### TaxFact

A `TaxFact` is one claimed value on a case.

Required:

- `factId` (opaque stable id, UUID; unique. `kind` is not unique on a case — two employers ⇒ two salary facts)
- `caseId`
- `assessmentYear` (must match the case, or the fact is invalid)
- `kind` (see first slice below)
- `category` (`INCOME` | `TAX_CREDIT` | `PARTY` | `CASE_METADATA`)
- `incomeHead` — required iff `category = INCOME`; closed set from s. 14: `SALARIES` | `HOUSE_PROPERTY` | `PGBP` | `CAPITAL_GAINS` | `OTHER_SOURCES`
- `state`
- `value` or explicit absence (`UNKNOWN`)
- `currency` when the value is money (`INR`)
- `recordedAt`

Reserved, defined by `001-evidence`:

- `evidenceIds` — citations to Evidence records (ADR-0002)

A material financial fact MUST NOT be `ACCEPTED` without evidence. How evidence is attached is not specified here.

### Fact state

| State | Meaning |
|---|---|
| `CANDIDATE` | Emitted by extraction, user entry, or prefill. Not a tax-engine input. |
| `UNKNOWN` | No value found. Do not guess. Success. |
| `NEEDS_REVIEW` | Human/system review required. Success. |
| `ACCEPTED` | Allowed as an input to later deterministic tax calculation. |
| `REJECTED` | Not used. Retained. |
| `SUPERSEDED` | Replaced by another fact. Retained. |

Extraction (`003`) may create `CANDIDATE`, `UNKNOWN`, or `NEEDS_REVIEW` only. It must not mark facts `ACCEPTED`.

States change through an explicit function. Do not mutate a fact in place. Do not change `value` in a transition; a different value is a new fact and the old fact becomes `SUPERSEDED`.

| From | Allowed next |
|---|---|
| `CANDIDATE` | `NEEDS_REVIEW`, `ACCEPTED`, `REJECTED`, `SUPERSEDED` |
| `UNKNOWN` | `NEEDS_REVIEW`, `REJECTED`, `SUPERSEDED` |
| `NEEDS_REVIEW` | `CANDIDATE`, `ACCEPTED`, `REJECTED`, `SUPERSEDED`, `UNKNOWN` |
| `ACCEPTED` | `REJECTED`, `SUPERSEDED` |
| `REJECTED` | none (retained) |
| `SUPERSEDED` | none (retained) |

`ACCEPTED` is rejected when:

- the writer is extraction
- `SALARY_GROSS` or `TDS` has empty `evidenceIds`
- `value.type` is `UNKNOWN`

`CANDIDATE_AUTO` from `001-review-policy` maps to `CANDIDATE` here. It is not `ACCEPTED`.

### Value

Money facts (`SALARY_GROSS`, `TDS`) use ADR-0001:

- `currency`: `INR`
- `amountMinor`: integer paise (1 rupee = 100 paise)
- no floating point

Zero is `0`. Missing is `UNKNOWN` (no amount). Do not use `null` as zero. Negative salary/TDS is invalid in this slice.

ITD ITR JSON money fields are integer rupees. Convert only at that edge (ADR-0001):

- `rupees = amountMinor / 100` (integer division)
- `remainderPaise = amountMinor % 100`
- no IEEE floats
- do not drop leftover paise silently
- ITR integer rupees from this slice succeed only when `remainderPaise = 0`
- rounding when remainder ≠ 0 is owned by later `006`, not invented here

Whole-rupee official integers convert to paise with `amountMinor = rupees * 100`.

Non-money facts:

- `ASSESSMENT_YEAR`: `{ year: "YYYY-YY" }` or `UNKNOWN`. The case field `TaxCase.assessmentYear` is authoritative for which year the case is in. The extracted fact may disagree; retain both (conflict data). Do not silently overwrite the case AY.
- `EMPLOYER`: `{ legalName, tan? }`. Do not store PAN or Aadhaar on this kind in this slice. Do not log `tan`.

### First-slice fact kinds

| Kind | Category | Income head | Notes |
|---|---|---|---|
| `SALARY_GROSS` | INCOME | SALARIES | Gross salary as stated on a source. Line-item split is `003`. |
| `TDS` | TAX_CREDIT | none | Not s. 14 income. |
| `ASSESSMENT_YEAR` | CASE_METADATA | none | Extracted AY; conflict with `TaxCase.assessmentYear` is data, not silent overwrite. |
| `EMPLOYER` | PARTY | none | Attribution for salary facts. |

Multiple employers produce multiple facts. Do not merge or overwrite silently.

### Catalog extensions

| Kind | Category | Income head | Spec |
|---|---|---|---|
| `BANK_INTEREST` | INCOME | OTHER_SOURCES | `011` (labeled certificate interest) |

Dividend, capital gains, chapter VIA remain unspecified.

### Conflicts

Two facts of the same kind with disagreeing values are both retained as candidates or `NEEDS_REVIEW`. This spec does not choose a winner (`004`).

## User Flow

1. A `TaxCase` exists for a taxpayer and assessment year.
2. Upstream specs attach documents and emit `TaxFact` candidates.
3. Facts remain `CANDIDATE` / `UNKNOWN` / `NEEDS_REVIEW` until later evidence + review + reconciliation specs allow `ACCEPTED`.
4. Tax engine (`005`) reads only `ACCEPTED` facts.

No user-facing product flow is defined here.

## Architecture

```text
TaxCase
  └── TaxFact[]   (kind, state, value)
        └── evidenceIds  (opaque until 001-evidence)
```

Fits `MASTER_PLAN.md`:

Documents → AI extraction → Evidence → Canonical Tax Model → …

This spec owns only Canonical Tax Model types. It does not own extraction or evidence records.

## Domain Model Impact

Introduces:

- `TaxCase`
- `TaxFact`
- income-head enum
- fact-state enum
- first-slice fact kinds

Does not introduce Evidence, Document, TaxCalculation, ITR, or filing state.

## API Impact

No API changes.

Future APIs must not expose database rows as the public contract. Out of scope here.

## Database Impact

No database changes in this spec.

When persistence is specified later, these types are the logical model. Physical tables, indexes, and migrations belong to a later spec or task after READY.

## AI Impact

No AI changes.

LLMs must not compute tax and must not write `ACCEPTED` facts. Extraction contracts are `003`.

## Tax Impact

Assessment year is mandatory (s. 2(9)). Previous year is mandatory (s. 3).

Income classification follows s. 14. TDS is not classified as income.

No tax-rule rates, slabs, or computations.

Official sources:

- [s. 14 Heads of income](https://incometaxindia.gov.in/Acts/Income-tax%20Act,%201961/2006/102120000000020697.htm)
- [s. 2(9) assessment year](https://www.incometaxindia.gov.in/w/section-2-9)

## Security & Privacy

Lane A: Never log PAN, Aadhaar, full account numbers, document contents, `tan`, or `amountMinor`. Log `caseId`, `factId`, `kind`, `state`, assessment year only.

Lane B: Encryption, RBAC, DPDP notice/consent, retention — deferred to `specs/000-security-privacy.md`. Not N/A.

Waiver: none.

`docs/architecture/security-guardrails.md`

## Failure Modes

| Failure | Required behavior |
|---|---|
| Fact without `assessmentYear` | Reject the write. Do not default. |
| Fact AY ≠ case AY | Invalid. Do not silently move the case. |
| Income fact without `incomeHead` | Reject. |
| TDS marked as `INCOME` | Reject. |
| Extraction attempts `ACCEPTED` | Reject. |
| Missing value guessed | Forbidden. Use `UNKNOWN`. |
| Conflicting salary amounts | Keep both. Do not average. |

## Edge Cases

- Two Form 16s / two employers for one AY
- Extracted AY disagrees with case AY
- Zero salary or zero TDS (zero is a value, not `UNKNOWN`)
- Negative amounts (invalid for salary/TDS in this slice unless a later spec says otherwise)
- `UNKNOWN` salary with present TDS (allowed; reconciliation comes later)

## Observability

Log `caseId`, `factId`, `kind`, `state`, assessment year. Do not log `amountMinor`, PAN, Aadhaar, or `tan`.

## Acceptance Criteria

These are spec-contract tests. Implement them with the first `001` tasks.

- [x] A `TaxCase` cannot exist without `assessmentYear` and `previousYear`.
- [x] A `TaxFact` cannot exist without `caseId`, `assessmentYear`, `kind`, `category`, and `state`.
- [x] Income facts require an s. 14 `incomeHead`.
- [x] `TDS` cannot have `category = INCOME`.
- [x] Extraction cannot create `ACCEPTED` facts.
- [x] `UNKNOWN` is representable without a guessed number.
- [x] Two disagreeing `SALARY_GROSS` candidates on one case are both retained.
- [x] No tax calculation function is part of this domain model.
- [x] Money facts use integer `amountMinor` paise, not floats.
- [x] Paise convert to integer rupees without floats; leftover paise are not dropped.
- [x] `factId` is unique; two `SALARY_GROSS` facts may exist on one case.
- [x] Application logs do not contain `amountMinor`.
- [x] Extraction cannot create `ACCEPTED` facts (constructor + transition).
- [x] `SALARY_GROSS` / `TDS` cannot become `ACCEPTED` without evidence.
- [x] Invalid state transitions are rejected; `REJECTED` and `SUPERSEDED` facts are retained.

## Test Strategy

### Unit Tests

Construction and invariants above; enum closed-set tests for `incomeHead`; state-transition tests (extraction → `CANDIDATE` only).

### Integration Tests

Not applicable until persistence exists.

### Regression Tests

Golden examples: AY 2025-26 ↔ previous year 2024-25 pairing once V1 AY is chosen. Pairing is calendar logic from s. 2(9)/s. 3, not a tax-rate rule.

### Security Tests

No PII in domain debug dumps used in tests beyond redacted fixtures.

### AI Evaluation

None.

## Rollout / Migration

No production data. The READY spec becomes the contract for `packages/tax-domain` when that package is created under later tasks.

## Open Questions

None critical.

V1 assessment year for the product (which AY we file first) is a product choice, not a type-system gap. AY/PY pairing remains calendar logic from s. 2(9)/s. 3.

Non-blocking (owned elsewhere):

- Evidence topology — `specs/001-evidence.md` + Accepted ADR-0002
- Review policy — `specs/001-review-policy.md` + Accepted ADR-0003
- Document contract — `specs/002-document-ingestion.md`
- Form 16 line mapping — `003`
- PAN on employer — `010` (taxpayer PAN is not an employer field)

## Dependencies

- `MASTER_PLAN.md` invariants
- `PRODUCT_PLAN.md` V1 scope (salaried) as product context, not as accepted schema
- Official Act sections listed above
- Sibling specs: `001-evidence`, `001-review-policy`, `002-document-ingestion`, `000-security-privacy` (Lane B, remains DRAFT)

## Related ADRs

- `docs/adr/0001-inr-integer-paise.md` — Accepted
- `docs/adr/0002-evidence-topology.md` — Accepted (owned by `001-evidence`)
- `docs/adr/0003-composite-review-policy.md` — Accepted (owned by `001-review-policy`)

ADR-0004 (fact identity) is not required. `factId` is an opaque UUID.

## Implementation Tasks

1. `001-01` TaxCase / TaxFact types and invariants
2. `001-02` Fact-kind and income-head closed sets
3. `001-03` State-transition rules
4. `001-04` Unit tests for acceptance criteria
5. `001-05` INR paise ↔ integer-rupee edge conversion
