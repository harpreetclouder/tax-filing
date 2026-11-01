import { describe, expect, it } from "vitest";
import {
  ITR_PREP_STATES,
  createItrPrep,
  invalidateOnRecompile,
  transitionPrep,
} from "./prep-state.js";
import { compileUc1, engineCalculation, expectCode, salaryCase } from "./test-helpers.js";

describe("ItrPrep state machine", () => {
  it("starts at DRAFT_JSON and has no SUBMITTED state", () => {
    const taxCase = salaryCase(1_200_000);
    const payload = compileUc1(taxCase, engineCalculation(taxCase));
    const prep = createItrPrep({ caseId: taxCase.caseId, payload });
    expect(prep.state).toBe("DRAFT_JSON");
    expect(prep.caseId).toBe(taxCase.caseId);
    expect(ITR_PREP_STATES).toEqual(["DRAFT_JSON", "VALIDATED", "APPROVED", "DOWNLOADED"]);
    expect(ITR_PREP_STATES.includes("SUBMITTED" as (typeof ITR_PREP_STATES)[number])).toBe(false);
    expect(taxCase.status).toBe("OPEN");
  });

  it("refuses DRAFT_JSON to DOWNLOADED", () => {
    const taxCase = salaryCase(1_200_000);
    const payload = compileUc1(taxCase, engineCalculation(taxCase));
    const prep = createItrPrep({ caseId: taxCase.caseId, payload });
    expectCode(() => transitionPrep(prep, "DOWNLOADED"), "ILLEGAL_PREP_TRANSITION");
  });

  it("clears approval on recompile", () => {
    const taxCase = salaryCase(1_200_000);
    const payload = compileUc1(taxCase, engineCalculation(taxCase));
    const approved = {
      ...createItrPrep({ caseId: taxCase.caseId, payload }),
      state: "APPROVED" as const,
      approvedBy: "taxpayer",
      approvedAt: "2026-04-16T10:00:00.000Z",
      approvedHash: "abc",
    };
    const next = invalidateOnRecompile(approved, { ITR: { ITR1: { Form_ITR1: { AssessmentYear: "2026" } } } });
    expect(next.state).toBe("DRAFT_JSON");
    expect(next.approvedBy).toBeUndefined();
    expect(next.approvedHash).toBeUndefined();
    expect(next.payloadHash).not.toBe(approved.payloadHash);
  });
});
