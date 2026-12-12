export type RateLimitAlgorithm = "token-bucket" | "sliding-window";

export interface RateLimitDecision {
  allowed: boolean;
  status: 200 | 429;
  algorithm: RateLimitAlgorithm;
  limit: number;
  remaining: number;
  retryAfterMs: number;
  tokensSnapshot: number;
}

export class TokenBucketLimiter {
  private buckets = new Map<string, { tokens: number; lastRefillMs: number }>();

  consume(
    key: string,
    opts: { capacity: number; refillPerSecond: number; nowMs?: number }
  ): RateLimitDecision {
    const now = opts.nowMs ?? Date.now();
    const capacity = Math.max(1, opts.capacity);
    const refillRate = Math.max(0.1, opts.refillPerSecond);

    const bucket = this.buckets.get(key) ?? {
      tokens: capacity,
      lastRefillMs: now,
    };

    const elapsedSec = Math.max(0, (now - bucket.lastRefillMs) / 1000);
    bucket.tokens = Math.min(capacity, bucket.tokens + elapsedSec * refillRate);
    bucket.lastRefillMs = now;

    if (bucket.tokens < 1) {
      const missing = 1 - bucket.tokens;
      const retryAfterMs = Math.ceil((missing / refillRate) * 1000);
      this.buckets.set(key, bucket);
      return {
        allowed: false,
        status: 429,
        algorithm: "token-bucket",
        limit: capacity,
        remaining: 0,
        retryAfterMs,
        tokensSnapshot: Number(bucket.tokens.toFixed(2)),
      };
    }

    bucket.tokens -= 1;
    this.buckets.set(key, bucket);
    return {
      allowed: true,
      status: 200,
      algorithm: "token-bucket",
      limit: capacity,
      remaining: Math.floor(bucket.tokens),
      retryAfterMs: 0,
      tokensSnapshot: Number(bucket.tokens.toFixed(2)),
    };
  }

  reset(key?: string) {
    if (key) this.buckets.delete(key);
    else this.buckets.clear();
  }
}

export class SlidingWindowLimiter {
  private windows = new Map<string, number[]>();

  consume(
    key: string,
    opts: { limit: number; windowMs: number; nowMs?: number }
  ): RateLimitDecision {
    const now = opts.nowMs ?? Date.now();
    const limit = Math.max(1, opts.limit);
    const windowMs = Math.max(1000, opts.windowMs);

    const timestamps = (this.windows.get(key) ?? []).filter(
      (ts) => now - ts < windowMs
    );

    if (timestamps.length >= limit) {
      const oldest = timestamps[0];
      const retryAfterMs = Math.max(100, windowMs - (now - oldest));
      this.windows.set(key, timestamps);
      return {
        allowed: false,
        status: 429,
        algorithm: "sliding-window",
        limit,
        remaining: 0,
        retryAfterMs,
        tokensSnapshot: 0,
      };
    }

    timestamps.push(now);
    this.windows.set(key, timestamps);
    const remaining = Math.max(0, limit - timestamps.length);
    return {
      allowed: true,
      status: 200,
      algorithm: "sliding-window",
      limit,
      remaining,
      retryAfterMs: 0,
      tokensSnapshot: remaining,
    };
  }

  reset(key?: string) {
    if (key) this.windows.delete(key);
    else this.windows.clear();
  }
}
