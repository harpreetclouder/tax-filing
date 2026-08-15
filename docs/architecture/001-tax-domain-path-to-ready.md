# Path to READY: 001 Tax Domain

## Status

PLAN FOR THE SPEC ONLY

This is not an implementation plan.
This is not a task file.
Do not write application code from this document.

Parent spec: `specs/001-tax-domain.md` (`READY`)  
Research: `docs/architecture/001-tax-domain-research.md`

Do not create `tasks/` or `plans/` entries until the spec is `READY`.

---

## Goal

Make `001-tax-domain` READY as the minimum canonical `TaxCase` / `TaxFact` contract, without deciding evidence topology, ingestion, or tax calculation.

---

## Why this spec is still DRAFT

Open questions on `001` that block READY:

1. Money as integer paise (ADR)
2. Fact identity / uniqueness (ADR if still disputed)
3. Employer field set vs PII
4. Case-level status enum minimum
5. Confirm AY as case field + extracted fact
6. Log redaction for amounts

Evidence, review policy, and documents are **siblings**, not unfinished sections of `001`. They must not be stuffed into this spec to “finish faster.”

---

## Sequence (spec pipeline, not code)

```text
001-tax-domain research          DONE
001-tax-domain DRAFT spec        DONE
        ↓
ADR-0001 money representation    Proposed (`docs/adr/0001-inr-integer-paise.md`)
ADR-0004 fact identity           NOT STARTED if Q2 still open (do not reuse 0002)
        ↓
Resolve remaining 001 open questions in the spec
        ↓
001-tax-domain READY
        ↓
THEN tasks + per-task plans + implementation
```

Parallel, not inside this spec:

```text
001-evidence DRAFT + topology ADR (Proposed)
001-review-policy DRAFT + composite-confidence ADR
002-document-ingestion DRAFT (contract-first)
        ↓
003-form16-extraction may leave DRAFT until those are READY
```

`003` must not become READY because `001` became READY. `003` still needs evidence, review policy, and the document contract.

---

## Files to inspect (when continuing spec work)

- `specs/001-tax-domain.md`
- `docs/architecture/001-tax-domain-research.md`
- `docs/architecture/spec-dependency-analysis.md`
- `PRODUCT_PLAN.md` §5–6 (conflict only; do not copy)
- `MASTER_PLAN.md` §8–13, §38
- `docs/adr/ADR_TEMPLATE.md`

---

## Work to finish the spec (no production code)

1. Write ADR-0001: INR as integer paise vs rupee decimal vs string.
   - Decision must support exact equality tests for salary/TDS.
   - Do not accept IEEE float.
2. Write ADR-0004 only if fact identity is still disputed after a short design pass:
   - stable UUID plus non-unique kind, or
   - natural key `(caseId, kind, partyId, ay)` with versioning.
   - Do not reuse ADR-0002 (that file is evidence topology).
3. Close employer field set: name+TAN now, PAN later, or name-only until identity spec.
4. Confirm dual AY (case field + `ASSESSMENT_YEAR` fact) in the spec text; remove one if redundant.
5. Mark `001` READY only when the template quality gate in `01-workflow.mdc` is met and no critical open question remains **on 001**.

---

## Data / API / AI / tax changes in this spec work

- Data: logical types only. No migrations.
- API: none.
- AI: none.
- Tax: classification and AY/PY pairing from the Act, not rates.

---

## Risks

- Copying PRODUCT_PLAN nested `TaxFact.source` into `001` and locking a bad evidence model.
- Inventing Form 16 salary components inside `001`.
- Marking `001` READY while money representation is unset, which would break later exact-match tests.
- Expanding `001` into a full V1 TaxCase so `003` never starts.

---

## Verification against spec (when 001 is implemented later)

Use the acceptance criteria already listed in `specs/001-tax-domain.md`. That verification happens after READY → tasks → plan → code. Not now.

---

## Rollback

If an ADR rejects integer paise, update `001` before any code. Spec is the contract.

---

## Definition of done for this path-to-READY document

- [x] Research captured with official citations
- [x] DRAFT spec exists and forbids implementation
- [x] ADR-0001 written (Accepted)
- [x] Open questions on `001` closed in the spec (`factId` UUID; no ADR-0004)
- [x] `001` status set to READY
- [x] No application code written during spec completion
