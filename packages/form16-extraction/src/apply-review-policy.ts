import { evidenceQuality, type Evidence } from "@tax-platform/evidence";
import {
  decideReview,
  type ConsistencyState,
  type ReviewDecision,
} from "@tax-platform/review-policy";
import type { TaxFact } from "@tax-platform/tax-domain";

export type PolicyDecisionRecord = {
  factId: string;
  decision: ReviewDecision;
  policyVersion: string;
};

export type ApplyReviewPolicyResult = {
  facts: TaxFact[];
  policyDecisions: PolicyDecisionRecord[];
};

function primaryEvidence(fact: TaxFact, evidence: Evidence[]): Evidence | undefined {
  for (const id of fact.evidenceIds) {
    const found = evidence.find((e) => e.evidenceId === id);
    if (found) {
      return found;
    }
  }
  return undefined;
}

function consistencyForFact(fact: TaxFact): ConsistencyState {
  // extract-fields marks multi-value conflicts as NEEDS_REVIEW + UNKNOWN with ≥1 evidence.
  if (fact.state === "NEEDS_REVIEW") {
    return "conflict";
  }
  return "not_yet_known";
}

/**
 * Run composite review policy on extracted facts. Never emits ACCEPTED.
 */
export function applyReviewPolicyToFacts(input: {
  facts: TaxFact[];
  evidence: Evidence[];
}): ApplyReviewPolicyResult {
  const policyDecisions: PolicyDecisionRecord[] = [];
  const facts: TaxFact[] = [];

  for (const fact of input.facts) {
    const ev = primaryEvidence(fact, input.evidence);
    const quality = evidenceQuality(ev);
    const missingValue = fact.value.type === "UNKNOWN";
    const review = decideReview({
      kind: fact.kind,
      missingValue,
      evidenceQuality: quality,
      consistency: consistencyForFact(fact),
      confidence: "n/a",
    });

    if (review.factState === "ACCEPTED") {
      // Defense in depth — policy must never map to ACCEPTED.
      throw new Error("review policy must not emit ACCEPTED for extraction");
    }

    policyDecisions.push({
      factId: fact.factId,
      decision: review.decision,
      policyVersion: review.policyVersion,
    });

    facts.push({
      ...fact,
      state: review.factState,
    });
  }

  return { facts, policyDecisions };
}
