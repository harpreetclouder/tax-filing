import type { TaxCalculation } from "./tax-calculation.js";

export type CalculationOutcome = "success" | "refused";

export type SafeCalculationLogFields = {
  caseId: string;
  assessmentYear: string;
  ruleVersion: string;
  policyProfile: string;
  policyPackVersion: string;
  outcome: CalculationOutcome;
  refusalCode?: string;
};

export function safeCalculationLogFields(
  calculation: Pick<
    TaxCalculation,
    "caseId" | "assessmentYear" | "ruleVersion" | "policyProfile" | "policyPackVersion"
  >,
  outcome: CalculationOutcome = "success",
  refusalCode?: string,
): SafeCalculationLogFields {
  const fields: SafeCalculationLogFields = {
    caseId: calculation.caseId,
    assessmentYear: calculation.assessmentYear,
    ruleVersion: calculation.ruleVersion,
    policyProfile: calculation.policyProfile,
    policyPackVersion: calculation.policyPackVersion,
    outcome,
  };
  if (refusalCode !== undefined) {
    fields.refusalCode = refusalCode;
  }
  return fields;
}
