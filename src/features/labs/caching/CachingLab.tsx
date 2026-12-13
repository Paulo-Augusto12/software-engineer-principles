"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Flame, RefreshCw, Trash2, Zap } from "lucide-react";
import type { Locale } from "@/i18n/config";

const CachingScene3D = dynamic(
  () => import("./CachingScene3D").then((m) => m.CachingScene3D),
  { ssr: false }
);

interface CacheResponse {
  source: "CACHE_HIT" | "CACHE_MISS" | "BYPASS_DB";
  latencyMs: number;
  ttlRemainingMs: number;
  stats: {
    hits: number;
    misses: number;
    hitRate: number;
    size: number;
  };
}

export function CachingLab({ locale }: { locale: Locale }) {
  const [region, setRegion] = useState<"latam" | "north-america" | "europe" | "apac">("latam");
  const [useCache, setUseCache] = useState(true);
  const [ttlSec, setTtlSec] = useState(12);
  const [loading, setLoading] = useState(false);
  const [lastSource, setLastSource] = useState<"IDLE" | "CACHE_HIT" | "CACHE_MISS" | "BYPASS_DB">("IDLE");
  const [ttlRemainingMs, setTtlRemainingMs] = useState(0);
  const [pulseId, setPulseId] = useState(0);
  const [stats, setStats] = useState({ hits: 0, misses: 0, hitRate: 0, size: 0 });
  const [history, setHistory] = useState<{ id: number; source: string; latencyMs: number; region: string }[]>([]);

  useEffect(() => {
    if (ttlRemainingMs <= 0) return;
    const timer = setInterval(() => {
      setTtlRemainingMs((prev) => Math.max(0, prev - 200));
    }, 200);
    return () => clearInterval(timer);
  }, [ttlRemainingMs]);

  async function fireRequest() {
    setLoading(true);
    try {
      const res = await fetch("/api/labs/caching", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ region, useCache, ttlMs: ttlSec * 1000 }),
      });
      const data = (await res.json()) as CacheResponse;
      setLastSource(data.source);
      setTtlRemainingMs(data.ttlRemainingMs);
      setStats(data.stats);
      setPulseId((n) => n + 1);
      setHistory((prev) => [
        { id: Date.now() + Math.random(), source: data.source, latencyMs: data.latencyMs, region },
        ...prev.slice(0, 9),
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function fireBurst() {
    for (let i = 0; i < 4; i++) {
      await fireRequest();
    }
  }

  async function invalidate() {
    await fetch(`/api/labs/caching?region=${region}`, { method: "DELETE" });
    setTtlRemainingMs(0);
    setLastSource("IDLE");
  }

  const ttlRatio = ttlSec > 0 ? Math.min(1, ttlRemainingMs / (ttlSec * 1000)) : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-3 lg:col-span-7">
          <CachingScene3D lastSource={lastSource} ttlRatio={ttlRatio} pulseId={pulseId} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">Hit Ratio</div>
              <div className="mt-1 font-mono text-lg font-bold text-emerald-300">{stats.hitRate}%</div>
            </div>
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">Hits / Miss</div>
              <div className="mt-1 font-mono text-lg font-bold text-white">
                {stats.hits} / {stats.misses}
              </div>
            </div>
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">Last Source</div>
              <div className="mt-1 break-words font-mono text-xs font-bold text-purple-300">{lastSource}</div>
            </div>
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">TTL Left</div>
              <div className="mt-1 font-mono text-lg font-bold text-sky-300">
                {(ttlRemainingMs / 1000).toFixed(1)}s
              </div>
            </div>
          </div>
        </div>

        <div className="glass-panel min-w-0 space-y-4 rounded-2xl p-4 sm:p-6 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-white">
              {locale === "pt" ? "Controle de Cache-Aside" : "Cache-Aside Controls"}
            </span>
            <button
              type="button"
              onClick={() => setUseCache((v) => !v)}
              className={`rounded-full px-3 py-1 text-xs font-mono font-semibold transition ${
                useCache
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40"
                  : "bg-amber-500/20 text-amber-300 border border-amber-400/40"
              }`}
            >
              {useCache ? "CACHE ON" : "CACHE OFF (BYPASS)"}
            </button>
          </div>

          <div>
            <label className="text-xs font-mono text-zinc-400">
              {locale === "pt" ? "Chave do Relatório (Região)" : "Report Cache Key (Region)"}
            </label>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(["latam", "north-america", "europe", "apac"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRegion(r)}
                  className={`rounded-lg border px-3 py-2 text-xs font-mono transition ${
                    region === r
                      ? "border-purple-400 bg-purple-500/20 text-white"
                      : "border-[#313131] bg-[#1f1f1f] text-zinc-400 hover:text-white"
                  }`}
                >
                  analytics:{r}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-mono text-zinc-400">
              <span>TTL (Time-To-Live)</span>
              <span className="text-purple-300">{ttlSec}s</span>
            </div>
            <input
              type="range"
              min={4}
              max={30}
              value={ttlSec}
              onChange={(e) => setTtlSec(Number(e.target.value))}
              className="mt-2 w-full accent-purple-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              disabled={loading}
              onClick={fireRequest}
              className="flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-[#000000] active:scale-[0.98] transition hover:bg-zinc-200 disabled:opacity-50"
            >
              <Zap className="h-3.5 w-3.5" />
              {locale === "pt" ? "Enviar 1 Req" : "Send 1 Req"}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={fireBurst}
              className="flex items-center justify-center gap-2 rounded-xl border border-sky-400/35 bg-sky-500/15 px-3 py-2 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/25 disabled:opacity-50"
            >
              <Flame className="h-3.5 w-3.5" />
              {locale === "pt" ? "Rajada 4x" : "Burst 4x"}
            </button>
          </div>

          <button
            type="button"
            onClick={invalidate}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {locale === "pt" ? "Invalidar Chave Agora" : "Invalidate Key Now"}
          </button>

          {/* Request Log */}
          <div className="space-y-1.5 pt-2 border-t border-[#313131]">
            <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
              <RefreshCw className="h-3 w-3" />
              {locale === "pt" ? "Telemetria de Requisições" : "Request Telemetry"}
            </div>
            <div className="max-h-36 space-y-1 overflow-y-auto">
              {history.length === 0 ? (
                <p className="text-xs text-zinc-500">
                  {locale === "pt" ? "Nenhuma requisição disparada ainda." : "No requests sent yet."}
                </p>
              ) : (
                history.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#1f1f1f] px-3 py-2 font-mono text-xs"
                  >
                    <span
                      className={
                        item.source === "CACHE_HIT"
                          ? "text-emerald-400"
                          : "text-amber-300"
                      }
                    >
                      {item.source}
                    </span>
                    <span className="text-zinc-400">{item.region}</span>
                    <span className="font-semibold text-white">{item.latencyMs} ms</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
