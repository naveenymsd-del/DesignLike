import "server-only";

/**
 * Fixed-window in-memory rate limiter. Good enough for a single instance and for
 * slowing scripted abuse in development. On multi-instance hosting (Vercel), swap
 * the store for a shared one (e.g. Upstash Redis or a Postgres table) — the call
 * sites don't change. Documented in SECURITY.md.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    if (buckets.size > 10_000) {
      for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
    }
    return true;
  }
  if (b.count >= limit) return false;
  b.count++;
  return true;
}
