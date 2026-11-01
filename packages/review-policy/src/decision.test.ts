import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { DomainError } from "./errors.js";
import { criticalityForKind } from "./criticality.js";
import {
  CONFIDENCE_BANDS,
  decideReview,
  POLICY_VERSION,
  REVIEW_DECISIONS,
  toFactState,
  type DecideReviewInput,
} from "./decision.js";

const salaryStrong: DecideReviewInput = {
  kind: "SALARY_GROSS",
  missingValue: false,
  evidenceQuality: "STRONG",
  consistency: "not_yet_known",
  confidence: "n/a",
};

describe("decideReview", () => {
  it("maps the spec combination table", () => {
    expect(decideReview(salaryStrong)).toMatchObject({
      decision: "CANDIDATE_AUTO",
      policyVersion: POLICY_VERSION,
      factState: "CANDIDATE",
    });

    expect(
      decideReview({
        ...salaryStrong,
        evidenceQuality: "PARTIAL",
        confidence: "high",
      }).decision,
    ).toBe("NEEDS_REVIEW");

    expect(
      decideReview({
        ...salaryStrong,
        consistency: "conflict",
      }).decision,
    ).toBe("NEEDS_REVIEW");

    expect(
      decideReview({
        kind: "SALARY_GROSS",
        missingValue: true,
        evidenceQuality: "ABSENT",
        consistency: "not_yet_known",
        confidence: "n/a",
      }).decision,
    ).toBe("UNKNOWN");
  });

  it("maps CANDIDATE_AUTO to CANDIDATE never ACCEPTED", () => {
    expect(toFactState("CANDIDATE_AUTO")).toBe("CANDIDATE");
    expect(toFactState("REJECT")).toBe("REJECTED");
    expect(REVIEW_DECISIONS).not.toContain("ACCEPTED");
    expect(decideReview(salaryStrong).factState).not.toBe("ACCEPTED");
  });

  it("rejects a numeric confidence cutoff as an input band", () => {
    expect(() =>
      decideReview({
        ...salaryStrong,
        confidence: 0.995 as never,
      }),
    ).toThrow(DomainError);
  });
});

describe("criticalityForKind", () => {
  it("treats salary, TDS, and AY as MATERIAL and employer as LOW", () => {
    expect(criticalityForKind("SALARY_GROSS")).toBe("MATERIAL");
    expect(criticalityForKind("TDS")).toBe("MATERIAL");
    expect(criticalityForKind("ASSESSMENT_YEAR")).toBe("MATERIAL");
    expect(criticalityForKind("BANK_INTEREST")).toBe("MATERIAL");
    expect(criticalityForKind("EMPLOYER")).toBe("LOW");
  });

  it("allows consistency not_yet_known at Form 16 time", () => {
    const result = decideReview({
      kind: "TDS",
      missingValue: false,
      evidenceQuality: "STRONG",
      consistency: "not_yet_known",
      confidence: "n/a",
    });
    expect(result.decision).toBe("CANDIDATE_AUTO");
  });

  it("cannot CANDIDATE_AUTO MATERIAL fields with PARTIAL or ABSENT evidence", () => {
    expect(
      decideReview({
        kind: "TDS",
        missingValue: false,
        evidenceQuality: "ABSENT",
        consistency: "consistent",
        confidence: "high",
      }).decision,
    ).toBe("NEEDS_REVIEW");
  });
});

describe("spec acceptance criteria", () => {
  it("does not use a single confidence cutoff as the only rule", () => {
    const highWeak = decideReview({
      kind: "SALARY_GROSS",
      missingValue: false,
      evidenceQuality: "PARTIAL",
      consistency: "not_yet_known",
      confidence: "high",
    });
    const highStrong = decideReview({
      kind: "SALARY_GROSS",
      missingValue: false,
      evidenceQuality: "STRONG",
      consistency: "not_yet_known",
      confidence: "high",
    });
    expect(highWeak.decision).toBe("NEEDS_REVIEW");
    expect(highStrong.decision).toBe("CANDIDATE_AUTO");
    expect(CONFIDENCE_BANDS).toEqual(["n/a", "high", "low"]);
  });

  it("sends high confidence plus weak evidence on MATERIAL to NEEDS_REVIEW", () => {
    expect(
      decideReview({
        kind: "SALARY_GROSS",
        missingValue: false,
        evidenceQuality: "PARTIAL",
        consistency: "consistent",
        confidence: "high",
      }).decision,
    ).toBe("NEEDS_REVIEW");
  });

  it("never returns ACCEPTED as a decision or fact state", () => {
    const result = decideReview(salaryStrong);
    expect(result.decision).not.toBe("ACCEPTED" as never);
    expect(result.factState).not.toBe("ACCEPTED");
  });

  it("does not hardcode 0.995 in the decision module", () => {
    const path = join(dirname(fileURLToPath(import.meta.url)), "decision.ts");
    const source = readFileSync(path, "utf8");
    expect(source).not.toMatch(/0\.995/);
    expect(source).not.toMatch(/0\.95\b/);
  });
});
