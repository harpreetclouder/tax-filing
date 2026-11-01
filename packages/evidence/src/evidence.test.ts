import { describe, expect, it } from "vitest";
import { createTaxCase, createTaxFact } from "@tax-platform/tax-domain";
import { DomainError } from "./errors.js";
import { createEvidence } from "./evidence.js";
import { safeEvidenceLogFields } from "./logging.js";

describe("createEvidence", () => {
  it("cannot exist without documentId", () => {
    expect(() =>
      createEvidence({
        documentId: "",
        caseId: "case-1",
        method: "rule",
      }),
    ).toThrow(DomainError);
  });

  it("cannot exist without caseId", () => {
    expect(() =>
      createEvidence({
        documentId: "doc-1",
        caseId: "",
        method: "rule",
      }),
    ).toThrow(DomainError);
  });

  it("stores extractedText on Evidence, not on TaxFact", () => {
    const evidence = createEvidence({
      documentId: "doc-1",
      caseId: "case-1",
      method: "rule",
      locator: { pageNumber: 1, extractedText: "[redacted] gross salary label" },
    });
    expect(evidence.documentId).toBe("doc-1");
    expect(evidence.locator.extractedText).toBe("[redacted] gross salary label");
    expect(evidence).not.toHaveProperty("source");

    const taxCase = createTaxCase({
      assessmentYear: "2025-26",
      previousYear: "2024-25",
    });
    const fact = createTaxFact({
      taxCase,
      assessmentYear: "2025-26",
      kind: "SALARY_GROSS",
      category: "INCOME",
      incomeHead: "SALARIES",
      state: "CANDIDATE",
      value: { type: "MONEY", currency: "INR", amountMinor: 100 },
      evidenceIds: [evidence.evidenceId],
    });
    expect(fact).not.toHaveProperty("source");
    expect(fact).not.toHaveProperty("pageNumber");
    expect(fact).not.toHaveProperty("boundingBox");
    expect(fact).not.toHaveProperty("extractedText");
    expect(fact.evidenceIds).toEqual([evidence.evidenceId]);
  });
});

describe("safeEvidenceLogFields", () => {
  it("omits extractedText", () => {
    const evidence = createEvidence({
      documentId: "doc-1",
      caseId: "case-1",
      method: "llm",
      modelVersion: "m1",
      locator: { pageNumber: 1, extractedText: "secret salary line" },
    });
    const payload = JSON.stringify(safeEvidenceLogFields(evidence));
    expect(payload).not.toMatch(/extractedText/i);
    expect(payload).not.toMatch(/secret salary/i);
    expect(payload).toContain(evidence.evidenceId);
    expect(payload).toContain(evidence.documentId);
    expect(payload).toContain(evidence.caseId);
  });
});
