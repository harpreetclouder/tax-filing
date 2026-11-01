export { DomainError } from "./errors.js";
export {
  classifyInterestByRules,
  type InterestClassification,
  type RuleClassificationOutcome,
} from "./classify.js";
export { extractBankInterest, type BankInterestExtractionResult } from "./extract.js";
export { parseLabeledInrToPaise } from "./amount-parse.js";
export { safeInterestLogFields, type SafeInterestLogFields } from "./logging.js";
export {
  SYNTHETIC_FORM16_PAGES,
  SYNTHETIC_INTEREST_CSV,
  SYNTHETIC_INTEREST_PAGES,
  SYNTHETIC_STATEMENT_NO_INTEREST,
} from "./fixtures.js";
