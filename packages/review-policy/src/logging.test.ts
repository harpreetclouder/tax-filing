import { describe, expect, it } from "vitest";
import { decideReview, POLICY_VERSION } from "./decision.js";
import { safeReviewLogFields } from "./logging.js";

describe("safeReviewLogFields", () => {
  it("omits PAN, amounts, evidence text, and prompts", () => {
    const result = decideReview({
      kind: "SALARY_GROSS",
      missingValue: false,
      evidenceQuality: "STRONG",
      consistency: "not_yet_known",
      confidence: "n/a",
    });
    const payload = JSON.stringify(
      safeReviewLogFields({
        caseId: "case-1",
        factId: "fact-1",
        kind: "SALARY_GROSS",
        decision: result.decision,
        policyVersion: result.policyVersion,
      }),
    );
    expect(payload).toContain("case-1");
    expect(payload).toContain("fact-1");
    expect(payload).toContain("SALARY_GROSS");
    expect(payload).toContain(POLICY_VERSION);
    expect(payload).toContain(result.decision);
    expect(payload).not.toMatch(/amountMinor/i);
    expect(payload).not.toMatch(/extractedText/i);
    expect(payload).not.toMatch(/\bPAN\b/i);
    expect(payload).not.toMatch(/prompt/i);
    expect(payload).not.toMatch(/0\.995/);
  });
});
