# ADR-0005: LLM Gateway as sole model egress

## Status

Proposed

## Date

2026-09-13

## Parent Spec

`specs/000-security-privacy.md` (DRAFT) — must be READY before this ADR is Accepted and before production implementation.

Design reference: `docs/architecture/document-gate-llm-gateway-design.md`

## Context

Form 16 / AIS extraction may optionally use an LLM after rules. Calling vendors from each package risks raw PII on public paths, inconsistent redaction, and tax-calc misuse. International deployments need a residency/egress policy hook without rewriting extractors.

## Decision

1. All model inference goes through a single **LLM Gateway** after Document Gate (Stage 0) and minimize/redact (Stage 1).
2. Gateway denies by default: full PDF dumps, unredacted identifiers, purposes `TAX_CALC` / `ITR_MAP` / `SUBMIT`, non-allowlisted models, and profiles that forbid the vendor region.
3. Requests carry `policyProfile` (e.g. `IN-DPDP`; later profiles provisioned for international regimes).
4. Schema-validated structured output only; failures → `UNKNOWN` / `NEEDS_REVIEW`.
5. Secure document/info intake for “AI needs more docs” uses **our** encrypted channel, not the vendor as upload pipe.
6. Living compliance uses **versioned `policyPack`s** (retrieve → notify → human Accept → pin). Filing verification checkers read the **pinned** pack; they do not invent law from a live crawl. In-flight filings keep their pin until explicit re-validate.

## Alternatives

- **Per-extractor vendor SDKs** — rejected (duplicated PII risk).
- **Gateway without document gate** — rejected (junk/injection still reaches models).
- **Browser→vendor** — rejected (public raw PII).

## Consequences

- Easier audit and processor inventory; harder to “quickly” call a new model without allowlist + profile.
- Production gateway blocked until `000` READY and this ADR Accepted.
- Rules-first `003` path remains the default; gateway may be egress-disabled in dev.

## Follow-through

- Keep `000` DRAFT open questions 23–29 aligned with this decision.
- Do not create production gateway, retrieval-apply, or verification-agent tasks until `000` is READY and this ADR is Accepted (or a dedicated compliance-pack ADR is Accepted).
- Synthetic/rules work under `003` may continue under Lane A without this ADR being Accepted.
- Pattern twin: ADR-0004 tax rule packs.
