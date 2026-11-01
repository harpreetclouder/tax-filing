import { describe, expect, it } from "vitest";
import { SCENARIOS, SCENARIO_IDS } from "./catalog.js";
import { SYNTHETIC_PAN } from "./fixtures.js";

describe("scenario catalog", () => {
  it("has unique required IDs", () => {
    const ids = SCENARIOS.map((scenario) => scenario.id);
    expect(ids).toEqual([...SCENARIO_IDS]);
    expect(new Set(ids).size).toBe(SCENARIO_IDS.length);
  });

  it("uses only the synthetic PAN fixture", () => {
    const blob = JSON.stringify(SCENARIOS.map((scenario) => scenario.id));
    expect(blob).not.toMatch(/\b[A-Z]{5}[0-9]{4}[A-Z]\b/);
    expect(SYNTHETIC_PAN).toBe("AAAAA9999A");
  });
});
