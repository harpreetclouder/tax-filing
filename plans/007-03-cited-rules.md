# Implementation Plan: Cited official rules

## Task

`tasks/active/007-03-cited-rules.md`

## Parent Spec

`specs/007-validate-approve.md`

## ADR

none

## Goal

Incremental official-rule registry. Do not invent PDF rows.

## Current State

PDF URLs cited; 0 rows transcribed.

## Files To Inspect

- `schemas/itr/ay-2026-27/SOURCE.md`
- `docs/architecture/document-gate-llm-gateway-design.md` §9 checkers

## Files Expected To Change

- `packages/validate-approve/src/official-rules.ts`
- `packages/validate-approve/src/platform-gates.ts`

## Implementation Steps

1. `defineOfficialRule({ id, form, category, citationPdf, citation })` — missing citation rejected.
2. `CITED_ITR1_RULES` / `CITED_ITR2_RULES` empty this increment; runner skips untranscribed rows.
3. Platform gates (not PDF law): no OPEN MATERIAL conflict; calculation + pins; evidence on ACCEPTED material facts; fail closed on `acceptedFromExtractionOnly` / `gatewayEgressAttempted`; no live pack fetch.

## Data Changes

None.

## API Changes

None.

## AI Changes

None.

## Tax Changes

None. No invented validation rows.

## Security

Lane A: ruleId only. Lane B: deferred (`000`).

## Risks

Transcribing from memory.

## Test Plan

Uncited define throws; empty set; pin missing fails; conflict fails; live-crawl flag unused.

## Verification Against Spec

Implemented ids cite PDF; untranscribed skipped; checkers fail closed on pins.

## Rollback / Recovery

Empty registry is the rollback.

## Definition of Done

Citation gate + platform gates tested.
