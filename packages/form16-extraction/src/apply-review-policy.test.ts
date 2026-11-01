import { describe, expect, it } from "vitest";
import { createEvidence } from "@tax-platform/evidence";
import { createTaxCase, createExtractedFact } from "@tax-platform/tax-domain";
import { POLICY_VERSION } from "@tax-platform/review-policy";
import {
  applyReviewPolicyToFacts,
  extractForm16,
  SYNTHETIC_FORM16_MISSING_AMOUNTS,
  SYNTHETIC_FORM16_PAGES,
} from "./index.js";

function case2026() {
  return createTaxCase({
    caseId: "case-policy-1",
    assessmentYear: "2026-27",
    previousYear: "2025-26",
  });
}

describe("applyReviewPolicy / extractForm16 policyDecisions", () => {
  it("attaches policyDecisions for every fact (review-policy/v1)", () => {
    const result = extractForm16({
      taxCase: case2026(),
      documentId: "doc-form16-1",
      pageTexts: SYNTHETIC_FORM16_PAGES,
    });
    expect(result.policyDecisions.length).toBe(result.facts.length);
    expect(result.policyDecisions.every((d) => d.policyVersion === POLICY_VERSION)).toBe(true);
    expect(result.facts.every((f) => f.state !== "ACCEPTED")).toBe(true);

    const salary = result.facts.find((f) => f.kind === "SALARY_GROSS");
    const salaryDecision = result.policyDecisions.find((d) => d.factId === salary?.factId);
    expect(salaryDecision?.decision).toBe("CANDIDATE_AUTO");
    expect(salary?.state).toBe("CANDIDATE");
  });

  it("marks missing MATERIAL amounts as UNKNOWN decision", () => {
    const result = extractForm16({
      taxCase: case2026(),
      documentId: "doc-missing",
      pageTexts: SYNTHETIC_FORM16_MISSING_AMOUNTS,
    });
    const salary = result.facts.find((f) => f.kind === "SALARY_GROSS");
    const decision = result.policyDecisions.find((d) => d.factId === salary?.factId);
    expect(decision?.decision).toBe("UNKNOWN");
    expect(salary?.state).toBe("UNKNOWN");
  });

  it("MATERIAL + PARTIAL evidence → NEEDS_REVIEW (weak evidence path)", () => {
    const taxCase = case2026();
    const weak = createEvidence({
      caseId: taxCase.caseId,
      documentId: "doc-weak",
      method: "rule",
      locator: {
        pageNumber: 1,
        // empty / missing text → PARTIAL
      },
    });
    // evidenceQuality needs hasText for STRONG; without extractedText → PARTIAL
    const fact = createExtractedFact({
      taxCase,
      assessmentYear: taxCase.assessmentYear,
      kind: "SALARY_GROSS",
      category: "INCOME",
      incomeHead: "SALARIES",
      state: "CANDIDATE",
      value: { type: "MONEY", currency: "INR", amountMinor: 100_00 },
      evidenceIds: [weak.evidenceId],
    });

    const { facts, policyDecisions } = applyReviewPolicyToFacts({
      facts: [fact],
      evidence: [weak],
    });

    expect(policyDecisions[0]?.decision).toBe("NEEDS_REVIEW");
    expect(facts[0]?.state).toBe("NEEDS_REVIEW");
    expect(facts[0]?.state).not.toBe("ACCEPTED");
  });

  it("AIS path has empty policyDecisions", () => {
    const result = extractForm16({
      taxCase: case2026(),
      documentId: "doc-ais",
      pageTexts: ["Annual Information Statement (AIS)"],
    });
    expect(result.policyDecisions).toEqual([]);
  });
});
