import { expect } from "vitest";
import {
  compileItr1,
  INDIA_COUNTRY_CODE,
  type CompileItr1Input,
  type Itr1Envelope,
} from "@tax-platform/itr-compiler";
import { createConflict, type Conflict } from "@tax-platform/reconciliation";
import {
  addFact,
  amountMinorFromWholeRupees,
  createTaxCase,
  createTaxFact,
  type TaxCase,
  type TaxFact,
} from "@tax-platform/tax-domain";
import { calculateTax, type TaxCalculation } from "@tax-platform/tax-engine";

export const AY = "2026-27";
export const PY = "2025-26";
export const RULE_VERSION = "itd-help-salaried-v1";
export const POLICY_PROFILE = "IN-DPDP";
export const POLICY_PACK_VERSION = "v1";
export const DOB = "1990-06-15";
export const SYNTHETIC_PAN = "AAAAA9999A";
export const APPROVED_AT = "2026-04-16T10:00:00.000Z";
export const DOWNLOADED_AT = "2026-04-16T11:00:00.000Z";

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

export function salaryCase(rupees: number, caseId = "case-007-1"): TaxCase {
  const base = createTaxCase({
    caseId,
    assessmentYear: AY,
    previousYear: PY,
    taxRegime: "NEW_115BAC",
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

export function compileUc1(taxCase: TaxCase, calculation: TaxCalculation): Itr1Envelope {
  const input: CompileItr1Input = {
    taxCase,
    conflicts: [],
    calculation,
    residentialStatus: "RESIDENT",
    identity: {
      caseId: taxCase.caseId,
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
    },
    refundBank: {
      rows: [
        {
          ifscCode: "AAAA0000001",
          bankName: "Synthetic Bank",
          bankAccountNo: "1000000001",
          accountType: "SB",
          useForRefund: true,
        },
      ],
    },
    verification: { fatherName: "Father Name", place: "Delhi" },
    jsonCreationDate: "2026-04-15",
  };
  return compileItr1(input);
}

export function openMaterialConflict(taxCase: TaxCase): Conflict {
  return createConflict({
    taxCase,
    kind: "SALARY_GROSS",
    factIds: ["sal-1", "sal-2"],
    state: "OPEN",
  });
}

export function tamperAssessmentYear(payload: Itr1Envelope): Itr1Envelope {
  return {
    ITR: {
      ITR1: {
        ...payload.ITR.ITR1,
        Form_ITR1: {
          ...payload.ITR.ITR1.Form_ITR1,
          AssessmentYear: "2025" as "2026",
        },
      },
    },
  };
}
