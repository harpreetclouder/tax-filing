import { reject } from "./errors.js";

export const EMPLOYER_CATEGORIES = [
  "CGOV",
  "SGOV",
  "PSU",
  "PE",
  "PESG",
  "PEPS",
  "PEO",
  "OTH",
  "NA",
] as const;
export type EmployerCategory = (typeof EMPLOYER_CATEGORIES)[number];

export const IDENTITY_STATES = ["INCOMPLETE", "NEEDS_REVIEW", "ACCEPTED"] as const;
export type IdentityState = (typeof IDENTITY_STATES)[number];

export const ACCOUNT_TYPES = ["SB", "CA", "CC", "OD", "NRO", "OTH"] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

export const INDIA_COUNTRY_CODE = "91";

const EMPLOYER_CATEGORY_SET = new Set<string>(EMPLOYER_CATEGORIES);
const ACCOUNT_TYPE_SET = new Set<string>(ACCOUNT_TYPES);

const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const ISO_DATE_RE = /^([12]\d{3}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01]))$/;
const DOB_MAX = "2026-03-31";
const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const ACCOUNT_RE =
  /^[a-zA-Z0-9]([/-]?(((\d*[1-9]\d*)*[a-zA-Z/-])|(\d*[1-9]\d*[a-zA-Z]*))+)*[0-9]*$/;
const EMAIL_RE =
  /^([.a-zA-Z0-9_\-])+@([a-zA-Z0-9_\-])+(([a-zA-Z0-9_\-])*\.([a-zA-Z0-9_\-])+)+$/;
const MOBILE_RE = /^[1-9][0-9]{9}$|^[1-9][0-9]{4,9}$/;
const COUNTRY_CALLING_RE = /^[0-9]{1,5}$/;

export type AssesseeNameInput = {
  firstName?: string;
  middleName?: string;
  surNameOrOrgName: string;
};

export type IdentityAddress = {
  ResidenceNo: string;
  LocalityOrArea: string;
  CityOrTownOrDistrict: string;
  StateCode: string;
  CountryCode: string;
  CountryCodeMobile: number;
  MobileNo: number;
  EmailAddress: string;
};

export type TaxpayerIdentity = {
  caseId: string;
  pan: string;
  assesseeName: AssesseeNameInput;
  dob: string;
  address: IdentityAddress;
  secondaryAdd: "Y" | "N";
  employerCategory: EmployerCategory;
  state: IdentityState;
};

export type RefundBankRow = {
  ifscCode: string;
  bankName: string;
  bankAccountNo: string;
  accountType: AccountType;
  useForRefund: boolean;
};

export type RefundBankAccount = {
  rows: readonly RefundBankRow[];
};

export type ItrVerification = {
  fatherName: string;
  place: string;
};

function nonEmpty(value: string, max: number): boolean {
  return typeof value === "string" && value.trim().length > 0 && value.length <= max;
}

export function assertIdentity(
  identity: TaxpayerIdentity | undefined,
  caseId: string,
): asserts identity is TaxpayerIdentity {
  if (identity === undefined) {
    reject("INCOMPLETE_IDENTITY", "compile requires ACCEPTED identity");
  }
  if ("aadhaar" in identity || "aadhaarCardNo" in identity || "AadhaarCardNo" in identity) {
    reject("AADHAAR_FORBIDDEN", "identity must not include Aadhaar");
  }
  if (identity.state !== "ACCEPTED") {
    reject("IDENTITY_NOT_ACCEPTED", "identity must be ACCEPTED");
  }
  if (identity.caseId !== caseId) {
    reject("CASE_ID_MISMATCH", "identity caseId must match the case");
  }
  if (!PAN_RE.test(identity.pan)) {
    reject("IDENTITY_INVALID", "PAN format is invalid");
  }
  if (!ISO_DATE_RE.test(identity.dob) || identity.dob > DOB_MAX) {
    reject("IDENTITY_INVALID", "DOB must be YYYY-MM-DD on or before 2026-03-31");
  }
  if (!nonEmpty(identity.assesseeName.surNameOrOrgName, 75)) {
    reject("IDENTITY_INVALID", "surname is required");
  }
  if (identity.assesseeName.firstName !== undefined && !nonEmpty(identity.assesseeName.firstName, 25)) {
    reject("IDENTITY_INVALID", "first name is invalid");
  }
  if (identity.assesseeName.middleName !== undefined && !nonEmpty(identity.assesseeName.middleName, 25)) {
    reject("IDENTITY_INVALID", "middle name is invalid");
  }
  if (identity.secondaryAdd !== "Y" && identity.secondaryAdd !== "N") {
    reject("IDENTITY_INVALID", "SecondaryAdd must be Y or N");
  }
  if (!EMPLOYER_CATEGORY_SET.has(identity.employerCategory)) {
    reject("IDENTITY_INVALID", "EmployerCategory is invalid");
  }

  const address = identity.address;
  if (address === undefined) {
    reject("INCOMPLETE_IDENTITY", "identity address is required");
  }
  if (
    !nonEmpty(address.ResidenceNo, 50) ||
    !nonEmpty(address.LocalityOrArea, 50) ||
    !nonEmpty(address.CityOrTownOrDistrict, 50) ||
    !nonEmpty(address.StateCode, 2) ||
    address.CountryCode !== INDIA_COUNTRY_CODE
  ) {
    reject("INCOMPLETE_IDENTITY", "identity address is incomplete");
  }
  if (
    typeof address.CountryCodeMobile !== "number" ||
    !Number.isInteger(address.CountryCodeMobile) ||
    !COUNTRY_CALLING_RE.test(String(address.CountryCodeMobile))
  ) {
    reject("INCOMPLETE_IDENTITY", "CountryCodeMobile is required");
  }
  if (
    typeof address.MobileNo !== "number" ||
    !Number.isInteger(address.MobileNo) ||
    !MOBILE_RE.test(String(address.MobileNo))
  ) {
    reject("INCOMPLETE_IDENTITY", "MobileNo is required");
  }
  if (!EMAIL_RE.test(address.EmailAddress) || address.EmailAddress.length > 125) {
    reject("IDENTITY_INVALID", "EmailAddress is invalid");
  }
}

export function assertRefund(refund: RefundBankAccount | undefined): asserts refund is RefundBankAccount {
  if (refund === undefined || !Array.isArray(refund.rows) || refund.rows.length < 1) {
    reject("INCOMPLETE_REFUND", "compile requires at least one refund bank row");
  }
  const flagged = refund.rows.filter((row) => row.useForRefund === true);
  if (flagged.length !== 1) {
    reject("REFUND_FLAG", "exactly one refund row must have useForRefund true");
  }
  for (const row of refund.rows) {
    if (!IFSC_RE.test(row.ifscCode)) {
      reject("REFUND_INVALID", "IFSC format is invalid");
    }
    if (!nonEmpty(row.bankName, 125)) {
      reject("REFUND_INVALID", "bank name is required");
    }
    if (
      !ACCOUNT_RE.test(row.bankAccountNo) ||
      !/[1-9]/.test(row.bankAccountNo) ||
      !/[0-9]$/.test(row.bankAccountNo) ||
      row.bankAccountNo.length > 20
    ) {
      reject("REFUND_INVALID", "account number format is invalid");
    }
    if (!ACCOUNT_TYPE_SET.has(row.accountType)) {
      reject("REFUND_INVALID", "account type is invalid");
    }
  }
}

export function assertVerification(
  verification: ItrVerification | undefined,
): asserts verification is ItrVerification {
  if (verification === undefined) {
    reject("INCOMPLETE_VERIFICATION", "compile requires verification");
  }
  if (!nonEmpty(verification.fatherName, 125) || !nonEmpty(verification.place, 50)) {
    reject("INCOMPLETE_VERIFICATION", "verification requires fatherName and place");
  }
}

export function assertJsonCreationDate(value: string | undefined): asserts value is string {
  if (value === undefined || !ISO_DATE_RE.test(value)) {
    reject("JSON_CREATION_DATE", "jsonCreationDate must be YYYY-MM-DD");
  }
}
