import { assertInrAmountMinor } from "./money.js";
import { parseAssessmentYear } from "./assessment-year.js";
import { reject } from "./errors.js";

export type MoneyValue = {
  type: "MONEY";
  currency: "INR";
  amountMinor: number;
};

export type AssessmentYearValue = {
  type: "ASSESSMENT_YEAR";
  year: string;
};

export type EmployerValue = {
  type: "EMPLOYER";
  legalName: string;
  tan?: string;
};

export type UnknownValue = {
  type: "UNKNOWN";
};

export type FactValue = MoneyValue | AssessmentYearValue | EmployerValue | UnknownValue;

export function assertFactValue(value: FactValue): void {
  if (value.type === "UNKNOWN") {
    if ("amountMinor" in value) {
      reject("UNKNOWN_GUESSED", "UNKNOWN must not carry a guessed amount");
    }
    return;
  }

  if (value.type === "MONEY") {
    if (value.currency !== "INR") {
      reject("CURRENCY", "money facts in this slice must be INR");
    }
    assertInrAmountMinor(value.amountMinor);
    return;
  }

  if (value.type === "ASSESSMENT_YEAR") {
    parseAssessmentYear(value.year);
    return;
  }

  if (value.type === "EMPLOYER") {
    if (typeof value.legalName !== "string" || value.legalName.trim().length === 0) {
      reject("EMPLOYER_NAME", "employer legalName is required");
    }
  }
}
