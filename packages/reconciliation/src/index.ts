export { DomainError } from "./errors.js";
export {
  createConflict,
  CONFLICT_STATES,
  RESOLVED_BY,
  type Conflict,
  type ConflictState,
  type ConflictResolution,
  type CreateConflictInput,
  type ResolvedBy,
} from "./conflict.js";
export { detectConflicts, type DetectConflictsInput } from "./detect.js";
export {
  resolveConflict,
  type ResolveConflictInput,
  type ResolveConflictResult,
  type LoserDisposition,
} from "./resolve.js";
export { assertNoOpenMaterialConflicts, MATERIAL_CONFLICT_KINDS } from "./tax-engine-gate.js";
export { safeConflictLogFields, type SafeConflictLogFields } from "./logging.js";
