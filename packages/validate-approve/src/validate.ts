import type { Conflict } from "@tax-platform/reconciliation";
import type { TaxCase } from "@tax-platform/tax-domain";
import type { TaxCalculation } from "@tax-platform/tax-engine";
import { reject } from "./errors.js";
import { hashPayload } from "./hash.js";
import { runOfficialRules, type OfficialRuleResult } from "./official-rules.js";
import { runPlatformGates, type PlatformCheckResult } from "./platform-gates.js";
import { clearApproval, transitionPrep, type ItrPrep } from "./prep-state.js";
import { validateAgainstSchema, type SchemaForm } from "./schema-gate.js";

export type ValidationIssue = {
  layer: "schema" | "official" | "platform";
  ruleId: string;
  passed: boolean;
  citation?: string;
};

export type ValidationReport = {
  schemaValid: boolean;
  passed: boolean;
  issues: ValidationIssue[];
  official: OfficialRuleResult[];
  platform: PlatformCheckResult[];
};

export type ValidateItrPrepInput = {
  prep: ItrPrep;
  payload: unknown;
  taxCase: TaxCase;
  conflicts: readonly Conflict[];
  form?: SchemaForm;
  calculation?: TaxCalculation;
  acceptedFromExtractionOnly?: boolean;
  gatewayEgressAttempted?: boolean;
  refundBankRows?: number;
};

export type ValidateItrPrepResult = {
  prep: ItrPrep;
  report: ValidationReport;
};

export function validateItrPrep(input: ValidateItrPrepInput): ValidateItrPrepResult {
  if (hashPayload(input.payload) !== input.prep.payloadHash) {
    reject("PAYLOAD_HASH_MISMATCH", "payload does not match ItrPrep.payloadHash; recompile first");
  }

  const form = input.form ?? "ITR-1";
  const schemaValid = validateAgainstSchema(input.payload, form);
  const official = runOfficialRules(input.payload, form);
  const platformInput: Parameters<typeof runPlatformGates>[0] = {
    taxCase: input.taxCase,
    conflicts: input.conflicts,
  };
  if (input.calculation !== undefined) {
    platformInput.calculation = input.calculation;
  }
  if (input.acceptedFromExtractionOnly !== undefined) {
    platformInput.acceptedFromExtractionOnly = input.acceptedFromExtractionOnly;
  }
  if (input.gatewayEgressAttempted !== undefined) {
    platformInput.gatewayEgressAttempted = input.gatewayEgressAttempted;
  }
  if (input.refundBankRows !== undefined) {
    platformInput.refundBankRows = input.refundBankRows;
  }
  const platform = runPlatformGates(platformInput);

  const issues: ValidationIssue[] = [
    { layer: "schema", ruleId: `SCHEMA_${form}`, passed: schemaValid },
    ...official.map((row) => {
      const issue: ValidationIssue = {
        layer: "official",
        ruleId: row.ruleId,
        passed: row.passed,
        citation: row.citation,
      };
      return issue;
    }),
    ...platform.map((row) => ({
      layer: "platform" as const,
      ruleId: row.checkId,
      passed: row.passed,
    })),
  ];

  const passed = issues.every((issue) => issue.passed);
  const report: ValidationReport = { schemaValid, passed, issues, official, platform };

  if (!passed) {
    return { prep: clearApproval(input.prep, input.prep.payloadHash), report };
  }
  if (input.prep.state === "APPROVED" || input.prep.state === "DOWNLOADED") {
    return { prep: input.prep, report };
  }
  return { prep: transitionPrep(input.prep, "VALIDATED"), report };
}
