import { describe, it, expect } from "vitest";
import { rateLimiter } from "@/lib/services/rate-limit/rateLimiter";

describe("Sliding Window Rate Limiter", () => {
  it("should allow requests up to the max limit", () => {
    const key = "test:ip:1";
    rateLimiter.reset(key);

    const first = rateLimiter.check(key, 3, 60000);
    expect(first.allowed).toBe(true);
    expect(first.remaining).toBe(2);

    const second = rateLimiter.check(key, 3, 60000);
    expect(second.allowed).toBe(true);
    expect(second.remaining).toBe(1);

    const third = rateLimiter.check(key, 3, 60000);
    expect(third.allowed).toBe(true);
    expect(third.remaining).toBe(0);

    // 4th should be blocked
    const fourth = rateLimiter.check(key, 3, 60000);
    expect(fourth.allowed).toBe(false);
  });
});
