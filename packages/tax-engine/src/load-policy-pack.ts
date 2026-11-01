import { readFileSync } from "node:fs";
import path from "node:path";
import { reject } from "./errors.js";
import { deepFreeze } from "./freeze.js";
import { repoRoot } from "./repo-root.js";

export type LoadedPolicyPack = {
  policyProfile: string;
  policyPackVersion: string;
  status: "Accepted";
  deniedGatewayPurposes: readonly string[];
};

type PackJson = {
  policyProfile: string;
  policyPackVersion: string;
  status: string;
  deniedGatewayPurposes: string[];
};

export function policyPackDirectory(policyProfile: string, policyPackVersion: string): string {
  return path.join(repoRoot(), "compliance", policyProfile, policyPackVersion);
}

export function loadPolicyPack(policyProfile: string, policyPackVersion: string): LoadedPolicyPack {
  if (typeof policyProfile !== "string" || policyProfile.trim().length === 0) {
    reject("POLICY_PIN_REQUIRED", "policyProfile is required");
  }
  if (typeof policyPackVersion !== "string" || policyPackVersion.trim().length === 0) {
    reject("POLICY_PIN_REQUIRED", "policyPackVersion is required");
  }

  const filePath = path.join(policyPackDirectory(policyProfile, policyPackVersion), "pack.json");
  let raw: string;
  try {
    raw = readFileSync(filePath, "utf8");
  } catch {
    reject(
      "POLICY_PACK_UNKNOWN",
      `unknown policy pack ${policyProfile}/${policyPackVersion}`,
    );
  }

  const json = JSON.parse(raw) as PackJson;
  if (json.policyProfile !== policyProfile || json.policyPackVersion !== policyPackVersion) {
    reject("POLICY_PACK_INVALID", "policy pack identity does not match pins");
  }
  if (json.status !== "Accepted") {
    reject("POLICY_PACK_INVALID", "policy pack is not Accepted");
  }
  if (!json.deniedGatewayPurposes.includes("TAX_CALC")) {
    reject("POLICY_PACK_INVALID", "policy pack must deny TAX_CALC");
  }

  return deepFreeze({
    policyProfile: json.policyProfile,
    policyPackVersion: json.policyPackVersion,
    status: "Accepted",
    deniedGatewayPurposes: json.deniedGatewayPurposes,
  });
}
