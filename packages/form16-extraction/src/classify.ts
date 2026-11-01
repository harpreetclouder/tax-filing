import type { DocumentType } from "@tax-platform/document-domain";
import { reject } from "./errors.js";

export type ClassificationMethod = "rule" | "llm";

/** Rules outcome before optional LLM fallback (LLM not in 003-01). */
export type RuleClassificationOutcome = "FORM_16" | "UNKNOWN" | "UNCERTAIN";

export type Form16Classification = {
  documentId: string;
  documentType: DocumentType;
  method: ClassificationMethod;
  ruleOutcome: RuleClassificationOutcome;
  /** Stable codes only — never raw page text. */
  matchedSignalCodes: string[];
};

export type ClassifyForm16Input = {
  documentId: string;
  /** Synthetic or OCR page texts. Never logged. */
  pageTexts: string[];
};

type Signal = {
  code: string;
  pattern: RegExp;
  weight: "strong" | "support" | "negative";
};

const SIGNALS: Signal[] = [
  { code: "FORM_16_TITLE", pattern: /\bform[\s.-]*16\b/i, weight: "strong" },
  {
    code: "SECTION_203",
    pattern: /\b(?:under\s+)?(?:section|u\/?s\.?)\s*203\b/i,
    weight: "strong",
  },
  { code: "PART_A", pattern: /\bpart\s*[-]?\s*a\b/i, weight: "support" },
  { code: "PART_B", pattern: /\bpart\s*[-]?\s*b\b/i, weight: "support" },
  {
    code: "GROSS_SALARY",
    pattern: /\bgross\s+salary\b/i,
    weight: "support",
  },
  {
    code: "TDS_LABEL",
    pattern: /\b(?:tax\s+deducted|tds)\b/i,
    weight: "support",
  },
  {
    code: "AIS_TITLE",
    pattern: /\bannual\s+information\s+statement\b|\(\s*ais\s*\)|\bais\b/i,
    weight: "negative",
  },
  {
    code: "FORM_26AS",
    pattern: /\bform[\s.-]*26[\s.-]*as\b|\b26as\b/i,
    weight: "negative",
  },
];

function joinPages(pageTexts: string[]): string {
  return pageTexts.join("\n");
}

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

/**
 * Rules-only Form 16 classifier.
 * Does not call an LLM. UNCERTAIN is returned for weak signal sets
 * so a later task may attach an optional structured LLM fallback.
 */
export function classifyForm16ByRules(input: ClassifyForm16Input): Form16Classification {
  if (typeof input.documentId !== "string" || input.documentId.length === 0) {
    reject("DOCUMENT_ID", "classifyForm16ByRules requires documentId");
  }
  if (!Array.isArray(input.pageTexts)) {
    reject("PAGE_TEXTS", "pageTexts must be an array");
  }

  const text = joinPages(input.pageTexts);
  const matchedSignalCodes = matchSignals(text);

  const negative =
    hasCode(matchedSignalCodes, "AIS_TITLE") || hasCode(matchedSignalCodes, "FORM_26AS");
  const hasForm16Title = hasCode(matchedSignalCodes, "FORM_16_TITLE");
  const hasSection203 = hasCode(matchedSignalCodes, "SECTION_203");
  const hasPartA = hasCode(matchedSignalCodes, "PART_A");
  const hasPartB = hasCode(matchedSignalCodes, "PART_B");
  const hasSalary = hasCode(matchedSignalCodes, "GROSS_SALARY");
  const hasTds = hasCode(matchedSignalCodes, "TDS_LABEL");
  const supportCount = [hasPartA, hasPartB, hasSalary, hasTds].filter(Boolean).length;

  let ruleOutcome: RuleClassificationOutcome;
  let documentType: DocumentType;

  if (negative && !hasForm16Title) {
    // Clear AIS / 26AS (or mixed without Form 16 title) — not Form 16.
    ruleOutcome = "UNKNOWN";
    documentType = "UNKNOWN";
  } else if (negative && hasForm16Title) {
    // Conflicting titles — do not guess Form 16.
    ruleOutcome = "UNCERTAIN";
    documentType = "UNKNOWN";
  } else if (hasForm16Title && (hasSection203 || supportCount >= 2)) {
    ruleOutcome = "FORM_16";
    documentType = "FORM_16";
  } else if (hasForm16Title && supportCount === 1) {
    ruleOutcome = "UNCERTAIN";
    documentType = "UNKNOWN";
  } else if (hasForm16Title) {
    // Title alone is not enough — do not guess.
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
