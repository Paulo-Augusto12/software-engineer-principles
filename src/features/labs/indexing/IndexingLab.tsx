"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Database, Gauge, Play, Search, Zap } from "lucide-react";
import type { Locale } from "@/i18n/config";

const IndexingScene3D = dynamic(
  () => import("./IndexingScene3D").then((m) => m.IndexingScene3D),
  { ssr: false }
);

interface BenchmarkResult {
  source: string;
  dbMode: string;
  totalRows: number;
  rowsScanned: number;
  rowsReturned: number;
  executionTimeMs: number;
  planNodeType: string;
  explainText: string;
  notice?: string;
}

const PRESETS = [
  { labelPt: "Registro #42.000 (E-mail exato)", labelEn: "Row #42,000 (Exact Email)", mode: "email" as const, query: "engineer.42000@acme-lab.dev" },
  { labelPt: "Registro #49.999 (Final da tabela)", labelEn: "Row #49,999 (End of Table)", mode: "email" as const, query: "engineer.49999@acme-lab.dev" },
  { labelPt: "Categoria 'fintech'", labelEn: "Category 'fintech'", mode: "category" as const, query: "fintech" },
];

export function IndexingLab({ locale }: { locale: Locale }) {
  const [mode, setMode] = useState<"email" | "category">("email");
  const [query, setQuery] = useState("engineer.42000@acme-lab.dev");
  const [loading, setLoading] = useState(false);
  const [seqResult, setSeqResult] = useState<BenchmarkResult | null>(null);
  const [idxResult, setIdxResult] = useState<BenchmarkResult | null>(null);
  const [activeVisual, setActiveVisual] = useState<"idle" | "seq" | "index">("idle");
  const [scanTick, setScanTick] = useState(0);

  async function runSingle(useIndex: boolean) {
    setLoading(true);
    setActiveVisual(useIndex ? "index" : "seq");
    setScanTick((t) => t + 1);
    try {
      const res = await fetch("/api/labs/indexing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, query, useIndex }),
      });
      const data = (await res.json()) as BenchmarkResult;
      if (useIndex) setIdxResult(data);
      else setSeqResult(data);
    } finally {
      setLoading(false);
    }
  }

  async function runRace() {
    await runSingle(false);
    await runSingle(true);
  }

  const speedup =
    seqResult && idxResult && idxResult.executionTimeMs > 0
      ? (seqResult.executionTimeMs / idxResult.executionTimeMs).toFixed(1)
      : null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 3D Stage */}
        <div className="min-w-0 space-y-3 lg:col-span-7">
          <IndexingScene3D activeMode={activeVisual} scanTick={scanTick} />
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#313131] bg-[#181818] px-4 py-2 text-xs font-mono text-zinc-300">
            <span className="min-w-0 break-words">
              {activeVisual === "seq"
                ? locale === "pt"
                  ? "Seq Scan: varrendo todas as páginas de disco linearmente O(N)"
                  : "Seq Scan: scanning every disk page linearly O(N)"
                : activeVisual === "index"
                  ? locale === "pt"
                    ? "B-Tree Index Scan: 3 saltos diretos até o registro O(log N)"
                    : "B-Tree Index Scan: 3 direct tree hops to target row O(log N)"
                  : locale === "pt"
                    ? "Dispare uma consulta para animar Seq Scan vs. B-Tree em 3D"
                    : "Run a query to animate Seq Scan vs. B-Tree in 3D"}
            </span>
            {speedup && (
              <span className="shrink-0 rounded-full bg-emerald-500/20 px-3 py-0.5 font-semibold text-emerald-300">
                {speedup}x {locale === "pt" ? "mais rápido" : "faster"}
              </span>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="glass-panel flex min-w-0 flex-col justify-between rounded-2xl p-4 sm:p-6 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Search className="h-4 w-4 text-emerald-400" />
              {locale === "pt" ? "Controles da Consulta (50.000 linhas)" : "Query Controls (50,000 rows)"}
            </div>

            <div className="flex flex-wrap gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.query}
                  type="button"
                  onClick={() => {
                    setMode(preset.mode);
                    setQuery(preset.query);
                  }}
                  className="rounded-lg border border-[#313131] bg-[#1f1f1f] px-3 py-2 text-xs text-zinc-300 transition hover:border-emerald-400/40 hover:text-white"
                >
                  {locale === "pt" ? preset.labelPt : preset.labelEn}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-mono text-zinc-400">
                WHERE {mode}_{activeVisual === "index" ? "indexed" : "unindexed"} =
              </label>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-xl border border-[#313131] bg-[#1f1f1f] px-3 py-2 font-mono text-xs text-white focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => runSingle(false)}
                className="flex items-center justify-center gap-2 rounded-xl border border-amber-400/35 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25 disabled:opacity-50"
              >
                <Database className="h-3.5 w-3.5" />
                {locale === "pt" ? "Sem Índice (Seq)" : "No Index (Seq)"}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => runSingle(true)}
                className="flex items-center justify-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/20 px-3 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/30 disabled:opacity-50"
              >
                <Zap className="h-3.5 w-3.5" />
                {locale === "pt" ? "Com B-Tree" : "With B-Tree"}
              </button>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={runRace}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-3 text-xs font-bold text-zinc-950 transition hover:bg-zinc-200 disabled:opacity-50"
            >
              <Play className="h-4 w-4" />
              {loading
                ? locale === "pt"
                  ? "Executando no servidor..."
                  : "Executing on server..."
                : locale === "pt"
                  ? "Comparar Ambos (Corrida Seq vs. B-Tree)"
                  : "Race Both (Seq Scan vs. B-Tree)"}
            </button>
          </div>

          {(seqResult?.notice || idxResult?.notice) && (
            <p className="mt-4 rounded-lg border border-amber-400/20 bg-amber-500/10 p-3 text-xs text-amber-200">
              {seqResult?.notice ?? idxResult?.notice}
            </p>
          )}
        </div>
      </div>

      {/* Live Telemetry Comparison */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="glass-panel min-w-0 rounded-2xl border-amber-500/20 p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono uppercase text-amber-400">
              {locale === "pt" ? "Sem Índice · Sequential Scan" : "No Index · Sequential Scan"}
            </span>
            <Gauge className="h-4 w-4 shrink-0 text-amber-400" />
          </div>
          {seqResult ? (
            <>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                <div className="rounded-xl bg-[#1f1f1f] p-3">
                  <div className="text-xs font-mono text-zinc-400">Execution</div>
                  <div className="mt-0.5 font-mono text-lg font-bold text-amber-300">
                    {seqResult.executionTimeMs} ms
                  </div>
                </div>
                <div className="rounded-xl bg-[#1f1f1f] p-3">
                  <div className="text-xs font-mono text-zinc-400">Scanned</div>
                  <div className="mt-0.5 font-mono text-lg font-bold text-white">
                    {seqResult.rowsScanned.toLocaleString()}
                  </div>
                </div>
                <div className="col-span-2 rounded-xl bg-[#1f1f1f] p-3 sm:col-span-1">
                  <div className="text-xs font-mono text-zinc-400">Plan</div>
                  <div className="mt-0.5 font-mono text-xs font-bold text-amber-200">
                    {seqResult.planNodeType}
                  </div>
                </div>
              </div>
              <pre className="mt-3 overflow-x-auto rounded-xl border border-[#313131] bg-[#131209] p-3 font-mono text-xs text-amber-100/90">
                {seqResult.explainText}
              </pre>
            </>
          ) : (
            <p className="mt-4 text-xs text-zinc-500">
              {locale === "pt" ? "Execute o teste sem índice para inspecionar o EXPLAIN ANALYZE." : "Run the unindexed query to inspect EXPLAIN ANALYZE."}
            </p>
          )}
        </div>

        <div className="glass-panel min-w-0 rounded-2xl border-emerald-500/20 p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono uppercase text-emerald-400">
              {locale === "pt" ? "Com Índice · B-Tree Index Scan" : "With Index · B-Tree Index Scan"}
            </span>
            <Zap className="h-4 w-4 shrink-0 text-emerald-400" />
          </div>
          {idxResult ? (
            <>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                <div className="rounded-xl bg-[#1f1f1f] p-3">
                  <div className="text-xs font-mono text-zinc-400">Execution</div>
                  <div className="mt-0.5 font-mono text-lg font-bold text-emerald-300">
                    {idxResult.executionTimeMs} ms
                  </div>
                </div>
                <div className="rounded-xl bg-[#1f1f1f] p-3">
                  <div className="text-xs font-mono text-zinc-400">Scanned</div>
                  <div className="mt-0.5 font-mono text-lg font-bold text-white">
                    {idxResult.rowsScanned.toLocaleString()}
                  </div>
                </div>
                <div className="col-span-2 rounded-xl bg-[#1f1f1f] p-3 sm:col-span-1">
                  <div className="text-xs font-mono text-zinc-400">Plan</div>
                  <div className="mt-0.5 font-mono text-xs font-bold text-emerald-200">
                    {idxResult.planNodeType}
                  </div>
                </div>
              </div>
              <pre className="mt-3 overflow-x-auto rounded-xl border border-[#313131] bg-[#131209] p-3 font-mono text-xs text-emerald-100/90">
                {idxResult.explainText}
              </pre>
            </>
          ) : (
            <p className="mt-4 text-xs text-zinc-500">
              {locale === "pt" ? "Execute o teste com índice B-Tree para comparar." : "Run the indexed B-Tree query to compare."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
