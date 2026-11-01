import { describe, expect, it } from "vitest";
import { createTaxCase } from "@tax-platform/tax-domain";
import { classifyInterestByRules } from "./classify.js";
import { extractBankInterest } from "./extract.js";
import {
  SYNTHETIC_FORM16_PAGES,
  SYNTHETIC_INTEREST_CSV,
  SYNTHETIC_INTEREST_PAGES,
  SYNTHETIC_STATEMENT_NO_INTEREST,
} from "./fixtures.js";
import { safeInterestLogFields } from "./logging.js";

function case2026() {
  return createTaxCase({
    caseId: "case-int-1",
    assessmentYear: "2026-27",
    previousYear: "2025-26",
  });
}

describe("classifyInterestByRules", () => {
  it("classifies an interest certificate", () => {
    expect(classifyInterestByRules({ documentId: "doc-i", pageTexts: SYNTHETIC_INTEREST_PAGES }).documentType).toBe(
      "INTEREST_CERTIFICATE",
    );
  });

  it("does not treat a statement or Form 16 as a certificate", () => {
    expect(
      classifyInterestByRules({ documentId: "doc-s", pageTexts: SYNTHETIC_STATEMENT_NO_INTEREST }).documentType,
    ).toBe("UNKNOWN");
    expect(classifyInterestByRules({ documentId: "doc-16", pageTexts: SYNTHETIC_FORM16_PAGES }).documentType).toBe(
      "UNKNOWN",
    );
  });
});

describe("extractBankInterest", () => {
  it("extracts labeled interest as paise candidates", () => {
    const result = extractBankInterest({
      taxCase: case2026(),
      documentId: "doc-i",
      pageTexts: SYNTHETIC_INTEREST_PAGES,
    });
    const interest = result.facts.find((fact) => fact.kind === "BANK_INTEREST");
    expect(interest?.value).toEqual({ type: "MONEY", currency: "INR", amountMinor: 5_000_000 });
    expect(interest?.state).not.toBe("ACCEPTED");
    expect(JSON.stringify(interest)).not.toMatch(/\d{9,18}/);
  });

  it("does not invent interest from an unlabeled statement", () => {
    const result = extractBankInterest({
      taxCase: case2026(),
      documentId: "doc-s",
      pageTexts: SYNTHETIC_STATEMENT_NO_INTEREST,
    });
    expect(result.failure?.failureClass).toBe("NOT_INTEREST_CERTIFICATE");
    expect(result.facts).toEqual([]);
  });

  it("parses certificate-shaped CSV in code", () => {
    const result = extractBankInterest({
      taxCase: case2026(),
      documentId: "doc-csv",
      csvText: SYNTHETIC_INTEREST_CSV,
    });
    expect(result.parsePath).toBe("csv");
    expect(result.facts.find((fact) => fact.kind === "BANK_INTEREST")?.value).toEqual({
      type: "MONEY",
      currency: "INR",
      amountMinor: 5_000_000,
    });
  });

  it("omits account numbers and amounts from logs", () => {
    const taxCase = case2026();
    const result = extractBankInterest({
      taxCase,
      documentId: "doc-i",
      pageTexts: SYNTHETIC_INTEREST_PAGES,
    });
    const blob = JSON.stringify(safeInterestLogFields(result, taxCase.caseId));
    expect(blob).not.toContain("XXXX1234");
    expect(blob).not.toContain("50,000");
    expect(blob).not.toMatch(/1000000001|AAAA0000001/);
    expect(blob).toContain("pages");
    expect(blob).toContain(taxCase.caseId);
  });
});
