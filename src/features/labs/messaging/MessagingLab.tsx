"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Flame, Layers, RotateCcw, Send } from "lucide-react";
import {
  createInitialBroker,
  enqueueBatch,
  tickWorkers,
  type BrokerSnapshot,
} from "@/core/engines/messaging-engine";
import type { Locale } from "@/i18n/config";

const MessagingScene3D = dynamic(
  () => import("./MessagingScene3D").then((m) => m.MessagingScene3D),
  { ssr: false }
);

export function MessagingLab({ locale }: { locale: Locale }) {
  const [asyncMode, setAsyncMode] = useState(true);
  const [workerCount, setWorkerCount] = useState(3);
  const [poisonRatio, setPoisonRatio] = useState(0.2);
  const [broker, setBroker] = useState<BrokerSnapshot>(() => createInitialBroker());
  const [lastApiLatencyMs, setLastApiLatencyMs] = useState(0);
  const [syncDropped, setSyncDropped] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setBroker((curr) => tickWorkers(curr, workerCount, 3));
    }, 650);
    return () => clearInterval(id);
  }, [workerCount]);

  function publishJobs(count: number) {
    if (!asyncMode) {
      // Synchronous mode: blocks HTTP response proportionally and drops overflow as 504 timeouts
      const simulatedLatency = Math.round(count * 380);
      setLastApiLatencyMs(simulatedLatency);
      if (count >= 10) {
        setSyncDropped((d) => d + Math.floor(count * 0.4));
      }
      setBroker((curr) => ({
        ...curr,
        processedCount: curr.processedCount + Math.ceil(count * (count >= 10 ? 0.6 : 1)),
      }));
      return;
    }

    setLastApiLatencyMs(24); // Instant 202 Accepted
    setBroker((curr) => enqueueBatch(curr, count, poisonRatio));
  }

  function reset() {
    setBroker(createInitialBroker());
    setLastApiLatencyMs(0);
    setSyncDropped(0);
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-3 lg:col-span-7">
          <MessagingScene3D
            asyncMode={asyncMode}
            queueDepth={broker.queue.length}
            dlqDepth={broker.dlq.length}
            workerCount={workerCount}
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">API Latency</div>
              <div
                className={`mt-1 font-mono text-lg font-bold ${
                  lastApiLatencyMs > 500 ? "text-rose-400" : "text-emerald-300"
                }`}
              >
                {lastApiLatencyMs} ms
              </div>
            </div>
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">Queued</div>
              <div className="mt-1 font-mono text-lg font-bold text-teal-300">
                {broker.queue.length}
              </div>
            </div>
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">Processed</div>
              <div className="mt-1 font-mono text-lg font-bold text-white">
                {broker.processedCount}
              </div>
            </div>
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">
                {asyncMode ? "DLQ" : "504 Timeouts"}
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-rose-400">
                {asyncMode ? broker.dlq.length : syncDropped}
              </div>
            </div>
          </div>
        </div>

        <div className="glass-panel min-w-0 space-y-4 rounded-2xl p-4 sm:p-6 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
              <Layers className="h-4 w-4 text-teal-400" />
              {locale === "pt" ? "Fila & Workers" : "Queue & Workers"}
            </span>
            <button
              type="button"
              onClick={() => setAsyncMode((v) => !v)}
              className={`rounded-full border px-3 py-1 text-xs font-mono font-semibold ${
                asyncMode
                  ? "border-teal-400/50 bg-teal-500/20 text-teal-200"
                  : "border-rose-400/50 bg-rose-500/20 text-rose-200"
              }`}
            >
              {asyncMode ? "ASYNC QUEUE (202)" : "SYNC HTTP BLOCKING"}
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-mono text-zinc-400">
                <span>{locale === "pt" ? "Workers Consumidores" : "Consumer Workers"}</span>
                <span className="text-emerald-300">{workerCount}</span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                value={workerCount}
                onChange={(e) => setWorkerCount(Number(e.target.value))}
                className="mt-1.5 w-full accent-teal-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono text-zinc-400">
                <span>{locale === "pt" ? "Taxa de Mensagens Corrompidas" : "Poison Message Rate"}</span>
                <span className="text-rose-300">{Math.round(poisonRatio * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={0.5}
                step={0.1}
                value={poisonRatio}
                onChange={(e) => setPoisonRatio(Number(e.target.value))}
                className="mt-1.5 w-full accent-rose-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => publishJobs(3)}
              className="flex items-center justify-center gap-2 rounded-xl border border-teal-400/35 bg-teal-500/15 px-3 py-2 text-xs font-semibold text-teal-200 hover:bg-teal-500/25"
            >
              <Send className="h-3.5 w-3.5" />
              {locale === "pt" ? "Enviar 3 Jobs" : "Enqueue 3 Jobs"}
            </button>
            <button
              type="button"
              onClick={() => publishJobs(15)}
              className="flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-3 py-2 text-xs font-bold text-zinc-950 hover:bg-zinc-200"
            >
              <Flame className="h-3.5 w-3.5" />
              {locale === "pt" ? "Pico de 15 Jobs" : "Spike 15 Jobs"}
            </button>
          </div>

          <button
            type="button"
            onClick={reset}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#313131] bg-[#1f1f1f] px-3 py-2 text-xs text-zinc-300 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {locale === "pt" ? "Limpar Fila e DLQ" : "Clear Queue & DLQ"}
          </button>

          <div className="rounded-xl border border-[#313131] bg-[#1f1f1f] p-3 font-mono text-xs text-zinc-300">
            <div>Retries executados: <span className="text-amber-300">{broker.retriedCount}</span></div>
            <div className="mt-1 text-zinc-400">
              {asyncMode
                ? locale === "pt"
                  ? "Mensagens que falham 3x são isoladas na DLQ sem travar os workers."
                  : "Messages failing 3x move to DLQ without stalling healthy workers."
                : locale === "pt"
                  ? "Sem fila, picos de jobs pesados seguram conexões HTTP e causam 504."
                  : "Without queues, job spikes block HTTP threads and cause 504 timeouts."}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
