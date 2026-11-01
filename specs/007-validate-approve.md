# Spec: Validate, Approve, Download ITR JSON

## Status

READY

READY bar: JSON Schema + platform gates + taxpayer approval + download. Full CBDT validation-PDF transcription is incremental (`007-03`), not a READY blocker. Prep states are **not** `TaxCase.status` (no ADR). Approver: taxpayer. Refund bank: `012`.

Tasks may be created. Production code only after a task file and its plan exist.

## Summary

Take compiler JSON from `006`, run official-schema and cited validation-rule checks, require **explicit user approval**, then allow download of the ITR JSON. Never submit to the Income Tax portal from this spec.

## Problem

A generated return must not be treated as filed. MASTER_PLAN requires: generated return → validation → evidence/conflict checks → user approval → (later) submission.

## Goals

- Validate payload against vendored AY 2026-27 JSON Schema.
- Apply **only** validation rules copied from official PDFs (ITR-1 / ITR-2 AY 2026-27). Do not invent extra business rules.
- Block download while `004` MATERIAL conflicts are OPEN, `005` is missing, or schema fails.
- Require an explicit approval action (`approvedBy`, `approvedAt`, payload hash).
- After approval, export the JSON file for the taxpayer to import in the [offline utility](https://www.incometax.gov.in/iec/foportal/help/offline-utility).
- Forbid auto-submit.

## Non-Goals

- e-Filing API / ERI submit (`013`)
- Implementing the entire CBDT validation-rule PDF before rules are transcribed with citations
- Tax engine (`005`)
- Document parsing
- Payment gateway
- Aadhaar e-verify / DSC

## Current Behavior

No ITR payload, no approval state, no download. Pipeline stops at domain types + schema research.

## Proposed Behavior

Filing-prep states on the case (logical, not ITD ack):

`DRAFT_JSON` → `VALIDATED` → `APPROVED` → `DOWNLOADED`

Illegal: `DRAFT_JSON` → `DOWNLOADED`. Illegal: any state → `SUBMITTED` in this spec (no such state here).

Validation layers:

1. JSON Schema (vendored files)
2. Transcribed official validation rules (Category A/B from CBDT PDFs) — each rule needs an id + PDF citation
3. Platform gates: no OPEN MATERIAL conflict; TaxCalculation present with `assessmentYear`, `ruleVersion`, `policyProfile`, `policyPackVersion`; leftover paise already refused by `006`; verification checkers from document-gate design §9 (fail closed)

Approval: human confirms they reviewed computation and JSON. Store hash of approved bytes (SHA-256). Recompile invalidates approval.

Download: the approved bytes only.

## User Flow

1. Compiler succeeded.
2. System shows validation errors or a clean report (rule ids, not raw PAN).
3. User approves.
4. User downloads JSON and uploads it themselves on the portal / utility.
5. Platform does **not** call ITD submit APIs.

## Architecture

```text
006 ITR payload
        ↓
schema validate
        ↓
official rule checks (cited)
        ↓
004/005 platform gates
        ↓
user approval (hash)
        ↓
download JSON
```

No arrow to submission.

## Domain Model Impact

May add logical ITRPrep states (`DRAFT_JSON` …). Must not replace `TaxCase.status` `OPEN`/`CLOSED`.

## API Impact

Future: validate, approve, download endpoints. Not specified here. No API now.

## Database Impact

None now.

## AI Impact

No AI. LLM must not “approve” or auto-correct JSON to pass validation.

## Tax Impact

No new rates. Validation rules copied from:

- https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-05/CBDT_e-Filing_ITR%201_Validation%20Rules_AY%202026-27.pdf
- https://www.incometax.gov.in/iec/foportal/sites/default/files/2026-05/CBDT__e-Filing_ITR%202_Validation%20Rules_AY%202026-27_V1.0.pdf

Transcribe incrementally in `007-03` with citations. Schema validation is required from the first implementation task. Do not invent extra business rules.

## Security & Privacy

Lane A: do not log JSON, PAN, Aadhaar, bank accounts, amounts. Log `caseId`, validation rule id, pass/fail, payload hash.

Approved files in tests: synthetic PAN only.

Lane B: encryption of stored JSON, who-can-approve RBAC, DPDP download logs, retention — deferred `000`. Not N/A.

Waiver: none.

## Failure Modes

| Failure | Behavior |
|---|---|
| Schema fail | Stay DRAFT_JSON; no download |
| User never approves | No download |
| Recompile after approve | Approval revoked |
| Auto-submit | Forbidden |
| LLM patches JSON | Forbidden |

## Edge Cases

- Download twice (same hash) allowed
- Concurrent edit/recompile
- ITR-1 payload run through ITR-2 rules (must fail)
- Empty bank details in Refund (blocked by `012` incomplete)

## Observability

`caseId`, state, ruleId failures, hash. No payload.

## Acceptance Criteria

Unchecked until READY + implementation.

- [ ] Invalid schema cannot be approved.
- [ ] Approval required before download.
- [ ] Approval records payload hash.
- [ ] Recompile clears approval.
- [ ] No submit API in this spec.
- [ ] Validation rule ids that **are implemented** cite the CBDT PDF. Untranscribed PDF rows are skipped, not invented.
- [ ] Logs omit JSON and PAN.
- [ ] Download blocked if TaxCalculation lacks `policyProfile` / `policyPackVersion` pins.
- [ ] Verification checkers do not invent law from a live crawl (pinned pack only).

## Test Strategy

### Unit Tests

State machine; hash; schema fail; synthetic payload.

### Integration Tests

Validate a UC-1 synthetic JSON once `006` exists.

### Regression Tests

Official rule examples when transcribed.

### Security Tests

No JSON/PAN in logs.

### AI Evaluation

None.

## Rollout / Migration

Feature-flag download. Synthetic only until `000` READY.

## Open Questions

None critical.

Follow-on: full ITR-1 (and later ITR-2) PDF transcription.

## Dependencies

- `006`, `004`, `005`, `012`
- vendored schemas, CBDT validation PDFs
- `013` DRAFT (submit out of this spec)
- `000` Lane B

## Related ADRs

`ADR: none` (ITRPrep is a parallel state machine).

## Implementation Tasks

After READY only.

1. `007-01` Prep state machine
2. `007-02` Schema validation gate
3. `007-03` Cited official rules (incremental)
4. `007-04` Approval + hash
5. `007-05` Download approved bytes
6. `007-06` Tests and log redaction
