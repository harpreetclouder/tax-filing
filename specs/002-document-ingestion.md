# Spec: Document Contract and Ingestion

## Status

COMPLETED

Contract READY bar implemented in `packages/document-domain`. Upload UX, virus-scan, and OCR vendor remain out of scope.

## Summary

Define `Document` identity, pages/content access, and `DocumentType` so Evidence and Form 16 extraction have a stable input. Upload UX, virus-scan product, and OCR vendor are out of scope for that READY bar.

## Problem

`003` and `001-evidence` need `documentId`, hash, MIME type, and pages. There is no contract. A raw “Form 16 PDF” blob cannot be cited.

## Goals

- `Document`: `documentId`, `caseId`, content hash, MIME type, byte size, page count
- Content readable by page for fixtures and later OCR output
- `DocumentType` includes `FORM_16` and `UNKNOWN`
- `DocumentType` includes `FORM_16`, `AIS`, `FORM_26AS`, `INTEREST_CERTIFICATE`, `BANK_STATEMENT`, `UNKNOWN`
- `002` owns the type enum; extractors live in `003` / `008` / `009` / `011`. This spec does not extract.

## Non-Goals (for the contract READY bar)

- Web upload UX
- Virus-scan implementation (production requirement, named Lane B / later task)
- OCR engine choice (later ADR)
- Extracting AIS, 26AS, bank statements (`008`, `009`, `011`; DRAFT)
- Duplicate-document product policy beyond storing a hash

## Current Behavior

No application. No document store.

## Proposed Behavior

Logical `Document`:

- `documentId` (stable)
- `caseId`
- `contentHash` SHA-256 of original bytes (hex)
- `mimeType`
- `byteSize`
- `pageCount` (when known; omit if unknown, do not invent)
- `documentType` (enum; may start `UNKNOWN`; **mutable** after classification)
- content accessor: original bytes and/or per-page image/text once produced

`DocumentType`: `FORM_16` | `AIS` | `FORM_26AS` | `INTEREST_CERTIFICATE` | `BANK_STATEMENT` | `UNKNOWN`

This spec does not extract any of them. `BANK_STATEMENT` is reserved until a later extractor; `011` extracts `INTEREST_CERTIFICATE` only.

Storage is **in-memory/fixture-injectable** for tests. Object-store vs database bytes is a later ADR and is not required to implement the contract.

PDF bounding boxes used by evidence are **PDF user-space points** on the page named by `pageNumber`.

## User Flow

A document is associated with a TaxCase. Classification/extraction consume this contract. User upload UI is later.

## Architecture

```text
TaxCase
  └── Document (this spec)
        └── Evidence (001-evidence)
              └── TaxFact (001-tax-domain)
```

## Domain Model Impact

Introduces Document. Does not introduce tax calculation, ITR, or filing.

## API Impact

No API changes in this spec. Future upload APIs must not leak PII in error bodies.

## Database Impact

No database changes now. Logical model only.

## AI Impact

None in the contract itself. Classification models are `003`.

## Tax Impact

No tax-rule changes.

## Security & Privacy

Lane A: never log document bytes, hashes-as-PAN, or file names that contain PAN. Redacted fixtures only. No Aadhaar.

Lane B: encryption at rest, short-lived URLs, virus scan, processor DPA for OCR — deferred (`docs/architecture/security-guardrails.md`, `000`). Not N/A.

Waiver: none.

## Failure Modes

| Failure | Behavior |
|---|---|
| Missing `caseId` or hash | Reject |
| Unknown MIME | Store as unknown; do not pretend PDF |
| Malformed PDF fixture | Pipeline must not crash (`003`); document record may exist as failed |

## Edge Cases

- Zero-page or encrypted PDF
- Duplicate hash on same case (record; do not silently replace)
- `UNKNOWN` type

## Observability

`caseId`, `documentId`, `documentType`, MIME, page count. Not bytes.

## Acceptance Criteria

Contract tests for the first `002` tasks.

- [x] Document requires `documentId`, `caseId`, SHA-256 `contentHash`, MIME type.
- [x] `DocumentType` includes `FORM_16` and `UNKNOWN`.
- [x] `AIS`, `FORM_26AS`, `INTEREST_CERTIFICATE`, and `BANK_STATEMENT` exist as enum values.
- [x] `documentType` can change from `UNKNOWN` to `FORM_16`.
- [x] This spec does not extract salary or calculate tax.
- [x] No document contents in logs.

## Test Strategy

Unit tests for required fields and enum. Security tests for log redaction when logging exists.

## Rollout / Migration

Contract-first. Upload/OCR can be later tasks in this spec after READY, or a follow-on spec.

## Open Questions

None critical for the contract.

Later (not blocking `003`): upload UX, virus scan implementation, OCR vendor ADR, blob-store ADR.

## Dependencies

- `001-tax-domain` (READY) for `caseId`
- `000-security-privacy` (Ready, Lane B)
- `001-evidence` consumes `documentId`

## Related ADRs

`None` for this contract. Storage/OCR ADRs later.

## Implementation Tasks

1. `002-01` Document type, hash, MIME, page count
2. `002-02` DocumentType enum including reserved AIS/26AS
3. `002-03` Fixture injector for tests
4. `002-04` Log redaction tests
