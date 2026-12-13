"use client";

import { useState } from "react";
import { Pause, Play } from "@phosphor-icons/react";
import { useReducedMotion } from "framer-motion";
import type { PrincipleSlug } from "@/core/principles/catalog";
import { FLOW_DIAGRAMS } from "@/core/principles/flow-diagrams";
import { pickText, type Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import {
  CachingTopology,
  IdempotencyTopology,
  IndexingTopology,
  MemoizationTopology,
  RateLimitTopology,
} from "./flow-diagrams/topologies-part1";
import {
  DevOpsTopology,
  LoadBalancingTopology,
  MessagingTopology,
  TestingTopology,
  UxArchitectureTopology,
} from "./flow-diagrams/topologies-part2";

function renderTopology(
  slug: PrincipleSlug,
  props: { locale: Locale; animate: boolean; activeStep: number | null }
) {
  switch (slug) {
    case "indexing":
      return <IndexingTopology {...props} />;
    case "caching":
      return <CachingTopology {...props} />;
    case "idempotency":
      return <IdempotencyTopology {...props} />;
    case "rate-limit":
      return <RateLimitTopology {...props} />;
    case "memoization":
      return <MemoizationTopology {...props} />;
    case "ux-architecture":
      return <UxArchitectureTopology {...props} />;
    case "load-balancing":
      return <LoadBalancingTopology {...props} />;
    case "messaging":
      return <MessagingTopology {...props} />;
    case "testing":
      return <TestingTopology {...props} />;
    case "devops":
      return <DevOpsTopology {...props} />;
  }
}

export function VisualFlowDiagram({
  slug,
  locale,
}: {
  slug: PrincipleSlug;
  locale: Locale;
}) {
  const spec = FLOW_DIAGRAMS[slug];
  const prefersReduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [activeStep, setActiveStep] = useState<number | null>(null);

  const isAnimating = !paused && !prefersReduced;
  const isPt = locale === "pt";

  const steps = [
    { num: 1, text: pickText(spec.withPrinciple.step1, locale) },
    { num: 2, text: pickText(spec.withPrinciple.step2, locale) },
    { num: 3, text: pickText(spec.withPrinciple.step3, locale) },
    { num: 4, text: pickText(spec.withPrinciple.step4, locale) },
    { num: 5, text: pickText(spec.withPrinciple.step5, locale) },
  ];

  return (
    <section className="surface-card rounded-2xl p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#313131] pb-4">
        <div className="min-w-0">
          <p className="caption-4 font-mono text-zinc-400">
            {isPt
              ? "Leitura visual didática · Sem vs. Com"
              : "Visual guide · Without vs. With"}
          </p>
          <h2 className="heading-5 mt-1 text-white">
            {pickText(spec.questionTitle, locale)}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setPaused((v) => !v)}
          className="button-sm focus-ring inline-flex shrink-0 items-center gap-2 rounded-lg border border-[#313131] bg-[#1f1f1f] px-3 py-2 text-zinc-200 transition-colors duration-300 hover:bg-[#272727] hover:text-white active:scale-[0.98]"
        >
          {isAnimating ? (
            <Pause size={14} weight="bold" />
          ) : (
            <Play size={14} weight="bold" />
          )}
          <span>
            {isAnimating
              ? isPt
                ? "Pausar fluxo"
                : "Pause flow"
              : isPt
                ? "Animar fluxo"
                : "Play flow"}
          </span>
        </button>
      </div>

      <p className="caption-5 mt-4 font-mono text-zinc-500 sm:hidden">
        {isPt
          ? "Deslize o diagrama horizontalmente para ver cada etapa em detalhe."
          : "Swipe the diagram horizontally to inspect every step in detail."}
      </p>

      {/* Dedicated animated topology for this engineering principle */}
      <div className="mt-4 sm:mt-6">
        {renderTopology(slug, { locale, animate: isAnimating, activeStep })}
      </div>

      {/* Interactive step highlight strip */}
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-5">
        {steps.map((s) => {
          const selected = activeStep === s.num;
          return (
            <button
              key={s.num}
              type="button"
              onMouseEnter={() => setActiveStep(s.num)}
              onMouseLeave={() => setActiveStep(null)}
              onClick={() => setActiveStep(selected ? null : s.num)}
              className={cn(
                "caption-5 focus-ring rounded-lg border px-3 py-2 text-left transition-colors duration-300",
                selected
                  ? "border-white bg-[#272727] text-white"
                  : "border-[#313131] bg-[#181818] text-zinc-400 hover:bg-[#1f1f1f] hover:text-zinc-200"
              )}
            >
              {s.text}
            </button>
          );
        })}
      </div>
    </section>
  );
}
