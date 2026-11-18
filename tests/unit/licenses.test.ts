import { describe, it, expect } from "vitest";
import { getLicenseDetails, inferLicenseFromPermissions } from "@/lib/licenses";

describe("Licenses and Rights Engine", () => {
  it("should return official details and URI for CC BY", () => {
    const details = getLicenseDetails("CC_BY");
    expect(details.code).toBe("CC_BY");
    expect(details.url).toBe("https://creativecommons.org/licenses/by/4.0/");
    expect(details.isCommercialAllowed).toBe(true);
    expect(details.isDerivativesAllowed).toBe(true);
  });

  it("should return official details and URI for CC0 and Public Domain Mark", () => {
    const cc0 = getLicenseDetails("CC0");
    expect(cc0.url).toBe("https://creativecommons.org/publicdomain/zero/1.0/");

    const pdm = getLicenseDetails("PUBLIC_DOMAIN_MARK");
    expect(pdm.url).toBe("https://creativecommons.org/publicdomain/mark/1.0/");
  });

  it("should infer license from author checkbox permissions (EF-13)", () => {
    // Non-commercial, share-alike
    const inferred = inferLicenseFromPermissions({
      allowCommercial: false,
      derivatives: "share_alike",
    });
    expect(inferred).toBe("CC_BY_NC_SA");

    // All allowed
    const open = inferLicenseFromPermissions({
      allowCommercial: true,
      derivatives: "yes",
    });
    expect(open).toBe("CC_BY");

    // No derivatives, non-commercial
    const restrictive = inferLicenseFromPermissions({
      allowCommercial: false,
      derivatives: "no",
    });
    expect(restrictive).toBe("CC_BY_NC_ND");
  });
});
