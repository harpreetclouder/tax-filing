# ADR-0004: Tax rules as versioned data files

## Status

Accepted

## Date

2026-08-16

## Parent Spec

`specs/005-tax-calculation.md`

## Context

The tax engine must be deterministic and reproducible (`MASTER_PLAN.md`). Slabs, rebate, surcharge, and cess must come from official text, not from an LLM and not from hardcoded magic numbers scattered across functions.

`005` needs a home for those numbers that can be cited, tested, and frozen. Mutating last year’s rates in place would mix assessment years.

## Decision

AY 2026-27 (and later years) live as **immutable data files**:

```text
rules/<assessmentYear>/<ruleVersion>/
```

The engine is code that **reads** a pack. It does not compute tax via a prompt. Publishing a correction is a **new** `ruleVersion`, never an in-place edit.

First pack for V1: `rules/ay-2026-27/itd-help-salaried-v1/` sourced from the Income Tax Department help page for salaried individuals (URL and retrieved date recorded on `005`). The page’s own disclaimer applies: Act/Rules/notifications prevail if they differ; that difference is a new pack, not a silent edit.

## Alternatives

| Option | Reject because |
|---|---|
| Slabs in engine source only | Harder to cite, freeze, and swap AY |
| LLM arithmetic | Forbidden |
| One mutable “current rates” file | Mixes years |

## Consequences

Easier: golden tests pin `ruleVersion`. Harder: implementing a pack requires copying numbers from a cited official page, not from blogs. Standard deduction is **not** in the first pack until an official citation is added to a later version.

## Follow-through

- `specs/005-tax-calculation.md` READY bar uses this layout.
- No production tax without `assessmentYear` + `ruleVersion` on the output.
- Compliance / privacy / gateway controls are a **separate** versioned pack (`policyProfile` + `policyPackVersion`) per `docs/architecture/document-gate-llm-gateway-design.md` §9 — not stored inside the tax rate pack. Tax engine must **pin and refer** both; it must not live-fetch law mid-calc.
