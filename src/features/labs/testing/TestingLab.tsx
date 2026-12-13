"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Bug, CheckCircle2, ShieldAlert, ShieldCheck, XCircle } from "lucide-react";
import {
  runMutationSuite,
  type MutantId,
  type TestLayer,
} from "@/core/engines/test-mutation-engine";
import type { Locale } from "@/i18n/config";

const TestingScene3D = dynamic(
  () => import("./TestingScene3D").then((m) => m.TestingScene3D),
  { ssr: false }
);

const MUTANTS: { id: MutantId; labelPt: string; labelEn: string }[] = [
  { id: "none", labelPt: "Código Limpo (Sem Bug)", labelEn: "Clean Code (No Bug)" },
  { id: "skip-discount", labelPt: "Bug 1: Ignorar cupom de desconto", labelEn: "Bug 1: Skip discount coupon" },
  { id: "allow-negative-total", labelPt: "Bug 2: Permitir total negativo", labelEn: "Bug 2: Allow negative total" },
  { id: "ignore-free-shipping", labelPt: "Bug 3: Cobrar frete acima do limite", labelEn: "Bug 3: Charge shipping over threshold" },
  { id: "stale-api-contract", labelPt: "Bug 4: Quebrar contrato JSON da API", labelEn: "Bug 4: Break API JSON contract" },
];

export function TestingLab({ locale }: { locale: Locale }) {
  const [mutant, setMutant] = useState<MutantId>("skip-discount");
  const [enabledLayers, setEnabledLayers] = useState<Record<TestLayer, boolean>>({
    unit: true,
    integration: true,
    e2e: true,
  });

  const summary = useMemo(
    () => runMutationSuite(mutant, enabledLayers),
    [mutant, enabledLayers]
  );

  function toggleLayer(layer: TestLayer) {
    setEnabledLayers((prev) => ({ ...prev, [layer]: !prev[layer] }));
  }

  const escaped = mutant !== "none" && !summary.caught;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-3 lg:col-span-7">
          <TestingScene3D
            enabledLayers={enabledLayers}
            caughtByLayer={summary.caughtByLayer}
            hasMutant={mutant !== "none"}
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="glass-panel col-span-2 rounded-xl p-3 sm:col-span-1">
              <div className="text-xs font-mono text-zinc-400">Status</div>
              <div
                className={`mt-1 font-mono text-sm font-bold ${
                  escaped
                    ? "text-rose-400"
                    : summary.caught
                      ? "text-emerald-300"
                      : "text-sky-300"
                }`}
              >
                {mutant === "none"
                  ? "ALL GREEN"
                  : summary.caught
                    ? `CAUGHT (${summary.caughtByLayer?.toUpperCase()})`
                    : "ESCAPED TO PROD"}
              </div>
            </div>
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">Feedback Time</div>
              <div className="mt-1 font-mono text-lg font-bold text-white">
                {summary.totalDurationMs} ms
              </div>
            </div>
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">Assertions</div>
              <div className="mt-1 font-mono text-lg font-bold text-white">
                {summary.results.filter((r) => r.passed).length} / {summary.results.length}
              </div>
            </div>
          </div>
        </div>

        <div className="glass-panel min-w-0 space-y-4 rounded-2xl p-4 sm:p-6 lg:col-span-5">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Bug className="h-4 w-4 shrink-0 text-rose-400" />
              {locale === "pt" ? "1. Injete uma Mutação / Bug" : "1. Inject a Real Bug / Mutant"}
            </div>
            <div className="mt-2.5 space-y-1.5">
              {MUTANTS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMutant(m.id)}
                  className={`flex w-full flex-col items-start gap-1 rounded-xl border px-3 py-2 text-left text-xs transition sm:flex-row sm:items-center sm:justify-between sm:gap-2 ${
                    mutant === m.id
                      ? "border-rose-400 bg-rose-500/20 text-white"
                      : "border-[#313131] bg-[#1f1f1f] text-zinc-300 hover:border-white/25"
                  }`}
                >
                  <span>{locale === "pt" ? m.labelPt : m.labelEn}</span>
                  <span className="shrink-0 font-mono text-xs text-zinc-400">{m.id}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#313131] pt-3">
            <div className="text-xs font-semibold text-white mb-2">
              {locale === "pt" ? "2. Ative/Desative Camadas da Pirâmide" : "2. Toggle Testing Pyramid Layers"}
            </div>
            <div className="flex flex-wrap gap-2">
              {(["unit", "integration", "e2e"] as const).map((layer) => (
                <button
                  key={layer}
                  type="button"
                  onClick={() => toggleLayer(layer)}
                  className={`min-w-[92px] flex-1 rounded-xl border px-2 py-2 text-xs font-mono uppercase transition ${
                    enabledLayers[layer]
                      ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                      : "border-[#313131] bg-[#1f1f1f] text-zinc-500 line-through"
                  }`}
                >
                  {layer}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#313131] pt-3 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-zinc-400">
              <span>{locale === "pt" ? "Execução da Suíte" : "Suite Output"}</span>
              {escaped ? (
                <span className="inline-flex items-center gap-1 text-rose-400">
                  <ShieldAlert className="h-3.5 w-3.5" /> Unprotected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" /> Protected
                </span>
              )}
            </div>
            <div className="max-h-40 space-y-1.5 overflow-y-auto">
              {summary.results.map((r) => (
                <div
                  key={r.id}
                  className={`rounded-lg border px-3 py-2 text-xs font-mono ${
                    r.passed
                      ? "border-[#313131] bg-[#1f1f1f] text-zinc-300"
                      : "border-rose-500/40 bg-rose-500/15 text-rose-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex min-w-0 items-start gap-2 break-words">
                      {r.passed ? (
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      ) : (
                        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                      )}
                      <span className="min-w-0 break-words">[{r.layer}] {r.name}</span>
                    </span>
                    <span className="shrink-0 text-zinc-400">{r.durationMs}ms</span>
                  </div>
                  {r.failureReason && (
                    <div className="mt-1 pl-5 text-xs text-rose-300">{r.failureReason}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
