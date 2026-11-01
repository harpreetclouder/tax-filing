export { DomainError } from "./errors.js";
export {
  classifyForm16ByRules,
  type ClassifyForm16Input,
  type ClassificationMethod,
  type Form16Classification,
  type RuleClassificationOutcome,
} from "./classify.js";
export { extractForm16, type Form16ExtractionResult, type ExtractionFailure, type ExtractionFailureClass } from "./extract.js";
export {
  applyReviewPolicyToFacts,
  type PolicyDecisionRecord,
  type ApplyReviewPolicyResult,
} from "./apply-review-policy.js";
export { extractForm16Fields, type FieldExtractionBundle } from "./extract-fields.js";
export { parseLabeledInrToPaise, assertParseLabeledInrToPaise } from "./amount-parse.js";
export {
  safeClassifyLogFields,
  safeExtractLogFields,
  type SafeClassifyLogFields,
  type SafeExtractLogFields,
} from "./logging.js";
export {
  SYNTHETIC_FORM16_PAGES,
  SYNTHETIC_FORM16_COMPONENTS_ONLY,
  SYNTHETIC_FORM16_MISSING_AMOUNTS,
  SYNTHETIC_AIS_PAGES,
  SYNTHETIC_FORM26AS_PAGES,
  SYNTHETIC_NOISE_PAGES,
  SYNTHETIC_EMPTY_PAGES,
  SYNTHETIC_MALFORMED_PAGES,
  SYNTHETIC_CONFLICTING_TITLES,
} from "./fixtures/synthetic-pages.js";
