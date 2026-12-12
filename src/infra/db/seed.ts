import "dotenv/config";
import { sql } from "drizzle-orm";
import { getDb, getDbRuntimeInfo } from "./client";
import { benchmarkRecords } from "./schema";

const TARGET_ROWS = 50_000;
const BATCH_SIZE = 2_000;
const CATEGORIES = [
  "electronics",
  "cloud-infra",
  "fintech",
  "analytics",
  "security",
  "devtools",
  "ai-ops",
  "logistics",
] as const;

async function seed() {
  const info = getDbRuntimeInfo();
  console.log(`[seed] Runtime mode: ${info.label}`);

  const db = getDb();
  if (!db) {
    console.error("[seed] DATABASE_URL is not set. Configure .env or start docker compose first.");
    process.exit(1);
  }

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(benchmarkRecords);

  if (count >= TARGET_ROWS) {
    console.log(`[seed] benchmark_records already has ${count.toLocaleString()} rows. Skipping.`);
    process.exit(0);
  }

  console.log(`[seed] Seeding ${TARGET_ROWS.toLocaleString()} compact benchmark rows...`);
  const startedAt = Date.now();

  for (let offset = count; offset < TARGET_ROWS; offset += BATCH_SIZE) {
    const size = Math.min(BATCH_SIZE, TARGET_ROWS - offset);
    const rows = Array.from({ length: size }, (_, idx) => {
      const idNum = offset + idx + 1;
      const email = `engineer.${String(idNum).padStart(5, "0")}@acme-lab.dev`;
      const category = CATEGORIES[idNum % CATEGORIES.length];
      const amountCents = 1_500 + ((idNum * 7919) % 98_500);

      return {
        emailIndexed: email,
        emailUnindexed: email,
        categoryIndexed: category,
        categoryUnindexed: category,
        amountCents,
      };
    });

    await db.insert(benchmarkRecords).values(rows);
    process.stdout.write(`\r[seed] Inserted ${Math.min(offset + size, TARGET_ROWS).toLocaleString()} / ${TARGET_ROWS.toLocaleString()} rows`);
  }

  console.log("\n[seed] Running ANALYZE benchmark_records for accurate EXPLAIN ANALYZE plans...");
  await db.execute(sql`ANALYZE benchmark_records`);

  const elapsed = ((Date.now() - startedAt) / 1000).toFixed(2);
  console.log(`[seed] Done in ${elapsed}s.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("[seed] Failed:", err);
  process.exit(1);
});
