import { describe, expect, it } from "vitest";
import { DomainError } from "./errors.js";
import { loadPolicyPack } from "./load-policy-pack.js";
import { loadRulePack } from "./load-rule-pack.js";

describe("loadRulePack", () => {
  it("loads itd-help-salaried-v1 with cited AY 2026-27 tables", () => {
    const pack = loadRulePack("2026-27", "itd-help-salaried-v1");
    expect(pack.ruleVersion).toBe("itd-help-salaried-v1");
    expect(pack.assessmentYear).toBe("2026-27");
    expect(pack.cessRateBps).toBe(400);
    expect(pack.notInPack).toContain("standardDeduction");
    expect(pack.rebate87A.NEW_115BAC.taxableIncomeCapRupees).toBe(1_200_000);
    expect(pack.rebate87A.NEW_115BAC.maxRebateRupees).toBe(60_000);
    expect(pack.rebate87A.OLD.taxableIncomeCapRupees).toBe(500_000);
    expect(pack.rebate87A.OLD.maxRebateRupees).toBe(12_500);
    expect(pack.slabs.NEW_115BAC.BELOW_60[0]?.upToRupees).toBe(400_000);
    expect(pack.slabs.OLD.BELOW_60[0]?.upToRupees).toBe(250_000);
    expect(pack.slabs.OLD.SENIOR_60_79[0]?.upToRupees).toBe(300_000);
    expect(pack.slabs.OLD.SUPER_SENIOR_80[0]?.upToRupees).toBe(500_000);
    expect(pack.slabs.NEW_115BAC.BELOW_60).toEqual(pack.slabs.NEW_115BAC.SUPER_SENIOR_80);
  });

  it("freezes the loaded pack", () => {
    const pack = loadRulePack("2026-27", "itd-help-salaried-v1");
    expect(Object.isFrozen(pack)).toBe(true);
    expect(() => {
      (pack as { ruleVersion: string }).ruleVersion = "mutated";
    }).toThrow();
  });

  it("rejects an unknown ruleVersion", () => {
    try {
      loadRulePack("2026-27", "not-a-pack");
      throw new Error("expected throw");
    } catch (error) {
      expect(error).toBeInstanceOf(DomainError);
      expect(error).toMatchObject({ code: "RULE_VERSION_UNKNOWN" });
    }
  });
});

describe("loadPolicyPack", () => {
  it("loads the IN-DPDP v1 pin pack and denies TAX_CALC", () => {
    const pack = loadPolicyPack("IN-DPDP", "v1");
    expect(pack.status).toBe("Accepted");
    expect(pack.deniedGatewayPurposes).toContain("TAX_CALC");
    expect(Object.isFrozen(pack)).toBe(true);
  });

  it("rejects missing pins and unknown packs", () => {
    try {
      loadPolicyPack("", "v1");
      throw new Error("expected throw");
    } catch (error) {
      expect(error).toMatchObject({ code: "POLICY_PIN_REQUIRED" });
    }
    try {
      loadPolicyPack("IN-DPDP", "v9-missing");
      throw new Error("expected throw");
    } catch (error) {
      expect(error).toMatchObject({ code: "POLICY_PACK_UNKNOWN" });
    }
  });
});
