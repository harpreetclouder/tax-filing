/**
 * Parse a labeled INR amount string (Indian grouping) to integer paise.
 * Does not accept IEEE float inputs as domain values. Returns null if unparseable.
 */
import { PAISE_PER_INR } from "@tax-platform/tax-domain";
import { reject } from "./errors.js";

const LABELED_INR =
  /^(?:₹)?(\d{1,3}(?:,\d{2})*(?:,\d{3})*|\d+)(?:\.(\d{1,2}))?$/;

export function parseLabeledInrToPaise(raw: string): number | null {
  if (typeof raw !== "string") {
    return null;
  }
  const cleaned = raw.trim().replace(/\s+/g, "");
  if (cleaned.length === 0) {
    return null;
  }
  // Reject scientific notation and extra signs before normal parse.
  if (/[eE]/.test(cleaned) || cleaned.includes("+") || cleaned.startsWith("-")) {
    return null;
  }
  if ((cleaned.match(/\./g) ?? []).length > 1) {
    return null;
  }

  const match = LABELED_INR.exec(cleaned);
  if (!match) {
    return null;
  }
  const wholeDigits = match[1]!.replace(/,/g, "");
  if (!/^\d+$/.test(wholeDigits) || wholeDigits.length === 0) {
    return null;
  }
  // Integer parse only — never Number(floatString) for the whole value.
  const rupees = Number.parseInt(wholeDigits, 10);
  if (!Number.isSafeInteger(rupees) || rupees < 0) {
    return null;
  }

  let paisePart = 0;
  const frac = match[2];
  if (frac !== undefined) {
    if (!/^\d{1,2}$/.test(frac)) {
      return null;
    }
    paisePart = Number.parseInt(frac.padEnd(2, "0"), 10);
    if (!Number.isInteger(paisePart) || paisePart < 0 || paisePart > 99) {
      return null;
    }
  }

  const amountMinor = rupees * PAISE_PER_INR + paisePart;
  if (!Number.isSafeInteger(amountMinor) || !Number.isInteger(amountMinor)) {
    return null;
  }
  return amountMinor;
}

export function assertParseLabeledInrToPaise(raw: string): number {
  const value = parseLabeledInrToPaise(raw);
  if (value === null) {
    reject("AMOUNT_PARSE", "labeled INR amount could not be parsed to paise");
  }
  return value;
}
