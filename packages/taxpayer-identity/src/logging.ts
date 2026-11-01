import type { TaxpayerIdentityRecord } from "./identity.js";

export type SafeIdentityLogFields = {
  caseId: string;
  state: string;
  source: string;
  hasPan: boolean;
  hasDob: boolean;
  hasAddress: boolean;
  hasName: boolean;
  evidenceCount: number;
};

export function safeIdentityLogFields(record: TaxpayerIdentityRecord): SafeIdentityLogFields {
  return {
    caseId: record.caseId,
    state: record.state,
    source: record.source,
    hasPan: record.pan !== undefined,
    hasDob: record.dob !== undefined,
    hasAddress: record.address !== undefined,
    hasName: record.assesseeName !== undefined,
    evidenceCount: record.evidence.length,
  };
}
