import { amountMinorFromWholeRupees, type TaxCase } from "@tax-platform/tax-domain";
import { assertNoOpenMaterialConflicts, type Conflict } from "@tax-platform/reconciliation";
import type { TaxCalculation } from "@tax-platform/tax-engine";
import { reject } from "./errors.js";

export const RESIDENTIAL_STATUSES = ["RESIDENT", "RNOR", "NR"] as const;
export type ResidentialStatus = (typeof RESIDENTIAL_STATUSES)[number];

export const ITR1_ASSESSMENT_YEAR = "2026-27";

const ITR1_FACT_KINDS: ReadonlySet<string> = new Set([
  "SALARY_GROSS",
  "TDS",
  "EMPLOYER",
  "ASSESSMENT_YEAR",
  "BANK_INTEREST",
]);

const ITR1_TOTAL_INCOME_LIMIT_RUPEES = 5_000_000;

export type ItrFormDecision =
  | { form: "ITR-1"; reason: string }
  | { form: "INELIGIBLE"; reason: string };

export type DetermineItrFormInput = {
  taxCase: TaxCase;
  calculation?: TaxCalculation;
  conflicts: readonly Conflict[];
  residentialStatus?: ResidentialStatus;
};

export function determineITRForm(input: DetermineItrFormInput): ItrFormDecision {
  if (input.calculation === undefined) {
    reject("NO_CALCULATION", "ITR form selection requires a TaxCalculation");
  }
  if (!Array.isArray(input.conflicts)) {
    reject("CONFLICTS_REQUIRED", "conflicts array is required");
  }

  assertNoOpenMaterialConflicts(input.conflicts);

  const calculation = input.calculation;
  if (calculation.caseId !== input.taxCase.caseId) {
    reject("CASE_ID_MISMATCH", "TaxCalculation caseId must match the case");
  }

  if (input.taxCase.assessmentYear !== ITR1_ASSESSMENT_YEAR) {
    return { form: "INELIGIBLE", reason: "assessment year is not 2026-27" };
  }
  if (calculation.assessmentYear !== input.taxCase.assessmentYear) {
    return { form: "INELIGIBLE", reason: "calculation assessment year does not match the case" };
  }
  if (input.residentialStatus !== "RESIDENT") {
    return { form: "INELIGIBLE", reason: "residential status is not RESIDENT" };
  }

  const limitPaise = amountMinorFromWholeRupees(ITR1_TOTAL_INCOME_LIMIT_RUPEES);
  if (calculation.totalIncome.amountMinor > limitPaise) {
    return { form: "INELIGIBLE", reason: "total income is above the ITR-1 limit" };
  }

  for (const fact of input.taxCase.facts) {
    if (!ITR1_FACT_KINDS.has(fact.kind)) {
      return { form: "INELIGIBLE", reason: "fact kind is outside the ITR-1 salary slice" };
    }
  }

  return {
    form: "ITR-1",
    reason: "resident individual, total income within the ITR-1 limit, salary-slice facts, AY 2026-27",
  };
}
