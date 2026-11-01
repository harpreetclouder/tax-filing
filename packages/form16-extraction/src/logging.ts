import type { Form16Classification } from "./classify.js";
import type { Form16ExtractionResult } from "./extract.js";

export type SafeClassifyLogFields = {
  documentId: string;
  documentType: string;
  method: string;
  ruleOutcome: string;
  matchedSignalCodes: string[];
};

export function safeClassifyLogFields(result: Form16Classification): SafeClassifyLogFields {
  return {
    documentId: result.documentId,
    documentType: result.documentType,
    method: result.method,
    ruleOutcome: result.ruleOutcome,
    matchedSignalCodes: [...result.matchedSignalCodes],
  };
}

export type SafeExtractLogFields = {
  documentId: string;
  caseId: string;
  classification: string;
  factCount: number;
  evidenceCount: number;
  policyDecisionCount: number;
  policyVersion?: string;
  factKinds: string[];
  factStates: string[];
  decisions: string[];
  failureClass?: string;
  failureCode?: string;
};

export function safeExtractLogFields(
  result: Form16ExtractionResult,
  caseId: string,
): SafeExtractLogFields {
  const fields: SafeExtractLogFields = {
    documentId: result.documentId,
    caseId,
    classification: result.classification.documentType,
    factCount: result.facts.length,
    evidenceCount: result.evidence.length,
    policyDecisionCount: result.policyDecisions.length,
    factKinds: result.facts.map((f) => f.kind),
    factStates: result.facts.map((f) => f.state),
    decisions: result.policyDecisions.map((d) => d.decision),
  };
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
