# Design: Document Gate + LLM Gateway + Secure Intake

## Status

DESIGN APPROVED (Approach 3) — **not an implementation license**

Date: 2026-09-13

Parent tracks:

- Lane A: `docs/architecture/security-guardrails.md` (binding now)
- Lane B / production: `specs/000-security-privacy.md` (**DRAFT** — do not implement Lane B from this note alone)
- Extraction cascade: `specs/003-form16-extraction.md` (READY; rules-first)
- Proposed ADR: `docs/adr/0005-llm-gateway.md` (**Proposed**, not Accepted)

International: **provisioned** via `policyProfile` (e.g. `IN-DPDP`, later `EU-GDPR`). This document does **not** claim GDPR/DPDP certification.

Synthetic data only until `000` production-data gate is met.

---

## 1. Trust boundaries

```text
Browser / Upload API          ← public edge (no raw PII to third parties)
        ↓
Document Gate (Stage 0)       ← rules only; ACCEPT_TYPED | REJECT | QUARANTINE | UNKNOWN
        ↓
Minimize / Redact (Stage 1)   ← mask identifiers; crop labeled regions only
        ↓
LLM Gateway (Stage 2)         ← optional; schema I/O; never tax calc / ITR / submit
        ↓
Evidence → TaxFact candidates → Review policy → Human
        ↓
Deterministic tax / ITR       ← NO LLM
```

### Hard rules

1. Public edge and any third-party LLM never see unredacted full tax documents by default.
2. Stage 0 runs before OCR dump / LLM; junk and injection bait stop here.
3. LLM never calculates tax, never sets `ACCEPTED`, never submits.
4. Lane A always; Lane B + real gateway/encryption code wait for `000` READY + Accepted ADR(s).
5. Extractors must not call model vendors directly — only via Stage 2 gateway (when enabled).

### Out of scope here

- Full DPDP UX / IAM product (stays in `000`)
- Official filing submit (`013`)
- Choosing a concrete LLM vendor (ADR when `000` allows)

---

## 2. Stage 0 — Document Gate

First analysis of uploads. Decide what enters extraction **before** any LLM or full-doc OCR dump to a public API.

### Outcomes (closed set)

| Outcome | Meaning | Next |
|---|---|---|
| `ACCEPT_TYPED` | Known V1 type (`FORM_16`, later AIS / 26AS / interest cert) | Stage 1 → typed extractor |
| `REJECT` | Not a supported tax input | Stop; no LLM |
| `QUARANTINE` | Suspicious / hostile / unreadable | Stop; audit ids only; no model |
| `UNKNOWN` | Weak signals; do not guess | No extract-as-Form-16; optional tiny classify via gateway later; default stay UNKNOWN |

Aligns with `003` rules outcomes (`FORM_16` / `UNKNOWN` / `UNCERTAIN`).

### Valid (V1 considered)

- `FORM_16` | `AIS` | `FORM_26AS` | `INTEREST_CERTIFICATE`
- `BANK_STATEMENT` reserved — not accepted for extraction until a READY extractor exists
- `002` identity: hash, MIME, size; `pageCount` omit if unknown (never invent)

### Invalid / not extracted as that type

- Wrong type forced through wrong extractor
- No usable pages/text after safe parse
- Conflicting type titles → `UNKNOWN` / `QUARANTINE`, never silent pick

### Observability (Lane A)

Log: `caseId`, `documentId`, outcome, signal **codes**, MIME, pageCount  
Never: bytes, PAN, evidence text, PAN-like filenames

---

## 3. Stage 1 — Redaction / minimize

### Never leave our boundary unredacted

| Data | Rule |
|---|---|
| PAN | Mask in any egress; never log real PAN |
| Aadhaar | Forbidden in domain unless READY spec + ADR |
| Full bank account | Not in LLM prompts; refund bank = user entry (`012`) |
| Full document bytes / full OCR dump | Not sent to public gateway |
| Raw prompts with taxpayer text | Not persisted |
| Secrets / tokens | Never in prompts or git |

### What may go to Stage 2 (when allowed)

- Cropped label region or short rule-selected line
- Placeholders: `[PAN_REDACTED]`, `[EMPLOYER_REDACTED]`
- Structured schema ask — not “explain this PDF”
- Synthetic fixtures in development

### Minimize rules

1. Prefer native text/table parse over model.
2. If model: smallest crop for one uncertain field.
3. Never whole PDF to LLM by default.
4. Gateway strips PAN-shaped tokens before egress (defense in depth).
5. Schema failure → `UNKNOWN` / `NEEDS_REVIEW` — no “retry with more PII.”

---

## 4. Stage 2 — LLM Gateway

Single choke point for every model call.

### Request (logical)

- `caseId`, `documentId`
- `purpose`: closed enum — `CLASSIFY` | `EXTRACT_FIELD` | …  
  **Forbidden:** `TAX_CALC` | `ITR_MAP` | `SUBMIT`
- `policyProfile`: `IN-DPDP` | … (residency / retention / egress hints)
- `modelAllowlistId`, `schemaId`, `schemaVersion`, `promptVersion`
- `payload`: Stage 1 redacted snippets only

### Response (logical)

- `ok` | `schema_invalid` | `policy_denied` | `upstream_error` | `timeout`
- Structured output only when `ok` (schema-validated)
- Record `modelVersion` / latency for evidence metadata — not raw completion storage by default

### Deny by default

- Full PDF / full OCR blob
- Unredacted identifier-shaped strings
- Persist raw taxpayer prompts/responses
- Model outside allowlist
- `policyProfile` forbids vendor region
- Tax calc / ITR / submit purposes

### International provision

- Profiles select region, retention TTL, whether egress is enabled
- V1 profile: `IN-DPDP` (+ “egress disabled” for local/dev)
- Later profiles (e.g. `EU-GDPR`) = config + legal review — not extractor rewrites
- Do not claim certification in product copy until legal/`000` says so

### Implementation status

- Interface + policy = this design + Proposed ADR-0005 + `000` DRAFT notes
- **No production vendor wiring** until `000` READY and ADR Accepted
- Until then: rules-only extractors; gateway stub **refuses** real egress in tests

---

## 5. Secure “need more info” harness + encrypted intake

When facts are missing or conflicting, the system may ask for more documents or confirmations — **tax-catalog scoped**, not free-form chat.

### When allowed to ask

| Trigger | Allowed request type |
|---|---|
| Required V1 fact `UNKNOWN` | `DOC_UPLOAD` (e.g. Form 16) or `USER_CONFIRM` |
| Conflict / `NEEDS_REVIEW` | `USER_CONFIRM` citing evidence ids (no PII in prompt) |
| Refund bank missing | `USER_ENTRY` per `012` — not “paste statement into LLM” |
| Out of V1 scope | Explicit unsupported — do not invent tax positions |

Questions must map to a **fact kind** or **document type** in the catalog. AI may **propose** a template; deterministic gap detector + policy decide.

### Flow

```text
Gap detector (deterministic)
  → RequestTemplate (DOC_UPLOAD | USER_CONFIRM | USER_ENTRY)
  → SecureIntakeChannel (our API; encryption provisioned)
  → Stage 0 Gate on new uploads
  → Stage 1 → extract / confirm
  → never public LLM as the intake pipe
```

### Secure intake principles

1. Browser → **our API only** (TLS). No client→vendor with documents.
2. At rest: Lane B encryption when `000` READY; design provisions envelope encryption + key separation.
3. Prefer structured fields (paise amounts, AY, `012` bank entry) over pasting secrets into chat.
4. Assistive copy uses non-PII templates (`missing: SALARY_GROSS`) — must not echo PAN/salary into model prompts.
5. Same intake API for all `policyProfile`s — no insecure “intl shortcut.”

### AI must not

- Ask for Aadhaar (unless READY + ADR)
- Ask user to paste PAN into a model prompt
- Bypass Stage 0/1
- Treat chat text as `ACCEPTED` without evidence + review policy

---

## 6. Rollout map

### Design artifacts (this change)

- This document
- `docs/adr/0005-llm-gateway.md` (**Proposed**)
- Pointers from `security-guardrails.md` and `000` open questions

### Implement next (synthetic, Lane A)

- Continue `003-03` … `003-06`
- Optionally share Stage 0 outcome codes with `003` classifier
- Keep safe logs; no public LLM

### Blocked until `000` READY + ADR Accepted

- Real LLM vendor egress
- Production SecureIntakeChannel encryption / short-lived URLs
- Policy profiles beyond `IN-DPDP` + egress-off
- Real taxpayer documents

### Success criteria for this design

- [x] Two-stage gate + gateway named
- [x] PII never on public path by default
- [x] International provisioned via profiles (not fake compliance)
- [x] Secure ask-for-docs harness named
- [x] Clear now vs later split
- [x] Living compliance via versioned policy packs + filing verification agents (Section 9)

---

## 7. Related specs / ADRs

| Artifact | Role |
|---|---|
| `specs/000-security-privacy.md` | Lane B owner (DRAFT) |
| `specs/002-document-ingestion.md` | Document contract |
| `specs/003-form16-extraction.md` | Rules-first extract |
| `specs/007-validate-approve.md` | Filing-time validation home for verification harness |
| `specs/012-refund-bank-account.md` | Secure user entry for bank |
| ADR-0002 / 0003 | Evidence + review |
| ADR-0004 | Tax rules as versioned data (pattern twin for policy packs) |
| ADR-0005 | LLM gateway (Proposed) |

---

## 8. Open questions (do not invent answers in code)

1. Concrete vendor allowlist and regions (legal + `000`)
2. KMS / envelope encryption details (`000`)
3. Whether `UNCERTAIN` classify ever enables egress in production or stays offline-only for V1
4. Retention TTL per `policyProfile`
5. Prompt-injection signal list for `QUARANTINE` (expand with golden adversarial fixtures later)
6. Official source list + cadence for compliance retrieval (MeitY / DPDP / GDPR / tax notifications) — legal owns citations
7. Who may Accept a `policyPackVersion` (role) before it becomes Active

---

## 9. Living compliance — retrieve, notify, pin, verify

**Approved model:** retrieve → DRAFT policy pack → human/legal Accept → pin on case/filing run → verification agents. Same spirit as ADR-0004 (tax rules as immutable versioned data).

### What this is not

- Weekly crawl that silently changes tax slabs, ITR mapping, or auto-approves filing
- LLM that “read the news” and rewrites product behavior
- In-place edit of last week’s Active pack
- Subagents that invent law

### Pipeline

```text
Official sources (scheduled retrieve and/or change notify)
        ↓
Compliance signal (diff vs last cited snapshot) → alert humans
        ↓
policyPackVersion DRAFT (cited URLs + retrievedAt + diff summary)
        ↓
Human + legal review → ACCEPT pack (or reject)
        ↓
Active pack available for NEW filings / re-validation
        ↓
TaxCase / filing run PINS:
  assessmentYear + taxRuleVersion + policyPackVersion + policyProfile
        ↓
Filing verification harness (deterministic checkers / “subagents”)
        ↓
validate → human approve → (later) submit
```

### Policy pack (logical layout)

```text
compliance/<policyProfile>/<policyPackVersion>/
  manifest.json          # citations, retrievedAt, supersedes, status
  gateway-denylist.json  # purposes, regions, allowlist ids
  retention.json
  harness-hints.json     # optional pointers to AGENTS / rule checksums to update after Accept
```

Publishing a correction = **new** `policyPackVersion`, never mutate Active in place.

### In-flight filings (locked default)

When a new pack becomes Active mid-season:

- **In-flight** cases keep their **pinned** `policyPackVersion` until the user explicitly **re-validates** (or starts a new filing run).
- Do **not** force-upgrade mid-approval (reproducibility + surprise-risk).
- UI/API may **notify**: “A newer compliance pack is available; re-validate to adopt.”

### Verification harness (filing underway)

Deterministic checkers (implement under `007` when tasked; conceptually “subagents”):

| Check | Fail closed if |
|---|---|
| Pack pin present | Missing `policyPackVersion` / `taxRuleVersion` |
| Evidence | Material facts lack evidence / conflicts unresolved |
| Review policy | Any `ACCEPTED` from extraction/AI alone |
| Gateway | Egress attempted with forbidden purpose or unredacted payload |
| Lane A | PII in logs for this run |
| Pack freshness (optional warn) | Newer Active pack exists — warn, don’t silent fail in-flight |
| Catalog gaps | Required V1 docs/facts still `UNKNOWN` without SecureIntake request |

Checkers **read** the pinned pack + case state. They do not fetch live law during the check and invent controls.

### Harness / agent rules change

- Cursor/`AGENTS.md` / gate config updates only when a pack is **Accepted** and a follow-through task lists the doc edits.
- Retrieval alerts alone do **not** rewrite the engineering harness.

### International

Same pipeline per `policyProfile` (`IN-DPDP`, later `EU-GDPR`, …). Accept is per profile after legal review. No certification claims from retrieval alone.

### Implement now vs later

| Now | After `000` READY + ADRs |
|---|---|
| This section + open questions | Retrieval workers, snapshot store, Accept workflow |
| Continue `003` synthetic | Verification checkers wired into `007` |
| No auto-apply | Production notify + pin enforcement |

### Related open questions

See §8 items 6–7; also `000` questions 29d–f.

### Tax engine must refer

See `docs/architecture/tax-engine-compliance-pins.md` and `specs/005-tax-calculation.md`: every `TaxCalculation` pins `ruleVersion` **and** `policyPackVersion` / `policyProfile`.
