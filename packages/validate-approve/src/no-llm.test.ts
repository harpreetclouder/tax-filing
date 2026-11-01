import { describe, expect, it } from "vitest";
import * as validateApprove from "./index.js";

describe("no LLM", () => {
  it("does not export an LLM approve or JSON patch helper", () => {
    expect(validateApprove.approveItrPrep).toEqual(expect.any(Function));
    expect(validateApprove).not.toHaveProperty("approveByModel");
    expect(validateApprove).not.toHaveProperty("patchJson");
    expect(validateApprove).not.toHaveProperty("submitReturn");
  });
});
