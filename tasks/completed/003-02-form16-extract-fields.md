# Task: Form 16 field extraction

## ID

`003-02`

## Spec

`specs/003-form16-extraction.md`

## ADR

`docs/adr/0002-evidence-topology.md`

## Plan

`plans/003-02-form16-extract-fields.md`

## Status

DONE

## Goal

Extract labeled totals only: SALARY_GROSS, TDS, AY, EMPLOYER with Evidence. Missing → UNKNOWN. Do not sum components.

## Current State

Depends on `002` and `001e`. Cascade: native text/tables first, tiny LLM crop only if UNCERTAIN.

## Out of Scope

Tax calc, ITR JSON, AIS extraction, whole-PDF prompts.

## Implementation Outline

1. Label rules for the four kinds.
2. Evidence per field.
3. Facts CANDIDATE/UNKNOWN/NEEDS_REVIEW only.

## Acceptance Criteria

- [x] Salary and TDS as paise when labeled totals exist.
- [x] UNKNOWN when missing.
- [x] No ACCEPTED from extraction.
- [x] No summing of salary components.

## Tests

- [x] Synthetic Form 16 pages
- [x] Missing field UNKNOWN

## Security

Lane A: no PAN/amounts in logs. Lane B: deferred (`000`).

## Risks

Hallucinated box numbers.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec ACs for this slice verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
