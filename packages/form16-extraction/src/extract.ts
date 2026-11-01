import type { TaxCase, TaxFact } from "@tax-platform/tax-domain";
import type { Evidence } from "@tax-platform/evidence";
import {
  applyReviewPolicyToFacts,
  type PolicyDecisionRecord,
} from "./apply-review-policy.js";
import { classifyForm16ByRules, type Form16Classification } from "./classify.js";
import { extractForm16Fields } from "./extract-fields.js";
import { reject } from "./errors.js";

export type ExtractionFailureClass = "NOT_FORM_16" | "MALFORMED" | "EMPTY";

export type ExtractionFailure = {
  failureClass: ExtractionFailureClass;
  code: string;
};

export type Form16ExtractionResult = {
  documentId: string;
  classification: Form16Classification;
  evidence: Evidence[];
  facts: TaxFact[];
  policyDecisions: PolicyDecisionRecord[];
  /** Set when the pipeline stops without Form 16 facts (does not throw). */
  failure?: ExtractionFailure;
};

function isBlankPages(pageTexts: string[]): boolean {
  return pageTexts.length === 0 || pageTexts.every((p) => p.trim().length === 0);
}

/** Heuristic: control chars / PDF binary markers without Form 16 structure. */
function looksMalformed(pageTexts: string[]): boolean {
  const joined = pageTexts.join("\n");
  if (joined.includes("\0") || /[\x00-\x08\x0E-\x1F]/.test(joined)) {
    return true;
  }
  if (/%PDF-/i.test(joined) && !/\bform[\s.-]*16\b/i.test(joined)) {
    return true;
  }
  return false;
}

function emptyResult(
  documentId: string,
  classification: Form16Classification,
  failure: ExtractionFailure,
): Form16ExtractionResult {
  return {
    documentId,
    classification,
    evidence: [],
    facts: [],
    policyDecisions: [],
    failure,
  };
}

/**
 * Classify then extract labeled Form 16 totals, then apply review-policy/v1.
 * Non-FORM_16 / empty / malformed → empty facts + recorded `failure` (no crash).
 * Never calculates tax, compiles ITR, or files. Never ACCEPTED.
 */
export function extractForm16(input: {
  taxCase: TaxCase;
  documentId: string;
  pageTexts: string[];
}): Form16ExtractionResult {
  if (typeof input.documentId !== "string" || input.documentId.length === 0) {
    reject("DOCUMENT_ID", "extractForm16 requires documentId");
  }
  if (!Array.isArray(input.pageTexts)) {
    reject("PAGE_TEXTS", "pageTexts must be an array");
  }

  if (isBlankPages(input.pageTexts)) {
    const classification = classifyForm16ByRules({
      documentId: input.documentId,
      pageTexts: input.pageTexts,
    });
    return emptyResult(input.documentId, classification, {
      failureClass: "EMPTY",
      code: "NO_USABLE_PAGES",
    });
  }

  if (looksMalformed(input.pageTexts)) {
    const classification = classifyForm16ByRules({
      documentId: input.documentId,
      pageTexts: input.pageTexts,
    });
    return emptyResult(input.documentId, classification, {
      failureClass: "MALFORMED",
      code: "UNREADABLE_CONTENT",
    });
  }

  const classification = classifyForm16ByRules({
    documentId: input.documentId,
    pageTexts: input.pageTexts,
  });

  if (classification.documentType !== "FORM_16") {
    return emptyResult(input.documentId, classification, {
      failureClass: "NOT_FORM_16",
      code: classification.ruleOutcome,
    });
  }

  const { evidence, facts: rawFacts } = extractForm16Fields({
    taxCase: input.taxCase,
    documentId: input.documentId,
    pageTexts: input.pageTexts,
  });

  const { facts, policyDecisions } = applyReviewPolicyToFacts({
    facts: rawFacts,
    evidence,
  });

  return {
    documentId: input.documentId,
    classification,
    evidence,
    facts,
    policyDecisions,
  };
}
