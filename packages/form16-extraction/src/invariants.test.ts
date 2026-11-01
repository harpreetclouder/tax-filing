import { describe, expect, it } from "vitest";
import { createTaxCase } from "@tax-platform/tax-domain";
import * as form16 from "./index.js";
import {
  classifyForm16ByRules,
  extractForm16,
  safeClassifyLogFields,
  safeExtractLogFields,
  SYNTHETIC_FORM16_PAGES,
  SYNTHETIC_MALFORMED_PAGES,
} from "./index.js";

function case2026() {
  return createTaxCase({
    caseId: "case-inv-1",
    assessmentYear: "2026-27",
    previousYear: "2025-26",
  });
}

const FORBIDDEN_EXPORTS =
  /calculateTax|compileItr|compileITR|fileReturn|submitReturn|submitFiling|itrJson|generateItr/i;

describe("003-06 Form 16 invariants", () => {
  it("package does not export tax calculation, ITR, or filing helpers", () => {
    const keys = Object.keys(form16);
    expect(keys.some((k) => FORBIDDEN_EXPORTS.test(k))).toBe(false);
  });

  it("safeClassifyLogFields omits document text and PII-like content", () => {
    const classification = classifyForm16ByRules({
      documentId: "doc-form16-1",
      pageTexts: SYNTHETIC_FORM16_PAGES,
    });
    const json = JSON.stringify(safeClassifyLogFields(classification));
    expect(json).not.toMatch(/Gross Salary|12,00,000|Certificate under|Part B/i);
    expect(json).not.toMatch(/PAN|Aadhaar|pageTexts|extractedText/i);
    expect(json).toContain("doc-form16-1");
  });

  it("safeExtractLogFields omits amounts, evidence text, and PII", () => {
    const taxCase = case2026();
    const result = extractForm16({
      taxCase,
      documentId: "doc-form16-1",
      pageTexts: SYNTHETIC_FORM16_PAGES,
    });
    const json = JSON.stringify(safeExtractLogFields(result, taxCase.caseId));
    expect(json).not.toMatch(/120000000|12,00,000|1,20,000|Gross Salary|redacted employer/i);
    expect(json).not.toMatch(/extractedText|amountMinor|pageTexts|PAN|Aadhaar/i);
    expect(json).toContain("doc-form16-1");
    expect(json).toContain(taxCase.caseId);
  });

  it("safeExtractLogFields may include failure class codes only (no payload)", () => {
    const taxCase = case2026();
    const result = extractForm16({
      taxCase,
      documentId: "doc-bad",
      pageTexts: SYNTHETIC_MALFORMED_PAGES,
    });
    const fields = safeExtractLogFields(result, taxCase.caseId);
    expect(fields.failureClass).toBe("MALFORMED");
    expect(fields.failureCode).toBe("UNREADABLE_CONTENT");
    const json = JSON.stringify(fields);
    expect(json).not.toMatch(/%PDF|binary-garbage|\\\\x00/i);
  });

  it("extraction never emits ACCEPTED facts", () => {
    const result = extractForm16({
      taxCase: case2026(),
      documentId: "doc-form16-1",
      pageTexts: SYNTHETIC_FORM16_PAGES,
    });
    expect(result.facts.length).toBeGreaterThan(0);
    expect(result.facts.every((f) => f.state !== "ACCEPTED")).toBe(true);
  });
});
