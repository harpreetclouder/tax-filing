# Policy pack IN-DPDP / v1

Pin-only compliance pack for tax-engine runs (`specs/005-tax-calculation.md`, design §9).

This file does **not** implement DPDP, encryption, RBAC, or the LLM gateway. Those wait on `specs/000-security-privacy.md` (DRAFT) and ADR-0005 (Proposed).

`TAX_CALC` remains a denied gateway purpose. The engine never calls a model.

Corrections = a new `policyPackVersion`. Do not edit this folder in place.
