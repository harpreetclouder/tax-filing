export { DomainError } from "./errors.js";
export { hashPayload, payloadBytes } from "./hash.js";
export {
  ITR_PREP_STATES,
  createItrPrep,
  invalidateOnRecompile,
  transitionPrep,
  type CreateItrPrepInput,
  type ItrPrep,
  type ItrPrepState,
} from "./prep-state.js";
export { validateAgainstSchema, type SchemaForm } from "./schema-gate.js";
export {
  CITED_ITR1_RULES,
  CITED_ITR2_RULES,
  ITR1_VALIDATION_PDF,
  ITR2_VALIDATION_PDF,
  defineOfficialRule,
  runOfficialRules,
  type OfficialRule,
  type OfficialRuleCategory,
  type OfficialRuleResult,
} from "./official-rules.js";
export { runPlatformGates, type PlatformCheckId, type PlatformCheckResult, type PlatformGateInput } from "./platform-gates.js";
export {
  validateItrPrep,
  type ValidateItrPrepInput,
  type ValidateItrPrepResult,
  type ValidationIssue,
  type ValidationReport,
} from "./validate.js";
export { approveItrPrep, type ApproveItrPrepInput } from "./approve.js";
export {
  downloadApprovedBytes,
  type DownloadApprovedBytesInput,
  type DownloadApprovedBytesResult,
} from "./download.js";
export { safePrepLogFields, type SafePrepLogFields } from "./logging.js";
