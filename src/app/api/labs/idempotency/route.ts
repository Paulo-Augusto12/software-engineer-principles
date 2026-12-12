import { NextResponse } from "next/server";
import { desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb, getDbRuntimeInfo } from "@/infra/db/client";
import { demoPayments, idempotencyKeys } from "@/infra/db/schema";
import {
  clearFallbackPayments,
  createFallbackPayment,
  listFallbackPayments,
} from "@/infra/db/fallback-store";

export const maxDuration = 15;

const CheckoutSchema = z.object({
  sessionId: z.string().min(4).max(64),
  customerEmail: z.string().email().default("buyer@acme-lab.dev"),
  amountCents: z.number().int().min(100).max(500_000).default(14_900),
  useIdempotency: z.boolean().default(true),
  idempotencyKey: z.string().min(4).max(80).nullable().optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("sessionId") ?? "default-session";
  const db = getDb();
  const dbInfo = getDbRuntimeInfo();

  if (!db) {
    return NextResponse.json({
      source: "fallback",
      payments: listFallbackPayments(sessionId),
    });
  }

  try {
    const rows = await db
      .select()
      .from(demoPayments)
      .where(eq(demoPayments.sessionId, sessionId))
      .orderBy(desc(demoPayments.createdAt))
      .limit(25);

    return NextResponse.json({
      source: dbInfo.mode,
      payments: rows.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
      })),
    });
  } catch {
    return NextResponse.json({
      source: "fallback",
      payments: listFallbackPayments(sessionId),
    });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CheckoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payment payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { sessionId, customerEmail, amountCents, useIdempotency } = parsed.data;
    const headerKey = request.headers.get("Idempotency-Key");
    const effectiveKey = useIdempotency ? (headerKey ?? parsed.data.idempotencyKey ?? null) : null;

    const db = getDb();
    const dbInfo = getDbRuntimeInfo();

    if (!db) {
      const result = createFallbackPayment({
        sessionId,
        customerEmail,
        amountCents,
        idempotencyKey: effectiveKey,
      });
      return NextResponse.json(
        {
          source: "fallback",
          replayed: result.replayed,
          payment: result.payment,
          payments: listFallbackPayments(sessionId),
        },
        { status: result.replayed ? 200 : 201 }
      );
    }

    try {
      if (effectiveKey) {
        const compositeKey = `${sessionId}:${effectiveKey}`;
        const existing = await db
          .select()
          .from(idempotencyKeys)
          .where(eq(idempotencyKeys.key, compositeKey))
          .limit(1);

        if (existing[0]) {
          const rows = await db
            .select()
            .from(demoPayments)
            .where(eq(demoPayments.sessionId, sessionId))
            .orderBy(desc(demoPayments.createdAt))
            .limit(25);

          return NextResponse.json(
            {
              source: dbInfo.mode,
              replayed: true,
              payment: existing[0].responseBody,
              payments: rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
            },
            { status: 200 }
          );
        }

        const paymentId = `pay_${crypto.randomUUID().slice(0, 10)}`;
        const createdRecord = {
          id: paymentId,
          sessionId,
          customerEmail,
          amountCents,
          idempotencyKey: effectiveKey,
          createdAt: new Date().toISOString(),
        };

        // Insert key first with onConflictDoNothing to handle concurrent retry races safely
        const insertedKey = await db
          .insert(idempotencyKeys)
          .values({
            key: compositeKey,
            sessionId,
            paymentId,
            responseBody: createdRecord,
          })
          .onConflictDoNothing()
          .returning();

        if (insertedKey.length === 0) {
          const raced = await db
            .select()
            .from(idempotencyKeys)
            .where(eq(idempotencyKeys.key, compositeKey))
            .limit(1);
          const rows = await db
            .select()
            .from(demoPayments)
            .where(eq(demoPayments.sessionId, sessionId))
            .orderBy(desc(demoPayments.createdAt))
            .limit(25);
          return NextResponse.json(
            {
              source: dbInfo.mode,
              replayed: true,
              payment: raced[0]?.responseBody ?? createdRecord,
              payments: rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
            },
            { status: 200 }
          );
        }

        await db.insert(demoPayments).values({
          id: paymentId,
          sessionId,
          customerEmail,
          amountCents,
          idempotencyKey: effectiveKey,
        });
      } else {
        const paymentId = `pay_${crypto.randomUUID().slice(0, 10)}`;
        await db.insert(demoPayments).values({
          id: paymentId,
          sessionId,
          customerEmail,
          amountCents,
          idempotencyKey: null,
        });
      }

      // Neon Free Tier safeguard: keep demo_payments and idempotency_keys compact (<= 250 rows)
      await db.execute(
        sql`DELETE FROM demo_payments WHERE id IN (SELECT id FROM demo_payments ORDER BY created_at DESC OFFSET 250)`
      );
      await db.execute(
        sql`DELETE FROM idempotency_keys WHERE key IN (SELECT key FROM idempotency_keys ORDER BY created_at DESC OFFSET 250)`
      );

      const rows = await db
        .select()
        .from(demoPayments)
        .where(eq(demoPayments.sessionId, sessionId))
        .orderBy(desc(demoPayments.createdAt))
        .limit(25);

      return NextResponse.json(
        {
          source: dbInfo.mode,
          replayed: false,
          payment: rows[0] ? { ...rows[0], createdAt: rows[0].createdAt.toISOString() } : null,
          payments: rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
        },
        { status: 201 }
      );
    } catch {
      const result = createFallbackPayment({
        sessionId,
        customerEmail,
        amountCents,
        idempotencyKey: effectiveKey,
      });
      return NextResponse.json(
        {
          source: "fallback",
          replayed: result.replayed,
          payment: result.payment,
          payments: listFallbackPayments(sessionId),
        },
        { status: result.replayed ? 200 : 201 }
      );
    }
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("sessionId") ?? "default-session";
  const db = getDb();

  clearFallbackPayments(sessionId);

  if (db) {
    try {
      await db.delete(demoPayments).where(eq(demoPayments.sessionId, sessionId));
      await db.delete(idempotencyKeys).where(eq(idempotencyKeys.sessionId, sessionId));
    } catch {
      // Ignore if tables not yet pushed
    }
  }

  return NextResponse.json({ cleared: true });
}
