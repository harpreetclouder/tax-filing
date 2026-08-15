# Tax Filing Platform

India-focused tax filing. AI-assisted, not AI-controlled.

The LLM is never the final authority for a tax amount or a filing decision.

## How work happens

```text
PRODUCT_PLAN / MASTER_PLAN
        ↓
SPEC (DRAFT)
        ↓
ADR (if required; Accepted before READY)
        ↓
SPEC READY
        ↓
      TASKS
        ↓
       PLAN
        ↓
  IMPLEMENTATION
        ↓
       TEST
        ↓
VERIFY AGAINST SPEC
```

Start with `AGENTS.md` and `CONTRIBUTING.md`.

## Document map

| File | Role |
|---|---|
| `PRODUCT_PLAN.md` | Product and architecture |
| `MASTER_PLAN.md` | Engineering constitution |
| `specs/` | Feature contracts |
| `docs/adr/` | Architecture decisions |
| `tasks/` | Work slices |
| `plans/` | Per-task implementation plans |
| `docs/WORK_PROGRESS.md` | Running progress log |
| `docs/architecture/security-guardrails.md` | Security: now vs later |

## Current status

`001-tax-domain`, `001-evidence`, `001-review-policy`, `002-document-ingestion`, and `003-form16-extraction` are **READY**.

ADRs 0001–0003 are **Accepted**.

`000-security-privacy` stays **DRAFT** (34 open questions; its own §43 gate is unmet). Lane A still applies.

`packages/tax-domain` exists (`001-01` done). Official ITR-1/ITR-2 JSON schemas for AY 2026-27 are pinned under `schemas/itr/ay-2026-27/` (research only). Next: `001-02` fact-kind / income-head closed sets.

V1 exit remains downloadable ITR JSON (not Form 16, not API filing). Synthetic data only.
