import { randomUUID } from "node:crypto";
import { reject } from "./errors.js";

export const EVIDENCE_METHODS = ["ocr", "llm", "rule", "user", "official-prefill"] as const;
export type EvidenceMethod = (typeof EVIDENCE_METHODS)[number];

export type BoundingBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type EvidenceLocator = {
  locatorKind?: "USER_ENTRY";
  pageNumber?: number;
  extractedText?: string;
  boundingBox?: BoundingBox;
};

export type Evidence = {
  evidenceId: string;
  documentId: string;
  caseId: string;
  method: EvidenceMethod;
  locator: EvidenceLocator;
  modelVersion?: string;
  promptVersion?: string;
  schemaVersion?: string;
  recordedAt: string;
};

export type CreateEvidenceInput = {
  evidenceId?: string;
  documentId: string;
  caseId: string;
  method: EvidenceMethod;
  locator?: EvidenceLocator;
  modelVersion?: string;
  promptVersion?: string;
  schemaVersion?: string;
  recordedAt?: Date;
};

const METHOD_SET = new Set<string>(EVIDENCE_METHODS);

function assertBoundingBox(box: BoundingBox): void {
  const values = [box.x, box.y, box.width, box.height];
  if (values.some((value) => typeof value !== "number" || !Number.isFinite(value))) {
    reject("LOCATOR_BBOX", "boundingBox must be PDF user-space points");
  }
}

export function createEvidence(input: CreateEvidenceInput): Evidence {
  if (typeof input.documentId !== "string" || input.documentId.length === 0) {
    reject("DOCUMENT_ID", "Evidence requires documentId");
  }
  if (typeof input.caseId !== "string" || input.caseId.length === 0) {
    reject("CASE_ID", "Evidence requires caseId");
  }
  if (!METHOD_SET.has(input.method)) {
    reject("EVIDENCE_METHOD", "method must be ocr, llm, rule, user, or official-prefill");
  }

  const evidenceId = input.evidenceId ?? randomUUID();
  if (evidenceId.length === 0) {
    reject("EVIDENCE_ID", "evidenceId is required");
  }

  const locatorInput = input.locator ?? {};
  const userEntry = input.method === "user" || locatorInput.locatorKind === "USER_ENTRY";

  if (userEntry && input.method !== "user") {
    reject("LOCATOR_USER", "USER_ENTRY requires method user");
  }

  let locator: EvidenceLocator;
  if (userEntry) {
    locator = { locatorKind: "USER_ENTRY" };
    if (locatorInput.extractedText !== undefined) {
      locator.extractedText = locatorInput.extractedText;
    }
    if (locatorInput.pageNumber !== undefined) {
      reject("LOCATOR_PAGE", "USER_ENTRY must not invent a PDF page");
    }
    if (locatorInput.boundingBox !== undefined) {
      reject("LOCATOR_BBOX", "USER_ENTRY has no PDF bounding box");
    }
  } else {
    const pageNumber = locatorInput.pageNumber;
    if (typeof pageNumber !== "number" || !Number.isInteger(pageNumber) || pageNumber < 1) {
      reject("LOCATOR_PAGE", "paged amount evidence requires pageNumber");
    }
    locator = { pageNumber };
    if (locatorInput.extractedText !== undefined) {
      locator.extractedText = locatorInput.extractedText;
    }
    if (locatorInput.boundingBox !== undefined) {
      assertBoundingBox(locatorInput.boundingBox);
      locator.boundingBox = locatorInput.boundingBox;
    }
  }

  const record: Evidence = {
    evidenceId,
    documentId: input.documentId,
    caseId: input.caseId,
    method: input.method,
    locator,
    recordedAt: (input.recordedAt ?? new Date()).toISOString(),
  };

  if (input.modelVersion !== undefined) {
    record.modelVersion = input.modelVersion;
  }
  if (input.promptVersion !== undefined) {
    record.promptVersion = input.promptVersion;
  }
  if (input.schemaVersion !== undefined) {
    record.schemaVersion = input.schemaVersion;
  }

  return record;
}
