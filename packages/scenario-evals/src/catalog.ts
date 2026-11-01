import { SYNTHETIC_AIS_PAGES as SYNTHETIC_AIS_LABELED_PAGES } from "@tax-platform/ais-extraction";
import { SYNTHETIC_INTEREST_PAGES } from "@tax-platform/bank-interest-extraction";
import { SYNTHETIC_FORM26AS_PAGES } from "@tax-platform/form26as-extraction";
import {
  SYNTHETIC_AIS_PAGES,
  SYNTHETIC_FORM16_PAGES,
} from "@tax-platform/form16-extraction";
import type { TaxCase } from "@tax-platform/tax-domain";
import {
  acceptedEmployer,
  acceptedMoney,
  leftoverSalary,
  openCase,
  withFacts,
} from "./fixtures.js";

export const SCENARIO_IDS = [
  "UC-1",
  "UC-2",
  "UC-3",
  "UC-4",
  "UC-5",
  "UC-6",
  "SLAB-12L",
  "SLAB-12L-PLUS",
  "SLAB-24L",
  "SLAB-OLD-10L",
  "EXTRACT-AIS",
  "EXTRACT-AIS-LABELED",
  "EXTRACT-26AS",
  "EXTRACT-INTEREST",
  "IDENTITY-INCOMPLETE",
  "REFUND-INCOMPLETE",
  "PAISE-REMAINDER",
] as const;

export type ScenarioId = (typeof SCENARIO_IDS)[number];

export type StageName = "extract" | "reconcile" | "calculate" | "compile";
export type ExtractorName = "form16" | "ais" | "form26as" | "interest";

export type ExpectedExtract = {
  documentType: string;
  salaryPaise?: number;
  tdsPaise?: number;
  interestPaise?: number;
  failureClass?: string;
};

export type ExpectedCalculate = {
  outcome: "ok" | "refuse";
  refusalCode?: string;
  taxOnTotalIncome?: number;
  rebate87A?: number;
  cess?: number;
  taxPayable?: number;
};

export type ExpectedCompile = {
  outcome: "ok" | "refuse" | "ineligible";
  schemaValid?: boolean;
  assessmentYear?: "2026";
  refusalCode?: string;
};

export type ExpectedReconcile = {
  openMaterial: boolean;
};

export type Scenario = {
  id: ScenarioId;
  title: string;
  stages: readonly StageName[];
  extractor?: ExtractorName;
  pageTexts?: readonly string[];
  buildCase: () => TaxCase;
  salaryEmployerByFactId?: Record<string, string>;
  dateOfBirth?: string;
  skipIdentity?: boolean;
  skipRefund?: boolean;
  leftoverSalaryPaise?: number;
  expectedExtract?: ExpectedExtract;
  expectedReconcile?: ExpectedReconcile;
  expectedCalculate?: ExpectedCalculate;
  expectedCompile?: ExpectedCompile;
};

function salaryCase(id: string, rupees: number, regime: "NEW_115BAC" | "OLD" = "NEW_115BAC"): TaxCase {
  const base = openCase(id, regime);
  return withFacts(base, [acceptedMoney(base, "sal-1", "SALARY_GROSS", rupees)]);
}

export const SCENARIOS: readonly Scenario[] = [
  {
    id: "UC-1",
    title: "One employer, labeled Form 16 salary+TDS, ITR-1",
    stages: ["extract", "calculate", "compile"],
    pageTexts: SYNTHETIC_FORM16_PAGES,
    buildCase: () => salaryCase("case-uc1", 1_200_000),
    expectedExtract: {
      documentType: "FORM_16",
      salaryPaise: 120_000_000,
      tdsPaise: 12_000_000,
    },
    expectedCalculate: {
      outcome: "ok",
      taxOnTotalIncome: 6_000_000,
      rebate87A: 6_000_000,
      cess: 0,
      taxPayable: 0,
    },
    expectedCompile: { outcome: "ok", schemaValid: true, assessmentYear: "2026" },
  },
  {
    id: "UC-2",
    title: "Two employers, two ACCEPTED salaries, ITR-1 (no TDS pairing)",
    stages: ["reconcile", "calculate", "compile"],
    buildCase: () => {
      const base = openCase("case-uc2");
      return withFacts(base, [
        acceptedMoney(base, "sal-a", "SALARY_GROSS", 600_000),
        acceptedMoney(base, "sal-b", "SALARY_GROSS", 600_000),
        acceptedEmployer(base, "emp-a"),
        acceptedEmployer(base, "emp-b"),
      ]);
    },
    salaryEmployerByFactId: { "sal-a": "emp-a", "sal-b": "emp-b" },
    expectedReconcile: { openMaterial: false },
    expectedCalculate: {
      outcome: "ok",
      taxOnTotalIncome: 6_000_000,
      rebate87A: 6_000_000,
      cess: 0,
      taxPayable: 0,
    },
    expectedCompile: { outcome: "ok", schemaValid: true, assessmentYear: "2026" },
  },
  {
    id: "UC-3",
    title: "Salary + BANK_INTEREST: TI is salary only (interest not in pack)",
    stages: ["calculate"],
    buildCase: () => {
      const base = openCase("case-uc3");
      return withFacts(base, [
        acceptedMoney(base, "sal-1", "SALARY_GROSS", 1_200_000),
        acceptedMoney(base, "int-1", "BANK_INTEREST", 50_000),
      ]);
    },
    expectedCalculate: {
      outcome: "ok",
      taxOnTotalIncome: 6_000_000,
      rebate87A: 6_000_000,
      cess: 0,
      taxPayable: 0,
    },
  },
  {
    id: "UC-4",
    title: "Zero ACCEPTED salary + TDS",
    stages: ["calculate", "compile"],
    buildCase: () => {
      const base = openCase("case-uc4");
      return withFacts(base, [
        acceptedMoney(base, "sal-1", "SALARY_GROSS", 0),
        acceptedMoney(base, "tds-1", "TDS", 10_000),
      ]);
    },
    expectedCalculate: {
      outcome: "ok",
      taxOnTotalIncome: 0,
      rebate87A: 0,
      cess: 0,
      taxPayable: 0,
    },
    expectedCompile: { outcome: "ok", schemaValid: true, assessmentYear: "2026" },
  },
  {
    id: "UC-5",
    title: "Above ITR-1 ₹50 lakh cap — ineligible; ITR-2 not emitted",
    stages: ["calculate", "compile"],
    buildCase: () => salaryCase("case-uc5", 5_100_000),
    expectedCalculate: { outcome: "ok" },
    expectedCompile: { outcome: "ineligible", refusalCode: "INELIGIBLE" },
  },
  {
    id: "UC-6",
    title: "Two salaries same employer — OPEN conflict refuses calc",
    stages: ["reconcile", "calculate"],
    buildCase: () => {
      const base = openCase("case-uc6");
      return withFacts(base, [
        acceptedMoney(base, "sal-a", "SALARY_GROSS", 1_200_000),
        acceptedMoney(base, "sal-b", "SALARY_GROSS", 1_100_000),
        acceptedEmployer(base, "emp-1"),
      ]);
    },
    salaryEmployerByFactId: { "sal-a": "emp-1", "sal-b": "emp-1" },
    expectedReconcile: { openMaterial: true },
    expectedCalculate: { outcome: "refuse", refusalCode: "OPEN_MATERIAL_CONFLICT" },
  },
  {
    id: "SLAB-12L",
    title: "New regime ₹12,00,000 87A clears tax (cited table)",
    stages: ["calculate"],
    buildCase: () => salaryCase("case-12l", 1_200_000),
    expectedCalculate: {
      outcome: "ok",
      taxOnTotalIncome: 6_000_000,
      rebate87A: 6_000_000,
      cess: 0,
      taxPayable: 0,
    },
  },
  {
    id: "SLAB-12L-PLUS",
    title: "New regime ₹12,00,001 — no invented 87A marginal relief",
    stages: ["calculate"],
    buildCase: () => salaryCase("case-12l1", 1_200_001),
    expectedCalculate: {
      outcome: "ok",
      taxOnTotalIncome: 6_000_000 + 15,
      rebate87A: 0,
      cess: 240_000,
    },
  },
  {
    id: "SLAB-24L",
    title: "New regime ₹24,00,000 tax ₹3,00,000 + 4% cess",
    stages: ["calculate", "compile"],
    buildCase: () => salaryCase("case-24l", 2_400_000),
    expectedCalculate: {
      outcome: "ok",
      taxOnTotalIncome: 30_000_000,
      rebate87A: 0,
      cess: 1_200_000,
      taxPayable: 31_200_000,
    },
    expectedCompile: { outcome: "ok", schemaValid: true, assessmentYear: "2026" },
  },
  {
    id: "SLAB-OLD-10L",
    title: "Old regime <60 ₹10,00,000 tax ₹1,12,500 + cess ₹4,500",
    stages: ["calculate"],
    buildCase: () => salaryCase("case-old10", 1_000_000, "OLD"),
    expectedCalculate: {
      outcome: "ok",
      taxOnTotalIncome: 11_250_000,
      rebate87A: 0,
      cess: 450_000,
      taxPayable: 11_700_000,
    },
  },
  {
    id: "EXTRACT-AIS",
    title: "AIS pages are not Form 16",
    stages: ["extract"],
    pageTexts: SYNTHETIC_AIS_PAGES,
    buildCase: () => openCase("case-ais"),
    expectedExtract: { documentType: "UNKNOWN", failureClass: "NOT_FORM_16" },
  },
  {
    id: "EXTRACT-AIS-LABELED",
    title: "Labeled AIS salary/TDS exact paise",
    stages: ["extract"],
    extractor: "ais",
    pageTexts: SYNTHETIC_AIS_LABELED_PAGES,
    buildCase: () => openCase("case-ais-labeled"),
    expectedExtract: { documentType: "AIS", salaryPaise: 120_000_000, tdsPaise: 12_000_000 },
  },
  {
    id: "EXTRACT-26AS",
    title: "Labeled 26AS TDS exact paise",
    stages: ["extract"],
    extractor: "form26as",
    pageTexts: SYNTHETIC_FORM26AS_PAGES,
    buildCase: () => openCase("case-26as"),
    expectedExtract: { documentType: "FORM_26AS", tdsPaise: 5_000_000 },
  },
  {
    id: "EXTRACT-INTEREST",
    title: "Labeled interest certificate exact paise",
    stages: ["extract"],
    extractor: "interest",
    pageTexts: SYNTHETIC_INTEREST_PAGES,
    buildCase: () => openCase("case-int"),
    expectedExtract: { documentType: "INTEREST_CERTIFICATE", interestPaise: 5_000_000 },
  },
  {
    id: "IDENTITY-INCOMPLETE",
    title: "Incomplete identity blocks ITR compile",
    stages: ["compile"],
    skipIdentity: true,
    buildCase: () => salaryCase("case-id-miss", 1_200_000),
    expectedCompile: { outcome: "refuse", refusalCode: "INCOMPLETE_IDENTITY" },
  },
  {
    id: "REFUND-INCOMPLETE",
    title: "Incomplete refund bank blocks ITR compile",
    stages: ["compile"],
    skipRefund: true,
    buildCase: () => salaryCase("case-ref-miss", 1_200_000),
    expectedCompile: { outcome: "refuse", refusalCode: "INCOMPLETE_REFUND" },
  },
  {
    id: "PAISE-REMAINDER",
    title: "Leftover paise refuse ITR compile",
    stages: ["compile"],
    leftoverSalaryPaise: 10_001,
    buildCase: () => {
      const base = openCase("case-paise");
      return withFacts(base, [leftoverSalary(base, "sal-1", 10_001)]);
    },
    expectedCompile: { outcome: "refuse", refusalCode: "MONEY_PAISE_REMAINDER" },
  },
];
