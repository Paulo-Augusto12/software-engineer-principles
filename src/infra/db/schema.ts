import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
  index,
  jsonb,
} from "drizzle-orm/pg-core";

/**
 * Compact 50k-row benchmark table (~12 MB including B-Tree indexes, under 1.5%
 * of NeonDB's 1 GB Free Tier cap). Both indexed and unindexed twin columns store
 * identical data so Seq Scan vs. Index Scan comparisons stay authentic.
 */
export const benchmarkRecords = pgTable(
  "benchmark_records",
  {
    id: serial("id").primaryKey(),
    emailIndexed: text("email_indexed").notNull(),
    emailUnindexed: text("email_unindexed").notNull(),
    categoryIndexed: text("category_indexed").notNull(),
    categoryUnindexed: text("category_unindexed").notNull(),
    amountCents: integer("amount_cents").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("idx_benchmark_email").on(table.emailIndexed),
    index("idx_benchmark_category").on(table.categoryIndexed),
  ]
);

/**
 * Stores demo checkout charges for the Idempotency lab.
 * Auto-pruned to stay tiny within Neon Free Tier storage limits.
 */
export const demoPayments = pgTable("demo_payments", {
  id: text("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  customerEmail: text("customer_email").notNull(),
  amountCents: integer("amount_cents").notNull(),
  idempotencyKey: text("idempotency_key"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

/**
 * Persists Idempotency-Key -> response mapping with PRIMARY KEY uniqueness.
 */
export const idempotencyKeys = pgTable("idempotency_keys", {
  key: text("key").primaryKey(),
  sessionId: text("session_id").notNull(),
  paymentId: text("payment_id").notNull(),
  responseBody: jsonb("response_body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
