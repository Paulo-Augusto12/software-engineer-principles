"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { AlertTriangle, GitCommitHorizontal, Play, RotateCcw } from "lucide-react";
import {
  simulatePipelineRun,
  type DeployStrategy,
  type DeploymentSimulationResult,
} from "@/core/engines/devops-pipeline";
import type { Locale } from "@/i18n/config";

const DevOpsScene3D = dynamic(
  () => import("./DevOpsScene3D").then((m) => m.DevOpsScene3D),
  { ssr: false }
);

export function DevOpsLab({ locale }: { locale: Locale }) {
  const [strategy, setStrategy] = useState<DeployStrategy>("canary");
  const [injectTestFailure, setInjectTestFailure] = useState(false);
  const [injectProdBug, setInjectProdBug] = useState(false);
  const [sim, setSim] = useState<DeploymentSimulationResult>(() =>
    simulatePipelineRun({ strategy: "canary", injectTestFailure: false, injectProdBug: false })
  );
  const [activeStageIndex, setActiveStageIndex] = useState(4);

  useEffect(() => {
    if (activeStageIndex >= 4) return;
    const id = setTimeout(() => {
      setActiveStageIndex((i) => i + 1);
    }, 450);
    return () => clearTimeout(id);
  }, [activeStageIndex]);

  function triggerDeploy() {
    const next = simulatePipelineRun({
      strategy,
      injectTestFailure,
      injectProdBug,
    });
    setSim(next);
    setActiveStageIndex(0);
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-3 lg:col-span-7">
          <DevOpsScene3D sim={sim} activeStageIndex={activeStageIndex} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">Active Prod</div>
              <div className="mt-1 font-mono text-lg font-bold text-sky-300">
                {sim.activeVersion}
              </div>
            </div>
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">Downtime</div>
              <div
                className={`mt-1 font-mono text-lg font-bold ${
                  sim.downtimeSec > 0 ? "text-rose-400" : "text-emerald-300"
                }`}
              >
                {sim.downtimeSec}s
              </div>
            </div>
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">MTTR</div>
              <div className="mt-1 font-mono text-lg font-bold text-amber-300">
                {sim.mttrSec}s
              </div>
            </div>
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">Error Rate</div>
              <div
                className={`mt-1 font-mono text-lg font-bold ${
                  sim.errorRatePercent > 2 ? "text-rose-400" : "text-emerald-300"
                }`}
              >
                {sim.errorRatePercent}%
              </div>
            </div>
          </div>
        </div>

        <div className="glass-panel min-w-0 space-y-4 rounded-2xl p-4 sm:p-6 lg:col-span-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <GitCommitHorizontal className="h-4 w-4 shrink-0 text-pink-400" />
            {locale === "pt" ? "Pipeline CI/CD & Estratégia de Deploy" : "CI/CD Pipeline & Rollout Strategy"}
          </div>

          <div className="flex flex-wrap gap-2">
            {(["recreate", "blue-green", "canary"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStrategy(st)}
                className={`min-w-[92px] flex-1 rounded-xl border px-2 py-2 text-xs font-mono transition ${
                  strategy === st
                    ? "border-pink-400 bg-pink-500/20 text-white"
                    : "border-[#313131] bg-[#1f1f1f] text-zinc-400 hover:text-white"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#313131] bg-[#1f1f1f] px-3 py-2 text-xs text-zinc-200">
              <span>{locale === "pt" ? "Quebrar teste unitário no CI" : "Break unit test in CI"}</span>
              <input
                type="checkbox"
                checked={injectTestFailure}
                onChange={(e) => setInjectTestFailure(e.target.checked)}
                className="shrink-0 accent-rose-500"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#313131] bg-[#1f1f1f] px-3 py-2 text-xs text-zinc-200">
              <span>{locale === "pt" ? "Injetar anomalia na v1.5.0 em produção" : "Inject prod anomaly in v1.5.0"}</span>
              <input
                type="checkbox"
                checked={injectProdBug}
                onChange={(e) => setInjectProdBug(e.target.checked)}
                className="shrink-0 accent-amber-500"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={triggerDeploy}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-[#000000] active:scale-[0.98] transition hover:bg-zinc-200"
          >
            <Play className="h-4 w-4" />
            {locale === "pt" ? "Disparar Commit & Pipeline (v1.5.0)" : "Trigger Commit & Pipeline (v1.5.0)"}
          </button>

          {sim.rolledBack && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-400/35 bg-amber-500/15 p-3 text-xs text-amber-200">
              <RotateCcw className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                {locale === "pt"
                  ? `Health probe detectou pico de erro na v1.5.0 e acionou Rollback automático para v1.4.2 em ${sim.mttrSec}s com 0s de downtime.`
                  : `Health probe caught v1.5.0 error spike and triggered automatic rollback to v1.4.2 in ${sim.mttrSec}s with 0s downtime.`}
              </span>
            </div>
          )}

          {!sim.rolledBack && sim.errorRatePercent > 5 && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-400/35 bg-rose-500/15 p-3 text-xs text-rose-200">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                {locale === "pt"
                  ? "Estratégia Recreate derrubou a v1.4.2 antes de validar a v1.5.0, causando 48s de indisponibilidade e 18.4% de erro."
                  : "Recreate stopped v1.4.2 before validating v1.5.0, causing 48s downtime and an 18.4% error rate."}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
