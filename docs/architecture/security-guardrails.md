# Security Guardrails

## Status

BINDING FOR WORKFLOW. IMPLEMENTATION DEFERRED.

This is not permission to build encryption, IAM, DPDP product, or a security service now.

It is the checklist every spec, ADR, task, plan, and review must use.

Do not waive a control by calling security “later” with no record.  
**Deferred is allowed. Silent skip is not.**

Parent process: `.cursor/rules/01-workflow.mdc`, `.cursor/rules/06-security.mdc`  
Deferred spec (when we choose to implement): `specs/000-security-privacy.md` (DRAFT)

---

## Why this exists now

The product will hold PAN, Form 16, AIS, bank and salary data. That is personal data under the Digital Personal Data Protection Act, 2023. DPDP Rules, 2025 specify reasonable security safeguards (encryption, access control, monitoring, backups, processor contracts, logging). Aadhaar is separately restricted by the Aadhaar Act.

We are not implementing that stack in this phase. We are making sure the tax-domain work cannot paint us into a corner (PII in logs, unbounded LLM prompt retention, nested secrets).

Secondary commentary is not law. When a control is implemented, re-read the Act/Rules and official MeitY text. Do not invent a “72-hour” or SDF duty in code until cited in a READY security spec.

---

## Two lanes

### Lane A — Immediate (always, including docs-only and future code)

These are never deferred:

| Guardrail | Rule |
|---|---|
| No PII in logs | Never log PAN, Aadhaar, full account numbers, document contents, evidence text, raw prompts with PII, tokens, secrets |
| No secrets in git | `.env` stays gitignored; no keys in specs or ADRs |
| No Aadhaar by default | Do not add Aadhaar fields unless a READY spec + legal basis + ADR |
| No PII in git diffs of fixtures | Use redacted fixtures (`ABCDE****F`, amounts OK in **tests** only when not copied to logs) |
| LLM | Structured output only; do not persist raw prompts that contain taxpayer documents |
| Tenant | When multi-user exists, facts/documents are scoped by tenant/case; do not design global PII tables “for convenience” |
| Security > convenience | `MASTER_PLAN.md` §47 |

Violation of Lane A is a failed VERIFY, even for a tax-domain unit.

### Lane B — Deferred (tracked, not waived)

Implement under `000-security-privacy` when that spec is READY. Until then every taxpayer-data spec must list these as **Deferred** with this document as owner, not as N/A.

| Control | Why | Later home |
|---|---|---|
| Encryption in transit and at rest | DPDP reasonable security safeguards | `000` + infra ADR |
| Access control / RBAC | Least privilege on cases and documents | `000` |
| Audit log (without PII payloads) | Who accessed which `caseId` | `000` |
| Notice, consent, purpose limitation | DPDP ss. 5–6 (product + legal) | `000` + product |
| Retention and erasure vs IT Act record keeping | DPDP vs statutory keep | `000` + tax compliance |
| Processor contracts (cloud, OCR, LLM) | Fiduciary remains accountable | `000` + vendor ADR |
| Breach intimation process | DPDP / Rules | `000` + runbook |
| Data residency / cross-border | Rules (phased) | `000` + infra ADR |
| Significant Data Fiduciary duties | Only if notified/threshold met | `000` — do not assume |
| Key management, backup, monitoring | Rules baseline | `000` |
| Short-lived document URLs | `MASTER_PLAN.md` §27 | `002` + `000` |

---

## Spec wording rule

Every spec’s **Security & Privacy** section must include:

```text
Lane A: how this spec avoids PII in logs/git/prompts
Lane B: list of deferred controls that will apply when 000 is implemented
Waiver: none | (never "N/A" for taxpayer data)
```

If the spec does not touch taxpayer data or credentials, it may say `No taxpayer PII.` and skip Lane B.

---

## Sources (re-verify at implementation)

- Digital Personal Data Protection Act, 2023
- Digital Personal Data Protection Rules, 2025
- Aadhaar (Targeted Delivery of Financial and Other Subsidies, Benefits and Services) Act, 2016 — do not treat Aadhaar as a convenient identifier
- `MASTER_PLAN.md` §27, §47, §51
- `PRODUCT_PLAN.md` non-negotiable engineering rules (no PII in logs)

---

## Document gate + LLM gateway (design)

Approved design (Approach 3): `docs/architecture/document-gate-llm-gateway-design.md`

- Stage 0 document gate → Stage 1 minimize/redact → Stage 2 LLM gateway (optional)
- Secure “need more docs” intake on our encrypted path — not vendor-as-upload
- International readiness via `policyProfile` (provisioned; not certification)
- Proposed ADR: `docs/adr/0005-llm-gateway.md` (**Proposed** — Accept only with `000` READY)

Lane A still applies. Do not implement production gateway/encryption from the design alone.

## Explicit non-work now

Do not create security microservices, IAM code, encryption wrappers, or DPDP UX from this note.
