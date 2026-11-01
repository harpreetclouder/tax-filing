import { randomUUID } from "node:crypto";
import { assertAyPyPair } from "./assessment-year.js";
import { reject } from "./errors.js";
import type { TaxFact } from "./tax-fact.js";

export type CaseStatus = "OPEN" | "CLOSED";

export const TAX_REGIMES = ["UNKNOWN", "NEW_115BAC", "OLD"] as const;
export type TaxRegime = (typeof TAX_REGIMES)[number];

export type TaxCase = {
  caseId: string;
  assessmentYear: string;
  previousYear: string;
  status: CaseStatus;
  taxRegime: TaxRegime;
  facts: readonly TaxFact[];
};

export type CreateTaxCaseInput = {
  caseId?: string;
  assessmentYear: string;
  previousYear: string;
  status?: CaseStatus;
  taxRegime?: TaxRegime;
};

export function createTaxCase(input: CreateTaxCaseInput): TaxCase {
  if (typeof input.assessmentYear !== "string" || input.assessmentYear.length === 0) {
    reject("AY_REQUIRED", "TaxCase requires assessmentYear");
  }
  if (typeof input.previousYear !== "string" || input.previousYear.length === 0) {
    reject("PY_REQUIRED", "TaxCase requires previousYear");
  }

  assertAyPyPair(input.assessmentYear, input.previousYear);

  const status = input.status ?? "OPEN";
  if (status !== "OPEN" && status !== "CLOSED") {
    reject("CASE_STATUS", "status must be OPEN or CLOSED");
  }

  const taxRegime = input.taxRegime ?? "UNKNOWN";
  if (taxRegime !== "UNKNOWN" && taxRegime !== "NEW_115BAC" && taxRegime !== "OLD") {
    reject("TAX_REGIME", "taxRegime must be UNKNOWN, NEW_115BAC, or OLD");
  }

  const caseId = input.caseId ?? randomUUID();
  if (caseId.length === 0) {
    reject("CASE_ID", "caseId is required");
  }

  return {
    caseId,
    assessmentYear: input.assessmentYear,
    previousYear: input.previousYear,
    status,
    taxRegime,
    facts: [],
  };
}
