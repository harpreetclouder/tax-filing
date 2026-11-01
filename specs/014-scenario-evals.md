# Spec: Scenario Evals and Benchmarks

## Status

COMPLETED

Synthetic golden scenarios only. No real taxpayer files. ADR: none.

## Summary

A versioned scenario catalog and eval runner that scores the V1 loop (extract → reconcile → calculate → compile) with exact-match money checks and a benchmark report. Fixtures are official-research use cases (UC-1…UC-6) plus cited slab boundaries — all synthetic.

## Problem

Package tests cover slices in isolation. PRODUCT_PLAN §38/§57 requires a golden set: extraction exact-match, tax exact-match, ITR schema 100% on that set. There is no shared catalog or score report today.

## Goals

- Catalog of named scenarios under `datasets/evaluation/` (synthetic IDs only).
- Runner that executes applicable stages and scores:
  - extraction: document type + salary/TDS `amountMinor` exact match (or UNKNOWN / NOT_FORM_16)
  - reconciliation: OPEN vs none
  - calculation: exact `amountMinor` on taxOnTotalIncome, rebate87A, cess, taxPayable — or expected refusal code
  - compile: schema-valid ITR-1, AssessmentYear `2026`, or expected refusal/ineligible
- Benchmark report: pass counts, exact-match rates, schema-valid rate, refusal accuracy, wall-clock p50/p95 (informational, not a gate).
- Repeatable: same catalog + same packs → same pass/fail.

## Non-Goals

- Real PAN / Form 16 / AIS / bank files
- LLM evals / hallucination suite (no production LLM)
- Performance SLAs we invent
- ITR-2 (`006-05`)
- Standard deduction / 80C (not in `itd-help-salaried-v1`)
- Changing tax rates or compiler mapping

## Current Behavior

Golden checks live inside `packages/tax-engine` and `packages/itr-compiler` only (UC-1). No catalog, no cross-stage score.

## Proposed Behavior

```text
datasets/evaluation/scenarios.ts
        ↓
runCatalog()
        ↓
per-scenario: extract? → detectConflicts? → calculateTax? → compileItr1?
        ↓
BenchmarkReport { rates, timings, failures[] }
```

Failures record `scenarioId`, stage, expected class, actual class. Reports must not include PAN, Aadhaar, account, IFSC, or page text.

## User Flow

1. Engineer runs `npm test --workspace=@tax-platform/scenario-evals` (or `npm run eval`).
2. All expected-pass scenarios must pass (gate).
3. Report printed + written under `evaluation/regression/` without PII.

## Architecture

```text
003 extract (synthetic pages)
  → 004 detectConflicts
  → 005 calculateTax
  → 006 compileItr1 + validateItr1Schema
```

Read-only vs production packages. No new tax rules.

## Domain Model Impact

None. Eval uses existing types.

## API Impact

No API changes.

## Database Impact

No database changes.

## AI Impact

No AI. Extraction eval uses the existing rules extractor only.

## Tax Impact

No tax-rule changes. Expected tax figures are copied from `005` cited tables / existing exact tests.

## Security & Privacy

Lane A: synthetic PAN `AAAAA9999A` only if a compile scenario needs identity; never in logs or report. No Aadhaar. No real documents. Amounts may appear in scenario expected fields (test data), not in `safeEvalLogFields`.

Lane B: deferred (`000`). Eval datasets are not production taxpayer data. Not N/A.

Waiver: none.

## Failure Modes

| Failure | Behavior |
|---|---|
| Scenario expectation mismatches engine | Test fail; do not change expected to match a bug |
| Real PII in a fixture | Reject the fixture |
| Missing pack pins | Calculate stage fails as in `005` |

## Edge Cases

- UC-3 interest: `005` TI excludes `BANK_INTEREST` — scenario records that (do not invent inclusion)
- UC-5 ITR-2: ineligible, no JSON
- UC-6 conflict: calculate refuses
- Two employers: compile may omit `TDSonSalaries` (no pairing); schema must still pass

## Observability

Log/report: scenarioId, stage, pass/fail, durationMs, refusalCode. No PAN/JSON/page text.

## Acceptance Criteria

- [x] Catalog includes UC-1, UC-2, UC-4, UC-5, UC-6 plus cited slab boundaries.
- [x] UC-3 documents TI-without-interest (no invented BANK_INTEREST in TI).
- [x] Critical amounts use exact equality.
- [x] ITR-1 compile scenarios are schema-valid or expected-refuse.
- [x] Report omits PAN, Aadhaar, account, page text.
- [x] No real taxpayer files.
- [x] `npm run eval` is the workspace entry.

## Test Strategy

### Unit Tests

Score helper; log redaction.

### Integration Tests

Full catalog run; every scenario meets its expected outcome.

### Regression Tests

Catalog is the regression set.

### Security Tests

Report JSON has no PAN/Aadhaar/account/page text.

### AI Evaluation

None.

## Rollout / Migration

Dev-only package. No production deploy.

## Open Questions

None critical.

## Dependencies

- `003`, `004`, `005`, `006` COMPLETED
- `010`/`012` compile-input shapes from `006`
- ADR-0004 pack `itd-help-salaried-v1`

## Related ADRs

`ADR: none`

## Implementation Tasks

1. `014-01` Scenario catalog
2. `014-02` Eval runner + scores
3. `014-03` Report, `npm run eval`, security tests
