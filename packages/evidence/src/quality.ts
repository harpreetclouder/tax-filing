import type { Evidence } from "./evidence.js";

export const EVIDENCE_QUALITY = ["STRONG", "PARTIAL", "ABSENT"] as const;
export type EvidenceQuality = (typeof EVIDENCE_QUALITY)[number];

export function evidenceQuality(evidence: Evidence | undefined): EvidenceQuality {
  if (evidence === undefined) {
    return "ABSENT";
  }

  const locator = evidence.locator;
  const userEntry = locator.locatorKind === "USER_ENTRY" || evidence.method === "user";
  const hasPage = typeof locator.pageNumber === "number" && locator.pageNumber >= 1;
  const hasText = typeof locator.extractedText === "string" && locator.extractedText.length > 0;

  if ((userEntry || hasPage) && hasText) {
    return "STRONG";
  }
  return "PARTIAL";
}
