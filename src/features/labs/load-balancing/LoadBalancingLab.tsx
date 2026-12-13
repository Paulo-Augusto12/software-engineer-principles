"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Pause, Play, Power, RotateCcw, Server } from "lucide-react";
import {
  createInitialNodes,
  routeTrafficBatch,
  type LoadBalancingStrategy,
  type ServerNodeState,
} from "@/core/engines/load-balancer";
import type { Locale } from "@/i18n/config";

const LoadBalancingScene3D = dynamic(
  () => import("./LoadBalancingScene3D").then((m) => m.LoadBalancingScene3D),
  { ssr: false }
);

export function LoadBalancingLab({ locale }: { locale: Locale }) {
  const [nodes, setNodes] = useState<ServerNodeState[]>(() => createInitialNodes());
  const [useLoadBalancer, setUseLoadBalancer] = useState(true);
  const [strategy, setStrategy] = useState<LoadBalancingStrategy>("round-robin");
  const [running, setRunning] = useState(true);
  const [cursor, setCursor] = useState(0);
  const [lastTargetId, setLastTargetId] = useState<string | null>(null);
  const [served, setServed] = useState(0);
  const [errors503, setErrors503] = useState(0);
  const [avgLatency, setAvgLatency] = useState(25);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setNodes((currentNodes) => {
        // Gradually drain finished connections each tick
        const drained = currentNodes.map((n) => ({
          ...n,
          activeConnections: Math.max(0, n.activeConnections - (n.activeConnections > 2 ? 1 : 0)),
        }));
        const result = routeTrafficBatch(drained, strategy, cursor, useLoadBalancer);
        setCursor(result.nextCursor);
        setLastTargetId(result.decision.nodeId);
        if (result.decision.ok) {
          setServed((s) => s + 1);
          setAvgLatency(result.decision.estimatedLatencyMs);
        } else {
          setErrors503((e) => e + 1);
        }
        return result.nodes;
      });
    }, 450);

    return () => clearInterval(id);
  }, [running, strategy, cursor, useLoadBalancer]);

  function toggleNodeHealth(nodeId: string) {
    setNodes((prev) =>
      prev.map((n) =>
        n.id === nodeId
          ? { ...n, healthy: !n.healthy, activeConnections: n.healthy ? 0 : n.activeConnections }
          : n
      )
    );
  }

  function reset() {
    setNodes(createInitialNodes());
    setServed(0);
    setErrors503(0);
    setCursor(0);
    setLastTargetId(null);
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-3 lg:col-span-7">
          <LoadBalancingScene3D
            nodes={nodes}
            lastTargetId={lastTargetId}
            useLoadBalancer={useLoadBalancer}
            onToggleNode={toggleNodeHealth}
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">200 Served</div>
              <div className="mt-1 font-mono text-xl font-bold text-emerald-300">{served}</div>
            </div>
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">503 Downtime</div>
              <div className="mt-1 font-mono text-xl font-bold text-rose-400">{errors503}</div>
            </div>
            <div className="glass-panel col-span-2 rounded-xl p-3 sm:col-span-1">
              <div className="text-xs font-mono text-zinc-400">Est. Latency</div>
              <div className="mt-1 font-mono text-xl font-bold text-sky-300">{avgLatency} ms</div>
            </div>
          </div>
        </div>

        <div className="glass-panel min-w-0 space-y-4 rounded-2xl p-4 sm:p-6 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-white">
              {locale === "pt" ? "Controle de Cluster" : "Cluster Controls"}
            </span>
            <button
              type="button"
              onClick={() => setUseLoadBalancer((v) => !v)}
              className={`rounded-full border px-3 py-1 text-xs font-mono font-semibold ${
                useLoadBalancer
                  ? "border-orange-400/50 bg-orange-500/20 text-orange-200"
                  : "border-rose-400/50 bg-rose-500/20 text-rose-200"
              }`}
            >
              {useLoadBalancer ? "LOAD BALANCER ON" : "SINGLE SERVER (SPOF)"}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {(["round-robin", "least-connections", "weighted"] as const).map((alg) => (
              <button
                key={alg}
                type="button"
                disabled={!useLoadBalancer}
                onClick={() => setStrategy(alg)}
                className={`rounded-lg border px-2 py-2 text-xs font-mono transition disabled:opacity-40 ${
                  strategy === alg
                    ? "border-orange-400 bg-orange-500/20 text-white"
                    : "border-[#313131] bg-[#1f1f1f] text-zinc-400 hover:text-white"
                }`}
              >
                {alg}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setRunning((v) => !v)}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-3 py-2 text-xs font-bold text-zinc-950 hover:bg-zinc-200"
            >
              {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {running
                ? locale === "pt"
                  ? "Pausar Tráfego"
                  : "Pause Traffic"
                : locale === "pt"
                  ? "Retomar Tráfego"
                  : "Resume Traffic"}
            </button>
            <button
              type="button"
              onClick={reset}
              className="rounded-xl border border-[#313131] bg-[#1f1f1f] px-3 text-zinc-300 hover:text-white"
              title="Reset"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-2 border-t border-[#313131] pt-3">
            <div className="text-xs font-mono text-zinc-400">
              {locale === "pt"
                ? "Clique em um servidor (ou na torre 3D) para simular queda:"
                : "Click a server (or its 3D tower) to simulate an outage:"}
            </div>
            {nodes.map((node) => (
              <button
                key={node.id}
                type="button"
                onClick={() => toggleNodeHealth(node.id)}
                className={`flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-mono transition ${
                  node.healthy
                    ? "border-[#313131] bg-[#1f1f1f] text-zinc-200 hover:border-orange-400/50"
                    : "border-rose-500/40 bg-rose-500/15 text-rose-200"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Server className="h-3.5 w-3.5" />
                  {node.label} (w:{node.weight})
                </span>
                <span className="text-zinc-400">{node.totalHandled} reqs</span>
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Power className="h-3 w-3" />
                  {node.healthy ? "UP" : "DOWN"}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
