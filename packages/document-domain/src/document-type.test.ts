import { describe, expect, it } from "vitest";
import {
  DOCUMENT_TYPES,
  DomainError,
  createDocument,
  isDocumentType,
  setDocumentType,
  sha256Hex,
} from "./index.js";

const SYNTHETIC = new TextEncoder().encode("synthetic-doc-type-v1");

function baseDoc() {
  return createDocument({
    caseId: "case-1",
    contentHash: sha256Hex(SYNTHETIC),
    mimeType: "application/pdf",
    byteSize: SYNTHETIC.byteLength,
  });
}

describe("DocumentType enum", () => {
  it("includes FORM_16, UNKNOWN, AIS, FORM_26AS, INTEREST_CERTIFICATE, BANK_STATEMENT", () => {
    expect(DOCUMENT_TYPES).toEqual([
      "FORM_16",
      "AIS",
      "FORM_26AS",
      "INTEREST_CERTIFICATE",
      "BANK_STATEMENT",
      "UNKNOWN",
    ]);
    for (const value of DOCUMENT_TYPES) {
      expect(isDocumentType(value)).toBe(true);
    }
  });

  it("rejects open-string documentType", () => {
    expect(() =>
      createDocument({
        caseId: "case-1",
        contentHash: sha256Hex(SYNTHETIC),
        mimeType: "application/pdf",
        byteSize: SYNTHETIC.byteLength,
        documentType: "FORM_16_PART_B" as never,
      }),
    ).toThrow(DomainError);
  });

  it("allows UNKNOWN → FORM_16 after classification", () => {
    const unknown = baseDoc();
    expect(unknown.documentType).toBe("UNKNOWN");
    const classified = setDocumentType(unknown, "FORM_16");
    expect(classified.documentType).toBe("FORM_16");
    expect(unknown.documentType).toBe("UNKNOWN");
  });
});
