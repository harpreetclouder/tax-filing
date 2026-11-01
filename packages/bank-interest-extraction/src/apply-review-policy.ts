import { evidenceQuality, type Evidence } from "@tax-platform/evidence";
import { decideReview, type ReviewDecision } from "@tax-platform/review-policy";
import type { TaxFact } from "@tax-platform/tax-domain";

export type PolicyDecisionRecord = {
  factId: string;
  decision: ReviewDecision;
  policyVersion: string;
};

export function applyReviewPolicyToFacts(input: {
  facts: TaxFact[];
  evidence: Evidence[];
}): { facts: TaxFact[]; policyDecisions: PolicyDecisionRecord[] } {
  const policyDecisions: PolicyDecisionRecord[] = [];
  const facts: TaxFact[] = [];
  for (const fact of input.facts) {
    const ev = input.evidence.find((item) => fact.evidenceIds.includes(item.evidenceId));
    const review = decideReview({
      kind: fact.kind,
      missingValue: fact.value.type === "UNKNOWN",
      evidenceQuality: evidenceQuality(ev),
      consistency: fact.state === "NEEDS_REVIEW" ? "conflict" : "not_yet_known",
      confidence: "n/a",
    });
    if (review.factState === "ACCEPTED") {
      throw new Error("review policy must not emit ACCEPTED for extraction");
    }
    policyDecisions.push({
      factId: fact.factId,
      decision: review.decision,
      policyVersion: review.policyVersion,
    });
    facts.push({ ...fact, state: review.factState });
  }
  return { facts, policyDecisions };
}
