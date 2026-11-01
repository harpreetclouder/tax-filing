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
| [001-evidence](001-evidence.md) | COMPLETED | Provenance graph. ADR-0002 Accepted. |
| [001-review-policy](001-review-policy.md) | COMPLETED | Composite decision. ADR-0003 Accepted. |
| [002-document-ingestion](002-document-ingestion.md) | COMPLETED | Document contract (`packages/document-domain`). |
| [003-form16-extraction](003-form16-extraction.md) | COMPLETED | Form 16 classify + extract (`packages/form16-extraction`). |
| [004-reconciliation](004-reconciliation.md) | COMPLETED | Conflicts; no averaging; no merge (`packages/reconciliation`). |
| [005-tax-calculation](005-tax-calculation.md) | COMPLETED | Engine; ITD help-page pack. ADR-0004. `packages/tax-engine`. |
| [006-itr-compiler](006-itr-compiler.md) | COMPLETED | ITR-1 JSON (`packages/itr-compiler`). Digest `"-"`. |
| [007-validate-approve](007-validate-approve.md) | COMPLETED | Schema + approve + download (`packages/validate-approve`). No submit. |
| [008-ais-extraction](008-ais-extraction.md) | COMPLETED | AIS labeled salary/TDS (`packages/ais-extraction`). |
| [009-form26as-extraction](009-form26as-extraction.md) | COMPLETED | 26AS labeled TDS (`packages/form26as-extraction`). |
| [010-taxpayer-identity](010-taxpayer-identity.md) | COMPLETED | USER_ENTRY identity (`packages/taxpayer-identity`). |
| [011-bank-interest-extraction](011-bank-interest-extraction.md) | COMPLETED | Interest certificate (`packages/bank-interest-extraction`). |
| [012-refund-bank-account](012-refund-bank-account.md) | COMPLETED | Refund bank (`packages/refund-bank`). |
| [013-official-filing](013-official-filing.md) | DRAFT | ITD submit. No API pin. |
| [014-scenario-evals](014-scenario-evals.md) | COMPLETED | Synthetic catalog + `npm run eval` (`packages/scenario-evals`). |

Not specified yet (PRODUCT_PLAN later): dividend, capital gains/broker, salary slips, rent/insurance, upload UX, chapter VIA deductions.

Foundation analysis: `docs/architecture/spec-dependency-analysis.md`  
Security guardrails: `docs/architecture/security-guardrails.md` (Lane A now, Lane B deferred)  
001 research: `docs/architecture/001-tax-domain-research.md`  
001 path to READY: `docs/architecture/001-tax-domain-path-to-ready.md`
