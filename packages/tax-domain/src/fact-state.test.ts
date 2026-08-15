import { describe, expect, it } from "vitest";
import { DomainError } from "./errors.js";
import { createTaxCase } from "./tax-case.js";
import { addFact, createExtractedFact, createTaxFact, replaceFact, supersedeFact, transitionFact } from "./tax-fact.js";
import { FACT_STATES } from "./fact-state.js";

function openCase() {
  return createTaxCase({ assessmentYear: "2025-26", previousYear: "2024-25" });
}

function salaryFact(taxCase: ReturnType<typeof openCase>, state: "CANDIDATE" | "NEEDS_REVIEW" | "UNKNOWN" = "CANDIDATE") {
  return createTaxFact({
    taxCase,
    assessmentYear: taxCase.assessmentYear,
    kind: "SALARY_GROSS",
    category: "INCOME",
    incomeHead: "SALARIES",
    state,
    value:
      state === "UNKNOWN"
        ? { type: "UNKNOWN" }
        : { type: "MONEY", currency: "INR", amountMinor: 100 },
  });
}

describe("FACT_STATES", () => {
  it("is the closed fact-state set", () => {
    expect([...FACT_STATES].sort()).toEqual(
      ["ACCEPTED", "CANDIDATE", "NEEDS_REVIEW", "REJECTED", "SUPERSEDED", "UNKNOWN"].sort(),
    );
  });
});

describe("transitionFact", () => {
  it("lets a candidate become ACCEPTED only with evidence", () => {
    const taxCase = openCase();
    const fact = salaryFact(taxCase);
    expect(() => transitionFact(fact, "ACCEPTED")).toThrow(DomainError);

    const accepted = transitionFact(fact, "ACCEPTED", { evidenceIds: ["ev-1"] });
    expect(accepted.state).toBe("ACCEPTED");
    expect(accepted.evidenceIds).toEqual(["ev-1"]);
    expect(accepted.value).toEqual(fact.value);
    expect(accepted.factId).toBe(fact.factId);
  });

  it("does not let UNKNOWN become ACCEPTED", () => {
    const taxCase = openCase();
    const fact = salaryFact(taxCase, "UNKNOWN");
    expect(() => transitionFact(fact, "ACCEPTED", { evidenceIds: ["ev-1"] })).toThrow(DomainError);
  });

  it("rejects illegal moves including from SUPERSEDED and REJECTED", () => {
    const taxCase = openCase();
    const rejected = transitionFact(salaryFact(taxCase), "REJECTED");
    expect(rejected.state).toBe("REJECTED");
    expect(() => transitionFact(rejected, "ACCEPTED", { evidenceIds: ["ev-1"] })).toThrow(DomainError);

    const superseded = transitionFact(salaryFact(taxCase), "SUPERSEDED");
    expect(() => transitionFact(superseded, "CANDIDATE")).toThrow(DomainError);
  });

  it("allows NEEDS_REVIEW back to CANDIDATE", () => {
    const taxCase = openCase();
    const reviewed = transitionFact(salaryFact(taxCase), "NEEDS_REVIEW");
    expect(transitionFact(reviewed, "CANDIDATE").state).toBe("CANDIDATE");
  });
});

describe("create and extraction", () => {
  it("does not let extraction create ACCEPTED facts", () => {
    const taxCase = openCase();
    expect(() =>
      createExtractedFact({
        taxCase,
        assessmentYear: taxCase.assessmentYear,
        kind: "SALARY_GROSS",
        category: "INCOME",
        incomeHead: "SALARIES",
        state: "ACCEPTED",
        value: { type: "MONEY", currency: "INR", amountMinor: 100 },
        evidenceIds: ["ev-1"],
      }),
    ).toThrow(DomainError);
  });

  it("does not let non-extraction create ACCEPTED salary without evidence", () => {
    const taxCase = openCase();
    expect(() =>
      createTaxFact({
        taxCase,
        assessmentYear: taxCase.assessmentYear,
        kind: "SALARY_GROSS",
        category: "INCOME",
        incomeHead: "SALARIES",
        state: "ACCEPTED",
        value: { type: "MONEY", currency: "INR", amountMinor: 100 },
      }),
    ).toThrow(DomainError);
  });
});

describe("supersedeFact", () => {
  it("retains the old fact as SUPERSEDED and adds the replacement", () => {
    const taxCase = openCase();
    const first = salaryFact(taxCase);
    const second = salaryFact(taxCase);
    const withFirst = addFact(taxCase, first);
    const updated = supersedeFact(withFirst, first.factId, second);
    expect(updated.facts).toHaveLength(2);
    expect(updated.facts.find((f) => f.factId === first.factId)?.state).toBe("SUPERSEDED");
    expect(updated.facts.find((f) => f.factId === second.factId)?.state).toBe("CANDIDATE");
    expect(updated.facts.find((f) => f.factId === first.factId)?.value).toEqual(first.value);
  });
});

describe("replaceFact", () => {
  it("replaces a fact on the case by factId", () => {
    const taxCase = openCase();
    const fact = salaryFact(taxCase);
    const withFact = addFact(taxCase, fact);
    const rejected = transitionFact(fact, "REJECTED");
    const updated = replaceFact(withFact, rejected);
    expect(updated.facts).toHaveLength(1);
    expect(updated.facts[0]?.state).toBe("REJECTED");
  });
});
