interface RateLimitEntry {
  count: number;
  resetAt: number;
}

class RateLimiter {
  private cache: Map<string, RateLimitEntry> = new Map();

  /**
   * Check and increment hit count for a given identifier key.
   * @param key Identifier (e.g. "login:192.168.1.1" or "register:user@example.com")
   * @param maxRequests Maximum allowed requests in window
   * @param windowMs Window duration in milliseconds
   */
  public check(
    key: string,
    maxRequests: number,
    windowMs: number,
  ): { allowed: boolean; remaining: number; resetInMs: number } {
    const now = Date.now();
    const entry = this.cache.get(key);

    if (!entry || now > entry.resetAt) {
      // New or expired window
      this.cache.set(key, { count: 1, resetAt: now + windowMs });
      return { allowed: true, remaining: maxRequests - 1, resetInMs: windowMs };
    }

    if (entry.count >= maxRequests) {
      return { allowed: false, remaining: 0, resetInMs: entry.resetAt - now };
    }

    entry.count += 1;
    return {
      allowed: true,
      remaining: maxRequests - entry.count,
      resetInMs: entry.resetAt - now,
    };
  }

  /**
   * Reset rate limit for a key (e.g. after successful login).
   */
  public reset(key: string): void {
    this.cache.delete(key);
  }
}

export const rateLimiter = new RateLimiter();
