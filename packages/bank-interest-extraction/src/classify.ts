import type { DocumentType } from "@tax-platform/document-domain";
import { reject } from "./errors.js";

export type RuleClassificationOutcome = "INTEREST_CERTIFICATE" | "UNKNOWN" | "UNCERTAIN";

export type InterestClassification = {
  documentId: string;
  documentType: DocumentType;
  method: "rule";
  ruleOutcome: RuleClassificationOutcome;
  matchedSignalCodes: string[];
};

export function classifyInterestByRules(input: {
  documentId: string;
  pageTexts: string[];
}): InterestClassification {
  if (typeof input.documentId !== "string" || input.documentId.length === 0) {
    reject("DOCUMENT_ID", "classifyInterestByRules requires documentId");
  }
  const text = input.pageTexts.join("\n");
  const matched: string[] = [];
  if (/\binterest\s+certificate\b/i.test(text)) {
    matched.push("INTEREST_CERTIFICATE_TITLE");
  }
  if (/\bform[\s.-]*16a\b/i.test(text) && /\binterest\b/i.test(text)) {
    matched.push("FORM_16A_INTEREST");
  }
  if (/\binterest\s+credited\b|\binterest\s+earned\b/i.test(text)) {
    matched.push("INTEREST_LABEL");
  }
  if (/\bbank\s+statement\b/i.test(text)) {
    matched.push("BANK_STATEMENT_TITLE");
  }

  const hasCert = matched.includes("INTEREST_CERTIFICATE_TITLE") || matched.includes("FORM_16A_INTEREST");
  const hasLabel = matched.includes("INTEREST_LABEL");
  const hasStatement = matched.includes("BANK_STATEMENT_TITLE");

  let ruleOutcome: RuleClassificationOutcome = "UNKNOWN";
  let documentType: DocumentType = "UNKNOWN";
  if (hasCert && hasLabel) {
    ruleOutcome = "INTEREST_CERTIFICATE";
    documentType = "INTEREST_CERTIFICATE";
  } else if (hasCert || (hasLabel && !hasStatement)) {
    ruleOutcome = "UNCERTAIN";
  } else if (hasStatement) {
    ruleOutcome = "UNKNOWN";
  }

  return {
    documentId: input.documentId,
    documentType,
    method: "rule",
    ruleOutcome,
    matchedSignalCodes: matched,
  };
}
