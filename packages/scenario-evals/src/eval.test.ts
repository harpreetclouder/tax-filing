import { describe, expect, it } from "vitest";
import { SCENARIOS } from "./catalog.js";
import { buildReport, formatReport } from "./report.js";
import { runCatalog } from "./run.js";
import { writeLastRun } from "./write-report.js";

describe("scenario eval catalog", () => {
  it("every scenario meets its expected outcome", () => {
    const runs = runCatalog();
    const report = buildReport(runs);
    writeLastRun(report);
    console.log(formatReport(report));
    expect(runs).toHaveLength(SCENARIOS.length);
    expect(report.failed, formatReport(report) + "\n" + JSON.stringify(report.failures)).toBe(0);
    expect(report.passed).toBe(SCENARIOS.length);
    expect(report.extractExactRate).toBe(1);
    expect(report.taxExactRate).toBe(1);
    expect(report.schemaValidRate).toBe(1);
    expect(report.refusalAccuracy).toBe(1);
  });
});
