import type { ExpectedCalculate, ExpectedCompile, ExpectedExtract, ExpectedReconcile } from "./catalog.js";

export type StageScore = {
  stage: string;
  passed: boolean;
  expectedClass: string;
  actualClass: string;
};

function eq(expected: number | undefined, actual: number | undefined): boolean {
  if (expected === undefined) {
    return true;
  }
  return actual === expected;
}

export function scoreExtract(
  expected: ExpectedExtract,
  actual: {
    documentType: string;
    salaryPaise?: number;
    tdsPaise?: number;
    interestPaise?: number;
    failureClass?: string;
  },
): StageScore {
  const passed =
    actual.documentType === expected.documentType &&
    eq(expected.salaryPaise, actual.salaryPaise) &&
    eq(expected.tdsPaise, actual.tdsPaise) &&
    eq(expected.interestPaise, actual.interestPaise) &&
    (expected.failureClass === undefined || actual.failureClass === expected.failureClass);
  return {
    stage: "extract",
    passed,
    expectedClass: expected.failureClass ?? expected.documentType,
    actualClass: actual.failureClass ?? actual.documentType,
  };
}

export function scoreReconcile(expected: ExpectedReconcile, openMaterial: boolean): StageScore {
  return {
    stage: "reconcile",
    passed: openMaterial === expected.openMaterial,
    expectedClass: expected.openMaterial ? "OPEN_MATERIAL" : "NONE",
    actualClass: openMaterial ? "OPEN_MATERIAL" : "NONE",
  };
}

export function scoreCalculate(
  expected: ExpectedCalculate,
  actual: {
    outcome: "ok" | "refuse";
    refusalCode?: string;
    taxOnTotalIncome?: number;
    rebate87A?: number;
    cess?: number;
    taxPayable?: number;
  },
): StageScore {
  const passed =
    actual.outcome === expected.outcome &&
    (expected.refusalCode === undefined || actual.refusalCode === expected.refusalCode) &&
    eq(expected.taxOnTotalIncome, actual.taxOnTotalIncome) &&
    eq(expected.rebate87A, actual.rebate87A) &&
    eq(expected.cess, actual.cess) &&
    eq(expected.taxPayable, actual.taxPayable);
  return {
    stage: "calculate",
    passed,
    expectedClass: expected.refusalCode ?? expected.outcome,
    actualClass: actual.refusalCode ?? actual.outcome,
  };
}

export function scoreCompile(
  expected: ExpectedCompile,
  actual: {
    outcome: "ok" | "refuse" | "ineligible";
    schemaValid?: boolean;
    assessmentYear?: string;
    refusalCode?: string;
  },
): StageScore {
  const passed =
    actual.outcome === expected.outcome &&
    (expected.refusalCode === undefined || actual.refusalCode === expected.refusalCode) &&
    (expected.schemaValid === undefined || actual.schemaValid === expected.schemaValid) &&
    (expected.assessmentYear === undefined || actual.assessmentYear === expected.assessmentYear);
  return {
    stage: "compile",
    passed,
    expectedClass: expected.refusalCode ?? expected.outcome,
    actualClass: actual.refusalCode ?? actual.outcome,
  };
}
