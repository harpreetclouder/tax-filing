import type { TaxCase, TaxFact } from "@tax-platform/tax-domain";
import type { Evidence } from "@tax-platform/evidence";
import {
  applyReviewPolicyToFacts,
  type PolicyDecisionRecord,
} from "./apply-review-policy.js";
import { classifyAisByRules, type AisClassification } from "./classify.js";
import {
  extractAisFields,
  factsFromRows,
  type UnsupportedSectionCode,
} from "./extract-fields.js";
import { reject } from "./errors.js";
import { parseAisCsv, parseAisJson } from "./parse-structured.js";

export type ExtractionFailureClass = "NOT_AIS" | "MALFORMED" | "EMPTY";

export type ExtractionFailure = {
  failureClass: ExtractionFailureClass;
  code: string;
};

export type AisExtractionResult = {
  documentId: string;
  classification: AisClassification;
  evidence: Evidence[];
  facts: TaxFact[];
  policyDecisions: PolicyDecisionRecord[];
  skippedUnsupportedSections: UnsupportedSectionCode[];
  failure?: ExtractionFailure;
};

export type ExtractAisInput = {
  taxCase: TaxCase;
  documentId: string;
  pageTexts?: string[];
  jsonText?: string;
  csvText?: string;
};

function isBlankPages(pageTexts: string[]): boolean {
  return pageTexts.length === 0 || pageTexts.every((page) => page.trim().length === 0);
}

function looksMalformed(pageTexts: string[]): boolean {
  const joined = pageTexts.join("\n");
  if (joined.includes("\0") || /[\x00-\x08\x0E-\x1F]/.test(joined)) {
    return true;
  }
  if (/%PDF-/i.test(joined) && !/\bannual\s+information\s+statement\b/i.test(joined)) {
    return true;
  }
  return false;
}

function isPasswordProtected(pageTexts: string[]): boolean {
  return pageTexts.some((page) => /password\s*protected|encrypted\s*pdf/i.test(page));
}

function emptyResult(
  documentId: string,
  classification: AisClassification,
  failure: ExtractionFailure,
): AisExtractionResult {
  return {
    documentId,
    classification,
    evidence: [],
    facts: [],
    policyDecisions: [],
    skippedUnsupportedSections: [],
    failure,
  };
}

function classifyTexts(input: ExtractAisInput): string[] {
  const texts: string[] = input.pageTexts === undefined ? [] : [...input.pageTexts];
  if (input.jsonText !== undefined) {
    texts.push(input.jsonText);
  }
  if (input.csvText !== undefined) {
    texts.push("Annual Information Statement", input.csvText);
  }
  return texts;
}

export function extractAis(input: ExtractAisInput): AisExtractionResult {
  if (typeof input.documentId !== "string" || input.documentId.length === 0) {
    reject("DOCUMENT_ID", "extractAis requires documentId");
  }

  const pageTexts = input.pageTexts ?? [];
  const classifyPages = classifyTexts(input);
  const classification = classifyAisByRules({
    documentId: input.documentId,
    pageTexts: classifyPages,
  });

  if (input.jsonText === undefined && input.csvText === undefined && isBlankPages(pageTexts)) {
    return emptyResult(input.documentId, classification, {
      failureClass: "EMPTY",
      code: "NO_USABLE_PAGES",
    });
  }

  if (pageTexts.length > 0 && isPasswordProtected(pageTexts)) {
    return emptyResult(input.documentId, classification, {
      failureClass: "MALFORMED",
      code: "PASSWORD_PROTECTED",
    });
  }

  if (pageTexts.length > 0 && looksMalformed(pageTexts) && input.jsonText === undefined && input.csvText === undefined) {
    return emptyResult(input.documentId, classification, {
      failureClass: "MALFORMED",
      code: "UNREADABLE_CONTENT",
    });
  }

  if (input.jsonText !== undefined) {
    try {
      JSON.parse(input.jsonText);
    } catch {
      return emptyResult(input.documentId, classification, {
        failureClass: "MALFORMED",
        code: "INVALID_JSON",
      });
    }
  }

  if (classification.documentType !== "AIS") {
    return emptyResult(input.documentId, classification, {
      failureClass: "NOT_AIS",
      code: classification.ruleOutcome,
    });
  }

  try {
    const fields =
      input.jsonText !== undefined
        ? (() => {
            const parsed = parseAisJson(input.jsonText);
            return factsFromRows({
              taxCase: input.taxCase,
              documentId: input.documentId,
              rows: parsed.rows,
              skippedUnsupportedSections: parsed.skippedUnsupportedSections,
            });
          })()
        : input.csvText !== undefined
          ? (() => {
              const parsed = parseAisCsv(input.csvText);
              return factsFromRows({
                taxCase: input.taxCase,
                documentId: input.documentId,
                rows: parsed.rows,
                skippedUnsupportedSections: parsed.skippedUnsupportedSections,
              });
            })()
          : extractAisFields({
              taxCase: input.taxCase,
              documentId: input.documentId,
              pageTexts,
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
    };
  } catch (error) {
    if (error instanceof SyntaxError) {
      return emptyResult(input.documentId, classification, {
        failureClass: "MALFORMED",
        code: "INVALID_JSON",
      });
    }
    throw error;
  }
}
