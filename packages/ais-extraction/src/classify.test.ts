import { describe, expect, it } from "vitest";
import { classifyAisByRules } from "./classify.js";
import {
  SYNTHETIC_AIS_PAGES,
  SYNTHETIC_AIS_TITLE_ONLY,
  SYNTHETIC_CONFLICTING_TITLES,
  SYNTHETIC_FORM16_PAGES,
  SYNTHETIC_FORM26AS_PAGES,
  SYNTHETIC_NOISE_PAGES,
} from "./fixtures.js";

describe("classifyAisByRules", () => {
  it("classifies a synthetic AIS fixture as AIS", () => {
    const result = classifyAisByRules({ documentId: "doc-ais", pageTexts: SYNTHETIC_AIS_PAGES });
    expect(result.documentType).toBe("AIS");
    expect(result.ruleOutcome).toBe("AIS");
    expect(result.method).toBe("rule");
    expect(result.matchedSignalCodes).toContain("AIS_TITLE");
  });

  it("does not classify Form 16 or 26AS as AIS", () => {
    expect(
      classifyAisByRules({ documentId: "doc-16", pageTexts: SYNTHETIC_FORM16_PAGES }).documentType,
    ).not.toBe("AIS");
    expect(
      classifyAisByRules({ documentId: "doc-26", pageTexts: SYNTHETIC_FORM26AS_PAGES }).documentType,
    ).not.toBe("AIS");
  });

  it("does not guess from title alone or noise", () => {
    expect(classifyAisByRules({ documentId: "doc-title", pageTexts: SYNTHETIC_AIS_TITLE_ONLY }).ruleOutcome).toBe(
      "UNCERTAIN",
    );
    expect(classifyAisByRules({ documentId: "doc-noise", pageTexts: SYNTHETIC_NOISE_PAGES }).documentType).toBe(
      "UNKNOWN",
    );
    expect(classifyAisByRules({ documentId: "doc-mix", pageTexts: SYNTHETIC_CONFLICTING_TITLES }).ruleOutcome).toBe(
      "UNCERTAIN",
    );
  });
});
