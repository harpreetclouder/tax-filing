import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { BenchmarkReport } from "./report.js";
import { safeEvalLogFields } from "./logging.js";

function repoRoot(): string {
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
}

export function lastRunPath(): string {
  return path.join(repoRoot(), "evaluation", "regression", "last-run.json");
}

export function writeLastRun(report: BenchmarkReport): string {
  const dest = lastRunPath();
  mkdirSync(path.dirname(dest), { recursive: true });
  const payload = {
    ...safeEvalLogFields(report),
    durationP50Ms: report.durationP50Ms,
    durationP95Ms: report.durationP95Ms,
    failures: report.failures,
  };
  writeFileSync(dest, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  return dest;
}
