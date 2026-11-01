# Architecture notes

Long-form architecture belongs in `PRODUCT_PLAN.md` and `MASTER_PLAN.md`.

Use this folder for diagrams or notes that are not ADRs.

Decisions go in `docs/adr/`.

| Note | Purpose |
|---|---|
| [spec-dependency-analysis.md](spec-dependency-analysis.md) | Prerequisite graph for spec 003. Not a spec. Not an ADR. |
| [security-guardrails.md](security-guardrails.md) | Lane A now / Lane B deferred. Binding on workflow. |
| [001-tax-domain-research.md](001-tax-domain-research.md) | Official sources for `001-tax-domain`. |
| [001-tax-domain-path-to-ready.md](001-tax-domain-path-to-ready.md) | How to make `001` READY. Not an implementation plan. |
| [itr-json-ay-2026-27-research.md](itr-json-ay-2026-27-research.md) | Official ITR-1/ITR-2 JSON Schema pin. Not a compiler spec. |
| [v1-loop-backlog.md](v1-loop-backlog.md) | READY-spec task queue vs blocked specs for the full filing loop. |
| [document-gate-llm-gateway-design.md](document-gate-llm-gateway-design.md) | Stage 0/1/2 trust boundary + secure intake. Not READY to implement Lane B. |
| [tax-engine-compliance-pins.md](tax-engine-compliance-pins.md) | Mandatory pins/refs for `005` TaxCalculation (rule + policy packs). |
