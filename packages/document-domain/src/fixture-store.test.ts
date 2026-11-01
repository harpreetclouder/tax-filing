import { describe, expect, it } from "vitest";
import {
  DocumentFixtureStore,
  DomainError,
  createDocument,
  sha256Hex,
} from "./index.js";

const BYTES = new TextEncoder().encode("synthetic-fixture-v1");

function makeDoc(documentId: string, caseId = "case-1") {
  return createDocument({
    documentId,
    caseId,
    contentHash: sha256Hex(BYTES),
    mimeType: "application/pdf",
    byteSize: BYTES.byteLength,
    bytes: BYTES,
  });
}

describe("DocumentFixtureStore", () => {
  it("injects and retrieves without network storage", () => {
    const store = new DocumentFixtureStore();
    const doc = makeDoc("doc-a");
    store.put(doc, BYTES);
    expect(store.get("doc-a")).toEqual(doc);
    expect(store.getBytes("doc-a")).toEqual(BYTES);
  });

  it("retains duplicate hash on same case (does not silently replace)", () => {
    const store = new DocumentFixtureStore();
    const a = makeDoc("doc-a");
    const b = makeDoc("doc-b");
    store.put(a, BYTES);
    store.put(b, BYTES);
    const dupes = store.listByCaseAndHash("case-1", sha256Hex(BYTES));
    expect(dupes.map((d) => d.documentId).sort()).toEqual(["doc-a", "doc-b"]);
  });

  it("rejects put that would silently replace same documentId", () => {
    const store = new DocumentFixtureStore();
    store.put(makeDoc("doc-a"), BYTES);
    expect(() => store.put(makeDoc("doc-a"), BYTES)).toThrow(DomainError);
  });
});
