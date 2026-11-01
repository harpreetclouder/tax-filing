import { describe, expect, it } from "vitest";
import * as ais from "./index.js";
import { extractAis } from "./extract.js";
import { SYNTHETIC_AIS_PAGES } from "./fixtures.js";
import { createTaxCase } from "@tax-platform/tax-domain";

describe("ais extraction invariants", () => {
  it("does not export tax, ITR, filing, or LLM helpers", () => {
    const keys = Object.keys(ais);
    expect(keys.some((key) => /tax|itr|submit|llm|openai|prompt/i.test(key))).toBe(false);
    expect(ais.extractAis).toEqual(expect.any(Function));
  });

  it("never emits ACCEPTED", () => {
    const taxCase = createTaxCase({
      caseId: "case-inv",
      assessmentYear: "2026-27",
      previousYear: "2025-26",
    });
    const result = extractAis({ taxCase, documentId: "doc-inv", pageTexts: SYNTHETIC_AIS_PAGES });
    expect(result.facts.every((fact) => fact.state !== "ACCEPTED")).toBe(true);
    expect(result.facts.every((fact) => fact.assessmentYear === taxCase.assessmentYear)).toBe(true);
  });
});
