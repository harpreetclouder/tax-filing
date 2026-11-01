import { describe, expect, it } from "vitest";
import { createRefundBankAccount } from "./account.js";
import { safeRefundLogFields } from "./logging.js";

describe("safeRefundLogFields", () => {
  it("omits IFSC and full account", () => {
    const record = createRefundBankAccount({
      caseId: "case-log",
      rows: [
        {
          ifscCode: "AAAA0000001",
          bankName: "Synthetic Bank",
          bankAccountNo: "1000000001",
          accountType: "SB",
          useForRefund: true,
        },
      ],
    });
    const blob = JSON.stringify(safeRefundLogFields(record));
    expect(blob).not.toContain("AAAA0000001");
    expect(blob).not.toContain("1000000001");
    expect(blob).toContain("0001");
    expect(blob).toContain("case-log");
  });
});
