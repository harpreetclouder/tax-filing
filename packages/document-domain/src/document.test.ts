import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  DomainError,
  createDocument,
  sha256Hex,
} from "./index.js";

const SYNTHETIC = new TextEncoder().encode("synthetic-form16-v1");

function knownHash(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

describe("createDocument identity", () => {
  it("requires caseId", () => {
    expect(() =>
      createDocument({
        caseId: "",
        contentHash: knownHash(SYNTHETIC),
        mimeType: "application/pdf",
        byteSize: SYNTHETIC.byteLength,
      }),
    ).toThrow(DomainError);
  });

  it("requires SHA-256 hex contentHash", () => {
    expect(() =>
      createDocument({
        caseId: "case-1",
        contentHash: "not-a-hash",
        mimeType: "application/pdf",
        byteSize: 1,
      }),
    ).toThrow(/SHA-256/);
  });

  it("rejects uppercase hex as contentHash", () => {
    const upper = knownHash(SYNTHETIC).toUpperCase();
    expect(() =>
      createDocument({
        caseId: "case-1",
        contentHash: upper,
        mimeType: "application/pdf",
        byteSize: SYNTHETIC.byteLength,
      }),
    ).toThrow(DomainError);
  });

  it("builds a document with required fields", () => {
    const hash = sha256Hex(SYNTHETIC);
    const doc = createDocument({
      documentId: "doc-1",
      caseId: "case-1",
      contentHash: hash,
      mimeType: "application/pdf",
      byteSize: SYNTHETIC.byteLength,
      bytes: SYNTHETIC,
    });
    expect(doc.documentId).toBe("doc-1");
    expect(doc.caseId).toBe("case-1");
    expect(doc.contentHash).toBe(hash);
    expect(doc.mimeType).toBe("application/pdf");
    expect(doc.byteSize).toBe(SYNTHETIC.byteLength);
    expect(doc.pageCount).toBeUndefined();
    expect(doc.documentType).toBe("UNKNOWN");
  });

  it("omits pageCount when unknown (does not invent 1)", () => {
    const doc = createDocument({
      caseId: "case-1",
      contentHash: sha256Hex(SYNTHETIC),
      mimeType: "application/pdf",
      byteSize: SYNTHETIC.byteLength,
    });
    expect("pageCount" in doc && doc.pageCount !== undefined).toBe(false);
  });

  it("stores pageCount when known", () => {
    const doc = createDocument({
      caseId: "case-1",
      contentHash: sha256Hex(SYNTHETIC),
      mimeType: "application/pdf",
      byteSize: SYNTHETIC.byteLength,
      pageCount: 3,
    });
    expect(doc.pageCount).toBe(3);
  });

  it("sha256Hex matches Node crypto", () => {
    expect(sha256Hex(SYNTHETIC)).toBe(knownHash(SYNTHETIC));
  });

  it("rejects contentHash that does not match provided bytes", () => {
    expect(() =>
      createDocument({
        caseId: "case-1",
        contentHash: "a".repeat(64),
        mimeType: "application/pdf",
        byteSize: SYNTHETIC.byteLength,
        bytes: SYNTHETIC,
      }),
    ).toThrow(/match SHA-256/);
  });
});
