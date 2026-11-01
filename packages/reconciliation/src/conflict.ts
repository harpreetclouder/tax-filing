import { randomUUID } from "node:crypto";
import { FACT_KINDS, type FactKind, type TaxCase } from "@tax-platform/tax-domain";
import { reject } from "./errors.js";

export const CONFLICT_STATES = ["OPEN", "RESOLVED"] as const;
export type ConflictState = (typeof CONFLICT_STATES)[number];

export const RESOLVED_BY = ["taxpayer"] as const;
export type ResolvedBy = (typeof RESOLVED_BY)[number];

export type ConflictResolution = {
  acceptedFactId: string;
  rejectedOrSupersededFactIds: readonly string[];
  resolvedBy: ResolvedBy;
  resolvedAt: string;
};

export type Conflict = {
  conflictId: string;
  caseId: string;
  assessmentYear: string;
  kind: FactKind;
  factIds: readonly string[];
  state: ConflictState;
  resolution?: ConflictResolution;
};

export type CreateConflictInput = {
  conflictId?: string;
  taxCase?: TaxCase;
  caseId?: string;
  assessmentYear?: string;
  kind: FactKind;
  factIds: readonly string[];
  state?: ConflictState;
  resolution?: ConflictResolution;
};

const KIND_SET = new Set<string>(FACT_KINDS);
const STATE_SET = new Set<string>(CONFLICT_STATES);

function uniqueFactIds(factIds: readonly string[]): string[] {
  if (!Array.isArray(factIds) || factIds.length < 2) {
    reject("FACT_IDS", "Conflict requires at least two factIds");
  }

  const seen = new Set<string>();
  for (const factId of factIds) {
    if (typeof factId !== "string" || factId.length === 0) {
      reject("FACT_ID", "factId is required");
    }
    if (seen.has(factId)) {
      reject("FACT_ID_DUPLICATE", "factIds must be unique");
    }
    seen.add(factId);
  }

  return [...factIds];
}

function assertResolution(factIds: readonly string[], resolution: ConflictResolution): void {
  if (resolution.resolvedBy !== "taxpayer") {
    reject("RESOLVED_BY", "resolvedBy must be taxpayer");
  }
  if (typeof resolution.acceptedFactId !== "string" || resolution.acceptedFactId.length === 0) {
    reject("ACCEPTED_FACT", "resolution requires acceptedFactId");
  }
  if (!factIds.includes(resolution.acceptedFactId)) {
    reject("ACCEPTED_FACT", "acceptedFactId must be one of the conflict factIds");
  }
  if (typeof resolution.resolvedAt !== "string" || resolution.resolvedAt.length === 0) {
    reject("RESOLVED_AT", "resolution requires resolvedAt");
  }
  if (!Array.isArray(resolution.rejectedOrSupersededFactIds)) {
    reject("LOSER_IDS", "resolution requires rejectedOrSupersededFactIds");
  }

  const losers = new Set<string>();
  for (const factId of resolution.rejectedOrSupersededFactIds) {
    if (typeof factId !== "string" || factId.length === 0) {
      reject("LOSER_IDS", "rejectedOrSupersededFactIds must be fact ids");
    }
    if (factId === resolution.acceptedFactId) {
      reject("LOSER_IDS", "acceptedFactId cannot be among rejectedOrSupersededFactIds");
    }
    if (!factIds.includes(factId)) {
      reject("LOSER_IDS", "rejectedOrSupersededFactIds must be conflict factIds");
    }
    if (losers.has(factId)) {
      reject("LOSER_IDS", "rejectedOrSupersededFactIds must be unique");
    }
    losers.add(factId);
  }

  const expectedLosers = factIds.filter((factId) => factId !== resolution.acceptedFactId);
  if (losers.size !== expectedLosers.length || expectedLosers.some((factId) => !losers.has(factId))) {
    reject("LOSER_IDS", "rejectedOrSupersededFactIds must be the other conflict factIds");
  }
}

export function createConflict(input: CreateConflictInput): Conflict {
  const caseId = input.caseId ?? input.taxCase?.caseId;
  if (typeof caseId !== "string" || caseId.length === 0) {
    reject("CASE_ID", "Conflict requires caseId");
  }
  if (input.taxCase !== undefined && caseId !== input.taxCase.caseId) {
    reject("CASE_ID_MISMATCH", "Conflict caseId must match the case");
  }

  const assessmentYear = input.assessmentYear ?? input.taxCase?.assessmentYear;
  if (typeof assessmentYear !== "string" || assessmentYear.length === 0) {
    reject("AY_REQUIRED", "Conflict requires assessmentYear");
  }
  if (input.taxCase !== undefined && assessmentYear !== input.taxCase.assessmentYear) {
    reject("AY_MISMATCH", "Conflict assessmentYear must match the case");
  }

  if (input.kind === undefined) {
    reject("KIND_REQUIRED", "Conflict requires kind");
  }
  if (!KIND_SET.has(input.kind)) {
    reject("KIND_UNKNOWN", "kind is not in the fact catalog");
  }

  const state = input.state ?? "OPEN";
  if (!STATE_SET.has(state)) {
    reject("CONFLICT_STATE", "state must be OPEN or RESOLVED");
  }

  const factIds = uniqueFactIds(input.factIds);
  const conflictId = input.conflictId ?? randomUUID();
  if (conflictId.length === 0) {
    reject("CONFLICT_ID", "conflictId is required");
  }

  if (state === "OPEN" && input.resolution !== undefined) {
    reject("OPEN_RESOLUTION", "OPEN conflict must not have resolution");
  }
  if (state === "RESOLVED" && input.resolution === undefined) {
    reject("RESOLUTION_REQUIRED", "RESOLVED conflict requires resolution");
  }
  if (state === "RESOLVED" && input.resolution !== undefined) {
    assertResolution(factIds, input.resolution);
  }

  const conflict: Conflict = {
    conflictId,
    caseId,
    assessmentYear,
    kind: input.kind,
    factIds,
    state,
  };

  if (state === "RESOLVED" && input.resolution !== undefined) {
    conflict.resolution = {
      acceptedFactId: input.resolution.acceptedFactId,
      rejectedOrSupersededFactIds: [...input.resolution.rejectedOrSupersededFactIds],
      resolvedBy: "taxpayer",
      resolvedAt: input.resolution.resolvedAt,
    };
  }

  return conflict;
}
