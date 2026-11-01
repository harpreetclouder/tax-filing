import { describe, expect, it } from "vitest";
import { DomainError } from "./errors.js";
import { createEvidence } from "./evidence.js";
import { evidenceQuality } from "./quality.js";

describe("locators", () => {
  it("allows USER_ENTRY without a page", () => {
    const evidence = createEvidence({
      documentId: "doc-1",
      caseId: "case-1",
      method: "user",
      locator: { locatorKind: "USER_ENTRY", extractedText: "[redacted] user amount" },
    });
    expect(evidence.locator.locatorKind).toBe("USER_ENTRY");
    expect(evidence.locator.pageNumber).toBeUndefined();
    expect(evidenceQuality(evidence)).toBe("STRONG");
  });

  it("requires pageNumber on paged amount evidence and does not invent page 1", () => {
    expect(() =>
      createEvidence({
        documentId: "doc-1",
        caseId: "case-1",
        method: "rule",
        locator: { extractedText: "[redacted]" },
      }),
    ).toThrow(DomainError);

    const evidence = createEvidence({
      documentId: "doc-1",
      caseId: "case-1",
      method: "rule",
      locator: { pageNumber: 2, extractedText: "[redacted]", boundingBox: { x: 1, y: 2, width: 10, height: 8 } },
    });
    expect(evidence.locator.pageNumber).toBe(2);
  });

  it("does not treat missing evidence text as STRONG", () => {
    const evidence = createEvidence({
      documentId: "doc-1",
      caseId: "case-1",
      method: "ocr",
      locator: { pageNumber: 1 },
    });
    expect(evidenceQuality(evidence)).toBe("PARTIAL");
    expect(evidenceQuality(undefined)).toBe("ABSENT");
  });

  it("rejects a non-finite bounding box", () => {
    expect(() =>
      createEvidence({
        documentId: "doc-1",
        caseId: "case-1",
        method: "rule",
        locator: {
          pageNumber: 1,
          boundingBox: { x: Number.NaN, y: 0, width: 1, height: 1 },
        },
      }),
    ).toThrow(DomainError);
  });
});
