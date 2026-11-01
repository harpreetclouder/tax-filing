export { DomainError } from "./errors.js";
export { parseAssessmentYear, previousYearOf, assertAyPyPair } from "./assessment-year.js";
export {
  createTaxCase,
  TAX_REGIMES,
  type TaxCase,
  type CaseStatus,
  type TaxRegime,
  type CreateTaxCaseInput,
} from "./tax-case.js";
export {
  createTaxFact,
  createExtractedFact,
  addFact,
  transitionFact,
  replaceFact,
  supersedeFact,
  type TaxFact,
  type FactKind,
  type FactCategory,
  type IncomeHead,
  type FactState,
  type CreateTaxFactInput,
  FACT_CATEGORIES,
  FACT_KINDS,
  INCOME_HEADS,
  FACT_STATES,
} from "./tax-fact.js";
export type { FactValue, MoneyValue, AssessmentYearValue, EmployerValue, UnknownValue } from "./fact-value.js";
export {
  PAISE_PER_INR,
  assertInrAmountMinor,
  splitAmountMinorToRupees,
  itrIntegerRupees,
  amountMinorFromWholeRupees,
  type InrMoney,
  type InrRupeeSplit,
} from "./money.js";
export { safeFactLogFields, type SafeFactLogFields } from "./logging.js";
