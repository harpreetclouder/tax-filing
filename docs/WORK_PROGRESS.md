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

Did **not** create `004`–`007` tasks (no specs). Bank CSV/PDF extractors not in `002` yet.

## 2026-08-16 — DRAFT specs 004–007

Added DRAFT (not READY, no tasks/code):

- `004-reconciliation` — Conflict records; no averaging; two employers not merged
- `005-tax-calculation` — Versioned engine; **rates not invented**
- `006-itr-compiler` — Official schema map; no submit; no Aadhaar
- `007-validate-approve` — Schema + approval + download; no portal API

Critical open questions keep them DRAFT (tax rates, Digest, identity fields, validation-rule transcription).

### Not started (implementation)

- `001-04` then `001e` → `001r` → `002` → `003`
- Specs `004`–`007` (reconciliation, tax, ITR JSON, approval)
- Git commits
- `000` Lane B / production-data gate
