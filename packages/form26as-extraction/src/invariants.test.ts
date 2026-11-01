import { describe, expect, it } from "vitest";
import { createTaxCase } from "@tax-platform/tax-domain";
import * as form26as from "./index.js";
import { extractForm26As } from "./extract.js";
import { SYNTHETIC_FORM26AS_TWO_ROWS } from "./fixtures.js";

describe("form26as invariants", () => {
  it("does not export tax, ITR, filing, or LLM helpers", () => {
    const keys = Object.keys(form26as);
    expect(keys.some((key) => /calculateTax|compileItr|submit|llm|openai/i.test(key))).toBe(false);
  });

  it("never emits ACCEPTED or a summed total", () => {
    const taxCase = createTaxCase({
      caseId: "case-inv",
      assessmentYear: "2026-27",
      previousYear: "2025-26",
    });
    const result = extractForm26As({
      taxCase,
      documentId: "doc-inv",
      pageTexts: SYNTHETIC_FORM26AS_TWO_ROWS,
    });
    expect(result.facts.every((fact) => fact.state !== "ACCEPTED")).toBe(true);
    const tds = result.facts.filter((fact) => fact.kind === "TDS" && fact.value.type === "MONEY");
    const sum = tds.reduce((acc, fact) => acc + (fact.value.type === "MONEY" ? fact.value.amountMinor : 0), 0);
    expect(sum).toBe(5_000_000);
    expect(tds).toHaveLength(2);
  });
});
