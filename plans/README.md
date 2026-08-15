# Implementation Plans

Plans describe HOW an approved task will be implemented.

| Artifact | Defines |
|---|---|
| Spec | WHAT and WHY |
| ADR | significant architecture choice |
| Task | which slice |
| Plan | HOW that slice will be built |

## Order

```text
Spec (DRAFT) → ADR (if required; Accepted) → Spec READY → Task → Plan → Implementation → Test → Verify
```

## Naming

Use the same ID as the task:

```text
tasks/active/003-01-form16-classifier.md
plans/003-01-form16-classifier.md
```

Copy `PLAN_TEMPLATE.md`.

Do not write a plan for a `DRAFT` spec or for a task that does not exist.
