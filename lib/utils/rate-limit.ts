/**
 * In-memory sliding-window rate limiter.
 * No external dependencies — suitable for single-instance MVP deployment.
 */

interface RateLimiterConfig {
  windowMs: number;
  maxRequests: number;
}

interface RateLimitResult {
  allowed: boolean;
  retryAfterMs: number;
}

export function createRateLimiter({ windowMs, maxRequests }: RateLimiterConfig) {
  const hits = new Map<string, number[]>();

  // Clean stale entries every 60s
  const cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [key, timestamps] of hits) {
      const valid = timestamps.filter((t) => now - t < windowMs);
      if (valid.length === 0) {
        hits.delete(key);
      } else {
        hits.set(key, valid);
      }
    }
  }, 60_000);

  // Allow garbage collection if the module is unloaded
  if (typeof cleanupInterval === "object" && "unref" in cleanupInterval) {
    cleanupInterval.unref();
  }

  return {
    check(key: string): RateLimitResult {
      const now = Date.now();
      const timestamps = (hits.get(key) ?? []).filter((t) => now - t < windowMs);

      if (timestamps.length >= maxRequests) {
        const oldestInWindow = timestamps[0];
        const retryAfterMs = oldestInWindow + windowMs - now;
        hits.set(key, timestamps);
        return { allowed: false, retryAfterMs };
      }

      timestamps.push(now);
      hits.set(key, timestamps);
      return { allowed: true, retryAfterMs: 0 };
    },
  };
}

/** Extract client IP from request headers (works behind proxies) */
export function getClientIp(req: Request): string {
  const headers = new Headers(req.headers);
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headers.get("x-real-ip") ??
    "unknown"
  );
}

// Shared limiter instances
export const authLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 10 });
export const aiLimiter = createRateLimiter({ windowMs: 60 * 1000, maxRequests: 10 });
export const aiHighLimiter = createRateLimiter({ windowMs: 60 * 1000, maxRequests: 20 });

/**
 * In-flight request guard.
 * Prevents concurrent execution of the same operation for a given key (e.g., userId).
 * Returns true if the lock was acquired, false if already in-flight.
 */
const inFlight = new Set<string>();

export function acquireInFlight(key: string): boolean {
  if (inFlight.has(key)) return false;
  inFlight.add(key);
  return true;
}

export function releaseInFlight(key: string): void {
  inFlight.delete(key);
}
