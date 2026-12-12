import { NextResponse } from "next/server";
import { z } from "zod";
import {
  SlidingWindowLimiter,
  TokenBucketLimiter,
} from "@/core/engines/rate-limiter";

const tokenBucket = new TokenBucketLimiter();
const slidingWindow = new SlidingWindowLimiter();

const RateLimitSchema = z.object({
  clientKey: z.string().min(2).max(64).default("demo-client"),
  algorithm: z.enum(["token-bucket", "sliding-window"]).default("token-bucket"),
  enabled: z.boolean().default(true),
  capacity: z.number().int().min(2).max(30).default(8),
  refillPerSecond: z.number().min(0.5).max(10).default(2),
  windowMs: z.number().int().min(2000).max(20000).default(5000),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = RateLimitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid rate-limit params" }, { status: 400 });
    }

    const { clientKey, algorithm, enabled, capacity, refillPerSecond, windowMs } =
      parsed.data;

    if (!enabled) {
      return NextResponse.json(
        {
          allowed: true,
          status: 200,
          algorithm,
          limit: capacity,
          remaining: capacity,
          retryAfterMs: 0,
          tokensSnapshot: capacity,
          protectionActive: false,
        },
        { status: 200 }
      );
    }

    const decision =
      algorithm === "token-bucket"
        ? tokenBucket.consume(clientKey, { capacity, refillPerSecond })
        : slidingWindow.consume(clientKey, { limit: capacity, windowMs });

    return NextResponse.json(
      { ...decision, protectionActive: true },
      {
        status: decision.status,
        headers: {
          "X-RateLimit-Limit": String(decision.limit),
          "X-RateLimit-Remaining": String(decision.remaining),
          ...(decision.retryAfterMs > 0
            ? { "Retry-After": String(Math.ceil(decision.retryAfterMs / 1000)) }
            : {}),
        },
      }
    );
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const clientKey = searchParams.get("clientKey") ?? "demo-client";
  tokenBucket.reset(clientKey);
  slidingWindow.reset(clientKey);
  return NextResponse.json({ reset: true });
}
