import { describe, expect, it } from "vitest";
import { approveItrPrep } from "./approve.js";
import { hashPayload } from "./hash.js";
import { createItrPrep, invalidateOnRecompile } from "./prep-state.js";
import {
  APPROVED_AT,
  compileUc1,
  engineCalculation,
  expectCode,
  salaryCase,
  tamperAssessmentYear,
} from "./test-helpers.js";
import { validateItrPrep } from "./validate.js";

function validatedPrep() {
  const taxCase = salaryCase(1_200_000);
  const calculation = engineCalculation(taxCase);
  const payload = compileUc1(taxCase, calculation);
  const draft = createItrPrep({ caseId: taxCase.caseId, payload });
  const { prep } = validateItrPrep({
    prep: draft,
    payload,
    taxCase,
    calculation,
    conflicts: [],
  });
  return { taxCase, calculation, payload, prep };
}

describe("approveItrPrep", () => {
  it("records the payload hash", () => {
    const { payload, prep } = validatedPrep();
    const approved = approveItrPrep({
      prep,
      payload,
      approvedBy: "taxpayer",
      approvedAt: APPROVED_AT,
    });
    expect(approved.state).toBe("APPROVED");
    expect(approved.approvedBy).toBe("taxpayer");
    expect(approved.approvedAt).toBe(APPROVED_AT);
    expect(approved.approvedHash).toBe(hashPayload(payload));
  });

  it("refuses a schema-invalid payload even if marked VALIDATED", () => {
    const { payload, prep } = validatedPrep();
    const tampered = tamperAssessmentYear(payload);
    expectCode(
      () =>
        approveItrPrep({
          prep: { ...prep, payloadHash: hashPayload(tampered) },
          payload: tampered,
          approvedBy: "taxpayer",
          approvedAt: APPROVED_AT,
        }),
      "SCHEMA_INVALID",
    );
  });

  it("clears approval after recompile", () => {
    const { payload, prep, taxCase, calculation } = validatedPrep();
    const approved = approveItrPrep({
      prep,
      payload,
      approvedBy: "taxpayer",
      approvedAt: APPROVED_AT,
    });
    const recompiled = compileUc1(taxCase, calculation);
    const draft = invalidateOnRecompile(approved, recompiled);
    expect(draft.state).toBe("DRAFT_JSON");
    expect(draft.approvedHash).toBeUndefined();
    expect(draft.approvedBy).toBeUndefined();
    expectCode(
      () =>
        approveItrPrep({
          prep: draft,
          payload: recompiled,
          approvedBy: "taxpayer",
          approvedAt: APPROVED_AT,
        }),
      "NOT_VALIDATED",
    );
  });
});
