import type { BenchmarkReport } from "./report.js";

export type SafeEvalLogFields = {
  catalogSize: number;
  passed: number;
  failed: number;
  extractExactRate: number;
  taxExactRate: number;
  schemaValidRate: number;
  refusalAccuracy: number;
};

export function safeEvalLogFields(report: BenchmarkReport): SafeEvalLogFields {
  return {
    catalogSize: report.catalogSize,
    passed: report.passed,
    failed: report.failed,
    extractExactRate: report.extractExactRate,
    taxExactRate: report.taxExactRate,
    schemaValidRate: report.schemaValidRate,
    refusalAccuracy: report.refusalAccuracy,
  };
}
