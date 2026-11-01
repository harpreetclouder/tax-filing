import { describe, expect, it } from "vitest";
import { createTaxpayerIdentity } from "./identity.js";
import { safeIdentityLogFields } from "./logging.js";

describe("safeIdentityLogFields", () => {
  it("omits PAN, DOB, address, and name", () => {
    const record = createTaxpayerIdentity({
      caseId: "case-log",
      pan: "AAAAA9999A",
      assesseeName: { surNameOrOrgName: "Synthetic" },
      dob: "1990-06-15",
      address: {
        ResidenceNo: "12",
        LocalityOrArea: "Area",
        CityOrTownOrDistrict: "Delhi",
        StateCode: "09",
        CountryCode: "91",
        CountryCodeMobile: 91,
        MobileNo: 9876543210,
        EmailAddress: "user@example.com",
      },
      secondaryAdd: "N",
      employerCategory: "OTH",
      accept: true,
    });
    const blob = JSON.stringify(safeIdentityLogFields(record));
    expect(blob).not.toContain("AAAAA9999A");
    expect(blob).not.toContain("1990-06-15");
    expect(blob).not.toContain("Synthetic");
    expect(blob).not.toContain("user@example.com");
    expect(blob).not.toContain("Delhi");
    expect(blob).toContain("case-log");
    expect(blob).toContain("hasPan");
  });
});
