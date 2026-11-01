import { describe, expect, it } from "vitest";
import { createExtractedFact, createTaxCase, type TaxCase, type TaxFact } from "@tax-platform/tax-domain";
import * as reconciliation from "./index.js";
import { createConflict } from "./conflict.js";
import { DomainError } from "./errors.js";
import { detectConflicts } from "./detect.js";
import { resolveConflict } from "./resolve.js";
import { assertNoOpenMaterialConflicts } from "./tax-engine-gate.js";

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

function interest(taxCase: TaxCase, factId: string, amountMinor: number): TaxFact {
  return createExtractedFact({
    taxCase,
    factId,
    assessmentYear: AY,
    kind: "BANK_INTEREST",
    category: "INCOME",
    incomeHead: "OTHER_SOURCES",
    state: "CANDIDATE",
    value: { type: "MONEY", currency: "INR", amountMinor },
    evidenceIds: [`ev-${factId}`],
  });
}

describe("assertNoOpenMaterialConflicts", () => {
  it("throws when an OPEN salary conflict is present", () => {
    const taxCase = openCase();
    const facts = [salary(taxCase, "sal-a", 1_000_00), salary(taxCase, "sal-b", 2_000_00)];
    const conflicts = detectConflicts({ taxCase, facts });

    expect(() => assertNoOpenMaterialConflicts(conflicts)).toThrow(DomainError);
    try {
      assertNoOpenMaterialConflicts(conflicts);
    } catch (error) {
      expect(error).toBeInstanceOf(DomainError);
      expect((error as DomainError).code).toBe("OPEN_MATERIAL_CONFLICT");
      expect((error as DomainError).message).not.toMatch(/amountMinor/i);
      expect((error as DomainError).message).not.toContain("100000");
      expect((error as DomainError).message).not.toContain("200000");
    }
  });

  it("passes after the material conflict is RESOLVED", () => {
    const taxCase = openCase();
    const facts = [salary(taxCase, "sal-a", 1_000_00), salary(taxCase, "sal-b", 2_000_00)];
    const [conflict] = detectConflicts({ taxCase, facts });
    if (conflict === undefined) {
      throw new Error("expected an OPEN conflict");
    }

    const resolved = resolveConflict({
      conflict,
      facts,
      taxCase,
      acceptedFactId: "sal-a",
      loserDisposition: "REJECTED",
    });

    expect(() => assertNoOpenMaterialConflicts([resolved.conflict])).not.toThrow();
  });

  it("does not block an OPEN non-material kind", () => {
    const taxCase = openCase();
    const facts = [interest(taxCase, "int-a", 1_00), interest(taxCase, "int-b", 2_00)];
    const conflicts = detectConflicts({ taxCase, facts });

    expect(conflicts).toHaveLength(1);
    expect(conflicts[0]?.kind).toBe("BANK_INTEREST");
    expect(() => assertNoOpenMaterialConflicts(conflicts)).not.toThrow();
  });

  it("does not export calculateTax", () => {
    expect(Object.keys(reconciliation)).not.toContain("calculateTax");
    expect("calculateTax" in reconciliation).toBe(false);
    expect(
      createConflict({
        taxCase: openCase(),
        kind: "SALARY_GROSS",
        factIds: ["a", "b"],
      }).kind,
    ).toBe("SALARY_GROSS");
  });
});
