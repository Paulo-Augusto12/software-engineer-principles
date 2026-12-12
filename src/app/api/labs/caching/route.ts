import { NextResponse } from "next/server";
import { z } from "zod";
import { TtlLruCache } from "@/core/engines/cache-engine";
import { executeRawSql, getDbRuntimeInfo } from "@/infra/db/client";

export const maxDuration = 15;

interface AggregatedReport {
  region: string;
  totalOrders: number;
  grossRevenueCents: number;
  avgTicketCents: number;
  computedAt: string;
  origin: "postgres" | "compute-engine";
}

// Module-scoped LRU+TTL cache shared across API invocations in the same runtime
const reportCache = new TtlLruCache<AggregatedReport>(32);

const CacheRequestSchema = z.object({
  region: z.enum(["latam", "north-america", "europe", "apac"]).default("latam"),
  useCache: z.boolean().default(true),
  ttlMs: z.number().int().min(2000).max(60000).default(12000),
});

async function computeHeavyAggregation(region: string): Promise<AggregatedReport> {
  const dbInfo = getDbRuntimeInfo();

  if (dbInfo.configured) {
    try {
      const rows = await executeRawSql<{
        total_orders: number;
        gross_revenue: string;
        avg_ticket: number;
      }>(
        `SELECT COUNT(*)::int AS total_orders, COALESCE(SUM(amount_cents), 0)::text AS gross_revenue, COALESCE(AVG(amount_cents), 0)::int AS avg_ticket FROM benchmark_records`
      );
      if (rows[0] && rows[0].total_orders > 0) {
        return {
          region,
          totalOrders: rows[0].total_orders,
          grossRevenueCents: Number(rows[0].gross_revenue),
          avgTicketCents: rows[0].avg_ticket,
          computedAt: new Date().toISOString(),
          origin: "postgres",
        };
      }
    } catch {
      // Fall through to deterministic compute simulation
    }
  }

  // Simulate realistic 180-240ms database aggregation work when uncached
  await new Promise((resolve) => setTimeout(resolve, 185));
  const seed = region.length * 1337;
  const totalOrders = 12_400 + (seed % 4500);
  const avgTicketCents = 14_250 + (seed % 3200);

  return {
    region,
    totalOrders,
    grossRevenueCents: totalOrders * avgTicketCents,
    avgTicketCents,
    computedAt: new Date().toISOString(),
    origin: "compute-engine",
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CacheRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const { region, useCache, ttlMs } = parsed.data;
    const cacheKey = `analytics:${region}`;
    const started = performance.now();

    if (useCache) {
      const lookup = reportCache.get(cacheKey);
      if (lookup.hit) {
        const latencyMs = Number(Math.max(0.8, performance.now() - started).toFixed(2));
        return NextResponse.json(
          {
            source: "CACHE_HIT",
            latencyMs,
            ttlRemainingMs: lookup.ttlRemainingMs,
            data: lookup.entry.value,
            stats: reportCache.getStats(),
          },
          {
            headers: {
              "X-Cache": "HIT",
              "X-Cache-TTL-Remaining": String(lookup.ttlRemainingMs),
            },
          }
        );
      }
    }

    const fresh = await computeHeavyAggregation(region);
    if (useCache) {
      reportCache.set(cacheKey, fresh, ttlMs);
    }

    const latencyMs = Number((performance.now() - started).toFixed(2));
    return NextResponse.json(
      {
        source: useCache ? "CACHE_MISS" : "BYPASS_DB",
        latencyMs,
        ttlRemainingMs: useCache ? ttlMs : 0,
        data: fresh,
        stats: reportCache.getStats(),
      },
      {
        headers: {
          "X-Cache": useCache ? "MISS" : "BYPASS",
        },
      }
    );
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const region = searchParams.get("region");
  const cleared = reportCache.invalidate(region ? `analytics:${region}` : undefined);
  return NextResponse.json({
    invalidatedEntries: cleared,
    stats: reportCache.getStats(),
  });
}
