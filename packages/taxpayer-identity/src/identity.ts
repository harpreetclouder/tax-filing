import { createEvidence, type Evidence } from "@tax-platform/evidence";
import {
  EMPLOYER_CATEGORIES,
  INDIA_COUNTRY_CODE,
  type EmployerCategory,
  type IdentityAddress,
  type TaxpayerIdentity,
} from "@tax-platform/itr-compiler";
import { reject } from "./errors.js";

export const IDENTITY_STATES = ["INCOMPLETE", "NEEDS_REVIEW", "ACCEPTED", "SUPERSEDED"] as const;
export type IdentityRecordState = (typeof IDENTITY_STATES)[number];

export const ADDRESS_REQUIRED_KEYS = [
  "ResidenceNo",
  "LocalityOrArea",
  "CityOrTownOrDistrict",
  "StateCode",
  "CountryCode",
  "CountryCodeMobile",
  "MobileNo",
  "EmailAddress",
] as const;

export const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
export const ISO_DATE_RE = /^([12]\d{3}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01]))$/;
export const DOB_MAX = "2026-03-31";
const EMAIL_RE =
  /^([.a-zA-Z0-9_\-])+@([a-zA-Z0-9_\-])+(([a-zA-Z0-9_\-])*\.([a-zA-Z0-9_\-])+)+$/;
const MOBILE_RE = /^[1-9][0-9]{9}$|^[1-9][0-9]{4,9}$/;
const EMPLOYER_SET = new Set<string>(EMPLOYER_CATEGORIES);

export type IdentitySource = "USER_ENTRY" | "EXTRACTION";

export type AssesseeNameInput = {
  firstName?: string;
  middleName?: string;
  surNameOrOrgName?: string;
};

export type TaxpayerIdentityRecord = {
  caseId: string;
  pan?: string;
  assesseeName?: AssesseeNameInput;
  dob?: string;
  address?: Partial<IdentityAddress>;
  secondaryAdd?: "Y" | "N";
  employerCategory?: EmployerCategory;
  state: IdentityRecordState;
  source: IdentitySource;
  evidence: Evidence[];
};

export type CreateTaxpayerIdentityInput = {
  caseId: string;
  pan?: string;
  assesseeName?: AssesseeNameInput;
  dob?: string;
  address?: Partial<IdentityAddress>;
  secondaryAdd?: "Y" | "N";
  employerCategory?: EmployerCategory;
  source?: IdentitySource;
  accept?: boolean;
};

function assertNoAadhaar(input: object): void {
  if ("aadhaar" in input || "aadhaarCardNo" in input || "AadhaarCardNo" in input) {
    reject("AADHAAR_FORBIDDEN", "identity must not include Aadhaar");
  }
}

function addressComplete(address: Partial<IdentityAddress> | undefined): address is IdentityAddress {
  if (address === undefined) {
    return false;
  }
  return (
    typeof address.ResidenceNo === "string" &&
    address.ResidenceNo.trim().length > 0 &&
    typeof address.LocalityOrArea === "string" &&
    address.LocalityOrArea.trim().length > 0 &&
    typeof address.CityOrTownOrDistrict === "string" &&
    address.CityOrTownOrDistrict.trim().length > 0 &&
    typeof address.StateCode === "string" &&
    address.StateCode.length > 0 &&
    address.CountryCode === INDIA_COUNTRY_CODE &&
    typeof address.CountryCodeMobile === "number" &&
    MOBILE_RE.test(String(address.MobileNo)) &&
    typeof address.EmailAddress === "string" &&
    EMAIL_RE.test(address.EmailAddress)
  );
}

function isComplete(input: CreateTaxpayerIdentityInput): boolean {
  return (
    typeof input.pan === "string" &&
    PAN_RE.test(input.pan) &&
    typeof input.dob === "string" &&
    ISO_DATE_RE.test(input.dob) &&
    input.dob <= DOB_MAX &&
    typeof input.assesseeName?.surNameOrOrgName === "string" &&
    input.assesseeName.surNameOrOrgName.trim().length > 0 &&
    (input.secondaryAdd === "Y" || input.secondaryAdd === "N") &&
    input.secondaryAdd === "N" &&
    typeof input.employerCategory === "string" &&
    EMPLOYER_SET.has(input.employerCategory) &&
    addressComplete(input.address)
  );
}

export function createTaxpayerIdentity(input: CreateTaxpayerIdentityInput): TaxpayerIdentityRecord {
  assertNoAadhaar(input);
  if (typeof input.caseId !== "string" || input.caseId.length === 0) {
    reject("CASE_ID", "TaxpayerIdentity requires caseId");
  }
  if (input.pan !== undefined && !PAN_RE.test(input.pan)) {
    reject("PAN_FORMAT", "PAN format is invalid");
  }
  if (input.dob !== undefined && (!ISO_DATE_RE.test(input.dob) || input.dob > DOB_MAX)) {
    reject("DOB_INVALID", "DOB must be YYYY-MM-DD on or before 2026-03-31");
  }
  if (input.employerCategory !== undefined && !EMPLOYER_SET.has(input.employerCategory)) {
    reject("EMPLOYER_CATEGORY", "EmployerCategory is invalid");
  }
  if (input.secondaryAdd !== undefined && input.secondaryAdd !== "Y" && input.secondaryAdd !== "N") {
    reject("SECONDARY_ADD", "SecondaryAdd must be Y or N");
  }

  const source = input.source ?? "USER_ENTRY";
  const complete = isComplete(input);
  if (input.accept === true && source !== "USER_ENTRY") {
    reject("IDENTITY_NOT_USER_ENTRY", "extraction cannot ACCEPTED identity");
  }
  if (input.accept === true && !complete) {
    reject("INCOMPLETE_IDENTITY", "cannot accept incomplete identity");
  }

  const evidence =
    source === "USER_ENTRY"
      ? [
          createEvidence({
            caseId: input.caseId,
            documentId: `user-entry:${input.caseId}`,
            method: "user",
            locator: { locatorKind: "USER_ENTRY" },
          }),
        ]
      : [];

  const record: TaxpayerIdentityRecord = {
    caseId: input.caseId,
    state: input.accept === true && complete ? "ACCEPTED" : "INCOMPLETE",
    source,
    evidence,
  };
  if (input.pan !== undefined) {
    record.pan = input.pan;
  }
  if (input.assesseeName !== undefined) {
    record.assesseeName = input.assesseeName;
  }
  if (input.dob !== undefined) {
    record.dob = input.dob;
  }
  if (input.address !== undefined) {
    record.address = input.address;
  }
  if (input.secondaryAdd !== undefined) {
    record.secondaryAdd = input.secondaryAdd;
  }
  if (input.employerCategory !== undefined) {
    record.employerCategory = input.employerCategory;
  }
  return record;
}

export function acceptTaxpayerIdentity(record: TaxpayerIdentityRecord): TaxpayerIdentityRecord {
  if (record.source !== "USER_ENTRY") {
    reject("IDENTITY_NOT_USER_ENTRY", "extraction cannot ACCEPTED identity");
  }
  const accepted = createTaxpayerIdentity({
    caseId: record.caseId,
    source: "USER_ENTRY",
    accept: true,
    ...(record.pan !== undefined ? { pan: record.pan } : {}),
    ...(record.assesseeName !== undefined ? { assesseeName: record.assesseeName } : {}),
    ...(record.dob !== undefined ? { dob: record.dob } : {}),
    ...(record.address !== undefined ? { address: record.address } : {}),
    ...(record.secondaryAdd !== undefined ? { secondaryAdd: record.secondaryAdd } : {}),
    ...(record.employerCategory !== undefined ? { employerCategory: record.employerCategory } : {}),
  });
  return accepted;
}

export function toCompilerIdentity(record: TaxpayerIdentityRecord): TaxpayerIdentity {
  if (record.state !== "ACCEPTED") {
    reject("INCOMPLETE_IDENTITY", "compile requires ACCEPTED identity");
  }
  if (
    record.pan === undefined ||
    record.dob === undefined ||
    record.assesseeName?.surNameOrOrgName === undefined ||
    record.secondaryAdd === undefined ||
    record.employerCategory === undefined ||
    !addressComplete(record.address)
  ) {
    reject("INCOMPLETE_IDENTITY", "compile requires complete identity");
  }
  const name: TaxpayerIdentity["assesseeName"] = {
    surNameOrOrgName: record.assesseeName.surNameOrOrgName,
  };
  if (record.assesseeName.firstName !== undefined) {
    name.firstName = record.assesseeName.firstName;
  }
  if (record.assesseeName.middleName !== undefined) {
    name.middleName = record.assesseeName.middleName;
  }
  return {
    caseId: record.caseId,
    pan: record.pan,
    assesseeName: name,
    dob: record.dob,
    address: record.address,
    secondaryAdd: record.secondaryAdd,
    employerCategory: record.employerCategory,
    state: "ACCEPTED",
  };
}
