import { describe, expect, it } from "vitest";
import {
  createExtractedFact,
  createTaxCase,
  createTaxFact,
  transitionFact,
  type FactState,
  type TaxCase,
  type TaxFact,
} from "@tax-platform/tax-domain";
import { detectConflicts } from "./detect.js";

const AY = "2026-27";
const PY = "2025-26";

function openCase() {
  return createTaxCase({
    caseId: "case-1",
    assessmentYear: AY,
    previousYear: PY,
  });
}

function salary(
  taxCase: TaxCase,
  input: { factId: string; amountMinor?: number; unknown?: boolean; state?: FactState },
): TaxFact {
  if (input.unknown === true) {
    return createTaxFact({
      taxCase,
      factId: input.factId,
      assessmentYear: AY,
      kind: "SALARY_GROSS",
      category: "INCOME",
      incomeHead: "SALARIES",
      state: "UNKNOWN",
      value: { type: "UNKNOWN" },
    });
  }

  return createExtractedFact({
    taxCase,
    factId: input.factId,
    assessmentYear: AY,
    kind: "SALARY_GROSS",
    category: "INCOME",
    incomeHead: "SALARIES",
    state: input.state ?? "CANDIDATE",
    value: { type: "MONEY", currency: "INR", amountMinor: input.amountMinor ?? 0 },
    evidenceIds: [`ev-${input.factId}`],
  });
}

function tds(
  taxCase: TaxCase,
  input: { factId: string; amountMinor: number },
): TaxFact {
  return createExtractedFact({
    taxCase,
    factId: input.factId,
    assessmentYear: AY,
    kind: "TDS",
    category: "TAX_CREDIT",
    state: "CANDIDATE",
    value: { type: "MONEY", currency: "INR", amountMinor: input.amountMinor },
    evidenceIds: [`ev-${input.factId}`],
  });
}

function moneyAmounts(facts: readonly TaxFact[]): number[] {
  return facts
    .filter((fact) => fact.value.type === "MONEY")
    .map((fact) => (fact.value.type === "MONEY" ? fact.value.amountMinor : 0));
}

describe("detectConflicts", () => {
  it("emits one OPEN conflict when same-key salaries disagree", () => {
    const taxCase = openCase();
    const facts = [
      salary(taxCase, { factId: "sal-a", amountMinor: 1_000_00 }),
      salary(taxCase, { factId: "sal-b", amountMinor: 2_000_00 }),
    ];

    const conflicts = detectConflicts({
      taxCase,
      facts,
      salaryEmployerByFactId: { "sal-a": "emp-1", "sal-b": "emp-1" },
    });

    expect(conflicts).toHaveLength(1);
    expect(conflicts[0]?.state).toBe("OPEN");
    expect(conflicts[0]?.kind).toBe("SALARY_GROSS");
    expect(conflicts[0]?.factIds).toEqual(["sal-a", "sal-b"]);
    expect(conflicts[0]?.resolution).toBeUndefined();
    expect(facts.map((fact) => fact.state)).toEqual(["CANDIDATE", "CANDIDATE"]);
  });

  it("does not merge two employers' salaries", () => {
    const taxCase = openCase();
    const facts = [
      salary(taxCase, { factId: "sal-a", amountMinor: 1_000_00 }),
      salary(taxCase, { factId: "sal-b", amountMinor: 2_000_00 }),
    ];

    const conflicts = detectConflicts({
      taxCase,
      facts,
      salaryEmployerByFactId: { "sal-a": "emp-1", "sal-b": "emp-2" },
    });

    expect(conflicts).toEqual([]);
    expect(facts).toHaveLength(2);
  });

  it("does not emit a conflict when the same key has the same amount", () => {
    const taxCase = openCase();
    const facts = [
      salary(taxCase, { factId: "sal-a", amountMinor: 1_000_00 }),
      salary(taxCase, { factId: "sal-b", amountMinor: 1_000_00 }),
    ];

    const conflicts = detectConflicts({
      taxCase,
      facts,
      salaryEmployerByFactId: { "sal-a": "emp-1", "sal-b": "emp-1" },
    });

    expect(conflicts).toEqual([]);
    expect(facts.map((fact) => [...fact.evidenceIds])).toEqual([["ev-sal-a"], ["ev-sal-b"]]);
  });

  it("emits OPEN when UNKNOWN salary is present against a money amount", () => {
    const taxCase = openCase();
    const facts = [
      salary(taxCase, { factId: "sal-unknown", unknown: true }),
      salary(taxCase, { factId: "sal-money", amountMinor: 1_000_00 }),
    ];

    const conflicts = detectConflicts({ taxCase, facts });

    expect(conflicts).toHaveLength(1);
    expect(conflicts[0]?.state).toBe("OPEN");
    expect(conflicts[0]?.factIds).toEqual(["sal-money", "sal-unknown"]);
  });

  it("treats 0 as a value, so 0 vs UNKNOWN is OPEN", () => {
    const taxCase = openCase();
    const facts = [
      salary(taxCase, { factId: "sal-zero", amountMinor: 0 }),
      salary(taxCase, { factId: "sal-unknown", unknown: true }),
    ];

    const conflicts = detectConflicts({ taxCase, facts });

    expect(conflicts).toHaveLength(1);
    expect(conflicts[0]?.state).toBe("OPEN");
  });

  it("does not average disagreeing amounts or invent a new MONEY value", () => {
    const taxCase = openCase();
    const left = 10_00_000_00;
    const right = 12_00_000_00;
    const facts = [
      salary(taxCase, { factId: "sal-a", amountMinor: left }),
      salary(taxCase, { factId: "sal-b", amountMinor: right }),
    ];

    const conflicts = detectConflicts({ taxCase, facts });
    const after = moneyAmounts(facts);
    const conflictJson = JSON.stringify(conflicts);

    expect(conflicts).toHaveLength(1);
    expect(after).toEqual([left, right]);
    expect(after).not.toContain(11_00_000_00);
    expect(conflictJson).not.toMatch(/amountMinor/);
    expect(conflictJson).not.toContain(String(left));
    expect(conflictJson).not.toContain(String(right));
  });

  it("ignores SUPERSEDED and REJECTED facts", () => {
    const taxCase = openCase();
    const rejected = transitionFact(
      salary(taxCase, { factId: "sal-rejected", amountMinor: 1_000_00 }),
      "REJECTED",
    );
    const superseded = transitionFact(
      salary(taxCase, { factId: "sal-superseded", amountMinor: 2_000_00 }),
      "SUPERSEDED",
    );
    const live = salary(taxCase, { factId: "sal-live", amountMinor: 3_000_00 });

    expect(
      detectConflicts({
        taxCase,
        facts: [rejected, superseded, live],
      }),
    ).toEqual([]);
  });

  it("does not conflict two UNKNOWN values", () => {
    const taxCase = openCase();
    const facts = [
      salary(taxCase, { factId: "sal-a", unknown: true }),
      salary(taxCase, { factId: "sal-b", unknown: true }),
    ];

    expect(detectConflicts({ taxCase, facts })).toEqual([]);
  });

  it("keeps TDS with different TANs in separate keys", () => {
    const taxCase = openCase();
    const facts = [
      tds(taxCase, { factId: "tds-a", amountMinor: 10_00 }),
      tds(taxCase, { factId: "tds-b", amountMinor: 20_00 }),
    ];

    expect(
      detectConflicts({
        taxCase,
        facts,
        tdsTanByFactId: { "tds-a": "AAAA00000A", "tds-b": "BBBB00000B" },
      }),
    ).toEqual([]);
  });
});
