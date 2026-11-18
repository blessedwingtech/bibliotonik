import { describe, it, expect } from "vitest";
import { getTranslation, t } from "@/lib/i18n";

describe("i18n translation system", () => {
  it("should return correct translation in French by default", () => {
    const appName = t("common.appName");
    expect(appName).toBe("BiblioTonik");

    const searchPlaceholder = t("common.searchPlaceholder");
    expect(searchPlaceholder).toContain("Rechercher");
  });

  it("should return translation in Haitian Creole when requested", () => {
    const searchHt = getTranslation("common.search", "ht");
    expect(searchHt).toBe("Chèche");

    const appNameHt = getTranslation("common.appName", "ht");
    expect(appNameHt).toBe("BiblioTonik");
  });

  it("should return translation in English when requested", () => {
    const searchEn = getTranslation("common.search", "en");
    expect(searchEn).toBe("Search");
  });

  it("should gracefully fallback to French if key is missing in another locale", () => {
    // A key present in fr but not yet in ht
    const disclaimer = getTranslation("document.academicDisclaimer", "ht");
    expect(disclaimer).toContain("BiblioTonik ne délivre aucun badge");
  });

  it("should return key string if key is completely unknown", () => {
    const unknown = getTranslation("unknown.nested.key");
    expect(unknown).toBe("unknown.nested.key");
  });
});
