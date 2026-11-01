import {
  INDIA_COUNTRY_CODE,
  type RefundBankAccount,
  type TaxpayerIdentity,
} from "@tax-platform/itr-compiler";
import {
  addFact,
  amountMinorFromWholeRupees,
  createTaxCase,
  createTaxFact,
  type TaxCase,
  type TaxFact,
  type TaxRegime,
} from "@tax-platform/tax-domain";

export const AY = "2026-27";
export const PY = "2025-26";
export const RULE_VERSION = "itd-help-salaried-v1";
export const POLICY_PROFILE = "IN-DPDP";
export const POLICY_PACK_VERSION = "v1";
export const DOB = "1990-06-15";
export const DOB_SENIOR = "1960-01-01";
export const SYNTHETIC_PAN = "AAAAA9999A";

export function paise(rupees: number): number {
  return amountMinorFromWholeRupees(rupees);
}

export function openCase(caseId: string, regime: TaxRegime = "NEW_115BAC"): TaxCase {
  return createTaxCase({
    caseId,
    assessmentYear: AY,
    previousYear: PY,
    taxRegime: regime,
  });
}

export function acceptedMoney(
  taxCase: TaxCase,
  factId: string,
  kind: "SALARY_GROSS" | "TDS" | "BANK_INTEREST",
  rupees: number,
): TaxFact {
  const category = kind === "TDS" ? "TAX_CREDIT" : "INCOME";
  const incomeHead = kind === "SALARY_GROSS" ? "SALARIES" : kind === "BANK_INTEREST" ? "OTHER_SOURCES" : undefined;
  const input: Parameters<typeof createTaxFact>[0] = {
    taxCase,
    factId,
    assessmentYear: AY,
    kind,
    category,
    state: "ACCEPTED",
    value: { type: "MONEY", currency: "INR", amountMinor: paise(rupees) },
    evidenceIds: [`ev-${factId}`],
  };
  if (incomeHead !== undefined) {
    input.incomeHead = incomeHead;
  }
  return createTaxFact(input);
}

export function leftoverSalary(taxCase: TaxCase, factId: string, amountMinor: number): TaxFact {
  return createTaxFact({
    taxCase,
    factId,
    assessmentYear: AY,
    kind: "SALARY_GROSS",
    category: "INCOME",
    incomeHead: "SALARIES",
    state: "ACCEPTED",
    value: { type: "MONEY", currency: "INR", amountMinor },
    evidenceIds: [`ev-${factId}`],
  });
}

export function acceptedEmployer(taxCase: TaxCase, factId: string): TaxFact {
  return createTaxFact({
    taxCase,
    factId,
    assessmentYear: AY,
    kind: "EMPLOYER",
    category: "PARTY",
    state: "ACCEPTED",
    value: { type: "EMPLOYER", legalName: "Synthetic Employer" },
    evidenceIds: [`ev-${factId}`],
  });
}

export function withFacts(taxCase: TaxCase, facts: readonly TaxFact[]): TaxCase {
  return facts.reduce((current, fact) => addFact(current, fact), taxCase);
}

export function identityFor(caseId: string): TaxpayerIdentity {
  return {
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
}

export function refundBank(): RefundBankAccount {
  return {
    rows: [
      {
        ifscCode: "AAAA0000001",
        bankName: "Synthetic Bank",
        bankAccountNo: "1000000001",
        accountType: "SB",
        useForRefund: true,
      },
    ],
  };
}
