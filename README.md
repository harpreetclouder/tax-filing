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

`001`–`004` foundation implemented (`tax-domain`, `evidence`, `review-policy`, `document-domain`, `form16-extraction`, `reconciliation`). `005`–`012` are **READY** (tasks+plans before code). ADRs 0001–0004 Accepted.

`000-security-privacy` and `013-official-filing` stay **DRAFT**. Lane A still applies. V1 exit is downloadable ITR JSON, not API filing.

Next code: `005` tax calculation (task+plan first). Then `006`–`007`.

V1 exit remains downloadable ITR JSON (not Form 16, not API filing). Synthetic data only.
