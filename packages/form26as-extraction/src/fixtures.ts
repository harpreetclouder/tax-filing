export const SYNTHETIC_FORM26AS_PAGES: string[] = [
  [
    "Form 26AS",
    "Tax Credit Statement",
    "Assessment Year 2026-27",
    "TDS on salary ........ 50,000",
    "Deductor: Synthetic Deductor TAN AAAA12345B",
  ].join("\n"),
];

export const SYNTHETIC_FORM26AS_TITLE_ONLY: string[] = ["Form 26AS"];

export const SYNTHETIC_FORM26AS_TWO_ROWS: string[] = [
  [
    "Form 26AS",
    "Tax Credit Statement",
    "Assessment Year 2026-27",
    "Part A",
    "TDS on salary ........ 30,000",
    "Deductor: Employer One TAN AAAA12345B",
    "Part B",
    "TDS on interest ...... 20,000",
    "Deductor: Bank One TAN BBBB12345C",
    "Total tax deducted ........ 50,000",
  ].join("\n"),
];

export const SYNTHETIC_FORM26AS_TOTAL_ONLY: string[] = [
  [
    "Form 26AS",
    "Tax Credit Statement",
    "Assessment Year 2026-27",
    "Total tax deducted ........ 50,000",
  ].join("\n"),
];

export const SYNTHETIC_FORM26AS_MISSING_TDS: string[] = [
  ["Form 26AS", "Tax Credit Statement", "Assessment Year 2026-27", "Deductor: Synthetic Deductor"].join(
    "\n",
  ),
];

export const SYNTHETIC_FORM26AS_ZERO_TDS: string[] = [
  ["Form 26AS", "Tax Credit Statement", "Assessment Year 2026-27", "TDS on salary ........ 0"].join("\n"),
];

export const SYNTHETIC_FORM26AS_TAN_ONLY: string[] = [
  [
    "Form 26AS",
    "Tax Credit Statement",
    "Assessment Year 2026-27",
    "Deductor: Synthetic Deductor TAN AAAA12345B",
  ].join("\n"),
];

export const SYNTHETIC_FORM26AS_WITH_TCS: string[] = [
  [
    "Form 26AS",
    "Tax Credit Statement",
    "Assessment Year 2026-27",
    "TDS on salary ........ 40,000",
    "TCS ........ 5,000",
    "Challan ........ 2,000",
    "Advance tax ........ 1,000",
  ].join("\n"),
];

export const SYNTHETIC_FORM16_PAGES: string[] = [
  ["FORM 16", "Certificate under section 203", "Gross Salary ................ 12,00,000"].join("\n"),
];

export const SYNTHETIC_AIS_PAGES: string[] = [
  ["Annual Information Statement (AIS)", "Information category: Salary", "Reported amount ........ 5,00,000"].join(
    "\n",
  ),
];

export const SYNTHETIC_NOISE_PAGES: string[] = ["Invoice #4821 for office supplies."];

export const SYNTHETIC_EMPTY_PAGES: string[] = ["", "   "];

export const SYNTHETIC_MALFORMED_PAGES: string[] = [
  "%PDF-1.4\0\0\uFFFD<< /Type /Catalog >> stream\x00\x01\x02 binary-garbage",
];

export const SYNTHETIC_CONFLICTING_TITLES: string[] = [
  ["FORM 16", "Form 26AS", "Tax Credit Statement"].join("\n"),
];
