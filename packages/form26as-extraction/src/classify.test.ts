import { describe, expect, it } from "vitest";
import { classifyForm26AsByRules } from "./classify.js";
import {
  SYNTHETIC_AIS_PAGES,
  SYNTHETIC_CONFLICTING_TITLES,
  SYNTHETIC_FORM16_PAGES,
  SYNTHETIC_FORM26AS_PAGES,
  SYNTHETIC_FORM26AS_TITLE_ONLY,
  SYNTHETIC_NOISE_PAGES,
} from "./fixtures.js";

describe("classifyForm26AsByRules", () => {
  it("classifies a synthetic 26AS fixture", () => {
    const result = classifyForm26AsByRules({
      documentId: "doc-26",
      pageTexts: SYNTHETIC_FORM26AS_PAGES,
    });
    expect(result.documentType).toBe("FORM_26AS");
    expect(result.ruleOutcome).toBe("FORM_26AS");
    expect(result.method).toBe("rule");
  });

  it("does not classify Form 16 or AIS as 26AS", () => {
    expect(
      classifyForm26AsByRules({ documentId: "doc-16", pageTexts: SYNTHETIC_FORM16_PAGES }).documentType,
    ).not.toBe("FORM_26AS");
    expect(
      classifyForm26AsByRules({ documentId: "doc-ais", pageTexts: SYNTHETIC_AIS_PAGES }).documentType,
    ).not.toBe("FORM_26AS");
  });

  it("does not guess from title alone or noise", () => {
    expect(
      classifyForm26AsByRules({ documentId: "doc-title", pageTexts: SYNTHETIC_FORM26AS_TITLE_ONLY }).ruleOutcome,
    ).toBe("UNCERTAIN");
    expect(classifyForm26AsByRules({ documentId: "doc-noise", pageTexts: SYNTHETIC_NOISE_PAGES }).documentType).toBe(
      "UNKNOWN",
    );
    expect(
      classifyForm26AsByRules({ documentId: "doc-mix", pageTexts: SYNTHETIC_CONFLICTING_TITLES }).ruleOutcome,
    ).toBe("UNCERTAIN");
  });
});
