import { describe, expect, it } from "vitest";
import { DomainError } from "./errors.js";
import {
  FACT_CATEGORIES,
  FACT_KINDS,
  INCOME_HEADS,
  type FactKind,
} from "./kinds.js";
import { createTaxCase } from "./tax-case.js";
import { createTaxFact } from "./tax-fact.js";

const AY = "2025-26";

function openCase() {
  return createTaxCase({ assessmentYear: AY, previousYear: "2024-25" });
}

describe("closed catalogs", () => {
  it("exposes first-slice kinds plus BANK_INTEREST", () => {
    expect([...FACT_KINDS].sort()).toEqual(
      ["ASSESSMENT_YEAR", "BANK_INTEREST", "EMPLOYER", "SALARY_GROSS", "TDS"].sort(),
    );
  });

  it("exposes only the five s. 14 income heads", () => {
    expect([...INCOME_HEADS].sort()).toEqual(
      ["CAPITAL_GAINS", "HOUSE_PROPERTY", "OTHER_SOURCES", "PGBP", "SALARIES"].sort(),
    );
  });

  it("exposes only the specified categories", () => {
    expect([...FACT_CATEGORIES].sort()).toEqual(
      ["CASE_METADATA", "INCOME", "PARTY", "TAX_CREDIT"].sort(),
    );
  });
});

describe("kind rules", () => {
  it("rejects an unknown kind at runtime", () => {
    const taxCase = openCase();
    expect(() =>
      createTaxFact({
        taxCase,
        assessmentYear: AY,
        kind: "INTEREST" as FactKind,
        category: "INCOME",
        incomeHead: "OTHER_SOURCES",
        state: "CANDIDATE",
        value: { type: "MONEY", currency: "INR", amountMinor: 100 },
      }),
    ).toThrow(DomainError);
  });

  it("requires SALARY_GROSS to be INCOME with SALARIES", () => {
    const taxCase = openCase();
    expect(() =>
      createTaxFact({
        taxCase,
        assessmentYear: AY,
        kind: "SALARY_GROSS",
        category: "INCOME",
        incomeHead: "HOUSE_PROPERTY",
        state: "CANDIDATE",
        value: { type: "MONEY", currency: "INR", amountMinor: 100 },
      }),
    ).toThrow(DomainError);
  });

  it("rejects TDS with any incomeHead", () => {
    const taxCase = openCase();
    expect(() =>
      createTaxFact({
        taxCase,
        assessmentYear: AY,
        kind: "TDS",
        category: "TAX_CREDIT",
        incomeHead: "SALARIES",
        state: "CANDIDATE",
        value: { type: "MONEY", currency: "INR", amountMinor: 1 },
      }),
    ).toThrow(DomainError);
  });

  it("accepts TDS as TAX_CREDIT with money value", () => {
    const taxCase = openCase();
    const fact = createTaxFact({
      taxCase,
      assessmentYear: AY,
      kind: "TDS",
      category: "TAX_CREDIT",
      state: "CANDIDATE",
      value: { type: "MONEY", currency: "INR", amountMinor: 1 },
    });
    expect(fact.kind).toBe("TDS");
    expect(fact.incomeHead).toBeUndefined();
  });

  it("requires EMPLOYER as PARTY with employer value", () => {
    const taxCase = openCase();
    expect(() =>
      createTaxFact({
        taxCase,
        assessmentYear: AY,
        kind: "EMPLOYER",
        category: "INCOME",
        incomeHead: "SALARIES",
        state: "CANDIDATE",
        value: { type: "EMPLOYER", legalName: "Example Pvt Ltd" },
      }),
    ).toThrow(DomainError);

    const fact = createTaxFact({
      taxCase,
      assessmentYear: AY,
      kind: "EMPLOYER",
      category: "PARTY",
      state: "CANDIDATE",
      value: { type: "EMPLOYER", legalName: "Example Pvt Ltd" },
    });
    expect(fact.category).toBe("PARTY");
  });

  it("requires ASSESSMENT_YEAR as CASE_METADATA", () => {
    const taxCase = openCase();
    const fact = createTaxFact({
      taxCase,
      assessmentYear: AY,
      kind: "ASSESSMENT_YEAR",
      category: "CASE_METADATA",
      state: "CANDIDATE",
      value: { type: "ASSESSMENT_YEAR", year: "2024-25" },
    });
    expect(fact.category).toBe("CASE_METADATA");
    expect(fact.value).toEqual({ type: "ASSESSMENT_YEAR", year: "2024-25" });
  });

  it("rejects a salary fact with an employer value", () => {
    const taxCase = openCase();
    expect(() =>
      createTaxFact({
        taxCase,
        assessmentYear: AY,
        kind: "SALARY_GROSS",
        category: "INCOME",
        incomeHead: "SALARIES",
        state: "CANDIDATE",
        value: { type: "EMPLOYER", legalName: "Example Pvt Ltd" },
      }),
    ).toThrow(DomainError);
  });

  it("requires BANK_INTEREST as INCOME OTHER_SOURCES", () => {
    const taxCase = openCase();
    expect(() =>
      createTaxFact({
        taxCase,
        assessmentYear: AY,
        kind: "BANK_INTEREST",
        category: "INCOME",
        incomeHead: "SALARIES",
        state: "CANDIDATE",
        value: { type: "MONEY", currency: "INR", amountMinor: 100 },
      }),
    ).toThrow(DomainError);

    const fact = createTaxFact({
      taxCase,
      assessmentYear: AY,
      kind: "BANK_INTEREST",
      category: "INCOME",
      incomeHead: "OTHER_SOURCES",
      state: "CANDIDATE",
      value: { type: "MONEY", currency: "INR", amountMinor: 100 },
    });
    expect(fact.incomeHead).toBe("OTHER_SOURCES");
  });
});
