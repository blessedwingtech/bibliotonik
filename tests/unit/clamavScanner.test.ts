import { describe, it, expect } from "vitest";
import { ClamAVScanner } from "@/lib/services/antivirus/clamavScanner";

describe("ClamAV Antivirus Scanner", () => {
  it("should return clean scan when ClamAV is disabled in dev", async () => {
    const scanner = new ClamAVScanner();
    const cleanBuffer = Buffer.from("%PDF-1.4 test clean PDF document content");

    const result = await scanner.scanBuffer(cleanBuffer);
    expect(result.isInfected).toBe(false);
  });
});
