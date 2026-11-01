# Implementation Plan: ITR-1 field map

## Task

`tasks/active/006-02-itr1-field-map.md`

## Parent Spec

`specs/006-itr-compiler.md`

## ADR

none

## Goal

`compileItr1` → envelope or structured failure.

## Current State

Eligibility.

## Files To Inspect

- `schemas/itr/ay-2026-27/ITR-1_2026_Main_V1.1.json` required nodes
- `packages/tax-domain/src/money.ts` (`itrIntegerRupees`)
- specs `010`, `012` for input shapes

## Files Expected To Change

- `packages/itr-compiler/src/compile.ts`
- identity/refund/verification input types in this package (full `010`/`012` packages later)

## Implementation Steps

Compile input requires:

- `taxCase`, `conflicts`, `calculation` (pins + amounts)
- `residentialStatus: "RESIDENT"`
- `identity`: ACCEPTED; PAN `[A-Z]{5}[0-9]{4}[A-Z]`; DOB YYYY-MM-DD ≤ 2026-03-31; name.surNameOrOrgName; address keys from schema; SecondaryAdd; EmployerCategory enum. No Aadhaar property.
- `refundBank`: ≥1 row; exactly one `useForRefund: true`; IFSC `[A-Z]{4}[0][A-Z0-9]{6}`; account schema pattern; AccountType enum.
- `verification`: `{ fatherName, place }` (schema Verification.Declaration.FatherName + Place).
- `jsonCreationDate` YYYY-MM-DD (deterministic; do not use clock).
- config: `SWCreatedBy` / `JSONCreatedBy` = `SW00000000`, `SWVersionNo` = `1.0`, `IntermediaryCity` = `Delhi`.

Refuse: ineligible, leftover paise, incomplete identity/refund/verification, no calculation, OPEN MATERIAL.

Map (schema names only):

- `Form_ITR1`: FormName `ITR-1`, Description `ITR-1 SAHAJ`, AssessmentYear `2026`, SchemaVer/FormVer `Ver1.0`
- `CreationInfo.Digest` = `"-"`
- `PersonalInfo`: no `AadhaarCardNo`; CountryCode India `91`
- `FilingStatus`: ReturnFileSec `11`, OptOutNewTaxRegime `Y` if OLD else `N`, AsseseeRepFlg `N`, ItrFilingDueDate `2026-07-31`
- Income: GrossSalary/NetSalary/IncomeFromSal = salary rupees; DeductionUs16 `0`; IncomeOthSrc `0`; GTI/TotalIncome = salary; both ChapVIA objects all required sections `0`
- TaxComputation 1:1: TotalTaxPayable←taxOnTotalIncome, Rebate87A, TaxPayableOnRebate←taxAfterRebate, EducationCess←cess, GrossTaxLiability←totalTax, Section89 `0`, NetTaxLiability←totalTax, TotalIntrstPay `0`, IntrstPay 234A/B/C/F `0`, TotTaxPlusIntrstPay←totalTax
- TaxPaid: TDS←tdsCredit, others 0, BalTaxPayable←taxPayable
- RefundDue←refund amount or 0; BankAccountDtls.AddtnlBankDetails
- Verification Capacity `S`; AssesseeVerName from surname; AssesseeVerPAN from identity
- Optional `TDSonSalaries` only if ACCEPTED TDS + EMPLOYER with TAN matching schema TAN pattern (e.g. `MUMA12345B`). Omit node if TAN missing.

## Data / API / AI / Tax

Logical payload only. No HTTP. No LLM. Mapping only.

## Security

Synthetic PAN `AAAAA9999A`. Never log PAN/JSON. Lane B: deferred (`000`).

## Risks

Inventing Digest; writing Aadhaar.

## Test Plan

UC-1 envelope; missing identity/refund; no Aadhaar key.

## Verification Against Spec

Envelope, AY 2026, no Aadhaar, no submit.

## Rollback

Remove compile.ts.

## Definition of Done

Mapper tests pass.
