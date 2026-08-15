# Specifications

A spec is the contract for a feature. Production code follows the spec. The spec is not rewritten to match accidental code.

## Order

```text
Spec (DRAFT) → ADR (if required; Accepted) → Spec READY → Tasks → Plan → Implementation → Test → Verify
```

## Naming

```text
specs/NNN-slug.md
```

Copy `SPEC_TEMPLATE.md`.

## Status

| Status | Meaning |
|---|---|
| `DRAFT` | Research incomplete. No tasks, plans, or production code. |
| `READY` | Contract approved. Tasks may be created. |
| `IN_PROGRESS` | At least one task is being implemented. |
| `COMPLETED` | Acceptance criteria verified. |
| `DEPRECATED` | Replaced by another spec. |

## Index

| Spec | Status | Notes |
|---|---|---|
| [000-security-privacy](000-security-privacy.md) | DRAFT | Lane A mandatory now. Lane B blocked by §38/§43. |
| [001-tax-domain](001-tax-domain.md) | READY | TaxCase / TaxFact. ADR-0001 Accepted. |
| [001-evidence](001-evidence.md) | READY | Provenance graph. ADR-0002 Accepted. |
| [001-review-policy](001-review-policy.md) | READY | Composite decision. ADR-0003 Accepted. |
| [002-document-ingestion](002-document-ingestion.md) | READY | Document contract (not full upload product). |
| [003-form16-extraction](003-form16-extraction.md) | READY | Form 16 classify + extract labeled totals. |
| [004-reconciliation](004-reconciliation.md) | DRAFT | Conflicts; no averaging. |
| [005-tax-calculation](005-tax-calculation.md) | DRAFT | Engine; rates not invented. |
| [006-itr-compiler](006-itr-compiler.md) | DRAFT | Official ITR JSON map. |
| [007-validate-approve](007-validate-approve.md) | DRAFT | Validate, approve, download. No submit. |

Foundation analysis: `docs/architecture/spec-dependency-analysis.md`  
Security guardrails: `docs/architecture/security-guardrails.md` (Lane A now, Lane B deferred)  
001 research: `docs/architecture/001-tax-domain-research.md`  
001 path to READY: `docs/architecture/001-tax-domain-path-to-ready.md`
