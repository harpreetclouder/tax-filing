import { describe, expect, it } from "vitest";
import { createDocument, safeDocumentLogFields, sha256Hex } from "./index.js";

const BYTES = new TextEncoder().encode("synthetic-log-v1");

describe("safeDocumentLogFields", () => {
  it("includes observability fields only", () => {
    const doc = createDocument({
      documentId: "doc-1",
      caseId: "case-1",
      contentHash: sha256Hex(BYTES),
      mimeType: "application/pdf",
      byteSize: BYTES.byteLength,
      pageCount: 2,
      documentType: "FORM_16",
    });
    const fields = safeDocumentLogFields(doc);
    expect(fields).toEqual({
      caseId: "case-1",
      documentId: "doc-1",
      documentType: "FORM_16",
      mimeType: "application/pdf",
      pageCount: 2,
    });
  });

  it("omits contentHash, bytes, and filename-like keys", () => {
    const doc = createDocument({
      caseId: "case-1",
      contentHash: sha256Hex(BYTES),
      mimeType: "application/pdf",
      byteSize: BYTES.byteLength,
    });
    const json = JSON.stringify(safeDocumentLogFields(doc));
    expect(json).not.toContain(doc.contentHash);
    expect(json).not.toMatch(/contentHash|bytes|filename|fileName|extractedText|body/i);
    expect(json).not.toContain("synthetic-log");
  });
});
