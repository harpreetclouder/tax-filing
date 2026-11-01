import type { FactKind } from "@tax-platform/tax-domain";
import type { Conflict, ConflictState } from "./conflict.js";

export type SafeConflictLogFields = {
  caseId: string;
  conflictId: string;
  kind: FactKind;
  state: ConflictState;
  factCount: number;
};

export function safeConflictLogFields(conflict: Conflict): SafeConflictLogFields {
  return {
    caseId: conflict.caseId,
    conflictId: conflict.conflictId,
    kind: conflict.kind,
    state: conflict.state,
    factCount: conflict.factIds.length,
  };
}
