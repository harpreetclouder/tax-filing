# Contributing Guide

This project handles taxpayer financial data. Correctness, security, auditability, and reproducibility come before speed.

## Before you start

Read in this order:

1. `AGENTS.md`
2. `PRODUCT_PLAN.md`
3. `MASTER_PLAN.md`
4. Relevant `.cursor/rules/*.mdc`
5. Relevant spec under `specs/`
6. Relevant ADRs under `docs/adr/`

## Philosophy

AI assists the tax workflow. Deterministic systems control the tax workflow.

```text
Documents
→ AI extraction
→ Evidence
→ Canonical Tax Model
→ Reconciliation
→ Deterministic Tax Engine
→ ITR Compiler
→ Validation
→ User Approval
→ Filing
```

Never bypass these boundaries.

## Delivery pipeline

```text
Spec (DRAFT) → ADR (if required; Accepted) → Spec READY → Tasks → Plan → Implementation → Test → Verify
```

- Specs live in `specs/`
- ADRs live in `docs/adr/`
- Tasks live in `tasks/active/` and move to `tasks/completed/`
- Plans live in `plans/` and use the same ID as the task

Copy the templates in those folders. Do not implement from a `DRAFT` spec.

Security: Lane A is always on (no PII in logs/git). Lane B is deferred to `specs/000-security-privacy.md` but must be listed on taxpayer-data specs. See `docs/architecture/security-guardrails.md`.

## Repository structure

```text
.
├── AGENTS.md
├── CONTRIBUTING.md
├── PRODUCT_PLAN.md
├── MASTER_PLAN.md
├── .cursor/rules/
├── specs/
├── docs/
│   ├── WORK_PROGRESS.md
│   ├── adr/
│   └── architecture/
├── tasks/
│   ├── active/
│   └── completed/
├── plans/
└── packages/
    └── tax-domain/
```

Application packages are created when their READY spec is implemented. `packages/tax-domain` exists. Do not scaffold `apps/`, other packages, or `services/` in advance.
