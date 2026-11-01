import { describe, expect, it } from "vitest";
import { createTaxCase } from "@tax-platform/tax-domain";
import { compileItr1 } from "./compile.js";
import { determineITRForm } from "./eligibility.js";
import {
  compileInput,
  engineCalculation,
  expectCode,
  openMaterialConflict,
  salaryCase,
  statedCalculation,
} from "./test-helpers.js";

describe("determineITRForm", () => {
  it("selects ITR-1 for a resident with salary facts and total income within 50 lakh", () => {
    const taxCase = salaryCase(1_200_000);
    const decision = determineITRForm({
      taxCase,
      calculation: engineCalculation(taxCase),
      conflicts: [],
      residentialStatus: "RESIDENT",
    });

    expect(decision.form).toBe("ITR-1");
    expect(typeof decision.reason).toBe("string");
    expect(decision.reason.length).toBeGreaterThan(0);
    expect(decision.reason).not.toMatch(/AAAAA9999A/);
  });

  it("keeps total income of 50,00,000 eligible and 50,00,001 ineligible", () => {
    const atLimit = salaryCase(5_000_000, "NEW_115BAC", "case-limit");
    expect(
      determineITRForm({
        taxCase: atLimit,
        calculation: statedCalculation(atLimit, 5_000_000),
        conflicts: [],
        residentialStatus: "RESIDENT",
      }).form,
    ).toBe("ITR-1");

    const over = salaryCase(5_000_001, "NEW_115BAC", "case-over");
    const overDecision = determineITRForm({
      taxCase: over,
      calculation: statedCalculation(over, 5_000_001),
      conflicts: [],
      residentialStatus: "RESIDENT",
    });
    expect(overDecision.form).toBe("INELIGIBLE");
    expect(overDecision.reason.length).toBeGreaterThan(0);
  });

  it("is ineligible when residential status is missing, RNOR, or NR", () => {
    const taxCase = salaryCase(400_000);
    const calculation = engineCalculation(taxCase);
    const missing = determineITRForm({ taxCase, calculation, conflicts: [] });
    expect(missing.form).toBe("INELIGIBLE");

    expect(
      determineITRForm({
        taxCase,
        calculation,
        conflicts: [],
        residentialStatus: "RNOR",
      }).form,
    ).toBe("INELIGIBLE");
    expect(
      determineITRForm({
        taxCase,
        calculation,
        conflicts: [],
        residentialStatus: "NR",
      }).form,
    ).toBe("INELIGIBLE");
  });

  it("refuses an OPEN MATERIAL conflict", () => {
    const taxCase = salaryCase(400_000);
    const conflict = openMaterialConflict(taxCase);
    expectCode(
      () =>
        determineITRForm({
          taxCase,
          calculation: engineCalculation(taxCase),
          conflicts: [conflict],
          residentialStatus: "RESIDENT",
        }),
      "OPEN_MATERIAL_CONFLICT",
    );
  });

  it("refuses when no calculation is supplied", () => {
    const taxCase = salaryCase(400_000);
    expectCode(
      () =>
        determineITRForm({
          taxCase,
          conflicts: [],
          residentialStatus: "RESIDENT",
        }),
      "NO_CALCULATION",
    );
  });

  it("is ineligible for an assessment year other than 2026-27", () => {
    const taxCase = createTaxCase({
      caseId: "case-other-ay",
      assessmentYear: "2025-26",
      previousYear: "2024-25",
      taxRegime: "NEW_115BAC",
    });
    const decision = determineITRForm({
      taxCase,
      calculation: statedCalculation(taxCase, 400_000),
      conflicts: [],
      residentialStatus: "RESIDENT",
    });
    expect(decision.form).toBe("INELIGIBLE");
  });
});

describe("compile refuses before a payload exists", () => {
  it("refuses compile when calculation is missing", () => {
    const taxCase = salaryCase(400_000);
    expectCode(() => compileItr1(compileInput(taxCase, undefined)), "NO_CALCULATION");
  });
});
