# V1 loop vs tasks

This is a backlog map, not a spec and not permission to skip `001-04` or to write ITR JSON.

Target loop:

```text
Upload → classify → extract → evidence → canonical facts
  → reconcile → tax engine → ITR compiler → validate → user approval → JSON download
```

API filing is after JSON.

---

## What exists now

| Slice | Status |
|---|---|
| `001-01`–`001-03`, `001-05` | Done (`packages/tax-domain`) |
| AY 2026-27 ITR schemas | Research only (`schemas/itr/ay-2026-27/`) |
| Parser cascade (rules first, tiny LLM last) | Specified in `003`, not built |

---

## READY specs — tasks we can create now

Implement in this order. One plan per task before code.

### `001-tax-domain` (almost done)

| ID | Task |
|---|---|
| `001-04` | Remaining spec AC tests / no tax-calc export |

### `001-evidence` + ADR-0002

| ID | Task |
|---|---|
| `001e-01` | Evidence type and document ownership |
| `001e-02` | `evidenceIds` citations and ACCEPTED invariant |
| `001e-03` | Locator rules including USER_ENTRY |
| `001e-04` | Tests including log redaction |

### `001-review-policy` + ADR-0003

| ID | Task |
|---|---|
| `001r-01` | Decision function and enums |
| `001r-02` | MATERIAL vs LOW criticality |
| `001r-03` | High confidence + weak evidence tests |
| `001r-04` | Log contract |

### `002-document-ingestion`

| ID | Task |
|---|---|
| `002-01` | Document type, hash, MIME, page count |
| `002-02` | DocumentType enum (FORM_16, AIS, FORM_26AS, UNKNOWN) |
| `002-03` | Fixture injector for tests |
| `002-04` | Log redaction tests |

### `003-form16-extraction` (parser)

| ID | Task |
|---|---|
| `003-01` | Classification rules + UNKNOWN |
| `003-02` | Extract salary, TDS, AY, employer + Evidence |
| `003-03` | Paise conversion (tested) |
| `003-04` | Review-policy integration |
| `003-05` | Negative fixtures (AIS, 26AS, malformed) |
| `003-06` | Log redaction and no-tax-engine tests |

Bank PDF/CSV extractors are **not** in these specs. They need their own READY spec after `002`/`003` types exist.

---

## Whole loop — DRAFT specs (no tasks yet)

| Spec | Status | Why it stays DRAFT |
|---|---|---|
| `004-reconciliation` | DRAFT | Merge-vs-two-facts and TDS bucketing open |
| `005-tax-calculation` | DRAFT | Official AY 2026-27 rates not copied |
| `006-itr-compiler` | DRAFT | Digest, identity fields, leftover paise |
| `007-validate-approve` | DRAFT | Validation-rule transcription; no submit |
| Filing API | not created | After JSON |
| `000-security-privacy` | DRAFT | Lane B |

Do not create `004`–`007` implementation tasks until those specs are READY.

---

## Do not

- Jump to ITR JSON from `001` facts
- Create `004`–`007` tasks from this note
- Parse whole PDFs in one LLM call (`003` cascade)
