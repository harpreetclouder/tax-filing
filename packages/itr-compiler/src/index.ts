export { DomainError } from "./errors.js";
export {
  determineITRForm,
  type DetermineItrFormInput,
  type ItrFormDecision,
  type ResidentialStatus,
} from "./eligibility.js";
export { compileItr1, type CompileItr1Input, type Itr1Envelope } from "./compile.js";
export {
  ACCOUNT_TYPES,
  EMPLOYER_CATEGORIES,
  INDIA_COUNTRY_CODE,
  type AccountType,
  type EmployerCategory,
  type IdentityAddress,
  type ItrVerification,
  type RefundBankAccount,
  type RefundBankRow,
  type TaxpayerIdentity,
} from "./inputs.js";
export { safeCompileLogFields, type CompileForm, type SafeCompileLogFields } from "./logging.js";
export { validateItr1Schema, ITR1_SCHEMA_SHA256 } from "./validate.js";
