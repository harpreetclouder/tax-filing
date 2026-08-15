import { reject } from "./errors.js";
import type { FactKind } from "./kinds.js";
import type { FactValue } from "./fact-value.js";

export const FACT_STATES = [
  "CANDIDATE",
  "UNKNOWN",
  "NEEDS_REVIEW",
  "ACCEPTED",
  "REJECTED",
  "SUPERSEDED",
] as const;

export type FactState = (typeof FACT_STATES)[number];

export const EXTRACTION_STATES: ReadonlySet<FactState> = new Set([
  "CANDIDATE",
  "UNKNOWN",
  "NEEDS_REVIEW",
]);

const MATERIAL_EVIDENCE_KINDS: ReadonlySet<FactKind> = new Set(["SALARY_GROSS", "TDS"]);

const ALLOWED_NEXT: Record<FactState, ReadonlySet<FactState>> = {
  CANDIDATE: new Set(["NEEDS_REVIEW", "ACCEPTED", "REJECTED", "SUPERSEDED"]),
  UNKNOWN: new Set(["NEEDS_REVIEW", "REJECTED", "SUPERSEDED"]),
  NEEDS_REVIEW: new Set(["CANDIDATE", "ACCEPTED", "REJECTED", "SUPERSEDED", "UNKNOWN"]),
  ACCEPTED: new Set(["REJECTED", "SUPERSEDED"]),
  REJECTED: new Set(),
  SUPERSEDED: new Set(),
};

export function assertKnownFactState(state: string): asserts state is FactState {
  if (!(FACT_STATES as readonly string[]).includes(state)) {
    reject("STATE_UNKNOWN", "state is not in the closed set");
  }
}

export function assertTransition(from: FactState, to: FactState): void {
  if (from === to) {
    return;
  }
  if (!ALLOWED_NEXT[from].has(to)) {
    reject("STATE_TRANSITION", "illegal fact state transition");
  }
}

export function assertAcceptedAllowed(input: {
  kind: FactKind;
  valueType: FactValue["type"];
  evidenceIds: readonly string[];
}): void {
  if (input.valueType === "UNKNOWN") {
    reject("UNKNOWN_ACCEPTED", "UNKNOWN value cannot become ACCEPTED");
  }
  if (MATERIAL_EVIDENCE_KINDS.has(input.kind) && input.evidenceIds.length === 0) {
    reject("ACCEPTED_EVIDENCE", "material salary and TDS cannot be ACCEPTED without evidence");
  }
}
