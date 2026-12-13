"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Heart, Monitor, Play, Smartphone, Tablet, WifiOff } from "lucide-react";
import type { Locale } from "@/i18n/config";

const UxArchitectureScene3D = dynamic(
  () => import("./UxArchitectureScene3D").then((m) => m.UxArchitectureScene3D),
  { ssr: false }
);

export function UxArchitectureLab({ locale }: { locale: Locale }) {
  const [modernUx, setModernUx] = useState(true);
  const [streamStage, setStreamStage] = useState(3);
  const [viewport, setViewport] = useState<"mobile" | "tablet" | "desktop">("desktop");
  const [simulateError, setSimulateError] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(128);
  const [pendingAction, setPendingAction] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  useEffect(() => {
    if (streamStage >= 3) return;
    const t1 = setTimeout(() => setStreamStage(1), modernUx ? 120 : 700);
    const t2 = setTimeout(() => setStreamStage(2), modernUx ? 520 : 1400);
    const t3 = setTimeout(() => setStreamStage(3), modernUx ? 950 : 2100);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [streamStage, modernUx]);

  function replayPageLoad() {
    setFeedbackMsg(null);
    setStreamStage(0);
  }

  async function handleLikeToggle() {
    setFeedbackMsg(null);
    const nextLiked = !liked;
    const prevLiked = liked;
    const prevCount = likesCount;

    if (modernUx) {
      // Optimistic UI: instant feedback < 16ms
      setLiked(nextLiked);
      setLikesCount(nextLiked ? prevCount + 1 : prevCount - 1);
      setPendingAction(true);

      await new Promise((r) => setTimeout(r, 750));
      setPendingAction(false);

      if (simulateError) {
        setLiked(prevLiked);
        setLikesCount(prevCount);
        setFeedbackMsg(
          locale === "pt"
            ? "Servidor retornou erro 500; estado revertido automaticamente (Rollback limpo)."
            : "Server returned 500; state rolled back automatically."
        );
      }
    } else {
      // Blocking UX: freeze UI until round-trip finishes
      setPendingAction(true);
      await new Promise((r) => setTimeout(r, 950));
      setPendingAction(false);
      if (simulateError) {
        setFeedbackMsg(
          locale === "pt"
            ? "Falha após 950ms de espera bloqueada."
            : "Failed after 950ms blocked spinner wait."
        );
      } else {
        setLiked(nextLiked);
        setLikesCount(nextLiked ? prevCount + 1 : prevCount - 1);
      }
    }
  }

  const lcp = modernUx ? "0.9s" : "2.8s";
  const inp = modernUx ? "18ms" : "950ms";
  const cls = modernUx ? "0.00" : "0.28";

  const previewWidth =
    viewport === "mobile" ? "max-w-[300px]" : viewport === "tablet" ? "max-w-[440px]" : "max-w-full";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-3 lg:col-span-6">
          <UxArchitectureScene3D modernUx={modernUx} streamStage={streamStage} />
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">Est. LCP</div>
              <div className={`mt-1 font-mono text-lg font-bold ${modernUx ? "text-emerald-300" : "text-rose-400"}`}>
                {lcp}
              </div>
            </div>
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">Action INP</div>
              <div className={`mt-1 font-mono text-lg font-bold ${modernUx ? "text-emerald-300" : "text-amber-300"}`}>
                {inp}
              </div>
            </div>
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">Layout CLS</div>
              <div className={`mt-1 font-mono text-lg font-bold ${modernUx ? "text-emerald-300" : "text-rose-400"}`}>
                {cls}
              </div>
            </div>
          </div>
        </div>

        {/* Live UX Sandbox + Viewport Switcher */}
        <div className="glass-panel min-w-0 space-y-4 rounded-2xl p-4 sm:p-6 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setModernUx((v) => !v);
                setStreamStage(0);
              }}
              className={`rounded-full border px-3 py-1 text-xs font-mono font-semibold transition ${
                modernUx
                  ? "border-sky-400/50 bg-sky-500/20 text-sky-200"
                  : "border-rose-400/50 bg-rose-500/20 text-rose-200"
              }`}
            >
              {modernUx
                ? "Streaming SSR + Optimistic UI"
                : "Client Waterfall + Blocking UI"}
            </button>

            <div className="flex items-center gap-1 rounded-lg border border-[#313131] bg-[#1f1f1f] p-1">
              {(
                [
                  { id: "mobile", icon: Smartphone },
                  { id: "tablet", icon: Tablet },
                  { id: "desktop", icon: Monitor },
                ] as const
              ).map(({ id, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setViewport(id)}
                  className={`rounded p-1.5 transition ${
                    viewport === id ? "bg-sky-500/25 text-sky-300" : "text-zinc-400 hover:text-white"
                  }`}
                  title={id}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={replayPageLoad}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-3 py-2 text-xs font-bold text-zinc-950 hover:bg-zinc-200"
            >
              <Play className="h-3.5 w-3.5" />
              {locale === "pt" ? "Simular Carregamento da Página" : "Replay Page Load"}
            </button>
            <button
              type="button"
              onClick={() => setSimulateError((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                simulateError
                  ? "border-rose-400 bg-rose-500/20 text-rose-200"
                  : "border-[#313131] bg-[#1f1f1f] text-zinc-300 hover:text-white"
              }`}
            >
              <WifiOff className="h-3.5 w-3.5" />
              {locale === "pt"
                ? simulateError
                  ? "Erro de Rede: ATIVO"
                  : "Injetar Falha no Servidor"
                : simulateError
                  ? "Network Error: ACTIVE"
                  : "Inject Server Error"}
            </button>
          </div>

          {/* Interactive Responsive Preview Frame */}
          <div className={`mx-auto w-full rounded-xl border border-[#313131] bg-[#131209] p-4 transition-all ${previewWidth}`}>
            {!modernUx && streamStage < 3 ? (
              <div className="flex h-40 flex-col items-center justify-center gap-2 text-xs font-mono text-zinc-400">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-rose-400 border-t-transparent" />
                <span>{locale === "pt" ? "Tela branca bloqueada (Waterfall)..." : "Blocked blank screen (Waterfall)..."}</span>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Streamed Shell / Header */}
                <div className="flex items-center justify-between border-b border-[#313131] pb-2">
                  <span className="text-xs font-semibold text-white">Engineering Release #42</span>
                  <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-xs text-emerald-300">
                    {viewport.toUpperCase()}
                  </span>
                </div>

                {/* Streamed Content Slot (fixed height = 0 CLS) */}
                <div className="min-h-[56px]">
                  {streamStage < 2 ? (
                    <div className="space-y-2 animate-pulse">
                      <div className="h-3 w-3/4 rounded bg-slate-800" />
                      <div className="h-3 w-1/2 rounded bg-slate-800" />
                    </div>
                  ) : (
                    <p className="text-xs leading-relaxed text-zinc-300">
                      {locale === "pt"
                        ? "Skeleton com altura reservada evita saltos de layout (CLS 0.00) enquanto Suspense entrega o conteúdo por prioridade."
                        : "Fixed-height skeletons eliminate layout shifts (0.00 CLS) while Suspense streams content by priority."}
                    </p>
                  )}
                </div>

                {/* Optimistic Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    disabled={!modernUx && pendingAction}
                    onClick={handleLikeToggle}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      liked
                        ? "border-rose-400/50 bg-rose-500/20 text-rose-200"
                        : "border-[#313131] bg-[#1f1f1f] text-zinc-200 hover:bg-white/10"
                    }`}
                  >
                    <Heart className={`h-3.5 w-3.5 ${liked ? "fill-rose-400 text-rose-400" : ""}`} />
                    <span>{likesCount}</span>
                    {pendingAction && (
                      <span className="text-xs font-mono text-sky-300">
                        {modernUx ? "(syncing...)" : "(waiting...)"}
                      </span>
                    )}
                  </button>
                  <span className="font-mono text-xs text-zinc-500">
                    {modernUx ? "Optimistic < 16ms" : "Blocking ~950ms"}
                  </span>
                </div>

                {feedbackMsg && (
                  <div className="rounded-lg border border-amber-400/30 bg-amber-500/15 px-3 py-2 text-xs text-amber-200">
                    {feedbackMsg}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
