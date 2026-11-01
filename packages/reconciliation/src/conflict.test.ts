import { describe, expect, it } from "vitest";
import { createTaxCase } from "@tax-platform/tax-domain";
import { DomainError } from "./errors.js";
import { createConflict } from "./conflict.js";

const AY = "2026-27";
const PY = "2025-26";

function openCase() {
  return createTaxCase({
    caseId: "case-1",
    assessmentYear: AY,
    previousYear: PY,
  });
}

describe("createConflict", () => {
  it("creates an OPEN conflict with ≥2 unique factIds and no resolution", () => {
    const conflict = createConflict({
      taxCase: openCase(),
      kind: "SALARY_GROSS",
      factIds: ["fact-a", "fact-b"],
    });

    expect(conflict.caseId).toBe("case-1");
    expect(conflict.assessmentYear).toBe(AY);
    expect(conflict.kind).toBe("SALARY_GROSS");
    expect(conflict.factIds).toEqual(["fact-a", "fact-b"]);
    expect(conflict.state).toBe("OPEN");
    expect(conflict.resolution).toBeUndefined();
  });

  it("creates a RESOLVED conflict when taxpayer resolution cites both sides", () => {
    const conflict = createConflict({
      taxCase: openCase(),
      kind: "TDS",
      factIds: ["fact-a", "fact-b"],
      state: "RESOLVED",
      resolution: {
        acceptedFactId: "fact-a",
        rejectedOrSupersededFactIds: ["fact-b"],
        resolvedBy: "taxpayer",
        resolvedAt: "2026-11-01T00:00:00.000Z",
      },
    });

    expect(conflict.state).toBe("RESOLVED");
    expect(conflict.resolution).toEqual({
      acceptedFactId: "fact-a",
      rejectedOrSupersededFactIds: ["fact-b"],
      resolvedBy: "taxpayer",
      resolvedAt: "2026-11-01T00:00:00.000Z",
    });
  });

  it("rejects fewer than two factIds", () => {
    expect(() =>
      createConflict({
        taxCase: openCase(),
        kind: "SALARY_GROSS",
        factIds: ["fact-a"],
      }),
    ).toThrow(DomainError);
  });

  it("rejects duplicate factIds", () => {
    expect(() =>
      createConflict({
        taxCase: openCase(),
        kind: "SALARY_GROSS",
        factIds: ["fact-a", "fact-a"],
      }),
    ).toThrow(DomainError);
  });

  it("rejects an empty caseId", () => {
    expect(() =>
      createConflict({
        caseId: "",
        assessmentYear: AY,
        kind: "SALARY_GROSS",
        factIds: ["fact-a", "fact-b"],
      }),
    ).toThrow(DomainError);
  });

  it("rejects OPEN with a resolution payload", () => {
    expect(() =>
      createConflict({
        taxCase: openCase(),
        kind: "SALARY_GROSS",
        factIds: ["fact-a", "fact-b"],
        state: "OPEN",
        resolution: {
          acceptedFactId: "fact-a",
          rejectedOrSupersededFactIds: ["fact-b"],
          resolvedBy: "taxpayer",
          resolvedAt: "2026-11-01T00:00:00.000Z",
        },
      }),
    ).toThrow(DomainError);
  });

  it("rejects RESOLVED without resolution", () => {
    expect(() =>
      createConflict({
        taxCase: openCase(),
        kind: "SALARY_GROSS",
        factIds: ["fact-a", "fact-b"],
        state: "RESOLVED",
      }),
    ).toThrow(DomainError);
  });

  it("rejects llm as resolvedBy", () => {
    expect(() =>
      createConflict({
        taxCase: openCase(),
        kind: "SALARY_GROSS",
        factIds: ["fact-a", "fact-b"],
        state: "RESOLVED",
        resolution: {
          acceptedFactId: "fact-a",
          rejectedOrSupersededFactIds: ["fact-b"],
          resolvedBy: "llm" as never,
          resolvedAt: "2026-11-01T00:00:00.000Z",
        },
      }),
    ).toThrow(DomainError);
  });

  it("rejects a caseId that does not match the tax case", () => {
    expect(() =>
      createConflict({
        taxCase: openCase(),
        caseId: "other-case",
        kind: "SALARY_GROSS",
        factIds: ["fact-a", "fact-b"],
      }),
    ).toThrow(DomainError);
  });
});
