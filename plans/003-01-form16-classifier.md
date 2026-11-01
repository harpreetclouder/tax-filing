# Implementation Plan: Form 16 classification rules

## Task

`tasks/active/003-01-form16-classifier.md`

## Parent Spec

`specs/003-form16-extraction.md`

## ADR

none

## Goal

Rules baseline classifies a document as `FORM_16` or `UNKNOWN` from synthetic page text. Insufficient signals → `UNKNOWN` or `UNCERTAIN` (no LLM in this task). Do not guess. AIS / 26AS fixtures must not become `FORM_16`.

## Current State

`002` Document contract exists. No Form 16 package. Full PDF OCR/parse is later; this slice classifies from provided page texts (fixtures).

## Files To Inspect

- `specs/003-form16-extraction.md` (Classifier V1)
- `packages/document-domain/` (`DocumentType`)
- `packages/evidence/`, `packages/review-policy/` (package layout)

## Files Expected To Change

- `packages/form16-extraction/` (create)
- synthetic fixtures under `packages/form16-extraction/src/fixtures/` (text only, no real PAN)
- `docs/WORK_PROGRESS.md`
- task → `tasks/completed/` when done

## Implementation Steps

1. Scaffold `@tax-platform/form16-extraction` like other packages.
2. `classifyForm16ByRules({ documentId, pageTexts })`:
   - Signals: Form 16 / certificate under s.203; Part A / Part B; salary/TDS labeled totals language.
   - Negative: AIS / Form 26AS language → not FORM_16.
   - Outcomes: `FORM_16` | `UNKNOWN` | `UNCERTAIN` (UNCERTAIN reserved for later LLM; this task does not call LLM).
3. `safeClassifyLogFields`: documentId, outcome, method, matchedSignalCodes — never page text.
4. Tests: positive Form 16 synthetic text → FORM_16; AIS and 26AS → not FORM_16; empty/noise → UNKNOWN; no text leaked in log helper.
5. Run package + workspace tests / typecheck.

## Data Changes

None (logical classification only).

## API Changes

None HTTP. Domain: `classifyForm16ByRules`.

## AI Changes

None in this task (LLM fallback deferred).

## Tax Changes

None. No salary extraction or tax calc.

## Security

Lane A: synthetic fixtures only; no PAN/Aadhaar; never log page text.

Lane B: deferred (`000`).

## Risks

Over-matching noise as FORM_16; sending whole PDF to LLM (out of scope — do not add).

## Test Plan

- Valid Form 16 fixture → `FORM_16`, method `rule`
- AIS fixture → not `FORM_16`
- FORM_26AS fixture → not `FORM_16`
- Empty / unrelated text → `UNKNOWN`
- Log helper omits page text

## Verification Against Spec

- [ ] Valid Form 16 classified as `FORM_16` by the rules baseline
- [ ] Non-Form-16 fixtures (`AIS`, `FORM_26AS`, unknown) are not extracted as Form 16
- [ ] No tax calculation / ITR / filing in this layer
- [ ] No PII in logs

## Rollback / Recovery

Delete `packages/form16-extraction` if abandoned.

## Definition of Done

- [ ] Plan followed
- [ ] Tests pass
- [ ] Spec ACs for this slice verified
- [ ] `docs/WORK_PROGRESS.md` updated
- [ ] Task moved to `tasks/completed/`
