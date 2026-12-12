export type MutantId =
  | "none"
  | "skip-discount"
  | "ignore-free-shipping"
  | "allow-negative-total"
  | "stale-api-contract";

export type TestLayer = "unit" | "integration" | "e2e";

export interface OrderInput {
  items: { price: number; qty: number }[];
  discountRate: number; // 0 to 1
  shippingCost: number;
  freeShippingThreshold: number;
}

export interface TestCaseResult {
  id: string;
  layer: TestLayer;
  name: string;
  passed: boolean;
  durationMs: number;
  failureReason?: string;
}

export interface MutationRunSummary {
  mutant: MutantId;
  caught: boolean;
  caughtByLayer: TestLayer | null;
  totalDurationMs: number;
  results: TestCaseResult[];
}

/**
 * Real domain function under test, supporting intentional mutant injection
 * so visitors can watch which layer of the Testing Pyramid catches each bug.
 */
export function calculateOrderTotal(
  input: OrderInput,
  mutant: MutantId = "none"
): number {
  const subtotal = input.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount =
    mutant === "skip-discount" ? 0 : subtotal * Math.max(0, Math.min(1, input.discountRate));
  const afterDiscount = subtotal - discount;

  const qualifiesFreeShipping = afterDiscount >= input.freeShippingThreshold;
  const shipping =
    mutant === "ignore-free-shipping"
      ? input.shippingCost
      : qualifiesFreeShipping
        ? 0
        : input.shippingCost;

  const rawTotal = afterDiscount + shipping;
  if (mutant === "allow-negative-total") {
    return Number((rawTotal - 50).toFixed(2));
  }
  return Number(Math.max(0, rawTotal).toFixed(2));
}

export function runMutationSuite(
  mutant: MutantId,
  enabledLayers: Record<TestLayer, boolean>
): MutationRunSummary {
  const results: TestCaseResult[] = [];

  if (enabledLayers.unit) {
    // Unit 1: Discount calculation
    const r1 = calculateOrderTotal(
      { items: [{ price: 100, qty: 2 }], discountRate: 0.1, shippingCost: 15, freeShippingThreshold: 250 },
      mutant
    );
    results.push({
      id: "unit-discount",
      layer: "unit",
      name: "applies percentage discount to subtotal",
      passed: r1 === 195,
      durationMs: 2,
      failureReason: r1 === 195 ? undefined : `Expected 195, received ${r1}`,
    });

    // Unit 2: Non-negative clamp
    const r2 = calculateOrderTotal(
      { items: [{ price: 20, qty: 1 }], discountRate: 1, shippingCost: 0, freeShippingThreshold: 100 },
      mutant
    );
    results.push({
      id: "unit-non-negative",
      layer: "unit",
      name: "never returns a negative total",
      passed: r2 >= 0,
      durationMs: 1,
      failureReason: r2 >= 0 ? undefined : `Total dropped below zero (${r2})`,
    });
  }

  if (enabledLayers.integration) {
    // Integration 1: Shipping threshold rule combined with checkout payload
    const r3 = calculateOrderTotal(
      { items: [{ price: 150, qty: 2 }], discountRate: 0, shippingCost: 25, freeShippingThreshold: 200 },
      mutant
    );
    results.push({
      id: "int-free-shipping",
      layer: "integration",
      name: "POST /checkout waives shipping above threshold",
      passed: r3 === 300,
      durationMs: 38,
      failureReason: r3 === 300 ? undefined : `Expected 300 with free shipping, received ${r3}`,
    });

    // Integration 2: API JSON contract schema check
    const contractOk = mutant !== "stale-api-contract";
    results.push({
      id: "int-api-contract",
      layer: "integration",
      name: "API response matches CheckoutReceipt Zod schema",
      passed: contractOk,
      durationMs: 44,
      failureReason: contractOk ? undefined : "Missing required field `receiptId` in JSON response",
    });
  }

  if (enabledLayers.e2e) {
    const r4 = calculateOrderTotal(
      { items: [{ price: 120, qty: 2 }], discountRate: 0.1, shippingCost: 20, freeShippingThreshold: 200 },
      mutant
    );
    const e2eOk = r4 === 216 && mutant !== "stale-api-contract";
    results.push({
      id: "e2e-checkout-flow",
      layer: "e2e",
      name: "Browser: add to cart -> apply coupon -> confirm receipt",
      passed: e2eOk,
      durationMs: 420,
      failureReason: e2eOk
        ? undefined
        : mutant === "stale-api-contract"
          ? "UI crash: receipt confirmation banner did not render"
          : `Displayed order total mismatch (${r4} !== 216)`,
    });
  }

  const firstFailure = results.find((r) => !r.passed);
  const totalDurationMs = results.reduce((sum, r) => sum + r.durationMs, 0);

  return {
    mutant,
    caught: Boolean(firstFailure),
    caughtByLayer: firstFailure ? firstFailure.layer : null,
    totalDurationMs,
    results,
  };
}
