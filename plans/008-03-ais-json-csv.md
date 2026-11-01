# Implementation Plan: AIS JSON/CSV parse

## Task

`tasks/active/008-03-ais-json-csv.md`

## Parent Spec

`specs/008-ais-extraction.md`

## ADR

none

## Goal

Code parse of synthetic JSON/CSV. Not an official AIS schema.

## Files To Inspect

- `specs/008-ais-extraction.md` cascade

## Files Expected To Change

- `packages/ais-extraction/src/parse-structured.ts`
- `packages/ais-extraction/src/extract.ts`

## Implementation Steps

1. `jsonText` / `csvText` optional on `extractAis`.
2. JSON.parse + typed labeled rows; CSV header `section,label,amount,employer,tan`.
3. Malformed → failure MALFORMED, empty facts.
4. No LLM module.

## Data / API / AI / Tax

None / extractAis extras / none / none.

## Security

Lane A. Lane B: deferred (`000`).

## Test Plan

JSON+CSV happy path; bad JSON; no `llm` export.

## Verification Against Spec

CSV/JSON in code; whole-file LLM forbidden.

## Rollback / Recovery

Remove structured parse.

## Definition of Done

Structured parse tests pass.
