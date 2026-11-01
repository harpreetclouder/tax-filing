import {
  addFact,
  amountMinorFromWholeRupees,
  createTaxCase,
  createTaxFact,
  type TaxCase,
  type TaxFact,
  type TaxRegime,
} from "@tax-platform/tax-domain";
import type { CalculateTaxInput } from "./calculate.js";

export const AY = "2026-27";
export const PY = "2025-26";
export const RULE_VERSION = "itd-help-salaried-v1";
export const POLICY_PROFILE = "IN-DPDP";
export const POLICY_PACK_VERSION = "v1";
export const DOB_BELOW_60 = "1990-06-15";
export const DOB_SENIOR = "1960-01-01";
export const DOB_SUPER_SENIOR = "1940-01-01";

export function paise(rupees: number): number {
  return amountMinorFromWholeRupees(rupees);
}

export function openCase(regime: TaxRegime = "NEW_115BAC"): TaxCase {
  return createTaxCase({
    caseId: "case-calc-1",
    assessmentYear: AY,
    previousYear: PY,
    taxRegime: regime,
  });
}

export function acceptedSalary(taxCase: TaxCase, factId: string, rupees: number): TaxFact {
  return createTaxFact({
    taxCase,
    factId,
    assessmentYear: AY,
    kind: "SALARY_GROSS",
    category: "INCOME",
    incomeHead: "SALARIES",
    state: "ACCEPTED",
    value: { type: "MONEY", currency: "INR", amountMinor: paise(rupees) },
    evidenceIds: [`ev-${factId}`],
  });
}

export function acceptedTds(taxCase: TaxCase, factId: string, rupees: number): TaxFact {
  return createTaxFact({
    taxCase,
    factId,
    assessmentYear: AY,
    kind: "TDS",
    category: "TAX_CREDIT",
    state: "ACCEPTED",
    value: { type: "MONEY", currency: "INR", amountMinor: paise(rupees) },
    evidenceIds: [`ev-${factId}`],
  });
}

export function withFacts(taxCase: TaxCase, facts: readonly TaxFact[]): TaxCase {
  return facts.reduce((current, fact) => addFact(current, fact), taxCase);
}

export function calculateInput(
  taxCase: TaxCase,
  overrides: Partial<CalculateTaxInput> = {},
): CalculateTaxInput {
  return {
    taxCase,
    assessmentYear: AY,
    ruleVersion: RULE_VERSION,
    policyProfile: POLICY_PROFILE,
    policyPackVersion: POLICY_PACK_VERSION,
    dateOfBirth: DOB_BELOW_60,
    conflicts: [],
    ...overrides,
  };
}
