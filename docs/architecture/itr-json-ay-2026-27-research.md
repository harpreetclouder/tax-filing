# Research: ITR JSON (AY 2026-27)

Date: 2026-08-16

This note supports a future `006-itr-compiler` spec. It is **not** a spec, not an ADR, and **not** permission to implement the compiler, tax engine, or filing API.

Pinned assessment year: **2026-27** (previous year 2025-26). Official `Form_*` field `AssessmentYear` is the four-digit string `2026`, not `2026-27`.

---

## Purpose

Pin the official CBDT JSON Schema that the V1 downloadable ITR file must validate against. Samples and use cases are **synthetic**. Do not scrape logged-in taxpayer JSON.

---

## Official sources used

| Claim | Source |
|---|---|
| ITR-1 JSON Schema file `ITR-1_2026_Main_V1.1.json` | [Portal file](https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-06/ITR-1_2026_Main_V1.1.json) SHA-256 `6a0ef9f64065431879dcc724869d8455a640bcf11279d1818eb19f11448ce763` |
| ITR-2 JSON Schema file `ITR-2_2026_Main_V1.2.json` | [Portal file](https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-08/ITR-2_2026_Main_V1.2.json) SHA-256 `4e34389cb1cb1a0d9261fc6db8594d9bdfaf761f13d4af6b84c1862510e2aeeb` |
| Downloads index (AY 2026-27) | https://www.incometax.gov.in/iec/foportal/downloads/income-tax-returns |
| Offline utility upload path | https://www.incometax.gov.in/iec/foportal/help/offline-utility |
| ITR-1 validation rules | https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-05/CBDT_e-Filing_ITR%201_Validation%20Rules_AY%202026-27.pdf |
| ITR-2 validation rules | https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-05/CBDT__e-Filing_ITR%202_Validation%20Rules_AY%202026-27_V1.0.pdf |

Vendored copies: `schemas/itr/ay-2026-27/`.

Draft-04 JSON Schema. Envelope:

```text
{ "ITR": { "ITR1" | "ITR2": { ... } } }
```

---

## Envelope facts (from the schema files)

### ITR-1 — required nodes under `ITR.ITR1`

`CreationInfo`, `Form_ITR1`, `PersonalInfo`, `FilingStatus`, `ITR1_IncomeDeductions`, `ITR1_TaxComputation`, `TaxPaid`, `Refund`, `Verification`.

`Form_ITR1` required: `FormName` pattern `ITR-1`; `AssessmentYear` pattern `2026`; `SchemaVer` and `FormVer` pattern `Ver1.0`.

Filename is **V1.1**; the in-file version strings are still **Ver1.0**. A later compiler must emit the pattern the schema requires, not the filename suffix.

Money fields inspected (`GrossSalary`, `IncChrgSal`, `TotalTDSSal`) are JSON **integers** (rupees, `minimum` 0). Domain money remains paise (`ADR-0001`). Conversion/rounding is an open question for `006`, not decided here.

`PersonalInfo.PAN` pattern: `[A-Z]{5}[0-9]{4}[A-Z]`. `AadhaarCardNo` exists on the schema and is **not** in `PersonalInfo.required`. Lane A: do not add Aadhaar to the domain model.

### ITR-2 — required nodes under `ITR.ITR2`

`CreationInfo`, `Form_ITR2`, `PartA_GEN1`, `ScheduleCYLA`, `ScheduleBFLA`, `PartB-TI`, `PartB_TTI`, `Verification`.

Salary (when present) is `ScheduleS` / `Salaries` (`NameOfEmployer`, `NatureOfEmployment`, `AddressDetail`, `Salarys`). TDS on salary is `ScheduleTDS1`.

`CreationInfo` is required for both forms (`SWVersionNo`, `SWCreatedBy`, `JSONCreatedBy`, `JSONCreationDate`, `IntermediaryCity`, `Digest`). `Digest` algorithm is not specified in the schema file; do not invent it.

---

## Mapping from current `001` facts (sketch only)

Not a compiler. Later `006` must make this explicit and tested.

| `001` kind | ITR-1 (schema names) | ITR-2 (schema names) |
|---|---|---|
| `SALARY_GROSS` | `ITR1_IncomeDeductions.GrossSalary` | `ScheduleS.TotalGrossSalary` / `Salaries` |
| `TDS` | `TDSonSalaries.TDSonSalary[].TotalTDSSal` and `TaxPaid.TaxesPaid.TDS` | `ScheduleTDS1` |
| `EMPLOYER` | `TDSonSalary.EmployerOrDeductorOrCollectDetl` | `Salaries.NameOfEmployer`, `TANofEmployer` |
| Case `assessmentYear` `2026-27` | `Form_ITR1.AssessmentYear` = `2026` | `Form_ITR2.AssessmentYear` = `2026` |
| Extracted `ASSESSMENT_YEAR` fact | Must not silently overwrite case AY (`001`) | same |

`ITR1_TaxComputation` and ITR-2 `PartB_TTI` are **tax-engine outputs**, not extraction outputs. AI must not fill them.

---

## Synthetic V1 use cases

All identities fake. PAN-shaped tokens only (`AAAAA0000A` class). No real Form 16, AIS, or portal dumps.

| ID | Form | Scenario | Why it exists |
|---|---|---|---|
| UC-1 | ITR-1 | One employer, salary + TDS, resident, total income within ITR-1 limits | Minimum salaried path |
| UC-2 | ITR-1 | Two employers / two `SALARY_GROSS` + two TDS rows | `001` forbids merging; schema has `TDSonSalary` array |
| UC-3 | ITR-1 | Salary + other-source interest | Needs later fact kinds; ITR-1 `IncomeOthSrc` |
| UC-4 | ITR-1 | Zero salary, TDS present | `001` edge; schema allows 0 integers |
| UC-5 | ITR-2 | Salary + capital gains (beyond ITR-1) | Form selection later; `ScheduleS` + CG schedules |
| UC-6 | neither | Form 16 vs AIS salary conflict | Stays `NEEDS_REVIEW`; compiler must not average |

Out of V1 use-case set: ITR-3/4, business income, foreign assets (`ScheduleFA` depth), real portal pre-fill JSON.

Do **not** check in a “valid” ITR JSON until `006` exists: required tax-computation and `Digest` cannot be invented.

---

## Security & Privacy

Lane A: no real PAN, Aadhaar, accounts, or document text in this folder. Optional schema field `AadhaarCardNo` is not a domain field.

Lane B: deferred (`specs/000-security-privacy.md`).

---

## What this does not authorize

- `specs/006-itr-compiler.md`
- Tax calculation, eligibility engine, filing API
- Skipping `001-02` onward
- Scraping e-filing after login

---

## Open questions (for a future `006` spec)

1. Integer-rupee conversion from `amountMinor` exists in `packages/tax-domain` (`splitAmountMinorToRupees`, `itrIntegerRupees`). Rounding leftover paise is still owned by `006`.
2. How `CreationInfo.Digest` is computed.
3. Whether `SchemaVer`/`FormVer` stay `Ver1.0` when the published file is V1.1/V1.2.
4. V1 product: ITR-1 only vs ITR-1 + ITR-2 (product plan includes both).

---

## Next implementation (unchanged)

`001-02` fact-kind / income-head closed sets.
