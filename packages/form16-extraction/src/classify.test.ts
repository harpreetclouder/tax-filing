import { describe, expect, it } from "vitest";
import {
  classifyForm16ByRules,
  DomainError,
  safeClassifyLogFields,
  SYNTHETIC_AIS_PAGES,
  SYNTHETIC_FORM16_PAGES,
  SYNTHETIC_FORM26AS_PAGES,
  SYNTHETIC_NOISE_PAGES,
} from "./index.js";

describe("classifyForm16ByRules", () => {
  it("classifies a valid Form 16 fixture as FORM_16 by rules", () => {
    const result = classifyForm16ByRules({
      documentId: "doc-form16-1",
      pageTexts: SYNTHETIC_FORM16_PAGES,
    });
    expect(result.documentType).toBe("FORM_16");
    expect(result.ruleOutcome).toBe("FORM_16");
    expect(result.method).toBe("rule");
    expect(result.matchedSignalCodes).toContain("FORM_16_TITLE");
    expect(result.matchedSignalCodes).toContain("SECTION_203");
  });

  it("does not classify AIS as FORM_16", () => {
    const result = classifyForm16ByRules({
      documentId: "doc-ais-1",
      pageTexts: SYNTHETIC_AIS_PAGES,
    });
    expect(result.documentType).not.toBe("FORM_16");
    expect(result.ruleOutcome).not.toBe("FORM_16");
  });

  it("does not classify Form 26AS as FORM_16", () => {
    const result = classifyForm16ByRules({
      documentId: "doc-26as-1",
      pageTexts: SYNTHETIC_FORM26AS_PAGES,
    });
    expect(result.documentType).not.toBe("FORM_16");
    expect(result.ruleOutcome).not.toBe("FORM_16");
  });

  it("returns UNKNOWN for unrelated noise", () => {
    const result = classifyForm16ByRules({
      documentId: "doc-noise-1",
      pageTexts: SYNTHETIC_NOISE_PAGES,
    });
    expect(result.documentType).toBe("UNKNOWN");
    expect(result.ruleOutcome).toBe("UNKNOWN");
  });

  it("returns UNCERTAIN when only Form 16 title is present (do not guess)", () => {
    const result = classifyForm16ByRules({
      documentId: "doc-title-only",
      pageTexts: ["Form 16"],
    });
    expect(result.ruleOutcome).toBe("UNCERTAIN");
    expect(result.documentType).toBe("UNKNOWN");
  });

  it("rejects missing documentId", () => {
    expect(() =>
      classifyForm16ByRules({
        documentId: "",
        pageTexts: SYNTHETIC_FORM16_PAGES,
      }),
    ).toThrow(DomainError);
  });

  it("does not export tax calculation or ITR helpers", async () => {
    const mod = await import("./index.js");
    const keys = Object.keys(mod);
    expect(keys.some((k) => /calculateTax|compileItr|fileReturn|submit/i.test(k))).toBe(
      false,
    );
  });
});

describe("safeClassifyLogFields", () => {
  it("omits page text and PII-like content", () => {
    const result = classifyForm16ByRules({
      documentId: "doc-form16-1",
      pageTexts: SYNTHETIC_FORM16_PAGES,
    });
    const fields = safeClassifyLogFields(result);
    const json = JSON.stringify(fields);
    expect(fields.documentId).toBe("doc-form16-1");
    expect(fields.method).toBe("rule");
    expect(json).not.toMatch(/pageTexts|Gross Salary|12,00,000|Certificate under/i);
    expect(json).not.toMatch(/redacted employer|PAN|Aadhaar/i);
  });
});
