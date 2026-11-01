import { describe, expect, it } from "vitest";
import { calculateTax } from "./calculate.js";
import { safeCalculationLogFields } from "./logging.js";
import { acceptedSalary, calculateInput, openCase, withFacts } from "./test-helpers.js";

describe("safeCalculationLogFields", () => {
  it("logs pins and omits amounts, PAN, Aadhaar, TAN, DOB", () => {
    const base = openCase();
    const taxCase = withFacts(base, [acceptedSalary(base, "sal-1", 1_200_000)]);
    const calculation = calculateTax(calculateInput(taxCase));
    const payload = JSON.stringify(safeCalculationLogFields(calculation));

    expect(payload).toContain(taxCase.caseId);
    expect(payload).toContain("2026-27");
    expect(payload).toContain("itd-help-salaried-v1");
    expect(payload).toContain("IN-DPDP");
    expect(payload).toContain('"policyPackVersion":"v1"');
    expect(payload).toContain("success");
    expect(payload).not.toMatch(/amountMinor/i);
    expect(payload).not.toMatch(/PAN|Aadhaar|TAN|dateOfBirth|1990-06-15/i);
    expect(payload).not.toContain("120000000");
    expect(payload).not.toContain("6000000");
    expect(payload).not.toContain("1200000");
  });
});
