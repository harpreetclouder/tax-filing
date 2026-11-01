import { describe, expect, it } from "vitest";
import { compileItr1 } from "./compile.js";
import { safeCompileLogFields } from "./logging.js";
import {
  compileInput,
  engineCalculation,
  salaryCase,
  SYNTHETIC_ACCOUNT,
  SYNTHETIC_IFSC,
  SYNTHETIC_PAN,
} from "./test-helpers.js";

describe("safeCompileLogFields", () => {
  it("omits PAN, JSON body, amounts, IFSC, account, and Aadhaar", () => {
    const taxCase = salaryCase(1_200_000);
    const calculation = engineCalculation(taxCase);
    const compiled = compileItr1(compileInput(taxCase, calculation));
    const dirty = {
      caseId: taxCase.caseId,
      form: "ITR-1" as const,
      validToSchema: true,
      ruleVersion: calculation.ruleVersion,
      policyPackVersion: calculation.policyPackVersion,
      pan: SYNTHETIC_PAN,
      amountMinor: calculation.totalIncome.amountMinor,
      ifscCode: SYNTHETIC_IFSC,
      bankAccountNo: SYNTHETIC_ACCOUNT,
      aadhaarCardNo: "234567890123",
      json: compiled,
    };
    const payload = JSON.stringify(safeCompileLogFields(dirty));

    expect(payload).toContain(taxCase.caseId);
    expect(payload).toContain("ITR-1");
    expect(payload).toContain(calculation.ruleVersion);
    expect(payload).toContain(calculation.policyPackVersion);
    expect(payload).toContain("true");
    expect(payload).not.toContain(SYNTHETIC_PAN);
    expect(payload).not.toContain(SYNTHETIC_IFSC);
    expect(payload).not.toContain(SYNTHETIC_ACCOUNT);
    expect(payload).not.toContain("234567890123");
    expect(payload).not.toContain("Aadhaar");
    expect(payload).not.toContain("amountMinor");
    expect(payload).not.toContain("120000000");
    expect(payload).not.toContain("1200000");
    expect(payload).not.toContain("ITR1");
    expect(payload).not.toContain("CreationInfo");
    expect(payload).not.toContain("AAAAA");
  });
});
