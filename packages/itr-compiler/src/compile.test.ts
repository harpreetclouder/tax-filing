import { describe, expect, it } from "vitest";
import { compileItr1 } from "./compile.js";
import {
  acceptedEmployer,
  acceptedTds,
  compileInput,
  engineCalculation,
  expectCode,
  salaryCase,
  SYNTHETIC_TAN,
  withFacts,
} from "./test-helpers.js";

describe("compileItr1", () => {
  it("emits the ITR-1 envelope for UC-1", () => {
    const taxCase = salaryCase(1_200_000);
    const calculation = engineCalculation(taxCase);
    const payload = compileItr1(compileInput(taxCase, calculation));
    const itr1 = payload.ITR.ITR1;

    expect(Object.keys(payload)).toEqual(["ITR"]);
    expect(Object.keys(payload.ITR)).toEqual(["ITR1"]);
    for (const node of [
      "CreationInfo",
      "Form_ITR1",
      "PersonalInfo",
      "FilingStatus",
      "ITR1_IncomeDeductions",
      "ITR1_TaxComputation",
      "TaxPaid",
      "Refund",
      "Verification",
    ]) {
      expect(itr1).toHaveProperty(node);
    }
    expect(itr1.Form_ITR1.FormName).toBe("ITR-1");
    expect(itr1.Form_ITR1.Description).toBe("ITR-1 SAHAJ");
    expect(itr1.Form_ITR1.AssessmentYear).toBe("2026");
    expect(itr1.CreationInfo.Digest).toBe("-");
    expect(itr1.CreationInfo.SWCreatedBy).toBe("SW00000000");
    expect(itr1.CreationInfo.JSONCreatedBy).toBe("SW00000000");
    expect(itr1.ITR1_IncomeDeductions.DeductionUs16).toBe(0);
    expect(itr1.ITR1_IncomeDeductions.IncomeOthSrc).toBe(0);
    expect(itr1.ITR1_IncomeDeductions.GrossSalary).toBe(1_200_000);
    expect(itr1.ITR1_IncomeDeductions.NetSalary).toBe(1_200_000);
    expect(itr1.ITR1_IncomeDeductions.IncomeFromSal).toBe(1_200_000);
    expect(itr1.ITR1_IncomeDeductions.GrossTotIncome).toBe(1_200_000);
    expect(itr1.ITR1_TaxComputation.TotalTaxPayable).toBe(60_000);
    expect(itr1.ITR1_TaxComputation.Rebate87A).toBe(60_000);
    expect(itr1.ITR1_TaxComputation.TaxPayableOnRebate).toBe(0);
    expect(itr1.ITR1_TaxComputation.EducationCess).toBe(0);
    expect(itr1.ITR1_TaxComputation.GrossTaxLiability).toBe(0);
    expect(itr1.PersonalInfo.Address.CountryCode).toBe("91");
    expect(JSON.stringify(payload)).not.toContain("AadhaarCardNo");
    expect(itr1).not.toHaveProperty("TDSonSalaries");
  });

  it("returns no json when identity, refund, or verification is missing", () => {
    const taxCase = salaryCase(400_000);
    const calculation = engineCalculation(taxCase);
    const ready = compileInput(taxCase, calculation);

    const missingIdentity = { ...ready };
    delete missingIdentity.identity;
    expectCode(() => compileItr1(missingIdentity), "INCOMPLETE_IDENTITY");

    const missingRefund = { ...ready };
    delete missingRefund.refundBank;
    expectCode(() => compileItr1(missingRefund), "INCOMPLETE_REFUND");

    const missingVerification = { ...ready };
    delete missingVerification.verification;
    expectCode(() => compileItr1(missingVerification), "INCOMPLETE_VERIFICATION");
  });

  it("sets OptOutNewTaxRegime from the calculation regime", () => {
    const newer = salaryCase(400_000, "NEW_115BAC", "case-new");
    expect(compileItr1(compileInput(newer, engineCalculation(newer))).ITR.ITR1.FilingStatus.OptOutNewTaxRegime).toBe(
      "N",
    );

    const older = salaryCase(400_000, "OLD", "case-old");
    expect(compileItr1(compileInput(older, engineCalculation(older))).ITR.ITR1.FilingStatus.OptOutNewTaxRegime).toBe(
      "Y",
    );
  });

  it("omits TDSonSalaries unless the employer TAN matches the schema pattern", () => {
    const base = salaryCase(1_200_000, "NEW_115BAC", "case-tds");
    const withBadTan = withFacts(base, [
      acceptedTds(base, "tds-1", 1_000),
      acceptedEmployer(base, "emp-1", "NOTATAN12A"),
    ]);
    expect(compileItr1(compileInput(withBadTan, engineCalculation(withBadTan))).ITR.ITR1).not.toHaveProperty(
      "TDSonSalaries",
    );

    const withTan = withFacts(base, [
      acceptedTds(base, "tds-1", 1_000),
      acceptedEmployer(base, "emp-1", SYNTHETIC_TAN),
    ]);
    const included = compileItr1(compileInput(withTan, engineCalculation(withTan)));
    expect(included.ITR.ITR1.TDSonSalaries?.TDSonSalary[0]?.EmployerOrDeductorOrCollectDetl.TAN).toBe(SYNTHETIC_TAN);
    expect(included.ITR.ITR1.TaxPaid.TaxesPaid.TDS).toBe(1_000);
    expect(included.ITR.ITR1.Refund.RefundDue).toBe(1_000);
  });

  it("does not attribute all TDS to one TAN when two employers exist", () => {
    const base = salaryCase(1_200_000, "NEW_115BAC", "case-two-emp");
    const two = withFacts(base, [
      acceptedTds(base, "tds-1", 1_000),
      acceptedEmployer(base, "emp-1", SYNTHETIC_TAN),
      acceptedEmployer(base, "emp-2"),
    ]);
    const payload = compileItr1(compileInput(two, engineCalculation(two)));
    expect(payload.ITR.ITR1).not.toHaveProperty("TDSonSalaries");
    expect(payload.ITR.ITR1.TaxPaid.TaxesPaid.TDS).toBe(1_000);
  });
});
