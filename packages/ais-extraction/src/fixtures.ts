export const SYNTHETIC_AIS_PAGES: string[] = [
  [
    "Annual Information Statement (AIS)",
    "Assessment Year 2026-27",
    "Information category: Salary",
    "Salary / employment income ........ 12,00,000",
    "Employer: Synthetic Employer TAN AAAA12345B",
    "TDS on salary ..................... 1,20,000",
  ].join("\n"),
];

export const SYNTHETIC_AIS_TITLE_ONLY: string[] = ["Annual Information Statement"];

export const SYNTHETIC_AIS_MISSING_AMOUNTS: string[] = [
  [
    "Annual Information Statement (AIS)",
    "Assessment Year 2026-27",
    "Information category: Salary",
    "Employer: Synthetic Employer",
  ].join("\n"),
];

export const SYNTHETIC_AIS_WITH_INTEREST: string[] = [
  [
    "Annual Information Statement (AIS)",
    "Assessment Year 2026-27",
    "Information category: Salary",
    "Salary / employment income ........ 12,00,000",
    "TDS on salary ..................... 1,20,000",
    "Information category: Interest",
    "Savings interest .................. 50,000",
    "Information category: Dividend",
    "Dividend income ................... 10,000",
  ].join("\n"),
];

export const SYNTHETIC_AIS_TWO_SALARIES: string[] = [
  [
    "Annual Information Statement (AIS)",
    "Assessment Year 2026-27",
    "Salary / employment income ........ 6,00,000",
    "Employer: Employer One TAN AAAA12345B",
    "TDS on salary ..................... 60,000",
    "Salary / employment income ........ 6,00,000",
    "Employer: Employer Two TAN BBBB12345C",
    "TDS on salary ..................... 60,000",
  ].join("\n"),
];

export const SYNTHETIC_AIS_FY_ONLY: string[] = [
  [
    "Annual Information Statement (AIS)",
    "Financial Year 2025-26",
    "Information category: Salary",
    "Reported amount ........ 5,00,000",
  ].join("\n"),
];

export const SYNTHETIC_FORM16_PAGES: string[] = [
  [
    "FORM 16",
    "Certificate under section 203 of the Income-tax Act, 1961",
    "Gross Salary ................ 12,00,000",
  ].join("\n"),
];

export const SYNTHETIC_FORM26AS_PAGES: string[] = [
  ["Form 26AS", "Tax Credit Statement", "Total tax deducted ........ 50,000"].join("\n"),
];

export const SYNTHETIC_NOISE_PAGES: string[] = ["Invoice #4821 for office supplies."];

export const SYNTHETIC_EMPTY_PAGES: string[] = ["", "   "];

export const SYNTHETIC_MALFORMED_PAGES: string[] = [
  "%PDF-1.4\0\0\uFFFD<< /Type /Catalog >> stream\x00\x01\x02 binary-garbage",
];

export const SYNTHETIC_PASSWORD_PAGES: string[] = [
  "Annual Information Statement (AIS)\nThis file is password protected.",
];

export const SYNTHETIC_CONFLICTING_TITLES: string[] = [
  ["FORM 16", "Annual Information Statement (AIS)", "Reported amount ........ 1,00,000"].join("\n"),
];

export const SYNTHETIC_AIS_JSON = JSON.stringify({
  title: "Annual Information Statement",
  assessmentYear: "2026-27",
  rows: [
    {
      section: "salary",
      label: "Salary / employment income",
      amount: "12,00,000",
      employer: "Synthetic Employer",
      tan: "AAAA12345B",
    },
    { section: "tds", label: "TDS on salary", amount: "1,20,000", tan: "AAAA12345B" },
    { section: "interest", label: "Savings interest", amount: "50,000" },
  ],
});

export const SYNTHETIC_AIS_CSV = [
  "section,label,amount,employer,tan",
  'salary,Salary / employment income,"12,00,000",Synthetic Employer,AAAA12345B',
  'tds,TDS on salary,"1,20,000",,AAAA12345B',
  'interest,Savings interest,"50,000",,',
].join("\n");

export const SYNTHETIC_MALFORMED_JSON = "{ title: not-json";
