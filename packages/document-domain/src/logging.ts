import type { Document } from "./document.js";

export type SafeDocumentLogFields = {
  caseId: string;
  documentId: string;
  documentType: string;
  mimeType: string;
  pageCount?: number;
};

export function safeDocumentLogFields(document: Document): SafeDocumentLogFields {
  const fields: SafeDocumentLogFields = {
    caseId: document.caseId,
    documentId: document.documentId,
    documentType: document.documentType,
    mimeType: document.mimeType,
  };
  if (document.pageCount !== undefined) {
    fields.pageCount = document.pageCount;
  }
  return fields;
}
