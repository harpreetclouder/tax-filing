import { createEvidence, type Evidence } from "@tax-platform/evidence";
import { ACCOUNT_TYPES, type AccountType, type RefundBankAccount } from "@tax-platform/itr-compiler";
import { reject } from "./errors.js";

export const REFUND_STATES = ["INCOMPLETE", "NEEDS_REVIEW", "ACCEPTED"] as const;
export type RefundAccountState = (typeof REFUND_STATES)[number];

export const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;
export const ACCOUNT_RE =
  /^[a-zA-Z0-9]([/-]?(((\d*[1-9]\d*)*[a-zA-Z/-])|(\d*[1-9]\d*[a-zA-Z]*))+)*[0-9]*$/;
const ACCOUNT_TYPE_SET = new Set<string>(ACCOUNT_TYPES);

export type RefundBankRowInput = {
  ifscCode: string;
  bankName: string;
  bankAccountNo: string;
  accountType: AccountType;
  useForRefund: boolean;
};

export type RefundBankAccountRecord = {
  caseId: string;
  state: RefundAccountState;
  rows: readonly RefundBankRowInput[];
  evidence: Evidence[];
};

export type CreateRefundBankAccountInput = {
  caseId: string;
  rows: readonly RefundBankRowInput[];
  source?: "USER_ENTRY" | "STATEMENT_EXTRACT";
};

function assertRow(row: RefundBankRowInput): void {
  if (!IFSC_RE.test(row.ifscCode)) {
    reject("IFSC_INVALID", "IFSC format is invalid");
  }
  if (typeof row.bankName !== "string" || row.bankName.trim().length === 0 || row.bankName.length > 125) {
    reject("BANK_NAME", "bank name is required");
  }
  if (
    !ACCOUNT_RE.test(row.bankAccountNo) ||
    !/[1-9]/.test(row.bankAccountNo) ||
    !/[0-9]$/.test(row.bankAccountNo) ||
    row.bankAccountNo.length > 20
  ) {
    reject("ACCOUNT_INVALID", "account number format is invalid");
  }
  if (!ACCOUNT_TYPE_SET.has(row.accountType)) {
    reject("ACCOUNT_TYPE", "account type is invalid");
  }
}

export function createRefundBankAccount(input: CreateRefundBankAccountInput): RefundBankAccountRecord {
  if (typeof input.caseId !== "string" || input.caseId.length === 0) {
    reject("CASE_ID", "RefundBankAccount requires caseId");
  }
  if (input.source === "STATEMENT_EXTRACT") {
    reject("ACCOUNT_FROM_STATEMENT", "refund account cannot come from statement extract");
  }
  if (!Array.isArray(input.rows)) {
    reject("REFUND_ROWS", "rows are required");
  }
  for (const row of input.rows) {
    assertRow(row);
  }
  const flagged = input.rows.filter((row) => row.useForRefund === true);
  let state: RefundAccountState = "INCOMPLETE";
  if (input.rows.length > 0 && flagged.length === 1) {
    state = "ACCEPTED";
  } else if (flagged.length > 1) {
    state = "NEEDS_REVIEW";
  }

  return {
    caseId: input.caseId,
    state,
    rows: input.rows.map((row) => ({ ...row })),
    evidence: [
      createEvidence({
        caseId: input.caseId,
        documentId: `user-entry-bank:${input.caseId}`,
        method: "user",
        locator: { locatorKind: "USER_ENTRY" },
      }),
    ],
  };
}

export function toCompilerRefund(record: RefundBankAccountRecord): RefundBankAccount {
  if (record.state !== "ACCEPTED") {
    reject("INCOMPLETE_REFUND", "compile requires a single refund-flagged bank row");
  }
  return { rows: record.rows };
}

export function accountLast4(accountNo: string): string {
  return accountNo.slice(-4);
}
