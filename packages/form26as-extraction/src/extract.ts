import type { Evidence } from "@tax-platform/evidence";
import type { TaxCase, TaxFact } from "@tax-platform/tax-domain";
import {
  applyReviewPolicyToFacts,
  type PolicyDecisionRecord,
} from "./apply-review-policy.js";
import { classifyForm26AsByRules, type Form26AsClassification } from "./classify.js";
import { extractForm26AsFields, type UnsupportedSectionCode } from "./extract-fields.js";
import { reject } from "./errors.js";

export type ExtractionFailureClass = "NOT_FORM_26AS" | "MALFORMED" | "EMPTY";

export type ExtractionFailure = {
  failureClass: ExtractionFailureClass;
  code: string;
};

export type Form26AsExtractionResult = {
  documentId: string;
  classification: Form26AsClassification;
  evidence: Evidence[];
  facts: TaxFact[];
  policyDecisions: PolicyDecisionRecord[];
  skippedUnsupportedSections: UnsupportedSectionCode[];
  tdsRowCount: number;
  failure?: ExtractionFailure;
};

export type ExtractForm26AsInput = {
  taxCase: TaxCase;
  documentId: string;
  pageTexts: string[];
};

function isBlankPages(pageTexts: string[]): boolean {
  return pageTexts.length === 0 || pageTexts.every((page) => page.trim().length === 0);
}

function looksMalformed(pageTexts: string[]): boolean {
  const joined = pageTexts.join("\n");
  if (joined.includes("\0") || /[\x00-\x08\x0E-\x1F]/.test(joined)) {
    return true;
  }
  if (/%PDF-/i.test(joined) && !/\bform[\s.-]*26[\s.-]*as\b|\b26as\b/i.test(joined)) {
    return true;
  }
  return false;
}

function emptyResult(
  documentId: string,
  classification: Form26AsClassification,
  failure: ExtractionFailure,
): Form26AsExtractionResult {
  return {
    documentId,
    classification,
    evidence: [],
    facts: [],
    policyDecisions: [],
    skippedUnsupportedSections: [],
    tdsRowCount: 0,
    failure,
  };
}

export function extractForm26As(input: ExtractForm26AsInput): Form26AsExtractionResult {
  if (typeof input.documentId !== "string" || input.documentId.length === 0) {
    reject("DOCUMENT_ID", "extractForm26As requires documentId");
  }
  if (!Array.isArray(input.pageTexts)) {
    reject("PAGE_TEXTS", "pageTexts must be an array");
  }

  const classification = classifyForm26AsByRules({
    documentId: input.documentId,
    pageTexts: input.pageTexts,
  });

  if (isBlankPages(input.pageTexts)) {
    return emptyResult(input.documentId, classification, {
      failureClass: "EMPTY",
      code: "NO_USABLE_PAGES",
    });
  }

  if (looksMalformed(input.pageTexts)) {
    return emptyResult(input.documentId, classification, {
      failureClass: "MALFORMED",
      code: "UNREADABLE_CONTENT",
    });
  }

  if (classification.documentType !== "FORM_26AS") {
    return emptyResult(input.documentId, classification, {
      failureClass: "NOT_FORM_26AS",
      code: classification.ruleOutcome,
    });
  }

  const fields = extractForm26AsFields({
    taxCase: input.taxCase,
    documentId: input.documentId,
    pageTexts: input.pageTexts,
  });
  const { facts, policyDecisions } = applyReviewPolicyToFacts({
    facts: fields.facts,
    evidence: fields.evidence,
  });

  return {
    documentId: input.documentId,
    classification,
    evidence: fields.evidence,
    facts,
    policyDecisions,
    skippedUnsupportedSections: fields.skippedUnsupportedSections,
    tdsRowCount: fields.tdsRowCount,
  };
}
