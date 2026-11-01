import { createHash, randomUUID } from "node:crypto";
import { assertDocumentType, type DocumentType } from "./document-type.js";
import { reject } from "./errors.js";

const SHA256_HEX = /^[a-f0-9]{64}$/;

export type Document = {
  documentId: string;
  caseId: string;
  contentHash: string;
  mimeType: string;
  byteSize: number;
  pageCount?: number;
  documentType: DocumentType;
};

export type CreateDocumentInput = {
  documentId?: string;
  caseId: string;
  contentHash: string;
  mimeType: string;
  byteSize: number;
  pageCount?: number;
  documentType?: DocumentType;
  /** When provided, contentHash and byteSize must match these bytes. */
  bytes?: Uint8Array;
};

export function sha256Hex(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function assertContentHash(hash: string): void {
  if (typeof hash !== "string" || !SHA256_HEX.test(hash)) {
    reject("CONTENT_HASH", "contentHash must be SHA-256 hex (64 lowercase hex chars)");
  }
}

export function createDocument(input: CreateDocumentInput): Document {
  if (typeof input.caseId !== "string" || input.caseId.length === 0) {
    reject("CASE_ID", "Document requires caseId");
  }
  if (typeof input.mimeType !== "string" || input.mimeType.length === 0) {
    reject("MIME_TYPE", "Document requires mimeType");
  }
  if (typeof input.byteSize !== "number" || !Number.isInteger(input.byteSize) || input.byteSize < 0) {
    reject("BYTE_SIZE", "byteSize must be a non-negative integer");
  }

  assertContentHash(input.contentHash);

  if (input.bytes !== undefined) {
    const expectedHash = sha256Hex(input.bytes);
    if (input.contentHash !== expectedHash) {
      reject("CONTENT_HASH", "contentHash must match SHA-256 of provided bytes");
    }
    if (input.byteSize !== input.bytes.byteLength) {
      reject("BYTE_SIZE", "byteSize must match provided bytes length");
    }
  }

  if (input.pageCount !== undefined) {
    if (typeof input.pageCount !== "number" || !Number.isInteger(input.pageCount) || input.pageCount < 0) {
      reject("PAGE_COUNT", "pageCount must be a non-negative integer when known");
    }
  }

  const documentType = input.documentType ?? "UNKNOWN";
  assertDocumentType(documentType);

  const documentId = input.documentId ?? randomUUID();
  if (typeof documentId !== "string" || documentId.length === 0) {
    reject("DOCUMENT_ID", "documentId is required");
  }

  const document: Document = {
    documentId,
    caseId: input.caseId,
    contentHash: input.contentHash,
    mimeType: input.mimeType,
    byteSize: input.byteSize,
    documentType,
  };

  if (input.pageCount !== undefined) {
    document.pageCount = input.pageCount;
  }

  return document;
}

export function setDocumentType(document: Document, documentType: DocumentType): Document {
  assertDocumentType(documentType);
  return { ...document, documentType };
}
