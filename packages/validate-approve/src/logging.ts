import type { ItrPrep } from "./prep-state.js";
import type { ValidationReport } from "./validate.js";

export type SafePrepLogFields = {
  caseId: string;
  state: string;
  payloadHash: string;
  schemaValid?: boolean;
  passed?: boolean;
  failedRuleIds?: readonly string[];
};

export function safePrepLogFields(
  prep: ItrPrep,
  report?: ValidationReport,
): SafePrepLogFields {
  const fields: SafePrepLogFields = {
    caseId: prep.caseId,
    state: prep.state,
    payloadHash: prep.payloadHash,
  };
  if (report !== undefined) {
    fields.schemaValid = report.schemaValid;
    fields.passed = report.passed;
    const failed = report.issues.filter((issue) => !issue.passed).map((issue) => issue.ruleId);
    if (failed.length > 0) {
      fields.failedRuleIds = failed;
    }
  }
  return fields;
}
