import { describe, it, expect } from "vitest";
import { MAX_FILE_SIZE_BYTES, MAX_WEEKLY_DEPOSITS, PAY_HUB_URL } from "@/lib/services/quotas/quotaService";

describe("Deposit and Quota Constraints", () => {
  it("should have correct configured defaults for limits", () => {
    // 50 MB max per academic file
    expect(MAX_FILE_SIZE_BYTES).toBe(50 * 1024 * 1024);
    // 10 deposits per week
    expect(MAX_WEEKLY_DEPOSITS).toBe(10);
    // Pay Hub URL
    expect(PAY_HUB_URL).toBe("https://pay.bittonik.com");
  });
});
