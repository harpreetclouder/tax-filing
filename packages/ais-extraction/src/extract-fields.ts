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

export const UNSUPPORTED_SECTION_CODES = ["INTEREST", "DIVIDEND", "SFT", "PROPERTY", "CG"] as const;
export type UnsupportedSectionCode = (typeof UNSUPPORTED_SECTION_CODES)[number];

export type LabeledRow = {
  kind: "SALARY_GROSS" | "TDS" | "ASSESSMENT_YEAR" | "EMPLOYER";
  pageNumber: number;
  line: string;
  amountMinor?: number;
  assessmentYear?: string;
  legalName?: string;
  tan?: string;
};

export type FieldExtractionBundle = {
  evidence: Evidence[];
  facts: TaxFact[];
  skippedUnsupportedSections: UnsupportedSectionCode[];
};

const SALARY_LABEL = /^(?:salary\s*(?:\/\s*employment\s+income)?|employment\s+income)\b/i;
const REPORTED_AMOUNT = /^reported\s+amount\b/i;
const TDS_LABEL = /^(?:tds(?:\s+on\s+salary)?|tax\s+deducted(?:\s+at\s+source)?)\b/i;
const AY_LABEL = /\bassessment\s+year\s+(\d{4}-\d{2})\b/i;
const EMPLOYER_LABEL = /^(?:employer|deductor)\s*:\s*(.+)$/i;
const TAN_INLINE = /\bTAN\s*[:\s]*([A-Z]{4}\d{5}[A-Z])\b/i;
const CATEGORY = /\binformation\s+category\s*:\s*(.+)$/i;

const SKIP_CATEGORY: Record<string, UnsupportedSectionCode> = {
  interest: "INTEREST",
  dividend: "DIVIDEND",
  sft: "SFT",
  property: "PROPERTY",
  "capital gain": "CG",
  "capital gains": "CG",
};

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

function skipCodeFor(category: string): UnsupportedSectionCode | undefined {
  return SKIP_CATEGORY[category.trim().toLowerCase()];
}

export function collectRowsFromPages(pageTexts: string[]): {
  rows: LabeledRow[];
  skippedUnsupportedSections: UnsupportedSectionCode[];
} {
  const rows: LabeledRow[] = [];
  const skipped = new Set<UnsupportedSectionCode>();
  let salarySection = false;

  for (const { pageNumber, line } of linesOnPages(pageTexts)) {
    const category = CATEGORY.exec(line)?.[1];
    if (category !== undefined) {
      const skip = skipCodeFor(category);
      if (skip !== undefined) {
        skipped.add(skip);
        salarySection = false;
        continue;
      }
      salarySection = /\bsalary\b|\bemployment\b/i.test(category);
      continue;
    }

    const skipLine = skipCodeFor(line);
    if (skipLine !== undefined) {
      skipped.add(skipLine);
      continue;
    }

    const ay = AY_LABEL.exec(line)?.[1];
    if (ay !== undefined) {
      try {
        parseAssessmentYear(ay);
        rows.push({ kind: "ASSESSMENT_YEAR", pageNumber, line, assessmentYear: ay });
      } catch {
        // ignore invalid AY
      }
    }

    const employer = EMPLOYER_LABEL.exec(line)?.[1];
    if (employer !== undefined && employer.trim().length > 0) {
      const tan = TAN_INLINE.exec(line)?.[1];
      const legalName = employer.replace(TAN_INLINE, "").replace(/\s+/g, " ").trim();
      if (legalName.length > 0) {
        const hit: LabeledRow = { kind: "EMPLOYER", pageNumber, line, legalName };
        if (tan !== undefined) {
          hit.tan = tan;
        }
        rows.push(hit);
      }
    }

    const amountMinor = amountOnLine(line);
    if (amountMinor === undefined) {
      continue;
    }
    if (SALARY_LABEL.test(line) || (salarySection && REPORTED_AMOUNT.test(line))) {
      rows.push({ kind: "SALARY_GROSS", pageNumber, line, amountMinor });
      continue;
    }
    if (TDS_LABEL.test(line)) {
      rows.push({ kind: "TDS", pageNumber, line, amountMinor });
    }
  }

  return { rows, skippedUnsupportedSections: [...skipped] };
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
  const base = {
    taxCase,
    assessmentYear: taxCase.assessmentYear,
    kind,
    category: kindCategory(kind),
    state: "UNKNOWN" as const,
    value: { type: "UNKNOWN" } as const,
    evidenceIds: [] as string[],
  };
  if (kind === "SALARY_GROSS") {
    return createExtractedFact({ ...base, incomeHead: "SALARIES" });
  }
  return createExtractedFact(base);
}

function evidenceFor(caseId: string, documentId: string, row: LabeledRow): Evidence {
  return createEvidence({
    caseId,
    documentId,
    method: "rule",
    locator: { pageNumber: row.pageNumber, extractedText: row.line },
  });
}

export function factsFromRows(input: {
  taxCase: TaxCase;
  documentId: string;
  rows: readonly LabeledRow[];
  skippedUnsupportedSections: readonly UnsupportedSectionCode[];
}): FieldExtractionBundle {
  const evidence: Evidence[] = [];
  const facts: TaxFact[] = [];
  const byKind = {
    SALARY_GROSS: input.rows.filter((row) => row.kind === "SALARY_GROSS"),
    TDS: input.rows.filter((row) => row.kind === "TDS"),
    ASSESSMENT_YEAR: input.rows.filter((row) => row.kind === "ASSESSMENT_YEAR"),
    EMPLOYER: input.rows.filter((row) => row.kind === "EMPLOYER"),
  };

  for (const row of byKind.SALARY_GROSS) {
    if (row.amountMinor === undefined) {
      continue;
    }
    const ev = evidenceFor(input.taxCase.caseId, input.documentId, row);
    evidence.push(ev);
    facts.push(
      createExtractedFact({
        taxCase: input.taxCase,
        assessmentYear: input.taxCase.assessmentYear,
        kind: "SALARY_GROSS",
        category: "INCOME",
        incomeHead: "SALARIES",
        state: "CANDIDATE",
        value: { type: "MONEY", currency: "INR", amountMinor: row.amountMinor },
        evidenceIds: [ev.evidenceId],
      }),
    );
  }
  if (byKind.SALARY_GROSS.length === 0) {
    facts.push(unknownFact(input.taxCase, "SALARY_GROSS"));
  }

  for (const row of byKind.TDS) {
    if (row.amountMinor === undefined) {
      continue;
    }
    const ev = evidenceFor(input.taxCase.caseId, input.documentId, row);
    evidence.push(ev);
    facts.push(
      createExtractedFact({
        taxCase: input.taxCase,
        assessmentYear: input.taxCase.assessmentYear,
        kind: "TDS",
        category: "TAX_CREDIT",
        state: "CANDIDATE",
        value: { type: "MONEY", currency: "INR", amountMinor: row.amountMinor },
        evidenceIds: [ev.evidenceId],
      }),
    );
  }
  if (byKind.TDS.length === 0) {
    facts.push(unknownFact(input.taxCase, "TDS"));
  }

  for (const row of byKind.ASSESSMENT_YEAR) {
    if (row.assessmentYear === undefined) {
      continue;
    }
    const ev = evidenceFor(input.taxCase.caseId, input.documentId, row);
    evidence.push(ev);
    const state = row.assessmentYear === input.taxCase.assessmentYear ? "CANDIDATE" : "NEEDS_REVIEW";
    facts.push(
      createExtractedFact({
        taxCase: input.taxCase,
        assessmentYear: input.taxCase.assessmentYear,
        kind: "ASSESSMENT_YEAR",
        category: "CASE_METADATA",
        state,
        value: { type: "ASSESSMENT_YEAR", year: row.assessmentYear },
        evidenceIds: [ev.evidenceId],
      }),
    );
  }
  if (byKind.ASSESSMENT_YEAR.length === 0) {
    facts.push(unknownFact(input.taxCase, "ASSESSMENT_YEAR"));
  }

  for (const row of byKind.EMPLOYER) {
    if (row.legalName === undefined) {
      continue;
    }
    const ev = evidenceFor(input.taxCase.caseId, input.documentId, row);
    evidence.push(ev);
    const value: EmployerValue = { type: "EMPLOYER", legalName: row.legalName };
    if (row.tan !== undefined) {
      value.tan = row.tan;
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
  if (byKind.EMPLOYER.length === 0) {
    facts.push(unknownFact(input.taxCase, "EMPLOYER"));
  }

  return {
    evidence,
    facts,
    skippedUnsupportedSections: [...input.skippedUnsupportedSections],
  };
}

export function extractAisFields(input: {
  taxCase: TaxCase;
  documentId: string;
  pageTexts: string[];
}): FieldExtractionBundle {
  if (typeof input.documentId !== "string" || input.documentId.length === 0) {
    reject("DOCUMENT_ID", "extractAisFields requires documentId");
  }
  if (!Array.isArray(input.pageTexts)) {
    reject("PAGE_TEXTS", "pageTexts must be an array");
  }
  const collected = collectRowsFromPages(input.pageTexts);
  return factsFromRows({
    taxCase: input.taxCase,
    documentId: input.documentId,
    rows: collected.rows,
    skippedUnsupportedSections: collected.skippedUnsupportedSections,
  });
}
