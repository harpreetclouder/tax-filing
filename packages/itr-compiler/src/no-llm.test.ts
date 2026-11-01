import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import * as compiler from "./index.js";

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

describe("no LLM and no submit", () => {
  it("production sources do not fetch, call a model SDK, or submit a return", () => {
    const sources = productionSources(SRC);
    expect(sources.length).toBeGreaterThan(0);
    const joined = sources.map((file) => readFileSync(file, "utf8")).join("\n");
    expect(joined).not.toMatch(/\bfetch\s*\(/);
    expect(joined).not.toMatch(/openai|submitFiling/);
    expect(joined).not.toMatch(/from ["']openai["']|from ["']@anthropic|from ["']@ai-sdk/);
  });

  it("does not export a submit helper", () => {
    expect(compiler).not.toHaveProperty("submit");
    expect(compiler).not.toHaveProperty("submitFiling");
    expect(compiler.determineITRForm).toEqual(expect.any(Function));
    expect(compiler.compileItr1).toEqual(expect.any(Function));
    expect(compiler.validateItr1Schema).toEqual(expect.any(Function));
  });
});
