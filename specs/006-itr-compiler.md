# Spec: ITR Compiler

## Status

COMPLETED

ITR-1 JSON for AY 2026-27. ITR-2 mapping is follow-on task `006-05`, not this bar.

`CreationInfo.Digest` may be `"-"` (schema pattern `-|.{44}`). Do not invent a hash. Leftover paise: reject (`001` helper). ADR: none (covered by ADR-0001).

Tasks may be created. Production code only after a task file and its plan exist.

Research: `docs/architecture/itr-json-ay-2026-27-research.md`  
Schemas: `schemas/itr/ay-2026-27/`

## Summary

Map ACCEPTED facts + a `TaxCalculation` into official CBDT **ITR-1** JSON for AY 2026-27. Deterministic field mapping. Schema-validate. Do not file. Do not let an LLM choose the form or invent fields.

## Problem

The V1 product exit is a file the taxpayer can import into the [offline utility](https://www.incometax.gov.in/iec/foportal/help/offline-utility). That file must match published JSON Schema, not an internal TaxFact dump.

## Goals

- Pin AY **2026-27**. `Form_ITR1.AssessmentYear` = `"2026"`.
- Choose ITR-1 with **coded eligibility rules**, with a reason string (PRODUCT_PLAN §22). Not ITR-1 → **ineligible**, do not emit JSON (ITR-2 later).
- Map domain kinds to schema names (research table).
- Convert paise → ITR integer rupees only via `itrIntegerRupees` (reject leftover paise).
- Validate against vendored schema files (SHA-256 in `schemas/itr/ay-2026-27/SOURCE.md`).
- Emit `{ "ITR": { "ITR1": { ... } } }` only.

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

Eligibility (V1, from [ITD salaried AY 2026-27](https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1)):

ITR-1: resident (other than RNOR), total income up to ₹50 lakh from the listed heads, and not in the page’s ITR-1 exclusion list. Anything outside → **ineligible / NEEDS_REVIEW** (do not emit ITR-2 from this READY bar).

LLM may not choose the form.

PersonalInfo: owned by `010`. Missing/incomplete identity → do not compile.

Refund bank: owned by `012`. Missing → do not compile.

`SchemaVer` / `FormVer`: emit `Ver1.0` as in the schema file.

`CreationInfo.Digest`: emit `"-"` if the algorithm is unknown (schema allows). `SWCreatedBy` / `JSONCreatedBy`: from config matching `[S][W][0-9]{8}` (tests: `SW00000000`). Not a tax figure.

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
| Ineligible for ITR-1 | No payload |
| OPEN conflict / no TaxCalculation | Refuse |
| Digest algorithm unknown | Emit `"-"`; do not invent a hash |

## Edge Cases

- Two employers → ITR-1 `TDSonSalary` array / ITR-2 `Salaries` array
- UC-1…UC-6 in the research note
- Filename V1.1 vs in-file Ver1.0
- Optional schema Aadhaar field stays unused

## Observability

`caseId`, ITR form, validToSchema true/false, ruleVersion from `005`. No JSON dump.

## Acceptance Criteria

ITR-1 bar checked. `006-05` (ITR-2) is still open.

- [x] Envelope `{ ITR: { ITR1 } }` (ITR-2 out of this bar).
- [x] AssessmentYear field `2026` for AY 2026-27 cases.
- [x] Schema validation against vendored files.
- [x] `itrIntegerRupees` used; remainder rejects compile.
- [x] Form chosen by rules with a reason; not by LLM.
- [x] No Aadhaar written.
- [x] No portal submit.
- [x] Logs omit JSON body and PAN.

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

None critical.

Follow-on: ITR-2 map; real SW vendor code; Digest hash if CBDT documents one.

## Dependencies

- `001`, `001e`, `005`, `010`, `012`, vendored schemas
- `000` Lane B

## Related ADRs

- `0001` leftover paise reject
- `ADR: none` for Digest hyphen

## Implementation Tasks

After READY only.

1. `006-01` Eligibility rules + reason
2. `006-02` ITR-1 field map for first-slice facts + TaxCalculation
3. `006-03` Schema validate
4. `006-04` Rupee conversion gate
5. `006-05` ITR-2 map (later; not this READY bar)
6. `006-06` Tests against vendored schema
