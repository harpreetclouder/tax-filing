import {
  assertNoOpenMaterialConflicts,
  type Conflict,
} from "@tax-platform/reconciliation";
import {
  type InrMoney,
  type TaxCase,
  type TaxFact,
} from "@tax-platform/tax-domain";
import { ageBandFromDob } from "./age-band.js";
import { reject } from "./errors.js";
import { loadPolicyPack } from "./load-policy-pack.js";
import { loadRulePack, type LoadedRulePack, type Slab, type SurchargeBand } from "./load-rule-pack.js";
import {
  createTaxCalculation,
  type BreakdownLine,
  type CalculationRegime,
  type RefundOrPayable,
  type TaxCalculation,
} from "./tax-calculation.js";

export type CalculateTaxInput = {
  taxCase: TaxCase;
  assessmentYear: string;
  ruleVersion: string;
  policyProfile: string;
  policyPackVersion: string;
  dateOfBirth: string;
  conflicts: readonly Conflict[];
};

function inr(amountMinor: number): InrMoney {
  return { currency: "INR", amountMinor };
}

function addPaise(left: number, right: number): number {
  const sum = left + right;
  if (!Number.isSafeInteger(sum)) {
    reject("MONEY_NOT_INTEGER", "paise sum must stay a safe integer");
  }
  return sum;
}

function truncDiv(numerator: number, denominator: number): number {
  if (!Number.isSafeInteger(numerator) || !Number.isSafeInteger(denominator) || denominator <= 0) {
    reject("MONEY_NOT_INTEGER", "tax arithmetic must use safe integers");
  }
  return Math.trunc(numerator / denominator);
}

function line(heading: string, amountMinor: number): BreakdownLine {
  return { heading, amount: inr(amountMinor) };
}

function sumAccepted(facts: readonly TaxFact[], kind: "SALARY_GROSS" | "TDS"): number {
  let total = 0;
  let found = false;
  for (const fact of facts) {
    if (fact.kind !== kind || fact.state !== "ACCEPTED") {
      continue;
    }
    if (fact.value.type !== "MONEY") {
      reject("FACT_VALUE", `ACCEPTED ${kind} must be MONEY`);
    }
    total = addPaise(total, fact.value.amountMinor);
    found = true;
  }
  if (kind === "SALARY_GROSS" && !found) {
    reject("NO_ACCEPTED_SALARY", "calculation requires at least one ACCEPTED SALARY_GROSS");
  }
  return total;
}

function taxOnSlabs(totalIncomePaise: number, slabs: readonly Slab[]): number {
  for (const slab of slabs) {
    if (slab.upToPaise !== null && totalIncomePaise > slab.upToPaise) {
      continue;
    }
    const excess = totalIncomePaise - slab.excessAbovePaise;
    if (excess <= 0) {
      return slab.baseTaxPaise;
    }
    const product = excess * slab.rateBps;
    if (!Number.isSafeInteger(product)) {
      reject("MONEY_NOT_INTEGER", "slab product must stay a safe integer");
    }
    return addPaise(slab.baseTaxPaise, truncDiv(product, 10000));
  }
  reject("RULE_PACK_INVALID", "no slab matched total income");
}

function surchargeRateBps(totalIncomePaise: number, bands: readonly SurchargeBand[]): number {
  for (const band of bands) {
    if (band.upToPaise === null || totalIncomePaise <= band.upToPaise) {
      return band.rateBps;
    }
  }
  reject("RULE_PACK_INVALID", "no surcharge band matched total income");
}

function rebatePaise(
  totalIncomePaise: number,
  taxOnTotalIncome: number,
  pack: LoadedRulePack,
  regime: CalculationRegime,
): number {
  const rule = pack.rebate87A[regime];
  if (totalIncomePaise > rule.taxableIncomeCapPaise) {
    return 0;
  }
  return Math.min(taxOnTotalIncome, rule.maxRebatePaise);
}

function refundOrPayable(totalTax: number, tdsCredit: number): {
  taxPayable: number;
  refundOrPayable: RefundOrPayable;
} {
  const net = totalTax - tdsCredit;
  if (net > 0) {
    return { taxPayable: net, refundOrPayable: { direction: "PAYABLE", amount: inr(net) } };
  }
  if (net < 0) {
    return { taxPayable: 0, refundOrPayable: { direction: "REFUND", amount: inr(-net) } };
  }
  return { taxPayable: 0, refundOrPayable: { direction: "NIL", amount: inr(0) } };
}

export function calculateTax(input: CalculateTaxInput): TaxCalculation {
  if (input.taxCase === undefined) {
    reject("CASE_ID", "taxCase is required");
  }
  if (typeof input.assessmentYear !== "string" || input.assessmentYear.length === 0) {
    reject("AY_REQUIRED", "assessmentYear is required");
  }
  if (input.assessmentYear !== input.taxCase.assessmentYear) {
    reject("AY_MISMATCH", "assessmentYear must match the case");
  }
  if (!Array.isArray(input.conflicts)) {
    reject("CONFLICTS_REQUIRED", "conflicts array is required (empty if none)");
  }

  const regime = input.taxCase.taxRegime;
  if (regime === "UNKNOWN") {
    reject("TAX_REGIME", "taxRegime UNKNOWN cannot be calculated");
  }

  assertNoOpenMaterialConflicts(input.conflicts);

  const rulePack = loadRulePack(input.assessmentYear, input.ruleVersion);
  const policyPack = loadPolicyPack(input.policyProfile, input.policyPackVersion);
  const ageBand = ageBandFromDob(input.dateOfBirth, input.taxCase.previousYear);

  const totalIncome = sumAccepted(input.taxCase.facts, "SALARY_GROSS");
  const tdsCredit = sumAccepted(input.taxCase.facts, "TDS");
  const slabs = rulePack.slabs[regime][ageBand];
  const taxOnTotalIncome = taxOnSlabs(totalIncome, slabs);
  const rebate87A = rebatePaise(totalIncome, taxOnTotalIncome, rulePack, regime);
  const taxAfterRebate = taxOnTotalIncome - rebate87A;
  const surchargeBps = surchargeRateBps(totalIncome, rulePack.surcharge[regime]);
  const surcharge =
    surchargeBps === 0 ? 0 : truncDiv(taxAfterRebate * surchargeBps, 10000);
  const cess = truncDiv((taxAfterRebate + surcharge) * rulePack.cessRateBps, 10000);
  const totalTax = addPaise(addPaise(taxAfterRebate, surcharge), cess);
  const settled = refundOrPayable(totalTax, tdsCredit);

  return createTaxCalculation({
    caseId: input.taxCase.caseId,
    assessmentYear: input.taxCase.assessmentYear,
    previousYear: input.taxCase.previousYear,
    ruleVersion: rulePack.ruleVersion,
    policyProfile: policyPack.policyProfile,
    policyPackVersion: policyPack.policyPackVersion,
    taxRegime: regime,
    ageBand,
    totalIncome: inr(totalIncome),
    taxOnTotalIncome: inr(taxOnTotalIncome),
    rebate87A: inr(rebate87A),
    taxAfterRebate: inr(taxAfterRebate),
    surcharge: inr(surcharge),
    cess: inr(cess),
    totalTax: inr(totalTax),
    tdsCredit: inr(tdsCredit),
    taxPayable: inr(settled.taxPayable),
    refundOrPayable: settled.refundOrPayable,
    breakdown: [
      line("total-income", totalIncome),
      line("tax-on-TI", taxOnTotalIncome),
      line("rebate-87A", rebate87A),
      line("tax-after-rebate", taxAfterRebate),
      line("surcharge", surcharge),
      line("cess", cess),
      line("tds-credit", tdsCredit),
      line("tax-payable", settled.taxPayable),
    ],
  });
}
