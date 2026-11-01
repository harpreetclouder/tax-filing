# Implementation Plan: Form 16 log redaction and no-tax-engine

## Task

`tasks/active/003-06-form16-invariants.md`

## Parent Spec

`specs/003-form16-extraction.md`

## ADR

none

## Goal

Prove Lane A log redaction for classify/extract helpers, and that this package exports neither tax calculation nor ITR/filing entry points. Mark `003` COMPLETED when ACs verified.

## Current State

Safe log helpers exist; partial assertions in classify/extract tests. Spec ACs still unchecked.

## Files Expected To Change

- `packages/form16-extraction/src/invariants.test.ts` (new)
- `specs/003-form16-extraction.md` (ACs + Status COMPLETED)
- `AGENTS.md` / `specs/README.md` / backlog / WORK_PROGRESS / README
- task → completed

## Implementation Steps

1. Dedicated invariants tests: safeClassify + safeExtract omit amounts, page text, PAN/Aadhaar patterns, extractedText.
2. Assert package export keys exclude calculateTax / compileItr / fileReturn / submit / itr JSON helpers.
3. Assert extractForm16 never emits ACCEPTED.
4. Check off all `003` ACs; set Status COMPLETED.
5. Run package + workspace tests/typecheck.

## Security

Lane A required. Lane B deferred (`000`).

## Test Plan

- Log JSON deny-list
- Export deny-list
- No ACCEPTED states

## Verification Against Spec

All acceptance criteria in `003` checked via existing + this task’s tests.

## Definition of Done

Plan followed; tests pass; spec COMPLETED; WORK_PROGRESS; task completed.
