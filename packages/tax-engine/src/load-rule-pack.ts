import { readFileSync } from "node:fs";
import path from "node:path";
import { amountMinorFromWholeRupees } from "@tax-platform/tax-domain";
import { reject } from "./errors.js";
import { deepFreeze } from "./freeze.js";
import { repoRoot } from "./repo-root.js";
import type { AgeBand, CalculationRegime } from "./tax-calculation.js";

export type Slab = {
  upToPaise: number | null;
  rateBps: number;
  baseTaxPaise: number;
  excessAbovePaise: number;
  upToRupees: number | null;
  baseTaxRupees: number;
  excessAboveRupees: number;
};

export type SurchargeBand = {
  upToPaise: number | null;
  upToRupees: number | null;
  rateBps: number;
};

export type RebateRule = {
  maxRebatePaise: number;
  taxableIncomeCapPaise: number;
  maxRebateRupees: number;
  taxableIncomeCapRupees: number;
};

export type LoadedRulePack = {
  assessmentYear: string;
  ruleVersion: string;
  sourceUrl: string;
  sourceRetrieved: string;
  notInPack: readonly string[];
  totalIncomeFactKinds: readonly string[];
  cessRateBps: number;
  rebate87A: Record<CalculationRegime, RebateRule>;
  surcharge: Record<CalculationRegime, readonly SurchargeBand[]>;
  slabs: {
    NEW_115BAC: Record<AgeBand, readonly Slab[]>;
    OLD: Record<AgeBand, readonly Slab[]>;
  };
};

type SlabJson = {
  upToRupees: number | null;
  rateBps: number;
  baseTaxRupees: number;
  excessAboveRupees: number;
};

type SurchargeJson = {
  upToRupees: number | null;
  rateBps: number;
};

type RebateJson = {
  maxRebateRupees: number;
  taxableIncomeCapRupees: number;
};

type PackJson = {
  assessmentYear: string;
  ruleVersion: string;
  source: { url: string; retrieved: string; title: string };
  notInPack: string[];
  totalIncomeFactKinds: string[];
  cessRateBps: number;
  rebate87A: Record<CalculationRegime, RebateJson>;
  surcharge: Record<CalculationRegime, SurchargeJson[]>;
  slabs: {
    NEW_115BAC: { allAges: SlabJson[] };
    OLD: Record<AgeBand, SlabJson[]>;
  };
};

function rupeesToPaiseOrNull(value: number | null): number | null {
  if (value === null) {
    return null;
  }
  return amountMinorFromWholeRupees(value);
}

function loadSlabs(rows: SlabJson[]): Slab[] {
  if (!Array.isArray(rows) || rows.length === 0) {
    reject("RULE_PACK_INVALID", "slab table is empty");
  }
  return rows.map((row) => ({
    upToRupees: row.upToRupees,
    upToPaise: rupeesToPaiseOrNull(row.upToRupees),
    rateBps: row.rateBps,
    baseTaxRupees: row.baseTaxRupees,
    baseTaxPaise: amountMinorFromWholeRupees(row.baseTaxRupees),
    excessAboveRupees: row.excessAboveRupees,
    excessAbovePaise: amountMinorFromWholeRupees(row.excessAboveRupees),
  }));
}

function loadSurcharge(rows: SurchargeJson[]): SurchargeBand[] {
  if (!Array.isArray(rows) || rows.length === 0) {
    reject("RULE_PACK_INVALID", "surcharge table is empty");
  }
  return rows.map((row) => ({
    upToRupees: row.upToRupees,
    upToPaise: rupeesToPaiseOrNull(row.upToRupees),
    rateBps: row.rateBps,
  }));
}

function loadRebate(row: RebateJson): RebateRule {
  return {
    maxRebateRupees: row.maxRebateRupees,
    maxRebatePaise: amountMinorFromWholeRupees(row.maxRebateRupees),
    taxableIncomeCapRupees: row.taxableIncomeCapRupees,
    taxableIncomeCapPaise: amountMinorFromWholeRupees(row.taxableIncomeCapRupees),
  };
}

export function rulePackDirectory(assessmentYear: string, ruleVersion: string): string {
  return path.join(repoRoot(), "rules", `ay-${assessmentYear}`, ruleVersion);
}

export function loadRulePack(assessmentYear: string, ruleVersion: string): LoadedRulePack {
  if (typeof assessmentYear !== "string" || assessmentYear.length === 0) {
    reject("AY_REQUIRED", "assessmentYear is required to load a rule pack");
  }
  if (typeof ruleVersion !== "string" || ruleVersion.length === 0) {
    reject("RULE_VERSION_REQUIRED", "ruleVersion is required");
  }

  const filePath = path.join(rulePackDirectory(assessmentYear, ruleVersion), "pack.json");
  let raw: string;
  try {
    raw = readFileSync(filePath, "utf8");
  } catch {
    reject("RULE_VERSION_UNKNOWN", `unknown ruleVersion ${ruleVersion} for AY ${assessmentYear}`);
  }

  const json = JSON.parse(raw) as PackJson;
  if (json.assessmentYear !== assessmentYear || json.ruleVersion !== ruleVersion) {
    reject("RULE_PACK_INVALID", "pack identity does not match requested AY/ruleVersion");
  }
  if (!json.notInPack.includes("standardDeduction")) {
    reject("RULE_PACK_INVALID", "itd-help-salaried-v1 must not silently add standard deduction");
  }

  const newSlabs = loadSlabs(json.slabs.NEW_115BAC.allAges);
  const pack: LoadedRulePack = {
    assessmentYear: json.assessmentYear,
    ruleVersion: json.ruleVersion,
    sourceUrl: json.source.url,
    sourceRetrieved: json.source.retrieved,
    notInPack: json.notInPack,
    totalIncomeFactKinds: json.totalIncomeFactKinds,
    cessRateBps: json.cessRateBps,
    rebate87A: {
      NEW_115BAC: loadRebate(json.rebate87A.NEW_115BAC),
      OLD: loadRebate(json.rebate87A.OLD),
    },
    surcharge: {
      NEW_115BAC: loadSurcharge(json.surcharge.NEW_115BAC),
      OLD: loadSurcharge(json.surcharge.OLD),
    },
    slabs: {
      NEW_115BAC: {
        BELOW_60: newSlabs,
        SENIOR_60_79: newSlabs,
        SUPER_SENIOR_80: newSlabs,
      },
      OLD: {
        BELOW_60: loadSlabs(json.slabs.OLD.BELOW_60),
        SENIOR_60_79: loadSlabs(json.slabs.OLD.SENIOR_60_79),
        SUPER_SENIOR_80: loadSlabs(json.slabs.OLD.SUPER_SENIOR_80),
      },
    },
  };

  return deepFreeze(pack);
}
