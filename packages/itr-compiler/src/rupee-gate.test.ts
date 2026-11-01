import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { addFact, createTaxCase, createTaxFact } from "@tax-platform/tax-domain";
import { compileItr1 } from "./compile.js";
import { AY, compileInput, engineCalculation, expectCode, PY, salaryCase } from "./test-helpers.js";

const SRC = path.dirname(fileURLToPath(import.meta.url));

describe("rupee gate", () => {
  it("refuses ACCEPTED salary amountMinor 10001", () => {
    const base = createTaxCase({
      caseId: "case-paise",
      assessmentYear: AY,
      previousYear: PY,
      taxRegime: "NEW_115BAC",
    });
    const salary = createTaxFact({
      taxCase: base,
      factId: "sal-1",
      assessmentYear: AY,
      kind: "SALARY_GROSS",
      category: "INCOME",
      incomeHead: "SALARIES",
      state: "ACCEPTED",
      value: { type: "MONEY", currency: "INR", amountMinor: 10001 },
      evidenceIds: ["ev-sal-1"],
    });
    const taxCase = addFact(base, salary);
    expectCode(() => compileItr1(compileInput(taxCase, engineCalculation(taxCase))), "MONEY_PAISE_REMAINDER");
  });

  it("compiles a whole-rupee salary", () => {
    const taxCase = salaryCase(100, "NEW_115BAC", "case-whole");
    const payload = compileItr1(compileInput(taxCase, engineCalculation(taxCase)));
    expect(payload.ITR.ITR1.ITR1_IncomeDeductions.GrossSalary).toBe(100);
    expect(payload.ITR.ITR1.ITR1_IncomeDeductions.TotalIncome).toBe(100);
  });

  it("does not divide or round money in compiler sources", () => {
    const joined = ["compile.ts", "eligibility.ts", "inputs.ts"]
      .map((name) => readFileSync(path.join(SRC, name), "utf8"))
      .join("\n");
    expect(joined).not.toMatch(/\/\s*100\b/);
    expect(joined).not.toMatch(/Math\.(round|floor|ceil)/);
  });
});
