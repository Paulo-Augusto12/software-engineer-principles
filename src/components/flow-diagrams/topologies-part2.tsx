"use client";

import { ConveyorTrack, PillBox, StationNode } from "./primitives";
import type { TopologyProps } from "./topologies-part1";

/* ============================================================================
 * 6. UX ARCHITECTURE: Sequential Waterfall Staircase vs. Parallel Streaming Lanes
 * ============================================================================ */
export function UxArchitectureTopology({ locale, animate, activeStep }: TopologyProps) {
  const pt = locale === "pt";

  return (
    <div className="space-y-4">
      {/* WITHOUT: Slow sequential staircase waterfall */}
      <div className="rounded-xl border border-[#313131] bg-[#131209] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="title-4 text-amber-300">
            {pt ? "Sem Arquitetura de UX · Cascata bloqueante (Waterfall)" : "Without UX Architecture · Blocking Waterfall"}
          </span>
          <span className="caption-5 font-mono text-rose-400">LCP 2.8s · CLS 0.28</span>
        </div>
        <div className="overflow-x-auto pb-1">
        <svg viewBox="0 0 820 190" className="h-auto w-full min-w-[580px]" role="img" aria-label="Blocking waterfall">
          {/* Timeline bar */}
          <line x1="60" y1="158" x2="760" y2="158" stroke="#313131" strokeWidth="2" />
          <text x="60" y="176" fill="#71717a" fontSize="11" fontFamily="var(--font-geist-mono), monospace">0ms</text>
          <text x="410" y="176" textAnchor="middle" fill="#71717a" fontSize="11" fontFamily="var(--font-geist-mono), monospace">1400ms (tela branca)</text>
          <text x="760" y="176" textAnchor="end" fill="#fda4af" fontSize="11" fontFamily="var(--font-geist-mono), monospace">2800ms Paint</text>

          {/* Staircase sequential bars */}
          <ConveyorTrack id="ux-wf-1" d="M 75 44 L 240 44" orbColor="#f59e0b" durationSec={3.6} orbCount={1} animate={animate} railWidth={10} />
          <ConveyorTrack id="ux-wf-2" d="M 240 80 L 420 80" orbColor="#f59e0b" durationSec={3.6} orbCount={1} animate={animate} railWidth={10} />
          <ConveyorTrack id="ux-wf-3" d="M 420 116 L 620 116" orbColor="#f43f5e" durationSec={3.6} orbCount={1} animate={animate} railWidth={10} />

          <PillBox x={158} y={44} label="1. HTML vazio" tone="warn" width={128} height={24} />
          <PillBox x={330} y={80} label="2. JS Bundle" tone="warn" width={128} height={24} />
          <PillBox x={520} y={116} label="3. API Fetch" tone="bad" width={128} height={24} />
          <PillBox x={700} y={116} label="4. Paint + Jump" tone="bad" width={124} height={26} />
        </svg>
        </div>
      </div>

      {/* WITH: 3 Parallel Streaming SSR + Suspense lanes + Optimistic Spark */}
      <div className="rounded-xl border border-[#313131] bg-[#131209] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="title-4 text-emerald-300">
            {pt ? "Com Streaming SSR + Optimistic UI · 3 faixas paralelas" : "With Streaming SSR + Optimistic UI · 3 parallel lanes"}
          </span>
          <span className="caption-5 font-mono text-emerald-300">LCP 0.9s · CLS 0.00 · INP 18ms</span>
        </div>
        <div className="overflow-x-auto pb-1">
        <svg viewBox="0 0 820 245" className="h-auto w-full min-w-[580px]" role="img" aria-label="Parallel streaming lanes">
          {/* 3 parallel streaming rails entering browser */}
          <ConveyorTrack id="ux-lane-1" d="M 165 66 L 615 66" orbColor="#10b981" durationSec={1.6} orbCount={2} animate={animate} railWidth={10} />
          <ConveyorTrack id="ux-lane-2" d="M 165 118 L 615 118" orbColor="#10b981" durationSec={2.3} orbCount={2} animate={animate} railWidth={10} />
          <ConveyorTrack id="ux-lane-3" d="M 165 170 L 615 170" orbColor="#ffffff" durationSec={1.4} orbCount={2} animate={animate} railWidth={10} />

          <StationNode x={95} y={116} label="NEXT SSR" icon="gateway" tone="good" width={114} highlighted={activeStep === 1} />

          <PillBox x={390} y={66} label="0ms Shell + Skeleton (0 CLS)" tone="good" width={224} height={26} highlighted={activeStep === 2 || activeStep === 3} />
          <PillBox x={390} y={118} label="Suspense Hero Stream" tone="good" width={190} height={26} highlighted={activeStep === 2} />
          <PillBox x={390} y={170} label="Optimistic UI (< 16ms + Rollback)" tone="neutral" width={244} height={26} highlighted={activeStep === 4 || activeStep === 5} />

          <StationNode x={705} y={116} label={pt ? "TELA PRONTA" : "LIVE UI"} icon="browser" tone="good" width={118} highlighted={activeStep === 4} />

          <text x="410" y="220" textAnchor="middle" fill="#6ee7b7" fontSize="12.5" fontWeight="500">
            {pt ? "Usuário já lê e interage enquanto blocos secundários chegam em paralelo" : "Users read and click immediately while secondary blocks stream in parallel"}
          </text>
        </svg>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 7. LOAD BALANCING: Single Server Outage vs. 1-to-3 Fan-Out + Offline Bypass
 * ============================================================================ */
export function LoadBalancingTopology({ locale, animate, activeStep }: TopologyProps) {
  const pt = locale === "pt";

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#313131] bg-[#131209] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="title-4 text-rose-300">
            {pt ? "Sem Load Balancer · Ponto único de falha (SPOF)" : "Without Load Balancer · Single Point of Failure"}
          </span>
          <span className="caption-5 font-mono text-rose-400">HTTP 503</span>
        </div>
        <div className="overflow-x-auto pb-1">
        <svg viewBox="0 0 820 150" className="h-auto w-full min-w-[580px]" role="img" aria-label="Single point of failure">
          <ConveyorTrack id="lb-wo" d="M 165 84 L 460 84" orbColor="#f43f5e" durationSec={2.0} orbCount={3} animate={animate} />
          {/* Broken gap */}
          <line x1="485" y1="70" x2="515" y2="98" stroke="#f43f5e" strokeWidth="3" />
          <line x1="515" y1="70" x2="485" y2="98" stroke="#f43f5e" strokeWidth="3" />
          <line x1="535" y1="84" x2="640" y2="84" stroke="#3f3f46" strokeWidth="3" strokeDasharray="5 5" />

          <StationNode x={100} y={80} label={pt ? "TRÁFEGO" : "TRAFFIC"} icon="user" />
          <StationNode x={700} y={80} label="API 01 DOWN" icon="server" tone="bad" />
          <text x="500" y="34" textAnchor="middle" fill="#fda4af" fontSize="13" fontWeight="500">
            {pt ? "1 servidor cai → 100% dos usuários fora do ar" : "1 server goes down → 100% of users hit 503"}
          </text>
        </svg>
        </div>
      </div>

      {/* WITH: 1-to-3 Curved Fan-Out bypassing offline node #3 */}
      <div className="rounded-xl border border-[#313131] bg-[#131209] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="title-4 text-emerald-300">
            {pt ? "Com Load Balancer · Fan out paralelo + Failover automático" : "With Load Balancer · Parallel fan out + Automatic failover"}
          </span>
          <span className="caption-5 font-mono text-emerald-300">0% downtime</span>
        </div>
        <div className="overflow-x-auto pb-1">
        <svg viewBox="0 0 820 270" className="h-auto w-full min-w-[580px]" role="img" aria-label="Load balancer fan out">
          {/* Incoming -> Balancer */}
          <ConveyorTrack id="lb-in" d="M 155 135 L 320 135" orbColor="#ffffff" durationSec={1.6} orbCount={2} animate={animate} />

          {/* Fan-out to Healthy Node 1 (top) and Healthy Node 2 (mid) */}
          <ConveyorTrack id="lb-n1" d="M 415 128 Q 515 62 625 62" orbColor="#10b981" durationSec={2.1} orbCount={2} animate={animate} railWidth={10} />
          <ConveyorTrack id="lb-n2" d="M 415 135 L 625 135" orbColor="#10b981" durationSec={2.3} orbCount={2} animate={animate} railWidth={10} />

          {/* Cut-off dashed route to Offline Node 3 (bottom) */}
          <path d="M 415 142 Q 515 212 625 212" fill="none" stroke="#3f3f46" strokeWidth="2.4" strokeDasharray="6 6" />
          <line x1="510" y1="184" x2="532" y2="206" stroke="#f43f5e" strokeWidth="2.8" />
          <line x1="532" y1="184" x2="510" y2="206" stroke="#f43f5e" strokeWidth="2.8" />

          <StationNode x={95} y={132} label={pt ? "USUÁRIOS" : "TRAFFIC"} icon="user" highlighted={activeStep === 1} />
          <StationNode x={365} y={132} label="BALANCER" icon="gateway" tone="good" highlighted={activeStep === 2 || activeStep === 3} />

          <PillBox x={695} y={62} label="API 01 · UP (200)" tone="good" width={152} height={32} highlighted={activeStep === 4} />
          <PillBox x={695} y={135} label="API 02 · UP (200)" tone="good" width={152} height={32} highlighted={activeStep === 4} />
          <PillBox x={695} y={212} label="API 03 · DOWN" tone="bad" width={152} height={32} highlighted={activeStep === 3} />

          <text x="515" y="246" textAnchor="middle" fill="#fda4af" fontSize="11.5" fontFamily="var(--font-geist-mono), monospace">
            {pt ? "Health Check remove API 03 da rotação automaticamente" : "Health Check pulls API 03 out of rotation automatically"}
          </text>
        </svg>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 8. MESSAGING: Blocked HTTP Jam vs. Fast 202 Loop + Queue Buffer -> 3 Workers + DLQ
 * ============================================================================ */
export function MessagingTopology({ locale, animate, activeStep }: TopologyProps) {
  const pt = locale === "pt";

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#313131] bg-[#131209] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="title-4 text-rose-300">
            {pt ? "Sem fila · Congestionamento síncrono na rota HTTP" : "Without queue · Synchronous HTTP traffic jam"}
          </span>
          <span className="caption-5 font-mono text-rose-400">504 Gateway Timeout</span>
        </div>
        <div className="overflow-x-auto pb-1">
        <svg viewBox="0 0 820 150" className="h-auto w-full min-w-[580px]" role="img" aria-label="Synchronous bottleneck">
          <ConveyorTrack id="msg-wo" d="M 165 86 L 645 86" orbColor="#f43f5e" durationSec={6.5} orbCount={6} animate={animate} />
          <StationNode x={100} y={82} label="15 JOBS" icon="user" tone="bad" />
          <StationNode x={705} y={82} label="HTTP BLOCKED" icon="server" tone="bad" width={130} />
          <text x="410" y="34" textAnchor="middle" fill="#fda4af" fontSize="13" fontWeight="500">
            {pt ? "Cada relatório trava o servidor por segundos enquanto a fila acumula na rede" : "Each heavy job holds the HTTP thread while requests pile up and time out"}
          </text>
        </svg>
        </div>
      </div>

      {/* WITH: Instant 202 return loop + Broker buffer + 3 parallel Workers + DLQ chute */}
      <div className="rounded-xl border border-[#313131] bg-[#131209] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="title-4 text-emerald-300">
            {pt ? "Com Mensageria · 202 imediato + Buffer + 3 Workers + DLQ" : "With Messaging · Instant 202 + Queue Buffer + 3 Workers + DLQ"}
          </span>
          <span className="caption-5 font-mono text-emerald-300">24 ms API · Async</span>
        </div>
        <div className="overflow-x-auto pb-1">
        <svg viewBox="0 0 820 280" className="h-auto w-full min-w-[580px]" role="img" aria-label="Async queue and workers">
          {/* Producer -> Broker */}
          <ConveyorTrack id="msg-enq" d="M 155 120 L 315 120" orbColor="#10b981" durationSec={1.6} orbCount={2} animate={animate} />
          {/* Fast 202 Accepted return arc right back to client */}
          <ConveyorTrack id="msg-202" d="M 330 88 Q 220 20 100 72" orbColor="#6ee7b7" durationSec={1.8} orbCount={1} animate={animate} dashed />

          {/* Broker -> 3 Parallel Workers fan-out */}
          <ConveyorTrack id="msg-w1" d="M 465 112 Q 545 64 635 64" orbColor="#10b981" durationSec={2.1} orbCount={2} animate={animate} railWidth={9} />
          <ConveyorTrack id="msg-w2" d="M 465 120 L 635 120" orbColor="#10b981" durationSec={2.4} orbCount={2} animate={animate} railWidth={9} />
          <ConveyorTrack id="msg-w3" d="M 465 128 Q 545 176 635 176" orbColor="#10b981" durationSec={2.2} orbCount={2} animate={animate} railWidth={9} />

          {/* Poison message detour down to DLQ */}
          <ConveyorTrack id="msg-dlq" d="M 390 150 L 390 226" orbColor="#f43f5e" durationSec={3.4} orbCount={1} animate={animate} dashed />

          <StationNode x={95} y={116} label="PRODUCER" icon="user" highlighted={activeStep === 1 || activeStep === 5} />
          <StationNode x={390} y={116} label="BROKER QUEUE" icon="queue" tone="good" width={144} highlighted={activeStep === 2} />

          <PillBox x={705} y={64} label="WORKER #1" tone="good" width={118} height={28} highlighted={activeStep === 4} />
          <PillBox x={705} y={120} label="WORKER #2" tone="good" width={118} height={28} highlighted={activeStep === 4} />
          <PillBox x={705} y={176} label="WORKER #3" tone="good" width={118} height={28} highlighted={activeStep === 4} />

          <PillBox x={390} y={242} label="DLQ (3x failed)" tone="bad" width={150} height={30} highlighted={activeStep === 3} />

          <text x="215" y="28" textAnchor="middle" fill="#6ee7b7" fontSize="12" fontWeight="600">
            {pt ? "HTTP 202 Accepted (24 ms)" : "HTTP 202 Accepted (24 ms)"}
          </text>
          <text x="580" y="246" textAnchor="middle" fill="#fda4af" fontSize="11.5">
            {pt ? "Mensagens venenosas isoladas sem travar os workers" : "Poison payloads isolated without stalling workers"}
          </text>
        </svg>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 9. TESTING: Unchecked Bug Straight to Prod vs. 3-Gate Checkpoint Gauntlet
 * ============================================================================ */
export function TestingTopology({ locale, animate, activeStep }: TopologyProps) {
  const pt = locale === "pt";

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#313131] bg-[#131209] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="title-4 text-rose-300">
            {pt ? "Sem testes · Regressão passa direto para produção" : "Without tests · Regression ships straight to prod"}
          </span>
          <span className="caption-5 font-mono text-rose-400">0 checkpoints</span>
        </div>
        <div className="overflow-x-auto pb-1">
        <svg viewBox="0 0 820 145" className="h-auto w-full min-w-[580px]" role="img" aria-label="Unchecked bug">
          <ConveyorTrack id="tst-wo" d="M 165 82 L 650 82" orbColor="#f43f5e" durationSec={2.4} orbCount={2} animate={animate} />
          <StationNode x={100} y={78} label="COMMIT BUG" icon="user" tone="bad" />
          <StationNode x={705} y={78} label="PROD BROKEN" icon="server" tone="bad" width={128} />
          <text x="410" y="32" textAnchor="middle" fill="#fda4af" fontSize="13" fontWeight="500">
            {pt ? "Bug silencioso no cálculo de desconto só é notado pelo cliente final" : "Silent discount bug goes unnoticed until real customers hit checkout"}
          </text>
        </svg>
        </div>
      </div>

      {/* WITH: 3 vertical checkpoint gates intercepting different bug classes */}
      <div className="rounded-xl border border-[#313131] bg-[#131209] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="title-4 text-emerald-300">
            {pt ? "Com Pirâmide de Testes · 3 barreiras interceptam bugs por camada" : "With Testing Pyramid · 3 checkpoint gates intercept bugs by tier"}
          </span>
          <span className="caption-5 font-mono text-emerald-300">Unit → Integration → E2E</span>
        </div>
        <div className="overflow-x-auto pb-1">
        <svg viewBox="0 0 820 265" className="h-auto w-full min-w-[580px]" role="img" aria-label="Testing checkpoint gates">
          {/* Clean build track passing all 3 gates */}
          <ConveyorTrack id="tst-clean" d="M 145 104 L 665 104" orbColor="#10b981" durationSec={3.0} orbCount={2} animate={animate} />

          {/* Bug 1 deflected downward at Gate 1 (Unit) */}
          <ConveyorTrack id="tst-b1" d="M 145 104 L 265 104 L 265 208" orbColor="#f59e0b" durationSec={2.4} orbCount={1} animate={animate} dashed />

          {/* Bug 2 deflected downward at Gate 2 (Integration) */}
          <ConveyorTrack id="tst-b2" d="M 145 104 L 420 104 L 420 208" orbColor="#f43f5e" durationSec={3.1} orbCount={1} animate={animate} dashed />

          {/* 3 vertical checkpoint gates */}
          <rect x="242" y="54" width="46" height="100" rx="8" fill="#181818" stroke={activeStep === 2 ? "#ffffff" : "#10b981"} strokeWidth={activeStep === 2 ? 2.4 : 1.8} />
          <text x="265" y="96" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="700" fontFamily="var(--font-geist-mono), monospace">UNIT</text>
          <text x="265" y="114" textAnchor="middle" fill="#a1a1aa" fontSize="9.5" fontFamily="var(--font-geist-mono), monospace">2ms</text>

          <rect x="392" y="54" width="56" height="100" rx="8" fill="#181818" stroke={activeStep === 3 ? "#ffffff" : "#10b981"} strokeWidth={activeStep === 3 ? 2.4 : 1.8} />
          <text x="420" y="96" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="700" fontFamily="var(--font-geist-mono), monospace">INTEG</text>
          <text x="420" y="114" textAnchor="middle" fill="#a1a1aa" fontSize="9.5" fontFamily="var(--font-geist-mono), monospace">40ms</text>

          <rect x="548" y="54" width="46" height="100" rx="8" fill="#181818" stroke={activeStep === 4 ? "#ffffff" : "#10b981"} strokeWidth={activeStep === 4 ? 2.4 : 1.8} />
          <text x="571" y="96" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="700" fontFamily="var(--font-geist-mono), monospace">E2E</text>
          <text x="571" y="114" textAnchor="middle" fill="#a1a1aa" fontSize="9.5" fontFamily="var(--font-geist-mono), monospace">420ms</text>

          <StationNode x={90} y={100} label="PR / COMMIT" icon="user" width={114} highlighted={activeStep === 1} />
          <StationNode x={720} y={100} label="SAFE PROD" icon="server" tone="good" width={118} highlighted={activeStep === 5} />

          <PillBox x={265} y={222} label={pt ? "Pega bug lógico" : "Catches logic bug"} tone="warn" width={136} height={26} />
          <PillBox x={420} y={222} label={pt ? "Pega contrato API" : "Catches API contract"} tone="bad" width={144} height={26} />
          <text x="571" y="226" textAnchor="middle" fill="#a1a1aa" fontSize="11">
            {pt ? "Valida navegador" : "Verifies browser"}
          </text>
        </svg>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 10. DEVOPS: Recreate Downtime Gap vs. CI Rail -> Canary Blue/Green Split + Rollback Arc
 * ============================================================================ */
export function DevOpsTopology({ locale, animate, activeStep }: TopologyProps) {
  const pt = locale === "pt";

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#313131] bg-[#131209] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="title-4 text-rose-300">
            {pt ? "Sem DevOps · Deploy Recreate com janela de indisponibilidade" : "Without DevOps · Recreate deploy with outage window"}
          </span>
          <span className="caption-5 font-mono text-rose-400">48s downtime</span>
        </div>
        <div className="overflow-x-auto pb-1">
        <svg viewBox="0 0 820 145" className="h-auto w-full min-w-[580px]" role="img" aria-label="Recreate downtime">
          <ConveyorTrack id="dev-wo-l" d="M 150 82 L 320 82" orbColor="#a1a1aa" durationSec={2.4} orbCount={1} animate={animate} />
          {/* Red outage gap */}
          <rect x="335" y="56" width="150" height="52" rx="8" fill="#2a0f16" stroke="#f43f5e" strokeWidth="1.8" strokeDasharray="5 4" />
          <text x="410" y="86" textAnchor="middle" fill="#fda4af" fontSize="11.5" fontWeight="700" fontFamily="var(--font-geist-mono), monospace">
            48s DOWNTIME
          </text>
          <ConveyorTrack id="dev-wo-r" d="M 500 82 L 660 82" orbColor="#f43f5e" durationSec={2.4} orbCount={1} animate={animate} />

          <PillBox x={100} y={82} label="v1.4.2 STOP" tone="neutral" width={110} />
          <PillBox x={715} y={82} label="v1.5.0 BUG" tone="bad" width={116} />
        </svg>
        </div>
      </div>

      {/* WITH: CI Pipeline Rail -> Canary Router splitting Blue (90%) & Green (10%) + Instant Rollback Arc */}
      <div className="rounded-xl border border-[#313131] bg-[#131209] p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="title-4 text-emerald-300">
            {pt ? "Com CI/CD + Canary · Tráfego dividido + Rollback em 4 segundos" : "With CI/CD + Canary · Split traffic + 4 second Rollback"}
          </span>
          <span className="caption-5 font-mono text-emerald-300">0s downtime · MTTR 4s</span>
        </div>
        <div className="overflow-x-auto pb-1">
        <svg viewBox="0 0 820 270" className="h-auto w-full min-w-[580px]" role="img" aria-label="Canary blue green deployment">
          {/* Left CI pipeline steps */}
          <ConveyorTrack id="dev-ci" d="M 105 132 L 395 132" orbColor="#10b981" durationSec={2.4} orbCount={2} animate={animate} railWidth={10} />

          {/* Split traffic: 90% Blue (top) & 10% Green Canary (bottom) */}
          <ConveyorTrack id="dev-blue" d="M 455 124 Q 545 68 640 68" orbColor="#ffffff" durationSec={1.9} orbCount={3} animate={animate} railWidth={11} />
          <ConveyorTrack id="dev-green" d="M 455 140 Q 545 198 640 198" orbColor="#10b981" durationSec={3.0} orbCount={1} animate={animate} railWidth={8} />

          {/* Curved amber Instant Rollback arc from Green back to Blue */}
          <ConveyorTrack id="dev-rb" d="M 705 182 Q 775 132 705 84" orbColor="#f59e0b" durationSec={2.2} orbCount={1} animate={animate} dashed />

          <PillBox x={86} y={132} label="LINT" tone="good" width={68} height={28} highlighted={activeStep === 1} />
          <PillBox x={182} y={132} label="VITEST" tone="good" width={76} height={28} highlighted={activeStep === 2} />
          <PillBox x={282} y={132} label="BUILD" tone="good" width={74} height={28} highlighted={activeStep === 2} />

          <StationNode x={420} y={128} label="CANARY" icon="gateway" tone="warn" width={108} highlighted={activeStep === 3} />

          <PillBox x={695} y={68} label="BLUE v1.4.2 (90%)" tone="neutral" width={156} height={32} highlighted={activeStep === 5} />
          <PillBox x={695} y={198} label="GREEN v1.5.0 (10%)" tone="good" width={156} height={32} highlighted={activeStep === 4} />

          <text x="742" y="136" textAnchor="middle" fill="#fcd34d" fontSize="11" fontWeight="600" fontFamily="var(--font-geist-mono), monospace">
            Rollback 4s
          </text>
          <text x="230" y="236" textAnchor="middle" fill="#6ee7b7" fontSize="12">
            {pt ? "Se a sonda detectar erro em 10%, o tráfego volta para Blue sem queda" : "If probes flag errors in 10%, traffic snaps back to Blue with zero outage"}
          </text>
        </svg>
        </div>
      </div>
    </div>
  );
}
