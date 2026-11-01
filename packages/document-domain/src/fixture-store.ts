import type { Document } from "./document.js";
import { reject } from "./errors.js";

/**
 * In-memory fixture store for tests. Not a production object store.
 * Duplicate contentHash on the same caseId is retained (separate documentIds).
 */
export class DocumentFixtureStore {
  private readonly documents = new Map<string, Document>();
  private readonly bytes = new Map<string, Uint8Array>();

  put(document: Document, content?: Uint8Array): void {
    if (this.documents.has(document.documentId)) {
      reject("DOCUMENT_ID", "documentId already present; do not silently replace");
    }
    this.documents.set(document.documentId, document);
    if (content !== undefined) {
      this.bytes.set(document.documentId, content);
    }
  }

  get(documentId: string): Document | undefined {
    return this.documents.get(documentId);
  }

  getBytes(documentId: string): Uint8Array | undefined {
    return this.bytes.get(documentId);
  }

  listByCase(caseId: string): Document[] {
    return [...this.documents.values()].filter((doc) => doc.caseId === caseId);
  }

  listByCaseAndHash(caseId: string, contentHash: string): Document[] {
    return this.listByCase(caseId).filter((doc) => doc.contentHash === contentHash);
  }
}
