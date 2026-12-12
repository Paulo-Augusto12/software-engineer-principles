import { NextResponse } from "next/server";
import { z } from "zod";
import { executeRawSql, getDbRuntimeInfo } from "@/infra/db/client";
import {
  FALLBACK_TOTAL_ROWS,
  runFallbackIndexBenchmark,
} from "@/infra/db/fallback-store";

export const maxDuration = 15;

const IndexingRequestSchema = z.object({
  mode: z.enum(["email", "category"]).default("email"),
  query: z.string().min(1).max(120),
  useIndex: z.boolean(),
});

interface ExplainJsonNode {
  "Node Type"?: string;
  "Actual Rows"?: number;
  "Rows Removed by Filter"?: number;
  Plans?: ExplainJsonNode[];
}

interface ExplainJsonRoot {
  Plan?: ExplainJsonNode;
  "Execution Time"?: number;
  "Planning Time"?: number;
}

function findScanNode(node?: ExplainJsonNode): ExplainJsonNode | undefined {
  if (!node) return undefined;
  const type = node["Node Type"] ?? "";
  if (type.includes("Scan")) return node;
  for (const child of node.Plans ?? []) {
    const found = findScanNode(child);
    if (found) return found;
  }
  return node;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = IndexingRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid benchmark parameters", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { mode, query, useIndex } = parsed.data;
    const dbInfo = getDbRuntimeInfo();

    if (!dbInfo.configured) {
      const result = runFallbackIndexBenchmark({ mode, query, useIndex });
      return NextResponse.json({ ...result, dbMode: dbInfo.mode });
    }

    try {
      const column =
        mode === "email"
          ? useIndex
            ? "email_indexed"
            : "email_unindexed"
          : useIndex
            ? "category_indexed"
            : "category_unindexed";

      // Check table row count lightly via pg_class estimate (instant, zero seq scan)
      const countRows = await executeRawSql<{ est: number }>(
        `SELECT COALESCE(reltuples::bigint, 0)::int AS est FROM pg_class WHERE relname = 'benchmark_records'`
      );
      const totalRows = countRows[0]?.est ?? 0;

      if (totalRows < 100) {
        const fallback = runFallbackIndexBenchmark({ mode, query, useIndex });
        return NextResponse.json({
          ...fallback,
          dbMode: "fallback",
          notice: "Postgres connected, run `npm run db:push && npm run db:seed` to populate 50k rows.",
        });
      }

      const explainJsonRows = await executeRawSql<{ "QUERY PLAN": ExplainJsonRoot[] }>(
        `EXPLAIN (ANALYZE, FORMAT JSON) SELECT id, email_indexed AS email, category_indexed AS category, amount_cents FROM benchmark_records WHERE ${column} = $1 LIMIT 15`,
        [query]
      );

      const explainTextRows = await executeRawSql<{ "QUERY PLAN": string }>(
        `EXPLAIN ANALYZE SELECT id, email_indexed AS email, category_indexed AS category, amount_cents FROM benchmark_records WHERE ${column} = $1 LIMIT 15`,
        [query]
      );

      const sampleRows = await executeRawSql<{
        id: number;
        email: string;
        category: string;
        amount_cents: number;
      }>(
        `SELECT id, email_indexed AS email, category_indexed AS category, amount_cents FROM benchmark_records WHERE ${column} = $1 LIMIT 5`,
        [query]
      );

      const root = explainJsonRows[0]?.["QUERY PLAN"]?.[0];
      const scanNode = findScanNode(root?.Plan);
      const actualRows = scanNode?.["Actual Rows"] ?? sampleRows.length;
      const removed = scanNode?.["Rows Removed by Filter"] ?? 0;

      return NextResponse.json({
        source: dbInfo.mode,
        dbMode: dbInfo.mode,
        totalRows: totalRows || FALLBACK_TOTAL_ROWS,
        rowsScanned: actualRows + removed,
        rowsReturned: sampleRows.length,
        executionTimeMs: Number((root?.["Execution Time"] ?? 0.5).toFixed(3)),
        planNodeType: scanNode?.["Node Type"] ?? (useIndex ? "Index Scan" : "Seq Scan"),
        explainText: explainTextRows.map((r) => r["QUERY PLAN"]).join("\n"),
        sampleRows: sampleRows.map((r) => ({
          id: r.id,
          email: r.email,
          category: r.category,
          amountCents: r.amount_cents,
        })),
      });
    } catch {
      const fallback = runFallbackIndexBenchmark({ mode, query, useIndex });
      return NextResponse.json({
        ...fallback,
        dbMode: "fallback",
        notice: "PostgreSQL table unavailable; served via Zero-Config Demo Engine.",
      });
    }
  } catch {
    return NextResponse.json({ error: "Malformed JSON payload" }, { status: 400 });
  }
}
