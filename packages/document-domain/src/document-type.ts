import { reject } from "./errors.js";

export const DOCUMENT_TYPES = [
  "FORM_16",
  "AIS",
  "FORM_26AS",
  "INTEREST_CERTIFICATE",
  "BANK_STATEMENT",
  "UNKNOWN",
] as const;

export type DocumentType = (typeof DOCUMENT_TYPES)[number];

const DOCUMENT_TYPE_SET = new Set<string>(DOCUMENT_TYPES);

export function assertDocumentType(value: string): asserts value is DocumentType {
  if (!DOCUMENT_TYPE_SET.has(value)) {
    reject("DOCUMENT_TYPE", "documentType must be a closed DocumentType value");
  }
}

export function isDocumentType(value: string): value is DocumentType {
  return DOCUMENT_TYPE_SET.has(value);
}
