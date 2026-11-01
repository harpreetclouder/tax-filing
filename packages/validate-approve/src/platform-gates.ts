import { assertNoOpenMaterialConflicts, type Conflict } from "@tax-platform/reconciliation";
import type { TaxCase, TaxFact } from "@tax-platform/tax-domain";
import type { TaxCalculation } from "@tax-platform/tax-engine";

export type PlatformCheckId =
  | "OPEN_MATERIAL_CONFLICT"
  | "CALCULATION_PRESENT"
  | "POLICY_PINS"
  | "EVIDENCE"
  | "REVIEW_POLICY"
  | "GATEWAY"
  | "REFUND_BANK";

export type PlatformCheckResult = {
  checkId: PlatformCheckId;
  passed: boolean;
};

export type PlatformGateInput = {
  taxCase: TaxCase;
  calculation?: TaxCalculation;
  conflicts: readonly Conflict[];
  acceptedFromExtractionOnly?: boolean;
  gatewayEgressAttempted?: boolean;
  refundBankRows?: number;
};

const MATERIAL_KINDS = new Set(["SALARY_GROSS", "TDS"]);

function pinPresent(value: string | undefined): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

function materialFactsHaveEvidence(facts: readonly TaxFact[]): boolean {
  return facts
    .filter((fact) => MATERIAL_KINDS.has(fact.kind) && fact.state === "ACCEPTED")
    .every((fact) => fact.evidenceIds.length > 0);
}

function calculationPinsPresent(calculation: TaxCalculation | undefined): boolean {
  if (calculation === undefined) {
    return false;
  }
  return (
    pinPresent(calculation.assessmentYear) &&
    pinPresent(calculation.ruleVersion) &&
    pinPresent(calculation.policyProfile) &&
    pinPresent(calculation.policyPackVersion)
  );
}

export function runPlatformGates(input: PlatformGateInput): PlatformCheckResult[] {
  let conflictPassed = true;
  try {
    assertNoOpenMaterialConflicts(input.conflicts);
  } catch {
    conflictPassed = false;
  }

  const results: PlatformCheckResult[] = [
    { checkId: "OPEN_MATERIAL_CONFLICT", passed: conflictPassed },
    { checkId: "CALCULATION_PRESENT", passed: input.calculation !== undefined },
    { checkId: "POLICY_PINS", passed: calculationPinsPresent(input.calculation) },
    { checkId: "EVIDENCE", passed: materialFactsHaveEvidence(input.taxCase.facts) },
    { checkId: "REVIEW_POLICY", passed: input.acceptedFromExtractionOnly !== true },
    { checkId: "GATEWAY", passed: input.gatewayEgressAttempted !== true },
  ];

  if (input.refundBankRows !== undefined) {
    results.push({ checkId: "REFUND_BANK", passed: input.refundBankRows > 0 });
  }

  return results;
}
