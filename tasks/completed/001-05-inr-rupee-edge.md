# Task: INR paise ↔ integer-rupee edge conversion

## ID

`001-05`

## Spec

`specs/001-tax-domain.md`

## ADR

`docs/adr/0001-inr-integer-paise.md`

## Plan

`plans/001-05-inr-rupee-edge.md`

## Status

DONE

## Goal

Add explicit integer conversion between stored paise and ITR/display rupees. TaxFact storage stays `amountMinor` (paise). No floats. Leftover paise are not dropped.

## Current State

`packages/tax-domain` stores INR as integer paise. Official ITR JSON uses integer rupees. ADR-0001 already requires conversion only at the edge.

## Out of Scope

- Changing canonical storage to rupees
- Inventing rounding for leftover paise (`006`)
- ITR JSON compiler, tax calculation
- IEEE floats

## Implementation Outline

1. Failing tests for split, exact ITR rupees, whole-rupee → paise.
2. Implement conversion helpers on `money.ts`.
3. Export from package index. Do not put amounts in errors.

## Acceptance Criteria

- [x] `184250000` paise splits to `1842500` rupees, remainder `0`.
- [x] `184250050` paise splits to remainder `50`; ITR integer-rupee helper rejects.
- [x] Whole rupees convert to paise with `* 100`.
- [x] No float conversion. TaxFact remains paise.

## Tests

- [x] Exact equality on integer paise/rupees
- [x] Remainder rejection
- [x] Invalid non-integer / negative inputs

## Security

Lane A: error messages must not include `amountMinor`. Lane B: deferred (`specs/000-security-privacy.md`).

## Risks

Silent rounding would make ITR JSON disagree with Form 16 paise.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec acceptance criteria covered by this task are verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
