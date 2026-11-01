import { reject } from "./errors.js";
import type { FactValue } from "./fact-value.js";

export const FACT_KINDS = [
  "SALARY_GROSS",
  "TDS",
  "ASSESSMENT_YEAR",
  "EMPLOYER",
  "BANK_INTEREST",
] as const;
export type FactKind = (typeof FACT_KINDS)[number];

export const FACT_CATEGORIES = ["INCOME", "TAX_CREDIT", "PARTY", "CASE_METADATA"] as const;
export type FactCategory = (typeof FACT_CATEGORIES)[number];

export const INCOME_HEADS = [
  "SALARIES",
  "HOUSE_PROPERTY",
  "PGBP",
  "CAPITAL_GAINS",
  "OTHER_SOURCES",
] as const;
export type IncomeHead = (typeof INCOME_HEADS)[number];

const KIND_SET = new Set<string>(FACT_KINDS);
const CATEGORY_SET = new Set<string>(FACT_CATEGORIES);
const INCOME_HEAD_SET = new Set<string>(INCOME_HEADS);

type KindRule = {
  category: FactCategory;
  incomeHead: IncomeHead | null;
  valueTypes: ReadonlySet<FactValue["type"]>;
};

const KIND_RULES: Record<FactKind, KindRule> = {
  SALARY_GROSS: {
    category: "INCOME",
    incomeHead: "SALARIES",
    valueTypes: new Set(["MONEY", "UNKNOWN"]),
  },
  TDS: {
    category: "TAX_CREDIT",
    incomeHead: null,
    valueTypes: new Set(["MONEY", "UNKNOWN"]),
  },
  ASSESSMENT_YEAR: {
    category: "CASE_METADATA",
    incomeHead: null,
    valueTypes: new Set(["ASSESSMENT_YEAR", "UNKNOWN"]),
  },
  EMPLOYER: {
    category: "PARTY",
    incomeHead: null,
    valueTypes: new Set(["EMPLOYER", "UNKNOWN"]),
  },
  BANK_INTEREST: {
    category: "INCOME",
    incomeHead: "OTHER_SOURCES",
    valueTypes: new Set(["MONEY", "UNKNOWN"]),
  },
};

export function isFactKind(value: string): value is FactKind {
  return KIND_SET.has(value);
}

export function assertKindRules(input: {
  kind: string;
  category: string;
  incomeHead?: IncomeHead;
  valueType: FactValue["type"];
}): asserts input is {
  kind: FactKind;
  category: FactCategory;
  incomeHead?: IncomeHead;
  valueType: FactValue["type"];
} {
  if (!isFactKind(input.kind)) {
    reject("KIND_UNKNOWN", "kind is not in the fact catalog");
  }
  if (!CATEGORY_SET.has(input.category)) {
    reject("CATEGORY_UNKNOWN", "category is not in the closed set");
  }
  if (input.incomeHead !== undefined && !INCOME_HEAD_SET.has(input.incomeHead)) {
    reject("INCOME_HEAD_UNKNOWN", "incomeHead must be an s. 14 head");
  }

  const rule = KIND_RULES[input.kind];
  if (input.category !== rule.category) {
    reject("KIND_CATEGORY", "kind and category do not match the catalog table");
  }
  if (rule.incomeHead === null && input.incomeHead !== undefined) {
    reject("INCOME_HEAD_FORBIDDEN", "incomeHead is only valid when category is INCOME");
  }
  if (rule.incomeHead !== null && input.incomeHead !== rule.incomeHead) {
    reject("KIND_INCOME_HEAD", "kind and incomeHead do not match the catalog table");
  }
  if (!rule.valueTypes.has(input.valueType)) {
    reject("KIND_VALUE", "value type does not match kind");
  }
}
