# Spec: Extraction Review Policy

## Status

COMPLETED

Depends on Accepted `docs/adr/0003-composite-review-policy.md`.

Lane A binds. `000-security-privacy` remains DRAFT (Lane B deferred).

## Summary

Define how extraction decides `CANDIDATE_AUTO`, `NEEDS_REVIEW`, `UNKNOWN`, or `REJECT` using model confidence, evidence quality, field criticality, and known consistency — not a hardcoded model score.

## Problem

Without this policy, `003` would copy `confidence > 0.995` from `PRODUCT_PLAN.md` examples and treat hallucinations with high scores as trusted.

## Goals

- Name the composite decision function.
- Separate extraction-candidate auto-accept from tax-engine `ACCEPTED`.
- Allow `consistency = not_yet_known` at Form 16 time.
- Keep numeric thresholds configurable and unset until a golden dataset exists.

## Non-Goals

- Calibrated floats (`0.995`, `0.95`)
- Reviewer UI
- Reconciliation winner (`004`)
- Filing-gate evidence coverage (`007`)
- Classifier model vs rules (`003`)

## Current Behavior

`packages/review-policy` implements `decideReview`. PRODUCT_PLAN §18 numeric examples are not used.

## Proposed Behavior

Accepted policy (ADR-0003): composite decision, not a scalar cutoff.

Inputs:

- model confidence (optional if method is `rule` or `user`)
- evidence quality from `001-evidence`: `STRONG` | `PARTIAL` | `ABSENT`
- field criticality: `MATERIAL` (`SALARY_GROSS`, `TDS`) | `LOW` (`EMPLOYER` formatting, labels)
- `ASSESSMENT_YEAR` is `MATERIAL` for mismatch with case AY
- consistency: `consistent` | `conflict` | `not_yet_known`

Outputs:

| Output | Maps to TaxFact.state | Meaning |
|---|---|---|
| `UNKNOWN` | `UNKNOWN` | No value. Success. |
| `NEEDS_REVIEW` | `NEEDS_REVIEW` | Human/system review. |
| `CANDIDATE_AUTO` | `CANDIDATE` | Skip extraction review; still not tax-engine `ACCEPTED` |
| `REJECT` | `REJECTED` | Invalid payload |

Required combinations:

| Confidence | Evidence | Consistency | Criticality | Decision |
|---|---|---|---|---|
| high or n/a (rule) | STRONG | not_yet_known or consistent | any | `CANDIDATE_AUTO` |
| high | PARTIAL or ABSENT | any | MATERIAL | `NEEDS_REVIEW` |
| any | any | conflict | any | `NEEDS_REVIEW` |
| n/a | ABSENT | any | missing value | `UNKNOWN` |

“High” is configuration after a golden dataset. Until then, rule/llm results with STRONG evidence and no conflict may be `CANDIDATE_AUTO`; MATERIAL + PARTIAL/ABSENT is always `NEEDS_REVIEW`. No `0.995` in code.

Must not write `TaxFact.state = ACCEPTED`.

## User Flow

Extraction emits facts + evidence → policy assigns extraction decision → review queue or candidate pool.

## Architecture

```text
001-evidence quality
001-tax-domain kind/criticality
model score (if any)
        ↓
this policy
        ↓
003 uses the enum; does not invent thresholds
```

## Domain Model Impact

Adds a decision enum used by extraction. Does not add TaxCalculation, ITR, or filing.

## API Impact

No API changes.

## Database Impact

No database changes.

## AI Impact

Model confidence is an input, never the sole gate.

## Tax Impact

No tax-rule changes.

## Security & Privacy

Lane A: log `caseId`, `factId`, decision enum. Never log evidence text, PAN, or prompts.

Lane B: deferred encryption/RBAC/DPDP — `docs/architecture/security-guardrails.md`. Not N/A.

Waiver: none.

## Failure Modes

| Failure | Behavior |
|---|---|
| Missing evidence for a claimed amount | `NEEDS_REVIEW` or `UNKNOWN`, never `CANDIDATE_AUTO` |
| Conflict | `NEEDS_REVIEW` |
| Hardcoded 0.995 in this spec | Forbidden until a later READY calibration note |

## Edge Cases

- Rule-based extraction with no model score
- Two employers (consistency per fact, not per case)
- `UNKNOWN` salary with present TDS

## Observability

Decision enum, policy version, model/prompt/schema versions. No PII.

## Acceptance Criteria

Cannot be implemented without a task + plan.

- [x] Policy does not use a single confidence cutoff as the only rule.
- [x] High confidence + weak evidence cannot be `CANDIDATE_AUTO` for MATERIAL fields.
- [x] Policy cannot set `ACCEPTED`.
- [x] Numeric thresholds are configuration-only and absent from this spec.

## Test Strategy

Unit tests for the table in ADR-0003 once Accepted. Security: no PII in decision logs.

## Rollout / Migration

Policy version string required on each decision (`policyVersion`).

## Open Questions

None critical.

Calibrated numeric bands wait for a golden dataset (evaluation spec). Owner: evaluation, not this spec.

## Dependencies

- `001-tax-domain` (READY)
- `001-evidence` (READY)
- `000-security-privacy` (DRAFT, Lane B)

## Related ADRs

- `docs/adr/0003-composite-review-policy.md` — Accepted

## Implementation Tasks

1. `001r-01` Decision function and enums
2. `001r-02` MATERIAL vs LOW criticality table
3. `001r-03` Tests for high-confidence + weak evidence
4. `001r-04` Log contract (no PII)
