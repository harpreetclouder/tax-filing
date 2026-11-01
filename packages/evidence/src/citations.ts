import { transitionFact, type TaxFact } from "@tax-platform/tax-domain";
import type { Evidence } from "./evidence.js";
import { reject } from "./errors.js";

export function assertCitations(fact: TaxFact, evidence: readonly Evidence[]): void {
  const byId = new Map(evidence.map((row) => [row.evidenceId, row]));

  for (const evidenceId of fact.evidenceIds) {
    const row = byId.get(evidenceId);
    if (row === undefined) {
      reject("CITATION_MISSING", "evidenceId does not resolve on this case");
    }
    if (row.caseId !== fact.caseId) {
      reject("CITATION_CASE", "Evidence caseId must match the fact");
    }
  }
}

export function appendCitation(fact: TaxFact, evidence: Evidence): TaxFact {
  if (evidence.caseId !== fact.caseId) {
    reject("CITATION_CASE", "Evidence caseId must match the fact");
  }
  if (fact.evidenceIds.includes(evidence.evidenceId)) {
    return fact;
  }
  return {
    ...fact,
    evidenceIds: [...fact.evidenceIds, evidence.evidenceId],
  };
}

export function acceptCitedFact(fact: TaxFact, evidence: readonly Evidence[]): TaxFact {
  assertCitations(fact, evidence);
  return transitionFact(fact, "ACCEPTED");
}
