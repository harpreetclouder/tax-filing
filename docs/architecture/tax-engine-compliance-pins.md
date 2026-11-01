# Tax engine — mandatory compliance references

When implementing `specs/005-tax-calculation.md`, engineers and agents **must** treat the following as part of the tax engine contract — not optional docs.

| Reference | Why the engine cares |
|---|---|
| `docs/architecture/document-gate-llm-gateway-design.md` | Stage 0–2 trust boundary; §9 living compliance; no live-fetch mid-calc |
| `docs/adr/0004-tax-rules-as-data.md` | Tax slabs/rebate/cess as immutable `ruleVersion` packs |
| `docs/adr/0005-llm-gateway.md` | Gateway must deny `TAX_CALC`; engine never calls LLM |
| `docs/architecture/security-guardrails.md` | Lane A logs; no amounts/PAN |
| `specs/007-validate-approve.md` | Filing verification reads the same pins |

## Pins on every TaxCalculation

```text
assessmentYear
ruleVersion              ← tax rates (ADR-0004)
policyProfile            ← e.g. IN-DPDP
policyPackVersion        ← compliance / gateway / retention pack (§9)
```

Missing compliance pins → **refuse** calculation (same class as missing `ruleVersion`).

In-flight runs keep pins until explicit re-validate when a newer policy pack is Accepted.

## Non-goals for the engine

- Scraping MeitY/GDPR and applying mid-run
- Computing tax via LLM gateway
- Mutating historical rate or policy packs in place
