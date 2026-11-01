# Task: ITR-1 eligibility rules + reason

## ID

`006-01`

## Spec

`specs/006-itr-compiler.md`

## ADR

none (Digest hyphen; paise via ADR-0001)

## Plan

`plans/006-01-eligibility.md`

## Status

DONE

## Goal

`determineITRForm` returns ITR-1 + reason, or ineligible. No LLM. No ITR-2 emit.

## Current State

No compiler package.

## Out of Scope

Field mapping, schema validate, ITR-2 (`006-05`).

## Implementation Outline

1. Scaffold `@tax-platform/itr-compiler`.
2. Coded eligibility from ITD salaried help page + first-slice facts.

## Acceptance Criteria

- [x] Form chosen by rules with a reason; not by LLM.

## Tests

- [x] Resident + TI ≤ ₹50 lakh + salary facts → ITR-1
- [x] TI over ₹50 lakh → ineligible
- [x] Non-resident / missing residency → ineligible
- [x] OPEN MATERIAL conflict → refuse

## Security

Lane A: reason strings have no PAN. Lane B: deferred (`000`).

## Risks

Guessing exclusions we cannot detect.

## Definition of Done

- [x] Plan followed
- [x] Tests passed
- [x] Spec ACs for this slice
- [x] WORK_PROGRESS updated when 006 done
- [x] Task moved to completed
