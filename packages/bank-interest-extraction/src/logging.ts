import type { BankInterestExtractionResult } from "./extract.js";

export type SafeInterestLogFields = {
  documentId: string;
  caseId: string;
  classification: string;
  parsePath: string;
  factCount: number;
  factKinds: string[];
  factStates: string[];
  failureClass?: string;
};

export function safeInterestLogFields(
  result: BankInterestExtractionResult,
  caseId: string,
): SafeInterestLogFields {
  const fields: SafeInterestLogFields = {
    documentId: result.documentId,
    caseId,
    classification: result.classification.documentType,
    parsePath: result.parsePath,
    factCount: result.facts.length,
    factKinds: result.facts.map((fact) => fact.kind),
    factStates: result.facts.map((fact) => fact.state),
  };
  if (result.failure !== undefined) {
    fields.failureClass = result.failure.failureClass;
  }
  return fields;
}
