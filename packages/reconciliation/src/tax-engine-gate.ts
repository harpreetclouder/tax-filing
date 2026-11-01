import type { FactKind } from "@tax-platform/tax-domain";
import type { Conflict } from "./conflict.js";
import { reject } from "./errors.js";

export const MATERIAL_CONFLICT_KINDS: ReadonlySet<FactKind> = new Set(["SALARY_GROSS", "TDS"]);

export function assertNoOpenMaterialConflicts(conflicts: readonly Conflict[]): void {
  const open = conflicts.find(
    (conflict) => conflict.state === "OPEN" && MATERIAL_CONFLICT_KINDS.has(conflict.kind),
  );
  if (open === undefined) {
    return;
  }

  reject(
    "OPEN_MATERIAL_CONFLICT",
    `OPEN MATERIAL conflict ${open.conflictId} kind ${open.kind} on case ${open.caseId}`,
  );
}
