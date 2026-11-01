import { transitionFact, type TaxCase, type TaxFact } from "@tax-platform/tax-domain";
import { createConflict, type Conflict } from "./conflict.js";
import { reject } from "./errors.js";

export type LoserDisposition = "REJECTED" | "SUPERSEDED";

export type ResolveConflictInput = {
  conflict: Conflict;
  facts: readonly TaxFact[];
  taxCase: TaxCase;
  acceptedFactId: string;
  loserDisposition: LoserDisposition;
  resolvedBy?: string;
  resolvedAt?: Date;
};

export type ResolveConflictResult = {
  conflict: Conflict;
  facts: TaxFact[];
};

const LOSER_DISPOSITIONS: ReadonlySet<string> = new Set(["REJECTED", "SUPERSEDED"]);

export function resolveConflict(input: ResolveConflictInput): ResolveConflictResult {
  if (input.conflict.caseId !== input.taxCase.caseId) {
    reject("CASE_ID_MISMATCH", "Conflict caseId must match the case");
  }
  if (input.conflict.assessmentYear !== input.taxCase.assessmentYear) {
    reject("AY_MISMATCH", "Conflict assessmentYear must match the case");
  }
  if (input.conflict.state === "RESOLVED") {
    reject("CONFLICT_RESOLVED", "conflict is already RESOLVED");
  }
  if (input.resolvedBy !== undefined && input.resolvedBy !== "taxpayer") {
    reject("RESOLVED_BY", "resolvedBy must be taxpayer");
  }
  if (!input.conflict.factIds.includes(input.acceptedFactId)) {
    reject("ACCEPTED_FACT", "acceptedFactId must be one of the conflict factIds");
  }
  if (!LOSER_DISPOSITIONS.has(input.loserDisposition)) {
    reject("LOSER_DISPOSITION", "loserDisposition must be REJECTED or SUPERSEDED");
  }

  const factsById = new Map(input.facts.map((fact) => [fact.factId, fact]));
  for (const factId of input.conflict.factIds) {
    if (!factsById.has(factId)) {
      reject("FACT_MISSING", "conflict fact is not in the facts list");
    }
  }

  const loserIds = input.conflict.factIds.filter((factId) => factId !== input.acceptedFactId);
  const facts = input.facts.map((fact) => {
    if (!input.conflict.factIds.includes(fact.factId)) {
      return fact;
    }
    if (fact.factId === input.acceptedFactId) {
      return fact;
    }
    return transitionFact(fact, input.loserDisposition);
  });

  const resolvedAt = (input.resolvedAt ?? new Date()).toISOString();
  const conflict = createConflict({
    conflictId: input.conflict.conflictId,
    taxCase: input.taxCase,
    caseId: input.conflict.caseId,
    assessmentYear: input.conflict.assessmentYear,
    kind: input.conflict.kind,
    factIds: input.conflict.factIds,
    state: "RESOLVED",
    resolution: {
      acceptedFactId: input.acceptedFactId,
      rejectedOrSupersededFactIds: loserIds,
      resolvedBy: "taxpayer",
      resolvedAt,
    },
  });

  return { conflict, facts };
}
