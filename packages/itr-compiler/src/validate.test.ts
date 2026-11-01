import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { compileItr1 } from "./compile.js";
import { repoRoot } from "./repo-root.js";
import { compileInput, engineCalculation, salaryCase } from "./test-helpers.js";
import { ITR1_SCHEMA_SHA256, itr1SchemaPath, validateItr1Schema } from "./validate.js";

describe("validateItr1Schema", () => {
  it("accepts UC-1 and rejects AssessmentYear 2025", () => {
    const taxCase = salaryCase(1_200_000);
    const payload = compileItr1(compileInput(taxCase, engineCalculation(taxCase)));
    expect(validateItr1Schema(payload)).toBe(true);

    const tampered = structuredClone(payload);
    tampered.ITR.ITR1.Form_ITR1.AssessmentYear = "2025" as "2026";
    expect(validateItr1Schema(tampered)).toBe(false);
  });

  it("matches the ITR-1 schema file sha256 in SOURCE.md", () => {
    const bytes = readFileSync(itr1SchemaPath());
    const hash = createHash("sha256").update(bytes).digest("hex");
    const source = readFileSync(path.join(repoRoot(), "schemas", "itr", "ay-2026-27", "SOURCE.md"), "utf8");
    expect(hash).toBe(ITR1_SCHEMA_SHA256);
    expect(source).toContain("`ITR-1_2026_Main_V1.1.json`");
    expect(source).toContain(hash);
  });
});
