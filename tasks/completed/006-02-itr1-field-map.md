# Task: ITR-1 field map

## ID

`006-02`

## Spec

`specs/006-itr-compiler.md`

## ADR

none

## Plan

`plans/006-02-itr1-field-map.md`

## Status

DONE

## Goal

Map ACCEPTED facts + `TaxCalculation` + identity + refund into `{ ITR: { ITR1 } }`. No Aadhaar. Digest `"-"`.

## Current State

Eligibility exists.

## Out of Scope

ITR-2, portal submit, inventing Digest.

## Implementation Outline

1. Compile inputs: identity (010 shape), refund bank (012 shape), verification (fatherName, place).
2. Map required ITR-1 nodes from vendored schema.
3. TaxComputation 1:1 with `005` after `itrIntegerRupees`.

## Acceptance Criteria

- [x] Envelope `{ ITR: { ITR1 } }`
- [x] AssessmentYear field `2026`
- [x] No Aadhaar written
- [x] No portal submit

## Tests

- [x] UC-1 synthetic compile has required nodes
- [x] Missing identity / refund / verification → no JSON
- [x] JSON has no `AadhaarCardNo`

## Security

Lane A: no PAN in logs. Synthetic PAN `AAAAA9999A`. Lane B: deferred (`000`).

## Risks

Inventing schema fields; leftover paise silently dropped.

## Definition of Done

- [x] Plan followed
- [x] Tests passed
- [x] Spec ACs for this slice
- [x] WORK_PROGRESS when 006 done
- [x] Task completed
