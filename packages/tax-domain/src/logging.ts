import type { TaxFact } from "./tax-fact.js";

export type SafeFactLogFields = {
  caseId: string;
  factId: string;
  kind: string;
  state: string;
  assessmentYear: string;
};

export function safeFactLogFields(fact: TaxFact): SafeFactLogFields {
  return {
    caseId: fact.caseId,
    factId: fact.factId,
    kind: fact.kind,
    state: fact.state,
    assessmentYear: fact.assessmentYear,
  };
}
