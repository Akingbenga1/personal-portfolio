const LIMIT = 20;
const WINDOW_MS = 20 * 60 * 1000; // 20 minutes

type Bucket = {
  count: number;
  windowStart: number;
};

const buckets = new Map<string, Bucket>();

export type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  used: number;
  resetAt: number;
  retryAfterMs: number;
};

function pruneStale(now: number) {
  for (const [ip, bucket] of buckets) {
    if (now - bucket.windowStart >= WINDOW_MS) {
      buckets.delete(ip);
    }
  }
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

/** Peek without consuming a slot. */
export function peekRateLimit(ip: string): RateLimitResult {
  const now = Date.now();
  pruneStale(now);
  const bucket = buckets.get(ip);

  if (!bucket || now - bucket.windowStart >= WINDOW_MS) {
    return {
      allowed: true,
      limit: LIMIT,
      remaining: LIMIT,
      used: 0,
      resetAt: now + WINDOW_MS,
      retryAfterMs: 0,
    };
  }

  const remaining = Math.max(0, LIMIT - bucket.count);
  const resetAt = bucket.windowStart + WINDOW_MS;
  return {
    allowed: remaining > 0,
    limit: LIMIT,
    remaining,
    used: bucket.count,
    resetAt,
    retryAfterMs: remaining > 0 ? 0 : Math.max(0, resetAt - now),
  };
}

/** Consume one ask slot for this IP. */
export function consumeRateLimit(ip: string): RateLimitResult {
  const now = Date.now();
  pruneStale(now);
  let bucket = buckets.get(ip);

  if (!bucket || now - bucket.windowStart >= WINDOW_MS) {
    bucket = { count: 0, windowStart: now };
    buckets.set(ip, bucket);
  }

  if (bucket.count >= LIMIT) {
    const resetAt = bucket.windowStart + WINDOW_MS;
    return {
      allowed: false,
      limit: LIMIT,
      remaining: 0,
      used: bucket.count,
      resetAt,
      retryAfterMs: Math.max(0, resetAt - now),
    };
  }

  bucket.count += 1;
  const remaining = LIMIT - bucket.count;
  return {
    allowed: true,
    limit: LIMIT,
    remaining,
    used: bucket.count,
    resetAt: bucket.windowStart + WINDOW_MS,
    retryAfterMs: 0,
  };
}
