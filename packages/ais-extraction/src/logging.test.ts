import { describe, expect, it } from "vitest";
import { createTaxCase } from "@tax-platform/tax-domain";
import { extractAis } from "./extract.js";
import { SYNTHETIC_AIS_PAGES, SYNTHETIC_AIS_WITH_INTEREST } from "./fixtures.js";
import { safeAisClassifyLogFields, safeAisExtractLogFields } from "./logging.js";

describe("safe AIS logs", () => {
  it("omits PAN, TAN, amounts, and evidence text", () => {
    const taxCase = createTaxCase({
      caseId: "case-log",
      assessmentYear: "2026-27",
      previousYear: "2025-26",
    });
    const result = extractAis({
      taxCase,
      documentId: "doc-log",
      pageTexts: SYNTHETIC_AIS_WITH_INTEREST,
    });
    const blob = JSON.stringify({
      classify: safeAisClassifyLogFields(result.classification),
      extract: safeAisExtractLogFields(result, taxCase.caseId),
    });
    expect(blob).not.toMatch(/AAAA12345B|12,00,000|1,20,000|Synthetic Employer|PAN|Aadhaar|pageTexts/i);
    expect(blob).toContain("skipped_unsupported_section");
    expect(blob).toContain("case-log");
    expect(extractAis({ taxCase, documentId: "doc-ok", pageTexts: SYNTHETIC_AIS_PAGES }).facts.length).toBeGreaterThan(0);
  });
});
