import type { DocumentType } from "@tax-platform/document-domain";
import { reject } from "./errors.js";

export type ClassificationMethod = "rule" | "llm";
export type RuleClassificationOutcome = "FORM_26AS" | "UNKNOWN" | "UNCERTAIN";

export type Form26AsClassification = {
  documentId: string;
  documentType: DocumentType;
  method: ClassificationMethod;
  ruleOutcome: RuleClassificationOutcome;
  matchedSignalCodes: string[];
};

export type ClassifyForm26AsInput = {
  documentId: string;
  pageTexts: string[];
};

type Signal = {
  code: string;
  pattern: RegExp;
  weight: "strong" | "support" | "negative";
};

const SIGNALS: Signal[] = [
  { code: "FORM_26AS_TITLE", pattern: /\bform[\s.-]*26[\s.-]*as\b|\b26as\b/i, weight: "strong" },
  { code: "TAX_CREDIT", pattern: /\btax\s+credit\s+statement\b/i, weight: "support" },
  { code: "PART", pattern: /\bpart\s*[-]?\s*[ab]\b/i, weight: "support" },
  { code: "TDS_LABEL", pattern: /\b(?:tax\s+deducted|tds)\b/i, weight: "support" },
  { code: "FORM_16_TITLE", pattern: /\bform[\s.-]*16\b/i, weight: "negative" },
  { code: "AIS_TITLE", pattern: /\bannual\s+information\s+statement\b/i, weight: "negative" },
];

function matchSignals(text: string): string[] {
  return SIGNALS.filter((signal) => signal.pattern.test(text)).map((signal) => signal.code);
}

function hasCode(matched: string[], code: string): boolean {
  return matched.includes(code);
}

export function classifyForm26AsByRules(input: ClassifyForm26AsInput): Form26AsClassification {
  if (typeof input.documentId !== "string" || input.documentId.length === 0) {
    reject("DOCUMENT_ID", "classifyForm26AsByRules requires documentId");
  }
  if (!Array.isArray(input.pageTexts)) {
    reject("PAGE_TEXTS", "pageTexts must be an array");
  }

  const matchedSignalCodes = matchSignals(input.pageTexts.join("\n"));
  const hasTitle = hasCode(matchedSignalCodes, "FORM_26AS_TITLE");
  const negative =
    hasCode(matchedSignalCodes, "FORM_16_TITLE") || hasCode(matchedSignalCodes, "AIS_TITLE");
  const supportCount = ["TAX_CREDIT", "PART", "TDS_LABEL"].filter((code) =>
    hasCode(matchedSignalCodes, code),
  ).length;

  let ruleOutcome: RuleClassificationOutcome;
  let documentType: DocumentType;

  if (negative && !hasTitle) {
    ruleOutcome = "UNKNOWN";
    documentType = "UNKNOWN";
  } else if (negative && hasTitle) {
    ruleOutcome = "UNCERTAIN";
    documentType = "UNKNOWN";
  } else if (hasTitle && supportCount >= 1) {
    ruleOutcome = "FORM_26AS";
    documentType = "FORM_26AS";
  } else if (hasTitle) {
    ruleOutcome = "UNCERTAIN";
    documentType = "UNKNOWN";
  } else {
    ruleOutcome = "UNKNOWN";
    documentType = "UNKNOWN";
  }

  return {
    documentId: input.documentId,
    documentType,
    method: "rule",
    ruleOutcome,
    matchedSignalCodes,
  };
}
