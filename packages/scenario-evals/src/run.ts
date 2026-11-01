import { extractForm16 } from "@tax-platform/form16-extraction";
import { compileItr1, validateItr1Schema } from "@tax-platform/itr-compiler";
import { detectConflicts, type Conflict } from "@tax-platform/reconciliation";
import { calculateTax, type TaxCalculation } from "@tax-platform/tax-engine";
import type { Scenario } from "./catalog.js";
import { SCENARIOS } from "./catalog.js";
import {
  DOB,
  identityFor,
  POLICY_PACK_VERSION,
  POLICY_PROFILE,
  refundBank,
  RULE_VERSION,
} from "./fixtures.js";
import {
  scoreCalculate,
  scoreCompile,
  scoreExtract,
  scoreReconcile,
  type StageScore,
} from "./score.js";

export type ScenarioRun = {
  scenarioId: string;
  title: string;
  passed: boolean;
  durationMs: number;
  stages: StageScore[];
};

function errorCode(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error) {
    return String((error as { code: unknown }).code);
  }
  return "UNKNOWN_ERROR";
}

function moneyOf(fact: { kind: string; value: { type: string; amountMinor?: number } } | undefined): number | undefined {
  if (fact === undefined || fact.value.type !== "MONEY" || fact.value.amountMinor === undefined) {
    return undefined;
  }
  return fact.value.amountMinor;
}

export function runScenario(scenario: Scenario): ScenarioRun {
  const started = performance.now();
  const taxCase = scenario.buildCase();
  const stages: StageScore[] = [];
  let conflicts: readonly Conflict[] = [];
  let calculation: TaxCalculation | undefined;

  if (scenario.stages.includes("extract") && scenario.expectedExtract !== undefined) {
    const pages = scenario.pageTexts === undefined ? [] : [...scenario.pageTexts];
    const extracted = extractForm16({
      taxCase,
      documentId: `doc-${scenario.id}`,
      pageTexts: pages,
    });
    const salary = extracted.facts.find((fact) => fact.kind === "SALARY_GROSS");
    const tds = extracted.facts.find((fact) => fact.kind === "TDS");
    const actual: {
      documentType: string;
      salaryPaise?: number;
      tdsPaise?: number;
      failureClass?: string;
    } = {
      documentType: extracted.classification.documentType,
    };
    const salaryPaise = moneyOf(salary);
    if (salaryPaise !== undefined) {
      actual.salaryPaise = salaryPaise;
    }
    const tdsPaise = moneyOf(tds);
    if (tdsPaise !== undefined) {
      actual.tdsPaise = tdsPaise;
    }
    if (extracted.failure !== undefined) {
      actual.failureClass = extracted.failure.failureClass;
    }
    stages.push(scoreExtract(scenario.expectedExtract, actual));
  }

  if (scenario.stages.includes("reconcile") && scenario.expectedReconcile !== undefined) {
    const detected = detectConflicts({
      taxCase,
      facts: taxCase.facts,
      ...(scenario.salaryEmployerByFactId !== undefined
        ? { salaryEmployerByFactId: scenario.salaryEmployerByFactId }
        : {}),
    });
    conflicts = detected;
    const openMaterial = detected.some(
      (conflict) =>
        conflict.state === "OPEN" && (conflict.kind === "SALARY_GROSS" || conflict.kind === "TDS"),
    );
    stages.push(scoreReconcile(scenario.expectedReconcile, openMaterial));
  }

  const needsCalc =
    scenario.stages.includes("calculate") ||
    (scenario.stages.includes("compile") && scenario.expectedCompile !== undefined);

  if (needsCalc) {
    try {
      calculation = calculateTax({
        taxCase,
        assessmentYear: taxCase.assessmentYear,
        ruleVersion: RULE_VERSION,
        policyProfile: POLICY_PROFILE,
        policyPackVersion: POLICY_PACK_VERSION,
        dateOfBirth: scenario.dateOfBirth ?? DOB,
        conflicts,
      });
      if (scenario.expectedCalculate !== undefined) {
        stages.push(
          scoreCalculate(scenario.expectedCalculate, {
            outcome: "ok",
            taxOnTotalIncome: calculation.taxOnTotalIncome.amountMinor,
            rebate87A: calculation.rebate87A.amountMinor,
            cess: calculation.cess.amountMinor,
            taxPayable: calculation.taxPayable.amountMinor,
          }),
        );
      }
    } catch (error) {
      const code = errorCode(error);
      if (scenario.expectedCalculate !== undefined) {
        stages.push(
          scoreCalculate(scenario.expectedCalculate, { outcome: "refuse", refusalCode: code }),
        );
      } else if (scenario.stages.includes("compile")) {
        stages.push({
          stage: "calculate",
          passed: false,
          expectedClass: "ok",
          actualClass: code,
        });
      }
    }
  }

  if (scenario.stages.includes("compile") && scenario.expectedCompile !== undefined) {
    if (calculation === undefined) {
      stages.push({
        stage: "compile",
        passed: scenario.expectedCompile.outcome !== "ok",
        expectedClass: scenario.expectedCompile.refusalCode ?? scenario.expectedCompile.outcome,
        actualClass: "NO_CALCULATION",
      });
    } else {
      try {
        const payload = compileItr1({
          taxCase,
          conflicts,
          calculation,
          residentialStatus: "RESIDENT",
          identity: identityFor(taxCase.caseId),
          refundBank: refundBank(),
          verification: { fatherName: "Father Name", place: "Delhi" },
          jsonCreationDate: "2026-04-15",
        });
        stages.push(
          scoreCompile(scenario.expectedCompile, {
            outcome: "ok",
            schemaValid: validateItr1Schema(payload),
            assessmentYear: payload.ITR.ITR1.Form_ITR1.AssessmentYear,
          }),
        );
      } catch (error) {
        const code = errorCode(error);
        const outcome = code === "INELIGIBLE" ? "ineligible" : "refuse";
        stages.push(
          scoreCompile(scenario.expectedCompile, {
            outcome,
            refusalCode: code,
            schemaValid: false,
          }),
        );
      }
    }
  }

  return {
    scenarioId: scenario.id,
    title: scenario.title,
    passed: stages.length > 0 && stages.every((stage) => stage.passed),
    durationMs: Math.round(performance.now() - started),
    stages,
  };
}

export function runCatalog(): ScenarioRun[] {
  return SCENARIOS.map(runScenario);
}
