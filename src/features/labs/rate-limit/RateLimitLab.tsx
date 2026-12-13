"use client";

import { useEffect, useId, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Flame, Play, RotateCcw, Shield, ShieldAlert, Square } from "lucide-react";
import type { RateLimitAlgorithm } from "@/core/engines/rate-limiter";
import type { Locale } from "@/i18n/config";

const RateLimitScene3D = dynamic(
  () => import("./RateLimitScene3D").then((m) => m.RateLimitScene3D),
  { ssr: false }
);

export function RateLimitLab({ locale }: { locale: Locale }) {
  const reactId = useId();
  const clientKey = `rl_${reactId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const [enabled, setEnabled] = useState(true);
  const [algorithm, setAlgorithm] = useState<RateLimitAlgorithm>("token-bucket");
  const [capacity, setCapacity] = useState(8);
  const [refillPerSecond, setRefillPerSecond] = useState(2);
  const [remaining, setRemaining] = useState(8);
  const [accepted, setAccepted] = useState(0);
  const [blocked, setBlocked] = useState(0);
  const [lastStatus, setLastStatus] = useState<200 | 429 | null>(null);
  const [lastHeaders, setLastHeaders] = useState<Record<string, string>>({});
  const [autoFlood, setAutoFlood] = useState(false);

  const sendReqRef = useRef<() => Promise<void>>(async () => {});

  const sendRequest = async () => {
    const res = await fetch("/api/labs/rate-limit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientKey,
        algorithm,
        enabled,
        capacity,
        refillPerSecond,
        windowMs: 5000,
      }),
    });
    const data = await res.json();
    const status = res.status === 429 ? 429 : 200;
    setLastStatus(status);
    setRemaining(data.remaining ?? 0);
    if (status === 200) setAccepted((c) => c + 1);
    else setBlocked((c) => c + 1);

    setLastHeaders({
      Status: status === 200 ? "200 OK" : "429 Too Many Requests",
      "X-RateLimit-Limit": res.headers.get("X-RateLimit-Limit") ?? String(capacity),
      "X-RateLimit-Remaining": res.headers.get("X-RateLimit-Remaining") ?? String(data.remaining ?? 0),
      ...(res.headers.get("Retry-After")
        ? { "Retry-After": `${res.headers.get("Retry-After")}s` }
        : {}),
    });
  };

  useEffect(() => {
    sendReqRef.current = sendRequest;
  });

  useEffect(() => {
    if (!autoFlood) return;
    const id = setInterval(() => {
      void sendReqRef.current();
    }, 220);
    return () => clearInterval(id);
  }, [autoFlood]);

  async function fireBurst(n: number) {
    await Promise.all(Array.from({ length: n }, () => sendRequest()));
  }

  async function resetBucket() {
    setAutoFlood(false);
    await fetch(`/api/labs/rate-limit?clientKey=${clientKey}`, { method: "DELETE" });
    setAccepted(0);
    setBlocked(0);
    setRemaining(capacity);
    setLastStatus(null);
    setLastHeaders({});
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-3 lg:col-span-7">
          <RateLimitScene3D
            capacity={capacity}
            remaining={remaining}
            lastStatus={lastStatus}
            enabled={enabled}
          />
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">HTTP 200 OK</div>
              <div className="mt-1 font-mono text-xl font-bold text-emerald-300">{accepted}</div>
            </div>
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">HTTP 429 Blocked</div>
              <div className="mt-1 font-mono text-xl font-bold text-rose-400">{blocked}</div>
            </div>
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">Remaining</div>
              <div className="mt-1 font-mono text-xl font-bold text-amber-300">{remaining}</div>
            </div>
          </div>
        </div>

        <div className="glass-panel min-w-0 space-y-4 rounded-2xl p-4 sm:p-6 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-white">
              {locale === "pt" ? "Gateway Rate Limiter" : "Gateway Rate Limiter"}
            </span>
            <button
              type="button"
              onClick={() => setEnabled((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-mono font-semibold ${
                enabled
                  ? "border-amber-400/45 bg-amber-500/20 text-amber-200"
                  : "border-rose-400/45 bg-rose-500/20 text-rose-200"
              }`}
            >
              {enabled ? <Shield className="h-3.5 w-3.5" /> : <ShieldAlert className="h-3.5 w-3.5" />}
              {enabled ? "LIMITER ON" : "NO LIMIT"}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(["token-bucket", "sliding-window"] as const).map((alg) => (
              <button
                key={alg}
                type="button"
                onClick={() => setAlgorithm(alg)}
                className={`rounded-xl border px-3 py-2 text-xs font-mono transition ${
                  algorithm === alg
                    ? "border-amber-400 bg-amber-500/20 text-white"
                    : "border-[#313131] bg-[#1f1f1f] text-zinc-400 hover:text-white"
                }`}
              >
                {alg}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-mono text-zinc-400">
                <span>{locale === "pt" ? "Capacidade / Limite" : "Bucket Capacity / Limit"}</span>
                <span className="text-amber-300">{capacity} req</span>
              </div>
              <input
                type="range"
                min={3}
                max={20}
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                className="mt-1.5 w-full accent-amber-500"
              />
            </div>

            {algorithm === "token-bucket" && (
              <div>
                <div className="flex justify-between text-xs font-mono text-zinc-400">
                  <span>{locale === "pt" ? "Taxa de Recarga" : "Refill Rate"}</span>
                  <span className="text-amber-300">{refillPerSecond} tokens/s</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={6}
                  step={0.5}
                  value={refillPerSecond}
                  onChange={(e) => setRefillPerSecond(Number(e.target.value))}
                  className="mt-1.5 w-full accent-amber-500"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={sendRequest}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#313131] bg-[#1f1f1f] px-3 py-2 text-xs font-semibold text-white hover:bg-white/10"
            >
              <Play className="h-3.5 w-3.5 text-emerald-400" />
              {locale === "pt" ? "Disparar 1x" : "Fire 1 Req"}
            </button>
            <button
              type="button"
              onClick={() => fireBurst(10)}
              className="flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-zinc-950 hover:bg-zinc-200"
            >
              <Flame className="h-3.5 w-3.5" />
              {locale === "pt" ? "Rajada 10x" : "Fire 10x Burst"}
            </button>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setAutoFlood((v) => !v)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                autoFlood
                  ? "border-rose-400 bg-rose-500/20 text-rose-200"
                  : "border-sky-400/35 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25"
              }`}
            >
              {autoFlood ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {autoFlood
                ? locale === "pt"
                  ? "Parar Tráfego Contínuo"
                  : "Stop Auto Traffic"
                : locale === "pt"
                  ? "Simular Bot (4.5 req/s)"
                  : "Simulate Bot (4.5 req/s)"}
            </button>
            <button
              type="button"
              onClick={resetBucket}
              className="rounded-xl border border-[#313131] bg-[#1f1f1f] px-3 py-2 text-zinc-300 hover:text-white"
              title="Reset"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <div className="rounded-xl border border-[#313131] bg-[#131209] p-3 font-mono text-xs">
            <div className="text-zinc-400 mb-1.5">HTTP Response Headers</div>
            {Object.keys(lastHeaders).length === 0 ? (
              <div className="text-zinc-500">Waiting for request...</div>
            ) : (
              Object.entries(lastHeaders).map(([k, v]) => (
                <div key={k} className="flex flex-wrap justify-between gap-1">
                  <span className="text-sky-400">{k}:</span>
                  <span className={v.includes("429") ? "text-rose-400 font-bold" : "text-zinc-200"}>
                    {v}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
