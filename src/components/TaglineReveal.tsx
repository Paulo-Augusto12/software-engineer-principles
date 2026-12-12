"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

interface TaglineRevealProps {
  text: string;
}

/**
 * Scroll-linked word reveal section.
 * Words start muted (~28% opacity) and illuminate in reading order as the block
 * crosses the viewport, throttled via rAF with instant full contrast under
 * prefers-reduced-motion.
 */
export function TaglineReveal({ text }: TaglineRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const words = text.split(" ");
  const [activeCount, setActiveCount] = useState(0);

  useEffect(() => {
    if (prefersReduced) {
      return;
    }

    let rafId: number | null = null;

    const updateProgress = () => {
      rafId = null;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;

      // Trigger starts when top enters 82% of viewport, completes around 34%
      const start = vh * 0.82;
      const end = vh * 0.34;
      const raw = (start - rect.top) / Math.max(1, start - end);
      const clamped = Math.max(0, Math.min(1, raw));
      const nextCount = Math.round(clamped * words.length);
      setActiveCount(nextCount);
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [prefersReduced, words.length]);

  const effectiveActiveCount = prefersReduced ? words.length : activeCount;

  return (
    <section
      ref={containerRef}
      aria-label="Core engineering principle"
      className="mx-auto max-w-6xl px-4 py-24 sm:px-6"
    >
      <p className="heading-2 max-w-[680px]">
        {words.map((word, index) => {
          const lit = index < effectiveActiveCount;
          return (
            <span
              key={`${word}-${index}`}
              className="inline-block transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                opacity: lit ? 1 : 0.28,
                marginRight: "0.28em",
              }}
            >
              {word}
            </span>
          );
        })}
      </p>
    </section>
  );
}
