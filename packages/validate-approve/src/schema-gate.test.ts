import { describe, expect, it } from "vitest";
import { validateAgainstSchema } from "./schema-gate.js";
import { compileUc1, engineCalculation, salaryCase, tamperAssessmentYear } from "./test-helpers.js";

describe("schema gate", () => {
  it("accepts UC-1 ITR-1 JSON", () => {
    const taxCase = salaryCase(1_200_000);
    const payload = compileUc1(taxCase, engineCalculation(taxCase));
    expect(validateAgainstSchema(payload, "ITR-1")).toBe(true);
  });

  it("rejects a tampered AssessmentYear", () => {
    const taxCase = salaryCase(1_200_000);
    const payload = tamperAssessmentYear(compileUc1(taxCase, engineCalculation(taxCase)));
    expect(validateAgainstSchema(payload, "ITR-1")).toBe(false);
  });

  it("fails an ITR-1 payload against ITR-2 schema", () => {
    const taxCase = salaryCase(1_200_000);
    const payload = compileUc1(taxCase, engineCalculation(taxCase));
    expect(validateAgainstSchema(payload, "ITR-2")).toBe(false);
  });
});
