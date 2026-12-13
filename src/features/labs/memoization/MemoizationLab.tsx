"use client";

import { memo, Profiler, useCallback, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Activity, Cpu, RefreshCw, Sparkles } from "lucide-react";
import type { Locale } from "@/i18n/config";

const MemoizationScene3D = dynamic(
  () => import("./MemoizationScene3D").then((m) => m.MemoizationScene3D),
  { ssr: false }
);

interface MetricItem {
  id: string;
  service: string;
  baseLoad: number;
}

const BASE_ITEMS: MetricItem[] = [
  { id: "svc-1", service: "checkout-api", baseLoad: 42 },
  { id: "svc-2", service: "search-indexer", baseLoad: 78 },
  { id: "svc-3", service: "billing-worker", baseLoad: 64 },
  { id: "svc-4", service: "auth-gateway", baseLoad: 29 },
  { id: "svc-5", service: "analytics-agg", baseLoad: 91 },
];

function computeHeavyScore(items: MetricItem[], filter: string): { rows: (MetricItem & { score: number })[]; computeMs: number } {
  const started = performance.now();
  const normalized = filter.trim().toLowerCase();
  const filtered = items.filter((i) => i.service.includes(normalized));

  const rows = filtered.map((item) => {
    let acc = item.baseLoad;
    for (let i = 0; i < 45_000; i++) {
      acc = (acc * 1.00001 + Math.sin(i)) % 1000;
    }
    return { ...item, score: Math.round(Math.abs(acc) % 100) };
  });

  return {
    rows,
    computeMs: Number((performance.now() - started).toFixed(2)),
  };
}

function HeavyListContent({
  rows,
  onPing,
}: {
  rows: (MetricItem & { score: number })[];
  onPing: (id: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      {rows.map((row) => (
        <button
          key={row.id}
          type="button"
          onClick={() => onPing(row.id)}
          className="flex w-full items-center justify-between rounded-lg border border-[#313131] bg-[#1f1f1f] px-3 py-2 text-xs font-mono transition hover:border-sky-400/40"
        >
          <span className="text-zinc-200">{row.service}</span>
          <span className="text-sky-300">score: {row.score}</span>
        </button>
      ))}
    </div>
  );
}

const MemoizedHeavyList = memo(HeavyListContent);

export function MemoizationLab({ locale }: { locale: Locale }) {
  const [memoEnabled, setMemoEnabled] = useState(true);
  const [unrelatedCounter, setUnrelatedCounter] = useState(0);
  const [filter, setFilter] = useState("");
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [cascadeTick, setCascadeTick] = useState(0);
  const [lastTriggeredSubtree, setLastTriggeredSubtree] = useState(false);
  const [parentCommits, setParentCommits] = useState(1);
  const [subtreeCommits, setSubtreeCommits] = useState(1);

  const memoizedComputed = useMemo(
    () => computeHeavyScore(BASE_ITEMS, filter),
    [filter]
  );

  const activeComputed = memoEnabled
    ? memoizedComputed
    : computeHeavyScore(BASE_ITEMS, filter);

  const stableOnPing = useCallback((id: string) => {
    setSelectedService(id);
  }, []);

  const unstableOnPing = (id: string) => {
    setSelectedService(id);
  };

  function triggerUnrelatedParentUpdate() {
    setUnrelatedCounter((c) => c + 1);
    setParentCommits((c) => c + 1);
    setCascadeTick((t) => t + 1);
    setLastTriggeredSubtree(!memoEnabled);
    if (!memoEnabled) {
      setSubtreeCommits((c) => c + 1);
    }
  }

  function handleFilterChange(next: string) {
    setFilter(next);
    setParentCommits((c) => c + 1);
    setSubtreeCommits((c) => c + 1);
    setCascadeTick((t) => t + 1);
    setLastTriggeredSubtree(true);
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-3 lg:col-span-7">
          <MemoizationScene3D
            memoEnabled={memoEnabled}
            cascadeTick={cascadeTick}
            lastReRenderedSubtree={lastTriggeredSubtree}
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">Parent Commits</div>
              <div className="mt-1 font-mono text-xl font-bold text-sky-300">
                {parentCommits}
              </div>
            </div>
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">HeavyList Renders</div>
              <div
                className={`mt-1 font-mono text-xl font-bold ${
                  memoEnabled ? "text-emerald-300" : "text-rose-400"
                }`}
              >
                {subtreeCommits}
              </div>
            </div>
            <div className="glass-panel col-span-2 rounded-xl p-3 sm:col-span-1">
              <div className="text-xs font-mono text-zinc-400">Last Calc Time</div>
              <div className="mt-1 font-mono text-xl font-bold text-white">
                {memoEnabled && !lastTriggeredSubtree ? "0.00 ms" : `${activeComputed.computeMs} ms`}
              </div>
            </div>
          </div>
        </div>

        <div className="glass-panel min-w-0 space-y-4 rounded-2xl p-4 sm:p-6 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Cpu className="h-4 w-4 text-sky-400" />
              {locale === "pt" ? "Profiler React Ao Vivo" : "Live React Profiler"}
            </div>
            <button
              type="button"
              onClick={() => {
                setMemoEnabled((v) => !v);
                setLastTriggeredSubtree(false);
              }}
              className={`rounded-full border px-3 py-1 text-xs font-mono font-semibold transition ${
                memoEnabled
                  ? "border-emerald-400/45 bg-emerald-500/20 text-emerald-200"
                  : "border-rose-400/45 bg-rose-500/20 text-rose-200"
              }`}
            >
              {memoEnabled ? "memo + useMemo ON" : "UNOPTIMIZED"}
            </button>
          </div>

          <p className="text-xs leading-relaxed text-zinc-400">
            {locale === "pt"
              ? "Clique no botão abaixo para atualizar um estado que NÃO afeta a lista pesada. Compare o contador de renders e a árvore 3D com memoização ligada vs. desligada."
              : "Click below to update parent state unrelated to the expensive list. Compare render counts and the 3D tree with memoization ON vs. OFF."}
          </p>

          <button
            type="button"
            onClick={triggerUnrelatedParentUpdate}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-3 text-xs font-bold text-zinc-950 transition hover:bg-zinc-200"
          >
            <RefreshCw className="h-4 w-4" />
            {locale === "pt"
              ? `Atualizar Estado do Pai (Contador: ${unrelatedCounter})`
              : `Update Unrelated Parent State (Count: ${unrelatedCounter})`}
          </button>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-zinc-400">
              {locale === "pt"
                ? "Filtrar lista (altera dependência real do useMemo)"
                : "Filter list (real useMemo dependency)"}
            </label>
            <input
              value={filter}
              onChange={(e) => handleFilterChange(e.target.value)}
              placeholder="api, worker, auth..."
              className="w-full rounded-xl border border-[#313131] bg-[#1f1f1f] px-3 py-2 font-mono text-xs text-white focus:border-sky-400 focus:outline-none"
            />
          </div>

          <div className="border-t border-[#313131] pt-3">
            <div className="mb-2 flex items-center justify-between text-xs font-mono text-zinc-400">
              <span className="inline-flex items-center gap-2">
                <Activity className="h-3.5 w-3.5 text-sky-400" />
                HeavyList ({activeComputed.rows.length} items)
              </span>
              {selectedService && (
                <span className="inline-flex items-center gap-1 text-emerald-300">
                  <Sparkles className="h-3 w-3" /> {selectedService}
                </span>
              )}
            </div>

            <Profiler id="heavy-list" onRender={() => {}}>
              {memoEnabled ? (
                <MemoizedHeavyList
                  rows={activeComputed.rows}
                  onPing={stableOnPing}
                />
              ) : (
                <HeavyListContent
                  rows={activeComputed.rows}
                  onPing={unstableOnPing}
                />
              )}
            </Profiler>
          </div>
        </div>
      </div>
    </div>
  );
}
