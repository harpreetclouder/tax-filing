import { describe, expect, it } from "vitest";
import { createTaxCase } from "@tax-platform/tax-domain";
import { extractForm26As } from "./extract.js";
import { SYNTHETIC_FORM26AS_TWO_ROWS } from "./fixtures.js";
import { safeForm26AsClassifyLogFields, safeForm26AsExtractLogFields } from "./logging.js";

describe("safe Form 26AS logs", () => {
  it("omits PAN, TAN, amounts, and evidence text", () => {
    const taxCase = createTaxCase({
      caseId: "case-log",
      assessmentYear: "2026-27",
      previousYear: "2025-26",
    });
    const result = extractForm26As({
      taxCase,
      documentId: "doc-log",
      pageTexts: SYNTHETIC_FORM26AS_TWO_ROWS,
    });
    const blob = JSON.stringify({
      classify: safeForm26AsClassifyLogFields(result.classification),
      extract: safeForm26AsExtractLogFields(result, taxCase.caseId),
    });
    expect(blob).not.toMatch(/AAAA12345B|BBBB12345C|30,000|50,000|Synthetic Deductor|PAN|Aadhaar|pageTexts/i);
    expect(blob).toContain("tdsRowCount");
    expect(blob).toContain("case-log");
  });
});
