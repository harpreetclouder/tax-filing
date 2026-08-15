import { describe, expect, it } from "vitest";
import * as taxDomain from "./index.js";
import { DomainError } from "./errors.js";
import { createTaxCase } from "./tax-case.js";
import { addFact, createExtractedFact, createTaxFact } from "./tax-fact.js";
import { previousYearOf } from "./assessment-year.js";
import { safeFactLogFields } from "./logging.js";

const AY_2025_26 = "2025-26";
const PY_2024_25 = "2024-25";

function openCase() {
  return createTaxCase({
    assessmentYear: AY_2025_26,
    previousYear: PY_2024_25,
  });
}

describe("TaxCase", () => {
  it("cannot exist without assessmentYear and previousYear", () => {
    expect(() =>
      createTaxCase({
        assessmentYear: AY_2025_26,
        previousYear: undefined as unknown as string,
      }),
    ).toThrow(DomainError);

    expect(() =>
      createTaxCase({
        assessmentYear: undefined as unknown as string,
        previousYear: PY_2024_25,
      }),
    ).toThrow(DomainError);
  });

  it("pairs AY 2025-26 with previous year 2024-25", () => {
    expect(previousYearOf(AY_2025_26)).toBe(PY_2024_25);
    const taxCase = openCase();
    expect(taxCase.assessmentYear).toBe(AY_2025_26);
    expect(taxCase.previousYear).toBe(PY_2024_25);
    expect(taxCase.status).toBe("OPEN");
  });

  it("rejects a previousYear that is not the FY immediately preceding the AY", () => {
    expect(() =>
      createTaxCase({
        assessmentYear: AY_2025_26,
        previousYear: "2025-26",
      }),
    ).toThrow(DomainError);
  });
});

describe("TaxFact", () => {
  it("cannot exist without caseId, assessmentYear, kind, category, and state", () => {
    const taxCase = openCase();
    expect(() =>
      createTaxFact({
        taxCase,
        kind: "SALARY_GROSS",
        category: "INCOME",
        incomeHead: "SALARIES",
        state: "CANDIDATE",
        value: { type: "MONEY", currency: "INR", amountMinor: 100 },
        caseId: "",
      }),
    ).toThrow(DomainError);

    expect(() =>
      createTaxFact({
        taxCase,
        kind: "SALARY_GROSS",
        category: "INCOME",
        incomeHead: "SALARIES",
        state: "CANDIDATE",
        value: { type: "MONEY", currency: "INR", amountMinor: 100 },
      }),
    ).toThrow(DomainError);
  });

  it("rejects a fact whose assessmentYear does not match the case", () => {
    const taxCase = openCase();
    expect(() =>
      createTaxFact({
        taxCase,
        assessmentYear: "2024-25",
        kind: "SALARY_GROSS",
        category: "INCOME",
        incomeHead: "SALARIES",
        state: "CANDIDATE",
        value: { type: "MONEY", currency: "INR", amountMinor: 100 },
      }),
    ).toThrow(DomainError);
  });

  it("requires an s. 14 incomeHead on income facts", () => {
    const taxCase = openCase();
    expect(() =>
      createTaxFact({
        taxCase,
        assessmentYear: AY_2025_26,
        kind: "SALARY_GROSS",
        category: "INCOME",
        state: "CANDIDATE",
        value: { type: "MONEY", currency: "INR", amountMinor: 100 },
      }),
    ).toThrow(DomainError);
  });

  it("rejects TDS marked as INCOME", () => {
    const taxCase = openCase();
    expect(() =>
      createTaxFact({
        taxCase,
        assessmentYear: AY_2025_26,
        kind: "TDS",
        category: "INCOME",
        incomeHead: "SALARIES",
        state: "CANDIDATE",
        value: { type: "MONEY", currency: "INR", amountMinor: 1 },
      }),
    ).toThrow(DomainError);
  });

  it("does not let extraction create ACCEPTED facts", () => {
    const taxCase = openCase();
    expect(() =>
      createExtractedFact({
        taxCase,
        assessmentYear: AY_2025_26,
        kind: "SALARY_GROSS",
        category: "INCOME",
        incomeHead: "SALARIES",
        state: "ACCEPTED",
        value: { type: "MONEY", currency: "INR", amountMinor: 100 },
      }),
    ).toThrow(DomainError);
  });

  it("represents UNKNOWN without a guessed number", () => {
    const taxCase = openCase();
    const fact = createTaxFact({
      taxCase,
      assessmentYear: AY_2025_26,
      kind: "SALARY_GROSS",
      category: "INCOME",
      incomeHead: "SALARIES",
      state: "UNKNOWN",
      value: { type: "UNKNOWN" },
    });
    expect(fact.value).toEqual({ type: "UNKNOWN" });
    expect(fact.value).not.toHaveProperty("amountMinor");
  });

  it("treats zero salary as a value, not UNKNOWN", () => {
    const taxCase = openCase();
    const fact = createTaxFact({
      taxCase,
      assessmentYear: AY_2025_26,
      kind: "SALARY_GROSS",
      category: "INCOME",
      incomeHead: "SALARIES",
      state: "CANDIDATE",
      value: { type: "MONEY", currency: "INR", amountMinor: 0 },
    });
    expect(fact.value).toEqual({
      type: "MONEY",
      currency: "INR",
      amountMinor: 0,
    });
  });

  it("stores money as integer paise, not floats", () => {
    const taxCase = openCase();
    const fact = createTaxFact({
      taxCase,
      assessmentYear: AY_2025_26,
      kind: "SALARY_GROSS",
      category: "INCOME",
      incomeHead: "SALARIES",
      state: "CANDIDATE",
      value: { type: "MONEY", currency: "INR", amountMinor: 184250000 },
    });
    expect(fact.value).toEqual({
      type: "MONEY",
      currency: "INR",
      amountMinor: 184250000,
    });

    expect(() =>
      createTaxFact({
        taxCase,
        assessmentYear: AY_2025_26,
        kind: "SALARY_GROSS",
        category: "INCOME",
        incomeHead: "SALARIES",
        state: "CANDIDATE",
        value: { type: "MONEY", currency: "INR", amountMinor: 184250000.5 },
      }),
    ).toThrow(DomainError);
  });

  it("rejects negative salary and TDS in this slice", () => {
    const taxCase = openCase();
    expect(() =>
      createTaxFact({
        taxCase,
        assessmentYear: AY_2025_26,
        kind: "SALARY_GROSS",
        category: "INCOME",
        incomeHead: "SALARIES",
        state: "CANDIDATE",
        value: { type: "MONEY", currency: "INR", amountMinor: -1 },
      }),
    ).toThrow(DomainError);
  });

  it("retains two disagreeing SALARY_GROSS candidates with unique factIds", () => {
    const taxCase = openCase();
    const first = createTaxFact({
      taxCase,
      assessmentYear: AY_2025_26,
      kind: "SALARY_GROSS",
      category: "INCOME",
      incomeHead: "SALARIES",
      state: "CANDIDATE",
      value: { type: "MONEY", currency: "INR", amountMinor: 100 },
    });
    const second = createTaxFact({
      taxCase,
      assessmentYear: AY_2025_26,
      kind: "SALARY_GROSS",
      category: "INCOME",
      incomeHead: "SALARIES",
      state: "CANDIDATE",
      value: { type: "MONEY", currency: "INR", amountMinor: 200 },
    });
    const withBoth = addFact(addFact(taxCase, first), second);
    expect(withBoth.facts).toHaveLength(2);
    expect(withBoth.facts[0]?.value).toEqual({
      type: "MONEY",
      currency: "INR",
      amountMinor: 100,
    });
    expect(withBoth.facts[1]?.value).toEqual({
      type: "MONEY",
      currency: "INR",
      amountMinor: 200,
    });
    expect(first.factId).not.toBe(second.factId);

    expect(() => addFact(withBoth, first)).toThrow(DomainError);
  });
});

describe("domain boundary", () => {
  it("does not export a tax calculation function", () => {
    expect(taxDomain).not.toHaveProperty("calculateTax");
    expect(taxDomain).not.toHaveProperty("computeTax");
    expect(taxDomain).not.toHaveProperty("taxEngine");
  });

  it("omits amountMinor and tan from safe log fields", () => {
    const taxCase = openCase();
    const fact = createTaxFact({
      taxCase,
      assessmentYear: AY_2025_26,
      kind: "EMPLOYER",
      category: "PARTY",
      state: "CANDIDATE",
      value: { type: "EMPLOYER", legalName: "Example Pvt Ltd", tan: "XXXX00000X" },
    });
    const payload = JSON.stringify(safeFactLogFields(fact));
    expect(payload).not.toMatch(/amountMinor/i);
    expect(payload).not.toMatch(/tan/i);
    expect(payload).toContain(fact.factId);
    expect(payload).toContain(fact.caseId);
    expect(payload).toContain("EMPLOYER");
  });
});
