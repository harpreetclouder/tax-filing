import type { Form26AsClassification } from "./classify.js";
import type { Form26AsExtractionResult } from "./extract.js";

export type SafeForm26AsClassifyLogFields = {
  documentId: string;
  documentType: string;
  method: string;
  ruleOutcome: string;
  matchedSignalCodes: string[];
};

export function safeForm26AsClassifyLogFields(
  result: Form26AsClassification,
): SafeForm26AsClassifyLogFields {
  return {
    documentId: result.documentId,
    documentType: result.documentType,
    method: result.method,
    ruleOutcome: result.ruleOutcome,
    matchedSignalCodes: [...result.matchedSignalCodes],
  };
}

export type SafeForm26AsExtractLogFields = {
  documentId: string;
  caseId: string;
  classification: string;
  factCount: number;
  evidenceCount: number;
  policyDecisionCount: number;
  tdsRowCount: number;
  factKinds: string[];
  factStates: string[];
  decisions: string[];
  skippedUnsupportedSections: string[];
  skipClass?: string;
  policyVersion?: string;
  failureClass?: string;
  failureCode?: string;
};

export function safeForm26AsExtractLogFields(
  result: Form26AsExtractionResult,
  caseId: string,
): SafeForm26AsExtractLogFields {
  const fields: SafeForm26AsExtractLogFields = {
    documentId: result.documentId,
    caseId,
    classification: result.classification.documentType,
    factCount: result.facts.length,
    evidenceCount: result.evidence.length,
    policyDecisionCount: result.policyDecisions.length,
    tdsRowCount: result.tdsRowCount,
    factKinds: result.facts.map((fact) => fact.kind),
    factStates: result.facts.map((fact) => fact.state),
    decisions: result.policyDecisions.map((decision) => decision.decision),
    skippedUnsupportedSections: [...result.skippedUnsupportedSections],
  };
  if (result.skippedUnsupportedSections.length > 0) {
    fields.skipClass = "skipped_unsupported_section";
  }
  const version = result.policyDecisions[0]?.policyVersion;
  if (version !== undefined) {
    fields.policyVersion = version;
  }
  if (result.failure !== undefined) {
    fields.failureClass = result.failure.failureClass;
    fields.failureCode = result.failure.code;
  }
  return fields;
}
