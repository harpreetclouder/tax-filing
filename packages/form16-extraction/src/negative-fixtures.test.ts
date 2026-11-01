import { describe, expect, it } from "vitest";
import { createTaxCase } from "@tax-platform/tax-domain";
import {
  extractForm16,
  SYNTHETIC_AIS_PAGES,
  SYNTHETIC_CONFLICTING_TITLES,
  SYNTHETIC_EMPTY_PAGES,
  SYNTHETIC_FORM16_PAGES,
  SYNTHETIC_FORM26AS_PAGES,
  SYNTHETIC_MALFORMED_PAGES,
  SYNTHETIC_NOISE_PAGES,
} from "./index.js";

function case2026() {
  return createTaxCase({
    caseId: "case-neg-1",
    assessmentYear: "2026-27",
    previousYear: "2025-26",
  });
}

function assertNoForm16Extract(result: ReturnType<typeof extractForm16>): void {
  expect(result.classification.documentType).not.toBe("FORM_16");
  expect(result.facts).toEqual([]);
  expect(result.evidence).toEqual([]);
  expect(result.policyDecisions).toEqual([]);
  expect(result.facts.some((f) => f.kind === "SALARY_GROSS" && f.value.type === "MONEY")).toBe(
    false,
  );
}

describe("003-05 negative fixtures", () => {
  it("does not extract AIS as Form 16", () => {
    const result = extractForm16({
      taxCase: case2026(),
      documentId: "doc-ais",
      pageTexts: SYNTHETIC_AIS_PAGES,
    });
    assertNoForm16Extract(result);
    expect(result.failure?.failureClass).toBe("NOT_FORM_16");
  });

  it("does not extract Form 26AS as Form 16", () => {
    const result = extractForm16({
      taxCase: case2026(),
      documentId: "doc-26as",
      pageTexts: SYNTHETIC_FORM26AS_PAGES,
    });
    assertNoForm16Extract(result);
    expect(result.failure?.failureClass).toBe("NOT_FORM_16");
  });

  it("does not extract noise invoice as Form 16", () => {
    const result = extractForm16({
      taxCase: case2026(),
      documentId: "doc-noise",
      pageTexts: SYNTHETIC_NOISE_PAGES,
    });
    assertNoForm16Extract(result);
    expect(result.failure?.failureClass).toBe("NOT_FORM_16");
  });

  it("empty pages: no crash, EMPTY failure recorded", () => {
    expect(() =>
      extractForm16({
        taxCase: case2026(),
        documentId: "doc-empty",
        pageTexts: SYNTHETIC_EMPTY_PAGES,
      }),
    ).not.toThrow();
    const result = extractForm16({
      taxCase: case2026(),
      documentId: "doc-empty",
      pageTexts: SYNTHETIC_EMPTY_PAGES,
    });
    assertNoForm16Extract(result);
    expect(result.failure).toEqual({
      failureClass: "EMPTY",
      code: "NO_USABLE_PAGES",
    });
  });

  it("malformed content: no crash, MALFORMED failure recorded", () => {
    expect(() =>
      extractForm16({
        taxCase: case2026(),
        documentId: "doc-malformed",
        pageTexts: SYNTHETIC_MALFORMED_PAGES,
      }),
    ).not.toThrow();
    const result = extractForm16({
      taxCase: case2026(),
      documentId: "doc-malformed",
      pageTexts: SYNTHETIC_MALFORMED_PAGES,
    });
    assertNoForm16Extract(result);
    expect(result.failure?.failureClass).toBe("MALFORMED");
    expect(result.failure?.code).toBe("UNREADABLE_CONTENT");
  });

  it("conflicting Form 16 + AIS titles: do not extract as Form 16", () => {
    const result = extractForm16({
      taxCase: case2026(),
      documentId: "doc-conflict",
      pageTexts: SYNTHETIC_CONFLICTING_TITLES,
    });
    assertNoForm16Extract(result);
    expect(result.failure?.failureClass).toBe("NOT_FORM_16");
  });

  it("valid Form 16 still has no failure field", () => {
    const result = extractForm16({
      taxCase: case2026(),
      documentId: "doc-ok",
      pageTexts: SYNTHETIC_FORM16_PAGES,
    });
    expect(result.classification.documentType).toBe("FORM_16");
    expect(result.failure).toBeUndefined();
    expect(result.facts.length).toBeGreaterThan(0);
  });
});
