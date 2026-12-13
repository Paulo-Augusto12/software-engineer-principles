"use client";

import type { Locale } from "@/i18n/config";
import { ConveyorTrack, PillBox, StationNode } from "./primitives";

export interface TopologyProps {
  locale: Locale;
  animate: boolean;
  activeStep: number | null;
}

/* ============================================================================
 * 1. INDEXING: Linear Disk Page Sweep vs. 3-Level Branching B-Tree Descent
 * ============================================================================ */
export function IndexingTopology({ locale, animate, activeStep }: TopologyProps) {
  const pt = locale === "pt";
  const diskPages = Array.from({ length: 10 }, (_, i) => i);

  return (
    <div className="space-y-4">
      {/* WITHOUT: Full sequential scan sweeping 10 disk pages linearly */}
      <div className="rounded-xl border border-[#313131] bg-[#131209] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="title-4 text-rose-300">
            {pt ? "Sem índice · Varredura sequencial (Seq Scan)" : "Without index · Sequential Scan"}
          </span>
          <span className="caption-5 font-mono text-zinc-500">O(N) · 50.000 rows</span>
        </div>
        <div className="overflow-x-auto pb-1">
        <svg viewBox="0 0 820 185" className="h-auto w-full min-w-[580px]" role="img" aria-label="Sequential scan">
          <ConveyorTrack
            id="idx-wo-sweep"
            d="M 165 102 L 735 102"
            orbColor="#f59e0b"
            durationSec={4.8}
            orbCount={1}
            animate={animate}
          />
          <StationNode x={95} y={98} label={pt ? "CONSULTA" : "QUERY"} icon="user" width={114} />

          {/* 10 disk pages scanned one by one */}
          {diskPages.map((i) => {
            const x = 210 + i * 56;
            const isTarget = i === 8;
            return (
              <g key={i} transform={`translate(${x}, 102)`}>
                <rect
                  x="-21"
                  y="-22"
                  width="42"
                  height="44"
                  rx="6"
                  fill={isTarget ? "#143527" : "#1f1f1f"}
                  stroke={isTarget ? "#10b981" : "#f59e0b"}
                  strokeWidth={isTarget ? 2 : 1.3}
                />
                <text x="0" y="4" textAnchor="middle" fill={isTarget ? "#6ee7b7" : "#d4d4d8"} fontSize="10" fontFamily="var(--font-geist-mono), monospace">
                  P{i + 1}
                </text>
              </g>
            );
          })}

          {/* Moving scanner highlight box */}
          {animate && (
            <rect y="74" width="48" height="56" rx="8" fill="none" stroke="#f43f5e" strokeWidth="2.4">
              <animate attributeName="x" values="186;690;186" dur="4.8s" repeatCount="indefinite" />
            </rect>
          )}

          <text x="470" y="34" textAnchor="middle" fill="#fda4af" fontSize="13" fontWeight="500">
            {pt ? "Lê página por página até achar P9 (alto custo de I/O e CPU)" : "Reads every disk page until reaching P9 (high I/O and CPU)"}
          </text>
          <text x="470" y="164" textAnchor="middle" fill="#fcd34d" fontSize="12" fontFamily="var(--font-geist-mono), monospace">
            P1 → P2 → P3 → P4 → P5 → P6 → P7 → P8 → P9 (match)
          </text>
        </svg>
        </div>
      </div>

      {/* WITH: True 3-Level Branching B-Tree */}
      <div className="rounded-xl border border-[#313131] bg-[#131209] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="title-4 text-emerald-300">
            {pt ? "Com índice · Árvore B Tree (3 saltos diretos)" : "With index · B Tree lookup (3 direct hops)"}
          </span>
          <span className="caption-5 font-mono text-zinc-500">O(log N) · 3 hops</span>
        </div>
        <div className="overflow-x-auto pb-1">
        <svg viewBox="0 0 820 300" className="h-auto w-full min-w-[580px]" role="img" aria-label="B Tree index descent">
          {/* Dimmed inactive branches */}
          <path d="M 410 74 L 220 150 M 410 74 L 600 150 M 220 150 L 140 238 M 220 150 L 290 238 M 600 150 L 530 238 M 600 150 L 680 238" fill="none" stroke="#272727" strokeWidth="2.5" />

          {/* Active B-Tree path from Query -> Root -> Mid Branch -> Target Leaf */}
          <ConveyorTrack
            id="idx-btree-path"
            d="M 155 74 L 410 74 L 410 150 L 410 238 L 690 238"
            orbColor="#10b981"
            durationSec={2.6}
            orbCount={2}
            animate={animate}
          />

          <StationNode x={92} y={70} label={pt ? "CONSULTA" : "QUERY"} icon="user" width={114} highlighted={activeStep === 1} />

          {/* Level 0: Root */}
          <PillBox x={410} y={74} label="ROOT [A..Z]" tone="good" width={128} highlighted={activeStep === 2} />

          {/* Level 1: Branches */}
          <PillBox x={220} y={150} label="[A..G]" tone="neutral" width={88} />
          <PillBox x={410} y={150} label="[H..P]" tone="good" width={104} highlighted={activeStep === 2} />
          <PillBox x={600} y={150} label="[Q..Z]" tone="neutral" width={88} />

          {/* Level 2: Leaves */}
          <PillBox x={140} y={238} label="P1..P3" tone="neutral" width={74} />
          <PillBox x={275} y={238} label="P4..P6" tone="neutral" width={74} />
          <PillBox x={410} y={238} label="LEAF → P9" tone="good" width={112} highlighted={activeStep === 3} />
          <PillBox x={545} y={238} label="P10..12" tone="neutral" width={74} />

          <StationNode x={735} y={234} label={pt ? "LINHA #42K" : "ROW #42K"} icon="database" tone="good" width={116} highlighted={activeStep === 4 || activeStep === 5} />

          <text x="410" y="26" textAnchor="middle" fill="#6ee7b7" fontSize="13" fontWeight="500">
            {pt ? "1) Raiz direciona ao ramo [H..P] · 2) Ramo aponta direto para P9 · 3) Resto do disco ignorado" : "1) Root picks [H..P] branch · 2) Branch points straight to P9 · 3) Other pages skipped"}
          </text>
          <text x="240" y="284" textAnchor="middle" fill="#71717a" fontSize="11.5" fontFamily="var(--font-geist-mono), monospace">
            {pt ? "99% das páginas nunca são lidas" : "99% of disk pages are never touched"}
          </text>
        </svg>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. CACHING: Long Origin Round-Trip vs. Tight RAM Bounce + Cold Miss Spur
 * ============================================================================ */
export function CachingTopology({ locale, animate, activeStep }: TopologyProps) {
  const pt = locale === "pt";

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#313131] bg-[#131209] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="title-4 text-amber-300">
            {pt ? "Sem cache · Toda requisição percorre até o banco" : "Without cache · Every request hits Origin DB"}
          </span>
          <span className="caption-5 font-mono text-zinc-500">~185 ms / req</span>
        </div>
        <div className="overflow-x-auto pb-1">
        <svg viewBox="0 0 820 175" className="h-auto w-full min-w-[580px]" role="img" aria-label="Uncached flow">
          <ConveyorTrack
            id="cache-wo-loop"
            d="M 160 88 L 660 88 Q 700 88 700 116 Q 700 144 660 144 L 160 144 Q 120 144 120 116 L 120 96"
            orbColor="#f59e0b"
            durationSec={5.2}
            orbCount={2}
            animate={animate}
          />
          <StationNode x={115} y={84} label={pt ? "USUÁRIO" : "USER"} icon="user" />
          <PillBox x={410} y={88} label="API ROUTE" tone="neutral" width={116} />
          <StationNode x={695} y={84} label={pt ? "BANCO DB" : "ORIGIN DB"} icon="database" tone="warn" />

          <text x="410" y="34" textAnchor="middle" fill="#fcd34d" fontSize="13" fontWeight="500">
            {pt ? "Agregação pesada recomputada do zero em cada acesso" : "Expensive aggregation recomputed from scratch on every visit"}
          </text>
        </svg>
        </div>
      </div>

      <div className="rounded-xl border border-[#313131] bg-[#131209] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="title-4 text-emerald-300">
            {pt ? "Com Cache Aside · Rebote ultrarrápido na RAM + TTL" : "With Cache Aside · Fast RAM short circuit + TTL"}
          </span>
          <span className="caption-5 font-mono text-zinc-500">&lt; 1 ms HIT</span>
        </div>
        <div className="overflow-x-auto pb-1">
        <svg viewBox="0 0 820 260" className="h-auto w-full min-w-[580px]" role="img" aria-label="Cache aside short circuit">
          {/* Fast HIT tight oval loop between User & Cache */}
          <ConveyorTrack
            id="cache-hit-loop"
            d="M 175 110 Q 290 66 390 110 Q 290 166 175 110 Z"
            orbColor="#10b981"
            durationSec={1.9}
            orbCount={3}
            animate={animate}
          />

          {/* Slow cold MISS dashed spur from Cache -> Origin DB */}
          <ConveyorTrack
            id="cache-miss-spur"
            d="M 465 115 L 665 115 L 665 188 L 435 188 L 435 142"
            orbColor="#f59e0b"
            durationSec={6.0}
            orbCount={1}
            animate={animate}
            dashed
          />

          {/* Pulsing TTL ring around Cache node */}
          <circle cx="420" cy="112" r="52" fill="none" stroke="#10b981" strokeWidth="2.5" strokeDasharray="240 90" opacity="0.55">
            {animate && <animateTransform attributeName="transform" type="rotate" from="0 420 112" to="360 420 112" dur="8s" repeatCount="indefinite" />}
          </circle>

          <StationNode x={115} y={108} label={pt ? "USUÁRIO" : "USER"} icon="user" highlighted={activeStep === 1 || activeStep === 5} />
          <StationNode x={420} y={108} label="RAM CACHE" icon="cache" tone="good" highlighted={activeStep === 2 || activeStep === 4} />
          <StationNode x={695} y={108} label={pt ? "BANCO DB" : "ORIGIN DB"} icon="database" tone="neutral" highlighted={activeStep === 3} />

          <text x="275" y="42" textAnchor="middle" fill="#6ee7b7" fontSize="13" fontWeight="600">
            {pt ? "CACHE HIT (94%): volta direto em < 1 ms" : "CACHE HIT (94%): bounces back under 1 ms"}
          </text>
          <text x="580" y="220" textAnchor="middle" fill="#a1a1aa" fontSize="12">
            {pt ? "Só vai ao banco quando a chave expira (TTL) ou é invalidada" : "Only hits DB when TTL expires or key is invalidated"}
          </text>
        </svg>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. IDEMPOTENCY: 3 Parallel Retries Duplicating vs. Converging on Dedup Shield
 * ============================================================================ */
export function IdempotencyTopology({ locale, animate, activeStep }: TopologyProps) {
  const pt = locale === "pt";

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#313131] bg-[#131209] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="title-4 text-rose-300">
            {pt ? "Sem idempotência · 3 retries gravam 3 cobranças" : "Without idempotency · 3 retries create 3 charges"}
          </span>
          <span className="caption-5 font-mono text-rose-400">3x $149 = $447</span>
        </div>
        <div className="overflow-x-auto pb-1">
        <svg viewBox="0 0 820 195" className="h-auto w-full min-w-[580px]" role="img" aria-label="Duplicate charges">
          <ConveyorTrack id="idem-wo-1" d="M 165 62 L 620 62" orbColor="#f43f5e" durationSec={2.4} orbCount={1} animate={animate} railWidth={10} />
          <ConveyorTrack id="idem-wo-2" d="M 165 104 L 620 104" orbColor="#f43f5e" durationSec={2.4} orbCount={1} animate={animate} railWidth={10} />
          <ConveyorTrack id="idem-wo-3" d="M 165 146 L 620 146" orbColor="#f43f5e" durationSec={2.4} orbCount={1} animate={animate} railWidth={10} />

          <StationNode x={100} y={102} label="POST 3X" icon="user" tone="bad" width={116} />

          {/* 3 red stacked charge pills in ledger */}
          <PillBox x={690} y={62} label="CHARGE #1 $149" tone="bad" width={144} />
          <PillBox x={690} y={104} label="CHARGE #2 $149" tone="bad" width={144} />
          <PillBox x={690} y={146} label="CHARGE #3 $149" tone="bad" width={144} />

          <text x="395" y="28" textAnchor="middle" fill="#fda4af" fontSize="13" fontWeight="500">
            {pt ? "Cada reenvio de timeout entra como uma nova compra independente" : "Each timeout retry is processed as a brand new purchase"}
          </text>
        </svg>
        </div>
      </div>

      <div className="rounded-xl border border-[#313131] bg-[#131209] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="title-4 text-emerald-300">
            {pt ? "Com Idempotency Key · Retries desviam e devolvem recibo salvo" : "With Idempotency Key · Retries deflect and replay receipt"}
          </span>
          <span className="caption-5 font-mono text-emerald-300">1x $149 · 2 replayed</span>
        </div>
        <div className="overflow-x-auto pb-1">
        <svg viewBox="0 0 820 270" className="h-auto w-full min-w-[580px]" role="img" aria-label="Idempotent deduplication">
          {/* 3 incoming rails converging on the vertical Dedup Shield at x=360 */}
          <ConveyorTrack id="idem-in-1" d="M 155 82 Q 260 82 340 128" orbColor="#10b981" durationSec={2.6} orbCount={1} animate={animate} railWidth={10} />
          <ConveyorTrack id="idem-in-2" d="M 155 130 L 340 130" orbColor="#ffffff" durationSec={2.6} orbCount={1} animate={animate} railWidth={10} />
          <ConveyorTrack id="idem-in-3" d="M 155 178 Q 260 178 340 132" orbColor="#ffffff" durationSec={2.6} orbCount={1} animate={animate} railWidth={10} />

          {/* Single emerald rail continuing to Ledger */}
          <ConveyorTrack id="idem-pass" d="M 425 130 L 650 130" orbColor="#10b981" durationSec={2.4} orbCount={1} animate={animate} />

          {/* Replay arc curving back from Shield -> Checkout */}
          <ConveyorTrack id="idem-replay" d="M 380 86 Q 245 18 110 72" orbColor="#a1a1aa" durationSec={2.4} orbCount={2} animate={animate} dashed />

          <StationNode x={95} y={128} label="KEY: ord_01" icon="user" width={120} highlighted={activeStep === 1} />
          <StationNode x={385} y={128} label="DEDUP SHIELD" icon="shield" tone="good" width={132} highlighted={activeStep === 2 || activeStep === 3} />
          <StationNode x={705} y={128} label="1X LEDGER" icon="database" tone="good" width={122} highlighted={activeStep === 4} />

          <PillBox x={385} y={226} label="UNIQUE(key) → receipt" tone="good" width={196} highlighted={activeStep === 3} />
          <line x1="385" y1="154" x2="385" y2="212" stroke="#10b981" strokeWidth="2" strokeDasharray="4 4" />

          <text x="245" y="28" textAnchor="middle" fill="#e4e4e7" fontSize="12.5" fontWeight="500">
            {pt ? "Retries #2 e #3 voltam com 200 OK (Recibo original)" : "Retries #2 & #3 return 200 OK (Original receipt)"}
          </text>
          <text x="550" y="106" textAnchor="middle" fill="#6ee7b7" fontSize="12" fontWeight="600">
            {pt ? "Só o 1º grava" : "Only #1 writes"}
          </text>
        </svg>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. RATE LIMIT: Unthrottled Flood vs. Token Bucket Gate + 429 Rejection Chute
 * ============================================================================ */
export function RateLimitTopology({ locale, animate, activeStep }: TopologyProps) {
  const pt = locale === "pt";

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#313131] bg-[#131209] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="title-4 text-rose-300">
            {pt ? "Sem Rate Limit · Enxurrada atinge a API direto" : "Without Rate Limit · Burst floods Origin API"}
          </span>
          <span className="caption-5 font-mono text-rose-400">CPU 100%</span>
        </div>
        <div className="overflow-x-auto pb-1">
        <svg viewBox="0 0 820 155" className="h-auto w-full min-w-[580px]" role="img" aria-label="Unthrottled burst">
          <ConveyorTrack id="rl-wo" d="M 165 88 L 650 88" orbColor="#f43f5e" durationSec={1.6} orbCount={6} animate={animate} />
          <StationNode x={100} y={84} label="BOT BURST" icon="user" tone="bad" />
          <StationNode x={705} y={84} label="API STALLED" icon="server" tone="bad" />
          <text x="410" y="34" textAnchor="middle" fill="#fda4af" fontSize="13" fontWeight="500">
            {pt ? "Sem comporta na borda, bots e scrapers esgotam conexões e banco" : "With no edge valve, scrapers and bots exhaust origin threads and DB"}
          </text>
        </svg>
        </div>
      </div>

      <div className="rounded-xl border border-[#313131] bg-[#131209] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="title-4 text-emerald-300">
            {pt ? "Com Token Bucket · Bifurcação 200 OK vs. 429 Bloqueado" : "With Token Bucket · 200 OK pass vs. 429 rejection chute"}
          </span>
          <span className="caption-5 font-mono text-amber-300">X RateLimit Remaining</span>
        </div>
        <div className="overflow-x-auto pb-1">
        <svg viewBox="0 0 820 270" className="h-auto w-full min-w-[580px]" role="img" aria-label="Token bucket bifurcation">
          {/* Incoming burst */}
          <ConveyorTrack id="rl-in" d="M 155 112 L 365 112" orbColor="#f59e0b" durationSec={1.9} orbCount={4} animate={animate} />
          {/* Allowed upper branch -> Healthy API */}
          <ConveyorTrack id="rl-ok" d="M 435 112 L 655 112" orbColor="#10b981" durationSec={2.3} orbCount={2} animate={animate} />
          {/* Rejected angled chute downward -> 429 */}
          <ConveyorTrack id="rl-drop" d="M 410 132 Q 490 218 635 218" orbColor="#f43f5e" durationSec={2.1} orbCount={3} animate={animate} />

          {/* Refill feed from Token Bucket below */}
          <ConveyorTrack id="rl-refill" d="M 380 226 L 380 144" orbColor="#f59e0b" durationSec={2.8} orbCount={2} animate={animate} dashed />

          <StationNode x={95} y={108} label={pt ? "RAJADA" : "BURST"} icon="user" highlighted={activeStep === 1} />
          <StationNode x={395} y={108} label="GATEWAY" icon="gateway" tone="good" highlighted={activeStep === 2} />
          <PillBox x={380} y={232} label="TOKEN BUCKET" tone="warn" width={132} highlighted={activeStep === 3} />
          <StationNode x={705} y={108} label="API 200 OK" icon="server" tone="good" highlighted={activeStep === 4} />
          <PillBox x={705} y={218} label="429 BLOCKED" tone="bad" width={132} highlighted={activeStep === 5} />

          <text x="550" y="88" textAnchor="middle" fill="#6ee7b7" fontSize="12" fontWeight="600">
            {pt ? "Tem ficha → passa (200)" : "Has token → passes (200)"}
          </text>
          <text x="545" y="182" textAnchor="middle" fill="#fda4af" fontSize="12" fontWeight="600">
            {pt ? "Sem ficha → 429 + Retry After" : "Empty → 429 + Retry After"}
          </text>
        </svg>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. MEMOIZATION: Full Red Tree Cascade vs. Shielded React.memo Firewall
 * ============================================================================ */
export function MemoizationTopology({ locale, animate, activeStep }: TopologyProps) {
  const pt = locale === "pt";

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#313131] bg-[#131209] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="title-4 text-rose-300">
            {pt ? "Sem memoização · Cascata de re-render em toda a árvore" : "Without memoization · Full tree render cascade"}
          </span>
          <span className="caption-5 font-mono text-rose-400">6/6 nodes re rendered</span>
        </div>
        <div className="overflow-x-auto pb-1">
        <svg viewBox="0 0 820 205" className="h-auto w-full min-w-[580px]" role="img" aria-label="Render cascade">
          <ConveyorTrack id="mem-wo-l" d="M 410 56 L 210 132" orbColor="#f43f5e" durationSec={2.2} orbCount={1} animate={animate} railWidth={9} />
          <ConveyorTrack id="mem-wo-r" d="M 410 56 L 590 122 L 490 176 M 590 122 L 590 176 M 590 122 L 690 176" orbColor="#f43f5e" durationSec={2.2} orbCount={2} animate={animate} railWidth={9} />

          <PillBox x={410} y={48} label="APP (state++)" tone="bad" width={140} />
          <PillBox x={210} y={136} label="COUNTER" tone="bad" width={110} />
          <PillBox x={590} y={116} label="HEAVY LIST" tone="bad" width={124} />
          <PillBox x={485} y={176} label="Row 1" tone="bad" width={72} height={24} />
          <PillBox x={590} y={176} label="Row 2" tone="bad" width={72} height={24} />
          <PillBox x={695} y={176} label="Row 3" tone="bad" width={72} height={24} />

          <text x="165" y="46" textAnchor="middle" fill="#fda4af" fontSize="12.5" fontWeight="500">
            {pt ? "Estado trivial muda no topo e acorda a lista inteira" : "Trivial top state wakes up every expensive leaf row"}
          </text>
        </svg>
        </div>
      </div>

      <div className="rounded-xl border border-[#313131] bg-[#131209] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="title-4 text-emerald-300">
            {pt ? "Com React.memo + useMemo · Barreira isola a subárvore cara" : "With React.memo + useMemo · Firewall isolates heavy subtree"}
          </span>
          <span className="caption-5 font-mono text-emerald-300">0 wasted renders</span>
        </div>
        <div className="overflow-x-auto pb-1">
        <svg viewBox="0 0 820 235" className="h-auto w-full min-w-[580px]" role="img" aria-label="Memoized isolation">
          {/* Active left branch ONLY */}
          <ConveyorTrack id="mem-ok-l" d="M 410 56 L 210 148" orbColor="#ffffff" durationSec={1.9} orbCount={2} animate={animate} railWidth={10} />

          {/* Calm blocked right branch */}
          <line x1="410" y1="56" x2="590" y2="118" stroke="#3f3f46" strokeWidth="2.5" strokeDasharray="5 5" />
          <line x1="590" y1="142" x2="485" y2="196" stroke="#10b981" strokeWidth="1.8" opacity="0.4" />
          <line x1="590" y1="142" x2="590" y2="196" stroke="#10b981" strokeWidth="1.8" opacity="0.4" />
          <line x1="590" y1="142" x2="695" y2="196" stroke="#10b981" strokeWidth="1.8" opacity="0.4" />

          {/* Glowing React.memo firewall shield line */}
          <rect x="492" y="88" width="196" height="22" rx="6" fill="#143527" stroke="#10b981" strokeWidth="1.8" />
          <text x="590" y="103" textAnchor="middle" fill="#6ee7b7" fontSize="10.5" fontWeight="600" fontFamily="var(--font-geist-mono), monospace">
            React.memo · props === prev
          </text>

          <PillBox x={410} y={48} label="APP (state++)" tone="neutral" width={140} highlighted={activeStep === 1} />
          <PillBox x={210} y={154} label="COUNTER (updated)" tone="neutral" width={156} highlighted={activeStep === 2} />
          <PillBox x={590} y={136} label="HEAVY LIST (0ms)" tone="good" width={146} highlighted={activeStep === 3 || activeStep === 4} />
          <PillBox x={485} y={198} label="Row 1" tone="good" width={72} height={24} highlighted={activeStep === 5} />
          <PillBox x={590} y={198} label="Row 2" tone="good" width={72} height={24} highlighted={activeStep === 5} />
          <PillBox x={695} y={198} label="Row 3" tone="good" width={72} height={24} highlighted={activeStep === 5} />

          <text x="195" y="202" textAnchor="middle" fill="#d4d4d8" fontSize="12">
            {pt ? "Só o Counter atualiza" : "Only Counter updates"}
          </text>
        </svg>
        </div>
      </div>
    </div>
  );
}
