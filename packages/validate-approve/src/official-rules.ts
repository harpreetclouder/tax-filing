import { reject } from "./errors.js";

export const OFFICIAL_RULE_CATEGORIES = ["A", "B"] as const;
export type OfficialRuleCategory = (typeof OFFICIAL_RULE_CATEGORIES)[number];

export const ITR1_VALIDATION_PDF =
  "https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-05/CBDT_e-Filing_ITR%201_Validation%20Rules_AY%202026-27.pdf";
export const ITR2_VALIDATION_PDF =
  "https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-05/CBDT__e-Filing_ITR%202_Validation%20Rules_AY%202026-27_V1.0.pdf";

export type OfficialRule = {
  id: string;
  form: "ITR-1" | "ITR-2";
  category: OfficialRuleCategory;
  citationPdf: string;
  citation: string;
  check: (payload: unknown) => boolean;
};

export function defineOfficialRule(rule: OfficialRule): OfficialRule {
  if (typeof rule.id !== "string" || rule.id.trim().length === 0) {
    reject("OFFICIAL_RULE_ID", "official rule requires id");
  }
  if (typeof rule.citation !== "string" || rule.citation.trim().length === 0) {
    reject("OFFICIAL_RULE_CITATION", "official rule requires a CBDT PDF citation");
  }
  if (typeof rule.citationPdf !== "string" || !rule.citationPdf.startsWith("https://")) {
    reject("OFFICIAL_RULE_CITATION", "official rule requires the CBDT PDF URL");
  }
  if (rule.form !== "ITR-1" && rule.form !== "ITR-2") {
    reject("OFFICIAL_RULE_FORM", "official rule form must be ITR-1 or ITR-2");
  }
  if (!(OFFICIAL_RULE_CATEGORIES as readonly string[]).includes(rule.category)) {
    reject("OFFICIAL_RULE_CATEGORY", "official rule category must be A or B");
  }
  return rule;
}

export const CITED_ITR1_RULES: readonly OfficialRule[] = [];
export const CITED_ITR2_RULES: readonly OfficialRule[] = [];

export type OfficialRuleResult = {
  ruleId: string;
  passed: boolean;
  citation: string;
};

export function runOfficialRules(
  payload: unknown,
  form: "ITR-1" | "ITR-2",
): OfficialRuleResult[] {
  const rules = form === "ITR-1" ? CITED_ITR1_RULES : CITED_ITR2_RULES;
  return rules.map((rule) => ({
    ruleId: rule.id,
    passed: rule.check(payload),
    citation: rule.citation,
  }));
}
