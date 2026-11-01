import { expect } from "vitest";
import { createConflict, type Conflict } from "@tax-platform/reconciliation";
import {
  addFact,
  amountMinorFromWholeRupees,
  createTaxCase,
  createTaxFact,
  type TaxCase,
  type TaxFact,
  type TaxRegime,
} from "@tax-platform/tax-domain";
import { calculateTax, createTaxCalculation, type TaxCalculation } from "@tax-platform/tax-engine";
import type { CompileItr1Input } from "./compile.js";
import {
  INDIA_COUNTRY_CODE,
  type ItrVerification,
  type RefundBankAccount,
  type TaxpayerIdentity,
} from "./inputs.js";

export const AY = "2026-27";
export const PY = "2025-26";
export const RULE_VERSION = "itd-help-salaried-v1";
export const POLICY_PROFILE = "IN-DPDP";
export const POLICY_PACK_VERSION = "v1";
export const DOB = "1990-06-15";
export const JSON_CREATION_DATE = "2026-04-15";
export const SYNTHETIC_PAN = "AAAAA9999A";
export const SYNTHETIC_IFSC = "AAAA0000001";
export const SYNTHETIC_ACCOUNT = "1000000001";
export const SYNTHETIC_TAN = "MUMA12345B";

export function expectCode(fn: () => unknown, code: string): void {
  try {
    fn();
    throw new Error(`expected ${code}`);
  } catch (error) {
    if (error instanceof Error && error.message === `expected ${code}`) {
      throw error;
    }
    expect(error).toMatchObject({ code });
  }
}

export function salaryCase(rupees: number, regime: TaxRegime = "NEW_115BAC", caseId = "case-itr-1"): TaxCase {
  const base = createTaxCase({
    caseId,
    assessmentYear: AY,
    previousYear: PY,
    taxRegime: regime,
  });
  return addFact(base, acceptedSalary(base, "sal-1", rupees));
}

export function acceptedSalary(taxCase: TaxCase, factId: string, rupees: number): TaxFact {
  return createTaxFact({
    taxCase,
    factId,
    assessmentYear: taxCase.assessmentYear,
    kind: "SALARY_GROSS",
    category: "INCOME",
    incomeHead: "SALARIES",
    state: "ACCEPTED",
    value: { type: "MONEY", currency: "INR", amountMinor: amountMinorFromWholeRupees(rupees) },
    evidenceIds: [`ev-${factId}`],
  });
}

export function acceptedTds(taxCase: TaxCase, factId: string, rupees: number): TaxFact {
  return createTaxFact({
    taxCase,
    factId,
    assessmentYear: taxCase.assessmentYear,
    kind: "TDS",
    category: "TAX_CREDIT",
    state: "ACCEPTED",
    value: { type: "MONEY", currency: "INR", amountMinor: amountMinorFromWholeRupees(rupees) },
    evidenceIds: [`ev-${factId}`],
  });
}

export function acceptedEmployer(taxCase: TaxCase, factId: string, tan?: string): TaxFact {
  const value =
    tan === undefined
      ? { type: "EMPLOYER" as const, legalName: "Synthetic Employer" }
      : { type: "EMPLOYER" as const, legalName: "Synthetic Employer", tan };
  return createTaxFact({
    taxCase,
    factId,
    assessmentYear: taxCase.assessmentYear,
    kind: "EMPLOYER",
    category: "PARTY",
    state: "ACCEPTED",
    value,
    evidenceIds: [`ev-${factId}`],
  });
}

export function withFacts(taxCase: TaxCase, facts: readonly TaxFact[]): TaxCase {
  return facts.reduce((current, fact) => addFact(current, fact), taxCase);
}

export function engineCalculation(taxCase: TaxCase, conflicts: readonly Conflict[] = []): TaxCalculation {
  return calculateTax({
    taxCase,
    assessmentYear: taxCase.assessmentYear,
    ruleVersion: RULE_VERSION,
    policyProfile: POLICY_PROFILE,
    policyPackVersion: POLICY_PACK_VERSION,
    dateOfBirth: DOB,
    conflicts,
  });
}

export function statedCalculation(taxCase: TaxCase, totalIncomeRupees: number): TaxCalculation {
  const money = (rupees: number) => ({
    currency: "INR" as const,
    amountMinor: amountMinorFromWholeRupees(rupees),
  });
  const zero = money(0);
  const regime = taxCase.taxRegime === "OLD" ? "OLD" : "NEW_115BAC";
  return createTaxCalculation({
    caseId: taxCase.caseId,
    assessmentYear: taxCase.assessmentYear,
    previousYear: taxCase.previousYear,
    ruleVersion: RULE_VERSION,
    policyProfile: POLICY_PROFILE,
    policyPackVersion: POLICY_PACK_VERSION,
    taxRegime: regime,
    ageBand: "BELOW_60",
    totalIncome: money(totalIncomeRupees),
    taxOnTotalIncome: zero,
    rebate87A: zero,
    taxAfterRebate: zero,
    surcharge: zero,
    cess: zero,
    totalTax: zero,
    tdsCredit: zero,
    taxPayable: zero,
    refundOrPayable: { direction: "NIL", amount: zero },
    breakdown: [{ heading: "total-income", amount: money(totalIncomeRupees) }],
  });
}

export function identityFor(caseId: string, overrides: Partial<TaxpayerIdentity> = {}): TaxpayerIdentity {
  const identity: TaxpayerIdentity = {
    caseId,
    pan: SYNTHETIC_PAN,
    assesseeName: { surNameOrOrgName: "Synthetic" },
    dob: DOB,
    address: {
      ResidenceNo: "12",
      LocalityOrArea: "Area",
      CityOrTownOrDistrict: "Delhi",
      StateCode: "09",
      CountryCode: INDIA_COUNTRY_CODE,
      CountryCodeMobile: 91,
      MobileNo: 9876543210,
      EmailAddress: "user@example.com",
    },
    secondaryAdd: "N",
    employerCategory: "OTH",
    state: "ACCEPTED",
  };
  return { ...identity, ...overrides };
}

export function refundBank(): RefundBankAccount {
  return {
    rows: [
      {
        ifscCode: SYNTHETIC_IFSC,
        bankName: "Synthetic Bank",
        bankAccountNo: SYNTHETIC_ACCOUNT,
        accountType: "SB",
        useForRefund: true,
      },
    ],
  };
}

export function verification(): ItrVerification {
  return { fatherName: "Father Name", place: "Delhi" };
}

export function compileInput(
  taxCase: TaxCase,
  calculation: TaxCalculation | undefined,
  extras: Partial<CompileItr1Input> = {},
): CompileItr1Input {
  const input: CompileItr1Input = {
    taxCase,
    conflicts: [],
    residentialStatus: "RESIDENT",
    identity: identityFor(taxCase.caseId),
    refundBank: refundBank(),
    verification: verification(),
    jsonCreationDate: JSON_CREATION_DATE,
  };
  if (calculation !== undefined) {
    input.calculation = calculation;
  }
  return { ...input, ...extras };
}

export function openMaterialConflict(taxCase: TaxCase): Conflict {
  return createConflict({
    taxCase,
    kind: "SALARY_GROSS",
    factIds: ["sal-1", "sal-2"],
    state: "OPEN",
  });
}
