# Spec: ITR Compiler

## Status

DRAFT

Do not create tasks, plans, or production code from this spec.

Research: `docs/architecture/itr-json-ay-2026-27-research.md`  
Schemas: `schemas/itr/ay-2026-27/`

## Summary

Map ACCEPTED facts + a `TaxCalculation` into official CBDT ITR JSON for AY 2026-27 (ITR-1 and/or ITR-2). Deterministic field mapping. Schema-validate. Do not file. Do not let an LLM choose the form or invent fields.

## Problem

The V1 product exit is a file the taxpayer can import into the [offline utility](https://www.incometax.gov.in/iec/foportal/help/offline-utility). That file must match published JSON Schema, not an internal TaxFact dump.

## Goals

- Pin AY **2026-27**. `Form_ITR1.AssessmentYear` / `Form_ITR2.AssessmentYear` = `"2026"`.
- Choose ITR-1 vs ITR-2 with **coded eligibility rules**, with a reason string (PRODUCT_PLAN §22).
- Map domain kinds to schema names (research table).
- Convert paise → ITR integer rupees only via `itrIntegerRupees` (reject leftover paise until rounding ADR).
- Validate against vendored schema files (SHA-256 in `schemas/itr/ay-2026-27/SOURCE.md`).
- Emit `{ "ITR": { "ITR1" | "ITR2": { ... } } }`.

## Non-Goals

- Tax calculation (`005` must already have run)
- Reconciliation (`004`)
- Portal API submit
- Generating Form 16
- ITR-3/4
- Inventing `CreationInfo.Digest`
- Filling `AadhaarCardNo` (Lane A / `001`)
- LLM-written JSON

## Current Behavior

No compiler. Domain facts and rupee split exist. Schemas vendored. `001` does not export ITR.

Official ITR-1 required nodes include `CreationInfo`, `Form_ITR1`, `PersonalInfo`, `FilingStatus`, `ITR1_IncomeDeductions`, `ITR1_TaxComputation`, `TaxPaid`, `Refund`, `Verification` (schema file).

## Proposed Behavior

```text
TaxCase + ACCEPTED facts + TaxCalculation
        ↓
determineITRForm (rules + reason)
        ↓
map fields (code/config)
        ↓
paise → integer rupees (fail on remainder)
        ↓
JSON Schema validate (draft-04 files)
        ↓
ITR payload (unapproved)
```

Eligibility (V1, from ITD downloads blurb, still to confirm against notified form):

ITR-1: resident (other than RNOR), total income within portal limit, salary, limited HP/OS, LTCG 112A cap, agri cap. Anything outside → ITR-2 if ITR-2 rules match, else **ineligible / NEEDS_REVIEW** (do not emit JSON).

LLM may not choose the form.

PersonalInfo.PAN: only if an identity spec later supplies a synthetic or user-entered PAN; this spec does not add Aadhaar. Missing identity → do not compile.

`SchemaVer` / `FormVer`: emit the **pattern in the schema file** (`Ver1.0`), not the filename suffix (V1.1/V1.2). Documented in research.

`CreationInfo.Digest`: open question; do not invent an algorithm.

## User Flow

1. Tax calculated and reviewed.
2. Compiler produces JSON or a structured failure (ineligible, leftover paise, schema fail).
3. `007` validates and requires approval before download.
4. This spec does not upload to ITD.

## Architecture

```text
005 TaxCalculation
001 ACCEPTED facts
        ↓
006 eligibility + mapper + schema validate
        ↓
unapproved ITR JSON
        ↓
007
```

## Domain Model Impact

Introduces logical `ITRPayload` (form, schemaVer, bytes/json, validToSchema). Does not auto-change fact states. No filing state.

## API Impact

No HTTP in this spec. Future download is `007`.

## Database Impact

None now.

## AI Impact

No production LLM mapping. A model may suggest mappings during development; production is code/config (MASTER_PLAN / PRODUCT_PLAN §21).

## Tax Impact

No new rates. Mapping of `TaxCalculation` into `ITR1_TaxComputation` / `PartB_TTI` must be 1:1 with `005` outputs after rupee conversion. AY 2026-27 only for V1.

Official sources: vendored schemas + validation PDFs cited in the research note.

## Security & Privacy

Lane A: do not log PAN, Aadhaar, JSON body, amounts, TAN. Log `caseId`, form name, schema file id.

Never commit real taxpayer JSON. Synthetic PAN pattern `[A-Z]{5}[0-9]{4}[A-Z]` in tests only.

Lane B: encryption of stored payloads, access control, DPDP — deferred `000`. Not N/A.

Waiver: none.

## Failure Modes

| Failure | Behavior |
|---|---|
| Leftover paise | Do not emit ITR JSON |
| Schema invalid | Fail; do not “fix up” with LLM |
| Ineligible for ITR-1 and ITR-2 | No payload |
| OPEN conflict / no TaxCalculation | Refuse |
| Digest unknown | Do not invent; block READY/implementation of that field |

## Edge Cases

- Two employers → ITR-1 `TDSonSalary` array / ITR-2 `Salaries` array
- UC-1…UC-6 in the research note
- Filename V1.1 vs in-file Ver1.0
- Optional schema Aadhaar field stays unused

## Observability

`caseId`, ITR form, validToSchema true/false, ruleVersion from `005`. No JSON dump.

## Acceptance Criteria

Unchecked until READY + implementation.

- [ ] Envelope `{ ITR: { ITR1 } }` or `{ ITR: { ITR2 } }`.
- [ ] AssessmentYear field `2026` for AY 2026-27 cases.
- [ ] Schema validation against vendored files.
- [ ] `itrIntegerRupees` used; remainder rejects compile.
- [ ] Form chosen by rules with a reason; not by LLM.
- [ ] No Aadhaar written.
- [ ] No portal submit.
- [ ] Logs omit JSON body and PAN.

## Test Strategy

### Unit Tests

Mapping table; eligibility reasons; remainder paise.

### Integration Tests

Validate synthetic JSON with the official schema.

### Regression Tests

UC-1 (one employer ITR-1) once identity fields are specified.

### Security Tests

No PAN/Aadhaar/JSON in logs; fixtures synthetic.

### AI Evaluation

None unless an LLM mapper exists (it must not in production).

## Rollout / Migration

Re-vendor schema when ITD publishes a new file; bump pin; do not silently reuse AY 2025-26 schema.

## Open Questions

Critical (block READY):

1. `CreationInfo` fields: SWCreatedBy, Digest algorithm.
2. Rounding leftover paise (ADR; `001` currently rejects ITR helper).
3. PersonalInfo required fields (address, DOB, EmployerCategory) — identity spec or this spec?
4. Confirm ITR-1 eligibility against notified AY 2026-27 form, not only the downloads blurb.
5. V1 emit ITR-1 only vs ITR-1 and ITR-2.

Non-blocking: ITR-3/4, Schedule FA.

## Dependencies

- `001`, `001e`, `005` (DRAFT), vendored schemas
- Identity/PAN spec if PersonalInfo is in V1
- `000` Lane B

## Related ADRs

Required before READY: leftover-paise rounding; possibly Digest. `ADR: not written`.

## Implementation Tasks

After READY only.

1. `006-01` Eligibility rules + reason
2. `006-02` ITR-1 field map for first-slice facts + TaxCalculation
3. `006-03` Schema validate
4. `006-04` Rupee conversion gate
5. `006-05` ITR-2 map (if V1 includes it)
6. `006-06` Tests against vendored schema
