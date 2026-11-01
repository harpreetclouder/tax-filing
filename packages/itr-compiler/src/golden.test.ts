import { describe, expect, it } from "vitest";
import { compileItr1 } from "./compile.js";
import { compileInput, engineCalculation, salaryCase } from "./test-helpers.js";
import { validateItr1Schema } from "./validate.js";

describe("golden UC-1", () => {
  it("repeats an identical schema-valid ITR-1 for the 12 lakh new-regime case", () => {
    const taxCase = salaryCase(1_200_000);
    const calculation = engineCalculation(taxCase);
    const input = compileInput(taxCase, calculation);
    const first = compileItr1(input);
    const second = compileItr1(input);

    expect(second).toEqual(first);
    expect(first.ITR.ITR1.Form_ITR1.AssessmentYear).toBe("2026");
    expect(first.ITR.ITR1.CreationInfo.Digest).toBe("-");
    expect(validateItr1Schema(first)).toBe(true);
    expect(first.ITR.ITR1.FilingStatus.OptOutNewTaxRegime).toBe("N");
    expect(first.ITR.ITR1.ITR1_TaxComputation.Rebate87A).toBe(60_000);
    expect(JSON.stringify(first)).not.toContain("AadhaarCardNo");
  });
});
