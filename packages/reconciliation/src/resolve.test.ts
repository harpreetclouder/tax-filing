import { describe, expect, it } from "vitest";
import {
  createExtractedFact,
  createTaxCase,
  type TaxCase,
  type TaxFact,
} from "@tax-platform/tax-domain";
import { DomainError } from "./errors.js";
import { detectConflicts } from "./detect.js";
import { resolveConflict } from "./resolve.js";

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

describe("resolveConflict", () => {
  it("keeps the winner off ACCEPTED and marks losers REJECTED via 001 transitions", () => {
    const taxCase = openCase();
    const facts = [salary(taxCase, "sal-a", 1_000_00), salary(taxCase, "sal-b", 2_000_00)];
    const [conflict] = detectConflicts({ taxCase, facts });
    if (conflict === undefined) {
      throw new Error("expected an OPEN conflict");
    }

    const result = resolveConflict({
      conflict,
      facts,
      taxCase,
      acceptedFactId: "sal-a",
      loserDisposition: "REJECTED",
    });

    const winner = result.facts.find((fact) => fact.factId === "sal-a");
    const loser = result.facts.find((fact) => fact.factId === "sal-b");

    expect(result.conflict.state).toBe("RESOLVED");
    expect(result.conflict.resolution?.resolvedBy).toBe("taxpayer");
    expect(result.conflict.resolution?.acceptedFactId).toBe("sal-a");
    expect(result.conflict.resolution?.rejectedOrSupersededFactIds).toEqual(["sal-b"]);
    expect(winner?.state).toBe("CANDIDATE");
    expect(winner?.state).not.toBe("ACCEPTED");
    expect(loser?.state).toBe("REJECTED");
    expect(winner?.value).toEqual({ type: "MONEY", currency: "INR", amountMinor: 1_000_00 });
    expect(loser?.value).toEqual({ type: "MONEY", currency: "INR", amountMinor: 2_000_00 });
  });

  it("can mark losers SUPERSEDED", () => {
    const taxCase = openCase();
    const facts = [salary(taxCase, "sal-a", 1_000_00), salary(taxCase, "sal-b", 2_000_00)];
    const [conflict] = detectConflicts({ taxCase, facts });
    if (conflict === undefined) {
      throw new Error("expected an OPEN conflict");
    }

    const result = resolveConflict({
      conflict,
      facts,
      taxCase,
      acceptedFactId: "sal-a",
      loserDisposition: "SUPERSEDED",
    });

    expect(result.facts.find((fact) => fact.factId === "sal-a")?.state).toBe("CANDIDATE");
    expect(result.facts.find((fact) => fact.factId === "sal-b")?.state).toBe("SUPERSEDED");
  });

  it("rejects a missing acceptedFactId", () => {
    const taxCase = openCase();
    const facts = [salary(taxCase, "sal-a", 1_000_00), salary(taxCase, "sal-b", 2_000_00)];
    const [conflict] = detectConflicts({ taxCase, facts });
    if (conflict === undefined) {
      throw new Error("expected an OPEN conflict");
    }

    expect(() =>
      resolveConflict({
        conflict,
        facts,
        taxCase,
        acceptedFactId: "sal-missing",
        loserDisposition: "REJECTED",
      }),
    ).toThrow(DomainError);
  });

  it("rejects llm as resolvedBy", () => {
    const taxCase = openCase();
    const facts = [salary(taxCase, "sal-a", 1_000_00), salary(taxCase, "sal-b", 2_000_00)];
    const [conflict] = detectConflicts({ taxCase, facts });
    if (conflict === undefined) {
      throw new Error("expected an OPEN conflict");
    }

    expect(() =>
      resolveConflict({
        conflict,
        facts,
        taxCase,
        acceptedFactId: "sal-a",
        loserDisposition: "REJECTED",
        resolvedBy: "llm",
      }),
    ).toThrow(DomainError);
  });

  it("rejects resolving an already RESOLVED conflict", () => {
    const taxCase = openCase();
    const facts = [salary(taxCase, "sal-a", 1_000_00), salary(taxCase, "sal-b", 2_000_00)];
    const [conflict] = detectConflicts({ taxCase, facts });
    if (conflict === undefined) {
      throw new Error("expected an OPEN conflict");
    }

    const first = resolveConflict({
      conflict,
      facts,
      taxCase,
      acceptedFactId: "sal-a",
      loserDisposition: "REJECTED",
    });

    expect(() =>
      resolveConflict({
        conflict: first.conflict,
        facts: first.facts,
        taxCase,
        acceptedFactId: "sal-a",
        loserDisposition: "REJECTED",
      }),
    ).toThrow(DomainError);
  });
});
