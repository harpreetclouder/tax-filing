import type { Conflict } from "@tax-platform/reconciliation";
import { itrIntegerRupees, type InrMoney, type TaxCase, type TaxFact } from "@tax-platform/tax-domain";
import type { TaxCalculation } from "@tax-platform/tax-engine";
import { deductUndChapVIA, usrDeductUndChapVIA } from "./chap-via.js";
import { determineITRForm, type ResidentialStatus } from "./eligibility.js";
import { reject } from "./errors.js";
import {
  assertIdentity,
  assertJsonCreationDate,
  assertRefund,
  assertVerification,
  type ItrVerification,
  type RefundBankAccount,
  type TaxpayerIdentity,
} from "./inputs.js";
import { employerTanMatchesSchema, validateItr1Schema } from "./validate.js";

const SW_VERSION_NO = "1.0";
const SW_CREATED_BY = "SW00000000";
const INTERMEDIARY_CITY = "Delhi";
const DIGEST_UNKNOWN = "-";
const FORM_YEAR = "2026";
const ITR_FILING_DUE_DATE = "2026-07-31";

export type CompileItr1Input = {
  taxCase: TaxCase;
  conflicts: readonly Conflict[];
  calculation?: TaxCalculation;
  residentialStatus?: ResidentialStatus;
  identity?: TaxpayerIdentity;
  refundBank?: RefundBankAccount;
  verification?: ItrVerification;
  jsonCreationDate?: string;
};

type SchemaName = {
  SurNameOrOrgName: string;
  FirstName?: string;
  MiddleName?: string;
};

type TdsOnSalaryRow = {
  EmployerOrDeductorOrCollectDetl: {
    TAN: string;
    EmployerOrDeductorOrCollecterName: string;
  };
  IncChrgSal: number;
  TotalTDSSal: number;
};

export type Itr1Envelope = {
  ITR: {
    ITR1: {
      CreationInfo: {
        SWVersionNo: string;
        SWCreatedBy: string;
        JSONCreatedBy: string;
        JSONCreationDate: string;
        IntermediaryCity: string;
        Digest: string;
      };
      Form_ITR1: {
        FormName: "ITR-1";
        Description: string;
        AssessmentYear: "2026";
        SchemaVer: "Ver1.0";
        FormVer: "Ver1.0";
      };
      PersonalInfo: {
        AssesseeName: SchemaName;
        PAN: string;
        Address: {
          ResidenceNo: string;
          LocalityOrArea: string;
          CityOrTownOrDistrict: string;
          StateCode: string;
          CountryCode: string;
          CountryCodeMobile: number;
          MobileNo: number;
          EmailAddress: string;
        };
        SecondaryAdd: "Y" | "N";
        DOB: string;
        EmployerCategory: TaxpayerIdentity["employerCategory"];
      };
      FilingStatus: {
        ReturnFileSec: 11;
        OptOutNewTaxRegime: "Y" | "N";
        AsseseeRepFlg: "N";
        ItrFilingDueDate: "2026-07-31";
      };
      ITR1_IncomeDeductions: {
        GrossSalary: number;
        NetSalary: number;
        DeductionUs16: 0;
        IncomeFromSal: number;
        IncomeOthSrc: 0;
        GrossTotIncome: number;
        GrossTotIncomeIncLTCG112A: number;
        UsrDeductUndChapVIA: ReturnType<typeof usrDeductUndChapVIA>;
        DeductUndChapVIA: ReturnType<typeof deductUndChapVIA>;
        TotalIncome: number;
      };
      ITR1_TaxComputation: {
        TotalTaxPayable: number;
        Rebate87A: number;
        TaxPayableOnRebate: number;
        EducationCess: number;
        GrossTaxLiability: number;
        Section89: 0;
        NetTaxLiability: number;
        TotalIntrstPay: 0;
        IntrstPay: {
          IntrstPayUs234A: 0;
          IntrstPayUs234B: 0;
          IntrstPayUs234C: 0;
          LateFilingFee234F: 0;
        };
        TotTaxPlusIntrstPay: number;
      };
      TaxPaid: {
        TaxesPaid: {
          AdvanceTax: 0;
          TDS: number;
          TCS: 0;
          SelfAssessmentTax: 0;
          TotalTaxesPaid: number;
        };
        BalTaxPayable: number;
      };
      Refund: {
        RefundDue: number;
        BankAccountDtls: {
          AddtnlBankDetails: Array<{
            IFSCCode: string;
            BankName: string;
            BankAccountNo: string;
            AccountType: RefundBankAccount["rows"][number]["accountType"];
            UseForRefund: "true" | "false";
          }>;
        };
      };
      Verification: {
        Declaration: {
          AssesseeVerName: string;
          FatherName: string;
          AssesseeVerPAN: string;
        };
        Capacity: "S";
        Place: string;
      };
      TDSonSalaries?: {
        TDSonSalary: TdsOnSalaryRow[];
        TotalTDSonSalaries: number;
      };
    };
  };
};

function addPaise(left: number, right: number): number {
  const sum = left + right;
  if (!Number.isSafeInteger(sum)) {
    reject("MONEY_NOT_INTEGER", "paise sum must stay a safe integer");
  }
  return sum;
}

function rupeesOf(money: InrMoney): number {
  return itrIntegerRupees(money.amountMinor);
}

function sumAcceptedPaise(facts: readonly TaxFact[], kind: "SALARY_GROSS" | "TDS"): number {
  let total = 0;
  for (const fact of facts) {
    if (fact.kind !== kind || fact.state !== "ACCEPTED") {
      continue;
    }
    if (fact.value.type !== "MONEY") {
      reject("FACT_VALUE", `ACCEPTED ${kind} must be MONEY`);
    }
    total = addPaise(total, fact.value.amountMinor);
  }
  return total;
}

function assesseeName(identity: TaxpayerIdentity): SchemaName {
  const name: SchemaName = {
    SurNameOrOrgName: identity.assesseeName.surNameOrOrgName,
  };
  if (identity.assesseeName.firstName !== undefined) {
    name.FirstName = identity.assesseeName.firstName;
  }
  if (identity.assesseeName.middleName !== undefined) {
    name.MiddleName = identity.assesseeName.middleName;
  }
  return name;
}

function tdsOnSalaries(
  facts: readonly TaxFact[],
  salaryRupees: number,
  tdsRupees: number,
): Itr1Envelope["ITR"]["ITR1"]["TDSonSalaries"] {
  const acceptedEmployers: TaxFact[] = [];
  let tdsFact = false;
  for (const fact of facts) {
    if (fact.state !== "ACCEPTED") {
      continue;
    }
    if (fact.kind === "TDS") {
      tdsFact = true;
    }
    if (fact.kind === "EMPLOYER") {
      acceptedEmployers.push(fact);
    }
  }
  // One employer only. Two employers need per-row pairing (UC-2); do not
  // attribute the whole salary/TDS to whichever TAN happens to match.
  if (!tdsFact || acceptedEmployers.length !== 1) {
    return undefined;
  }
  const employerFact = acceptedEmployers[0];
  if (employerFact === undefined || employerFact.value.type !== "EMPLOYER") {
    return undefined;
  }
  const tan = employerFact.value.tan;
  if (tan === undefined || !employerTanMatchesSchema(tan)) {
    return undefined;
  }
  const employer = { tan, legalName: employerFact.value.legalName };
  return {
    TDSonSalary: [
      {
        EmployerOrDeductorOrCollectDetl: {
          TAN: employer.tan,
          EmployerOrDeductorOrCollecterName: employer.legalName,
        },
        IncChrgSal: salaryRupees,
        TotalTDSSal: tdsRupees,
      },
    ],
    TotalTDSonSalaries: tdsRupees,
  };
}

function gateCalculationRupees(calculation: TaxCalculation): void {
  rupeesOf(calculation.totalIncome);
  rupeesOf(calculation.taxOnTotalIncome);
  rupeesOf(calculation.rebate87A);
  rupeesOf(calculation.taxAfterRebate);
  rupeesOf(calculation.surcharge);
  rupeesOf(calculation.cess);
  rupeesOf(calculation.totalTax);
  rupeesOf(calculation.tdsCredit);
  rupeesOf(calculation.taxPayable);
  rupeesOf(calculation.refundOrPayable.amount);
  for (const line of calculation.breakdown) {
    rupeesOf(line.amount);
  }
}

export function compileItr1(input: CompileItr1Input): Itr1Envelope {
  const decision = determineITRForm({
    taxCase: input.taxCase,
    conflicts: input.conflicts,
    ...(input.calculation !== undefined ? { calculation: input.calculation } : {}),
    ...(input.residentialStatus !== undefined ? { residentialStatus: input.residentialStatus } : {}),
  });
  if (decision.form !== "ITR-1") {
    reject("INELIGIBLE", decision.reason);
  }

  const calculation = input.calculation;
  if (calculation === undefined) {
    reject("NO_CALCULATION", "ITR form selection requires a TaxCalculation");
  }

  assertIdentity(input.identity, input.taxCase.caseId);
  assertRefund(input.refundBank);
  assertVerification(input.verification);
  assertJsonCreationDate(input.jsonCreationDate);

  gateCalculationRupees(calculation);
  const salaryRupees = itrIntegerRupees(sumAcceptedPaise(input.taxCase.facts, "SALARY_GROSS"));
  const tdsRupees = itrIntegerRupees(sumAcceptedPaise(input.taxCase.facts, "TDS"));
  const address = input.identity.address;
  const refundDue =
    calculation.refundOrPayable.direction === "REFUND" ? rupeesOf(calculation.refundOrPayable.amount) : 0;

  const itr1: Itr1Envelope["ITR"]["ITR1"] = {
    CreationInfo: {
      SWVersionNo: SW_VERSION_NO,
      SWCreatedBy: SW_CREATED_BY,
      JSONCreatedBy: SW_CREATED_BY,
      JSONCreationDate: input.jsonCreationDate,
      IntermediaryCity: INTERMEDIARY_CITY,
      Digest: DIGEST_UNKNOWN,
    },
    Form_ITR1: {
      FormName: "ITR-1",
      Description: "ITR-1 SAHAJ",
      AssessmentYear: FORM_YEAR,
      SchemaVer: "Ver1.0",
      FormVer: "Ver1.0",
    },
    PersonalInfo: {
      AssesseeName: assesseeName(input.identity),
      PAN: input.identity.pan,
      Address: {
        ResidenceNo: address.ResidenceNo,
        LocalityOrArea: address.LocalityOrArea,
        CityOrTownOrDistrict: address.CityOrTownOrDistrict,
        StateCode: address.StateCode,
        CountryCode: address.CountryCode,
        CountryCodeMobile: address.CountryCodeMobile,
        MobileNo: address.MobileNo,
        EmailAddress: address.EmailAddress,
      },
      SecondaryAdd: input.identity.secondaryAdd,
      DOB: input.identity.dob,
      EmployerCategory: input.identity.employerCategory,
    },
    FilingStatus: {
      ReturnFileSec: 11,
      OptOutNewTaxRegime: calculation.taxRegime === "OLD" ? "Y" : "N",
      AsseseeRepFlg: "N",
      ItrFilingDueDate: ITR_FILING_DUE_DATE,
    },
    ITR1_IncomeDeductions: {
      GrossSalary: salaryRupees,
      NetSalary: salaryRupees,
      DeductionUs16: 0,
      IncomeFromSal: salaryRupees,
      IncomeOthSrc: 0,
      GrossTotIncome: salaryRupees,
      GrossTotIncomeIncLTCG112A: salaryRupees,
      UsrDeductUndChapVIA: usrDeductUndChapVIA(),
      DeductUndChapVIA: deductUndChapVIA(),
      TotalIncome: rupeesOf(calculation.totalIncome),
    },
    ITR1_TaxComputation: {
      TotalTaxPayable: rupeesOf(calculation.taxOnTotalIncome),
      Rebate87A: rupeesOf(calculation.rebate87A),
      TaxPayableOnRebate: rupeesOf(calculation.taxAfterRebate),
      EducationCess: rupeesOf(calculation.cess),
      GrossTaxLiability: rupeesOf(calculation.totalTax),
      Section89: 0,
      NetTaxLiability: rupeesOf(calculation.totalTax),
      TotalIntrstPay: 0,
      IntrstPay: {
        IntrstPayUs234A: 0,
        IntrstPayUs234B: 0,
        IntrstPayUs234C: 0,
        LateFilingFee234F: 0,
      },
      TotTaxPlusIntrstPay: rupeesOf(calculation.totalTax),
    },
    TaxPaid: {
      TaxesPaid: {
        AdvanceTax: 0,
        TDS: rupeesOf(calculation.tdsCredit),
        TCS: 0,
        SelfAssessmentTax: 0,
        TotalTaxesPaid: rupeesOf(calculation.tdsCredit),
      },
      BalTaxPayable: rupeesOf(calculation.taxPayable),
    },
    Refund: {
      RefundDue: refundDue,
      BankAccountDtls: {
        AddtnlBankDetails: input.refundBank.rows.map((row) => ({
          IFSCCode: row.ifscCode,
          BankName: row.bankName,
          BankAccountNo: row.bankAccountNo,
          AccountType: row.accountType,
          UseForRefund: row.useForRefund ? "true" : "false",
        })),
      },
    },
    Verification: {
      Declaration: {
        AssesseeVerName: input.identity.assesseeName.surNameOrOrgName,
        FatherName: input.verification.fatherName,
        AssesseeVerPAN: input.identity.pan,
      },
      Capacity: "S",
      Place: input.verification.place,
    },
  };

  const schedule = tdsOnSalaries(input.taxCase.facts, salaryRupees, tdsRupees);
  if (schedule !== undefined) {
    itr1.TDSonSalaries = schedule;
  }

  const envelope: Itr1Envelope = { ITR: { ITR1: itr1 } };
  if (!validateItr1Schema(envelope)) {
    reject("SCHEMA_INVALID", "ITR-1 payload failed schema validation");
  }
  return envelope;
}
