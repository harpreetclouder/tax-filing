import { describe, expect, it } from "vitest";
import { safePrepLogFields } from "./logging.js";
import { createItrPrep } from "./prep-state.js";
import { compileUc1, engineCalculation, salaryCase, SYNTHETIC_PAN } from "./test-helpers.js";
import { validateItrPrep } from "./validate.js";

describe("safePrepLogFields", () => {
  it("omits JSON, PAN, account, and amounts", () => {
    const taxCase = salaryCase(1_200_000);
    const calculation = engineCalculation(taxCase);
    const payload = compileUc1(taxCase, calculation);
    const draft = createItrPrep({ caseId: taxCase.caseId, payload });
    const { prep, report } = validateItrPrep({
      prep: draft,
      payload,
      taxCase,
      calculation,
      conflicts: [],
    });
    const fields = safePrepLogFields(prep, report);
    const blob = JSON.stringify(fields);
    expect(blob).not.toContain(SYNTHETIC_PAN);
    expect(blob).not.toMatch(/Aadhaar|GrossSalary|1000000001|AAAA0000001|pageTexts/i);
    expect(blob).not.toContain("ITR1");
    expect(fields.caseId).toBe(taxCase.caseId);
    expect(fields.state).toBe("VALIDATED");
    expect(fields.payloadHash).toBe(prep.payloadHash);
  });
});
