import { describe, expect, it } from "vitest";
import {
  CITED_ITR1_RULES,
  CITED_ITR2_RULES,
  ITR1_VALIDATION_PDF,
  defineOfficialRule,
} from "./official-rules.js";
import { expectCode } from "./test-helpers.js";

describe("official rules registry", () => {
  it("rejects an uncited rule", () => {
    expectCode(
      () =>
        defineOfficialRule({
          id: "INVENTED-1",
          form: "ITR-1",
          category: "A",
          citationPdf: ITR1_VALIDATION_PDF,
          citation: "",
          check: () => true,
        }),
      "OFFICIAL_RULE_CITATION",
    );
  });

  it("does not invent untranscribed PDF rows", () => {
    expect(CITED_ITR1_RULES).toEqual([]);
    expect(CITED_ITR2_RULES).toEqual([]);
  });

  it("accepts a rule only with a PDF citation", () => {
    const rule = defineOfficialRule({
      id: "PLACEHOLDER-CITED",
      form: "ITR-1",
      category: "A",
      citationPdf: ITR1_VALIDATION_PDF,
      citation: "ITR-1 AY 2026-27 validation PDF (not transcribed into CITED_ITR1_RULES)",
      check: () => true,
    });
    expect(rule.citationPdf).toBe(ITR1_VALIDATION_PDF);
    expect(CITED_ITR1_RULES).toEqual([]);
  });
});
