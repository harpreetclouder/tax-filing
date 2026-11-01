import { describe, expect, it } from "vitest";
import { calculateTax } from "./calculate.js";
import {
  acceptedSalary,
  calculateInput,
  openCase,
  paise,
  POLICY_PACK_VERSION,
  POLICY_PROFILE,
  RULE_VERSION,
  withFacts,
} from "./test-helpers.js";

const GOLDEN = {
  assessmentYear: "2026-27",
  ruleVersion: RULE_VERSION,
  policyProfile: POLICY_PROFILE,
  policyPackVersion: POLICY_PACK_VERSION,
  taxRegime: "NEW_115BAC",
  ageBand: "BELOW_60",
  totalIncome: paise(1_200_000),
  taxOnTotalIncome: paise(60_000),
  rebate87A: paise(60_000),
  taxAfterRebate: 0,
  surcharge: 0,
  cess: 0,
  totalTax: 0,
  tdsCredit: 0,
  taxPayable: 0,
  refundDirection: "NIL",
} as const;

describe("golden TaxCalculation", () => {
  it("pins ruleVersion and policyPackVersion with identical paise on repeat", () => {
    const base = openCase();
    const firstCase = withFacts(base, [acceptedSalary(base, "sal-1", 1_200_000)]);
    const first = calculateTax(calculateInput(firstCase));
    const second = calculateTax(calculateInput(firstCase));

    expect(first.ruleVersion).toBe(GOLDEN.ruleVersion);
    expect(first.policyProfile).toBe(GOLDEN.policyProfile);
    expect(first.policyPackVersion).toBe(GOLDEN.policyPackVersion);
    expect(first.assessmentYear).toBe(GOLDEN.assessmentYear);
    expect(first.taxRegime).toBe(GOLDEN.taxRegime);
    expect(first.ageBand).toBe(GOLDEN.ageBand);
    expect(first.totalIncome.amountMinor).toBe(GOLDEN.totalIncome);
    expect(first.taxOnTotalIncome.amountMinor).toBe(GOLDEN.taxOnTotalIncome);
    expect(first.rebate87A.amountMinor).toBe(GOLDEN.rebate87A);
    expect(first.taxAfterRebate.amountMinor).toBe(GOLDEN.taxAfterRebate);
    expect(first.surcharge.amountMinor).toBe(GOLDEN.surcharge);
    expect(first.cess.amountMinor).toBe(GOLDEN.cess);
    expect(first.totalTax.amountMinor).toBe(GOLDEN.totalTax);
    expect(first.tdsCredit.amountMinor).toBe(GOLDEN.tdsCredit);
    expect(first.taxPayable.amountMinor).toBe(GOLDEN.taxPayable);
    expect(first.refundOrPayable.direction).toBe(GOLDEN.refundDirection);

    expect(second).toEqual(first);
  });
});
