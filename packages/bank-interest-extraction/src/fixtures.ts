export const SYNTHETIC_INTEREST_PAGES: string[] = [
  [
    "Interest Certificate",
    "Account XXXX1234",
    "Interest credited ........ 50,000",
    "Assessment Year 2026-27",
  ].join("\n"),
];

export const SYNTHETIC_INTEREST_CSV = ["label,amount", "Interest credited,50000"].join("\n");

export const SYNTHETIC_STATEMENT_NO_INTEREST: string[] = [
  ["Bank Statement", "Opening balance ........ 1,00,000", "Salary credit ........ 80,000"].join("\n"),
];

export const SYNTHETIC_FORM16_PAGES: string[] = [
  ["FORM 16", "Gross Salary ................ 12,00,000"].join("\n"),
];
