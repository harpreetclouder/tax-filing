# ADR-0001: INR amounts as integer paise

## Status

Accepted

## Date

2026-08-15

## Parent Spec

`specs/001-tax-domain.md`

## Context

`003` requires exact equality for salary and TDS. IEEE-754 floats cannot represent many rupee-and-paise values exactly. `PRODUCT_PLAN.md` example values are whole rupees (e.g. `1842500`) and do not decide representation.

ISO 4217 defines INR with two minor units (paise). Income-tax money is INR.

The spec cannot become READY with “amount: number” unspecified.

## Decision

Store every INR monetary `TaxFact` as:

- `currency`: `INR`
- `amountMinor`: integer count of paise (1 rupee = 100 paise)
- domain integers, not floating point, not decimal-as-string for calculation

Display and ITR mapping convert to rupees only at the edge.

Zero is `0`. Missing is `UNKNOWN` (no amount). Do not use `null` as zero.

This ADR does not decide foreign-currency facts. Those need a later spec.

## Alternatives

| Option | Reject because |
|---|---|
| IEEE float / JSON number | Inexact; fails exact-match tests |
| Rupees as integer, drop paise | Form 16 / TDS can have paise; lossy |
| Decimal string | Exact, but every engine must parse; easy to leak floats |
| Arbitrary-precision library as the stored model | Heavier than needed for INR two-decimal money |

## Consequences

Easier: exact tests (`184250000` paise = ₹18,42,500.00).  
Harder: every UI/API must convert; authors must not “just use number”.  
Constrained: tax engine inputs are integers in paise for INR.

## Follow-through

- `specs/001-tax-domain.md` money fields use `amountMinor` paise.
- `001` tests use integer paise.
- `003` extraction must emit paise or convert with an explicit, tested function — no silent float.
