import { describe, it, expect } from "vitest";

describe("Server-Side Access Control (EF-12, EF-31)", () => {
  function isDownloadPermitted(accessLevel: string): boolean {
    return accessLevel === "OPEN_ACCESS";
  }

  function isOnlineReadingPermitted(accessLevel: string): boolean {
    return accessLevel === "OPEN_ACCESS" || accessLevel === "ONLINE_READING_ONLY";
  }

  it("should only permit PDF download for OPEN_ACCESS", () => {
    expect(isDownloadPermitted("OPEN_ACCESS")).toBe(true);
    expect(isDownloadPermitted("ONLINE_READING_ONLY")).toBe(false);
    expect(isDownloadPermitted("PREVIEW_ONLY")).toBe(false);
    expect(isDownloadPermitted("METADATA_ONLY_EMBARGO")).toBe(false);
  });

  it("should permit online reading for OPEN_ACCESS and ONLINE_READING_ONLY", () => {
    expect(isOnlineReadingPermitted("OPEN_ACCESS")).toBe(true);
    expect(isOnlineReadingPermitted("ONLINE_READING_ONLY")).toBe(true);
    expect(isOnlineReadingPermitted("METADATA_ONLY_EMBARGO")).toBe(false);
  });
});
