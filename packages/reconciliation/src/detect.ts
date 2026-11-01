import type { FactKind, FactState, FactValue, TaxCase, TaxFact } from "@tax-platform/tax-domain";
import { createConflict, type Conflict } from "./conflict.js";

export type DetectConflictsInput = {
  taxCase: TaxCase;
  facts: readonly TaxFact[];
  salaryEmployerByFactId?: Record<string, string>;
  tdsTanByFactId?: Record<string, string>;
};

const DETECTION_STATES: ReadonlySet<FactState> = new Set([
  "CANDIDATE",
  "NEEDS_REVIEW",
  "UNKNOWN",
  "ACCEPTED",
]);

function valueSignature(value: FactValue): string {
  if (value.type === "UNKNOWN") {
    return "UNKNOWN";
  }
  if (value.type === "MONEY") {
    return `MONEY:${value.currency}:${value.amountMinor}`;
  }
  if (value.type === "ASSESSMENT_YEAR") {
    return `AY:${value.year}`;
  }
  return `EMP:${value.legalName}:${value.tan ?? ""}`;
}

function conflictKey(fact: TaxFact, input: DetectConflictsInput): string {
  if (fact.kind === "SALARY_GROSS") {
    const employerFactId = input.salaryEmployerByFactId?.[fact.factId];
    if (typeof employerFactId === "string" && employerFactId.length > 0) {
      return `SALARY_GROSS:${employerFactId}`;
    }
    return "SALARY_GROSS";
  }

  if (fact.kind === "TDS") {
    const tan = input.tdsTanByFactId?.[fact.factId];
    if (typeof tan === "string" && tan.length > 0) {
      return `TDS:${tan}`;
    }
    return "TDS";
  }

  return fact.kind;
}

function valuesDisagree(facts: readonly TaxFact[]): boolean {
  const signatures = facts.map((fact) => valueSignature(fact.value));
  const unknownCount = signatures.filter((signature) => signature === "UNKNOWN").length;
  if (unknownCount === signatures.length) {
    return false;
  }

  const present = new Set(signatures.filter((signature) => signature !== "UNKNOWN"));
  if (unknownCount > 0) {
    return true;
  }
  return present.size > 1;
}

export function detectConflicts(input: DetectConflictsInput): Conflict[] {
  const groups = new Map<string, TaxFact[]>();

  for (const fact of input.facts) {
    if (fact.caseId !== input.taxCase.caseId) {
      continue;
    }
    if (fact.assessmentYear !== input.taxCase.assessmentYear) {
      continue;
    }
    if (!DETECTION_STATES.has(fact.state)) {
      continue;
    }

    const key = conflictKey(fact, input);
    const group = groups.get(key);
    if (group === undefined) {
      groups.set(key, [fact]);
    } else {
      group.push(fact);
    }
  }

  const conflicts: Conflict[] = [];
  for (const group of groups.values()) {
    if (group.length < 2) {
      continue;
    }
    if (!valuesDisagree(group)) {
      continue;
    }

    const factIds = [...new Set(group.map((fact) => fact.factId))].sort();
    conflicts.push(
      createConflict({
        taxCase: input.taxCase,
        kind: group[0]!.kind as FactKind,
        factIds,
        state: "OPEN",
      }),
    );
  }

  conflicts.sort((left, right) => {
    const kindOrder = left.kind.localeCompare(right.kind);
    if (kindOrder !== 0) {
      return kindOrder;
    }
    return left.factIds[0]!.localeCompare(right.factIds[0]!);
  });

  return conflicts;
}
