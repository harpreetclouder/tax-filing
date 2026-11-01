import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { calculateTax } from "./calculate.js";
import { acceptedSalary, calculateInput, openCase, withFacts } from "./test-helpers.js";

const SRC = path.dirname(fileURLToPath(import.meta.url));

function productionSources(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...productionSources(full));
      continue;
    }
    if (entry.name.endsWith(".ts") && !entry.name.endsWith(".test.ts") && entry.name !== "test-helpers.ts") {
      files.push(full);
    }
  }
  return files;
}

describe("no LLM in the tax engine", () => {
  it("production sources do not fetch, import model SDKs, or take a model input", () => {
    const sources = productionSources(SRC);
    expect(sources.length).toBeGreaterThan(0);
    const joined = sources.map((file) => readFileSync(file, "utf8")).join("\n");
    expect(joined).not.toMatch(/from ["']openai["']|from ["']@anthropic|from ["']@ai-sdk/);
    expect(joined).not.toMatch(/\bfetch\s*\(/);
    expect(joined).not.toMatch(/calculateTaxViaLlm|promptForTax|modelClient/);
  });

  it("calculateTax does not accept a model or prompt field", () => {
    const base = openCase();
    const taxCase = withFacts(base, [acceptedSalary(base, "sal-1", 400_000)]);
    const result = calculateTax(calculateInput(taxCase));
    expect(result.ruleVersion).toBe("itd-help-salaried-v1");
    expect("model" in result).toBe(false);
    expect("prompt" in result).toBe(false);
  });
});
