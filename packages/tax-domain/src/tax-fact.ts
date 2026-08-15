import { randomUUID } from "node:crypto";
import { reject } from "./errors.js";
import { assertFactValue, type FactValue } from "./fact-value.js";
import type { TaxCase } from "./tax-case.js";

export type FactKind = "SALARY_GROSS" | "TDS" | "ASSESSMENT_YEAR" | "EMPLOYER";
export type FactCategory = "INCOME" | "TAX_CREDIT" | "PARTY" | "CASE_METADATA";
export type IncomeHead = "SALARIES" | "HOUSE_PROPERTY" | "PGBP" | "CAPITAL_GAINS" | "OTHER_SOURCES";
export type FactState =
  | "CANDIDATE"
  | "UNKNOWN"
  | "NEEDS_REVIEW"
  | "ACCEPTED"
  | "REJECTED"
  | "SUPERSEDED";

const EXTRACTION_STATES: ReadonlySet<FactState> = new Set(["CANDIDATE", "UNKNOWN", "NEEDS_REVIEW"]);

export type TaxFact = {
  factId: string;
  caseId: string;
  assessmentYear: string;
  kind: FactKind;
  category: FactCategory;
  incomeHead?: IncomeHead;
  state: FactState;
  value: FactValue;
  recordedAt: string;
  evidenceIds: readonly string[];
};

export type CreateTaxFactInput = {
  taxCase: TaxCase;
  factId?: string;
  caseId?: string;
  assessmentYear?: string;
  kind: FactKind;
  category: FactCategory;
  incomeHead?: IncomeHead;
  state: FactState;
  value: FactValue;
  recordedAt?: Date;
  evidenceIds?: readonly string[];
};

export function createTaxFact(input: CreateTaxFactInput): TaxFact {
  return buildFact(input, { extraction: false });
}

export function createExtractedFact(input: CreateTaxFactInput): TaxFact {
  return buildFact(input, { extraction: true });
}

function buildFact(input: CreateTaxFactInput, options: { extraction: boolean }): TaxFact {
  const caseId = input.caseId ?? input.taxCase.caseId;
  if (typeof caseId !== "string" || caseId.length === 0) {
    reject("CASE_ID", "TaxFact requires caseId");
  }
  if (caseId !== input.taxCase.caseId) {
    reject("CASE_ID_MISMATCH", "TaxFact caseId must match the case");
  }

  if (typeof input.assessmentYear !== "string" || input.assessmentYear.length === 0) {
    reject("AY_REQUIRED", "TaxFact requires assessmentYear");
  }
  if (input.assessmentYear !== input.taxCase.assessmentYear) {
    reject("AY_MISMATCH", "TaxFact assessmentYear must match the case");
  }

  if (input.kind === undefined) {
    reject("KIND_REQUIRED", "TaxFact requires kind");
  }
  if (input.category === undefined) {
    reject("CATEGORY_REQUIRED", "TaxFact requires category");
  }
  if (input.state === undefined) {
    reject("STATE_REQUIRED", "TaxFact requires state");
  }

  if (options.extraction && !EXTRACTION_STATES.has(input.state)) {
    reject("EXTRACTION_ACCEPTED", "extraction may emit CANDIDATE, UNKNOWN, or NEEDS_REVIEW only");
  }

  if (input.category === "INCOME" && input.incomeHead === undefined) {
    reject("INCOME_HEAD_REQUIRED", "income facts require an s. 14 incomeHead");
  }
  if (input.category !== "INCOME" && input.incomeHead !== undefined) {
    reject("INCOME_HEAD_FORBIDDEN", "incomeHead is only valid when category is INCOME");
  }

  if (input.kind === "TDS" && input.category === "INCOME") {
    reject("TDS_NOT_INCOME", "TDS cannot have category INCOME");
  }
  if (input.kind === "TDS" && input.category !== "TAX_CREDIT") {
    reject("TDS_CATEGORY", "TDS must be TAX_CREDIT");
  }

  assertFactValue(input.value);

  if (input.state === "UNKNOWN" && input.value.type !== "UNKNOWN") {
    reject("UNKNOWN_VALUE", "UNKNOWN state must not carry a guessed value");
  }
  if (input.value.type === "UNKNOWN" && input.state !== "UNKNOWN" && input.state !== "NEEDS_REVIEW") {
    reject("UNKNOWN_STATE", "missing values use UNKNOWN or NEEDS_REVIEW");
  }

  const factId = input.factId ?? randomUUID();
  if (factId.length === 0) {
    reject("FACT_ID", "factId is required");
  }

  const recordedAt = (input.recordedAt ?? new Date()).toISOString();
  const evidenceIds = input.evidenceIds ?? [];

  const fact: TaxFact = {
    factId,
    caseId,
    assessmentYear: input.assessmentYear,
    kind: input.kind,
    category: input.category,
    state: input.state,
    value: input.value,
    recordedAt,
    evidenceIds,
  };

  if (input.incomeHead !== undefined) {
    fact.incomeHead = input.incomeHead;
  }

  return fact;
}

export function addFact(taxCase: TaxCase, fact: TaxFact): TaxCase {
  if (fact.caseId !== taxCase.caseId) {
    reject("CASE_ID_MISMATCH", "fact does not belong to this case");
  }
  if (fact.assessmentYear !== taxCase.assessmentYear) {
    reject("AY_MISMATCH", "fact assessmentYear must match the case");
  }
  if (taxCase.facts.some((existing) => existing.factId === fact.factId)) {
    reject("FACT_ID_UNIQUE", "factId must be unique on a case");
  }

  return {
    ...taxCase,
    facts: [...taxCase.facts, fact],
  };
}
