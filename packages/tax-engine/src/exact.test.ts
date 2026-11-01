import { describe, expect, it } from "vitest";
import { calculateTax } from "./calculate.js";
import { ageBandFromDob } from "./age-band.js";
import {
  AY,
  acceptedSalary,
  acceptedTds,
  calculateInput,
  DOB_SENIOR,
  DOB_SUPER_SENIOR,
  openCase,
  paise,
  PY,
  withFacts,
} from "./test-helpers.js";

describe("age bands", () => {
  it("uses completed age on previous-year end", () => {
    expect(ageBandFromDob("1966-03-31", PY)).toBe("SENIOR_60_79");
    expect(ageBandFromDob("1966-04-01", PY)).toBe("BELOW_60");
    expect(ageBandFromDob("1946-03-31", PY)).toBe("SUPER_SENIOR_80");
    expect(ageBandFromDob("1946-04-01", PY)).toBe("SENIOR_60_79");
  });
});

describe("new regime slabs / 87A / cess", () => {
  it("₹4,00,000 → nil tax", () => {
    const base = openCase();
    const taxCase = withFacts(base, [acceptedSalary(base, "sal-1", 400_000)]);
    const result = calculateTax(calculateInput(taxCase));
    expect(result.taxOnTotalIncome.amountMinor).toBe(0);
    expect(result.cess.amountMinor).toBe(0);
    expect(result.taxPayable.amountMinor).toBe(0);
  });

  it("₹4,00,001 tax-on-TI is 5 paise then 87A clears it", () => {
    const base = openCase();
    const taxCase = withFacts(base, [acceptedSalary(base, "sal-1", 400_001)]);
    const result = calculateTax(calculateInput(taxCase));
    expect(result.taxOnTotalIncome.amountMinor).toBe(5);
    expect(result.rebate87A.amountMinor).toBe(5);
    expect(result.taxPayable.amountMinor).toBe(0);
  });

  it("₹8,00,000 tax-on-TI is ₹20,000", () => {
    const base = openCase();
    const taxCase = withFacts(base, [acceptedSalary(base, "sal-1", 800_000)]);
    const result = calculateTax(calculateInput(taxCase));
    expect(result.taxOnTotalIncome.amountMinor).toBe(paise(20_000));
    expect(result.rebate87A.amountMinor).toBe(paise(20_000));
    expect(result.taxPayable.amountMinor).toBe(0);
  });

  it("₹12,00,000 87A rebate ₹60,000 clears tax and cess", () => {
    const base = openCase();
    const taxCase = withFacts(base, [acceptedSalary(base, "sal-1", 1_200_000)]);
    const result = calculateTax(calculateInput(taxCase));
    expect(result.assessmentYear).toBe(AY);
    expect(result.taxOnTotalIncome.amountMinor).toBe(paise(60_000));
    expect(result.rebate87A.amountMinor).toBe(paise(60_000));
    expect(result.cess.amountMinor).toBe(0);
    expect(result.taxPayable.amountMinor).toBe(0);
    expect(result.refundOrPayable.direction).toBe("NIL");
  });

  it("₹12,00,001 is over the 87A cap (no invented marginal relief)", () => {
    const base = openCase();
    const taxCase = withFacts(base, [acceptedSalary(base, "sal-1", 1_200_001)]);
    const result = calculateTax(calculateInput(taxCase));
    expect(result.taxOnTotalIncome.amountMinor).toBe(paise(60_000) + 15);
    expect(result.rebate87A.amountMinor).toBe(0);
    expect(result.cess.amountMinor).toBe(240_000);
    expect(result.totalTax.amountMinor).toBe(paise(60_000) + 15 + 240_000);
  });

  it("₹24,00,000 tax ₹3,00,000 plus 4% cess ₹12,000", () => {
    const base = openCase();
    const taxCase = withFacts(base, [acceptedSalary(base, "sal-1", 2_400_000)]);
    const result = calculateTax(calculateInput(taxCase));
    expect(result.taxOnTotalIncome.amountMinor).toBe(paise(300_000));
    expect(result.rebate87A.amountMinor).toBe(0);
    expect(result.surcharge.amountMinor).toBe(0);
    expect(result.cess.amountMinor).toBe(paise(12_000));
    expect(result.taxPayable.amountMinor).toBe(paise(312_000));
  });
});

describe("old regime age bands", () => {
  it("<60: ₹2,50,000 nil; ₹5,00,000 87A clears ₹12,500", () => {
    const nilBase = openCase("OLD");
    const nilCase = withFacts(nilBase, [acceptedSalary(nilBase, "sal-1", 250_000)]);
    expect(calculateTax(calculateInput(nilCase)).taxOnTotalIncome.amountMinor).toBe(0);

    const capBase = openCase("OLD");
    const capCase = withFacts(capBase, [acceptedSalary(capBase, "sal-1", 500_000)]);
    const cap = calculateTax(calculateInput(capCase));
    expect(cap.taxOnTotalIncome.amountMinor).toBe(paise(12_500));
    expect(cap.rebate87A.amountMinor).toBe(paise(12_500));
    expect(cap.taxPayable.amountMinor).toBe(0);
  });

  it("<60: ₹5,00,001 has no 87A; ₹10,00,000 tax ₹1,12,500 + 4% cess", () => {
    const overBase = openCase("OLD");
    const over = calculateTax(
      calculateInput(withFacts(overBase, [acceptedSalary(overBase, "sal-1", 500_001)])),
    );
    expect(over.taxOnTotalIncome.amountMinor).toBe(paise(12_500) + 20);
    expect(over.rebate87A.amountMinor).toBe(0);

    const tenBase = openCase("OLD");
    const ten = calculateTax(
      calculateInput(withFacts(tenBase, [acceptedSalary(tenBase, "sal-1", 1_000_000)])),
    );
    expect(ten.taxOnTotalIncome.amountMinor).toBe(paise(112_500));
    expect(ten.cess.amountMinor).toBe(paise(4_500));
    expect(ten.taxPayable.amountMinor).toBe(paise(117_000));
  });

  it("senior 60–79: ₹3,00,000 nil; ₹5,00,000 tax-on-TI ₹10,000 then rebate", () => {
    const nilBase = openCase("OLD");
    const nil = calculateTax(
      calculateInput(withFacts(nilBase, [acceptedSalary(nilBase, "sal-1", 300_000)]), {
        dateOfBirth: DOB_SENIOR,
      }),
    );
    expect(nil.ageBand).toBe("SENIOR_60_79");
    expect(nil.taxOnTotalIncome.amountMinor).toBe(0);

    const capBase = openCase("OLD");
    const cap = calculateTax(
      calculateInput(withFacts(capBase, [acceptedSalary(capBase, "sal-1", 500_000)]), {
        dateOfBirth: DOB_SENIOR,
      }),
    );
    expect(cap.taxOnTotalIncome.amountMinor).toBe(paise(10_000));
    expect(cap.rebate87A.amountMinor).toBe(paise(10_000));
    expect(cap.taxPayable.amountMinor).toBe(0);
  });

  it("super-senior 80+: ₹5,00,000 nil; ₹10,00,000 tax ₹1,00,000 + 4% cess", () => {
    const nilBase = openCase("OLD");
    const nil = calculateTax(
      calculateInput(withFacts(nilBase, [acceptedSalary(nilBase, "sal-1", 500_000)]), {
        dateOfBirth: DOB_SUPER_SENIOR,
      }),
    );
    expect(nil.ageBand).toBe("SUPER_SENIOR_80");
    expect(nil.taxOnTotalIncome.amountMinor).toBe(0);

    const tenBase = openCase("OLD");
    const ten = calculateTax(
      calculateInput(withFacts(tenBase, [acceptedSalary(tenBase, "sal-1", 1_000_000)]), {
        dateOfBirth: DOB_SUPER_SENIOR,
      }),
    );
    expect(ten.taxOnTotalIncome.amountMinor).toBe(paise(100_000));
    expect(ten.cess.amountMinor).toBe(paise(4_000));
    expect(ten.taxPayable.amountMinor).toBe(paise(104_000));
  });
});

describe("TDS credit and zero income", () => {
  it("ACCEPTED TDS reduces payable; none yields credit 0", () => {
    const noneBase = openCase();
    const none = calculateTax(
      calculateInput(withFacts(noneBase, [acceptedSalary(noneBase, "sal-1", 2_400_000)])),
    );
    expect(none.tdsCredit.amountMinor).toBe(0);
    expect(none.taxPayable.amountMinor).toBe(paise(312_000));

    const withBase = openCase();
    const credited = calculateTax(
      calculateInput(
        withFacts(withBase, [
          acceptedSalary(withBase, "sal-1", 2_400_000),
          acceptedTds(withBase, "tds-1", 400_000),
        ]),
      ),
    );
    expect(credited.tdsCredit.amountMinor).toBe(paise(400_000));
    expect(credited.refundOrPayable).toEqual({
      direction: "REFUND",
      amount: { currency: "INR", amountMinor: paise(88_000) },
    });
  });

  it("ACCEPTED salary of 0 is zero income, not a missing fact", () => {
    const base = openCase();
    const result = calculateTax(calculateInput(withFacts(base, [acceptedSalary(base, "sal-1", 0)])));
    expect(result.totalIncome.amountMinor).toBe(0);
    expect(result.taxPayable.amountMinor).toBe(0);
  });
});
