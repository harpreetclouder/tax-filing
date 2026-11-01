import type { FactKind, FactState } from "@tax-platform/tax-domain";
import { criticalityForKind, type FieldCriticality } from "./criticality.js";
import { reject } from "./errors.js";

export const POLICY_VERSION = "review-policy/v1";

export const REVIEW_DECISIONS = ["CANDIDATE_AUTO", "NEEDS_REVIEW", "UNKNOWN", "REJECT"] as const;
export type ReviewDecision = (typeof REVIEW_DECISIONS)[number];

export const CONFIDENCE_BANDS = ["n/a", "high", "low"] as const;
export type ConfidenceBand = (typeof CONFIDENCE_BANDS)[number];

export const CONSISTENCY_STATES = ["consistent", "conflict", "not_yet_known"] as const;
export type ConsistencyState = (typeof CONSISTENCY_STATES)[number];

export type EvidenceQualityInput = "STRONG" | "PARTIAL" | "ABSENT";

export type DecideReviewInput = {
  kind: FactKind;
  missingValue: boolean;
  evidenceQuality: EvidenceQualityInput;
  consistency: ConsistencyState;
  confidence: ConfidenceBand;
  criticality?: FieldCriticality;
};

export type ReviewResult = {
  decision: ReviewDecision;
  policyVersion: string;
  factState: FactState;
};

export function toFactState(decision: ReviewDecision): FactState {
  switch (decision) {
    case "CANDIDATE_AUTO":
      return "CANDIDATE";
    case "NEEDS_REVIEW":
      return "NEEDS_REVIEW";
    case "UNKNOWN":
      return "UNKNOWN";
    case "REJECT":
      return "REJECTED";
  }
}

export function decideReview(input: DecideReviewInput): ReviewResult {
  if (!(CONFIDENCE_BANDS as readonly string[]).includes(input.confidence)) {
    reject("CONFIDENCE_BAND", "confidence must be n/a, high, or low — not a numeric cutoff");
  }
  if (!(CONSISTENCY_STATES as readonly string[]).includes(input.consistency)) {
    reject("CONSISTENCY", "consistency must be consistent, conflict, or not_yet_known");
  }
  if (
    input.evidenceQuality !== "STRONG" &&
    input.evidenceQuality !== "PARTIAL" &&
    input.evidenceQuality !== "ABSENT"
  ) {
    reject("EVIDENCE_QUALITY", "evidenceQuality is STRONG, PARTIAL, or ABSENT");
  }

  const criticality = input.criticality ?? criticalityForKind(input.kind);
  const decision = decide(input, criticality);

  return {
    decision,
    policyVersion: POLICY_VERSION,
    factState: toFactState(decision),
  };
}

function decide(input: DecideReviewInput, criticality: FieldCriticality): ReviewDecision {
  if (input.missingValue) {
    return "UNKNOWN";
  }

  if (input.consistency === "conflict") {
    return "NEEDS_REVIEW";
  }

  if (criticality === "MATERIAL" && (input.evidenceQuality === "PARTIAL" || input.evidenceQuality === "ABSENT")) {
    return "NEEDS_REVIEW";
  }

  if (
    input.evidenceQuality === "STRONG" &&
    (input.consistency === "not_yet_known" || input.consistency === "consistent") &&
    (input.confidence === "n/a" || input.confidence === "high")
  ) {
    return "CANDIDATE_AUTO";
  }

  return "NEEDS_REVIEW";
}
