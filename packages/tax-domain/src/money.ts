import { reject } from "./errors.js";

export const PAISE_PER_INR = 100;

export type InrMoney = {
  currency: "INR";
  amountMinor: number;
};

export type InrRupeeSplit = {
  rupees: number;
  remainderPaise: number;
};

export function assertInrAmountMinor(amountMinor: number): void {
  if (typeof amountMinor !== "number" || !Number.isInteger(amountMinor) || !Number.isSafeInteger(amountMinor)) {
    reject("MONEY_NOT_INTEGER", "amountMinor must be a safe integer count of paise");
  }
  if (amountMinor < 0) {
    reject("MONEY_NEGATIVE", "negative salary or TDS is invalid in this slice");
  }
}

export function splitAmountMinorToRupees(amountMinor: number): InrRupeeSplit {
  assertInrAmountMinor(amountMinor);
  return {
    rupees: Math.trunc(amountMinor / PAISE_PER_INR),
    remainderPaise: amountMinor % PAISE_PER_INR,
  };
}

export function itrIntegerRupees(amountMinor: number): number {
  const { rupees, remainderPaise } = splitAmountMinorToRupees(amountMinor);
  if (remainderPaise !== 0) {
    reject("MONEY_PAISE_REMAINDER", "ITR integer rupees require a whole-rupee amount; leftover paise are not dropped");
  }
  return rupees;
}

export function amountMinorFromWholeRupees(rupees: number): number {
  if (typeof rupees !== "number" || !Number.isInteger(rupees) || !Number.isSafeInteger(rupees)) {
    reject("MONEY_NOT_INTEGER", "rupees must be a safe integer");
  }
  if (rupees < 0) {
    reject("MONEY_NEGATIVE", "negative salary or TDS is invalid in this slice");
  }
  const amountMinor = rupees * PAISE_PER_INR;
  if (!Number.isSafeInteger(amountMinor)) {
    reject("MONEY_NOT_INTEGER", "amountMinor must be a safe integer count of paise");
  }
  return amountMinor;
}
