import { describe, it, expect } from "vitest";
import { MAX_FILE_SIZE_BYTES, MAX_WEEKLY_DEPOSITS, PAY_HUB_URL } from "@/lib/services/quotas/quotaService";

describe("Deposit and Quota Constraints", () => {
  it("should have correct configured defaults for limits", () => {
    // 8 MB max
    expect(MAX_FILE_SIZE_BYTES).toBe(8 * 1024 * 1024);
    // 5 deposits per week
    expect(MAX_WEEKLY_DEPOSITS).toBe(5);
    // Pay Hub URL
    expect(PAY_HUB_URL).toBe("https://pay.bittonik.com");
  });
});
