import { reject } from "./errors.js";

const AY_PATTERN = /^(\d{4})-(\d{2})$/;

export function parseAssessmentYear(assessmentYear: string): { startYear: number } {
  if (typeof assessmentYear !== "string" || assessmentYear.length === 0) {
    reject("AY_REQUIRED", "assessmentYear is required");
  }

  const match = AY_PATTERN.exec(assessmentYear);
  const startToken = match?.[1];
  const endToken = match?.[2];
  if (startToken === undefined || endToken === undefined) {
    reject("AY_FORMAT", "assessmentYear must be YYYY-YY");
  }

  const startYear = Number(startToken);
  const endTwo = Number(endToken);
  if (endTwo !== (startYear + 1) % 100) {
    reject("AY_FORMAT", "assessmentYear end must be the next calendar year");
  }

  return { startYear };
}

export function previousYearOf(assessmentYear: string): string {
  const { startYear } = parseAssessmentYear(assessmentYear);
  const pyStart = startYear - 1;
  return `${pyStart}-${String((pyStart + 1) % 100).padStart(2, "0")}`;
}

export function assertAyPyPair(assessmentYear: string, previousYear: string): void {
  parseAssessmentYear(assessmentYear);
  parseAssessmentYear(previousYear);
  const expected = previousYearOf(assessmentYear);
  if (previousYear !== expected) {
    reject("PY_MISMATCH", "previousYear must be the financial year immediately preceding the assessment year");
  }
}
