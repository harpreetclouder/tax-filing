import { describe, expect, it } from "vitest";
import { createTaxCase } from "@tax-platform/tax-domain";
import {
  extractForm16,
  parseLabeledInrToPaise,
  safeExtractLogFields,
  SYNTHETIC_AIS_PAGES,
  SYNTHETIC_FORM16_COMPONENTS_ONLY,
  SYNTHETIC_FORM16_MISSING_AMOUNTS,
  SYNTHETIC_FORM16_PAGES,
} from "./index.js";

function case2026() {
  return createTaxCase({
    caseId: "case-form16-1",
    assessmentYear: "2026-27",
    previousYear: "2025-26",
  });
}

describe("parseLabeledInrToPaise", () => {
  it("parses Indian-grouped whole rupees to paise", () => {
    expect(parseLabeledInrToPaise("12,00,000")).toBe(120_000_000);
    expect(parseLabeledInrToPaise("1,20,000")).toBe(12_000_000);
  });

  it("parses leftover paise from decimal", () => {
    expect(parseLabeledInrToPaise("100.50")).toBe(10050);
  });

  it("rejects junk", () => {
    expect(parseLabeledInrToPaise("abc")).toBeNull();
    expect(parseLabeledInrToPaise("")).toBeNull();
  });
});

describe("extractForm16", () => {
  it("extracts salary, TDS, AY, employer with evidence from synthetic Form 16", () => {
    const taxCase = case2026();
    const result = extractForm16({
      taxCase,
      documentId: "doc-form16-1",
      pageTexts: SYNTHETIC_FORM16_PAGES,
    });

    expect(result.classification.documentType).toBe("FORM_16");
    const byKind = Object.fromEntries(result.facts.map((f) => [f.kind, f]));

    expect(byKind.SALARY_GROSS?.state).toBe("CANDIDATE");
    expect(byKind.SALARY_GROSS?.value).toEqual({
      type: "MONEY",
      currency: "INR",
      amountMinor: 120_000_000,
    });
    expect(byKind.SALARY_GROSS?.evidenceIds.length).toBe(1);

    expect(byKind.TDS?.state).toBe("CANDIDATE");
    expect(byKind.TDS?.value).toEqual({
      type: "MONEY",
      currency: "INR",
      amountMinor: 12_000_000,
    });

    expect(byKind.ASSESSMENT_YEAR?.state).toBe("CANDIDATE");
    expect(byKind.ASSESSMENT_YEAR?.value).toEqual({
      type: "ASSESSMENT_YEAR",
      year: "2026-27",
    });

    expect(byKind.EMPLOYER?.state).toBe("CANDIDATE");
    expect(byKind.EMPLOYER?.value).toEqual({
      type: "EMPLOYER",
      legalName: "[redacted employer]",
    });

    expect(result.evidence.length).toBeGreaterThanOrEqual(4);
    expect(result.facts.every((f) => f.state !== "ACCEPTED")).toBe(true);
  });

  it("returns UNKNOWN salary when Gross Salary total is missing (does not sum components)", () => {
    const result = extractForm16({
      taxCase: case2026(),
      documentId: "doc-components",
      pageTexts: SYNTHETIC_FORM16_COMPONENTS_ONLY,
    });
    expect(result.classification.documentType).toBe("FORM_16");
    const salary = result.facts.find((f) => f.kind === "SALARY_GROSS");
    expect(salary?.state).toBe("UNKNOWN");
    expect(salary?.value).toEqual({ type: "UNKNOWN" });
    // Must not invent 10,00,000 from Basic+HRA
    expect(JSON.stringify(salary)).not.toContain("100000000");

    const tds = result.facts.find((f) => f.kind === "TDS");
    expect(tds?.state).toBe("CANDIDATE");
    expect(tds?.value).toEqual({
      type: "MONEY",
      currency: "INR",
      amountMinor: 9_000_000,
    });
  });

  it("returns UNKNOWN for missing salary and TDS labels", () => {
    const result = extractForm16({
      taxCase: case2026(),
      documentId: "doc-missing",
      pageTexts: SYNTHETIC_FORM16_MISSING_AMOUNTS,
    });
    const salary = result.facts.find((f) => f.kind === "SALARY_GROSS");
    const tds = result.facts.find((f) => f.kind === "TDS");
    expect(salary?.state).toBe("UNKNOWN");
    expect(tds?.state).toBe("UNKNOWN");
  });

  it("does not extract Form 16 fields from AIS", () => {
    const result = extractForm16({
      taxCase: case2026(),
      documentId: "doc-ais",
      pageTexts: SYNTHETIC_AIS_PAGES,
    });
    expect(result.classification.documentType).not.toBe("FORM_16");
    expect(result.facts).toEqual([]);
    expect(result.evidence).toEqual([]);
    expect(result.policyDecisions).toEqual([]);
  });

  it("safeExtractLogFields omits amounts and evidence text", () => {
    const taxCase = case2026();
    const result = extractForm16({
      taxCase,
      documentId: "doc-form16-1",
      pageTexts: SYNTHETIC_FORM16_PAGES,
    });
    const json = JSON.stringify(safeExtractLogFields(result, taxCase.caseId));
    expect(json).not.toMatch(/120000000|12,00,000|Gross Salary|redacted employer/i);
    expect(json).not.toMatch(/extractedText|amountMinor/i);
  });
});
