# V1 loop vs tasks

This is a backlog map, not a spec and not permission to skip `001-04` or to write ITR JSON.

Target loop:

```text
Upload → classify → extract → evidence → canonical facts
  → reconcile → tax engine → ITR compiler → validate → user approval → JSON download
```

API filing is after JSON.

---

## What exists now

| Slice | Status |
|---|---|
| `001-01`–`001-05` | Done (`packages/tax-domain`, including 001-04) |
| `001e-01`–`001e-04` | Done (`packages/evidence`) |
| `001r-01`–`001r-04` | Done (`packages/review-policy`) |
| `002-01`–`002-04` | Done (`packages/document-domain`) |
| `003-01`–`003-06` | Done (`packages/form16-extraction`) |
| `004-01`–`004-05` | Done (`packages/reconciliation`) |
| `005-01`–`005-07` | Done (`packages/tax-engine`, pack `itd-help-salaried-v1`) |
| `006-01`–`006-04`, `006-06` | Done (`packages/itr-compiler`, ITR-1). `006-05` ITR-2 later |
| `014-01`–`014-03` | Done (`packages/scenario-evals`). Synthetic UC-1…UC-6 + cited slabs. `npm run eval` |
| `007-01`–`007-06` | Done (`packages/validate-approve`). Schema + approve + download. No submit. |
| `008-01`–`008-05` | Done (`packages/ais-extraction`). Labeled AIS salary/TDS. No LLM. |
| `009-01`–`009-05` | Done (`packages/form26as-extraction`). Labeled 26AS TDS rows. No sum. |
| `010-01`–`010-05` | Done (`packages/taxpayer-identity`) |
| `011-01`–`011-04` | Done (`packages/bank-interest-extraction`) |
| `012-01`–`012-04` | Done (`packages/refund-bank`) |
| AY 2026-27 ITR schemas | Research only (`schemas/itr/ay-2026-27/`) |
| Parser cascade (rules first, tiny LLM last) | Specified in `003`, not built |

---

## READY specs — tasks we can create now

Implement in this order. One plan per task before code.

### `001-tax-domain` (done for V1 types)

| ID | Task |
|---|---|
| `001-01`–`001-05` | Completed |

### `001-evidence` + ADR-0002 (done)

| ID | Task |
|---|---|
| `001e-01`–`001e-04` | Completed |

### `001-review-policy` + ADR-0003 (done)

| ID | Task |
|---|---|
| `001r-01`–`001r-04` | Completed |

### `002-document-ingestion` (done)

| ID | Task |
|---|---|
| `002-01`–`002-04` | Completed |

### `003-form16-extraction` (done)

| ID | Task |
|---|---|
| `003-01`–`003-06` | Completed (`packages/form16-extraction`) |

### `004-reconciliation` (done)

| ID | Task |
|---|---|
| `004-01`–`004-05` | Completed (`packages/reconciliation`) |

Bank interest: `011` READY (`INTEREST_CERTIFICATE` only). Refund account is `012`.

---

## READY loop specs — tasks **not created yet**

Create after `001`–`006` ITR-1 types exist, one plan per task.

| Spec | Status |
|---|---|
| `005-tax-calculation` | COMPLETED (`packages/tax-engine`) |
| `006-itr-compiler` | COMPLETED ITR-1 (`packages/itr-compiler`); `006-05` ITR-2 later |
| `007-validate-approve` | COMPLETED (`packages/validate-approve`) |
| `008-ais-extraction` | COMPLETED (`packages/ais-extraction`) |
| `009-form26as-extraction` | COMPLETED (`packages/form26as-extraction`) |
| `010-taxpayer-identity` | COMPLETED (`packages/taxpayer-identity`) |
| `011-bank-interest-extraction` | COMPLETED (`packages/bank-interest-extraction`) |
| `012-refund-bank-account` | COMPLETED (`packages/refund-bank`) |
| `013-official-filing` | DRAFT — no official API pin |
| `014-scenario-evals` | COMPLETED (`packages/scenario-evals`) |
| `000-security-privacy` | DRAFT — Lane B |

Do not skip `001-04`. Do not implement `013` or `000`.

Not specified: dividend, capital gains, salary slips, upload UX, 80C-family deductions.

---

## Do not

- Jump to ITR JSON from `001` facts
- Implement `013` submit or `000` Lane B
- Parse whole PDFs in one LLM call (`003` cascade)
- Invent standard deduction in `005` pack `itd-help-salaried-v1`
