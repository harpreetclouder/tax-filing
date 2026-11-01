import { describe, expect, it } from "vitest";
import {
  createTaxCase,
  createTaxFact,
  DomainError as TaxDomainError,
} from "@tax-platform/tax-domain";
import { DomainError } from "./errors.js";
import { createEvidence } from "./evidence.js";
import { acceptCitedFact, appendCitation, assertCitations } from "./citations.js";

const AY = "2025-26";

function openCase() {
  return createTaxCase({ assessmentYear: AY, previousYear: "2024-25" });
}

function salaryCandidate(
  taxCase: ReturnType<typeof openCase>,
  evidenceIds: readonly string[] = [],
) {
  return createTaxFact({
    taxCase,
    assessmentYear: AY,
    kind: "SALARY_GROSS",
    category: "INCOME",
    incomeHead: "SALARIES",
    state: "CANDIDATE",
    value: { type: "MONEY", currency: "INR", amountMinor: 100 },
    evidenceIds,
  });
}

describe("assertCitations", () => {
  it("rejects a dangling evidenceId", () => {
    const taxCase = openCase();
    const fact = salaryCandidate(taxCase, ["missing-ev"]);
    expect(() => assertCitations(fact, [])).toThrow(DomainError);
    try {
      assertCitations(fact, []);
    } catch (error) {
      expect(error).toBeInstanceOf(DomainError);
      expect((error as DomainError).code).toBe("CITATION_MISSING");
      expect(String(error)).not.toMatch(/extractedText/i);
    }
  });

  it("rejects Evidence from another case", () => {
    const taxCase = openCase();
    const foreign = createEvidence({
      documentId: "doc-1",
      caseId: "other-case",
      method: "rule",
      locator: { pageNumber: 1, extractedText: "[redacted]" },
    });
    const fact = salaryCandidate(taxCase, [foreign.evidenceId]);
    expect(() => assertCitations(fact, [foreign])).toThrow(DomainError);
  });
});

describe("appendCitation", () => {
  it("lets one salary fact cite two documents without dropping the first", () => {
    const taxCase = openCase();
    const fromForm16 = createEvidence({
      documentId: "form16",
      caseId: taxCase.caseId,
      method: "rule",
      locator: { pageNumber: 1, extractedText: "[redacted]" },
    });
    const fromAis = createEvidence({
      documentId: "ais",
      caseId: taxCase.caseId,
      method: "rule",
      locator: { pageNumber: 1, extractedText: "[redacted]" },
    });
    const fact = salaryCandidate(taxCase, [fromForm16.evidenceId]);
    const cited = appendCitation(fact, fromAis);
    expect(cited.evidenceIds).toEqual([fromForm16.evidenceId, fromAis.evidenceId]);
    expect(cited.factId).toBe(fact.factId);
    assertCitations(cited, [fromForm16, fromAis]);
  });
});

describe("acceptCitedFact", () => {
  it("cannot ACCEPTED salary with empty evidenceIds", () => {
    const taxCase = openCase();
    const fact = salaryCandidate(taxCase);
    expect(() => acceptCitedFact(fact, [])).toThrow(TaxDomainError);
  });

  it("cannot ACCEPTED TDS with a broken citation", () => {
    const taxCase = openCase();
    const fact = createTaxFact({
      taxCase,
      assessmentYear: AY,
      kind: "TDS",
      category: "TAX_CREDIT",
      state: "CANDIDATE",
      value: { type: "MONEY", currency: "INR", amountMinor: 1 },
      evidenceIds: ["ghost"],
    });
    expect(() => acceptCitedFact(fact, [])).toThrow(DomainError);
  });

  it("accepts salary when citations resolve", () => {
    const taxCase = openCase();
    const evidence = createEvidence({
      documentId: "doc-1",
      caseId: taxCase.caseId,
      method: "rule",
      locator: { pageNumber: 1, extractedText: "[redacted]" },
    });
    const fact = salaryCandidate(taxCase, [evidence.evidenceId]);
    const accepted = acceptCitedFact(fact, [evidence]);
    expect(accepted.state).toBe("ACCEPTED");
    expect(accepted.evidenceIds).toEqual([evidence.evidenceId]);
  });
});
