# Tasks

A task is one independently testable slice of a READY spec.

## Naming

```text
tasks/active/NNN-SS-slug.md
```

The prefix matches the spec number. The suffix is the sequence inside that spec.

Example: spec `003` → `003-01-form16-classifier.md`

Copy `TASK_TEMPLATE.md`.

## Rules

- Create tasks only after the spec is `READY`.
- Reference the parent spec (and ADR if any).
- Do not implement a task until `plans/NNN-SS-slug.md` exists.
- Move the file to `tasks/completed/` when the task is done.

## Layout

```text
tasks/
├── TASK_TEMPLATE.md
├── active/
└── completed/
```
