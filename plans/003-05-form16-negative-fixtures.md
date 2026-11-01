# Implementation Plan: Form 16 negative fixtures

## Task

`tasks/active/003-05-form16-negative-fixtures.md`

## Parent Spec

`specs/003-form16-extraction.md`

## ADR

none

## Goal

Synthetic AIS, FORM_26AS, empty, malformed, and conflicting-title fixtures must not extract as Form 16. Pipeline records failure and does not crash.

## Current State

Classifier + extract already skip AIS/26AS. Need dedicated negative suite + explicit failure record for malformed/empty.

## Files Expected To Change

- `packages/form16-extraction/src/fixtures/synthetic-pages.ts`
- `packages/form16-extraction/src/extract.ts` (`failure` on result when not FORM_16 / empty / malformed)
- `packages/form16-extraction/src/negative-fixtures.test.ts`
- `docs/WORK_PROGRESS.md`
- task → completed

## Implementation Steps

1. Add fixtures: empty, malformed binary-ish text, Form16+AIS conflict titles.
2. `extractForm16`: empty/all-blank pages → `failure: EMPTY` or `MALFORMED`, no throw; non-FORM_16 → `failure: NOT_FORM_16`; never invent FORM_16 facts.
3. Tests covering AIS, 26AS, noise, empty, malformed, conflict — no crash, no salary facts.
4. Run package tests.

## Security

Lane A: synthetic only. Lane B: deferred (`000`).

## Test Plan

- AIS / 26AS / noise → not FORM_16, empty facts
- Empty / malformed → no crash, failure recorded
- Conflicting titles → not FORM_16 extract

## Definition of Done

Plan followed; tests pass; WORK_PROGRESS; task completed.
