import { describe, expect, it } from "vitest";
import { createTaxCase } from "@tax-platform/tax-domain";
import { extractForm26As } from "./extract.js";
import {
  SYNTHETIC_AIS_PAGES,
  SYNTHETIC_EMPTY_PAGES,
  SYNTHETIC_FORM16_PAGES,
  SYNTHETIC_FORM26AS_MISSING_TDS,
  SYNTHETIC_FORM26AS_PAGES,
  SYNTHETIC_FORM26AS_TAN_ONLY,
  SYNTHETIC_FORM26AS_TOTAL_ONLY,
  SYNTHETIC_FORM26AS_TWO_ROWS,
  SYNTHETIC_FORM26AS_WITH_TCS,
  SYNTHETIC_FORM26AS_ZERO_TDS,
  SYNTHETIC_MALFORMED_PAGES,
} from "./fixtures.js";
import { parseLabeledInrToPaise } from "./amount-parse.js";

function case2026() {
  return createTaxCase({
    caseId: "case-26as-1",
    assessmentYear: "2026-27",
    previousYear: "2025-26",
  });
}

describe("parseLabeledInrToPaise", () => {
  it("parses zero and grouped rupees", () => {
    expect(parseLabeledInrToPaise("0")).toBe(0);
    expect(parseLabeledInrToPaise("50,000")).toBe(5_000_000);
  });
});

describe("extractForm26As", () => {
  it("extracts labeled TDS, AY, and deductor", () => {
    const result = extractForm26As({
      taxCase: case2026(),
      documentId: "doc-26-1",
      pageTexts: SYNTHETIC_FORM26AS_PAGES,
    });
    expect(result.classification.documentType).toBe("FORM_26AS");
    const tds = result.facts.filter((fact) => fact.kind === "TDS");
    expect(tds).toHaveLength(1);
    expect(tds[0]?.value).toEqual({ type: "MONEY", currency: "INR", amountMinor: 5_000_000 });
    expect(result.facts.find((fact) => fact.kind === "ASSESSMENT_YEAR")?.value).toEqual({
      type: "ASSESSMENT_YEAR",
      year: "2026-27",
    });
    expect(result.facts.find((fact) => fact.kind === "EMPLOYER")?.value).toEqual({
      type: "EMPLOYER",
      legalName: "Synthetic Deductor",
      tan: "AAAA12345B",
    });
    expect(result.facts.every((fact) => fact.state !== "ACCEPTED")).toBe(true);
    expect(result.policyDecisions).toHaveLength(result.facts.length);
  });

  it("keeps salary and other TDS as separate facts and does not emit the total", () => {
    const result = extractForm26As({
      taxCase: case2026(),
      documentId: "doc-rows",
      pageTexts: SYNTHETIC_FORM26AS_TWO_ROWS,
    });
    const tds = result.facts.filter((fact) => fact.kind === "TDS" && fact.value.type === "MONEY");
    expect(tds).toHaveLength(2);
    expect(tds.map((fact) => fact.value.type === "MONEY" && fact.value.amountMinor)).toEqual([
      3_000_000, 2_000_000,
    ]);
    expect(result.tdsRowCount).toBe(2);
    expect(tds.some((fact) => fact.value.type === "MONEY" && fact.value.amountMinor === 5_000_000)).toBe(false);
  });

  it("uses a labeled total only when it is the only TDS figure", () => {
    const result = extractForm26As({
      taxCase: case2026(),
      documentId: "doc-total",
      pageTexts: SYNTHETIC_FORM26AS_TOTAL_ONLY,
    });
    expect(result.facts.filter((fact) => fact.kind === "TDS")).toHaveLength(1);
    expect(result.facts.find((fact) => fact.kind === "TDS")?.value).toEqual({
      type: "MONEY",
      currency: "INR",
      amountMinor: 5_000_000,
    });
  });

  it("treats missing TDS as UNKNOWN and zero as 0", () => {
    const missing = extractForm26As({
      taxCase: case2026(),
      documentId: "doc-miss",
      pageTexts: SYNTHETIC_FORM26AS_MISSING_TDS,
    });
    expect(missing.facts.find((fact) => fact.kind === "TDS")?.value.type).toBe("UNKNOWN");
    const zero = extractForm26As({
      taxCase: case2026(),
      documentId: "doc-zero",
      pageTexts: SYNTHETIC_FORM26AS_ZERO_TDS,
    });
    expect(zero.facts.find((fact) => fact.kind === "TDS")?.value).toEqual({
      type: "MONEY",
      currency: "INR",
      amountMinor: 0,
    });
  });

  it("keeps TAN without amount as employer only", () => {
    const result = extractForm26As({
      taxCase: case2026(),
      documentId: "doc-tan",
      pageTexts: SYNTHETIC_FORM26AS_TAN_ONLY,
    });
    expect(result.facts.find((fact) => fact.kind === "TDS")?.value.type).toBe("UNKNOWN");
    expect(result.facts.find((fact) => fact.kind === "EMPLOYER")?.value).toEqual({
      type: "EMPLOYER",
      legalName: "Synthetic Deductor",
      tan: "AAAA12345B",
    });
  });

  it("skips TCS, challan, and advance tax", () => {
    const result = extractForm26As({
      taxCase: case2026(),
      documentId: "doc-tcs",
      pageTexts: SYNTHETIC_FORM26AS_WITH_TCS,
    });
    expect(result.facts.filter((fact) => fact.kind === "TDS")).toHaveLength(1);
    expect(result.skippedUnsupportedSections).toEqual(expect.arrayContaining(["TCS", "CHALLAN", "ADVANCE_TAX"]));
  });

  it("does not extract Form 16 or AIS as 26AS", () => {
    const taxCase = case2026();
    expect(extractForm26As({ taxCase, documentId: "doc-16", pageTexts: SYNTHETIC_FORM16_PAGES }).failure?.failureClass).toBe(
      "NOT_FORM_26AS",
    );
    expect(extractForm26As({ taxCase, documentId: "doc-ais", pageTexts: SYNTHETIC_AIS_PAGES }).failure?.failureClass).toBe(
      "NOT_FORM_26AS",
    );
  });

  it("records empty and malformed failures", () => {
    const taxCase = case2026();
    expect(extractForm26As({ taxCase, documentId: "doc-e", pageTexts: SYNTHETIC_EMPTY_PAGES }).failure?.failureClass).toBe(
      "EMPTY",
    );
    expect(
      extractForm26As({ taxCase, documentId: "doc-m", pageTexts: SYNTHETIC_MALFORMED_PAGES }).failure?.failureClass,
    ).toBe("MALFORMED");
  });
});
