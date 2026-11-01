import type { Evidence } from "./evidence.js";

export type SafeEvidenceLogFields = {
  caseId: string;
  documentId: string;
  evidenceId: string;
  method: string;
  modelVersion?: string;
  promptVersion?: string;
  schemaVersion?: string;
};

export function safeEvidenceLogFields(evidence: Evidence): SafeEvidenceLogFields {
  const fields: SafeEvidenceLogFields = {
    caseId: evidence.caseId,
    documentId: evidence.documentId,
    evidenceId: evidence.evidenceId,
    method: evidence.method,
  };
  if (evidence.modelVersion !== undefined) {
    fields.modelVersion = evidence.modelVersion;
  }
  if (evidence.promptVersion !== undefined) {
    fields.promptVersion = evidence.promptVersion;
  }
  if (evidence.schemaVersion !== undefined) {
    fields.schemaVersion = evidence.schemaVersion;
  }
  return fields;
}
