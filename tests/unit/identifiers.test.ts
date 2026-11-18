import { describe, it, expect } from "vitest";
import { generatePermanentIdentifier, isValidPermanentIdentifier } from "@/lib/identifiers";

describe("Permanent Identifiers", () => {
  it("should generate valid permanent identifiers with current year", () => {
    const id = generatePermanentIdentifier(2026);
    expect(id).toMatch(/^btk-2026-[1-9a-km-z]{8}$/);
    expect(isValidPermanentIdentifier(id)).toBe(true);
  });

  it("should reject invalid identifiers", () => {
    expect(isValidPermanentIdentifier("invalid-id")).toBe(false);
    expect(isValidPermanentIdentifier("btk-abc-123")).toBe(false);
    expect(isValidPermanentIdentifier("btk-2026-short")).toBe(false);
  });
});
