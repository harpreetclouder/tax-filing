import { randomUUID } from "node:crypto";
import { reject } from "./errors.js";
import { assertFactValue, type FactValue } from "./fact-value.js";
import {
  assertAcceptedAllowed,
  assertKnownFactState,
  assertTransition,
  EXTRACTION_STATES,
  type FactState,
} from "./fact-state.js";
import { assertKindRules, type FactCategory, type FactKind, type IncomeHead } from "./kinds.js";
import type { TaxCase } from "./tax-case.js";

export type { FactCategory, FactKind, IncomeHead } from "./kinds.js";
export { FACT_CATEGORIES, FACT_KINDS, INCOME_HEADS } from "./kinds.js";
export type { FactState } from "./fact-state.js";
export { FACT_STATES } from "./fact-state.js";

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
  assertKnownFactState(input.state);

  const kindInput: {
    kind: string;
    category: string;
    valueType: FactValue["type"];
    incomeHead?: IncomeHead;
  } = {
    kind: input.kind,
    category: input.category,
    valueType: input.value.type,
  };
  if (input.incomeHead !== undefined) {
    kindInput.incomeHead = input.incomeHead;
  }
  assertKindRules(kindInput);

  if (options.extraction && !EXTRACTION_STATES.has(input.state)) {
    reject("EXTRACTION_ACCEPTED", "extraction may emit CANDIDATE, UNKNOWN, or NEEDS_REVIEW only");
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

  if (input.state === "ACCEPTED") {
    assertAcceptedAllowed({
      kind: input.kind,
      valueType: input.value.type,
      evidenceIds,
    });
  }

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

export function transitionFact(
  fact: TaxFact,
  next: FactState,
  options?: { evidenceIds?: readonly string[] },
): TaxFact {
  assertKnownFactState(next);
  assertTransition(fact.state, next);

  const evidenceIds = options?.evidenceIds ?? fact.evidenceIds;
  if (next === "ACCEPTED") {
    assertAcceptedAllowed({
      kind: fact.kind,
      valueType: fact.value.type,
      evidenceIds,
    });
  }

  return { ...fact, state: next, evidenceIds };
}

export function replaceFact(taxCase: TaxCase, fact: TaxFact): TaxCase {
  const index = taxCase.facts.findIndex((existing) => existing.factId === fact.factId);
  if (index < 0) {
    reject("FACT_MISSING", "fact is not on this case");
  }
  if (fact.caseId !== taxCase.caseId) {
    reject("CASE_ID_MISMATCH", "fact does not belong to this case");
  }
  const facts = [...taxCase.facts];
  facts[index] = fact;
  return { ...taxCase, facts };
}

export function supersedeFact(taxCase: TaxCase, factId: string, replacement: TaxFact): TaxCase {
  const existing = taxCase.facts.find((fact) => fact.factId === factId);
  if (existing === undefined) {
    reject("FACT_MISSING", "fact is not on this case");
  }
  const superseded = transitionFact(existing, "SUPERSEDED");
  return addFact(replaceFact(taxCase, superseded), replacement);
}
