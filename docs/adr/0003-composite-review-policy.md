# ADR-0003: Composite extraction review policy

## Status

Accepted

## Date

2026-08-15

## Parent Spec

`specs/001-review-policy.md`

## Context

`PRODUCT_PLAN.md` §18 prints example bands such as HIGH ≥ 0.995, then says confidence alone is not sufficient. A high model score with weak evidence is still a hallucination risk (`MASTER_PLAN.md` AI abstention).

`003` must not hardcode `confidence > 0.995 → trusted`.

## Decision

Extraction (and later similar gates) use a composite decision, not a scalar cutoff:

```text
model confidence
  + evidence quality
  + field criticality
  + cross-document consistency (or not_yet_known)
        ↓
CANDIDATE_AUTO | NEEDS_REVIEW | UNKNOWN | REJECT
```

- High model confidence + weak/missing evidence → `NEEDS_REVIEW`
- Any known conflict → `NEEDS_REVIEW` (do not pick)
- Missing value → `UNKNOWN` (success)
- Material fields (salary, TDS) use a stricter path than low-criticality formatting
- `CANDIDATE_AUTO` means auto-accept **as an extraction candidate**, not `ACCEPTED` into the tax engine
- Numeric thresholds are configuration, calibrated only after a golden dataset exists. They are not spec law in this ADR.

## Alternatives

| Option | Reject because |
|---|---|
| Scalar `confidence > 0.995` | Treats model score as truth |
| Always human review | Safe but undefined product; still need the function |
| Always auto-accept if JSON parses | Unsafe |

## Consequences

Easier: `003` can call a named policy without inventing floats.  
Harder: evidence quality and criticality must be defined next to Evidence.  
Constrained: tax engine still only reads `ACCEPTED` facts (`001-tax-domain`).

## Follow-through

- `specs/001-review-policy.md` implements this function.
- Do not copy PRODUCT_PLAN §18 numbers into code.
- Lane A: log `caseId`, `factId`, outcome enum only.
