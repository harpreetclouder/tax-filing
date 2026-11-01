import type { AisClassification } from "./classify.js";
import type { AisExtractionResult } from "./extract.js";

export type SafeAisClassifyLogFields = {
  documentId: string;
  documentType: string;
  method: string;
  ruleOutcome: string;
  matchedSignalCodes: string[];
};

export function safeAisClassifyLogFields(result: AisClassification): SafeAisClassifyLogFields {
  return {
    documentId: result.documentId,
    documentType: result.documentType,
    method: result.method,
    ruleOutcome: result.ruleOutcome,
    matchedSignalCodes: [...result.matchedSignalCodes],
  };
}

export type SafeAisExtractLogFields = {
  documentId: string;
  caseId: string;
  classification: string;
  factCount: number;
  evidenceCount: number;
  policyDecisionCount: number;
  factKinds: string[];
  factStates: string[];
  decisions: string[];
  skippedUnsupportedSections: string[];
  skipClass?: string;
  policyVersion?: string;
  failureClass?: string;
  failureCode?: string;
};

export function safeAisExtractLogFields(
  result: AisExtractionResult,
  caseId: string,
): SafeAisExtractLogFields {
  const fields: SafeAisExtractLogFields = {
    documentId: result.documentId,
    caseId,
    classification: result.classification.documentType,
    factCount: result.facts.length,
    evidenceCount: result.evidence.length,
    policyDecisionCount: result.policyDecisions.length,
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
