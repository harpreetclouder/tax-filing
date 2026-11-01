import { describe, expect, it } from "vitest";
import {
  createExtractedFact,
  createTaxCase,
  createTaxFact,
  type TaxCase,
  type TaxFact,
} from "@tax-platform/tax-domain";
import { detectConflicts } from "./detect.js";
import { safeConflictLogFields } from "./logging.js";

const AY = "2026-27";
const PY = "2025-26";

function openCase() {
  return createTaxCase({
    caseId: "case-1",
    assessmentYear: AY,
    previousYear: PY,
  });
}

function salary(taxCase: TaxCase, factId: string, amountMinor: number): TaxFact {
  return createExtractedFact({
    taxCase,
    factId,
    assessmentYear: AY,
    kind: "SALARY_GROSS",
    category: "INCOME",
    incomeHead: "SALARIES",
    state: "CANDIDATE",
    value: { type: "MONEY", currency: "INR", amountMinor },
    evidenceIds: [`ev-${factId}`],
  });
}

describe("safeConflictLogFields", () => {
  it("omits amountMinor, TAN, and extractedText", () => {
    const taxCase = openCase();
    const employer = createTaxFact({
      taxCase,
      factId: "emp-1",
      assessmentYear: AY,
      kind: "EMPLOYER",
      category: "PARTY",
      state: "CANDIDATE",
      value: { type: "EMPLOYER", legalName: "Synthetic Employer", tan: "AAAA00000A" },
    });
    const facts = [
      employer,
      salary(taxCase, "sal-a", 98_76_54_321),
      salary(taxCase, "sal-b", 12_34_56_789),
    ];
    const [conflict] = detectConflicts({
      taxCase,
      facts,
      salaryEmployerByFactId: { "sal-a": "emp-1", "sal-b": "emp-1" },
      tdsTanByFactId: { "sal-a": "AAAA00000A" },
    });
    if (conflict === undefined) {
      throw new Error("expected an OPEN conflict");
    }

    const payload = JSON.stringify(safeConflictLogFields(conflict));

    expect(payload).toContain("case-1");
    expect(payload).toContain(conflict.conflictId);
    expect(payload).toContain("SALARY_GROSS");
    expect(payload).toContain("OPEN");
    expect(payload).toContain('"factCount":2');
    expect(payload).not.toMatch(/amountMinor/i);
    expect(payload).not.toMatch(/\bTAN\b/i);
    expect(payload).not.toMatch(/extractedText/i);
    expect(payload).not.toContain("AAAA00000A");
    expect(payload).not.toContain("987654321");
    expect(payload).not.toContain("123456789");
    expect(payload).not.toContain("Synthetic Employer");
  });
});
