import { describe, expect, it } from "vitest";
import * as validateApprove from "./index.js";
import { approveItrPrep } from "./approve.js";
import { downloadApprovedBytes } from "./download.js";
import { payloadBytes } from "./hash.js";
import { createItrPrep } from "./prep-state.js";
import {
  APPROVED_AT,
  compileUc1,
  DOWNLOADED_AT,
  engineCalculation,
  expectCode,
  salaryCase,
} from "./test-helpers.js";
import { validateItrPrep } from "./validate.js";

function approvedUc1() {
  const taxCase = salaryCase(1_200_000);
  const calculation = engineCalculation(taxCase);
  const payload = compileUc1(taxCase, calculation);
  const draft = createItrPrep({ caseId: taxCase.caseId, payload });
  const validated = validateItrPrep({
    prep: draft,
    payload,
    taxCase,
    calculation,
    conflicts: [],
  });
  const approved = approveItrPrep({
    prep: validated.prep,
    payload,
    approvedBy: "taxpayer",
    approvedAt: APPROVED_AT,
  });
  return { payload, approved };
}

describe("downloadApprovedBytes", () => {
  it("requires approval", () => {
    const taxCase = salaryCase(1_200_000);
    const payload = compileUc1(taxCase, engineCalculation(taxCase));
    const prep = createItrPrep({ caseId: taxCase.caseId, payload });
    expectCode(
      () => downloadApprovedBytes({ prep, payload, downloadEnabled: true }),
      "NOT_APPROVED",
    );
  });

  it("returns the approved bytes and allows a second download of the same hash", () => {
    const { payload, approved } = approvedUc1();
    const first = downloadApprovedBytes({
      prep: approved,
      payload,
      downloadEnabled: true,
      downloadedAt: DOWNLOADED_AT,
    });
    expect(first.prep.state).toBe("DOWNLOADED");
    expect(first.bytes.equals(payloadBytes(payload))).toBe(true);
    const second = downloadApprovedBytes({
      prep: first.prep,
      payload,
      downloadEnabled: true,
      downloadedAt: DOWNLOADED_AT,
    });
    expect(second.prep.state).toBe("DOWNLOADED");
    expect(second.bytes.equals(first.bytes)).toBe(true);
  });

  it("refuses download when the feature flag is off", () => {
    const { payload, approved } = approvedUc1();
    expectCode(
      () => downloadApprovedBytes({ prep: approved, payload, downloadEnabled: false }),
      "DOWNLOAD_DISABLED",
    );
  });

  it("does not export a submit API", () => {
    const keys = Object.keys(validateApprove);
    expect(keys.some((key) => /submit|portal|itd/i.test(key))).toBe(false);
  });
});
