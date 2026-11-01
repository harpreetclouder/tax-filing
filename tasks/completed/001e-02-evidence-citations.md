# Task: Evidence citations and ACCEPTED invariant

## ID

`001e-02`

## Spec

`specs/001-evidence.md`

## ADR

`docs/adr/0002-evidence-topology.md`

## Plan

`plans/001e-02-evidence-citations.md`

## Status

DONE

## Goal

`TaxFact.evidenceIds` cite Evidence. SALARY_GROSS/TDS cannot be ACCEPTED with empty citations.

## Current State

State machine requires evidenceIds strings; no Evidence records to cite.

## Out of Scope

Review-policy scores. Extraction.

## Implementation Outline

1. Cite only existing evidenceIds on the same case.
2. Wire ACCEPTED guard to real Evidence presence for material facts.

## Acceptance Criteria

- [x] One fact may cite many evidence records.
- [x] Material ACCEPTED requires non-empty valid evidenceIds.

## Tests

- [x] Broken citation rejected
- [x] Empty evidenceIds cannot ACCEPTED salary/TDS

## Security

Lane A: log ids only. Lane B: deferred (`000`).

## Risks

Accepting facts with dangling ids.

## Definition of Done

- [x] Plan exists and was followed
- [x] Tests passed
- [x] Spec ACs for this slice verified
- [x] `docs/WORK_PROGRESS.md` updated
- [x] Task moved to `tasks/completed/`
