import { describe, it, expect } from "vitest";
import { TokenBucketLimiter, SlidingWindowLimiter } from "@/core/engines/rate-limiter";
import { TtlLruCache } from "@/core/engines/cache-engine";
import { createInitialNodes, routeTrafficBatch } from "@/core/engines/load-balancer";
import { createInitialBroker, enqueueBatch, tickWorkers } from "@/core/engines/messaging-engine";
import { calculateOrderTotal, runMutationSuite } from "@/core/engines/test-mutation-engine";
import { simulatePipelineRun } from "@/core/engines/devops-pipeline";
import { runFallbackIndexBenchmark, createFallbackPayment } from "@/infra/db/fallback-store";

describe("Rate Limiter Engines", () => {
  it("TokenBucketLimiter allows up to capacity, rejects excess with 429, and refills over time", () => {
    const limiter = new TokenBucketLimiter();
    const t0 = 10_000;

    expect(limiter.consume("client-a", { capacity: 2, refillPerSecond: 1, nowMs: t0 }).allowed).toBe(true);
    expect(limiter.consume("client-a", { capacity: 2, refillPerSecond: 1, nowMs: t0 }).allowed).toBe(true);

    const blocked = limiter.consume("client-a", { capacity: 2, refillPerSecond: 1, nowMs: t0 });
    expect(blocked.allowed).toBe(false);
    expect(blocked.status).toBe(429);
    expect(blocked.retryAfterMs).toBeGreaterThan(0);

    // After 1.1s, 1 token should have refilled
    const refilled = limiter.consume("client-a", { capacity: 2, refillPerSecond: 1, nowMs: t0 + 1100 });
    expect(refilled.allowed).toBe(true);
    expect(refilled.status).toBe(200);
  });

  it("SlidingWindowLimiter enforces exact request cap inside rolling window", () => {
    const limiter = new SlidingWindowLimiter();
    const t0 = 20_000;

    expect(limiter.consume("ip-1", { limit: 2, windowMs: 5000, nowMs: t0 }).allowed).toBe(true);
    expect(limiter.consume("ip-1", { limit: 2, windowMs: 5000, nowMs: t0 + 1000 }).allowed).toBe(true);
    expect(limiter.consume("ip-1", { limit: 2, windowMs: 5000, nowMs: t0 + 2000 }).status).toBe(429);

    // After first timestamp leaves the 5s window
    expect(limiter.consume("ip-1", { limit: 2, windowMs: 5000, nowMs: t0 + 5100 }).allowed).toBe(true);
  });
});

describe("TTL + LRU Cache Engine", () => {
  it("evicts least recently used entries and respects TTL expiration", () => {
    const cache = new TtlLruCache<string>(2);
    const t0 = 1000;

    cache.set("a", "alpha", 5000, t0);
    cache.set("b", "beta", 5000, t0);
    // Access "a" so "b" becomes LRU
    expect(cache.get("a", t0 + 100).hit).toBe(true);

    // Adding "c" evicts "b"
    cache.set("c", "gamma", 5000, t0 + 200);
    expect(cache.get("b", t0 + 300).hit).toBe(false);
    expect(cache.get("a", t0 + 300).hit).toBe(true);
    expect(cache.getStats().evictions).toBe(1);

    // After TTL expires
    expect(cache.get("a", t0 + 6000).hit).toBe(false);
  });
});

describe("Load Balancer Engine", () => {
  it("fails over away from unhealthy nodes and returns 503 when all nodes are down", () => {
    const nodes = createInitialNodes();
    nodes[0].healthy = false;

    // Without load balancer, primary node down causes 503
    const noLb = routeTrafficBatch(nodes, "round-robin", 0, false);
    expect(noLb.decision.status).toBe(503);

    // With load balancer, traffic routes cleanly to healthy node-2
    const withLb = routeTrafficBatch(nodes, "round-robin", 0, true);
    expect(withLb.decision.status).toBe(200);
    expect(withLb.decision.nodeId).toBe("node-2");
  });
});

describe("Messaging Engine", () => {
  it("processes healthy messages and routes poison messages to DLQ after max retries", () => {
    let broker = createInitialBroker();
    broker = enqueueBatch(broker, 4, 0.5); // 2 poison, 2 healthy

    for (let i = 0; i < 6; i++) {
      broker = tickWorkers(broker, 2, 2);
    }

    expect(broker.queue.length).toBe(0);
    expect(broker.processedCount).toBe(2);
    expect(broker.dlq.length).toBe(2);
  });
});

describe("Test Mutation Engine", () => {
  it("passes all layers when no mutant is injected and catches injected bugs", () => {
    expect(
      calculateOrderTotal({
        items: [{ price: 100, qty: 2 }],
        discountRate: 0.1,
        shippingCost: 15,
        freeShippingThreshold: 250,
      })
    ).toBe(195);

    const clean = runMutationSuite("none", { unit: true, integration: true, e2e: true });
    expect(clean.caught).toBe(false);

    const discountBug = runMutationSuite("skip-discount", { unit: true, integration: true, e2e: true });
    expect(discountBug.caught).toBe(true);
    expect(discountBug.caughtByLayer).toBe("unit");

    const contractBug = runMutationSuite("stale-api-contract", { unit: true, integration: true, e2e: true });
    expect(contractBug.caught).toBe(true);
    expect(contractBug.caughtByLayer).toBe("integration");
  });
});

describe("DevOps Pipeline Engine", () => {
  it("blocks broken tests in CI and auto-rolls back Canary prod bugs with zero downtime", () => {
    const failedTest = simulatePipelineRun({
      strategy: "canary",
      injectTestFailure: true,
      injectProdBug: false,
    });
    expect(failedTest.activeVersion).toBe("v1.4.2");
    expect(failedTest.stages[1].status).toBe("failed");

    const canaryRollback = simulatePipelineRun({
      strategy: "canary",
      injectTestFailure: false,
      injectProdBug: true,
    });
    expect(canaryRollback.rolledBack).toBe(true);
    expect(canaryRollback.downtimeSec).toBe(0);
    expect(canaryRollback.activeVersion).toBe("v1.4.2");
  });
});

describe("Zero-Config Fallback Store", () => {
  it("demonstrates Seq Scan vs Index Scan row scan disparity", () => {
    const seq = runFallbackIndexBenchmark({
      mode: "email",
      query: "engineer.42000@acme-lab.dev",
      useIndex: false,
    });
    const idx = runFallbackIndexBenchmark({
      mode: "email",
      query: "engineer.42000@acme-lab.dev",
      useIndex: true,
    });

    expect(seq.rowsScanned).toBe(50_000);
    expect(idx.rowsScanned).toBe(1);
    expect(idx.executionTimeMs).toBeLessThan(seq.executionTimeMs);
  });

  it("deduplicates payments when Idempotency-Key is supplied", () => {
    const first = createFallbackPayment({
      sessionId: "test-session",
      customerEmail: "dev@acme.dev",
      amountCents: 9900,
      idempotencyKey: "idem-001",
    });
    const retry = createFallbackPayment({
      sessionId: "test-session",
      customerEmail: "dev@acme.dev",
      amountCents: 9900,
      idempotencyKey: "idem-001",
    });

    expect(first.replayed).toBe(false);
    expect(retry.replayed).toBe(true);
    expect(retry.payment.id).toBe(first.payment.id);
  });
});
