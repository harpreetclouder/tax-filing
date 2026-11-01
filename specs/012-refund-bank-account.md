# Spec: Refund Bank Account (ITR Refund)

## Status

COMPLETED

ITR-1 `BankDetailType` only. Aggregate `RefundBankAccount`. Bank name is a user string. USER_ENTRY. ADR: none.

Tasks may be created. Production code only after a task file and its plan exist.

## Summary

Own **user-entered** bank details that `006` maps into ITR-1 `Refund.BankAccountDtls` / `BankDetailType`. Not bank-statement parsing (`011`). Full account number is domain data; never logged.

## Problem

ITR-1 schema requires `Refund.BankAccountDtls`. `BankDetailType` required: `IFSCCode`, `BankName`, `BankAccountNo`, `AccountType`, `UseForRefund` (`ITR-1_2026_Main_V1.1.json`). `007` left “who owns refund bank facts” open. Extracting account numbers from PDFs would be a different, riskier path.

## Goals

- Logical `RefundBankAccount` (one or more rows; at least one with `UseForRefund` true if JSON is to validate).
- Field constraints copied from schema, not invented:
  - `IFSCCode` pattern `[A-Z]{4}[0][A-Z0-9]{6}`
  - `BankAccountNo` as schema pattern/length
  - `AccountType` enum `SB` | `CA` | `CC` | `OD` | `NRO` | `OTH`
  - `UseForRefund` `"true"` | `"false"` (schema enum strings)
- Evidence: `USER_ENTRY` only in V1.
- Incomplete / invalid → `006`/`007` must not treat JSON as downloadable.
- Exactly one refund-target row recommended; if multiple `UseForRefund=true`, `NEEDS_REVIEW` (do not pick).

## Non-Goals

- Parsing bank statements (`011`)
- Penny-drop / IFSC directory live calls (unless a later spec cites an official API)
- Storing CVV / net-banking passwords
- Payment of tax due
- Aadhaar-linked bank confirmation

## Current Behavior

No bank-account type. `007` notes empty Refund bank details as an edge case.

## Proposed Behavior

User supplies rows. Validate against schema patterns. Store full `BankAccountNo` in domain (Lane B encryption later). Logs may use last-4 **only if** tests assert logs never contain the rest.

`006` maps ACCEPTED/complete rows to `AddtnlBankDetails[]`.

Do not copy account numbers from `011` facts.

## User Flow

1. User enters IFSC, bank name, account number, type, refund flag.
2. Format validation.
3. User confirms.
4. Compiler fills `Refund`.

## Architecture

```text
USER_ENTRY → RefundBankAccount + Evidence → 006 Refund.BankAccountDtls → 007
```

## Domain Model Impact

New aggregate or TaxFact kinds (`REFUND_BANK_*`). Does not change `001` salary kinds.

## API Impact

Future save-bank-details: never echo full account in errors. None now.

## Database Impact

Later; full account at rest is Lane B.

## AI Impact

No AI. LLM must not fill account numbers from documents.

## Tax Impact

No tax-rule changes.

## Security & Privacy

Lane A: never log full account number, IFSC+account combo, or bank PDF. Last-4 only in logs if at all. Synthetic accounts in tests. No Aadhaar.

Lane B: encryption, RBAC, DPDP, retention — deferred (`000`). Not N/A.

Waiver: none.

## Failure Modes

| Failure | Required behavior |
|---|---|
| IFSC/account pattern fail | Reject |
| Zero refund-flagged rows | Incomplete; block valid download |
| Two refund-flagged rows | NEEDS_REVIEW |
| Account sourced from statement extract | Forbidden in this spec |

## Edge Cases

- NRO vs SB for residents (do not invent eligibility; schema allows both)
- ITR-2 refund node difference (transcribe before supporting ITR-2)

## Observability

`caseId`, row count, `UseForRefund` count, validation error codes. No IFSC, no account.

## Acceptance Criteria

- [x] Schema-required bank fields owned here, not in `011`.
- [x] Invalid IFSC/account rejected.
- [x] Missing refund row blocks `007` download contract (once both exist).
- [x] Dual refund flags → NEEDS_REVIEW.
- [x] Logs omit full account and IFSC.
- [x] No LLM-filled account.

## Test Strategy

### Unit Tests

IFSC/account patterns, enums, dual-true flag, incomplete.

### Integration Tests

Maps into Refund node in compiler tests (later).

### Regression Tests

Schema `BankDetailType.required` still matches.

### Security Tests

Log redaction; synthetic account numbers.

### AI Evaluation

N/A.

## Rollout / Migration

After identity (`010`) or in parallel; `006` mapping.

## Open Questions

None critical. ITR-2 refund node later with `006` ITR-2.

## Dependencies

- Vendored ITR-1 schema
- `006`, `007`, `001-evidence` USER_ENTRY

## Related ADRs

`ADR: none`.

## Implementation Tasks

After READY only:

1. `012-01` Types + schema validations
2. `012-02` USER_ENTRY evidence
3. `012-03` Compiler/007 incomplete gates
4. `012-04` Log redaction (no full account)
