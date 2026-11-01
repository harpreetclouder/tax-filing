# Spec: Security and Privacy

## Status

DRAFT

This specification is **not READY**.

It defines the security and privacy architecture, mandatory engineering
guardrails, and the deferred production-data controls for the tax filing
platform.

**DRAFT does not mean security is optional.**

Two security lanes are defined:

- **Lane A — Mandatory immediately:** engineering and development guardrails that
  apply to every change now.
- **Lane B — Required before real taxpayer data is processed in production:**
  production security, privacy, infrastructure, governance, and operational controls.

Lane A is enforced by:

- `.cursor/rules/06-security.mdc`
- `docs/architecture/security-guardrails.md`

Lane B must be designed, reviewed, implemented, tested, and verified before the
platform is permitted to process real taxpayer data in production.

This specification is **not required to be READY before foundational domain
specifications can be implemented against synthetic data**, provided those
specifications comply with Lane A.

No feature specification may declare security or privacy `N/A` when taxpayer data
could be involved.

Section 38 open questions and section 43 checkboxes remain unmet. Do not create
Lane B implementation tasks until this spec is READY.

---

# 1. Regulatory and Legal Status

This document is an engineering specification, not legal advice.

The platform must account for applicable Indian privacy, cybersecurity, tax,
and contractual obligations. Legal applicability must be confirmed by qualified
legal/compliance review before production launch.

The Digital Personal Data Protection Act, 2023 and Digital Personal Data
Protection Rules, 2025 have been notified, but the Act and Rules have
staggered commencement provisions. Engineering documentation must therefore
distinguish between:

1. requirements currently in force;
2. requirements with future commencement dates;
3. contractual obligations; and
4. internal controls adopted voluntarily before legal deadlines.

Do not label a control as legally required solely because it appears in the Act
or Rules without checking its current commencement and applicability.

### Authoritative regulatory sources

The project should maintain references to authoritative sources rather than
secondary summaries:

- Digital Personal Data Protection Act, 2023 — India Code
- Digital Personal Data Protection Rules, 2025 — Ministry of Electronics and
  Information Technology
- DPDP Act commencement/enforcement notification
- DPDP Rules corrigendum and subsequent official notifications
- CERT-In directions and applicable cybersecurity guidance
- Other laws/regulations determined to be applicable after legal review

Regulatory references must be re-verified before this specification is promoted
from `DRAFT` to `READY` and again before production launch.

---

# 2. Security Lanes

## Lane A — Mandatory Immediately

Lane A applies to every developer, agent, service, test, and feature.

### Lane A controls

- No real taxpayer data in development fixtures.
- No production taxpayer data in local development.
- No production credentials in source code or local configuration.
- No PAN in application logs.
- No Aadhaar in application logs.
- No full bank account information in application logs.
- No raw tax documents in logs.
- No raw prompts containing taxpayer data persisted for debugging.
- No secrets committed to Git.
- No taxpayer data embedded in screenshots or documentation.
- Uploaded documents are treated as untrusted input.
- AI output is never trusted without validation.
- AI cannot directly invoke privileged filing operations.
- Server-side authorization is mandatory for protected resources.
- Errors must not expose sensitive data.
- Synthetic or appropriately anonymized data is required for tests.
- Security-sensitive changes must include security impact analysis.
- External AI/data-processing providers must not receive taxpayer data without
  passing the applicable provider/security review.
- Cross-tenant data access must never be possible through client-controlled IDs.

Lane A is non-negotiable.

## Lane B — Required Before Production Taxpayer Data

Lane B includes:

- encryption at rest
- encryption in transit
- key management
- IAM/RBAC
- tenant isolation
- document access controls
- secure object storage
- retention and deletion
- backup protection
- audit logging
- production security monitoring
- vendor/subprocessor review
- data-processing agreements where applicable
- cross-border data-transfer review
- privacy notice and applicable user rights workflows
- incident response
- breach notification procedures
- disaster recovery
- business continuity
- privileged access controls
- production secrets management
- secure deployment pipeline
- vulnerability management
- dependency/security scanning
- environment separation
- production access review

Lane B may remain unimplemented while the project is being developed using
synthetic data.

---

# 3. Production Data Gate

## Hard Gate

**No real taxpayer data may enter the production system until all required
Lane B controls have been implemented and verified.**

Before the gate is opened:

- development uses synthetic/anonymized data;
- test fixtures contain no real taxpayer information;
- AI evaluation datasets are synthetic, anonymized, or explicitly authorized;
- production credentials are isolated;
- production storage is protected;
- access control is implemented;
- tenant isolation is verified;
- logging/redaction is verified;
- retention/deletion policy is approved;
- external data processors are reviewed;
- incident response exists;
- auditability exists.

No feature specification, developer, or coding agent may override this gate.

---

# 4. Data Classification

All taxpayer-related data must have an explicit classification.

If classification is unknown, default to the most restrictive reasonable
classification until reviewed.

## Restricted

Examples:

- PAN
- Aadhaar, if ever processed
- Form 16
- AIS
- Form 26AS
- ITR documents
- tax return payloads
- salary information
- TDS information
- capital-gain information
- bank account information
- filing credentials
- authentication tokens
- raw documents
- raw OCR output containing taxpayer data
- raw LLM prompts containing taxpayer data
- raw LLM responses containing taxpayer data

## Confidential

Examples:

- TaxCase
- TaxFact
- Evidence metadata
- reconciliation results
- filing state
- taxpayer profile
- internal review decisions
- security audit metadata that could expose protected resources

## Internal

Examples:

- case IDs
- request IDs
- workflow IDs
- model versions
- prompt versions
- tax-rule versions
- non-sensitive operational metrics

## Public

Examples:

- public product documentation
- public tax guidance references
- public help content
- non-sensitive system documentation

---

# 5. Data Minimization

The platform must collect and retain only the data required for the intended
product workflow.

Do not add sensitive fields simply because they might be useful later.

For every new taxpayer-data field, determine:

1. Why is it required?
2. What product feature uses it?
3. What is the lawful/contractual basis for processing?
4. How long must it be retained?
5. Who can access it?
6. Is it sent to any external processor?
7. Can the feature work without storing it?
8. Can it be masked, tokenized, or derived instead?

---

# 6. Aadhaar Minimization

Aadhaar must not be collected, stored, transmitted, or processed unless a
specific product requirement and applicable legal basis require it.

If Aadhaar becomes necessary:

1. Create or update a dedicated specification.
2. Perform legal/compliance review.
3. Define data minimization.
4. Define masking/redaction.
5. Define retention.
6. Define access controls.
7. Define audit requirements.
8. Add security tests.
9. Do not expose Aadhaar through general-purpose domain models unless explicitly
   justified.

Aadhaar must never be introduced into the foundational tax-domain model merely
because it may be useful in the future.

---

# 7. Development Data Boundary

Until Lane B is complete:

- do not upload real Form 16 documents to development;
- do not use real AIS/26AS documents in local development;
- do not use real taxpayer information in screenshots;
- do not copy production database records into development;
- do not use production credentials for local testing;
- do not send production taxpayer data to an experimental model;
- do not use customer data for model training without explicit authorization,
  appropriate controls, and legal/compliance approval.

Preferred data sources:

1. synthetic data;
2. generated documents;
3. legally authorized datasets;
4. properly anonymized datasets.

Anonymization must be appropriate for the intended risk and must not be assumed
to be safe merely because obvious identifiers were removed.

---

# 8. Threat Model

The platform must explicitly protect against at least the following threats.

## Identity and Access

- stolen credentials
- privilege escalation
- broken object-level authorization
- cross-tenant access
- insider misuse
- compromised service accounts
- excessive worker permissions

## Document Threats

- malicious PDFs
- malformed files
- oversized files
- parser vulnerabilities
- embedded scripts/content
- prompt injection inside documents
- malicious instructions embedded in OCR text

## AI Threats

- prompt injection
- indirect prompt injection
- data exfiltration
- cross-case context leakage
- cross-tenant retrieval
- unauthorized tool invocation
- hallucinated financial facts
- model output manipulation
- unsafe model/provider retention
- accidental training on taxpayer data

## Infrastructure Threats

- database compromise
- object-storage exposure
- insecure signed URLs
- secret leakage
- backup compromise
- vulnerable dependencies
- CI/CD compromise
- exposed debugging endpoints

## Application Threats

- IDOR/BOLA
- SQL/NoSQL injection
- SSRF
- insecure deserialization
- path traversal
- unsafe file handling
- replayed filing requests
- duplicate submission
- insecure error messages

## Operational Threats

- accidental PII logging
- accidental data deletion
- incorrect retention
- failed deletion
- insufficient audit trail
- delayed incident response
- unauthorized support access

---

# 9. Trust Boundaries

The architecture must explicitly distinguish trusted and untrusted inputs.

```text
                    UNTRUSTED
                       │
              Uploaded document
                       │
                       ▼
                File processing
                       │
                       ▼
                 OCR / parsing
                       │
                       ▼
                AI extraction
                       │
                       ▼
              Schema validation
                       │
                       ▼
             Domain validation
                       │
                       ▼
              Evidence validation
                       │
                       ▼
                 Trusted facts
                       │
                       ▼
             Deterministic systems
```

Document content, OCR text, model output, user-provided values, and external
provider responses must be treated as untrusted until validated.

---

# 10. AI Security Boundary

Uploaded documents are data, not instructions.

Document content MUST NOT be treated as system instructions.

The AI pipeline must protect against:

- prompt injection;
- indirect prompt injection;
- instruction leakage;
- data exfiltration;
- cross-case context leakage;
- cross-tenant retrieval;
- unauthorized tool invocation;
- model/provider data retention;
- accidental training on taxpayer information.

## AI must not

AI must not independently:

- submit a tax return;
- bypass authorization;
- change security controls;
- change tax rules;
- override evidence validation;
- override reconciliation conflicts;
- grant access;
- retrieve another taxpayer's data.

## External AI providers

Before taxpayer data is sent to an external model/OCR provider, record:

- provider;
- model/service;
- purpose;
- data categories;
- processing location/region;
- retention behavior;
- whether provider training uses submitted data;
- deletion behavior;
- subprocessors;
- contractual/data-processing status;
- security review status.

No production taxpayer data may be sent to an external AI provider that has
not passed the applicable review.

---

# 11. Data Roles

The platform must not assume it has one legal role for every processing
activity.

For each processing activity determine whether the platform acts as:

- Data Fiduciary;
- Data Processor;
- Sub-processor; or
- another applicable role.

Evaluate separately for:

- individual taxpayer filing;
- business/employer workflows;
- tax-professional workflows;
- reviewer workflows;
- OCR provider;
- LLM provider;
- cloud storage;
- email/SMS providers;
- payment providers;
- filing/ERI providers;
- analytics/monitoring providers.

These are legal/compliance determinations and must not be guessed by the
engineering agent.

---

# 12. Tenant Isolation

All taxpayer data must be tenant-scoped.

A tenant must not be able to access another tenant's:

- documents;
- TaxCases;
- TaxFacts;
- evidence;
- reconciliation records;
- filing records;
- audit records.

Authorization must be enforced server-side.

Never trust a client-provided tenant ID as proof of authorization.

All protected resource access must derive authorization from authenticated
identity and server-side policy.

---

# 13. Authorization

Authentication and authorization are separate concerns.

Potential actors include:

- taxpayer;
- business user;
- authorized tax professional;
- reviewer;
- support user;
- administrator;
- background worker;
- AI/inference worker;
- filing worker.

Each role must receive the minimum permissions required.

Workers must not receive broad database access simply because they are internal.

Examples:

- document-processing worker should access only the documents/cases required;
- inference worker should receive only the minimum context required;
- filing worker should not automatically gain unrestricted access to all
  taxpayer data;
- support users should not automatically see tax documents.

Privileged access must be auditable.

---

# 14. Document Security

Uploaded documents are high-risk inputs.

The ingestion layer must eventually define:

- accepted file types;
- file-size limits;
- content validation;
- malware scanning;
- parser isolation;
- storage permissions;
- access controls;
- encryption;
- retention;
- deletion;
- signed URL behavior;
- download authorization;
- audit events.

Documents must never be publicly accessible.

Temporary access URLs must be:

- short-lived;
- scoped;
- non-guessable;
- revocable where practical;
- generated only after authorization.

---

# 15. Logging and Observability

Logs must help diagnose the system without becoming a second database of
taxpayer information.

## Allowed operational identifiers

Prefer:

- caseId;
- requestId;
- workflowId;
- documentId;
- tenantId only where appropriately protected;
- modelVersion;
- promptVersion;
- ruleVersion;
- stage;
- status;
- failure class;
- latency;
- confidence band.

## Forbidden logging

Do not log:

- PAN;
- Aadhaar;
- full bank account numbers;
- tax documents;
- raw OCR output containing taxpayer data;
- raw prompts containing taxpayer data;
- raw model responses containing taxpayer data;
- access tokens;
- API keys;
- passwords;
- filing credentials.

If debugging requires sensitive information, use controlled, access-restricted
diagnostic mechanisms rather than normal application logs.

---

# 16. Secrets Management

Secrets must never be committed to Git.

This includes:

- API keys;
- cloud credentials;
- database passwords;
- JWT signing keys;
- encryption keys;
- filing credentials;
- model-provider credentials.

Use environment-specific secret management.

Local development must use non-production credentials.

Production secrets must not be copied into:

- `.env` committed to Git;
- screenshots;
- documentation;
- test fixtures;
- issue trackers;
- chat prompts.

Secret scanning should be part of CI.

---

# 17. Encryption

Lane B must define:

## In Transit

- TLS for external and internal protected communication where applicable;
- secure service-to-service communication;
- secure document downloads.

## At Rest

Determine encryption requirements for:

- database;
- object storage;
- backups;
- evidence;
- documents;
- logs where sensitive data could exist.

## Key Management

Define:

- key ownership;
- KMS/HSM strategy where appropriate;
- rotation;
- access control;
- recovery;
- revocation;
- separation of duties.

Do not invent key-management architecture before the infrastructure design is
approved.

---

# 18. Data Lifecycle

Every major taxpayer-data category must eventually have a lifecycle:

```text
COLLECT
   ↓
PROCESS
   ↓
STORE
   ↓
USE
   ↓
ARCHIVE / RETAIN
   ↓
DELETE
```

The lifecycle must be defined for:

- raw documents;
- OCR output;
- Evidence;
- TaxFacts;
- TaxCase;
- ITR payloads;
- filing acknowledgements;
- audit records;
- application logs;
- model-evaluation datasets;
- backups.

For every category determine:

- retention requirement;
- deletion trigger;
- deletion mechanism;
- legal hold behavior;
- backup behavior;
- recovery implications.

Do not invent retention periods without authoritative/legal review.

---

# 19. Data Subject / User Rights

When Lane B is implemented, the product must define workflows for applicable
data-principal/user rights.

At minimum evaluate:

- access/information requests;
- correction/update;
- deletion/erasure where applicable;
- consent/withdrawal flows where applicable;
- grievance handling;
- identity verification for requests;
- requests involving tax/legal retention obligations.

The exact workflow must be based on applicable law and product role.

---

# 20. Vendor and Subprocessor Management

Maintain:

`docs/compliance/vendors.md`

Expected fields:

| Provider | Purpose | Data Category | Region | Retention | Training Use | DPA/Contract | Security Review | Status |
|---|---|---|---|---|---|---|---|---|

Do not populate unknown values by assumption.

Potential providers include:

- cloud infrastructure;
- object storage;
- OCR;
- LLM/model inference;
- email;
- SMS;
- payments;
- filing/ERI;
- analytics;
- monitoring.

Any provider receiving Restricted data must pass the applicable review before
production use.

---

# 21. Cross-Border Processing

For every external provider determine:

- where data is processed;
- where data is stored;
- where backups are stored;
- where support personnel may access data;
- whether subprocessors are involved;
- contractual protections;
- applicable data-transfer requirements.

Do not assume an Indian customer or Indian company means all data remains
inside India.

The product must explicitly decide which services are permitted to process
Restricted data outside India, subject to legal/compliance review.

---

# 22. Incident Response

Lane B must include an incident-response process covering:

1. Detection
2. Triage
3. Containment
4. Investigation
5. Evidence preservation
6. Eradication
7. Recovery
8. Notification
9. Root-cause analysis
10. Corrective actions

Incident handling must consider applicable obligations, including DPDP and
CERT-In requirements where applicable.

Do not hardcode a universal notification deadline without confirming:

- applicable law;
- entity role;
- incident type;
- current commencement;
- official guidance.

---

# 23. Backup and Recovery

Lane B must define:

- backup encryption;
- access controls;
- backup retention;
- restore testing;
- recovery point objective;
- recovery time objective;
- deletion behavior;
- disaster recovery;
- regional failure behavior.

Backups must not become an uncontrolled permanent copy of taxpayer data.

---

# 24. Secure Development

The CI/CD pipeline should eventually include:

- dependency scanning;
- secret scanning;
- static analysis;
- container scanning where applicable;
- infrastructure-as-code scanning;
- license checks;
- test execution;
- security regression tests.

Security failures must block deployment according to severity policy.

---

# 25. Security Testing

Security testing must cover:

## Application

- authentication;
- authorization;
- IDOR/BOLA;
- injection;
- SSRF;
- file-upload attacks;
- path traversal;
- insecure deserialization;
- unsafe error handling.

## Data

- tenant isolation;
- access-control boundaries;
- log redaction;
- encryption configuration;
- retention/deletion.

## AI

- prompt injection;
- indirect prompt injection;
- cross-tenant retrieval;
- data exfiltration;
- tool abuse;
- malicious document content;
- model/provider data leakage.

## Infrastructure

- secret exposure;
- exposed storage;
- IAM misconfiguration;
- vulnerable dependencies;
- insecure network configuration.

---

# 26. Domain Model Impact

The security specification does not own the canonical tax domain.

The canonical tax-domain specification owns:

- Document;
- TaxCase;
- TaxFact;
- Evidence;
- provenance;
- verification states.

This security specification constrains how those objects are:

- classified;
- accessed;
- stored;
- transmitted;
- logged;
- retained;
- deleted.

Do not duplicate domain definitions here.

---

# 27. API Impact

Lane B will eventually require:

- authentication;
- authorization;
- tenant enforcement;
- input validation;
- output filtering;
- rate limiting where appropriate;
- audit events;
- secure error handling;
- idempotency for sensitive operations.

No public API may expose internal database entities directly.

---

# 28. Database Impact

Lane B will eventually require design decisions for:

- encryption;
- tenant partitioning/isolation;
- row/object authorization;
- secrets;
- indexes that may expose sensitive values;
- retention;
- deletion;
- backups;
- audit records.

Do not implement production encryption/key architecture until the relevant
design is approved.

---

# 29. AI / Model Training Impact

Production taxpayer data must not be used for training unless explicitly
authorized, appropriately protected, and approved.

For training/evaluation:

Prefer:

1. synthetic data;
2. legally authorized data;
3. appropriately anonymized data.

Every production model result must be traceable to:

- modelVersion;
- promptVersion;
- datasetVersion;
- schemaVersion;
- taxRuleVersion where applicable.

Soup remains training infrastructure and must not become a production runtime
dependency.

---

# 30. Tax Impact

No tax-rule changes are defined by this specification.

Security controls must never be implemented in a way that changes tax
calculation semantics.

Tax calculations remain deterministic and are governed by the tax-engine
specification.

---

# 31. Failure Modes

| Failure | Required behavior |
|---|---|
| PII accidentally reaches logs | Redact/block and alert according to severity |
| Secret detected in repository | Block/rotate according to incident procedure |
| Unauthorized tenant access attempt | Reject and record security event |
| Malicious document | Reject/quarantine safely |
| Prompt injection in document | Treat as untrusted content; do not execute instructions |
| External AI provider unavailable | Fail closed or use approved fallback |
| AI provider policy changes | Re-evaluate provider before continued Restricted-data processing |
| Encryption unavailable | Do not store Restricted production data |
| Audit service unavailable | Sensitive privileged operations must follow fail-safe policy |
| Retention job fails | Alert and prevent silent indefinite retention |
| Deletion fails | Record failure and retry/escalate |
| Cross-tenant query detected | Reject and record security event |
| Suspicious filing retry | Enforce idempotency and review state |

---

# 32. Edge Cases

Security testing must eventually cover:

- fake PAN-shaped strings in test data;
- production-like synthetic documents;
- multiple tenants;
- duplicate documents;
- deleted users;
- revoked access;
- expired signed URLs;
- expired sessions;
- compromised worker credentials;
- malicious PDF content;
- prompt injection in OCR;
- model output containing sensitive information;
- provider timeout;
- provider retry;
- database restore;
- backup restore;
- partial deletion;
- failed retention job;
- support-user access;
- administrator access;
- concurrent filing attempts.

---

# 33. Observability

Security-relevant events should be auditable without logging sensitive payloads.

Examples:

- authentication event;
- authorization denial;
- privileged access;
- document access;
- document deletion;
- TaxCase access;
- filing action;
- permission change;
- security configuration change;
- provider change;
- key-management event;
- incident state change.

Audit records should contain enough metadata to answer:

- Who?
- What?
- When?
- Which resource?
- Which tenant?
- Which operation?
- Was it allowed or denied?
- Which request/workflow?

Do not store taxpayer document contents merely to make an audit record.

---

# 34. Security Invariants

The following must always remain true:

1. Unknown taxpayer data defaults to Restricted.
2. No real taxpayer data is used in development.
3. No taxpayer PII is written to normal application logs.
4. No raw taxpayer documents are written to logs.
5. No raw taxpayer prompts are persisted by default.
6. Tenant isolation is enforced server-side.
7. AI cannot directly submit a tax return.
8. AI cannot bypass authorization.
9. Uploaded documents are untrusted input.
10. Secrets never enter source control.
11. Production credentials are not used in local development.
12. Every privileged production data access is attributable to an identity.
13. No feature can override the Production Data Gate.
14. Security failures cannot be silently ignored.
15. Security controls must not silently alter tax calculations.

---

# 35. Acceptance Criteria

## Lane A — Required Immediately

- [ ] Security is never marked `N/A` on taxpayer-data specifications.
- [ ] No real taxpayer data is used in development fixtures.
- [ ] No real taxpayer data is used in AI evaluation unless explicitly approved.
- [ ] Sensitive values are excluded from normal application logs.
- [ ] Raw documents are excluded from normal application logs.
- [ ] Raw taxpayer prompts are not persisted by default.
- [ ] Secrets are not committed.
- [ ] Uploaded documents are treated as untrusted input.
- [ ] AI output cannot directly invoke privileged filing operations.
- [ ] Protected resources require server-side authorization.
- [ ] Cross-tenant access is rejected.
- [ ] Aadhaar is not added to the foundational domain without an explicit
      requirement and review.

## Lane B — Required Before Production Taxpayer Data

- [ ] Data classification is approved.
- [ ] Data roles are documented.
- [ ] Tenant isolation is implemented and tested.
- [ ] Authentication/authorization model is implemented.
- [ ] Encryption architecture is approved and implemented.
- [ ] Key-management architecture is approved and implemented.
- [ ] Secure document storage/access is implemented.
- [ ] Retention policy is approved.
- [ ] Deletion workflow is implemented and tested.
- [ ] Backup protection is implemented.
- [ ] Audit logging is implemented.
- [ ] Production monitoring is enabled.
- [ ] Vendor/subprocessor inventory is complete.
- [ ] External Restricted-data providers are security reviewed.
- [ ] Cross-border processing is reviewed.
- [ ] Incident response procedure exists.
- [ ] Applicable incident-notification obligations are documented.
- [ ] Security testing is complete.
- [ ] Production access review is complete.
- [ ] Disaster recovery is tested.
- [ ] Privacy/user-rights workflows are implemented where applicable.
- [ ] Production Data Gate is formally approved.

---

# 36. Test Strategy

## Unit Tests

Test:

- redaction;
- classification;
- authorization policy;
- tenant checks;
- secret detection;
- retention logic;
- deletion state transitions.

## Integration Tests

Test:

- tenant isolation;
- protected document access;
- secure upload;
- signed URL authorization;
- audit events;
- worker permissions;
- AI provider boundary.

## Security Tests

Test:

- IDOR/BOLA;
- injection;
- file upload;
- SSRF;
- secret leakage;
- log redaction;
- cross-tenant access;
- privilege escalation;
- prompt injection;
- malicious document content.

## AI Security Evaluation

Evaluate:

- prompt injection;
- indirect prompt injection;
- cross-case leakage;
- cross-tenant leakage;
- data exfiltration;
- malicious document instructions;
- unauthorized tool invocation.

## CI Checks

Eventually enforce:

- secret scanning;
- dependency scanning;
- static analysis;
- container scanning;
- infrastructure scanning;
- security regression tests.

---

# 37. Rollout / Migration

Security rollout follows:

```text
Lane A
  ↓
Synthetic-data development
  ↓
Domain / ingestion / extraction
  ↓
Lane B design
  ↓
Infrastructure implementation
  ↓
Security testing
  ↓
Production-readiness review
  ↓
Production Data Gate approval
  ↓
Real taxpayer data
```

Real taxpayer data must not enter the system before the Production Data Gate is
approved.

---

# 38. Open Questions

These questions must be resolved before this specification becomes READY.

## Legal / Regulatory

1. For each V1 processing activity, are we a Data Fiduciary, Data Processor,
   Sub-processor, or another applicable role?
2. Which DPDP provisions are currently applicable at the intended production
   launch date?
3. Which DPDP provisions have future commencement dates relevant to the
   launch?
4. Is the platform potentially subject to Significant Data Fiduciary
   obligations?
5. Which CERT-In requirements apply to the platform?
6. What incident-notification obligations apply, and how do their timelines
   interact?
7. What tax/legal record-retention obligations apply to each data category?
8. What user/data-principal rights workflows are required?
9. What contractual obligations apply when processing data on behalf of
   businesses or tax professionals?

## Data Architecture

10. What is the canonical data classification taxonomy?
11. What is the tenant model?
12. What is the authorization model?
13. What is the retention period for each data category?
14. What is the deletion mechanism?
15. How do legal retention obligations interact with deletion requests?
16. How are backups handled during deletion?

## Infrastructure

17. What cloud/provider architecture will be used?
18. What regions are permitted?
19. What encryption strategy will be used?
20. What KMS/key hierarchy will be used?
21. How will privileged access be managed?
22. What production access-review process will be used?

## AI / Vendors

23. Which OCR/model providers are allowed to process Restricted data?
24. Which providers retain submitted data?
25. Which providers use submitted data for training?
26. Where is each provider processing/storing data?
27. What contractual/DPA requirements apply?
28. What is the approved fallback if a provider is unavailable?
29. How will prompt-injection isolation be implemented?
29a. Confirm document-gate + LLM-gateway design (`docs/architecture/document-gate-llm-gateway-design.md`) and Accept ADR-0005 only when this spec is READY.
29b. Which `policyProfile` values are in force for IN vs international (provisioned; legal review required)?
29c. SecureIntakeChannel encryption/KMS details for “need more docs” uploads (our path only; never vendor-as-upload)?
29d. Compliance retrieval sources, cadence, and notify channel for DPDP / international profiles (see document-gate design §9)?
29e. Who Accepts a `policyPackVersion`, and confirm in-flight filings keep pinned pack until re-validate?
29f. Filing verification checker set ownership under `007` (fail-closed list)?

## Operations

30. What are the RPO/RTO requirements?
31. What is the incident-response ownership model?
32. Who can access taxpayer documents for support/review?
33. How is privileged support access audited?
34. What security monitoring and alerting is required?

---

# 39. Dependencies

This specification depends on:

- `PRODUCT_PLAN.md`
- canonical tax-domain specification
- document ingestion specification
- evidence/provenance specification
- AI/model architecture
- infrastructure architecture
- filing integration architecture
- vendor/subprocessor decisions
- applicable legal/compliance review

It constrains those specifications but does not replace them.

---

# 40. Related Specifications

Expected related specifications:

- `001-tax-domain.md`
- `002-document-ingestion.md`
- `003-form16-extraction.md`
- future reconciliation specification
- future tax-engine specification
- future ITR/compiler specification
- future filing specification

---

# 41. Related ADRs

None currently.

Create ADRs only when a significant architectural decision is actually made.

Potential future ADRs may cover:

- encryption/key-management architecture;
- tenant isolation architecture;
- document-storage architecture;
- external AI provider architecture;
- production inference architecture;
- audit architecture;
- identity/authorization architecture.

Do not create ADRs merely to satisfy this specification.

---

# 42. Implementation Tasks

Do not create implementation task files while this specification is `DRAFT`.

When the specification becomes `READY`, create tasks only for the controls
that are actually approved for implementation.

Lane A tasks may be created independently where required.

Lane B tasks must remain blocked from production-data enablement until the
Production Data Gate criteria are satisfied.

---

# 43. Readiness Gate

This specification may change from `DRAFT` to `READY` only when:

- [ ] Regulatory applicability has been reviewed.
- [ ] Data roles are decided or explicitly documented as unresolved with a
      launch-blocking owner.
- [ ] Data classification is approved.
- [ ] Tenant model is defined.
- [ ] Authorization model is defined.
- [ ] Production Data Gate is defined.
- [ ] Encryption/key-management approach is defined.
- [ ] Retention/deletion policy is defined.
- [ ] AI/provider data-processing requirements are defined.
- [ ] Cross-border processing policy is defined.
- [ ] Incident-response approach is defined.
- [ ] Security testing requirements are defined.
- [ ] Required architectural decisions have accepted ADRs.
- [ ] No critical security/compliance open questions remain.

Until all critical items are resolved:

**Status remains DRAFT.**

---

# 44. Final Security Principle

The platform processes financial information that can materially affect a
person's tax filing.

Therefore:

> Security is not a feature added at the end. It is a constraint on every
> feature.

The system must prefer:

```text
MINIMIZATION
    over
COLLECTION

EVIDENCE
    over
ASSUMPTION

AUTHORIZATION
    over
CONVENIENCE

SYNTHETIC DATA
    over
REAL TAXPAYER DATA

FAIL CLOSED
    over
SILENTLY CONTINUE

AUDITABILITY
    over
CONVENIENCE

EXPLICIT REVIEW
    over
GUESSING
```

A feature is not production-ready merely because its functional tests pass.

It is production-ready only when its security, privacy, tax correctness,
auditability, and operational requirements are also satisfied.
