import { createEvidence, type Evidence } from "@tax-platform/evidence";
import {
  createExtractedFact,
  parseAssessmentYear,
  type EmployerValue,
  type FactKind,
  type FactState,
  type FactValue,
  type TaxCase,
  type TaxFact,
} from "@tax-platform/tax-domain";
import { parseLabeledInrToPaise } from "./amount-parse.js";
import { reject } from "./errors.js";

export type PageHit = {
  pageNumber: number;
  line: string;
  rawAmount?: string;
  amountMinor?: number;
  legalName?: string;
  tan?: string;
  assessmentYear?: string;
};

type FieldExtract = {
  kind: FactKind;
  hits: PageHit[];
};

const GROSS_SALARY_LABEL =
  /^(?:gross\s+salary|total\s+salary\s+income)\b[^\d₹]*([\d,]+\.\d{1,2}|[\d,]+)/i;
const TDS_LABEL =
  /^(?:tax\s+deducted(?:\s+at\s+source)?(?:\s*\(\s*tds\s*\))?|total\s+tax\s+deducted(?:\s*\/\s*deposited)?)\b[^\d₹]*([\d,]+\.\d{1,2}|[\d,]+)/i;
const AY_LABEL = /\bassessment\s+year\s+(\d{4}-\d{2})\b/i;
const EMPLOYER_LABEL = /^employer\s*:\s*(.+)$/i;
const TAN_INLINE = /\bTAN\s*[:\s]*([A-Z]{4}\d{5}[A-Z])\b/i;

/** Component lines that must never be summed into SALARY_GROSS. */
const COMPONENT_ONLY =
  /^(?:basic(?:\s+salary)?|house\s+rent\s+allowance|hra|special\s+allowance|perquisites?)\b/i;

function linesOnPages(pageTexts: string[]): Array<{ pageNumber: number; line: string }> {
  const out: Array<{ pageNumber: number; line: string }> = [];
  pageTexts.forEach((page, index) => {
    const pageNumber = index + 1;
    for (const raw of page.split(/\r?\n/)) {
      const line = raw.trim();
      if (line.length > 0) {
        out.push({ pageNumber, line });
      }
    }
  });
  return out;
}

function collectMoneyHits(
  pageTexts: string[],
  label: RegExp,
): PageHit[] {
  const hits: PageHit[] = [];
  for (const { pageNumber, line } of linesOnPages(pageTexts)) {
    if (COMPONENT_ONLY.test(line)) {
      continue;
    }
    const match = label.exec(line);
    if (!match) {
      continue;
    }
    const rawAmount = match[1]!;
    const amountMinor = parseLabeledInrToPaise(rawAmount);
    if (amountMinor === null) {
      continue;
    }
    hits.push({ pageNumber, line, rawAmount, amountMinor });
  }
  return hits;
}

function collectAyHits(pageTexts: string[]): PageHit[] {
  const hits: PageHit[] = [];
  for (const { pageNumber, line } of linesOnPages(pageTexts)) {
    const match = AY_LABEL.exec(line);
    if (!match) {
      continue;
    }
    const year = match[1]!;
    try {
      parseAssessmentYear(year);
    } catch {
      continue;
    }
    hits.push({ pageNumber, line, assessmentYear: year });
  }
  return hits;
}

function collectEmployerHits(pageTexts: string[]): PageHit[] {
  const hits: PageHit[] = [];
  for (const { pageNumber, line } of linesOnPages(pageTexts)) {
    const match = EMPLOYER_LABEL.exec(line);
    if (!match) {
      continue;
    }
    const legalName = match[1]!.trim();
    if (legalName.length === 0) {
      continue;
    }
    const tanMatch = TAN_INLINE.exec(line);
    const hit: PageHit = { pageNumber, line, legalName };
    const tan = tanMatch?.[1];
    if (tan !== undefined) {
      hit.tan = tan;
    }
    hits.push(hit);
  }
  return hits;
}

function uniqueMoneyValues(hits: PageHit[]): number[] {
  return [...new Set(hits.map((h) => h.amountMinor!).filter((v) => v !== undefined))];
}

function buildEvidence(
  caseId: string,
  documentId: string,
  hits: PageHit[],
): Evidence[] {
  return hits.map((hit) =>
    createEvidence({
      caseId,
      documentId,
      method: "rule",
      locator: {
        pageNumber: hit.pageNumber,
        extractedText: hit.line,
      },
    }),
  );
}

function unknownFact(
  taxCase: TaxCase,
  kind: FactKind,
  evidence: Evidence[],
  state: FactState = "UNKNOWN",
): TaxFact {
  const base = {
    taxCase,
    assessmentYear: taxCase.assessmentYear,
    kind,
    category: kindCategory(kind),
    state,
    value: { type: "UNKNOWN" } as const,
    evidenceIds: evidence.map((e) => e.evidenceId),
  };
  if (kind === "SALARY_GROSS") {
    return createExtractedFact({ ...base, incomeHead: "SALARIES" });
  }
  return createExtractedFact(base);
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

function moneyFact(
  taxCase: TaxCase,
  kind: "SALARY_GROSS" | "TDS",
  amountMinor: number,
  evidence: Evidence[],
): TaxFact {
  const value: FactValue = {
    type: "MONEY",
    currency: "INR",
    amountMinor,
  };
  if (kind === "SALARY_GROSS") {
    return createExtractedFact({
      taxCase,
      assessmentYear: taxCase.assessmentYear,
      kind,
      category: "INCOME",
      incomeHead: "SALARIES",
      state: "CANDIDATE",
      value,
      evidenceIds: evidence.map((e) => e.evidenceId),
    });
  }
  return createExtractedFact({
    taxCase,
    assessmentYear: taxCase.assessmentYear,
    kind,
    category: "TAX_CREDIT",
    state: "CANDIDATE",
    value,
    evidenceIds: evidence.map((e) => e.evidenceId),
  });
}

export type FieldExtractionBundle = {
  evidence: Evidence[];
  facts: TaxFact[];
};

/**
 * Extract labeled Form 16 totals only. Does not classify; caller must ensure FORM_16.
 * Does not sum salary components. Missing labels → UNKNOWN. Conflicts → NEEDS_REVIEW.
 */
export function extractForm16Fields(input: {
  taxCase: TaxCase;
  documentId: string;
  pageTexts: string[];
}): FieldExtractionBundle {
  if (typeof input.documentId !== "string" || input.documentId.length === 0) {
    reject("DOCUMENT_ID", "extractForm16Fields requires documentId");
  }
  if (!Array.isArray(input.pageTexts)) {
    reject("PAGE_TEXTS", "pageTexts must be an array");
  }

  const evidence: Evidence[] = [];
  const facts: TaxFact[] = [];

  const fields: FieldExtract[] = [
    { kind: "SALARY_GROSS", hits: collectMoneyHits(input.pageTexts, GROSS_SALARY_LABEL) },
    { kind: "TDS", hits: collectMoneyHits(input.pageTexts, TDS_LABEL) },
    { kind: "ASSESSMENT_YEAR", hits: collectAyHits(input.pageTexts) },
    { kind: "EMPLOYER", hits: collectEmployerHits(input.pageTexts) },
  ];

  for (const field of fields) {
    if (field.kind === "SALARY_GROSS" || field.kind === "TDS") {
      const values = uniqueMoneyValues(field.hits);
      if (values.length === 0) {
        const fact = unknownFact(input.taxCase, field.kind, []);
        facts.push(fact);
        continue;
      }
      if (values.length > 1) {
        const ev = buildEvidence(input.taxCase.caseId, input.documentId, field.hits);
        evidence.push(...ev);
        facts.push(unknownFact(input.taxCase, field.kind, ev, "NEEDS_REVIEW"));
        continue;
      }
      const hit = field.hits[0]!;
      const ev = buildEvidence(input.taxCase.caseId, input.documentId, [hit]);
      evidence.push(...ev);
      facts.push(moneyFact(input.taxCase, field.kind, values[0]!, ev));
      continue;
    }

    if (field.kind === "ASSESSMENT_YEAR") {
      const years = [...new Set(field.hits.map((h) => h.assessmentYear!).filter(Boolean))];
      if (years.length === 0) {
        facts.push(unknownFact(input.taxCase, "ASSESSMENT_YEAR", []));
        continue;
      }
      if (years.length > 1) {
        const ev = buildEvidence(input.taxCase.caseId, input.documentId, field.hits);
        evidence.push(...ev);
        facts.push(unknownFact(input.taxCase, "ASSESSMENT_YEAR", ev, "NEEDS_REVIEW"));
        continue;
      }
      const hit = field.hits[0]!;
      const ev = buildEvidence(input.taxCase.caseId, input.documentId, [hit]);
      evidence.push(...ev);
      const year = years[0]!;
      const state: FactState = year === input.taxCase.assessmentYear ? "CANDIDATE" : "NEEDS_REVIEW";
      facts.push(
        createExtractedFact({
          taxCase: input.taxCase,
          assessmentYear: input.taxCase.assessmentYear,
          kind: "ASSESSMENT_YEAR",
          category: "CASE_METADATA",
          state,
          value: { type: "ASSESSMENT_YEAR", year },
          evidenceIds: ev.map((e) => e.evidenceId),
        }),
      );
      continue;
    }

    if (field.kind === "EMPLOYER") {
      const names = [...new Set(field.hits.map((h) => h.legalName!).filter(Boolean))];
      if (names.length === 0) {
        facts.push(unknownFact(input.taxCase, "EMPLOYER", []));
        continue;
      }
      if (names.length > 1) {
        const ev = buildEvidence(input.taxCase.caseId, input.documentId, field.hits);
        evidence.push(...ev);
        facts.push(unknownFact(input.taxCase, "EMPLOYER", ev, "NEEDS_REVIEW"));
        continue;
      }
      const hit = field.hits[0]!;
      const ev = buildEvidence(input.taxCase.caseId, input.documentId, [hit]);
      evidence.push(...ev);
      const employerValue: EmployerValue = {
        type: "EMPLOYER",
        legalName: names[0]!,
      };
      if (hit.tan !== undefined) {
        employerValue.tan = hit.tan;
      }
      facts.push(
        createExtractedFact({
          taxCase: input.taxCase,
          assessmentYear: input.taxCase.assessmentYear,
          kind: "EMPLOYER",
          category: "PARTY",
          state: "CANDIDATE",
          value: employerValue,
          evidenceIds: ev.map((e) => e.evidenceId),
        }),
      );
    }
  }

  return { evidence, facts };
}
