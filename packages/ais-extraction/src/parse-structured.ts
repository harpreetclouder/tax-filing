import { parseAssessmentYear } from "@tax-platform/tax-domain";
import { parseLabeledInrToPaise } from "./amount-parse.js";
import type { LabeledRow, UnsupportedSectionCode } from "./extract-fields.js";

const SKIP_SECTIONS: Record<string, UnsupportedSectionCode> = {
  interest: "INTEREST",
  dividend: "DIVIDEND",
  sft: "SFT",
  property: "PROPERTY",
  cg: "CG",
  "capital-gain": "CG",
  "capital_gain": "CG",
};

export type StructuredParse = {
  rows: LabeledRow[];
  skippedUnsupportedSections: UnsupportedSectionCode[];
  classifyText: string;
};

type JsonRow = {
  section?: unknown;
  label?: unknown;
  amount?: unknown;
  employer?: unknown;
  tan?: unknown;
};

type SyntheticAisJson = {
  title?: unknown;
  assessmentYear?: unknown;
  rows?: unknown;
};

function skipForSection(section: string): UnsupportedSectionCode | undefined {
  return SKIP_SECTIONS[section.trim().toLowerCase()];
}

function pushMoney(
  rows: LabeledRow[],
  kind: "SALARY_GROSS" | "TDS",
  amount: string,
  line: string,
  pageNumber: number,
): void {
  const amountMinor = parseLabeledInrToPaise(amount);
  if (amountMinor === null) {
    return;
  }
  rows.push({ kind, pageNumber, line, amountMinor });
}

function pushEmployer(
  rows: LabeledRow[],
  employer: string,
  tan: string | undefined,
  line: string,
  pageNumber: number,
): void {
  const hit: LabeledRow = { kind: "EMPLOYER", pageNumber, line, legalName: employer };
  if (tan !== undefined && tan.length > 0) {
    hit.tan = tan;
  }
  rows.push(hit);
}

function ingestRow(
  rows: LabeledRow[],
  skipped: Set<UnsupportedSectionCode>,
  row: JsonRow,
  pageNumber: number,
): void {
  if (typeof row.section !== "string") {
    return;
  }
  const skip = skipForSection(row.section);
  if (skip !== undefined) {
    skipped.add(skip);
    return;
  }
  const label = typeof row.label === "string" ? row.label : row.section;
  const amount = typeof row.amount === "string" ? row.amount : undefined;
  const employer = typeof row.employer === "string" ? row.employer : undefined;
  const tan = typeof row.tan === "string" ? row.tan : undefined;
  const line = [label, amount, employer, tan].filter((part) => part !== undefined).join(" ");

  if (row.section === "salary" && amount !== undefined) {
    pushMoney(rows, "SALARY_GROSS", amount, line, pageNumber);
  }
  if (row.section === "tds" && amount !== undefined) {
    pushMoney(rows, "TDS", amount, line, pageNumber);
  }
  if (row.section === "employer" || employer !== undefined) {
    if (employer !== undefined && employer.length > 0) {
      pushEmployer(rows, employer, tan, line, pageNumber);
    }
  }
}

export function parseAisJson(jsonText: string): StructuredParse {
  const parsed = JSON.parse(jsonText) as SyntheticAisJson;
  const rows: LabeledRow[] = [];
  const skipped = new Set<UnsupportedSectionCode>();
  if (typeof parsed.assessmentYear === "string") {
    try {
      parseAssessmentYear(parsed.assessmentYear);
      rows.push({
        kind: "ASSESSMENT_YEAR",
        pageNumber: 1,
        line: `Assessment Year ${parsed.assessmentYear}`,
        assessmentYear: parsed.assessmentYear,
      });
    } catch {
      // ignore invalid
    }
  }
  if (Array.isArray(parsed.rows)) {
    parsed.rows.forEach((row, index) => {
      if (row !== null && typeof row === "object") {
        ingestRow(rows, skipped, row as JsonRow, index + 1);
      }
    });
  }
  const title = typeof parsed.title === "string" ? parsed.title : "Annual Information Statement";
  return { rows, skippedUnsupportedSections: [...skipped], classifyText: title };
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;
  for (const char of line) {
    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (char === "," && !inQuotes) {
      cells.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  cells.push(current.trim());
  return cells;
}

export function parseAisCsv(csvText: string): StructuredParse {
  const lines = csvText.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.length > 0);
  const header = lines[0];
  if (header === undefined) {
    return {
      rows: [],
      skippedUnsupportedSections: [],
      classifyText: "Annual Information Statement",
    };
  }
  const columns = splitCsvLine(header).map((col) => col.toLowerCase());
  const rows: LabeledRow[] = [];
  const skipped = new Set<UnsupportedSectionCode>();
  for (let i = 1; i < lines.length; i += 1) {
    const cells = splitCsvLine(lines[i]!);
    const record: Record<string, string> = {};
    columns.forEach((col, index) => {
      record[col] = cells[index] ?? "";
    });
    ingestRow(
      rows,
      skipped,
      {
        section: record.section,
        label: record.label,
        amount: record.amount,
        employer: record.employer,
        tan: record.tan,
      },
      i,
    );
  }
  return {
    rows,
    skippedUnsupportedSections: [...skipped],
    classifyText: "Annual Information Statement",
  };
}
