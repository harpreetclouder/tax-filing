# Work Progress

## 2026-08-15 — Engineering harness alignment

Aligned the repository to one delivery pipeline:

Spec → ADR (if required) → Tasks → Plan → Implementation → Test → Verify against spec

### Changed

- Canonical workflow in `.cursor/rules/01-workflow.mdc` (complete through VERIFY)
- Matching order in `05-spec-driven-development.mdc`, `MASTER_PLAN.md`, `AGENTS.md`, `CONTRIBUTING.md`
- `spec/` renamed to `specs/`; Form 16 kept as DRAFT with full spec template
- Removed premature task `001-form16-document-classifier.md`
- Added `docs/adr/`, `tasks/completed/`, templates, `.gitignore`, `README.md`
- Moved testing rule to `.cursor/rules/03-testing.mdc`

## 2026-08-15 — 003 prerequisite dependency analysis

`003` stays DRAFT. No tasks, plans, ADRs, or application code.

Added `docs/architecture/spec-dependency-analysis.md`.

Minimum specs before 003 can become READY:

- `001-tax-domain`
- `001-evidence` (ADR required)
- `001-review-policy` (ADR required)
- `002-document-ingestion` (document contract)

Not 003 blockers: reconciliation, tax engine, ITR, filing.

## 2026-08-15 — 001 tax-domain DRAFT

Added researched `specs/001-tax-domain.md` (DRAFT, not READY).

- Research: `docs/architecture/001-tax-domain-research.md` (s. 14 heads, s. 2(9) AY, s. 3 previous year, TDS as tax credit)
- Path to READY: `docs/architecture/001-tax-domain-path-to-ready.md` (spec completion only; no implementation plan)

No ADRs, tasks, `plans/` files, or application code.

Next to make `001` READY: money-representation ADR, then remaining open questions on the spec.

## 2026-08-15 — Money ADR, evidence DRAFT, security gates

- Proposed `docs/adr/0001-inr-integer-paise.md` (not Accepted; 001 stays DRAFT)
- Proposed `docs/adr/0002-evidence-topology.md` (not Accepted)
- DRAFT `specs/001-evidence.md`
- DRAFT `specs/000-security-privacy.md` — implementation deferred
- Guardrails: `docs/architecture/security-guardrails.md` + `.cursor/rules/06-security.mdc`
- Workflow / templates / AGENTS: Lane A mandatory now; Lane B named, not waived

No application code. No spec marked READY.

## 2026-08-15 — Bugbot finding fixes

- Restored `DRAFT` on `001-tax-domain`, `001-evidence`, `003` (Status had been `READY` while the body forbade implementation)
- ADR-0002 is evidence topology only; fact identity if needed is ADR-0004
- Recreated `tasks/active/` and `tasks/completed/`
- Workflow: DRAFT → ADR Accepted → spec READY → tasks (ADR README, 01-workflow, 05-spec, AGENTS, MASTER_PLAN, CONTRIBUTING)
- Added DRAFT `001-review-policy`, `002-document-ingestion`, Proposed ADR-0003
- Renamed spec example `002-document-pipeline` → `002-document-ingestion`

Still no application code. No spec READY. ADRs 0001–0003 still Proposed.

## 2026-08-15 — Foundation specs READY

Accepted ADRs 0001 (paise), 0002 (evidence graph), 0003 (composite review).

Closed remaining open questions on `001` / `001-evidence` / `001-review-policy` / `002` / `003`.

Marked READY: `001-tax-domain`, `001-evidence`, `001-review-policy`, `002-document-ingestion`, `003-form16-extraction`.

Left **DRAFT**: `000-security-privacy` (Lane B not authorized).

No application code. Next pipeline step: task files + plans, then implement `001` first.

## 2026-08-15 — Security spec review

`000-security-privacy` was expanded (two-lane architecture) and briefly labeled READY. Reverted to **DRAFT**: §38 still has 34 open questions and §43 checkboxes are unchecked. The spec’s own rule is “Status remains DRAFT” until that gate passes.

Lane A remains mandatory. Domain specs `001`–`003` stay READY for synthetic-data implementation.

## 2026-08-15 — AGENTS.md development phase

Updated `AGENTS.md` for implementation: READY spec table, task→plan→code order, synthetic data only, first-code sequence starting at `001-01`. `000` remains DRAFT.

## 2026-08-15 — 001-01 TaxCase / TaxFact

Chose V1 exit: downloadable ITR JSON; API filing later. Form 16 remains an upload.

Implemented `packages/tax-domain`: `createTaxCase`, `createTaxFact`, `createExtractedFact`, `addFact`. Integer paise, AY/PY pairing, extraction cannot `ACCEPTED`, conflicts retained, `safeFactLogFields` omits amounts/`tan`.

Verified: `npm test` (15 passed), `npm run typecheck`. Spec `001` acceptance criteria checked.

Next: `001-02` fact-kind / income-head closed sets.

## 2026-08-16 — ITR JSON official schema research

Pinned AY **2026-27**. Vendored CBDT schema files (not taxpayer returns):

- `schemas/itr/ay-2026-27/ITR-1_2026_Main_V1.1.json`
- `schemas/itr/ay-2026-27/ITR-2_2026_Main_V1.2.json`

Research: `docs/architecture/itr-json-ay-2026-27-research.md`. Envelope `{ ITR: { ITR1|ITR2 } }`. ITR money is integer rupees; domain stays paise. No compiler spec, no invented Digest, no login scrape.

## 2026-08-16 — 001-05 paise ↔ rupees edge

`TaxFact` still stores paise. Added `splitAmountMinorToRupees`, `itrIntegerRupees`, `amountMinorFromWholeRupees`. Leftover paise are not dropped; ITR integer helper rejects them. No float. Tests 21 passed.

Next: `001-02` fact-kind / income-head closed sets.

## 2026-08-16 — 001-02 fact-kind closed sets

Catalogs: four first-slice kinds, four categories, five s. 14 heads. `SALARY_GROSS` must be INCOME/SALARIES; TDS is TAX_CREDIT; unknown kinds rejected. 31 tests passed.

Next: `001-03` state transitions.

## 2026-08-16 — 001-03 fact state transitions

Immutable `transitionFact` / `supersedeFact`. Extraction cannot `ACCEPTED`. Salary/TDS `ACCEPTED` needs `evidenceIds`. `REJECTED`/`SUPERSEDED` retained. 40 tests passed.

Next: `001-04` remaining unit tests for `001` ACs (many already covered).

## 2026-08-16 — V1 loop task backlog

Queued READY-spec tasks in `tasks/active/` for evidence, review-policy, documents, Form 16 parser (`001-04`, `001e-*`, `001r-*`, `002-*`, `003-*`). Map: `docs/architecture/v1-loop-backlog.md`.

Did **not** create `004`–`007` tasks (specs were missing then; now DRAFT, still no tasks). Bank CSV/PDF extractors not in `002` yet.

## 2026-08-16 — DRAFT specs 004–007

Added DRAFT (not READY, no tasks/code):

- `004-reconciliation` — Conflict records; no averaging; two employers not merged
- `005-tax-calculation` — Versioned engine; **rates not invented**
- `006-itr-compiler` — Official schema map; no submit; no Aadhaar
- `007-validate-approve` — Schema + approval + download; no portal API

Critical open questions keep them DRAFT (tax rates, Digest, leftover paise, validation-rule transcription).

## 2026-08-16 — DRAFT specs 008–013

Added DRAFT (not READY, no tasks/code):

- `008-ais-extraction` — labeled AIS salary/TDS; official layout not pinned
- `009-form26as-extraction` — labeled 26AS TDS; layout not pinned
- `010-taxpayer-identity` — ITR PersonalInfo; no Aadhaar
- `011-bank-interest-extraction` — needs `001`/`002` extend
- `012-refund-bank-account` — ITR Refund user entry
- `013-official-filing` — ITD submit after `007`; no API pin; `000` blocks prod

Not specified: dividend, CG/broker, salary slips, upload UX, chapter VIA.

## 2026-08-16 — READY 004–012

Locked product decisions and marked **READY** (no implementation in this step):

- `004` — keep two facts; TDS keyed by TAN; taxpayer resolves
- `005` — ITD salaried help-page slabs/87A/cess; ADR-0004; no invented standard deduction
- `006` — ITR-1 only; Digest `"-"`; leftover paise reject
- `007` — schema + approval + download; PDF rules incremental
- `008` / `009` — labeled extract like `003`
- `010` — `TaxpayerIdentity` USER_ENTRY; ITR-1 Address.required
- `011` — interest certificate; `BANK_INTEREST` on `001`
- `012` — refund bank user entry

Still DRAFT: `000` (Lane B), `013` (no official API pin).

## 2026-08-16 — 001-04 tax-domain AC sweep

Completed `001-04`. `packages/tax-domain`: 45 tests. Added `taxRegime` (`UNKNOWN` | `NEW_115BAC` | `OLD`), `BANK_INTEREST` kind, AY 2026-27 pairing tests. Still no tax engine export. Lane A logs unchanged.

Plan: `plans/001-04-tax-domain-ac-tests.md`. Task: `tasks/completed/001-04-tax-domain-ac-tests.md`.

## 2026-08-16 — 001e-01 Evidence type

`packages/evidence`: `createEvidence` requires `documentId` + `caseId`. TaxFact still cites via `evidenceIds` only (no nested `source`). Logs omit `extractedText`. 4 tests.

Locator USER_ENTRY rules are `001e-03`. ACCEPTED invariant remains `001e-02`.

Plan: `plans/001e-01-evidence-type.md`.

## 2026-08-16 — 001e-02 citations

`assertCitations` / `appendCitation` / `acceptCitedFact`. Dangling ids rejected. Two documents can cite one salary fact. Empty evidenceIds cannot ACCEPTED salary/TDS.

## 2026-08-16 — 001e-03 locators

USER_ENTRY needs no page. Paged amounts require `pageNumber` (not invented as 1). `evidenceQuality` STRONG/PARTIAL/ABSENT; missing text is not STRONG.

## 2026-08-16 — 001e-04 + spec COMPLETED

`001-evidence` ACs verified (59 tests: 45 domain + 14 evidence). Spec status COMPLETED. Next: `001r-01` review policy.

## 2026-08-17 — 001r review policy COMPLETED

`packages/review-policy`: composite `decideReview` (`review-policy/v1`). MATERIAL + PARTIAL/ABSENT → `NEEDS_REVIEW`. `CANDIDATE_AUTO` maps to `CANDIDATE`, never `ACCEPTED`. No `0.995`. Safe logs: ids + decision only.

70 tests (45 domain + 14 evidence + 11 policy). Next: `002` document contract.

## 2026-08-29 — 002 document contract COMPLETED

`packages/document-domain`: `createDocument`, closed `DocumentType` (6 values), `DocumentFixtureStore`, `safeDocumentLogFields`. Duplicate hash retained. No bytes/hash in logs. Spec COMPLETED.

86 tests (45 domain + 14 evidence + 11 policy + 16 document). Next: `003` Form 16.

## 2026-09-07 — 003-01 Form 16 classifier

`packages/form16-extraction`: `classifyForm16ByRules` (rules only). FORM_16 when title + s.203 or ≥2 support signals. AIS/26AS → not FORM_16. Title-only → UNCERTAIN (no guess, no LLM yet). `safeClassifyLogFields` omits page text.

94 tests (+8). Next: `003-02` field extraction.

## 2026-09-07 — 003-02 Form 16 field extraction

`extractForm16`: classify then labeled totals only (SALARY_GROSS, TDS, AY, EMPLOYER) → Evidence + createExtractedFact. Missing → UNKNOWN. Components not summed. No ACCEPTED. Non-FORM_16 → empty facts. `parseLabeledInrToPaise` + safe extract logs.

102 tests. Next: `003-03` paise hardening (or keep thin and proceed `003-04`).

## 2026-09-13 — Document gate + LLM gateway design

Approach 3 approved: Stage 0 gate → Stage 1 redact → Stage 2 LLM gateway; secure ask-for-docs intake on our encrypted path; `policyProfile` for IN + international provision. Design: `docs/architecture/document-gate-llm-gateway-design.md`. ADR-0005 Proposed (not Accepted). `000` stays DRAFT — no production gateway code. Resume code on `003-03`+ synthetic/rules.

## 2026-09-13 — Living compliance (design §9)

Retrieve → DRAFT policyPack → human Accept → pin on case → filing verification checkers. In-flight keeps pin until re-validate. No silent auto-comply. Design §9 + ADR-0005 note + `000` Q 29d–f. Still no production retrieval/gateway code. Next code: `003-03`+.

## 2026-09-14 — Tax engine compliance pins + 003-03

`005`/`007` require TaxCalculation pins: `policyProfile` + `policyPackVersion` (with AY + ruleVersion). Refs: `docs/architecture/tax-engine-compliance-pins.md`, design §9, ADR-0004 follow-through. No live-fetch mid-calc.

`003-03`: hardened `parseLabeledInrToPaise` (integer-only, leftover paise, reject sci-notation). 108 tests. Next: `003-04` review-policy integration.

## 2026-09-14 — 003-04 Form 16 review-policy

`extractForm16` applies `decideReview` (`review-policy/v1`) per fact → `policyDecisions`. MATERIAL+PARTIAL → NEEDS_REVIEW. Never ACCEPTED. 112 tests. Next: `003-05` negative fixtures.

## 2026-09-14 — 003-05 Form 16 negative fixtures

AIS/26AS/noise/empty/malformed/conflicting titles: no Form 16 facts; `failure` recorded (NOT_FORM_16|EMPTY|MALFORMED); pipeline does not crash. 119 tests. Next: `003-06` log/invariants → mark `003` COMPLETED.

## 2026-11-01 — 003 Form 16 COMPLETED

`003-06`: log redaction + no-tax/ITR export invariants. Spec `003` Status COMPLETED. `packages/form16-extraction` (38 tests). Workspace ~124 tests. Next: `004` reconciliation.

## 2026-11-01 — 004 reconciliation COMPLETED

`packages/reconciliation`: `Conflict` + `detectConflicts` + taxpayer `resolveConflict` + `assertNoOpenMaterialConflicts`. No averaging, no evidence merge, no LLM resolver, winner not auto-ACCEPTED. Lane A logs: caseId/conflictId/kind/state/factCount.

28 package tests. Workspace 152 tests. Spec `004` Status COMPLETED. Next: `005` tax calculation.

## 2026-11-01 — 005 tax calculation COMPLETED

`packages/tax-engine`: `calculateTax` reads ACCEPTED facts + immutable pack `rules/ay-2026-27/itd-help-salaried-v1` (ITD salaried help page). Pins `ruleVersion` + `policyProfile`/`policyPackVersion` (`compliance/IN-DPDP/v1`, pin-only). Integer paise. No LLM. No standard deduction.

Refuses OPEN MATERIAL conflicts, UNKNOWN regime, missing DOB, missing/unknown pins, no ACCEPTED `SALARY_GROSS`. Logs: caseId/AY/pins/outcome only.

32 package tests. Workspace 184 tests. Spec `005` Status COMPLETED. Next: `006` ITR compiler.

## 2026-11-01 — 006 ITR-1 compiler

`packages/itr-compiler`: `determineITRForm`, `compileItr1`, `validateItr1Schema`, `safeCompileLogFields`. ITR-1 only for AY 2026-27 (resident, total income ≤ ₹50 lakh, salary-slice facts). Envelope `{ ITR: { ITR1 } }`, AssessmentYear `2026`, Digest `"-"`, no Aadhaar. Draft-04 validation against vendored `ITR-1_2026_Main_V1.1.json`. Paise remainders refuse via `itrIntegerRupees`. No LLM, no portal submit.

21 package tests. Workspace 205 tests. Spec `006` Status COMPLETED for the ITR-1 READY bar. Identity and refund bank are compile inputs in this package, not full `010`/`012` packages. Next: `007` validate/approve (or `006-05` ITR-2 later).

## 2026-11-01 — 014 scenario evals COMPLETED

`packages/scenario-evals`: synthetic catalog UC-1…UC-6 + cited slabs (`SLAB-12L`, `SLAB-12L-PLUS`, `SLAB-24L`, `SLAB-OLD-10L`, `EXTRACT-AIS`, `PAISE-REMAINDER`). Runner scores extract → reconcile → calculate → compile with exact `amountMinor`. `npm run eval` is the gate. Report rates: extractExact / taxExact / schemaValid / refusalAccuracy all 1. Last-run JSON under `evaluation/regression/` (gitignored) omits PAN/Aadhaar/account/page text.

UC-3 records current engine: `BANK_INTEREST` is not in TI. UC-5 compile is `INELIGIBLE` (no ITR-2). No real taxpayer files.

5 package tests. Workspace 210 tests. Spec `014` Status COMPLETED. Next: `007` validate/approve.

## 2026-11-02 — 007 validate/approve COMPLETED

`packages/validate-approve`: `ItrPrep` states `DRAFT_JSON` → `VALIDATED` → `APPROVED` → `DOWNLOADED` (not `TaxCase.status`; no `SUBMITTED`). Schema gate reuses ITR-1 validator; ITR-1 payload fails ITR-2 schema. Official PDF rule registry is citation-gated; 0 Category A/B rows transcribed (untranscribed skipped, not invented). Platform gates: OPEN MATERIAL conflict, calculation + `policyProfile`/`policyPackVersion` pins, evidence, extraction-only ACCEPTED, gateway egress. Taxpayer `approveItrPrep` stores SHA-256; recompile clears approval. `downloadApprovedBytes` returns approved bytes only (feature-flagged). No submit API. Logs: caseId/state/rule ids/hash only.

23 package tests. Workspace 233 tests. Spec `007` Status COMPLETED. Next: `008` AIS extract, or `010`/`012` full packages, or `006-05` ITR-2.

## 2026-11-02 — 008 AIS extraction COMPLETED

`packages/ais-extraction`: `classifyAisByRules` + `extractAis`. Rules-only. Form 16 / 26AS are negatives. Labeled salary/TDS/AY/employer → paise + Evidence. Missing → UNKNOWN. Multiple rows stay multiple facts. Interest/dividend/SFT/CG skipped (`skipped_unsupported_section`), not new kinds. FY is not AY. Synthetic JSON/CSV parsed in code (not an official AIS schema). Password-protected / malformed → failure, no crash. `review-policy/v1`; never ACCEPTED. No tax/ITR/LLM. Logs: ids, classification, skip class.

16 package tests. Workspace 249 tests. Spec `008` Status COMPLETED. Next: `009` Form 26AS extract.

## 2026-11-02 — 009 Form 26AS extraction COMPLETED

`packages/form26as-extraction`: `classifyForm26AsByRules` + `extractForm26As`. Rules-only. Form 16 / AIS are negatives. Labeled TDS rows stay separate facts (salary vs other still `TDS`). Grand total used only when it is the only figure — Part A + Part B are not summed. Zero TDS is `0`; missing is `UNKNOWN`. AY + deductor/TAN. TCS/challan/advance tax skipped. `review-policy/v1`; never ACCEPTED. No tax/ITR/LLM. Logs: ids, tdsRowCount, skip class.

15 package tests. Workspace 264 tests. Spec `009` Status COMPLETED. Next: `010` taxpayer identity or `011` bank interest or `012` refund bank.

## 2026-11-02 — 010 / 011 / 012 COMPLETED + evals

`packages/taxpayer-identity`: USER_ENTRY identity, schema address keys, PAN/DOB/enum checks, no Aadhaar, extraction cannot ACCEPTED, compile blocks INCOMPLETE.

`packages/bank-interest-extraction`: interest-certificate rules extract; unlabeled statements do not invent interest; CSV in code; no full account on facts/logs; no 80TTA.

`packages/refund-bank`: schema IFSC/account/type; dual `UseForRefund` → NEEDS_REVIEW; empty blocks 006 compile and 007 download.

`npm run eval` catalog is 17 scenarios (was 12): added EXTRACT-AIS-LABELED, EXTRACT-26AS, EXTRACT-INTEREST, IDENTITY-INCOMPLETE, REFUND-INCOMPLETE. Rates remain 1.

Workspace 283 tests. Next implementable: `006-05` ITR-2. Still blocked: `000`, `013`.

### Not started (implementation)

- `006-05` ITR-2 (follow-on)
- Production gateway / policyPack retrieval (blocked on `000` + ADR-0005)
- `013` / Lane B
- Git commits
