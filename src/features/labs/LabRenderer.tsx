"use client";

import type { PrincipleSlug } from "@/core/principles/catalog";
import type { Locale } from "@/i18n/config";
import { IndexingLab } from "./indexing/IndexingLab";
import { CachingLab } from "./caching/CachingLab";
import { IdempotencyLab } from "./idempotency/IdempotencyLab";
import { RateLimitLab } from "./rate-limit/RateLimitLab";
import { MemoizationLab } from "./memoization/MemoizationLab";
import { UxArchitectureLab } from "./ux-architecture/UxArchitectureLab";
import { LoadBalancingLab } from "./load-balancing/LoadBalancingLab";
import { MessagingLab } from "./messaging/MessagingLab";
import { TestingLab } from "./testing/TestingLab";
import { DevOpsLab } from "./devops/DevOpsLab";

export function LabRenderer({
  slug,
  locale,
}: {
  slug: PrincipleSlug;
  locale: Locale;
}) {
  switch (slug) {
    case "indexing":
      return <IndexingLab locale={locale} />;
    case "caching":
      return <CachingLab locale={locale} />;
    case "idempotency":
      return <IdempotencyLab locale={locale} />;
    case "rate-limit":
      return <RateLimitLab locale={locale} />;
    case "memoization":
      return <MemoizationLab locale={locale} />;
    case "ux-architecture":
      return <UxArchitectureLab locale={locale} />;
    case "load-balancing":
      return <LoadBalancingLab locale={locale} />;
    case "messaging":
      return <MessagingLab locale={locale} />;
    case "testing":
      return <TestingLab locale={locale} />;
    case "devops":
      return <DevOpsLab locale={locale} />;
  }
}
