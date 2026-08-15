import { describe, expect, it } from "vitest";
import { DomainError } from "./errors.js";
import {
  amountMinorFromWholeRupees,
  itrIntegerRupees,
  splitAmountMinorToRupees,
} from "./money.js";

describe("INR edge conversion", () => {
  it("splits 184250000 paise to 1842500 rupees with remainder 0", () => {
    expect(splitAmountMinorToRupees(184250000)).toEqual({
      rupees: 1842500,
      remainderPaise: 0,
    });
    expect(itrIntegerRupees(184250000)).toBe(1842500);
  });

  it("does not drop leftover paise", () => {
    expect(splitAmountMinorToRupees(184250050)).toEqual({
      rupees: 1842500,
      remainderPaise: 50,
    });
    expect(() => itrIntegerRupees(184250050)).toThrow(DomainError);
    try {
      itrIntegerRupees(184250050);
    } catch (error) {
      expect(error).toBeInstanceOf(DomainError);
      expect((error as DomainError).code).toBe("MONEY_PAISE_REMAINDER");
    }
  });

  it("treats 99 paise as zero rupees with remainder 99", () => {
    expect(splitAmountMinorToRupees(99)).toEqual({
      rupees: 0,
      remainderPaise: 99,
    });
  });

  it("converts whole rupees to paise with * 100", () => {
    expect(amountMinorFromWholeRupees(1842500)).toBe(184250000);
    expect(amountMinorFromWholeRupees(0)).toBe(0);
  });

  it("rejects floats", () => {
    expect(() => splitAmountMinorToRupees(100.5)).toThrow(DomainError);
    expect(() => amountMinorFromWholeRupees(1.5)).toThrow(DomainError);
  });

  it("does not put amountMinor in conversion errors", () => {
    try {
      itrIntegerRupees(150);
    } catch (error) {
      expect(error).toBeInstanceOf(DomainError);
      expect(String(error)).not.toMatch(/amountMinor/i);
      expect(String(error)).not.toMatch(/\b150\b/);
    }
  });
});
