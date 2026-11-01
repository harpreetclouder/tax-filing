import { reject } from "./errors.js";
import { hashPayload } from "./hash.js";

export const ITR_PREP_STATES = ["DRAFT_JSON", "VALIDATED", "APPROVED", "DOWNLOADED"] as const;
export type ItrPrepState = (typeof ITR_PREP_STATES)[number];

const ALLOWED: Record<ItrPrepState, ReadonlySet<ItrPrepState>> = {
  DRAFT_JSON: new Set(["DRAFT_JSON", "VALIDATED"]),
  VALIDATED: new Set(["DRAFT_JSON", "VALIDATED", "APPROVED"]),
  APPROVED: new Set(["DRAFT_JSON", "APPROVED", "DOWNLOADED"]),
  DOWNLOADED: new Set(["DRAFT_JSON", "DOWNLOADED"]),
};

export type ItrPrep = {
  caseId: string;
  state: ItrPrepState;
  payloadHash: string;
  approvedBy?: string;
  approvedAt?: string;
  approvedHash?: string;
  downloadedAt?: string;
};

export type CreateItrPrepInput = {
  caseId: string;
  payload: unknown;
};

export function createItrPrep(input: CreateItrPrepInput): ItrPrep {
  if (typeof input.caseId !== "string" || input.caseId.length === 0) {
    reject("CASE_ID", "ItrPrep requires caseId");
  }
  return {
    caseId: input.caseId,
    state: "DRAFT_JSON",
    payloadHash: hashPayload(input.payload),
  };
}

export function assertPrepState(value: string): asserts value is ItrPrepState {
  if (!(ITR_PREP_STATES as readonly string[]).includes(value)) {
    reject("PREP_STATE", "state must be DRAFT_JSON, VALIDATED, APPROVED, or DOWNLOADED");
  }
}

export function transitionPrep(prep: ItrPrep, next: ItrPrepState): ItrPrep {
  assertPrepState(next);
  const allowed = ALLOWED[prep.state];
  if (!allowed.has(next)) {
    reject("ILLEGAL_PREP_TRANSITION", `cannot transition ${prep.state} to ${next}`);
  }
  if (next === prep.state) {
    return prep;
  }
  return { ...prep, state: next };
}

export function clearApproval(prep: ItrPrep, payloadHash: string): ItrPrep {
  return {
    caseId: prep.caseId,
    state: "DRAFT_JSON",
    payloadHash,
  };
}

export function invalidateOnRecompile(prep: ItrPrep, payload: unknown): ItrPrep {
  return clearApproval(prep, hashPayload(payload));
}
