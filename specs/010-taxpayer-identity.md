# Spec: Taxpayer Identity (ITR PersonalInfo)

## Status

COMPLETED

`TaxpayerIdentity` aggregate (not TaxFacts). USER_ENTRY only. Address required keys transcribed from ITR-1 schema. ITR-1 only. No Aadhaar. ADR: none.

Tasks may be created. Production code only after a task file and its plan exist.

## Summary

Own the **user-entered** identity data that `006` maps into ITR `PersonalInfo` (name, PAN, address, DOB, employer category). Evidence method is `USER_ENTRY`. Never Aadhaar. Form 16/AIS PAN is **not** a source of ACCEPTED identity.

## Problem

Vendored ITR-1 schema **requires** `PersonalInfo.AssesseeName`, `PAN`, `Address`, `SecondaryAdd`, `DOB`, `EmployerCategory` (`ITR-1_2026_Main_V1.1.json`). `006` cannot compile without an identity source. `001` forbids PAN on `EMPLOYER` and forbids Aadhaar on the domain unless a READY spec + ADR say so.

## Goals

- Define `TaxpayerIdentity` on a TaxCase (logical aggregate).
- PAN stored only after format check `[A-Z]{5}[0-9]{4}[A-Z]` (schema pattern). Tests: synthetic PANs only.
- Name: at least `SurNameOrOrgName` (schema required); first/middle optional per schema.
- DOB: `YYYY-MM-DD` matching schema pattern; ITR-1 max date in schema is `2026-03-31` for AY 2026-27 — copy that constraint from the schema file, do not invent others.
- `EmployerCategory`: closed enum from schema (`CGOV`, `SGOV`, `PSU`, `PE`, `PESG`, `PEPS`, `PEO`, `OTH`, `NA`).
- `SecondaryAdd`: `Y` | `N` as schema.
- Address fields: schema `Address.required` from `ITR-1_2026_Main_V1.1.json`: `ResidenceNo`, `LocalityOrArea`, `CityOrTownOrDistrict`, `StateCode`, `CountryCode`, `CountryCodeMobile`, `MobileNo`, `EmailAddress`. Missing any → incomplete; `006` must not compile.
- Every identity field has Evidence with `method = user` / `locatorKind = USER_ENTRY`.
- Extraction must not set identity `ACCEPTED`.
- Never add `AadhaarCardNo` to the domain. Schema has it optional; omit at compile (`006` already).

## Non-Goals

- Aadhaar, e-KYC, OTP, DSC
- Prefill from ITD API (`013`)
- Extracting PAN from Form 16 PDF as silent source of truth
- Residential status / `FilingStatus.ReturnFileSec` (belongs to `006`/`007` unless moved here — open)
- Filing submit
- Lane B identity proofing (DPDP) as product — deferred `000`

## Current Behavior

No identity type. Compiler spec says missing identity → do not compile.

## Proposed Behavior

Logical `TaxpayerIdentity`:

- `caseId`
- `pan` (full value in domain; **never in logs**)
- `assesseeName`: `{ firstName?, middleName?, surNameOrOrgName }`
- `dob`
- `address`: schema `Address` properties; **required**: `ResidenceNo`, `LocalityOrArea`, `CityOrTownOrDistrict`, `StateCode`, `CountryCode`, `CountryCodeMobile`, `MobileNo`, `EmailAddress`
- `secondaryAdd`: `Y` | `N`
- `employerCategory`
- `state` of the aggregate: `INCOMPLETE` | `NEEDS_REVIEW` | `ACCEPTED`

`006` reads only `ACCEPTED` identity. User-entry only — documents cannot ACCEPTED identity.

User corrects identity → new record, old `SUPERSEDED` (no in-place PAN edit without history).

## User Flow

1. User enters identity.
2. Format validation (PAN, DOB, enums, required address keys).
3. Incomplete → `006` blocked.
4. Complete + ACCEPTED → compiler may map `PersonalInfo`.

## Architecture

```text
USER_ENTRY
    → TaxpayerIdentity (+ Evidence)
    → 006 PersonalInfo mapping
```

Not: Document PDF → PAN ACCEPTED.

## Domain Model Impact

Introduces `TaxpayerIdentity` aggregate. Does not add PAN to `EMPLOYER`. No Aadhaar.

## API Impact

Future: save identity (no PAN echoed in error bodies). None now.

## Database Impact

Later. Full PAN at rest is Lane B encryption (`000`).

## AI Impact

No AI. LLM must not invent PAN, DOB, or address.

## Tax Impact

No tax-rule changes. EmployerCategory is ITR schema enum, not a tax slab.

## Security & Privacy

Lane A: never log PAN, full address, DOB, name. Log `caseId`, completeness flags, validation error **codes** (e.g. `PAN_FORMAT`). Fixtures: synthetic PAN only. No Aadhaar field.

Lane B: encryption at rest, RBAC, DPDP notice/purpose, retention — deferred (`000`, `security-guardrails.md`). Not N/A.

Waiver: none.

## Failure Modes

| Failure | Required behavior |
|---|---|
| PAN regex fail | Reject save; do not compile |
| Missing required schema field | `INCOMPLETE`; `006` no-op |
| LLM-proposed identity | Reject |
| Real taxpayer identity in tests | Forbidden |

## Edge Cases

- Name vs Form 16 employer/employee string mismatch → `004`/`NEEDS_REVIEW`, not silent overwrite
- DOB after schema max
- Secondary address `Y` without `AlternateAddress` (schema-dependent; transcribe)

## Observability

`caseId`, field-complete booleans, error codes. No PAN/DOB/address.

## Acceptance Criteria

- [x] Incomplete identity blocks `006` (contract test once both exist).
- [x] PAN stored only if schema pattern matches.
- [x] No `AadhaarCardNo` on the domain type.
- [x] USER_ENTRY evidence on accepted identity fields.
- [x] Extraction cannot ACCEPTED identity.
- [x] Logs omit PAN, DOB, address, name.
- [x] Address keys are copied from vendored schema, not invented.

## Test Strategy

### Unit Tests

PAN pattern, enums, incomplete vs complete, no Aadhaar property.

### Integration Tests

Identity complete → compiler mapping stub; incomplete → compiler refuse.

### Regression Tests

Schema `PersonalInfo.required` still matches this spec after schema bumps.

### Security Tests

Log redaction; synthetic PAN fixtures.

### AI Evaluation

N/A (no AI).

## Rollout / Migration

After `001` exists in code. Address keys are listed in Goals.

## Open Questions

None critical. ITR-2 `PartA_GEN1` later.

## Dependencies

- `001`, `001-evidence`
- Vendored ITR-1 schema
- `006` consumer

## Related ADRs

`ADR: none`. No Aadhaar ADR.

## Implementation Tasks

After READY only:

1. `010-01` Types + PAN/DOB/enum validation
2. `010-02` Address map from schema transcript
3. `010-03` USER_ENTRY evidence + no extraction ACCEPTED
4. `010-04` Compiler-block incomplete
5. `010-05` Log redaction
