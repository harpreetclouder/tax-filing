import type { ScenarioRun } from "./run.js";

export type BenchmarkReport = {
  catalogSize: number;
  passed: number;
  failed: number;
  extractExactRate: number;
  taxExactRate: number;
  schemaValidRate: number;
  refusalAccuracy: number;
  durationP50Ms: number;
  durationP95Ms: number;
  failures: Array<{ scenarioId: string; stage: string; expectedClass: string; actualClass: string }>;
};

function rate(passed: number, total: number): number {
  if (total === 0) {
    return 1;
  }
  return passed / total;
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) {
    return 0;
  }
  const index = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[index] ?? 0;
}

export function buildReport(runs: readonly ScenarioRun[]): BenchmarkReport {
  let extractPass = 0;
  let extractTotal = 0;
  let taxPass = 0;
  let taxTotal = 0;
  let schemaPass = 0;
  let schemaTotal = 0;
  let refusePass = 0;
  let refuseTotal = 0;
  const failures: BenchmarkReport["failures"] = [];

  for (const run of runs) {
    for (const stage of run.stages) {
      if (stage.stage === "extract") {
        extractTotal += 1;
        if (stage.passed) {
          extractPass += 1;
        }
      }
      if (stage.stage === "calculate") {
        taxTotal += 1;
        if (stage.passed) {
          taxPass += 1;
        }
        if (stage.expectedClass !== "ok") {
          refuseTotal += 1;
          if (stage.passed) {
            refusePass += 1;
          }
        }
      }
      if (stage.stage === "compile") {
        if (stage.expectedClass === "ok") {
          schemaTotal += 1;
          if (stage.passed) {
            schemaPass += 1;
          }
        } else {
          refuseTotal += 1;
          if (stage.passed) {
            refusePass += 1;
          }
        }
      }
      if (!stage.passed) {
        failures.push({
          scenarioId: run.scenarioId,
          stage: stage.stage,
          expectedClass: stage.expectedClass,
          actualClass: stage.actualClass,
        });
      }
    }
  }

  const durations = [...runs.map((run) => run.durationMs)].sort((a, b) => a - b);
  return {
    catalogSize: runs.length,
    passed: runs.filter((run) => run.passed).length,
    failed: runs.filter((run) => !run.passed).length,
    extractExactRate: rate(extractPass, extractTotal),
    taxExactRate: rate(taxPass, taxTotal),
    schemaValidRate: rate(schemaPass, schemaTotal),
    refusalAccuracy: rate(refusePass, refuseTotal),
    durationP50Ms: percentile(durations, 50),
    durationP95Ms: percentile(durations, 95),
    failures,
  };
}

export function formatReport(report: BenchmarkReport): string {
  const lines = [
    `scenarios ${report.passed}/${report.catalogSize} passed`,
    `extractExact ${report.extractExactRate}`,
    `taxExact ${report.taxExactRate}`,
    `schemaValid ${report.schemaValidRate}`,
    `refusalAccuracy ${report.refusalAccuracy}`,
    `durationMs p50=${report.durationP50Ms} p95=${report.durationP95Ms}`,
  ];
  return lines.join("\n");
}
