import { createEvidence, type Evidence } from "@tax-platform/evidence";
import {
  createExtractedFact,
  parseAssessmentYear,
  type EmployerValue,
  type FactKind,
  type TaxCase,
  type TaxFact,
} from "@tax-platform/tax-domain";
import { parseLabeledInrToPaise } from "./amount-parse.js";
import { reject } from "./errors.js";

export const UNSUPPORTED_SECTION_CODES = ["TCS", "CHALLAN", "ADVANCE_TAX"] as const;
export type UnsupportedSectionCode = (typeof UNSUPPORTED_SECTION_CODES)[number];

type TdsHit = {
  pageNumber: number;
  line: string;
  amountMinor: number;
  role: "row" | "total";
};

type AyHit = { pageNumber: number; line: string; assessmentYear: string };
type EmployerHit = { pageNumber: number; line: string; legalName: string; tan?: string };

export type FieldExtractionBundle = {
  evidence: Evidence[];
  facts: TaxFact[];
  skippedUnsupportedSections: UnsupportedSectionCode[];
  tdsRowCount: number;
};

const TDS_TOTAL = /^(?:total\s+tax\s+deducted|total\s+tds)\b/i;
const TDS_ROW = /^(?:tds\s+on\b|tax\s+deducted(?:\s+at\s+source)?)\b/i;
const AY_LABEL = /\bassessment\s+year\s+(\d{4}-\d{2})\b/i;
const DEDUCTOR_LABEL = /^(?:deductor|name of deductor|employer)\s*:\s*(.+)$/i;
const TAN_INLINE = /\bTAN\s*[:\s]*([A-Z]{4}\d{5}[A-Z])\b/i;
const SKIP_LINE = /^(?:tcs|challan|advance\s+tax|self[\s-]*assessment)\b/i;

function linesOnPages(pageTexts: string[]): Array<{ pageNumber: number; line: string }> {
  const out: Array<{ pageNumber: number; line: string }> = [];
  pageTexts.forEach((page, index) => {
    for (const raw of page.split(/\r?\n/)) {
      const line = raw.trim();
      if (line.length > 0) {
        out.push({ pageNumber: index + 1, line });
      }
    }
  });
  return out;
}

function amountOnLine(line: string): number | undefined {
  const match = /([\d,]+\.\d{1,2}|[\d,]+)\s*$/.exec(line);
  if (match === null) {
    return undefined;
  }
  const amountMinor = parseLabeledInrToPaise(match[1]!);
  return amountMinor === null ? undefined : amountMinor;
}

function skipCode(line: string): UnsupportedSectionCode | undefined {
  if (/^tcs\b/i.test(line)) {
    return "TCS";
  }
  if (/^challan\b/i.test(line)) {
    return "CHALLAN";
  }
  if (/^advance\s+tax\b|^self[\s-]*assessment\b/i.test(line)) {
    return "ADVANCE_TAX";
  }
  return undefined;
}

function kindCategory(kind: FactKind): TaxFact["category"] {
  switch (kind) {
    case "SALARY_GROSS":
    case "BANK_INTEREST":
      return "INCOME";
    case "TDS":
      return "TAX_CREDIT";
    case "ASSESSMENT_YEAR":
      return "CASE_METADATA";
    case "EMPLOYER":
      return "PARTY";
    default: {
      const _exhaustive: never = kind;
      return _exhaustive;
    }
  }
}

function unknownFact(taxCase: TaxCase, kind: FactKind): TaxFact {
  return createExtractedFact({
    taxCase,
    assessmentYear: taxCase.assessmentYear,
    kind,
    category: kindCategory(kind),
    state: "UNKNOWN",
    value: { type: "UNKNOWN" },
    evidenceIds: [],
  });
}

function evidenceFor(
  caseId: string,
  documentId: string,
  hit: { pageNumber: number; line: string },
): Evidence {
  return createEvidence({
    caseId,
    documentId,
    method: "rule",
    locator: { pageNumber: hit.pageNumber, extractedText: hit.line },
  });
}

export function extractForm26AsFields(input: {
  taxCase: TaxCase;
  documentId: string;
  pageTexts: string[];
}): FieldExtractionBundle {
  if (typeof input.documentId !== "string" || input.documentId.length === 0) {
    reject("DOCUMENT_ID", "extractForm26AsFields requires documentId");
  }
  if (!Array.isArray(input.pageTexts)) {
    reject("PAGE_TEXTS", "pageTexts must be an array");
  }

  const tdsHits: TdsHit[] = [];
  const ayHits: AyHit[] = [];
  const employerHits: EmployerHit[] = [];
  const skipped = new Set<UnsupportedSectionCode>();

  for (const { pageNumber, line } of linesOnPages(input.pageTexts)) {
    const skip = skipCode(line);
    if (skip !== undefined || SKIP_LINE.test(line)) {
      if (skip !== undefined) {
        skipped.add(skip);
      }
      continue;
    }

    const ay = AY_LABEL.exec(line)?.[1];
    if (ay !== undefined) {
      try {
        parseAssessmentYear(ay);
        ayHits.push({ pageNumber, line, assessmentYear: ay });
      } catch {
        // ignore invalid AY
      }
    }

    const deductor = DEDUCTOR_LABEL.exec(line)?.[1];
    if (deductor !== undefined && deductor.trim().length > 0) {
      const tan = TAN_INLINE.exec(line)?.[1];
      const legalName = deductor.replace(TAN_INLINE, "").replace(/\s+/g, " ").trim();
      if (legalName.length > 0) {
        const hit: EmployerHit = { pageNumber, line, legalName };
        if (tan !== undefined) {
          hit.tan = tan;
        }
        employerHits.push(hit);
      }
    }

    const amountMinor = amountOnLine(line);
    if (amountMinor === undefined) {
      continue;
    }
    if (TDS_TOTAL.test(line)) {
      tdsHits.push({ pageNumber, line, amountMinor, role: "total" });
      continue;
    }
    if (TDS_ROW.test(line)) {
      tdsHits.push({ pageNumber, line, amountMinor, role: "row" });
    }
  }

  const selectedTds = tdsHits.some((hit) => hit.role === "row")
    ? tdsHits.filter((hit) => hit.role === "row")
    : tdsHits.filter((hit) => hit.role === "total");

  const evidence: Evidence[] = [];
  const facts: TaxFact[] = [];

  for (const hit of selectedTds) {
    const ev = evidenceFor(input.taxCase.caseId, input.documentId, hit);
    evidence.push(ev);
    facts.push(
      createExtractedFact({
        taxCase: input.taxCase,
        assessmentYear: input.taxCase.assessmentYear,
        kind: "TDS",
        category: "TAX_CREDIT",
        state: "CANDIDATE",
        value: { type: "MONEY", currency: "INR", amountMinor: hit.amountMinor },
        evidenceIds: [ev.evidenceId],
      }),
    );
  }
  if (selectedTds.length === 0) {
    facts.push(unknownFact(input.taxCase, "TDS"));
  }

  for (const hit of ayHits) {
    const ev = evidenceFor(input.taxCase.caseId, input.documentId, hit);
    evidence.push(ev);
    const state = hit.assessmentYear === input.taxCase.assessmentYear ? "CANDIDATE" : "NEEDS_REVIEW";
    facts.push(
      createExtractedFact({
        taxCase: input.taxCase,
        assessmentYear: input.taxCase.assessmentYear,
        kind: "ASSESSMENT_YEAR",
        category: "CASE_METADATA",
        state,
        value: { type: "ASSESSMENT_YEAR", year: hit.assessmentYear },
        evidenceIds: [ev.evidenceId],
      }),
    );
  }
  if (ayHits.length === 0) {
    facts.push(unknownFact(input.taxCase, "ASSESSMENT_YEAR"));
  }

  for (const hit of employerHits) {
    const ev = evidenceFor(input.taxCase.caseId, input.documentId, hit);
    evidence.push(ev);
    const value: EmployerValue = { type: "EMPLOYER", legalName: hit.legalName };
    if (hit.tan !== undefined) {
      value.tan = hit.tan;
    }
    facts.push(
      createExtractedFact({
        taxCase: input.taxCase,
        assessmentYear: input.taxCase.assessmentYear,
        kind: "EMPLOYER",
        category: "PARTY",
        state: "CANDIDATE",
        value,
        evidenceIds: [ev.evidenceId],
      }),
    );
  }
  if (employerHits.length === 0) {
    facts.push(unknownFact(input.taxCase, "EMPLOYER"));
  }

  return {
    evidence,
    facts,
    skippedUnsupportedSections: [...skipped],
    tdsRowCount: selectedTds.length,
  };
}
