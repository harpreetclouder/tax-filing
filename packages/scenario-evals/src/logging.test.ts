import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SYNTHETIC_PAN } from "./fixtures.js";
import { safeEvalLogFields } from "./logging.js";
import { buildReport } from "./report.js";
import { runCatalog } from "./run.js";
import { lastRunPath, writeLastRun } from "./write-report.js";

const PII = /Aadhaar|pageTexts|Gross Salary|AAAA0000001|1000000001/i;

describe("safeEvalLogFields", () => {
  it("omits PAN, Aadhaar, account, IFSC, and page text", () => {
    const report = buildReport(runCatalog());
    const payload = JSON.stringify(safeEvalLogFields(report));
    expect(payload).not.toContain(SYNTHETIC_PAN);
    expect(payload).not.toMatch(PII);
    expect(payload).toContain("catalogSize");
    expect(payload).toContain("taxExactRate");
  });

  it("writes last-run.json without PII", () => {
    const report = buildReport(runCatalog());
    const dest = writeLastRun(report);
    expect(dest).toBe(lastRunPath());
    const onDisk = readFileSync(dest, "utf8");
    expect(onDisk).not.toContain(SYNTHETIC_PAN);
    expect(onDisk).not.toMatch(PII);
    expect(onDisk).toContain("durationP50Ms");
  });
});
