import { accountLast4, type RefundBankAccountRecord } from "./account.js";

export type SafeRefundLogFields = {
  caseId: string;
  state: string;
  rowCount: number;
  useForRefundCount: number;
  accountLast4?: string;
};

export function safeRefundLogFields(record: RefundBankAccountRecord): SafeRefundLogFields {
  const fields: SafeRefundLogFields = {
    caseId: record.caseId,
    state: record.state,
    rowCount: record.rows.length,
    useForRefundCount: record.rows.filter((row) => row.useForRefund).length,
  };
  const first = record.rows[0];
  if (first !== undefined) {
    fields.accountLast4 = accountLast4(first.bankAccountNo);
  }
  return fields;
}
