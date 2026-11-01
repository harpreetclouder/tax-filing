import { describe, expect, it } from "vitest";
import { createTaxCase } from "@tax-platform/tax-domain";
import { extractAis } from "./extract.js";
import {
  SYNTHETIC_AIS_CSV,
  SYNTHETIC_AIS_FY_ONLY,
  SYNTHETIC_AIS_JSON,
  SYNTHETIC_AIS_MISSING_AMOUNTS,
  SYNTHETIC_AIS_PAGES,
  SYNTHETIC_AIS_TWO_SALARIES,
  SYNTHETIC_AIS_WITH_INTEREST,
  SYNTHETIC_EMPTY_PAGES,
  SYNTHETIC_FORM16_PAGES,
  SYNTHETIC_FORM26AS_PAGES,
  SYNTHETIC_MALFORMED_JSON,
  SYNTHETIC_MALFORMED_PAGES,
  SYNTHETIC_PASSWORD_PAGES,
} from "./fixtures.js";
import { parseLabeledInrToPaise } from "./amount-parse.js";

function case2026() {
  return createTaxCase({
    caseId: "case-ais-1",
    assessmentYear: "2026-27",
    previousYear: "2025-26",
  });
}

describe("parseLabeledInrToPaise", () => {
  it("parses Indian-grouped rupees to paise", () => {
    expect(parseLabeledInrToPaise("12,00,000")).toBe(120_000_000);
    expect(parseLabeledInrToPaise("1,20,000")).toBe(12_000_000);
  });
});

describe("extractAis", () => {
  it("extracts labeled salary, TDS, AY, and employer", () => {
    const taxCase = case2026();
    const result = extractAis({ taxCase, documentId: "doc-ais-1", pageTexts: SYNTHETIC_AIS_PAGES });
    expect(result.classification.documentType).toBe("AIS");
    const salary = result.facts.filter((fact) => fact.kind === "SALARY_GROSS");
    const tds = result.facts.filter((fact) => fact.kind === "TDS");
    const ay = result.facts.find((fact) => fact.kind === "ASSESSMENT_YEAR");
    const employer = result.facts.find((fact) => fact.kind === "EMPLOYER");
    expect(salary).toHaveLength(1);
    expect(salary[0]?.value).toEqual({ type: "MONEY", currency: "INR", amountMinor: 120_000_000 });
    expect(tds[0]?.value).toEqual({ type: "MONEY", currency: "INR", amountMinor: 12_000_000 });
    expect(ay?.value).toEqual({ type: "ASSESSMENT_YEAR", year: "2026-27" });
    expect(employer?.value).toEqual({ type: "EMPLOYER", legalName: "Synthetic Employer", tan: "AAAA12345B" });
    expect(result.facts.every((fact) => fact.state !== "ACCEPTED")).toBe(true);
    expect(result.policyDecisions.length).toBe(result.facts.length);
  });

  it("returns UNKNOWN when salary/TDS labels are missing", () => {
    const result = extractAis({
      taxCase: case2026(),
      documentId: "doc-miss",
      pageTexts: SYNTHETIC_AIS_MISSING_AMOUNTS,
    });
    expect(result.facts.find((fact) => fact.kind === "SALARY_GROSS")?.value.type).toBe("UNKNOWN");
    expect(result.facts.find((fact) => fact.kind === "TDS")?.value.type).toBe("UNKNOWN");
  });

  it("skips interest and dividend instead of inventing kinds", () => {
    const result = extractAis({
      taxCase: case2026(),
      documentId: "doc-int",
      pageTexts: SYNTHETIC_AIS_WITH_INTEREST,
    });
    expect(result.facts.some((fact) => fact.kind === "BANK_INTEREST")).toBe(false);
    expect(result.skippedUnsupportedSections).toEqual(expect.arrayContaining(["INTEREST", "DIVIDEND"]));
    expect(result.facts.filter((fact) => fact.kind === "SALARY_GROSS")).toHaveLength(1);
  });

  it("keeps two salary rows as two facts", () => {
    const result = extractAis({
      taxCase: case2026(),
      documentId: "doc-two",
      pageTexts: SYNTHETIC_AIS_TWO_SALARIES,
    });
    expect(result.facts.filter((fact) => fact.kind === "SALARY_GROSS")).toHaveLength(2);
    expect(result.facts.filter((fact) => fact.kind === "TDS")).toHaveLength(2);
    expect(result.facts.filter((fact) => fact.kind === "EMPLOYER")).toHaveLength(2);
  });

  it("does not treat Financial Year as Assessment Year", () => {
    const result = extractAis({
      taxCase: case2026(),
      documentId: "doc-fy",
      pageTexts: SYNTHETIC_AIS_FY_ONLY,
    });
    expect(result.facts.find((fact) => fact.kind === "ASSESSMENT_YEAR")?.value.type).toBe("UNKNOWN");
    expect(result.facts.find((fact) => fact.kind === "SALARY_GROSS")?.value).toEqual({
      type: "MONEY",
      currency: "INR",
      amountMinor: 50_000_000,
    });
  });

  it("does not extract Form 16 or 26AS as AIS", () => {
    const taxCase = case2026();
    expect(extractAis({ taxCase, documentId: "doc-16", pageTexts: SYNTHETIC_FORM16_PAGES }).failure?.failureClass).toBe(
      "NOT_AIS",
    );
    expect(extractAis({ taxCase, documentId: "doc-26", pageTexts: SYNTHETIC_FORM26AS_PAGES }).failure?.failureClass).toBe(
      "NOT_AIS",
    );
  });

  it("records empty and malformed failures without throwing", () => {
    const taxCase = case2026();
    expect(extractAis({ taxCase, documentId: "doc-empty", pageTexts: SYNTHETIC_EMPTY_PAGES }).failure?.failureClass).toBe(
      "EMPTY",
    );
    expect(
      extractAis({ taxCase, documentId: "doc-bad", pageTexts: SYNTHETIC_MALFORMED_PAGES }).failure?.failureClass,
    ).toBe("MALFORMED");
    expect(
      extractAis({ taxCase, documentId: "doc-pw", pageTexts: SYNTHETIC_PASSWORD_PAGES }).failure?.code,
    ).toBe("PASSWORD_PROTECTED");
  });
});

describe("extractAis structured", () => {
  it("parses synthetic JSON and CSV in code", () => {
    const taxCase = case2026();
    const fromJson = extractAis({ taxCase, documentId: "doc-json", jsonText: SYNTHETIC_AIS_JSON });
    const fromCsv = extractAis({ taxCase, documentId: "doc-csv", csvText: SYNTHETIC_AIS_CSV });
    expect(fromJson.classification.documentType).toBe("AIS");
    expect(fromJson.facts.find((fact) => fact.kind === "SALARY_GROSS")?.value).toEqual({
      type: "MONEY",
      currency: "INR",
      amountMinor: 120_000_000,
    });
    expect(fromJson.skippedUnsupportedSections).toContain("INTEREST");
    expect(fromCsv.facts.find((fact) => fact.kind === "TDS")?.value).toEqual({
      type: "MONEY",
      currency: "INR",
      amountMinor: 12_000_000,
    });
  });

  it("records malformed JSON without crashing", () => {
    const result = extractAis({
      taxCase: case2026(),
      documentId: "doc-bad-json",
      jsonText: SYNTHETIC_MALFORMED_JSON,
    });
    expect(result.failure?.failureClass).toBe("MALFORMED");
    expect(result.facts).toEqual([]);
  });
});
