import { describe, expect, it } from "vitest";
import { compileItr1 } from "@tax-platform/itr-compiler";
import { addFact, amountMinorFromWholeRupees, createTaxCase, createTaxFact } from "@tax-platform/tax-domain";
import { calculateTax } from "@tax-platform/tax-engine";
import { ADDRESS_REQUIRED_KEYS, acceptTaxpayerIdentity, createTaxpayerIdentity, toCompilerIdentity } from "./identity.js";
import { DomainError } from "./errors.js";

const SYNTHETIC_PAN = "AAAAA9999A";

function validInput(caseId = "case-id-1") {
  return {
    caseId,
    pan: SYNTHETIC_PAN,
    assesseeName: { surNameOrOrgName: "Synthetic" },
    dob: "1990-06-15",
    address: {
      ResidenceNo: "12",
      LocalityOrArea: "Area",
      CityOrTownOrDistrict: "Delhi",
      StateCode: "09",
      CountryCode: "91",
      CountryCodeMobile: 91,
      MobileNo: 9876543210,
      EmailAddress: "user@example.com",
    },
    secondaryAdd: "N" as const,
    employerCategory: "OTH" as const,
    accept: true,
  };
}

function expectCode(fn: () => unknown, code: string): void {
  try {
    fn();
    throw new Error(`expected ${code}`);
  } catch (error) {
    if (error instanceof Error && error.message === `expected ${code}`) {
      throw error;
    }
    expect(error).toMatchObject({ code });
  }
}

describe("createTaxpayerIdentity", () => {
  it("accepts a complete USER_ENTRY identity", () => {
    const record = createTaxpayerIdentity(validInput());
    expect(record.state).toBe("ACCEPTED");
    expect(record.evidence[0]?.method).toBe("user");
    expect(record.evidence[0]?.locator.locatorKind).toBe("USER_ENTRY");
    expect(ADDRESS_REQUIRED_KEYS).toEqual([
      "ResidenceNo",
      "LocalityOrArea",
      "CityOrTownOrDistrict",
      "StateCode",
      "CountryCode",
      "CountryCodeMobile",
      "MobileNo",
      "EmailAddress",
    ]);
    expect(record).not.toHaveProperty("AadhaarCardNo");
  });

  it("rejects invalid PAN and late DOB", () => {
    expectCode(() => createTaxpayerIdentity({ ...validInput(), pan: "ABC" }), "PAN_FORMAT");
    expectCode(() => createTaxpayerIdentity({ ...validInput(), dob: "2026-04-01" }), "DOB_INVALID");
  });

  it("stays INCOMPLETE when address is missing", () => {
    const { address: _address, accept: _accept, ...rest } = validInput();
    const record = createTaxpayerIdentity(rest);
    expect(record.state).toBe("INCOMPLETE");
    expectCode(() => toCompilerIdentity(record), "INCOMPLETE_IDENTITY");
  });

  it("cannot ACCEPTED identity from extraction", () => {
    expectCode(
      () => createTaxpayerIdentity({ ...validInput(), source: "EXTRACTION", accept: true }),
      "IDENTITY_NOT_USER_ENTRY",
    );
    const extracted = createTaxpayerIdentity({ ...validInput(), source: "EXTRACTION", accept: false });
    expect(extracted.state).toBe("INCOMPLETE");
    expectCode(() => acceptTaxpayerIdentity(extracted), "IDENTITY_NOT_USER_ENTRY");
  });

  it("rejects Aadhaar fields", () => {
    expect(() =>
      createTaxpayerIdentity({ ...validInput(), AadhaarCardNo: "1234" } as never),
    ).toThrow(DomainError);
  });
});

describe("compiler contract", () => {
  it("blocks compile when identity is incomplete", () => {
    const taxCase = createTaxCase({
      caseId: "case-id-1",
      assessmentYear: "2026-27",
      previousYear: "2025-26",
      taxRegime: "NEW_115BAC",
    });
    const withSalary = addFact(
      taxCase,
      createTaxFact({
        taxCase,
        factId: "sal-1",
        assessmentYear: "2026-27",
        kind: "SALARY_GROSS",
        category: "INCOME",
        incomeHead: "SALARIES",
        state: "ACCEPTED",
        value: { type: "MONEY", currency: "INR", amountMinor: amountMinorFromWholeRupees(1_200_000) },
        evidenceIds: ["ev-1"],
      }),
    );
    const calculation = calculateTax({
      taxCase: withSalary,
      assessmentYear: "2026-27",
      ruleVersion: "itd-help-salaried-v1",
      policyProfile: "IN-DPDP",
      policyPackVersion: "v1",
      dateOfBirth: "1990-06-15",
      conflicts: [],
    });
    const incomplete = createTaxpayerIdentity({ caseId: withSalary.caseId, pan: SYNTHETIC_PAN });
    expectCode(
      () =>
        compileItr1({
          taxCase: withSalary,
          conflicts: [],
          calculation,
          residentialStatus: "RESIDENT",
          identity: toCompilerIdentity(incomplete) as never,
          refundBank: {
            rows: [
              {
                ifscCode: "AAAA0000001",
                bankName: "Synthetic Bank",
                bankAccountNo: "1000000001",
                accountType: "SB",
                useForRefund: true,
              },
            ],
          },
          verification: { fatherName: "Father Name", place: "Delhi" },
          jsonCreationDate: "2026-04-15",
        }),
      "INCOMPLETE_IDENTITY",
    );
    const accepted = createTaxpayerIdentity(validInput(withSalary.caseId));
    const payload = compileItr1({
      taxCase: withSalary,
      conflicts: [],
      calculation,
      residentialStatus: "RESIDENT",
      identity: toCompilerIdentity(accepted),
      refundBank: {
        rows: [
          {
            ifscCode: "AAAA0000001",
            bankName: "Synthetic Bank",
            bankAccountNo: "1000000001",
            accountType: "SB",
            useForRefund: true,
          },
        ],
      },
      verification: { fatherName: "Father Name", place: "Delhi" },
      jsonCreationDate: "2026-04-15",
    });
    expect(payload.ITR.ITR1.PersonalInfo.PAN).toBe(SYNTHETIC_PAN);
  });
});
