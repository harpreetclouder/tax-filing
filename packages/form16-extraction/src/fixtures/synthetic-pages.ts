/**
 * Synthetic Form 16 page text for classification / extraction tests.
 * No real PAN, Aadhaar, employer TAN, or taxpayer names.
 */
export const SYNTHETIC_FORM16_PAGES: string[] = [
  [
    "FORM 16",
    "Certificate under section 203 of the Income-tax Act, 1961",
    "Part A",
    "Employer: [redacted employer]",
    "Employee: [redacted]",
  ].join("\n"),
  [
    "Part B",
    "Gross Salary ................ 12,00,000",
    "Tax deducted at source (TDS) .... 1,20,000",
    "Assessment Year 2026-27",
  ].join("\n"),
];

/** Form 16 with component lines but no labeled Gross Salary total — must not sum. */
export const SYNTHETIC_FORM16_COMPONENTS_ONLY: string[] = [
  [
    "FORM 16",
    "Certificate under section 203 of the Income-tax Act, 1961",
    "Part A",
    "Employer: [redacted employer]",
  ].join("\n"),
  [
    "Part B",
    "Basic Salary ................ 8,00,000",
    "House Rent Allowance ........ 2,00,000",
    "Tax deducted at source (TDS) .... 90,000",
    "Assessment Year 2026-27",
  ].join("\n"),
];

/** Form 16 missing salary and TDS labels. */
export const SYNTHETIC_FORM16_MISSING_AMOUNTS: string[] = [
  [
    "FORM 16",
    "Certificate under section 203 of the Income-tax Act, 1961",
    "Part A",
    "Employer: [redacted employer]",
    "Part B",
    "Assessment Year 2026-27",
  ].join("\n"),
];

export const SYNTHETIC_AIS_PAGES: string[] = [
  [
    "Annual Information Statement (AIS)",
    "Financial Year 2025-26",
    "Information category: Salary",
    "Reported amount ........ 5,00,000",
  ].join("\n"),
];

export const SYNTHETIC_FORM26AS_PAGES: string[] = [
  [
    "Form 26AS",
    "Tax Credit Statement",
    "TDS on salary",
    "Total tax deducted ........ 50,000",
  ].join("\n"),
];

export const SYNTHETIC_NOISE_PAGES: string[] = [
  "Invoice #4821 for office supplies. Thank you for your business.",
];

/** Empty / blank pages — unusable document. */
export const SYNTHETIC_EMPTY_PAGES: string[] = ["", "   ", "\n\n"];

/**
 * Malformed / non-text payload represented as page text (synthetic).
 * Not a real PDF byte stream — simulates unreadable OCR / garbage.
 */
export const SYNTHETIC_MALFORMED_PAGES: string[] = [
  "%PDF-1.4\0\0\uFFFD<< /Type /Catalog >> stream\x00\x01\x02 binary-garbage",
];

/** Conflicting document titles — do not guess Form 16. */
export const SYNTHETIC_CONFLICTING_TITLES: string[] = [
  [
    "FORM 16",
    "Annual Information Statement (AIS)",
    "Reported amount ........ 1,00,000",
  ].join("\n"),
];
