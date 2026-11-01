# Spec: Official Filing Adapter (Post-JSON)

## Status

DRAFT

Do not create tasks, plans, or production code from this spec.

## Summary

Isolate Income Tax Department / ERI **submit and acknowledgement** behind a `FilingProvider` **after** `007` approval. V1 product exit remains **JSON download**. This spec exists so submit cannot be bolted onto the compiler. Production credentials and real taxpayer submit wait on `000-security-privacy` READY.

## Problem

MASTER_PLAN §24–25: filing APIs are an isolated adapter; never `generated return → automatic submit`. `007` explicitly forbids submit. Without this spec, a later change can grow an HTTP client inside `006`.

## Goals

- Define `FilingProvider` operations as **names only** until an official API contract is pinned: `validateReturn`, `submitReturn`, `getAcknowledgement` (MASTER_PLAN §24). Do not invent request JSON.
- Preconditions: `007` state `APPROVED` (or successor), payload hash matches approved bytes, no OPEN MATERIAL `004` conflict.
- Never auto-submit. Explicit second user action (“submit to Income Tax Department”) distinct from “approve JSON”.
- Browser automation / logged-in scrape is forbidden (PRODUCT_PLAN / MASTER_PLAN).
- Adapter owns ITD errors; domain does not store raw portal HTML.
- Acknowledgements (`ackId`) are filing records, not TaxFacts.

## Non-Goals

- Implementing submit in the current development phase
- JSON download (`007`)
- Prefill fetch until official prefill API is pinned (optional later slice)
- Payment gateway
- Inventing Digest, ERI credentials, or SOAP/REST shapes
- Aadhaar e-verify as a platform feature here

## Current Behavior

No adapter. No ITD client. V1 is download JSON for the [offline utility](https://www.incometax.gov.in/iec/foportal/help/offline-utility).

## Proposed Behavior

```text
007 APPROVED bytes
        ↓
user action: submit (this spec)
        ↓
FilingProvider.submitReturn(approvedBytes, caseId, credentialId)
        ↓
ack stored | structured failure
```

Illegal: compiler → submit. Illegal: unapproved bytes. Illegal: retry-with-mutation of PAN/amounts inside the adapter.

Idempotency: same approved hash must not create duplicate filings without an explicit “file again / revised return” path (open).

States (logical, not `001` OPEN/CLOSED): `NOT_SUBMITTED` | `SUBMIT_PENDING` | `SUBMITTED` | `ACKNOWLEDGED` | `REJECTED_BY_ITD`.

## User Flow

1. User already downloaded or skipped download.
2. When this spec is implemented **and** API access exists, user submits.
3. Platform shows ack or ITD validation errors (codes, not full PAN).

Until API access is documented: keep this DRAFT; product stays on `007`.

## Architecture

```text
Application
    → FilingProvider (this spec)
        → official API (untrusted)
```

No ITD types in tax-engine or extractors.

## Domain Model Impact

New `FilingAttempt` / ack record on the case. Does not make AI calculate tax. Does not ACCEPTED facts.

## API Impact

When implemented: our API calls the provider; pin official docs first. **No API shapes in this DRAFT.**

## Database Impact

Later: filing attempt ids, hashes, ack ids — not raw JSON dumps in logs.

## AI Impact

No AI. LLM cannot submit or “fix” JSON to satisfy ITD.

## Tax Impact

No tax-rule changes. ITD may reject; that is not a local slab change.

## Security & Privacy

Lane A: never log JSON body, PAN, tokens, cookies, passwords. `credentialId` opaque. No secrets in git.

Lane B: production ITD/ERI credentials, encryption, RBAC, processor contract with ITD/ERI, breach process, residency — **blocked until `000` READY**. Do not implement production submit before that. Not N/A.

Waiver: none.

## Failure Modes

| Failure | Required behavior |
|---|---|
| No official API pin | Do not implement; stay DRAFT |
| Not APPROVED | Refuse submit |
| Hash mismatch | Refuse |
| ITD down | PENDING/fail; no silent local “filed” |
| Token leak in logs | VERIFY fail |

## Edge Cases

- Revised return (`ReturnFileSec` 17) — own rules, do not invent
- User files the downloaded JSON on portal themselves (out of band; our state stays `NOT_SUBMITTED`)
- Partial ack

## Observability

`caseId`, filing attempt id, provider name, ITD error **code**, payload hash. No body.

## Acceptance Criteria

- [ ] No submit path in `006`/`007` production code (invariant tests when those exist).
- [ ] Submit requires `007` approval + matching hash.
- [ ] No browser automation.
- [ ] No invented ITD request schema in repo until SOURCE.md pin.
- [ ] Logs omit tokens and JSON.
- [ ] Production credentials absent until `000` READY.

## Test Strategy

### Unit Tests

Precondition gates; hash mismatch; no auto-submit.

### Integration Tests

Fake `FilingProvider` only. No real ITD.

### Regression Tests

Compiler still cannot submit.

### Security Tests

Fake tokens never appear in logs; no secrets in fixtures.

### AI Evaluation

N/A.

## Rollout / Migration

After JSON download path is proven. Feature-flag off by default. Synthetic provider in tests.

## Open Questions

Critical (block READY):

1. Official e-Filing / ERI API documentation URL + auth model (not guessed).
2. Whether V1 ever submits in-app vs JSON-only forever until a product decision.
3. Idempotency and revised-return interaction with `FilingStatus`.
4. `000` production-data gate vs sandbox ITD, if any exists.

Non-blocking: prefill, addClient.

## Dependencies

- `007` DRAFT (and eventually READY)
- `000` DRAFT — **Lane B blocks production submit**
- MASTER_PLAN §24–25

## Related ADRs

Required before READY once API is pinned: credentials storage, provider boundary. None Accepted yet. **ADR: none** is **false** if we implement submit — write the ADR while this spec is still DRAFT.

## Implementation Tasks

Do not create until READY **and** official API pin **and** submit ADR Accepted:

1. `013-01` FilingAttempt states + hash precondition
2. `013-02` FilingProvider interface + fake
3. `013-03` Official client (after pin)
4. `013-04` Log/token tests
5. `013-05` Invariant: 006/007 cannot submit
