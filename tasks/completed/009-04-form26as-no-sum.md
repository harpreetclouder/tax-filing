# Task: Form 26AS no-sum / no-ACCEPTED

## ID

`009-04`

## Spec

`specs/009-form26as-extraction.md`

## ADR

none

## Plan

`plans/009-04-form26as-no-sum.md`

## Status

DONE

## Goal

Do not sum Part A + Part B. Rows win over a grand total. Never ACCEPTED. No tax/ITR.

## Acceptance Criteria

- [x] No silent sum of unlabeled parts
- [x] No ACCEPTED
- [x] No tax/ITR/filing

## Tests

- [x] Two parts not summed; review-policy applied

## Security

Lane A. Lane B: deferred (`000`).

## Definition of Done

- [x] Plan followed
- [x] Tests passed
- [x] Task completed when 009 done
