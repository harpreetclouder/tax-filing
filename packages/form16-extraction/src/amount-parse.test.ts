import { describe, expect, it } from "vitest";
import { assertParseLabeledInrToPaise, DomainError, parseLabeledInrToPaise } from "./index.js";

describe("parseLabeledInrToPaise (003-03)", () => {
  it("parses Indian-grouped whole rupees to exact paise", () => {
    expect(parseLabeledInrToPaise("12,00,000")).toBe(120_000_000);
    expect(parseLabeledInrToPaise("1,20,000")).toBe(12_000_000);
    expect(parseLabeledInrToPaise("50,000")).toBe(5_000_000);
  });

  it("parses leftover paise from one or two decimal digits", () => {
    expect(parseLabeledInrToPaise("100.50")).toBe(10050);
    expect(parseLabeledInrToPaise("100.5")).toBe(10050);
    expect(parseLabeledInrToPaise("12,00,000.25")).toBe(120_000_025);
  });

  it("accepts optional rupee sign and plain digits", () => {
    expect(parseLabeledInrToPaise("₹1,000")).toBe(100_000);
    expect(parseLabeledInrToPaise("1000")).toBe(100_000);
  });

  it("always returns a safe integer (never a float)", () => {
    for (const sample of ["12,00,000", "100.50", "0", "1.01"]) {
      const v = parseLabeledInrToPaise(sample);
      expect(v).not.toBeNull();
      expect(Number.isInteger(v)).toBe(true);
      expect(Number.isSafeInteger(v)).toBe(true);
    }
  });

  it("rejects junk, scientific notation, negatives, multi-dot", () => {
    expect(parseLabeledInrToPaise("")).toBeNull();
    expect(parseLabeledInrToPaise("abc")).toBeNull();
    expect(parseLabeledInrToPaise("1e5")).toBeNull();
    expect(parseLabeledInrToPaise("1E3")).toBeNull();
    expect(parseLabeledInrToPaise("-100")).toBeNull();
    expect(parseLabeledInrToPaise("100.50.25")).toBeNull();
    expect(parseLabeledInrToPaise("12.345")).toBeNull();
    expect(parseLabeledInrToPaise("+100")).toBeNull();
  });

  it("assertParseLabeledInrToPaise throws DomainError on junk", () => {
    expect(() => assertParseLabeledInrToPaise("not-money")).toThrow(DomainError);
  });
});
