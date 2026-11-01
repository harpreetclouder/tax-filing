import type { FactKind } from "@tax-platform/tax-domain";

export const FIELD_CRITICALITIES = ["MATERIAL", "LOW"] as const;
export type FieldCriticality = (typeof FIELD_CRITICALITIES)[number];

const LOW_KINDS: ReadonlySet<FactKind> = new Set(["EMPLOYER"]);

export function criticalityForKind(kind: FactKind): FieldCriticality {
  return LOW_KINDS.has(kind) ? "LOW" : "MATERIAL";
}
