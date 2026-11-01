# Architecture Decision Records

Use [Nygard ADRs](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions): short, immutable records of significant choices.

## When to write one

Write an ADR when a spec introduces or changes:

- persistence or service boundaries
- inference, OCR, or model architecture
- filing architecture
- tax-rule versioning
- security architecture that is not already decided

Do not write an ADR for local implementation details.

## Naming

```text
docs/adr/NNNN-slug.md
```

Example: `docs/adr/0001-inr-integer-paise.md`

Copy `ADR_TEMPLATE.md`. Status must be `Accepted` before dependent implementation starts.

## Index

| ADR | Status | Spec |
|---|---|---|
| [0001-inr-integer-paise](0001-inr-integer-paise.md) | Accepted | 001-tax-domain |
| [0002-evidence-topology](0002-evidence-topology.md) | Accepted | 001-evidence |
| [0003-composite-review-policy](0003-composite-review-policy.md) | Accepted | 001-review-policy |
| [0004-tax-rules-as-data](0004-tax-rules-as-data.md) | Accepted | 005-tax-calculation |
| [0005-llm-gateway](0005-llm-gateway.md) | Proposed | 000-security-privacy (DRAFT) + document-gate design |

## Order

```text
Spec (DRAFT)
  → ADR (if required; Accepted)
  → Spec READY
  → Tasks
  → Plan
  → Implementation
```
