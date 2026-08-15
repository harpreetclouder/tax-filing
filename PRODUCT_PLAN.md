# AI Tax Filing Platform --- Product & Engineering Master Plan

## 1. Purpose

Build an India-focused tax filing platform that allows individuals and,
later, businesses to:

1.  Upload tax/financial documents.
2.  Automatically classify and extract relevant information.
3.  Reconcile information across documents and official tax data.
4.  Ask the taxpayer only for missing or ambiguous information.
5.  Calculate tax using a deterministic tax engine.
6.  Generate a valid ITR representation.
7.  Validate the return before submission.
8.  Obtain explicit taxpayer approval.
9.  Eventually file through the official Income Tax Department / ERI API
    flow where legally and technically permitted.
10. Provide complete evidence and auditability for every important
    number.

### Core principle

> The LLM must never be the final authority for a tax amount or filing
> decision.

The system should be designed so that an LLM hallucination cannot
silently become a filed tax return.

The target is not "zero hallucinations from the model." The target is:

> **Zero unverified AI-generated facts reaching the final filing.**

------------------------------------------------------------------------

# 2. Product Vision

## V1 --- Salaried individuals

Focus on relatively common cases:

-   Salary income
-   Form 16
-   AIS
-   Form 26AS
-   Bank interest
-   Dividend income
-   Equity / mutual fund capital gains
-   Common deductions
-   TDS
-   Refund / tax payable
-   ITR-1
-   ITR-2

## V2 --- Professionals and small businesses

Add:

-   Freelancers
-   Professionals
-   Small businesses
-   Business income
-   Presumptive taxation
-   ITR-3
-   ITR-4
-   More complex deductions

## V3 --- Complex taxpayers

Potential future scope:

-   Multiple businesses
-   Foreign income
-   Foreign assets
-   Complex capital gains
-   Partnership / company workflows
-   Advanced tax planning
-   CA / tax-professional collaboration

Do NOT attempt all of this in V1.

------------------------------------------------------------------------

# 3. High-Level Architecture

``` text
                         ┌─────────────────────┐
                         │       USER          │
                         │ Web / Mobile App    │
                         └──────────┬──────────┘
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │ Document Upload     │
                         │ & Case Management    │
                         └──────────┬──────────┘
                                    │
                                    ▼
                    ┌─────────────────────────────┐
                    │ Document Intelligence       │
                    │                             │
                    │ OCR                         │
                    │ Classification              │
                    │ Layout understanding        │
                    │ Table extraction            │
                    └──────────────┬──────────────┘
                                   │
                                   ▼
                    ┌─────────────────────────────┐
                    │ AI Extraction Layer         │
                    │                             │
                    │ Base LLM                    │
                    │ Fine-tuned model             │
                    │ Structured output             │
                    └──────────────┬──────────────┘
                                   │
                                   ▼
                    ┌─────────────────────────────┐
                    │ Evidence / Fact Layer        │
                    │                             │
                    │ Canonical Tax Model          │
                    │ Source document               │
                    │ Page / bounding box           │
                    │ Confidence                    │
                    │ Provenance                    │
                    └──────────────┬──────────────┘
                                   │
                    ┌──────────────┴──────────────┐
                    │                             │
                    ▼                             ▼
          ┌────────────────────┐        ┌────────────────────┐
          │ Reconciliation     │        │ Missing Info /     │
          │ Engine             │        │ User Questions     │
          └─────────┬──────────┘        └─────────┬──────────┘
                    │                             │
                    └──────────────┬──────────────┘
                                   ▼
                    ┌─────────────────────────────┐
                    │ Deterministic Tax Engine     │
                    │                             │
                    │ AY-specific rules             │
                    │ Tax slabs                    │
                    │ Deductions                   │
                    │ Rebates                      │
                    │ Cess                         │
                    │ TDS                          │
                    │ Capital gains                 │
                    └──────────────┬──────────────┘
                                   │
                                   ▼
                    ┌─────────────────────────────┐
                    │ ITR Compiler                 │
                    │                             │
                    │ Canonical model → ITR schema │
                    └──────────────┬──────────────┘
                                   │
                                   ▼
                    ┌─────────────────────────────┐
                    │ Validation & Safety Gates    │
                    │                             │
                    │ Schema validation             │
                    │ Business validation            │
                    │ Reconciliation                 │
                    │ Evidence coverage              │
                    │ ITD validation                 │
                    └──────────────┬──────────────┘
                                   │
                                   ▼
                    ┌─────────────────────────────┐
                    │ Human Approval               │
                    │                             │
                    │ Review summary               │
                    │ Review changes               │
                    │ Explicit consent              │
                    └──────────────┬──────────────┘
                                   │
                                   ▼
                    ┌─────────────────────────────┐
                    │ Filing / ERI Integration     │
                    │                             │
                    │ Prefill                      │
                    │ Validate                     │
                    │ Submit                       │
                    │ e-Verify                     │
                    │ Acknowledgement               │
                    └─────────────────────────────┘
```

------------------------------------------------------------------------

# 4. Golden Architecture Rule

The platform has four distinct responsibilities.

## AI

AI handles:

-   Document classification
-   Information extraction
-   Normalization
-   Ambiguous document interpretation
-   Question generation
-   Candidate mapping
-   Explanation generation

## Deterministic code

Code handles:

-   Tax calculations
-   Eligibility
-   Tax slabs
-   Deduction limits
-   Reconciliation
-   Validation
-   ITR schema compliance
-   Submission state management

## External authority

The Income Tax Department / official filing infrastructure is the final
external validation authority.

## Human

The taxpayer must approve the final return before filing.

------------------------------------------------------------------------

# 5. Domain Model

The system must NOT use the LLM's output directly as the application's
source of truth.

Create a canonical internal representation.

Example:

``` typescript
interface TaxCase {
  id: string;
  taxpayer: Taxpayer;
  assessmentYear: AssessmentYear;
  residentialStatus: ResidentialStatus;

  income: {
    salary: SalaryIncome[];
    houseProperty: HousePropertyIncome[];
    capitalGains: CapitalGain[];
    interest: InterestIncome[];
    dividends: DividendIncome[];
    business: BusinessIncome[];
    other: OtherIncome[];
  };

  deductions: Deduction[];

  taxes: {
    tds: TDSRecord[];
    advanceTax: TaxPayment[];
    selfAssessmentTax: TaxPayment[];
  };

  bankAccounts: BankAccount[];

  documents: TaxDocument[];

  questions: TaxQuestion[];

  calculation: TaxCalculation;

  itr: ITRData;

  status: TaxCaseStatus;

  audit: AuditMetadata;
}
```

The exact schema should evolve based on the official ITR schemas.

------------------------------------------------------------------------

# 6. Evidence-First Data Model

Every extracted financial fact must have provenance.

Example:

``` typescript
interface TaxFact<T> {
  value: T;

  source: {
    documentId: string;
    pageNumber?: number;
    extractedText?: string;
    boundingBox?: {
      x: number;
      y: number;
      width: number;
      height: number;
    };
  };

  confidence: number;

  extractionMethod:
    | "ocr"
    | "llm"
    | "rule"
    | "user"
    | "official-prefill";

  verified: boolean;

  verifiedBy?: "system" | "user" | "human-reviewer";

  createdAt: string;
}
```

### Rule

No important value should reach the final ITR unless it has:

-   A source
-   A value
-   A validation status
-   A provenance chain

------------------------------------------------------------------------

# 7. Document Pipeline

``` text
Upload
  ↓
Virus / security scan
  ↓
File metadata extraction
  ↓
Document classification
  ↓
OCR / parsing
  ↓
Layout analysis
  ↓
Table extraction
  ↓
AI extraction
  ↓
Normalization
  ↓
Evidence attachment
  ↓
Validation
  ↓
Canonical Tax Model
```

Supported documents for V1:

-   Form 16
-   AIS
-   Form 26AS
-   Salary slips
-   Bank statements
-   Interest certificates
-   Dividend statements
-   Mutual fund statements
-   Broker capital-gain reports
-   Insurance / deduction documents
-   Rent-related documents where applicable

------------------------------------------------------------------------

# 8. Document Classification

The classifier should identify:

``` text
FORM_16
AIS
FORM_26AS
SALARY_SLIP
BANK_STATEMENT
INTEREST_CERTIFICATE
DIVIDEND_STATEMENT
BROKER_STATEMENT
MUTUAL_FUND_STATEMENT
INSURANCE_DOCUMENT
RENT_DOCUMENT
OTHER
UNKNOWN
```

If confidence is below the configured threshold:

``` text
DO NOT GUESS
→ Ask user to classify or send to review.
```

------------------------------------------------------------------------

# 9. AI Extraction

The extraction model should output strict structured JSON.

Example:

``` json
{
  "documentType": "FORM_16",
  "assessmentYear": "2026-27",
  "facts": [
    {
      "field": "gross_salary",
      "value": 1842500,
      "confidence": 0.998,
      "evidence": {
        "page": 1,
        "text": "Gross Salary ₹18,42,500"
      }
    }
  ]
}
```

The model must NOT return:

``` text
"The taxpayer should pay ₹X tax."
```

unless it is explicitly being used for explanation and the value comes
from the deterministic tax engine.

------------------------------------------------------------------------

# 10. Model Strategy

Do not train a model from scratch.

Benchmark strong existing open models first.

Compare:

``` text
1. Base model
2. Base model + structured prompting
3. Base model + RAG
4. Base model + LoRA
5. Base model + LoRA + RAG
```

The expected production architecture is likely:

``` text
Strong base model
       +
Tax-domain fine-tuning
       +
Retrieval
       +
Strict structured output
       +
Deterministic validation
```

------------------------------------------------------------------------

# 11. Where Soup Fits

Soup should be treated as the model training/fine-tuning infrastructure.

Use it for:

-   SFT
-   LoRA / QLoRA experiments
-   Dataset experiments
-   VRAM-constrained training
-   Model benchmarking

Do NOT make Soup a dependency of the runtime tax engine.

Runtime should simply expose a model inference API.

``` text
Training:

Dataset
  ↓
Soup
  ↓
Fine-tuned model
  ↓
Model registry
  ↓
Inference service


Production:

Application
  ↓
Inference API
  ↓
Model
```

------------------------------------------------------------------------

# 12. Training Dataset

Create separate datasets.

## Dataset A --- Document extraction

``` text
document
→ expected structured facts
```

## Dataset B --- Normalization

``` text
messy extracted value
→ normalized canonical value
```

## Dataset C --- Tax reasoning

``` text
verified tax facts
→ applicable tax treatment
→ rule references
```

## Dataset D --- ITR mapping

``` text
canonical tax model
→ ITR fields
```

## Dataset E --- Clarification questions

``` text
incomplete/ambiguous case
→ minimal question required
```

------------------------------------------------------------------------

# 13. Gold Dataset

Do not start with millions of examples.

Start with a small, extremely high-quality dataset.

Initial target:

``` text
100–500 manually verified tax cases
```

Each case should contain:

``` text
Original documents
       ↓
Human verified facts
       ↓
Canonical Tax Model
       ↓
Expected tax calculation
       ↓
Expected ITR fields
       ↓
Validation results
```

Quality is more important than volume.

------------------------------------------------------------------------

# 14. Dataset Versioning

Every dataset must be versioned.

Example:

``` text
tax-extraction-v1
tax-extraction-v2

itr-mapping-v1
itr-mapping-v2

ay-2026-27-rules-v1
ay-2026-27-rules-v2
```

Never overwrite historical training data.

------------------------------------------------------------------------

# 15. Tax Engine

The tax engine must be deterministic.

It should contain:

``` text
Assessment Year
  ↓
Tax regime
  ↓
Income calculation
  ↓
Deductions
  ↓
Taxable income
  ↓
Applicable slabs
  ↓
Tax
  ↓
Rebate
  ↓
Surcharge
  ↓
Cess
  ↓
TDS
  ↓
Advance tax
  ↓
Self assessment tax
  ↓
Refund / payable
```

The LLM should never implement these calculations.

------------------------------------------------------------------------

# 16. Assessment-Year Versioning

Never write tax rules like:

``` typescript
calculateTax(income)
```

without an assessment-year context.

Prefer:

``` typescript
calculateTax({
  assessmentYear: "2026-27",
  regime: "new",
  income: taxModel
});
```

Rules must be versioned.

``` text
tax-rules/
  2025-26/
  2026-27/
  2027-28/
```

This prevents future rule changes from corrupting historical returns.

------------------------------------------------------------------------

# 17. Reconciliation Engine

One of the strongest safety layers.

Examples:

``` text
Form 16 salary
        ↕
AIS salary
        ↕
26AS / TDS records
```

If values don't match:

``` text
DO NOT silently choose one.
```

Instead:

``` text
CONFLICT DETECTED

Form 16: ₹18,42,500
AIS:      ₹18,48,000

Please verify.
```

The system should preserve both values and their sources.

------------------------------------------------------------------------

# 18. Confidence Policy

Use multiple confidence levels.

Example:

``` text
HIGH
≥ 0.995

MEDIUM
0.95–0.995

LOW
< 0.95
```

These values are starting points only. They must be calibrated using
real evaluation data.

Example:

``` text
HIGH
→ automatic processing if reconciliation passes

MEDIUM
→ additional validation

LOW
→ user or human review
```

Confidence alone is NOT sufficient.

A high-confidence hallucination is still a hallucination.

------------------------------------------------------------------------

# 19. Evidence Coverage

Create a metric:

``` text
Evidence Coverage =
verified important facts / total important facts
```

Production requirement:

``` text
Final filing:
100% of material tax values must have evidence
```

Examples of material values:

-   Income
-   Deductions
-   TDS
-   Capital gains
-   Tax payments
-   Bank account details
-   PAN-related information
-   Filing status
-   Residential status
-   ITR selections

------------------------------------------------------------------------

# 20. Validation Layers

There should be multiple independent validation layers.

## Layer 1 --- JSON Schema

Ensure generated ITR data matches schema.

## Layer 2 --- Type validation

Validate:

-   Numbers
-   Dates
-   Strings
-   Enums
-   Required fields

## Layer 3 --- Business validation

Examples:

``` text
TDS cannot be negative.
Income cannot be negative unless the relevant tax category permits it.
Assessment year must be valid.
Deduction cannot exceed applicable limit.
```

## Layer 4 --- Cross-document validation

Compare:

``` text
Form 16
AIS
26AS
Bank
Broker
```

## Layer 5 --- Tax engine reconciliation

Recalculate independently.

## Layer 6 --- Official validation

Use official ITR / ITD validation where available.

------------------------------------------------------------------------

# 21. ITR Compiler

Architecture:

``` text
Canonical Tax Model
       ↓
ITR eligibility detector
       ↓
ITR-1 / ITR-2 / ITR-3 / ITR-4
       ↓
Field mapping
       ↓
Schema validation
       ↓
Business validation
       ↓
Final ITR payload
```

The compiler should be deterministic wherever possible.

The LLM may suggest mappings, but production mappings should become
explicit code/configuration.

------------------------------------------------------------------------

# 22. ITR Eligibility Engine

Do not let the LLM decide the ITR form.

Create:

``` typescript
determineITRForm(taxCase): ITRForm
```

Example:

``` text
Income profile
+
Residential status
+
Business income
+
Capital gains
+
Foreign assets
+
Other conditions
        ↓
Eligibility rules
        ↓
ITR form
```

The engine should explain the reason:

``` text
Recommended form: ITR-2

Reason:
- Individual taxpayer
- No business/profession income
- Capital gains present
```

------------------------------------------------------------------------

# 23. User Question Engine

The system should ask the minimum number of questions.

Bad UX:

``` text
50 tax questions
```

Good UX:

``` text
Upload documents
        ↓
AI resolves 90%+
        ↓
Only unresolved questions
```

Example:

``` text
We found ₹1,82,400 in capital gains.

We need one detail:

Was this from:
A. Listed equity
B. Equity mutual fund
C. Debt mutual fund
D. Other
```

Every question should be linked to the missing fact it resolves.

------------------------------------------------------------------------

# 24. Human Review

Complex cases should enter a review queue.

``` text
LOW CONFIDENCE
       OR
CONFLICT
       OR
MISSING EVIDENCE
       OR
COMPLEX TAX RULE
       ↓
Human review
```

Reviewer should see:

``` text
Document
   ↓
Extracted value
   ↓
Evidence
   ↓
Related conflicting value
   ↓
Tax impact
```

Do not make reviewers inspect raw JSON unless necessary.

------------------------------------------------------------------------

# 25. Final Filing Safety Gate

Before filing:

``` text
┌─────────────────────────────────────┐
│ FINAL FILING SAFETY CHECK            │
├─────────────────────────────────────┤
│ ✓ Identity verified                 │
│ ✓ ITR form verified                 │
│ ✓ All material facts have evidence  │
│ ✓ No unresolved conflicts            │
│ ✓ Tax calculation reconciled        │
│ ✓ TDS reconciled                    │
│ ✓ Schema valid                      │
│ ✓ Business rules valid              │
│ ✓ Official validation passed        │
│ ✓ User approved                     │
└─────────────────────────────────────┘
```

Only then:

``` text
ALLOW SUBMISSION
```

------------------------------------------------------------------------

# 26. User Approval

Never silently file.

The user should see:

``` text
Income
Deductions
Tax
TDS
Refund / Payable
ITR form
Important declarations
```

Then:

``` text
I have reviewed the information and authorize filing.
```

Record:

``` text
userId
caseId
version
timestamp
IP/device metadata as legally appropriate
approval status
payload hash
```

------------------------------------------------------------------------

# 27. Filing Integration

Prefer official APIs / ERI integration over browser automation.

Target flow:

``` text
Create / onboard taxpayer
        ↓
Fetch official prefill
        ↓
Merge verified documents + prefill
        ↓
Generate return
        ↓
Validate
        ↓
User approval
        ↓
Submit
        ↓
e-Verify
        ↓
Acknowledgement
```

Do not build scraping/browser automation unless there is no official
supported route and legal/compliance review explicitly approves it.

------------------------------------------------------------------------

# 28. External API Isolation

Create a dedicated adapter.

``` typescript
interface FilingProvider {
  addClient(): Promise<Client>;
  fetchPrefill(): Promise<PrefillData>;
  validateReturn(): Promise<ValidationResult>;
  submitReturn(): Promise<SubmissionResult>;
  verifyReturn(): Promise<VerificationResult>;
  getAcknowledgement(): Promise<Acknowledgement>;
}
```

The rest of the application should not know the details of the Income
Tax Department API.

This allows the provider implementation to change without rewriting the
tax engine.

------------------------------------------------------------------------

# 29. Suggested Backend Architecture

Given an existing TypeScript / Node.js background, use:

``` text
Frontend
  Next.js / React

API
  NestJS / Node.js

AI orchestration
  Python or Node.js service

Document processing
  Python workers

Tax engine
  TypeScript or Python
  Prefer deterministic, strongly tested implementation

Database
  PostgreSQL

Object storage
  S3-compatible storage / AWS S3

Queue
  SQS

Cache
  Redis

Search / retrieval
  PostgreSQL + pgvector initially
  or dedicated vector/search system if justified

Model serving
  vLLM / compatible inference server

Training
  Soup + PyTorch ecosystem

Observability
  OpenTelemetry
  structured logs
  metrics
  tracing
```

Do not over-engineer into microservices on day one.

Start with clear modules and extract services when scaling requires it.

------------------------------------------------------------------------

# 30. Suggested Repository

``` text
tax-platform/
│
├── apps/
│   ├── web/
│   ├── api/
│   ├── reviewer/
│   └── filing-worker/
│
├── packages/
│   ├── tax-domain/
│   ├── tax-engine/
│   ├── itr-compiler/
│   ├── validation/
│   ├── document-domain/
│   ├── evidence/
│   ├── ai-contracts/
│   └── shared/
│
├── services/
│   ├── document-ai/
│   ├── model-inference/
│   └── training/
│
├── datasets/
│   ├── extraction/
│   ├── reasoning/
│   ├── itr-mapping/
│   └── evaluation/
│
├── rules/
│   ├── 2025-26/
│   └── 2026-27/
│
├── schemas/
│   ├── canonical-tax/
│   └── itr/
│
├── evaluation/
│   ├── extraction/
│   ├── reconciliation/
│   ├── calculation/
│   ├── hallucination/
│   └── regression/
│
├── infrastructure/
│   ├── aws/
│   ├── docker/
│   └── terraform/
│
└── docs/
    ├── architecture/
    ├── compliance/
    ├── tax-rules/
    └── model-cards/
```

------------------------------------------------------------------------

# 31. AI Service Contract

The application should communicate with the model through explicit
contracts.

Example:

``` typescript
interface ExtractionRequest {
  documentId: string;
  documentType: DocumentType;
  assessmentYear?: string;
  content: DocumentContent;
}

interface ExtractionResponse {
  facts: ExtractedFact[];
  warnings: ExtractionWarning[];
  confidence: number;
  modelVersion: string;
}
```

Never let arbitrary natural-language model output flow directly into
production logic.

------------------------------------------------------------------------

# 32. Model Versioning

Every AI output must record:

``` text
modelName
modelVersion
promptVersion
datasetVersion
taxRuleVersion
schemaVersion
timestamp
```

Example:

``` json
{
  "model": "tax-extractor-8b",
  "modelVersion": "1.3.2",
  "promptVersion": "12",
  "datasetVersion": "tax-extraction-v4",
  "taxRuleVersion": "2026-27-v2",
  "schemaVersion": "itr-2-v1"
}
```

This is essential for auditability.

------------------------------------------------------------------------

# 33. RAG / Knowledge Base

Use retrieval for:

-   Tax rules
-   Official guidance
-   Notifications
-   Circulars
-   ITR instructions
-   Schema documentation
-   Official FAQs
-   Relevant legislation

Do NOT put frequently changing numerical tax rules exclusively into
model weights.

Instead:

``` text
Question
  ↓
Retrieve authoritative source
  ↓
Reason
  ↓
Rule engine
```

Tax rules should be versioned by assessment year.

------------------------------------------------------------------------

# 34. RAG Source Priority

Use an authority hierarchy.

``` text
1. Income Tax Department
2. CBDT
3. Official government notifications
4. Income Tax Act / rules
5. Official ITR instructions
6. Trusted professional sources
7. General web sources
```

For a filing decision, prefer authoritative sources.

------------------------------------------------------------------------

# 35. Hallucination Prevention

Implement all of the following:

### Structured output

Force JSON schema.

### Evidence requirement

Every material extracted fact needs evidence.

### Retrieval requirement

Tax-rule claims require source references.

### Deterministic calculations

No LLM arithmetic for final tax.

### Abstention

Model must be allowed to say:

``` text
UNKNOWN
```

### Cross-document reconciliation

Never silently resolve conflicts.

### External validation

Use official validation.

### Human approval

Required before filing.

------------------------------------------------------------------------

# 36. Hallucination Evaluation

Create an automated test suite.

Example:

``` text
1000 extraction cases

Expected:
salary = ₹X

Model:
salary = ₹X

PASS
```

Test adversarial cases:

``` text
Missing value
Blurred document
Incorrect OCR
Multiple salaries
Duplicate documents
Conflicting Form 16
Wrong assessment year
Similar field names
Tables
Scanned documents
Handwritten notes
```

------------------------------------------------------------------------

# 37. Evaluation Metrics

Track:

## Extraction

``` text
Field accuracy
Document classification accuracy
OCR correction accuracy
JSON validity
```

## Financial

``` text
Amount exact-match accuracy
Tax calculation accuracy
Reconciliation accuracy
```

## Filing

``` text
ITR schema validity
Official validation success rate
```

## Safety

``` text
Unsupported facts
Uncited facts
Unresolved conflicts
Incorrect automatic decisions
False confidence
```

Most important:

> **Critical financial field exact-match accuracy**

------------------------------------------------------------------------

# 38. Golden Regression Suite

Every code/model/rule change must run against the same golden dataset.

``` text
git commit
    ↓
unit tests
    ↓
tax calculation tests
    ↓
schema tests
    ↓
AI regression tests
    ↓
golden dataset
    ↓
safety gates
    ↓
deploy
```

A model update must not silently reduce performance.

------------------------------------------------------------------------

# 39. Tax Calculation Testing

Use independent implementations or independently verified expected
outputs wherever practical.

Example:

``` text
Input:
Income = X
Deduction = Y

Expected:
Tax = Z
```

Test:

-   Boundary values
-   Slab boundaries
-   Zero income
-   High income
-   Deduction limits
-   Rebates
-   Cess
-   TDS
-   Refund
-   Capital gains
-   Different assessment years
-   Different regimes

------------------------------------------------------------------------

# 40. Security

Tax data is extremely sensitive.

Minimum requirements:

-   Encryption at rest
-   Encryption in transit
-   Strict IAM
-   Tenant isolation
-   Short-lived document URLs
-   Secrets manager
-   Audit logs
-   Access logging
-   Role-based access
-   Data retention policy
-   Secure deletion
-   PII minimization
-   No sensitive documents in application logs

Never log:

``` text
PAN
Aadhaar
bank account numbers
full tax documents
authentication secrets
```

unless explicitly required and securely redacted.

------------------------------------------------------------------------

# 41. AI Data Privacy

Do not automatically send taxpayer documents to third-party model
providers.

Define:

``` text
Which data may leave infrastructure?
Which model providers are allowed?
Is training on customer data disabled?
How long is inference data retained?
```

Prefer self-hosted inference for highly sensitive production workloads
when economically feasible.

------------------------------------------------------------------------

# 42. Multi-Tenant Architecture

Every object must be tenant-scoped.

Example:

``` text
tenant_id
user_id
case_id
document_id
```

Never trust tenant identifiers from the client.

Resolve authorization server-side.

------------------------------------------------------------------------

# 43. Audit Trail

Every important action should create an immutable audit event.

Example:

``` json
{
  "event": "TAX_FACT_UPDATED",
  "caseId": "...",
  "field": "gross_salary",
  "oldValue": 1800000,
  "newValue": 1842500,
  "reason": "USER_CONFIRMATION",
  "actor": "USER",
  "timestamp": "..."
}
```

Also track:

``` text
document uploaded
document classified
fact extracted
fact changed
question answered
calculation generated
ITR generated
validation performed
user approved
submission attempted
submission succeeded
acknowledgement received
```

------------------------------------------------------------------------

# 44. State Machine

Tax filing cases should use an explicit state machine.

``` text
CREATED
  ↓
DOCUMENTS_UPLOADED
  ↓
PROCESSING
  ↓
EXTRACTION_COMPLETE
  ↓
RECONCILIATION
  ↓
QUESTIONS_REQUIRED
  ↓
READY_FOR_CALCULATION
  ↓
CALCULATED
  ↓
ITR_GENERATED
  ↓
VALIDATED
  ↓
AWAITING_USER_APPROVAL
  ↓
APPROVED
  ↓
SUBMISSION_IN_PROGRESS
  ↓
SUBMITTED
  ↓
VERIFICATION_REQUIRED
  ↓
VERIFIED
  ↓
COMPLETED
```

Failure states:

``` text
EXTRACTION_FAILED
VALIDATION_FAILED
CONFLICT_REQUIRES_REVIEW
SUBMISSION_FAILED
VERIFICATION_FAILED
```

------------------------------------------------------------------------

# 45. Idempotency

Filing operations must be idempotent.

Never accidentally submit the same return twice because of:

-   Network retry
-   Worker restart
-   Queue redelivery
-   API timeout

Use:

``` text
caseId
submissionVersion
idempotencyKey
providerReference
```

------------------------------------------------------------------------

# 46. Observability

Track:

``` text
Document processing latency
OCR latency
LLM latency
LLM token usage
Model confidence
Extraction accuracy
Human review rate
Question rate
Tax calculation failures
ITR validation failures
Submission failures
```

Business metrics:

``` text
Upload → completed filing conversion
Average documents per case
Average questions per case
Human review percentage
Automatic completion percentage
Cost per filing
Time per filing
```

------------------------------------------------------------------------

# 47. Cost Optimization

Use models selectively.

Do NOT send every operation to the most expensive model.

Example:

``` text
Document classification
→ small model

Basic extraction
→ local / small fine-tuned model

Complex document
→ stronger model

Tax reasoning
→ stronger model + retrieval

Simple calculations
→ code

ITR mapping
→ deterministic compiler
```

------------------------------------------------------------------------

# 48. Caching

Cache safe deterministic results.

Examples:

-   Document hash → classification
-   Document hash → OCR
-   Same document → extraction
-   Rule retrieval
-   Static tax-rule references

Never cache across users without strict tenant/data isolation.

------------------------------------------------------------------------

# 49. Duplicate Document Detection

Users will upload:

``` text
Form16.pdf
Form16_final.pdf
Form16_latest.pdf
```

Compute:

``` text
SHA-256
+
document fingerprint
+
semantic similarity
```

Warn about duplicates.

Do not double-count income.

------------------------------------------------------------------------

# 50. Document Reconciliation

If the same income appears in multiple documents:

``` text
Form 16
AIS
26AS
```

the system must understand that these are related records rather than
automatically summing them.

Create explicit source relationships.

``` text
Income Record
  ├── Form 16 evidence
  ├── AIS evidence
  └── 26AS evidence
```

------------------------------------------------------------------------

# 51. Explainability

Every important number shown to the user should support:

``` text
Where did this number come from?
```

Example:

``` text
Gross Salary
₹18,42,500

Source:
Form 16
Page 1

Also found in:
AIS

Status:
Reconciled ✓
```

This dramatically increases trust.

------------------------------------------------------------------------

# 52. Recommended V1 UX

## Screen 1

Upload documents.

## Screen 2

AI processing.

## Screen 3

Financial summary.

``` text
Income
Deductions
Taxes
Capital gains
TDS
```

## Screen 4

Questions.

Only unresolved information.

## Screen 5

Tax calculation.

## Screen 6

ITR preview.

## Screen 7

Final review.

## Screen 8

Approve and file.

------------------------------------------------------------------------

# 53. Human Review Dashboard

Reviewer dashboard:

``` text
Cases
├── High confidence
├── Needs clarification
├── Conflicting documents
├── Complex tax
├── Failed validation
└── Filing failed
```

For each case:

``` text
Taxpayer
Assessment year
ITR form
Confidence
Missing facts
Conflicts
Tax amount
Review status
```

------------------------------------------------------------------------

# 54. Development Phases

## Phase 0 --- Feasibility

Tasks:

-   Confirm current ERI/API requirements
-   Understand official filing API access
-   Collect current ITR schemas
-   Collect validation rules
-   Define legal/compliance requirements
-   Decide target assessment year

Deliverable:

``` text
Technical + regulatory feasibility document
```

------------------------------------------------------------------------

## Phase 1 --- Tax Domain Foundation

Build:

-   Canonical tax model
-   Document model
-   Evidence model
-   Assessment-year model
-   Tax-rule repository
-   ITR schema repository

Deliverable:

``` text
Canonical tax domain
```

------------------------------------------------------------------------

## Phase 2 --- Deterministic Tax Engine

Build:

-   Income calculations
-   Deductions
-   Tax slabs
-   Rebate
-   Cess
-   TDS
-   Refund/payable
-   Assessment-year rules

Deliverable:

``` text
Verified tax calculation engine
```

No AI required yet.

------------------------------------------------------------------------

## Phase 3 --- Document Pipeline

Build:

-   Upload
-   OCR
-   Classification
-   Extraction
-   Evidence
-   Confidence
-   Document storage

Deliverable:

``` text
Documents → canonical tax facts
```

------------------------------------------------------------------------

## Phase 4 --- Reconciliation

Build:

-   Form 16 vs AIS
-   AIS vs 26AS
-   Duplicate detection
-   Conflict detection
-   Evidence coverage

Deliverable:

``` text
Trusted Tax Case
```

------------------------------------------------------------------------

## Phase 5 --- AI Fine-Tuning

Only now use Soup.

Build:

-   Gold dataset
-   Training pipeline
-   LoRA experiments
-   Evaluation
-   Model registry
-   Inference service

Deliverable:

``` text
tax-domain extraction model
```

------------------------------------------------------------------------

## Phase 6 --- ITR Compiler

Build:

-   ITR eligibility
-   ITR mapping
-   Schema generation
-   Validation
-   Error explanation

Deliverable:

``` text
Canonical Tax Model → valid ITR
```

------------------------------------------------------------------------

## Phase 7 --- User Review

Build:

-   Tax summary
-   Questions
-   Evidence viewer
-   ITR review
-   Approval workflow

Deliverable:

``` text
User-approved return
```

------------------------------------------------------------------------

## Phase 8 --- Filing Integration

Build:

-   ERI integration
-   Prefill
-   Validation
-   Submission
-   e-Verification
-   Acknowledgement

Deliverable:

``` text
End-to-end filing
```

------------------------------------------------------------------------

# 55. Recommended First Milestone

Do NOT start with:

``` text
Train model
```

Start with:

``` text
100 real/anonymized cases
        ↓
Canonical Tax Model
        ↓
Deterministic calculation
        ↓
Expected ITR
```

Then measure where the errors actually occur.

Example:

``` text
Document OCR       2%
Extraction          5%
Reconciliation     1%
Tax rules          0.5%
ITR mapping         1%
User input          2%
```

Then invest AI effort where it actually matters.

------------------------------------------------------------------------

# 56. MVP Definition

V1 is complete when:

``` text
User
  ↓
uploads Form 16 + AIS + 26AS
  ↓
system extracts facts
  ↓
system shows evidence
  ↓
system detects conflicts
  ↓
user answers unresolved questions
  ↓
deterministic tax engine calculates
  ↓
ITR-1 / ITR-2 selected
  ↓
ITR generated
  ↓
all validations pass
  ↓
user approves
  ↓
return is ready for official filing
```

Only after this works reliably should automatic filing be enabled.

------------------------------------------------------------------------

# 57. Production Readiness Gates

Before allowing automatic filing:

``` text
[ ] Critical extraction accuracy benchmark passed
[ ] Critical amount exact-match benchmark passed
[ ] Tax engine independently verified
[ ] ITR schema validation = 100% on golden set
[ ] No unresolved material conflicts
[ ] 100% material evidence coverage
[ ] Official validation tested
[ ] User approval implemented
[ ] Audit logging implemented
[ ] Security review completed
[ ] Privacy/compliance review completed
[ ] Disaster recovery tested
[ ] Idempotency tested
[ ] Model regression tests passed
[ ] Assessment-year rules versioned
```

------------------------------------------------------------------------

# 58. Non-Negotiable Engineering Rules

1.  Never trust raw LLM output.
2.  Never let the LLM directly calculate final tax.
3.  Never let the LLM directly choose a filing form without
    deterministic validation.
4.  Never submit without explicit user approval.
5.  Never silently resolve conflicting financial data.
6.  Never store important facts without provenance.
7.  Never mix assessment-year rules.
8.  Never deploy a model without regression evaluation.
9.  Never use production taxpayer data for training without explicit
    legal/compliance approval.
10. Never rely exclusively on model confidence.
11. Never use browser automation when an official API is available and
    authorized.
12. Never let a failed validation be bypassed silently.
13. Every filing must be reproducible from its versioned inputs and
    rules.
14. Every material number must be explainable.
15. When uncertain, abstain and ask.

------------------------------------------------------------------------

# 59. Definition of "Zero Hallucination"

Do NOT define success as:

> "The LLM never hallucinates."

Define success as:

> "No unsupported AI-generated fact can reach the final submitted tax
> return."

That means:

``` text
LLM hallucination
      ↓
Evidence check
      ↓
Rejected
```

or:

``` text
LLM uncertainty
      ↓
Human question
      ↓
Verified fact
```

or:

``` text
LLM candidate
      ↓
Deterministic validation
      ↓
Accepted only if valid
```

This is the core safety architecture.

------------------------------------------------------------------------

# 60. Cursor / AI Coding Agent Instructions

When an AI coding agent opens this repository, it should treat this
document as the high-level product architecture.

The agent MUST:

1.  Read this document before implementing major features.
2.  Preserve the separation between AI, tax engine, evidence,
    validation, and filing.
3.  Never bypass validation for convenience.
4.  Never put business-critical tax calculations inside LLM prompts.
5.  Never directly trust model-generated financial values.
6.  Add tests for every tax-rule change.
7.  Version assessment-year rules.
8.  Add provenance to extracted facts.
9.  Maintain deterministic behavior for tax calculations.
10. Prefer small composable modules over large AI-driven functions.
11. Never introduce a new dependency without considering security,
    licensing, cost, and maintenance.
12. Never expose taxpayer PII in logs.
13. Treat external filing APIs as untrusted boundaries.
14. Make submission operations idempotent.
15. Add regression tests whenever model prompts, models, schemas, or tax
    rules change.
16. Prefer official Income Tax Department sources for tax and filing
    rules.
17. Ask for clarification when requirements conflict with the safety
    architecture.
18. Never weaken a safety gate merely to make a test or workflow pass.
19. Keep AI outputs behind explicit typed contracts.
20. Preserve auditability for every material tax decision.

------------------------------------------------------------------------

# 61. Suggested Initial Cursor Task Order

Give the coding agent tasks in this order.

### Task 1

Create the repository structure and domain boundaries.

### Task 2

Implement the canonical TaxCase / TaxFact / Evidence models.

### Task 3

Implement assessment-year versioning.

### Task 4

Implement the deterministic tax engine.

### Task 5

Build comprehensive tax-engine tests.

### Task 6

Implement document ingestion and storage.

### Task 7

Implement document classification and extraction contracts.

### Task 8

Implement evidence and provenance.

### Task 9

Implement reconciliation.

### Task 10

Build the golden evaluation dataset format.

### Task 11

Implement ITR eligibility and schema mapping.

### Task 12

Implement ITR validation.

### Task 13

Implement AI inference service.

### Task 14

Add Soup training pipeline.

### Task 15

Fine-tune the extraction model.

### Task 16

Build the user review flow.

### Task 17

Build final filing safety gates.

### Task 18

Integrate official filing APIs / ERI flow after access and compliance
requirements are confirmed.

------------------------------------------------------------------------

# 62. First Technical Objective

The first end-to-end technical proof should be:

``` text
Form 16
+
AIS
+
26AS
        ↓
Document extraction
        ↓
Evidence-backed canonical TaxCase
        ↓
Reconciliation
        ↓
Deterministic tax calculation
        ↓
ITR-1 / ITR-2 candidate
        ↓
Schema validation
        ↓
Human-readable tax summary
```

Do this before building automatic filing.

If this pipeline is reliable, the remaining system becomes an
engineering and integration problem rather than an uncontrolled AI
problem.

------------------------------------------------------------------------

# 63. Long-Term Architecture

The mature system should look like:

``` text
                   ┌─────────────────┐
                   │    CUSTOMER     │
                   └────────┬────────┘
                            │
                            ▼
                 ┌─────────────────────┐
                 │ Document Intake     │
                 └──────────┬──────────┘
                            │
                            ▼
                 ┌─────────────────────┐
                 │ Document AI         │
                 └──────────┬──────────┘
                            │
                            ▼
                 ┌─────────────────────┐
                 │ Evidence Graph      │
                 └──────────┬──────────┘
                            │
                            ▼
                 ┌─────────────────────┐
                 │ Canonical Tax Model │
                 └──────────┬──────────┘
                            │
                 ┌──────────┴──────────┐
                 │                     │
                 ▼                     ▼
        ┌────────────────┐    ┌─────────────────┐
        │ Reconciliation │    │ User Questions  │
        └───────┬────────┘    └────────┬────────┘
                │                      │
                └──────────┬───────────┘
                           ▼
                 ┌─────────────────────┐
                 │ Deterministic Tax   │
                 │ Engine              │
                 └──────────┬──────────┘
                            │
                            ▼
                 ┌─────────────────────┐
                 │ ITR Compiler        │
                 └──────────┬──────────┘
                            │
                            ▼
                 ┌─────────────────────┐
                 │ Safety Gates        │
                 └──────────┬──────────┘
                            │
                            ▼
                 ┌─────────────────────┐
                 │ CUSTOMER APPROVAL   │
                 └──────────┬──────────┘
                            │
                            ▼
                 ┌─────────────────────┐
                 │ ERI / ITD API       │
                 └──────────┬──────────┘
                            │
                            ▼
                 ┌─────────────────────┐
                 │ ACKNOWLEDGEMENT     │
                 └─────────────────────┘
```

------------------------------------------------------------------------

# 64. Final Product Principle

The product should feel like:

> **"Upload your financial documents. We'll understand them, reconcile
> them, calculate your tax, show you exactly where every number came
> from, ask only what we don't know, and prepare the return for your
> approval."**

Not:

> **"Ask an AI to file your taxes."**

The first architecture can become a trustworthy tax product.

The second is fundamentally unsafe.
