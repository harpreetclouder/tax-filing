import type { DocumentType } from "@tax-platform/document-domain";
import { reject } from "./errors.js";

export type ClassificationMethod = "rule" | "llm";

export type RuleClassificationOutcome = "AIS" | "UNKNOWN" | "UNCERTAIN";

export type AisClassification = {
  documentId: string;
  documentType: DocumentType;
  method: ClassificationMethod;
  ruleOutcome: RuleClassificationOutcome;
  matchedSignalCodes: string[];
};

export type ClassifyAisInput = {
  documentId: string;
  pageTexts: string[];
};

type Signal = {
  code: string;
  pattern: RegExp;
  weight: "strong" | "support" | "negative";
};

const SIGNALS: Signal[] = [
  {
    code: "AIS_TITLE",
    pattern: /\bannual\s+information\s+statement\b/i,
    weight: "strong",
  },
  {
    code: "AIS_STRUCTURE",
    pattern: /\binformation\s+category\b|\btaxpayer\s+information\s+summary\b|\btis\b/i,
    weight: "support",
  },
  {
    code: "SALARY_CATEGORY",
    pattern: /\bsalary\b|\bemployment\s+income\b/i,
    weight: "support",
  },
  {
    code: "TDS_LABEL",
    pattern: /\b(?:tax\s+deducted|tds)\b/i,
    weight: "support",
  },
  { code: "FORM_16_TITLE", pattern: /\bform[\s.-]*16\b/i, weight: "negative" },
  { code: "FORM_26AS", pattern: /\bform[\s.-]*26[\s.-]*as\b|\b26as\b/i, weight: "negative" },
];

function matchSignals(text: string): string[] {
  const matched: string[] = [];
  for (const signal of SIGNALS) {
    if (signal.pattern.test(text)) {
      matched.push(signal.code);
    }
  }
  return matched;
}

function hasCode(matched: string[], code: string): boolean {
  return matched.includes(code);
}

export function classifyAisByRules(input: ClassifyAisInput): AisClassification {
  if (typeof input.documentId !== "string" || input.documentId.length === 0) {
    reject("DOCUMENT_ID", "classifyAisByRules requires documentId");
  }
  if (!Array.isArray(input.pageTexts)) {
    reject("PAGE_TEXTS", "pageTexts must be an array");
  }

  const matchedSignalCodes = matchSignals(input.pageTexts.join("\n"));
  const hasAisTitle = hasCode(matchedSignalCodes, "AIS_TITLE");
  const negative =
    hasCode(matchedSignalCodes, "FORM_16_TITLE") || hasCode(matchedSignalCodes, "FORM_26AS");
  const supportCount = ["AIS_STRUCTURE", "SALARY_CATEGORY", "TDS_LABEL"].filter((code) =>
    hasCode(matchedSignalCodes, code),
  ).length;

  let ruleOutcome: RuleClassificationOutcome;
  let documentType: DocumentType;

  if (negative && !hasAisTitle) {
    ruleOutcome = "UNKNOWN";
    documentType = "UNKNOWN";
  } else if (negative && hasAisTitle) {
    ruleOutcome = "UNCERTAIN";
    documentType = "UNKNOWN";
  } else if (hasAisTitle && supportCount >= 1) {
    ruleOutcome = "AIS";
    documentType = "AIS";
  } else if (hasAisTitle) {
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
