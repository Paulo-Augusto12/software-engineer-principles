import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export type DbMode = "neon" | "postgres-local" | "fallback";

export interface DbRuntimeInfo {
  mode: DbMode;
  configured: boolean;
  label: string;
}

function getDatabaseUrl(): string | undefined {
  const url = process.env.DATABASE_URL?.trim();
  return url && url.length > 0 ? url : undefined;
}

function detectMode(): DbMode {
  const databaseUrl = getDatabaseUrl();
  if (!databaseUrl) return "fallback";
  const explicit = process.env.DATABASE_DRIVER?.trim().toLowerCase();
  if (explicit === "neon" || databaseUrl.includes(".neon.tech")) {
    return "neon";
  }
  return "postgres-local";
}

export function getDbRuntimeInfo(): DbRuntimeInfo {
  const mode = detectMode();
  if (mode === "neon") {
    return { mode, configured: true, label: "Live NeonDB (PostgreSQL)" };
  }
  if (mode === "postgres-local") {
    return { mode, configured: true, label: "Live PostgreSQL (Local)" };
  }
  return { mode, configured: false, label: "Zero-Config Demo Engine" };
}

type DrizzleDb =
  | ReturnType<typeof drizzleNeon<typeof schema>>
  | ReturnType<typeof drizzlePg<typeof schema>>;

let cachedDb: DrizzleDb | null = null;
let cachedPool: Pool | null = null;

/**
 * Returns a Drizzle client lazily. Uses Neon HTTP driver in production so
 * NeonDB can auto-suspend between user interactions (protecting Free Tier CU-hrs).
 */
export function getDb(): DrizzleDb | null {
  const databaseUrl = getDatabaseUrl();
  const mode = detectMode();
  if (mode === "fallback" || !databaseUrl) return null;
  if (cachedDb) return cachedDb;

  if (mode === "neon") {
    const sql = neon(databaseUrl);
    cachedDb = drizzleNeon(sql, { schema });
    return cachedDb;
  }

  cachedPool = new Pool({
    connectionString: databaseUrl,
    max: 5,
    idleTimeoutMillis: 15_000,
  });
  cachedDb = drizzlePg(cachedPool, { schema });
  return cachedDb;
}

/**
 * Executes parameterized raw SQL safely (used for EXPLAIN ANALYZE in Indexing Lab).
 */
export async function executeRawSql<T = Record<string, unknown>>(
  query: string,
  params: unknown[] = []
): Promise<T[]> {
  const databaseUrl = getDatabaseUrl();
  const mode = detectMode();
  if (mode === "fallback" || !databaseUrl) {
    throw new Error("Database not configured");
  }

  if (mode === "neon") {
    const sql = neon(databaseUrl);
    const rows = await sql.query(query, params);
    return rows as T[];
  }

  if (!cachedPool) {
    getDb();
  }
  const result = await cachedPool!.query(query, params);
  return result.rows as T[];
}
