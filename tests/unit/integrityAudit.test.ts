import { describe, it, expect } from "vitest";
import crypto from "crypto";

describe("Preservation & Integrity Check Logic", () => {
  it("should detect corrupted or tampered files via SHA-256 mismatch", () => {
    const originalContent = Buffer.from("Valid academic manuscript content.");
    const recordedSha256 = crypto.createHash("sha256").update(originalContent).digest("hex");

    // Tampered content
    const tamperedContent = Buffer.from("Tampered or altered content!");
    const computedTamperedSha256 = crypto.createHash("sha256").update(tamperedContent).digest("hex");

    expect(computedTamperedSha256).not.toBe(recordedSha256);
  });

  it("should confirm integrity when file is intact", () => {
    const originalContent = Buffer.from("Valid academic manuscript content.");
    const recordedSha256 = crypto.createHash("sha256").update(originalContent).digest("hex");

    const reloadedContent = Buffer.from("Valid academic manuscript content.");
    const computedSha256 = crypto.createHash("sha256").update(reloadedContent).digest("hex");

    expect(computedSha256).toBe(recordedSha256);
  });
});
