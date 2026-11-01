import { parseAssessmentYear } from "@tax-platform/tax-domain";
import { reject } from "./errors.js";
import type { AgeBand } from "./tax-calculation.js";

const DOB_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

type DateParts = {
  year: number;
  month: number;
  day: number;
};

function parseIsoDate(value: string): DateParts {
  if (typeof value !== "string") {
    reject("DOB_REQUIRED", "dateOfBirth is required");
  }
  const match = DOB_PATTERN.exec(value);
  const yearToken = match?.[1];
  const monthToken = match?.[2];
  const dayToken = match?.[3];
  if (yearToken === undefined || monthToken === undefined || dayToken === undefined) {
    reject("DOB_REQUIRED", "dateOfBirth must be YYYY-MM-DD");
  }

  const year = Number(yearToken);
  const month = Number(monthToken);
  const day = Number(dayToken);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    reject("DOB_REQUIRED", "dateOfBirth is not a valid calendar date");
  }

  return { year, month, day };
}

function previousYearEnd(previousYear: string): DateParts {
  const { startYear } = parseAssessmentYear(previousYear);
  return { year: startYear + 1, month: 3, day: 31 };
}

function completedAgeOn(dob: DateParts, on: DateParts): number {
  let age = on.year - dob.year;
  if (on.month < dob.month || (on.month === dob.month && on.day < dob.day)) {
    age -= 1;
  }
  if (age < 0) {
    reject("DOB_REQUIRED", "dateOfBirth must not be after the previous year");
  }
  return age;
}

export function ageBandFromDob(dateOfBirth: string, previousYear: string): AgeBand {
  const dob = parseIsoDate(dateOfBirth);
  const pyEnd = previousYearEnd(previousYear);
  const age = completedAgeOn(dob, pyEnd);
  if (age >= 80) {
    return "SUPER_SENIOR_80";
  }
  if (age >= 60) {
    return "SENIOR_60_79";
  }
  return "BELOW_60";
}
