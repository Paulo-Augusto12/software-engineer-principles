"use client";

import { useEffect, useId, useState } from "react";
import dynamic from "next/dynamic";
import { CreditCard, RefreshCw, ShieldCheck, ShieldOff, Trash2, Zap } from "lucide-react";
import type { Locale } from "@/i18n/config";

const IdempotencyScene3D = dynamic(
  () => import("./IdempotencyScene3D").then((m) => m.IdempotencyScene3D),
  { ssr: false }
);

interface PaymentRecord {
  id: string;
  customerEmail: string;
  amountCents: number;
  idempotencyKey: string | null;
  createdAt: string;
}

export function IdempotencyLab({ locale }: { locale: Locale }) {
  const reactId = useId();
  const sessionId = `sess_${reactId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const [useIdempotency, setUseIdempotency] = useState(true);
  const [idemKey, setIdemKey] = useState("order_checkout_01");
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [replayedCount, setReplayedCount] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/labs/idempotency?sessionId=${sessionId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.payments) {
          setPayments(data.payments);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  async function sendSinglePayment() {
    const res = await fetch("/api/labs/idempotency", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(useIdempotency ? { "Idempotency-Key": idemKey } : {}),
      },
      body: JSON.stringify({
        sessionId,
        customerEmail: "buyer@acme-lab.dev",
        amountCents: 14_900,
        useIdempotency,
        idempotencyKey: useIdempotency ? idemKey : null,
      }),
    });
    const data = await res.json();
    if (data.replayed) setReplayedCount((c) => c + 1);
    if (data.payments) setPayments(data.payments);
  }

  async function triggerStorm(count: number) {
    setLoading(true);
    try {
      await Promise.all(Array.from({ length: count }, () => sendSinglePayment()));
    } finally {
      setLoading(false);
    }
  }

  async function clearLedger() {
    await fetch(`/api/labs/idempotency?sessionId=${sessionId}`, { method: "DELETE" });
    setPayments([]);
    setReplayedCount(0);
    setIdemKey(`order_${Math.random().toString(36).slice(2, 8)}`);
  }

  const totalCharged = payments.reduce((sum, p) => sum + p.amountCents, 0) / 100;
  const overcharged = payments.length > 1 && totalCharged > 149;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-3 lg:col-span-7">
          <IdempotencyScene3D
            protectedMode={useIdempotency}
            chargeCount={payments.length}
            replayedCount={replayedCount}
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="glass-panel col-span-2 rounded-xl p-3 sm:col-span-1">
              <div className="text-xs font-mono text-zinc-400">
                {locale === "pt" ? "Total Cobrado" : "Total Charged"}
              </div>
              <div
                className={`mt-1 font-mono text-lg font-bold ${
                  overcharged ? "text-rose-400" : "text-emerald-300"
                }`}
              >
                ${totalCharged.toFixed(2)}
              </div>
            </div>
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">
                {locale === "pt" ? "Registros no Banco" : "Ledger Rows"}
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-white">
                {payments.length}
              </div>
            </div>
            <div className="glass-panel rounded-xl p-3">
              <div className="text-xs font-mono text-zinc-400">
                {locale === "pt" ? "Retries Bloqueados" : "Replayed Safely"}
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-purple-300">
                {replayedCount}
              </div>
            </div>
          </div>
        </div>

        <div className="glass-panel min-w-0 space-y-4 rounded-2xl p-4 sm:p-6 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-white">
              {locale === "pt" ? "Simulador de Checkout ($149)" : "Checkout Simulator ($149)"}
            </span>
            <button
              type="button"
              onClick={() => setUseIdempotency((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-mono font-semibold transition ${
                useIdempotency
                  ? "border-purple-400/45 bg-purple-500/20 text-purple-200"
                  : "border-rose-400/45 bg-rose-500/20 text-rose-200"
              }`}
            >
              {useIdempotency ? (
                <>
                  <ShieldCheck className="h-3.5 w-3.5" /> KEY ON
                </>
              ) : (
                <>
                  <ShieldOff className="h-3.5 w-3.5" /> KEY OFF
                </>
              )}
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-zinc-400">
              Header: Idempotency-Key
            </label>
            <div className="flex gap-2">
              <input
                value={idemKey}
                onChange={(e) => setIdemKey(e.target.value)}
                disabled={!useIdempotency}
                className="w-full rounded-xl border border-[#313131] bg-[#1f1f1f] px-3 py-2 font-mono text-xs text-white disabled:opacity-40"
              />
              <button
                type="button"
                onClick={() => setIdemKey(`order_${Math.random().toString(36).slice(2, 8)}`)}
                className="rounded-xl border border-[#313131] bg-[#1f1f1f] px-3 text-zinc-300 hover:text-white"
                title="Generate new key"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={loading}
              onClick={() => triggerStorm(1)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25 disabled:opacity-50"
            >
              <CreditCard className="h-4 w-4" />
              {locale === "pt" ? "Pagar 1x ($149.00)" : "Pay Once ($149.00)"}
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => triggerStorm(5)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-[#000000] active:scale-[0.98] transition hover:bg-zinc-200 disabled:opacity-50"
            >
              <Zap className="h-4 w-4" />
              {locale === "pt"
                ? "Simular Retry Storm (5x POST simultâneos)"
                : "Simulate Retry Storm (5x concurrent POSTs)"}
            </button>

            <button
              type="button"
              onClick={clearLedger}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#313131] bg-[#1f1f1f] px-3 py-2 text-xs text-zinc-300 transition hover:border-rose-400/40 hover:text-rose-200"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {locale === "pt" ? "Limpar Ledger & Nova Chave" : "Reset Ledger & New Key"}
            </button>
          </div>

          <div className="border-t border-[#313131] pt-3">
            <div className="text-xs font-mono text-zinc-400 mb-2">
              {locale === "pt" ? "Registros persistidos na sessão" : "Persisted session charges"}
            </div>
            <div className="max-h-36 space-y-1.5 overflow-y-auto">
              {payments.length === 0 ? (
                <p className="text-xs text-zinc-500">
                  {locale === "pt" ? "Nenhuma cobrança registrada." : "No charges recorded yet."}
                </p>
              ) : (
                payments.map((p, idx) => (
                  <div
                    key={p.id}
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 font-mono text-xs ${
                      idx > 0 && !p.idempotencyKey
                        ? "border-rose-500/35 bg-rose-500/10 text-rose-200"
                        : "border-[#313131] bg-[#1f1f1f] text-zinc-200"
                    }`}
                  >
                    <span className="truncate">{p.id}</span>
                    <span className="truncate text-zinc-400">{p.idempotencyKey ?? "NO_KEY"}</span>
                    <span className="shrink-0 font-semibold">${(p.amountCents / 100).toFixed(2)}</span>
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
