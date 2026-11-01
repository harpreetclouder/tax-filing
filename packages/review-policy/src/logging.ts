import type { FactKind } from "@tax-platform/tax-domain";
import type { ReviewDecision } from "./decision.js";

export type SafeReviewLogFields = {
  caseId: string;
  factId: string;
  kind: string;
  decision: ReviewDecision;
  policyVersion: string;
};

export function safeReviewLogFields(input: {
  caseId: string;
  factId: string;
  kind: FactKind;
  decision: ReviewDecision;
  policyVersion: string;
}): SafeReviewLogFields {
  return {
    caseId: input.caseId,
    factId: input.factId,
    kind: input.kind,
    decision: input.decision,
    policyVersion: input.policyVersion,
  };
}
