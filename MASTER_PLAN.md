you MUST read and follow `MASTER_PLAN.md` before implementing any major feature.

If this file conflicts with a user request, STOP and explain the conflict before making the change.

---

# 1. CORE ENGINEERING PRINCIPLE

The system is:

    AI-assisted
    NOT
    AI-controlled.

AI may:
- classify
- extract
- normalize
- suggest
- reason
- explain
- ask questions

AI must NOT independently:
- calculate final tax
- decide final filing eligibility
- silently resolve conflicting financial information
- generate an unchecked final filing
- submit a tax return
- bypass validation

The architecture must always preserve:

    Documents
       ↓
    AI extraction
       ↓
    Evidence
       ↓
    Canonical Tax Model
       ↓
    Reconciliation
       ↓
    Deterministic Tax Engine
       ↓
    ITR Compiler
       ↓
    Validation
       ↓
    Human Approval
       ↓
    Filing

Never collapse these boundaries for convenience.

---

# 2. READ BEFORE YOU CODE

Before making changes:

1. Read `AGENTS.md`, `PRODUCT_PLAN.md`, and `MASTER_PLAN.md`.
2. Inspect the repository structure.
3. Identify existing architecture.
4. Identify the relevant module.
5. Search for existing implementations before creating new ones.
6. Read related tests.
7. Check package/dependency versions.
8. Check database/schema migrations if relevant.
9. Check current tax-rule version.
10. Determine whether the requested change affects:
    - domain model
    - tax engine
    - AI
    - evidence
    - validation
    - ITR
    - filing
    - security
    - auditability

Do not immediately write code.

---

# 3. SPEC-DRIVEN WORKFLOW IS THE DEFAULT

The only allowed order of work is:

    PRODUCT_PLAN / MASTER_PLAN
            ↓
    SPEC (starts DRAFT)
            ↓
    ADR (only if required; Accepted before READY)
            ↓
        SPEC READY
            ↓
          TASKS
            ↓
           PLAN
            ↓
      IMPLEMENTATION
            ↓
           TEST
            ↓
    VERIFY AGAINST SPEC

Do not write production code from a `DRAFT` spec.
Do not implement a task without a written plan.

Each task plan must contain:

## Understanding

- What is being requested?
- Why is it needed?
- Which existing components are affected?

## Architecture impact

- Which boundaries are affected?
- Does this change the canonical Tax Model?
- Does it affect tax rules?
- Does it affect AI contracts?
- Does it affect ITR schemas?
- Does it affect filing?

## Risks

Identify:
- data corruption
- incorrect tax calculation
- hallucination
- security
- privacy
- backwards compatibility
- migration
- performance
- cost
- regulatory/compliance concerns

## Implementation steps

Break the task into small independently verifiable steps.

## Testing strategy

Define:
- unit tests
- integration tests
- regression tests
- safety tests
- AI evaluation if relevant

Only after this plan is clear should implementation begin.

---

# 4. NEVER MAKE LARGE UNPLANNED CHANGES

Prefer:

    small change
        ↓
    tests
        ↓
    verify
        ↓
    next change

over:

    modify 30 files
        ↓
    hope everything works

If a task expands significantly beyond the original scope:

STOP.

Explain:

- what changed
- why the original plan is insufficient
- what additional work is required

Then continue only after the scope is clear.

---

# 5. CHANGE BUDGET

For each task, establish a change budget.

Example:

    Expected:
    3–8 files

If implementation suddenly requires:

    20+ files

STOP and reassess architecture.

Do not solve architectural problems with widespread code modifications.

---

# 6. EXISTING CODE FIRST

Before creating a new:

- service
- utility
- hook
- repository
- provider
- validator
- model
- schema
- API

search the repository.

Prefer reusing or extending existing abstractions.

Avoid duplicate implementations.

---

# 7. DOMAIN-FIRST DEVELOPMENT

Business logic belongs in domain modules.

Do NOT put tax calculations inside:

- controllers
- React components
- API handlers
- LLM prompts
- database repositories

Prefer:

    Controller
       ↓
    Application service
       ↓
    Domain service
       ↓
    Tax engine

---

# 8. TAX ENGINE RULE

The tax engine must be deterministic.

Never implement:

    "Ask the LLM how much tax this person owes."

Instead:

    verified TaxCase
          ↓
    deterministic rules
          ↓
    TaxCalculation

Every tax calculation must be reproducible.

Given:

    same input
    same assessment year
    same rule version

the result must be identical.

---

# 9. ASSESSMENT YEAR IS REQUIRED

Never implement tax logic without explicitly considering assessment year.

Bad:

    calculateTax(income)

Good:

    calculateTax({
        assessmentYear,
        regime,
        taxCase
    })

Tax rules must be versioned.

Never modify historical rules in place.

---

# 10. AI SAFETY CONTRACT

Every AI service must have:

- explicit input schema
- explicit output schema
- model version
- prompt version
- dataset version
- validation
- fallback
- logging without PII
- evaluation coverage

Never use:

    JSON.parse(llmResponse)

without schema validation.

Prefer:

    LLM
      ↓
    structured output
      ↓
    schema validation
      ↓
    domain validation
      ↓
    accepted/rejected

---

# 11. AI ABSTENTION

The AI is allowed to say:

    UNKNOWN

or:

    NEEDS_REVIEW

This is a successful outcome.

Never force the model to guess.

If evidence is missing:

    DO NOT GUESS.

If documents conflict:

    DO NOT CHOOSE SILENTLY.

If confidence is insufficient:

    ESCALATE.

---

# 12. EVIDENCE-FIRST RULE

Every material financial fact requires provenance.

Example:

    salary
      ↓
    documentId
      ↓
    page
      ↓
    extracted text
      ↓
    confidence
      ↓
    verification status

Never allow an unsupported number into the final TaxCase.

Material facts include:

- income
- deductions
- TDS
- capital gains
- tax payments
- bank information
- PAN-related information
- residential status
- filing form
- tax calculation inputs

---

# 13. NO SILENT CONFLICT RESOLUTION

If:

    Form 16 = ₹18,42,500
    AIS     = ₹18,48,000

do NOT:

    pick one

do NOT:

    average them

do NOT:

    overwrite one

Instead:

    create conflict
    preserve both sources
    determine tax impact
    ask user/reviewer

Conflict is data.

Never destroy evidence.

---

# 14. VALIDATION PYRAMID

Production data must pass:

    Level 1
    Schema validation

    ↓

    Level 2
    Type validation

    ↓

    Level 3
    Domain/business validation

    ↓

    Level 4
    Cross-document reconciliation

    ↓

    Level 5
    Tax-engine validation

    ↓

    Level 6
    ITR validation

    ↓

    Level 7
    Official validation

Never remove a validation layer because it makes development slower.

---

# 15. TEST-FIRST FOR TAX LOGIC

For every tax-rule implementation:

1. Write expected examples.
2. Write boundary cases.
3. Write invalid cases.
4. Implement.
5. Run tests.
6. Add regression cases.

Minimum categories:

- zero
- minimum
- maximum
- boundary
- just below boundary
- just above boundary
- missing
- invalid
- conflicting

Tax calculations require exact assertions.

Do NOT use approximate assertions for financial calculations unless mathematically justified.

---

# 16. GOLDEN DATASET

The repository will eventually contain a golden tax dataset.

The golden dataset is more important than model benchmarks alone.

Every model or tax-rule change must be evaluated against it.

Example:

    model v1
        ↓
    golden dataset
        ↓
    extraction accuracy
    exact amount accuracy
    evidence coverage
    hallucination rate
    regression rate

A model must not be promoted if critical metrics regress.

---

# 17. AI EVALUATION

Never evaluate an AI feature only by:

    "The output looks good."

Measure:

- exact field accuracy
- exact monetary accuracy
- JSON validity
- evidence coverage
- hallucination rate
- abstention quality
- conflict detection
- regression rate

For financial fields:

    exact match > semantic similarity

---

# 18. MODEL CHANGES REQUIRE EVALUATION

Any change to:

- model
- LoRA adapter
- prompt
- system prompt
- tokenizer
- extraction schema
- retrieval source
- retrieval strategy

requires AI regression testing.

Do not deploy based only on a few manual examples.

---

# 19. SOUP TRAINING RULE

Soup is training infrastructure.

It is NOT part of the tax-domain runtime architecture.

Production:

    Application
        ↓
    Inference API
        ↓
    Model

Training:

    Dataset
        ↓
    Soup
        ↓
    Fine-tuned model
        ↓
    Evaluation
        ↓
    Model registry
        ↓
    Deployment

Never couple production business logic directly to the training framework.

---

# 20. RAG RULE

RAG is for knowledge retrieval.

Use it for:

- tax rules
- official documentation
- ITR instructions
- government notifications
- circulars
- authoritative guidance

Do NOT rely on model weights for frequently changing tax rules.

Prefer:

    authoritative source
       ↓
    retrieval
       ↓
    reasoning
       ↓
    deterministic rule

---

# 21. SOURCE AUTHORITY

When implementing tax behavior, prioritize:

1. Income Tax Department
2. CBDT
3. Official government notifications
4. Income Tax Act / Rules
5. Official ITR instructions
6. Other trusted professional sources

Never invent a tax rule.

If the source cannot be established:

    STOP
    mark as unresolved
    ask for clarification/research

---

# 22. ITR COMPILER

The ITR compiler converts:

    Canonical Tax Model
            ↓
    ITR representation

It must NOT rely on free-form LLM generation for critical mappings.

Prefer:

    explicit mapping
    configuration
    deterministic transformations
    schema validation

The LLM can assist during development, but production mappings must be deterministic wherever possible.

---

# 23. ITR FORM SELECTION

Never allow the LLM to directly determine:

    ITR-1
    ITR-2
    ITR-3
    ITR-4

Implement:

    determineITRForm(taxCase)

using deterministic eligibility rules.

The AI may explain the result but cannot override the rule engine.

---

# 24. FILING API BOUNDARY

External filing APIs are an isolated adapter.

Use:

    FilingProvider

with operations such as:

    addClient()
    fetchPrefill()
    validateReturn()
    submitReturn()
    verifyReturn()
    getAcknowledgement()

Do not spread provider-specific logic throughout the application.

---

# 25. FILING SAFETY GATE

Never allow:

    generated return
        ↓
    automatic submit

Required:

    generated return
        ↓
    validation
        ↓
    evidence check
        ↓
    conflict check
        ↓
    tax reconciliation
        ↓
    user approval
        ↓
    submit

---

# 26. IDEMPOTENT FILING

Submission must be idempotent.

Protect against:

- retries
- worker crashes
- network failures
- queue duplication
- API timeouts

Use:

    caseId
    returnVersion
    idempotencyKey
    providerReference

Never create duplicate filings accidentally.

---

# 27. SECURITY RULES

Never log:

- PAN
- Aadhaar
- full bank account numbers
- tax documents
- authentication tokens
- API secrets
- raw LLM prompts containing PII

Use:

- encryption
- secret management
- tenant isolation
- RBAC
- short-lived document URLs
- audit logging
- secure deletion

---

# 28. DATABASE RULE

Database migrations must be:

- backwards-aware
- reviewed
- tested
- reversible where practical

Never modify production schema casually.

Before changing schema:

1. Inspect current schema.
2. Search usages.
3. Identify migration impact.
4. Create migration.
5. Update types.
6. Update queries.
7. Update tests.
8. Verify backwards compatibility.

---

# 29. API RULES

Every API should define:

- request schema
- response schema
- authorization
- validation
- error contract
- idempotency where required
- audit behavior

Never expose internal database models directly as public API contracts.

---

# 30. ERROR HANDLING

Errors should be categorized.

Example:

    ValidationError
    TaxRuleError
    ExtractionError
    ReconciliationError
    FilingError
    ExternalProviderError
    AuthenticationError
    AuthorizationError

Do not use generic:

    "Something went wrong"

for internal system behavior.

But do not expose sensitive implementation details to users.

---

# 31. LOGGING

Logs should answer:

    What happened?
    To which case?
    At which stage?
    Which version?
    Why did it happen?

Use:

    caseId
    requestId
    workflowId
    modelVersion
    ruleVersion

Avoid PII.

---

# 32. OBSERVABILITY

For every workflow track:

- latency
- failures
- retries
- model latency
- token usage
- extraction confidence
- validation failures
- human review rate
- filing success rate

Use structured logs and tracing.

---

# 33. COST CONTROL

Do not automatically use the largest model.

Use a model routing strategy.

Example:

    Classification
        ↓
    cheap model

    Simple extraction
        ↓
    fine-tuned local model

    Difficult extraction
        ↓
    stronger model

    Tax calculation
        ↓
    code

    ITR mapping
        ↓
    deterministic compiler

The expensive model should be the exception, not the default.

---

# 34. DEPENDENCY RULE

Before adding a dependency:

Check:

- Is it already installed?
- Can existing code solve it?
- Is it maintained?
- License?
- Security?
- Bundle size?
- Runtime cost?
- Operational complexity?

Do not introduce dependencies casually.

---

# 35. CODE QUALITY

Prefer:

- small functions
- explicit types
- dependency inversion
- pure functions for tax calculations
- deterministic transformations
- descriptive names
- clear boundaries
- composition over unnecessary inheritance

Avoid:

- giant services
- giant controllers
- giant React components
- hidden global state
- magic numbers
- duplicated tax rules
- business logic in UI
- business logic in prompts

---

# 36. FILE SIZE / COMPLEXITY

If a module becomes difficult to understand:

STOP.

Refactor before adding more features.

Warning signs:

- very large functions
- nested conditionals
- repeated tax rules
- multiple responsibilities
- duplicated validation
- unclear ownership

---

# 37. "DO NOT PATCH THE SYMPTOM"

When a bug appears:

Do not immediately add:

    if (...)
        return ...

First determine:

- root cause
- data flow
- ownership
- invariant that was violated

Fix the invariant rather than adding a local workaround.

---

# 38. INVARIANTS

Important invariants should be explicit.

Examples:

    Every material TaxFact has evidence.

    Tax calculations are deterministic.

    Every return has an assessment year.

    Every filing has a return version.

    No unresolved material conflict can reach submission.

    Every submission requires user approval.

    Every AI output is schema validated.

    Every model version is reproducible.

Write tests around these invariants.

---

# 39. TASK EXECUTION LOOP

After the spec is READY, the ADR is accepted or not required, and the task file exists, each task follows:

    PLAN
      ↓
    IMPLEMENT
      ↓
    TEST
      ↓
    REVIEW
      ↓
    VERIFY AGAINST SPEC
      ↓
    SUMMARIZE

Never skip VERIFY.

After implementation:

1. Run formatter.
2. Run type checker.
3. Run unit tests.
4. Run relevant integration tests.
5. Run lint.
6. Run security checks if relevant.
7. Inspect git diff.
8. Check for accidental files.
9. Check for secrets/PII.
10. Confirm architecture still matches `PRODUCT_PLAN.md` and `MASTER_PLAN.md`.

---

# 40. GIT DIFF REVIEW

Before declaring completion:

Review:

    git diff

Check:

- Did I modify unrelated files?
- Did I accidentally remove behavior?
- Did I introduce debug code?
- Did I introduce secrets?
- Did I change APIs unintentionally?
- Did I weaken validation?
- Did I alter tax rules unexpectedly?

If yes:

fix before completion.

---

# 41. DEFINITION OF DONE

A task is NOT done when:

    "The code works locally."

A task is done only when:

- implementation complete
- tests pass
- type checks pass
- lint passes
- relevant integration tests pass
- security implications checked
- architecture preserved
- documentation updated where necessary
- no unrelated changes
- git diff reviewed

For tax logic additionally:

- golden tests pass
- assessment-year version confirmed
- exact financial assertions pass
- evidence/provenance verified

For AI additionally:

- evaluation suite passes
- model/prompt/dataset versions recorded
- regression metrics checked

For filing additionally:

- validation gates pass
- idempotency verified
- user approval enforced

---

# 42. TASK SIZE

Prefer tasks that can be completed in:

    30–120 minutes

If a task is larger:

Split it.

Example:

BAD:

    "Build the tax filing system."

GOOD:

    "Implement TaxFact domain model."

Then:

    "Implement Form16 extraction contract."

Then:

    "Implement Form16 evidence persistence."

Then:

    "Implement salary reconciliation."

---

# 43. NO PREMATURE ABSTRACTION

Do not build generalized frameworks before there are at least two concrete use cases requiring them.

First make the domain correct.

Then generalize.

---

# 44. NO PREMATURE MICROSERVICES

Start modular.

Use clear package/module boundaries.

Extract a service only when justified by:

- scaling
- security isolation
- deployment independence
- workload characteristics
- ownership

Do not create microservices just because the architecture diagram looks impressive.

---

# 45. DATABASE AS SOURCE OF RECORD

The canonical TaxCase and evidence metadata belong in the database.

LLM context is temporary.

Never treat:

    conversation history
    prompt
    model memory

as the source of truth.

---

# 46. REPRODUCIBILITY

A completed tax return must be reproducible.

Given:

    documents
    user answers
    tax rule version
    model output version
    ITR schema version

the system should be able to reconstruct:

    TaxCase
    calculation
    ITR payload
    validation result

This is mandatory for debugging and auditability.

---

# 47. SECURITY > CONVENIENCE

If a shortcut creates risk with:

- taxpayer data
- filing
- tax calculation
- authentication
- authorization

do not take the shortcut.

Explain the safer alternative.

---

# 48. WHEN REQUIREMENTS ARE AMBIGUOUS

Do not guess when ambiguity affects:

- tax calculations
- filing
- data model
- security
- compliance
- external APIs

Ask a focused question.

For non-critical implementation details, use the least surprising existing convention in the repository.

---

# 49. WHEN THE USER REQUESTS A BAD ARCHITECTURE

Do not blindly implement.

Explain:

1. Why it conflicts with the architecture.
2. What risk it introduces.
3. A safer alternative.
4. The smallest implementation that preserves the goal.

Then proceed only if the architecture remains safe.

---

# 50. ADR REQUIREMENT

For significant architectural decisions create:

    docs/adr/NNNN-slug.md

Use:

    Context
    Decision
    Alternatives
    Consequences
    Status

Examples:

- Choosing inference architecture
- Choosing database
- Choosing document OCR
- Choosing model
- Choosing vector search
- Filing integration strategy
- Tax-rule versioning approach

---

# 51. SECURITY / COMPLIANCE DECISIONS

Significant security decisions also require an ADR or design document.

Never hide security decisions inside implementation details.

---