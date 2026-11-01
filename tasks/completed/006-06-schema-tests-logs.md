# Task: Vendored-schema tests + log redaction

## ID

`006-06`

## Spec

`specs/006-itr-compiler.md`

## ADR

none

## Plan

`plans/006-06-schema-tests-logs.md`

## Status

DONE

## Goal

UC-1 golden: envelope, AY `2026`, schema-valid, pins from `005`. Logs omit JSON body and PAN. No LLM.

## Current State

Compile + validate exist.

## Out of Scope

ITR-2 (`006-05`), real taxpayer JSON.

## Implementation Outline

1. `safeCompileLogFields`: caseId, form, validToSchema, ruleVersion.
2. Golden UC-1 + no-LLM source scan.

## Acceptance Criteria

- [x] Logs omit JSON body and PAN.
- [x] Schema validation (regression).
- [x] No LLM.

## Tests

- [x] Log JSON has no PAN / body / amounts
- [x] Repeat compile identical
- [x] Package exports no submit helper

## Security

Synthetic PAN/IFSC/account only. Lane B: deferred (`000`).

## Risks

Checking in a real return.

## Definition of Done

- [x] Plan followed
- [x] Tests passed
- [x] All 006 READY-bar ACs verified
- [x] WORK_PROGRESS updated
- [x] Task completed
