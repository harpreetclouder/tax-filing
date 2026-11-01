import { createEvidence, type Evidence } from "@tax-platform/evidence";
import {
  createExtractedFact,
  parseAssessmentYear,
  type TaxCase,
  type TaxFact,
} from "@tax-platform/tax-domain";
import { applyReviewPolicyToFacts, type PolicyDecisionRecord } from "./apply-review-policy.js";
import { parseLabeledInrToPaise } from "./amount-parse.js";
import { classifyInterestByRules, type InterestClassification } from "./classify.js";
import { reject } from "./errors.js";

export type BankInterestExtractionResult = {
  documentId: string;
  classification: InterestClassification;
  parsePath: "pages" | "csv";
  evidence: Evidence[];
  facts: TaxFact[];
  policyDecisions: PolicyDecisionRecord[];
  failure?: { failureClass: "NOT_INTEREST_CERTIFICATE" | "MALFORMED" | "EMPTY"; code: string };
};

const INTEREST_LABEL = /^(?:interest\s+credited|interest\s+earned|interest)\b/i;
const AY_LABEL = /\bassessment\s+year\s+(\d{4}-\d{2})\b/i;
const ACCOUNT_FULL = /\b\d{9,18}\b/;

function amountOnLine(line: string): number | undefined {
  const match = /([\d,]+\.\d{1,2}|[\d,]+)\s*$/.exec(line);
  if (match === null) {
    return undefined;
  }
  const amountMinor = parseLabeledInrToPaise(match[1]!);
  return amountMinor === null ? undefined : amountMinor;
}

function extractFromLines(
  taxCase: TaxCase,
  documentId: string,
  lines: Array<{ pageNumber: number; line: string }>,
): { evidence: Evidence[]; facts: TaxFact[] } {
  const evidence: Evidence[] = [];
  const facts: TaxFact[] = [];
  for (const { pageNumber, line } of lines) {
    if (ACCOUNT_FULL.test(line) && !/xxxx/i.test(line)) {
      continue;
    }
    const ay = AY_LABEL.exec(line)?.[1];
    if (ay !== undefined) {
      try {
        parseAssessmentYear(ay);
        const ev = createEvidence({
          caseId: taxCase.caseId,
          documentId,
          method: "rule",
          locator: { pageNumber, extractedText: line },
        });
        evidence.push(ev);
        facts.push(
          createExtractedFact({
            taxCase,
            assessmentYear: taxCase.assessmentYear,
            kind: "ASSESSMENT_YEAR",
            category: "CASE_METADATA",
            state: ay === taxCase.assessmentYear ? "CANDIDATE" : "NEEDS_REVIEW",
            value: { type: "ASSESSMENT_YEAR", year: ay },
            evidenceIds: [ev.evidenceId],
          }),
        );
      } catch {
        // ignore
      }
    }
    if (!INTEREST_LABEL.test(line)) {
      continue;
    }
    const amountMinor = amountOnLine(line);
    if (amountMinor === undefined) {
      continue;
    }
    const ev = createEvidence({
      caseId: taxCase.caseId,
      documentId,
      method: "rule",
      locator: { pageNumber, extractedText: line.replace(/\d{9,18}/g, "XXXX") },
    });
    evidence.push(ev);
    facts.push(
      createExtractedFact({
        taxCase,
        assessmentYear: taxCase.assessmentYear,
        kind: "BANK_INTEREST",
        category: "INCOME",
        incomeHead: "OTHER_SOURCES",
        state: "CANDIDATE",
        value: { type: "MONEY", currency: "INR", amountMinor },
        evidenceIds: [ev.evidenceId],
      }),
    );
  }
  if (!facts.some((fact) => fact.kind === "BANK_INTEREST")) {
    facts.push(
      createExtractedFact({
        taxCase,
        assessmentYear: taxCase.assessmentYear,
        kind: "BANK_INTEREST",
        category: "INCOME",
        incomeHead: "OTHER_SOURCES",
        state: "UNKNOWN",
        value: { type: "UNKNOWN" },
        evidenceIds: [],
      }),
    );
  }
  return { evidence, facts };
}

function parseCsv(csvText: string): Array<{ pageNumber: number; line: string }> {
  const lines = csvText.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.length > 0);
  const header = lines[0]?.toLowerCase() ?? "";
  if (!header.includes("interest") && !header.includes("amount") && !header.includes("label")) {
    return [];
  }
  const out: Array<{ pageNumber: number; line: string }> = [];
  for (let i = 1; i < lines.length; i += 1) {
    const cells = lines[i]!.split(",").map((cell) => cell.trim().replace(/^"|"$/g, ""));
    const label = cells[0] ?? "";
    const amount = cells[1] ?? "";
    out.push({ pageNumber: i, line: `${label} ........ ${amount}` });
  }
  return out;
}

export function extractBankInterest(input: {
  taxCase: TaxCase;
  documentId: string;
  pageTexts?: string[];
  csvText?: string;
}): BankInterestExtractionResult {
  if (typeof input.documentId !== "string" || input.documentId.length === 0) {
    reject("DOCUMENT_ID", "extractBankInterest requires documentId");
  }
  const pageTexts = input.pageTexts ?? [];
  const classifyPages =
    input.csvText !== undefined ? ["Interest Certificate", "Interest credited", input.csvText] : pageTexts;
  const classification = classifyInterestByRules({
    documentId: input.documentId,
    pageTexts: classifyPages,
  });

  if (input.csvText === undefined && (pageTexts.length === 0 || pageTexts.every((page) => page.trim().length === 0))) {
    return {
      documentId: input.documentId,
      classification,
      parsePath: "pages",
      evidence: [],
      facts: [],
      policyDecisions: [],
      failure: { failureClass: "EMPTY", code: "NO_USABLE_PAGES" },
    };
  }
  if (pageTexts.some((page) => /password\s*protected/i.test(page))) {
    return {
      documentId: input.documentId,
      classification,
      parsePath: "pages",
      evidence: [],
      facts: [],
      policyDecisions: [],
      failure: { failureClass: "MALFORMED", code: "PASSWORD_PROTECTED" },
    };
  }
  if (classification.documentType !== "INTEREST_CERTIFICATE") {
    return {
      documentId: input.documentId,
      classification,
      parsePath: input.csvText !== undefined ? "csv" : "pages",
      evidence: [],
      facts: [],
      policyDecisions: [],
      failure: { failureClass: "NOT_INTEREST_CERTIFICATE", code: classification.ruleOutcome },
    };
  }

  const lines =
    input.csvText !== undefined
      ? parseCsv(input.csvText)
      : pageTexts.flatMap((page, index) =>
          page
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter((line) => line.length > 0)
            .map((line) => ({ pageNumber: index + 1, line })),
        );
  const fields = extractFromLines(input.taxCase, input.documentId, lines);
  const reviewed = applyReviewPolicyToFacts(fields);
  return {
    documentId: input.documentId,
    classification,
    parsePath: input.csvText !== undefined ? "csv" : "pages",
    evidence: fields.evidence,
    facts: reviewed.facts,
    policyDecisions: reviewed.policyDecisions,
  };
}
