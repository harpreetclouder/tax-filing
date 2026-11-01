# Implementation Plan: Form 16 field extraction

## Task

`tasks/active/003-02-form16-extract-fields.md`

## Parent Spec

`specs/003-form16-extraction.md`

## ADR

`docs/adr/0002-evidence-topology.md`

## Goal

Extract labeled totals only (`SALARY_GROSS`, `TDS`, `ASSESSMENT_YEAR`, `EMPLOYER`) from synthetic Form 16 page texts into Evidence + `createExtractedFact` candidates. Missing → `UNKNOWN`. Never sum components. Never `ACCEPTED`.

## Current State

`003-01` classifier exists. Evidence and tax-domain packages ready. No field extractor yet.

## Files To Inspect

- `specs/003-form16-extraction.md` (field list)
- `packages/tax-domain` (`createExtractedFact`, money, kinds)
- `packages/evidence` (`createEvidence`)
- `packages/form16-extraction/src/classify.ts`

## Files Expected To Change

- `packages/form16-extraction/package.json` (deps: tax-domain, evidence)
- `packages/form16-extraction/src/extract-fields.ts`
- `packages/form16-extraction/src/amount-parse.ts` (minimal labeled INR → paise; hardened in `003-03`)
- `packages/form16-extraction/src/extract.ts` (`extractForm16` orchestrator)
- `packages/form16-extraction/src/logging.ts` (safe extract log fields)
- fixtures + tests
- `docs/WORK_PROGRESS.md`
- task → completed

## Implementation Steps

1. Add workspace deps on `@tax-platform/tax-domain` and `@tax-platform/evidence`.
2. `parseLabeledInrToPaise(raw)` for Indian-grouped whole rupees (and optional `.xx`); reject junk; no float storage.
3. Label rules (one total label each): Gross Salary / Total salary income; Tax deducted at source / TDS total; Assessment Year `YYYY-YY`; Employer name line. Do **not** sum Basic/HRA/etc.
4. Per found (or missing) field: `createEvidence` (method `rule`, pageNumber, extractedText on record) + `createExtractedFact` (`CANDIDATE` or `UNKNOWN`; conflict → `NEEDS_REVIEW` + UNKNOWN).
5. `extractForm16`: classify first; if not `FORM_16`, return classification with empty facts/evidence (do not extract).
6. Tests: full synthetic Form 16 exact paise; missing field UNKNOWN; no ACCEPTED; component lines not summed; non-Form-16 skipped; logs omit amounts/text.

## Data Changes

None DB.

## API Changes

None HTTP. Domain: `extractForm16`, `parseLabeledInrToPaise`.

## AI Changes

None (rules only).

## Tax Changes

None. No tax engine.

## Security

Lane A: no PAN/amounts/evidence text in logs. Synthetic fixtures only.

Lane B: deferred (`000`).

## Risks

Summing salary components; guessing missing totals.

## Test Plan

- Synthetic Form 16 → salary/TDS/AY/employer with evidence
- Missing salary label → UNKNOWN salary fact
- Basic + HRA lines without Gross Salary total → UNKNOWN (no sum)
- AIS classified → no Form 16 facts
- No fact.state ACCEPTED
- Safe log omits amounts and extractedText

## Verification Against Spec

- [ ] Salary/TDS as integer paise when labeled totals present
- [ ] Missing → UNKNOWN
- [ ] Every material claimed amount has Evidence
- [ ] No ACCEPTED from this layer
- [ ] No tax/ITR/filing
- [ ] Non-Form-16 not extracted as Form 16

## Rollback / Recovery

Revert extract modules; keep classifier.

## Definition of Done

- [ ] Plan followed
- [ ] Tests pass
- [ ] Spec ACs for this slice verified
- [ ] `docs/WORK_PROGRESS.md` updated
- [ ] Task moved to `tasks/completed/`
