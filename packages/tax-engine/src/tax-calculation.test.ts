import { describe, expect, it } from "vitest";
import { DomainError } from "./errors.js";
import { createTaxCalculation, type TaxCalculation } from "./tax-calculation.js";
import { paise } from "./test-helpers.js";

function inr(amountMinor: number) {
  return { currency: "INR" as const, amountMinor };
}

function validInput(): TaxCalculation {
  const zero = inr(0);
  return {
    caseId: "case-calc-1",
    assessmentYear: "2026-27",
    previousYear: "2025-26",
    ruleVersion: "itd-help-salaried-v1",
    policyProfile: "IN-DPDP",
    policyPackVersion: "v1",
    taxRegime: "NEW_115BAC",
    ageBand: "BELOW_60",
    totalIncome: inr(paise(400000)),
    taxOnTotalIncome: zero,
    rebate87A: zero,
    taxAfterRebate: zero,
    surcharge: zero,
    cess: zero,
    totalTax: zero,
    tdsCredit: zero,
    taxPayable: zero,
    refundOrPayable: { direction: "NIL", amount: zero },
    breakdown: [{ heading: "total-income", amount: inr(paise(400000)) }],
  };
}

describe("createTaxCalculation", () => {
  it("requires assessmentYear, ruleVersion, policyProfile, and policyPackVersion", () => {
    expect(() => createTaxCalculation({ ...validInput(), assessmentYear: "" })).toThrow(
      DomainError,
    );
    expect(() => createTaxCalculation({ ...validInput(), ruleVersion: "" })).toThrow(DomainError);
    expect(() => createTaxCalculation({ ...validInput(), policyProfile: "" })).toThrow(
      DomainError,
    );
    expect(() => createTaxCalculation({ ...validInput(), policyPackVersion: "  " })).toThrow(
      DomainError,
    );
  });

  it("rejects non-integer paise", () => {
    expect(() =>
      createTaxCalculation({ ...validInput(), taxPayable: inr(1.5) }),
    ).toThrow();
  });

  it("returns pins on the created record", () => {
    const calculation = createTaxCalculation(validInput());
    expect(calculation.assessmentYear).toBe("2026-27");
    expect(calculation.ruleVersion).toBe("itd-help-salaried-v1");
    expect(calculation.policyProfile).toBe("IN-DPDP");
    expect(calculation.policyPackVersion).toBe("v1");
  });
});
