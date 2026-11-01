# Spec: Reconciliation

## Status

COMPLETED

Product locks: keep two facts when amounts match (no merge ADR); TDS conflict key includes TAN when present; `resolvedBy` is the taxpayer. ADR: none.

Implemented in `packages/reconciliation`.

## Summary

Detect disagreements between TaxFacts of the same kind on one TaxCase (for example two Form 16 salaries, or Form 16 vs AIS once AIS facts exist). Retain every side. Do not average, overwrite, or silently pick a winner.

## Problem

V1 salaried cases will have multiple documents. Without a reconciliation layer, extraction candidates can be treated as one truth and flow into tax/ITR.

## Goals

- Detect same-kind amount disagreements on one case and AY.
- Emit a Conflict record citing both facts and their evidenceIds.
- Keep both facts (`CANDIDATE` / `NEEDS_REVIEW`). Never average.
- Require an explicit human/system resolution before either fact can become `ACCEPTED` when a conflict exists.
- Work for whatever facts exist (two Form 16s today; AIS/26AS when those extractors exist).

## Non-Goals

- AIS / 26AS / bank extraction (`008`, `009`, `011`)
- Tax calculation (`005`)
- ITR JSON (`006`)
- Filing
- Inventing a winner algorithm (highest confidence, latest document, “prefer AIS”)
- LLM as the resolver

## Current Behavior

`001` retains two `SALARY_GROSS` candidates. `001-review-policy` maps `consistency = conflict` to `NEEDS_REVIEW`. No Conflict type. No resolution API.

## Proposed Behavior

A **Conflict** is a first-class record:

- `conflictId`
- `caseId`
- `assessmentYear`
- `kind`
- `factIds` (at least two)
- `state`: `OPEN` | `RESOLVED`
- `resolution`: absent while OPEN; when RESOLVED: `{ acceptedFactId, rejectedOrSupersededFactIds, resolvedBy, resolvedAt }`

Detection: two or more facts on the same case, same **conflict key**, both with comparable values (not `UNKNOWN` vs `UNKNOWN`), amounts or structured values disagree. `UNKNOWN` vs a present amount is a conflict of presence, not an average.

Conflict key:

- `SALARY_GROSS`: `(kind, employerFactId?)` — two employers are different keys (not merged).
- `TDS`: `(kind, tan?)` — `tan` from the attributed `EMPLOYER` when present; missing TAN → one TDS bucket for the case.
- Other kinds: `(kind)` until a later spec says otherwise.

Same amount, same key: **not** a Conflict. Keep two facts. Do not merge `evidenceIds`. User later ACCEPTs one (or both if keys differ).

Resolution: caller is the **taxpayer**. Chooses `acceptedFactId`. Losers → `REJECTED` or `SUPERSEDED` via `001` transitions. Winners do **not** auto-`ACCEPTED`; they remain eligible for later evidence+review gates in `001` / `001e`.

Tax engine (`005`) must refuse to run while any `OPEN` conflict exists for MATERIAL kinds (`SALARY_GROSS`, `TDS`).

## User Flow

1. Facts land from extraction.
2. Reconcile scan runs.
3. OPEN conflicts → review.
4. User picks one fact per conflict (or confirms both are valid distinct items, e.g. two employers — then it is **not** a same-kind merge conflict; two salary facts with different `EMPLOYER` attribution may both stay).
5. Tax engine still blocked until MATERIAL conflicts are RESOLVED and facts may later be ACCEPTED.

Two employers with two salaries is **not** a conflict to collapse. Same employer/kind/disagreement **is**.

## Architecture

```text
TaxFact[] + Evidence
        ↓
Conflict detector (deterministic)
        ↓
OPEN Conflict[] or none
        ↓
Human resolution
        ↓
001 transitions (REJECTED / SUPERSEDED)
        ↓
005 may run only if no OPEN MATERIAL conflicts
```

## Domain Model Impact

Introduces `Conflict`. Uses TaxFact, Evidence. Does not introduce TaxCalculation, ITR, or filing state.

## API Impact

No HTTP in this spec. Future review APIs must not leak amounts in errors.

## Database Impact

No database now. Logical Conflict records only.

## AI Impact

No AI. LLM must not pick the winner.

## Tax Impact

No rates. Classification of “same kind disagree” only. Assessment year on the conflict must match the case.

No tax-rule changes.

## Security & Privacy

Lane A: log `caseId`, `conflictId`, `kind`, `state`. Never log `amountMinor`, PAN, evidence text, employer TAN.

Lane B: encryption, RBAC on resolution actions, DPDP, retention — deferred to `specs/000-security-privacy.md`. Not N/A.

Waiver: none.

## Failure Modes

| Failure | Behavior |
|---|---|
| Average two salaries | Forbidden |
| Resolve without citing factIds | Reject |
| Run tax engine with OPEN MATERIAL conflict | Reject |
| LLM auto-resolve | Forbidden |

## Edge Cases

- Two employers → two salary facts, no collapse
- `UNKNOWN` salary vs AIS salary
- Zero vs missing (`0` is a value)
- Same amount from two documents (not a disagreement; two facts retained; no merge)
- Extracted AY vs case AY (already a `001` data conflict)

## Observability

`caseId`, `conflictId`, `kind`, OPEN/RESOLVED count. No amounts.

## Acceptance Criteria

Cannot pass until a task+plan exist.

- [x] Disagreeing same-kind amounts on one case produce an OPEN Conflict.
- [x] Two employers’ salaries are not merged.
- [x] No averaging.
- [x] OPEN MATERIAL conflict blocks `005`.
- [x] Resolution uses `001` transitions; does not invent a new fact state.
- [x] LLM cannot resolve.
- [x] Logs omit amounts.

## Test Strategy

### Unit Tests

Detection matrix; two-employer negative; zero vs UNKNOWN.

### Integration Tests

After persistence exists.

### Regression Tests

Do not average golden pair.

### Security Tests

No amounts in conflict logs.

### AI Evaluation

None.

## Rollout / Migration

No production data.

## Open Questions

None critical.

Follow-on: AIS/26AS (`008`, `009`) supply extra facts to the same detector.

## Dependencies

- `001-tax-domain`, `001-evidence`, `001-review-policy` (READY)
- `005` consumes OPEN MATERIAL refusal
- `000` Lane B DRAFT

## Related ADRs

`ADR: none` (no merge).

## Implementation Tasks

Create only after Status READY.

1. `004-01` Conflict type
2. `004-02` Detector
3. `004-03` Resolution via `001` transitions
4. `004-04` Block `005` on OPEN MATERIAL conflicts
5. `004-05` Tests and log redaction
