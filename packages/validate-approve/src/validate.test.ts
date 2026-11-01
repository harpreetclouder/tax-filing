import { describe, expect, it } from "vitest";
import {
  APPROVED_AT,
  compileUc1,
  engineCalculation,
  expectCode,
  openMaterialConflict,
  salaryCase,
  tamperAssessmentYear,
} from "./test-helpers.js";
import { approveItrPrep } from "./approve.js";
import { createItrPrep } from "./prep-state.js";
import { validateItrPrep } from "./validate.js";

describe("validateItrPrep", () => {
  it("validates UC-1 when schema and platform gates pass", () => {
    const taxCase = salaryCase(1_200_000);
    const calculation = engineCalculation(taxCase);
    const payload = compileUc1(taxCase, calculation);
    const draft = createItrPrep({ caseId: taxCase.caseId, payload });
    const result = validateItrPrep({
      prep: draft,
      payload,
      taxCase,
      calculation,
      conflicts: [],
    });
    expect(result.report.passed).toBe(true);
    expect(result.report.schemaValid).toBe(true);
    expect(result.prep.state).toBe("VALIDATED");
  });

  it("stays DRAFT_JSON when schema fails", () => {
    const taxCase = salaryCase(1_200_000);
    const calculation = engineCalculation(taxCase);
    const payload = tamperAssessmentYear(compileUc1(taxCase, calculation));
    const draft = createItrPrep({ caseId: taxCase.caseId, payload });
    const result = validateItrPrep({
      prep: draft,
      payload,
      taxCase,
      calculation,
      conflicts: [],
    });
    expect(result.report.schemaValid).toBe(false);
    expect(result.prep.state).toBe("DRAFT_JSON");
    expectCode(
      () =>
        approveItrPrep({
          prep: result.prep,
          payload,
          approvedBy: "taxpayer",
          approvedAt: APPROVED_AT,
        }),
      "NOT_VALIDATED",
    );
  });

  it("fails closed on OPEN MATERIAL conflict", () => {
    const taxCase = salaryCase(1_200_000);
    const calculation = engineCalculation(taxCase);
    const payload = compileUc1(taxCase, calculation);
    const draft = createItrPrep({ caseId: taxCase.caseId, payload });
    const result = validateItrPrep({
      prep: draft,
      payload,
      taxCase,
      calculation,
      conflicts: [openMaterialConflict(taxCase)],
    });
    expect(result.report.passed).toBe(false);
    expect(result.report.issues.some((issue) => issue.ruleId === "OPEN_MATERIAL_CONFLICT" && !issue.passed)).toBe(
      true,
    );
    expect(result.prep.state).toBe("DRAFT_JSON");
  });

  it("fails closed when calculation pins are missing", () => {
    const taxCase = salaryCase(1_200_000);
    const calculation = engineCalculation(taxCase);
    const payload = compileUc1(taxCase, calculation);
    const draft = createItrPrep({ caseId: taxCase.caseId, payload });
    const unpin = { ...calculation, policyProfile: "", policyPackVersion: "" };
    const result = validateItrPrep({
      prep: draft,
      payload,
      taxCase,
      calculation: unpin,
      conflicts: [],
    });
    expect(result.report.issues.some((issue) => issue.ruleId === "POLICY_PINS" && !issue.passed)).toBe(true);
    expect(result.prep.state).toBe("DRAFT_JSON");
  });

  it("fails closed when ACCEPTED came from extraction alone", () => {
    const taxCase = salaryCase(1_200_000);
    const calculation = engineCalculation(taxCase);
    const payload = compileUc1(taxCase, calculation);
    const draft = createItrPrep({ caseId: taxCase.caseId, payload });
    const result = validateItrPrep({
      prep: draft,
      payload,
      taxCase,
      calculation,
      conflicts: [],
      acceptedFromExtractionOnly: true,
    });
    expect(result.report.issues.some((issue) => issue.ruleId === "REVIEW_POLICY" && !issue.passed)).toBe(true);
  });
});
