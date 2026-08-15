# Spec: <Feature Name>

## Status

DRAFT | READY | IN_PROGRESS | COMPLETED | DEPRECATED

## Summary

Short description of the feature.

## Problem

What problem are we solving, and why does it matter?

## Goals

What must this feature accomplish?

## Non-Goals

What is explicitly outside this feature?

## Current Behavior

How the system works today. Cite repository evidence.

## Proposed Behavior

Expected behavior after implementation.

## User Flow

User or system workflow.

## Architecture

Which components participate, and in what order.

## Domain Model Impact

Does this affect TaxCase, TaxFact, Evidence, Document, TaxCalculation, ITR, or filing state?

## API Impact

Endpoints, requests, responses, errors, authorization, idempotency.

If none: `No API changes.`

## Database Impact

Tables, columns, indexes, migrations, backwards compatibility.

If none: `No database changes.`

## AI Impact

Model, prompt, structured output, confidence, evidence, fallback, evaluation.

If none: `No AI changes.`

## Tax Impact

Assessment year, tax rule, official source, calculation impact.

If none: `No tax-rule changes.`

## Security & Privacy

Required. Use `docs/architecture/security-guardrails.md`.

Lane A (immediate): how this spec avoids PII in logs, git, prompts, and Aadhaar.

Lane B (deferred): list controls that will apply when `000-security-privacy` is implemented. For taxpayer data, do not write `N/A`.

Waiver: none unless this spec has no taxpayer data and no secrets (`No taxpayer PII.`).

## Failure Modes

What can fail, and what must happen then?

## Edge Cases

Important edge cases.

## Observability

What is logged, measured, traced, or alerted. Do not log taxpayer PII. Identify `caseId` only where possible.

## Acceptance Criteria

Testable checkboxes. Avoid vague criteria.

- [ ]

## Test Strategy

### Unit Tests

### Integration Tests

### Regression Tests

### Security Tests

### AI Evaluation

## Rollout / Migration

How this reaches production safely.

## Open Questions

Unresolved decisions. Critical items keep the spec in `DRAFT`.

## Dependencies

Internal and external dependencies.

## Related ADRs

`docs/adr/NNNN-slug.md` or `None`.

## Implementation Tasks

Ordered task IDs to create only after `Status: READY`.

1.
