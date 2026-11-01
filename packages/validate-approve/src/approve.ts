import { reject } from "./errors.js";
import { hashPayload } from "./hash.js";
import { transitionPrep, type ItrPrep } from "./prep-state.js";
import { validateAgainstSchema } from "./schema-gate.js";

export type ApproveItrPrepInput = {
  prep: ItrPrep;
  payload: unknown;
  approvedBy: string;
  approvedAt: string;
};

export function approveItrPrep(input: ApproveItrPrepInput): ItrPrep {
  if (input.prep.state !== "VALIDATED" && input.prep.state !== "APPROVED") {
    reject("NOT_VALIDATED", "approval requires VALIDATED prep");
  }
  if (typeof input.approvedBy !== "string" || input.approvedBy.trim().length === 0) {
    reject("APPROVER_REQUIRED", "approvedBy is required");
  }
  if (typeof input.approvedAt !== "string" || input.approvedAt.trim().length === 0) {
    reject("APPROVED_AT_REQUIRED", "approvedAt is required");
  }

  const hash = hashPayload(input.payload);
  if (hash !== input.prep.payloadHash) {
    reject("PAYLOAD_HASH_MISMATCH", "payload does not match ItrPrep.payloadHash");
  }
  if (!validateAgainstSchema(input.payload, "ITR-1")) {
    reject("SCHEMA_INVALID", "invalid schema cannot be approved");
  }

  const next = transitionPrep(input.prep, "APPROVED");
  return {
    ...next,
    approvedBy: input.approvedBy,
    approvedAt: input.approvedAt,
    approvedHash: hash,
  };
}
