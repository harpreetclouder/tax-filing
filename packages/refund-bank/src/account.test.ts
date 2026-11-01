import { describe, expect, it } from "vitest";
import { compileItr1, INDIA_COUNTRY_CODE } from "@tax-platform/itr-compiler";
import { addFact, amountMinorFromWholeRupees, createTaxCase, createTaxFact } from "@tax-platform/tax-domain";
import { calculateTax } from "@tax-platform/tax-engine";
import { createItrPrep, downloadApprovedBytes, validateItrPrep } from "@tax-platform/validate-approve";
import { createRefundBankAccount, toCompilerRefund } from "./account.js";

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

const validRow = {
  ifscCode: "AAAA0000001",
  bankName: "Synthetic Bank",
  bankAccountNo: "1000000001",
  accountType: "SB" as const,
  useForRefund: true,
};

describe("createRefundBankAccount", () => {
  it("accepts one refund-flagged row", () => {
    const record = createRefundBankAccount({ caseId: "case-b", rows: [validRow] });
    expect(record.state).toBe("ACCEPTED");
    expect(record.evidence[0]?.locator.locatorKind).toBe("USER_ENTRY");
  });

  it("rejects invalid IFSC and account", () => {
    expectCode(
      () => createRefundBankAccount({ caseId: "case-b", rows: [{ ...validRow, ifscCode: "BAD" }] }),
      "IFSC_INVALID",
    );
    expectCode(
      () => createRefundBankAccount({ caseId: "case-b", rows: [{ ...validRow, bankAccountNo: "0000" }] }),
      "ACCOUNT_INVALID",
    );
  });

  it("marks dual refund flags NEEDS_REVIEW and empty as INCOMPLETE", () => {
    const dual = createRefundBankAccount({
      caseId: "case-b",
      rows: [validRow, { ...validRow, bankAccountNo: "1000000002", useForRefund: true }],
    });
    expect(dual.state).toBe("NEEDS_REVIEW");
    expectCode(() => toCompilerRefund(dual), "INCOMPLETE_REFUND");
    const empty = createRefundBankAccount({ caseId: "case-b", rows: [] });
    expect(empty.state).toBe("INCOMPLETE");
  });

  it("rejects statement-extracted accounts", () => {
    expectCode(
      () => createRefundBankAccount({ caseId: "case-b", rows: [validRow], source: "STATEMENT_EXTRACT" }),
      "ACCOUNT_FROM_STATEMENT",
    );
  });
});

function salaryCase() {
  const taxCase = createTaxCase({
    caseId: "case-b",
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
  return { withSalary, calculation };
}

describe("compiler and 007 gates", () => {
  it("blocks compile and download when refund is incomplete", () => {
    const { withSalary, calculation } = salaryCase();
    const incomplete = createRefundBankAccount({ caseId: withSalary.caseId, rows: [] });
    expectCode(
      () =>
        compileItr1({
          taxCase: withSalary,
          conflicts: [],
          calculation,
          residentialStatus: "RESIDENT",
          identity: {
            caseId: withSalary.caseId,
            pan: "AAAAA9999A",
            assesseeName: { surNameOrOrgName: "Synthetic" },
            dob: "1990-06-15",
            address: {
              ResidenceNo: "12",
              LocalityOrArea: "Area",
              CityOrTownOrDistrict: "Delhi",
              StateCode: "09",
              CountryCode: INDIA_COUNTRY_CODE,
              CountryCodeMobile: 91,
              MobileNo: 9876543210,
              EmailAddress: "user@example.com",
            },
            secondaryAdd: "N",
            employerCategory: "OTH",
            state: "ACCEPTED",
          },
          refundBank: toCompilerRefund(incomplete),
          verification: { fatherName: "Father Name", place: "Delhi" },
          jsonCreationDate: "2026-04-15",
        }),
      "INCOMPLETE_REFUND",
    );

    const payload = compileItr1({
      taxCase: withSalary,
      conflicts: [],
      calculation,
      residentialStatus: "RESIDENT",
      identity: {
        caseId: withSalary.caseId,
        pan: "AAAAA9999A",
        assesseeName: { surNameOrOrgName: "Synthetic" },
        dob: "1990-06-15",
        address: {
          ResidenceNo: "12",
          LocalityOrArea: "Area",
          CityOrTownOrDistrict: "Delhi",
          StateCode: "09",
          CountryCode: INDIA_COUNTRY_CODE,
          CountryCodeMobile: 91,
          MobileNo: 9876543210,
          EmailAddress: "user@example.com",
        },
        secondaryAdd: "N",
        employerCategory: "OTH",
        state: "ACCEPTED",
      },
      refundBank: toCompilerRefund(createRefundBankAccount({ caseId: withSalary.caseId, rows: [validRow] })),
      verification: { fatherName: "Father Name", place: "Delhi" },
      jsonCreationDate: "2026-04-15",
    });
    const draft = createItrPrep({ caseId: withSalary.caseId, payload });
    const blocked = validateItrPrep({
      prep: draft,
      payload,
      taxCase: withSalary,
      calculation,
      conflicts: [],
      refundBankRows: 0,
    });
    expect(blocked.prep.state).toBe("DRAFT_JSON");
    expectCode(() => downloadApprovedBytes({ prep: blocked.prep, payload, downloadEnabled: true }), "NOT_APPROVED");
  });
});
