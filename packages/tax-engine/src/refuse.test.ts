import { describe, expect, it } from "vitest";
import { createConflict } from "@tax-platform/reconciliation";
import { createExtractedFact } from "@tax-platform/tax-domain";
import { calculateTax } from "./calculate.js";
import {
  acceptedSalary,
  AY,
  calculateInput,
  openCase,
  paise,
  withFacts,
} from "./test-helpers.js";

function expectCode(fn: () => unknown, code: string): void {
  try {
    fn();
    throw new Error(`expected ${code}`);
  } catch (error) {
    expect(error).toMatchObject({ code });
  }
}

describe("calculateTax refusal", () => {
  it("refuses OPEN MATERIAL conflicts", () => {
    const base = openCase();
    const salary = acceptedSalary(base, "sal-1", 400_000);
    const taxCase = withFacts(base, [salary]);
    const conflict = createConflict({
      taxCase,
      kind: "SALARY_GROSS",
      factIds: ["sal-1", "sal-2"],
      state: "OPEN",
    });
    expectCode(
      () => calculateTax(calculateInput(taxCase, { conflicts: [conflict] })),
      "OPEN_MATERIAL_CONFLICT",
    );
  });

  it("refuses UNKNOWN regime", () => {
    const base = openCase("UNKNOWN");
    const taxCase = withFacts(base, [acceptedSalary(base, "sal-1", 400_000)]);
    expectCode(() => calculateTax(calculateInput(taxCase)), "TAX_REGIME");
  });

  it("refuses missing or invalid DOB", () => {
    const base = openCase();
    const taxCase = withFacts(base, [acceptedSalary(base, "sal-1", 400_000)]);
    expectCode(() => calculateTax(calculateInput(taxCase, { dateOfBirth: "" })), "DOB_REQUIRED");
    expectCode(
      () => calculateTax(calculateInput(taxCase, { dateOfBirth: "31-03-1990" })),
      "DOB_REQUIRED",
    );
  });

  it("refuses missing compliance pins", () => {
    const base = openCase();
    const taxCase = withFacts(base, [acceptedSalary(base, "sal-1", 400_000)]);
    expectCode(
      () => calculateTax(calculateInput(taxCase, { policyProfile: "" })),
      "POLICY_PIN_REQUIRED",
    );
    expectCode(
      () => calculateTax(calculateInput(taxCase, { policyPackVersion: "" })),
      "POLICY_PIN_REQUIRED",
    );
  });

  it("refuses unknown ruleVersion and policy pack", () => {
    const base = openCase();
    const taxCase = withFacts(base, [acceptedSalary(base, "sal-1", 400_000)]);
    expectCode(
      () => calculateTax(calculateInput(taxCase, { ruleVersion: "invented-v9" })),
      "RULE_VERSION_UNKNOWN",
    );
    expectCode(
      () => calculateTax(calculateInput(taxCase, { policyPackVersion: "v9-missing" })),
      "POLICY_PACK_UNKNOWN",
    );
  });

  it("refuses AY mismatch", () => {
    const base = openCase();
    const taxCase = withFacts(base, [acceptedSalary(base, "sal-1", 400_000)]);
    expectCode(
      () => calculateTax(calculateInput(taxCase, { assessmentYear: "2025-26" })),
      "AY_MISMATCH",
    );
  });

  it("refuses when there is no ACCEPTED SALARY_GROSS", () => {
    const base = openCase();
    const candidate = createExtractedFact({
      taxCase: base,
      factId: "sal-cand",
      assessmentYear: AY,
      kind: "SALARY_GROSS",
      category: "INCOME",
      incomeHead: "SALARIES",
      state: "CANDIDATE",
      value: { type: "MONEY", currency: "INR", amountMinor: paise(400_000) },
      evidenceIds: ["ev-sal-cand"],
    });
    expectCode(() => calculateTax(calculateInput(withFacts(base, [candidate]))), "NO_ACCEPTED_SALARY");
    expectCode(() => calculateTax(calculateInput(openCase())), "NO_ACCEPTED_SALARY");
  });
});
