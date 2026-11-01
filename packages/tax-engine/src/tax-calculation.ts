import { assertInrAmountMinor, type InrMoney } from "@tax-platform/tax-domain";
import { reject } from "./errors.js";

export const AGE_BANDS = ["BELOW_60", "SENIOR_60_79", "SUPER_SENIOR_80"] as const;
export type AgeBand = (typeof AGE_BANDS)[number];

export const CALCULATION_REGIMES = ["NEW_115BAC", "OLD"] as const;
export type CalculationRegime = (typeof CALCULATION_REGIMES)[number];

export const REFUND_DIRECTIONS = ["PAYABLE", "REFUND", "NIL"] as const;
export type RefundDirection = (typeof REFUND_DIRECTIONS)[number];

export type BreakdownLine = {
  heading: string;
  amount: InrMoney;
};

export type RefundOrPayable = {
  direction: RefundDirection;
  amount: InrMoney;
};

export type TaxCalculation = {
  caseId: string;
  assessmentYear: string;
  previousYear: string;
  ruleVersion: string;
  policyProfile: string;
  policyPackVersion: string;
  taxRegime: CalculationRegime;
  ageBand: AgeBand;
  totalIncome: InrMoney;
  taxOnTotalIncome: InrMoney;
  rebate87A: InrMoney;
  taxAfterRebate: InrMoney;
  surcharge: InrMoney;
  cess: InrMoney;
  totalTax: InrMoney;
  tdsCredit: InrMoney;
  taxPayable: InrMoney;
  refundOrPayable: RefundOrPayable;
  breakdown: readonly BreakdownLine[];
};

export type CreateTaxCalculationInput = TaxCalculation;

const AGE_SET = new Set<string>(AGE_BANDS);
const REGIME_SET = new Set<string>(CALCULATION_REGIMES);
const DIRECTION_SET = new Set<string>(REFUND_DIRECTIONS);

function requirePin(value: string, code: string, message: string): void {
  if (typeof value !== "string" || value.trim().length === 0) {
    reject(code, message);
  }
}

function requireMoney(value: InrMoney, label: string): void {
  if (value === undefined || value.currency !== "INR") {
    reject("CURRENCY", `${label} must be INR`);
  }
  assertInrAmountMinor(value.amountMinor);
}

export function createTaxCalculation(input: CreateTaxCalculationInput): TaxCalculation {
  requirePin(input.caseId, "CASE_ID", "TaxCalculation requires caseId");
  requirePin(input.assessmentYear, "AY_REQUIRED", "TaxCalculation requires assessmentYear");
  requirePin(input.previousYear, "PY_REQUIRED", "TaxCalculation requires previousYear");
  requirePin(input.ruleVersion, "RULE_VERSION_REQUIRED", "TaxCalculation requires ruleVersion");
  requirePin(input.policyProfile, "POLICY_PIN_REQUIRED", "TaxCalculation requires policyProfile");
  requirePin(
    input.policyPackVersion,
    "POLICY_PIN_REQUIRED",
    "TaxCalculation requires policyPackVersion",
  );

  if (!REGIME_SET.has(input.taxRegime)) {
    reject("TAX_REGIME", "taxRegime must be NEW_115BAC or OLD");
  }
  if (!AGE_SET.has(input.ageBand)) {
    reject("AGE_BAND", "ageBand is not in the closed set");
  }
  if (!DIRECTION_SET.has(input.refundOrPayable.direction)) {
    reject("REFUND_DIRECTION", "refundOrPayable.direction is invalid");
  }

  requireMoney(input.totalIncome, "totalIncome");
  requireMoney(input.taxOnTotalIncome, "taxOnTotalIncome");
  requireMoney(input.rebate87A, "rebate87A");
  requireMoney(input.taxAfterRebate, "taxAfterRebate");
  requireMoney(input.surcharge, "surcharge");
  requireMoney(input.cess, "cess");
  requireMoney(input.totalTax, "totalTax");
  requireMoney(input.tdsCredit, "tdsCredit");
  requireMoney(input.taxPayable, "taxPayable");
  requireMoney(input.refundOrPayable.amount, "refundOrPayable.amount");

  if (!Array.isArray(input.breakdown) || input.breakdown.length === 0) {
    reject("BREAKDOWN", "TaxCalculation requires code-defined breakdown lines");
  }
  for (const line of input.breakdown) {
    if (typeof line.heading !== "string" || line.heading.trim().length === 0) {
      reject("BREAKDOWN", "breakdown heading is required");
    }
    requireMoney(line.amount, line.heading);
  }

  return {
    caseId: input.caseId,
    assessmentYear: input.assessmentYear,
    previousYear: input.previousYear,
    ruleVersion: input.ruleVersion,
    policyProfile: input.policyProfile,
    policyPackVersion: input.policyPackVersion,
    taxRegime: input.taxRegime,
    ageBand: input.ageBand,
    totalIncome: input.totalIncome,
    taxOnTotalIncome: input.taxOnTotalIncome,
    rebate87A: input.rebate87A,
    taxAfterRebate: input.taxAfterRebate,
    surcharge: input.surcharge,
    cess: input.cess,
    totalTax: input.totalTax,
    tdsCredit: input.tdsCredit,
    taxPayable: input.taxPayable,
    refundOrPayable: {
      direction: input.refundOrPayable.direction,
      amount: input.refundOrPayable.amount,
    },
    breakdown: input.breakdown.map((line) => ({
      heading: line.heading,
      amount: line.amount,
    })),
  };
}
