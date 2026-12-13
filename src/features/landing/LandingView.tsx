"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CaretDown,
  ChartLineUp,
  CheckCircle,
  Code,
  Cube,
  Database,
  FolderOpen,
  GithubLogo,
  SlidersHorizontal,
  Terminal,
  XCircle,
} from "@phosphor-icons/react";
import {
  PRINCIPLES,
  SECTORS,
  getSectorById,
  type SectorId,
} from "@/core/principles/catalog";
import { pickText, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { ScrollReveal } from "@/components/ScrollReveal";
import { TaglineReveal } from "@/components/TaglineReveal";
import { cn } from "@/lib/cn";
import { PROJECT_LINKS } from "@/lib/links";

const LivingArchitectureCanvas = dynamic(
  () =>
    import("@/features/hub-3d/LivingArchitectureCanvas").then(
      (m) => m.LivingArchitectureCanvas
    ),
  {
    ssr: false,
    loading: () => (
      /* Structural skeleton loader matching the 3D viewport */
      <div
        aria-label="Loading 3D scene"
        className="flex h-[380px] w-full flex-col justify-between rounded-2xl border border-[#313131] bg-[#131209] p-6 sm:h-[440px]"
      >
        <div className="flex gap-3">
          <div className="h-6 w-24 animate-pulse rounded-lg bg-[#1f1f1f]" />
          <div className="h-6 w-20 animate-pulse rounded-lg bg-[#1f1f1f]" />
        </div>
        <div className="mx-auto grid w-full max-w-md grid-cols-3 gap-4">
          <div className="h-24 animate-pulse rounded-xl bg-[#181818]" />
          <div className="h-24 animate-pulse rounded-xl bg-[#1f1f1f]" />
          <div className="h-24 animate-pulse rounded-xl bg-[#181818]" />
        </div>
        <div className="h-6 w-56 animate-pulse rounded-lg bg-[#1f1f1f]" />
      </div>
    ),
  }
);

const BENEFIT_ICONS = [SlidersHorizontal, ChartLineUp, Cube, Code] as const;

const SECTOR_STRESS_DIAGNOSTIC: Record<
  SectorId,
  {
    stressedMetric: { pt: string; en: string };
    healthyMetric: { pt: string; en: string };
    stressedNote: { pt: string; en: string };
    healthyNote: { pt: string; en: string };
  }
> = {
  frontend: {
    stressedMetric: { pt: "180 ms/frame · CLS 0.28", en: "180 ms/frame · CLS 0.28" },
    healthyMetric: { pt: "60 FPS · CLS 0.00", en: "60 FPS · CLS 0.00" },
    stressedNote: {
      pt: "Sem memoização e Streaming SSR, cada interação trava a árvore inteira e desloca o layout.",
      en: "Without memoization and Streaming SSR, interactions block the tree and shift layout.",
    },
    healthyNote: {
      pt: "Árvore isolada com React.memo, skeletons fixos e Optimistic UI mantêm resposta imediata.",
      en: "Isolated subtrees, fixed skeletons, and Optimistic UI keep responses immediate.",
    },
  },
  edge: {
    stressedMetric: { pt: "Pico sem limite · SPOF ativo", en: "Unthrottled spike · Single server" },
    healthyMetric: { pt: "429 na borda · Failover 0s", en: "429 at edge · 0s failover" },
    stressedNote: {
      pt: "Rajadas atingem um único servidor sem filtro, derrubando a API para usuários legítimos.",
      en: "Traffic bursts slam a single server directly, taking down legitimate user requests.",
    },
    healthyNote: {
      pt: "Token Bucket contém abuso com HTTP 429 e o Load Balancer redistribui carga entre nós saudáveis.",
      en: "Token Bucket throttles excess with HTTP 429 while the Load Balancer routes around outages.",
    },
  },
  application: {
    stressedMetric: { pt: "186 ms/req · Cobrança duplicada", en: "186 ms/req · Duplicate charge" },
    healthyMetric: { pt: "0.8 ms Hit · 0 duplicidade", en: "0.8 ms Hit · 0 duplicates" },
    stressedNote: {
      pt: "Agregações repetidas batem sempre no banco e retries de rede duplicam registros no ledger.",
      en: "Repeated queries hammer the database and network retries duplicate ledger writes.",
    },
    healthyNote: {
      pt: "Cache Aside responde em menos de 1 ms e chaves de idempotência devolvem o recibo original.",
      en: "Cache Aside responds under 1 ms and idempotency keys replay the original receipt.",
    },
  },
  data: {
    stressedMetric: { pt: "Seq Scan 50.000 linhas · 504", en: "50,000 row Seq Scan · 504" },
    healthyMetric: { pt: "B Tree 3 saltos · Fila 202", en: "3 hop B Tree · 202 Queue" },
    stressedNote: {
      pt: "Consultas sem índice leem a tabela inteira e tarefas pesadas travam a requisição HTTP.",
      en: "Unindexed queries scan every row and heavy jobs hold HTTP connections until timeout.",
    },
    healthyNote: {
      pt: "Índice B Tree localiza o registro em fração de milissegundo e workers drenam picos via fila.",
      en: "B Tree indexes locate rows in sub millisecond time while workers drain spikes via queue.",
    },
  },
  delivery: {
    stressedMetric: { pt: "48s downtime · Bug em prod", en: "48s downtime · Bug in prod" },
    healthyMetric: { pt: "0s downtime · Rollback 4s", en: "0s downtime · 4s rollback" },
    stressedNote: {
      pt: "Deploy direto sem suíte de testes deixa regressões passarem e exige correção manual.",
      en: "Direct deploys without automated suites ship regressions and cause prolonged outages.",
    },
    healthyNote: {
      pt: "Pirâmide de testes bloqueia mutações no CI e sondas Canary revertem falhas em segundos.",
      en: "Testing layers catch mutations in CI and Canary probes auto revert anomalies in seconds.",
    },
  },
};

export function LandingView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const [activeSector, setActiveSector] = useState<SectorId | "all">("all");
  const [previewSector, setPreviewSector] = useState<SectorId>("data");
  const [stressMode, setStressMode] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const visiblePrinciples =
    activeSector === "all"
      ? PRINCIPLES
      : PRINCIPLES.filter((p) => p.sectorId === activeSector);

  const inspectedSector = getSectorById(previewSector);
  const inspectedPrinciples = PRINCIPLES.filter(
    (p) => p.sectorId === previewSector
  );
  const diagnostic = SECTOR_STRESS_DIAGNOSTIC[previewSector];

  return (
    <div className="bg-[#000000]">
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-16">
        <div className="max-w-[680px]">
          <h1 className="heading-1 hero-heading-gradient">
            {dict.landing.heroLines[0]}
            <br />
            {dict.landing.heroLines[1]}
          </h1>

          <p className="body-3 mt-6 max-w-[680px] text-zinc-400">
            {dict.landing.heroSubtitle}
          </p>

          {/* Primary CTA */}
          <div className="mt-8 flex flex-col items-start gap-4">
            <a
              href="#labs-catalog"
              className="button-md focus-ring inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-[#000000] transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-zinc-200 active:scale-[0.98]"
            >
              <span>{dict.landing.primaryCta}</span>
              <ArrowRight size={18} weight="bold" />
            </a>

            <p className="caption-4 font-mono text-zinc-500">
              {dict.landing.proofLine}
            </p>
          </div>
        </div>

        {/* Hero Interactive 3D Architecture Sandbox + Live Inspector */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="relative min-w-0 lg:col-span-8">
            <LivingArchitectureCanvas
              locale={locale}
              selectedSector={previewSector}
              stressMode={stressMode}
              onSelectSector={(id) => setPreviewSector(id)}
              compact
              className="h-[380px] sm:h-[440px]"
            />
            <div className="pointer-events-none absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2">
              <span className="caption-4 rounded-lg border border-[#313131] bg-[#181818]/90 px-3 py-2 font-mono text-zinc-300 backdrop-blur-md">
                {locale === "pt"
                  ? "Clique em qualquer nó 3D para inspecionar a camada"
                  : "Click any 3D node to inspect that layer"}
              </span>
              <Link
                href={`/${locale}/hub`}
                className="button-xsm focus-ring pointer-events-auto inline-flex items-center gap-2 rounded-lg border border-[#313131] bg-[#1f1f1f] px-3 py-2 text-white transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#272727] active:scale-[0.98]"
              >
                <span>{dict.nav.hub3d}</span>
                <ArrowRight size={14} weight="bold" />
              </Link>
            </div>
          </div>

          <aside className="surface-card flex min-w-0 flex-col justify-between rounded-2xl p-4 sm:p-6 lg:col-span-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="caption-4 font-mono text-zinc-400">
                  0{inspectedSector.order} · {pickText(inspectedSector.shortName, locale)}
                </span>
                <span
                  className={cn(
                    "caption-4 rounded-lg border px-2 py-1 font-mono",
                    stressMode
                      ? "border-rose-500/50 bg-rose-500/15 text-rose-300"
                      : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                  )}
                >
                  {stressMode
                    ? locale === "pt"
                      ? "Sob gargalo"
                      : "Under stress"
                    : locale === "pt"
                      ? "Protegido"
                      : "Protected"}
                </span>
              </div>

              <h2 className="title-1 mt-3 text-white">
                {pickText(inspectedSector.name, locale)}
              </h2>

              <div className="mt-4 rounded-lg border border-[#313131] bg-[#131209] p-3">
                <div
                  className={cn(
                    "caption-3 font-mono",
                    stressMode ? "text-rose-300" : "text-emerald-300"
                  )}
                >
                  {stressMode
                    ? pickText(diagnostic.stressedMetric, locale)
                    : pickText(diagnostic.healthyMetric, locale)}
                </div>
                <p className="caption-2 mt-1 text-zinc-400">
                  {stressMode
                    ? pickText(diagnostic.stressedNote, locale)
                    : pickText(diagnostic.healthyNote, locale)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setStressMode((v) => !v)}
                className={cn(
                  "button-sm focus-ring mt-4 flex w-full items-center justify-center rounded-lg border px-3 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98]",
                  stressMode
                    ? "border-emerald-500/50 bg-[#1f1f1f] text-emerald-300 hover:bg-[#272727]"
                    : "border-rose-500/50 bg-[#1f1f1f] text-rose-300 hover:bg-[#272727]"
                )}
              >
                {stressMode
                  ? locale === "pt"
                    ? "Ativar engenharia nesta camada"
                    : "Enable safeguard on this layer"
                  : locale === "pt"
                    ? "Simular gargalo nesta camada"
                    : "Simulate bottleneck on this layer"}
              </button>

              <div className="mt-4 space-y-2 border-t border-[#313131] pt-4">
                {inspectedPrinciples.map((principle) => (
                  <Link
                    key={principle.slug}
                    href={`/${locale}/lab/${principle.slug}`}
                    className="focus-ring group flex items-center justify-between rounded-lg border border-[#313131] bg-[#1f1f1f] px-3 py-2 transition-colors duration-300 hover:bg-[#272727]"
                  >
                    <div className="min-w-0">
                      <div className="title-4 truncate text-white">
                        {pickText(principle.name, locale)}
                      </div>
                      <div className="caption-5 truncate text-zinc-400">
                        {pickText(principle.impactHeadline, locale)}
                      </div>
                    </div>
                    <ArrowRight
                      size={16}
                      weight="bold"
                      className="shrink-0 text-zinc-400 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-white"
                    />
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1 border-t border-[#313131] pt-4">
              {SECTORS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setPreviewSector(sec.id)}
                  className={cn(
                    "caption-4 focus-ring rounded-lg px-2 py-1 font-mono transition-colors duration-300",
                    previewSector === sec.id
                      ? "bg-white text-[#000000]"
                      : "bg-[#1f1f1f] text-zinc-400 hover:text-white"
                  )}
                >
                  0{sec.order}
                </button>
              ))}
            </div>
          </aside>
        </div>
      </section>

      {/* Problem to solution */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <ScrollReveal>
          <div className="max-w-[680px]">
            <p className="caption-4 font-mono text-zinc-400">
              {dict.landing.problemEyebrow}
            </p>
            <h2 className="heading-3 mt-3 text-white">
              {dict.landing.problemTitle}
            </h2>
            <p className="body-3 mt-4 text-zinc-400">
              {dict.landing.problemBody}
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <article className="surface-card rounded-2xl p-6">
              <div className="flex items-center gap-2 text-zinc-300">
                <XCircle size={20} weight="regular" className="text-rose-400" />
                <h3 className="title-2 text-white">
                  {dict.landing.problemWithoutTitle}
                </h3>
              </div>
              <ul className="mt-6 space-y-3">
                {dict.landing.problemWithoutPoints.map((point, idx) => (
                  <li
                    key={idx}
                    className="body-6 rounded-lg border border-[#313131] bg-[#1f1f1f] p-3 text-zinc-300"
                  >
                    {point}
                  </li>
                ))}
              </ul>
            </article>

            <article className="surface-card rounded-2xl p-6">
              <div className="flex items-center gap-2 text-zinc-300">
                <CheckCircle
                  size={20}
                  weight="regular"
                  className="text-emerald-400"
                />
                <h3 className="title-2 text-white">
                  {dict.landing.problemWithTitle}
                </h3>
              </div>
              <ul className="mt-6 space-y-3">
                {dict.landing.problemWithPoints.map((point, idx) => (
                  <li
                    key={idx}
                    className="body-6 rounded-lg border border-[#313131] bg-[#131209] p-3 text-zinc-200"
                  >
                    {point}
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </ScrollReveal>
      </section>

      {/* Benefits */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <ScrollReveal>
          <div className="max-w-[680px]">
            <h2 className="heading-3 text-white">
              {dict.landing.benefitsTitle}
            </h2>
            <p className="body-3 mt-4 text-zinc-400">
              {dict.landing.benefitsSubtitle}
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {dict.landing.benefits.map((benefit, idx) => {
              const Icon = BENEFIT_ICONS[idx % BENEFIT_ICONS.length];
              return (
                <article
                  key={benefit.title}
                  className="surface-card rounded-2xl p-6"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#313131] bg-[#1f1f1f] text-white">
                    <Icon size={20} weight="regular" />
                  </div>
                  <h3 className="title-2 mt-4 text-white">{benefit.title}</h3>
                  <p className="body-6 mt-2 text-zinc-400">{benefit.detail}</p>
                </article>
              );
            })}
          </div>
        </ScrollReveal>
      </section>

      {/* Scroll tagline reveal */}
      <TaglineReveal text={dict.landing.taglineReveal} />

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <ScrollReveal>
          <h2 className="heading-3 max-w-[680px] text-white">
            {dict.landing.howItWorksTitle}
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {dict.landing.howItWorksSteps.map((item) => (
              <article
                key={item.step}
                className="surface-card rounded-2xl p-6"
              >
                <span className="caption-3 inline-block rounded-lg border border-[#313131] bg-[#1f1f1f] px-2 py-1 font-mono text-zinc-300">
                  {item.step}
                </span>
                <h3 className="title-2 mt-4 text-white">{item.title}</h3>
                <p className="body-6 mt-2 text-zinc-400">{item.detail}</p>
              </article>
            ))}
          </div>
        </ScrollReveal>
      </section>

      {/* Interactive catalog */}
      <section
        id="labs-catalog"
        className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6"
      >
        <ScrollReveal>
          <div className="max-w-[680px]">
            <h2 className="heading-3 text-white">
              {dict.landing.catalogTitle}
            </h2>
            <p className="body-3 mt-4 text-zinc-400">
              {dict.landing.catalogSubtitle}
            </p>
          </div>

          {/* Filter container: outer rounded-2xl (16px) - p-2 (8px) = inner rounded-lg (8px) */}
          <div className="mt-8 inline-flex max-w-full flex-wrap gap-2 rounded-2xl border border-[#313131] bg-[#181818] p-2">
            <button
              type="button"
              onClick={() => setActiveSector("all")}
              className={cn(
                "button-sm focus-ring rounded-lg px-3 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98]",
                activeSector === "all"
                  ? "bg-white text-[#000000]"
                  : "text-zinc-400 hover:bg-[#272727] hover:text-white"
              )}
            >
              {dict.landing.filterAll} (10)
            </button>
            {SECTORS.map((sector) => {
              const selected = activeSector === sector.id;
              return (
                <button
                  key={sector.id}
                  type="button"
                  onClick={() => setActiveSector(sector.id)}
                  className={cn(
                    "button-sm focus-ring rounded-lg px-3 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98]",
                    selected
                      ? "bg-[#272727] text-white"
                      : "text-zinc-400 hover:bg-[#1f1f1f] hover:text-white"
                  )}
                >
                  {pickText(sector.shortName, locale)}
                </button>
              );
            })}
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePrinciples.map((principle) => {
              const sector = getSectorById(principle.sectorId);
              return (
                <Link
                  key={principle.slug}
                  href={`/${locale}/lab/${principle.slug}`}
                  className="surface-card focus-ring group flex flex-col justify-between rounded-2xl p-6 transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#1f1f1f] active:scale-[0.99]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="caption-4 font-mono text-zinc-400">
                        {String(principle.order).padStart(2, "0")} ·{" "}
                        {pickText(sector.shortName, locale)}
                      </span>
                      <span className="caption-5 rounded-lg border border-[#313131] bg-[#272727] px-2 py-1 font-mono text-zinc-300">
                        {dict.executionBadge[principle.executionMode]}
                      </span>
                    </div>

                    <h3 className="title-1 mt-4 text-white">
                      {pickText(principle.name, locale)}
                    </h3>
                    <p className="body-6 mt-2 text-zinc-400">
                      {pickText(principle.summary, locale)}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#313131] pt-4">
                    <span className="caption-4 text-zinc-300">
                      {pickText(principle.impactHeadline, locale)}
                    </span>
                    <span className="button-xsm inline-flex shrink-0 items-center gap-1 text-white transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1">
                      <span>{dict.landing.openLab}</span>
                      <ArrowRight size={14} weight="bold" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </ScrollReveal>
      </section>

      {/* Local setup and verification */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <ScrollReveal>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-[680px]">
              <h2 className="heading-3 text-white">{dict.landing.proofTitle}</h2>
              <p className="body-3 mt-4 text-zinc-400">
                {dict.landing.proofSubtitle}
              </p>
            </div>

            <a
              href={PROJECT_LINKS.githubRepo}
              target="_blank"
              rel="noopener noreferrer"
              className="button-sm focus-ring inline-flex w-fit shrink-0 items-center gap-2 rounded-lg border border-[#313131] bg-[#1f1f1f] px-3 py-2 text-white transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#272727] active:scale-[0.98]"
            >
              <GithubLogo size={18} weight="regular" />
              <span>{dict.landing.proofRepoCta}</span>
              <ArrowUpRight size={14} weight="bold" />
            </a>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            <article className="surface-card min-w-0 rounded-2xl p-4 sm:p-6">
              <div className="flex items-center gap-2 text-white">
                <Terminal size={20} weight="regular" className="shrink-0" />
                <h3 className="title-2">{dict.landing.zeroConfigTitle}</h3>
              </div>
              <p className="body-6 mt-2 text-zinc-400">
                {dict.landing.zeroConfigDesc}
              </p>
              <pre className="caption-4 mt-4 overflow-x-auto rounded-lg border border-[#313131] bg-[#131209] p-4 font-mono text-zinc-200">
{`git clone ${PROJECT_LINKS.githubClone}
cd software-engineer-principles
npm install && npm run test
npm run dev`}
              </pre>
            </article>

            <article className="surface-card min-w-0 rounded-2xl p-4 sm:p-6">
              <div className="flex items-center gap-2 text-white">
                <Database size={20} weight="regular" className="shrink-0" />
                <h3 className="title-2">{dict.landing.dockerTitle}</h3>
              </div>
              <p className="body-6 mt-2 text-zinc-400">
                {dict.landing.dockerDesc}
              </p>
              <pre className="caption-4 mt-4 overflow-x-auto rounded-lg border border-[#313131] bg-[#131209] p-4 font-mono text-zinc-200">
{`docker compose up -d
cp .env.example .env
npm run db:push && npm run db:seed`}
              </pre>
            </article>
          </div>

          <article className="surface-card mt-6 rounded-2xl p-4 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-white">
                <FolderOpen size={20} weight="regular" className="shrink-0" />
                <h3 className="title-2">{dict.landing.proofInspectTitle}</h3>
              </div>
              <a
                href={PROJECT_LINKS.githubRepo}
                target="_blank"
                rel="noopener noreferrer"
                className="caption-4 focus-ring inline-flex max-w-full items-center gap-1 rounded-lg font-mono text-zinc-300 transition-colors duration-300 hover:text-white"
              >
                <span className="break-all">Paulo-Augusto12/software-engineer-principles</span>
                <ArrowUpRight size={14} weight="bold" className="shrink-0" />
              </a>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {dict.landing.proofInspectItems.map((item) => (
                <div
                  key={item.path}
                  className="min-w-0 rounded-lg border border-[#313131] bg-[#131209] p-4"
                >
                  <div className="caption-3 break-words font-mono text-white">
                    {item.path}
                  </div>
                  <p className="body-6 mt-2 text-zinc-400">{item.detail}</p>
                </div>
              ))}
            </div>
          </article>
        </ScrollReveal>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <ScrollReveal>
          <h2 className="heading-3 max-w-[680px] text-white">
            {dict.landing.faqTitle}
          </h2>

          <div className="mt-8 space-y-3">
            {dict.landing.faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="surface-card overflow-hidden rounded-2xl"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="focus-ring flex w-full items-center justify-between gap-4 p-6 text-left transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#1f1f1f]"
                  >
                    <span className="title-3 text-white">{item.q}</span>
                    <CaretDown
                      size={18}
                      className={cn(
                        "shrink-0 text-zinc-400 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                        isOpen && "rotate-180 text-white"
                      )}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#313131] px-6 py-4">
                      <p className="body-6 text-zinc-400">{item.a}</p>
                      {item.repoLinkLabel && (
                        <a
                          href={PROJECT_LINKS.githubRepo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="button-sm focus-ring mt-4 inline-flex items-center gap-2 rounded-lg border border-[#313131] bg-[#1f1f1f] px-3 py-2 text-white transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#272727] active:scale-[0.98]"
                        >
                          <GithubLogo size={16} weight="regular" />
                          <span>{item.repoLinkLabel}</span>
                          <ArrowUpRight size={14} weight="bold" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollReveal>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6">
        <ScrollReveal>
          <div className="surface-card rounded-2xl p-6 sm:p-12">
            <h2 className="heading-3 max-w-[680px] text-white">
              {dict.landing.finalCtaTitle}
            </h2>
            <p className="body-3 mt-4 max-w-[680px] text-zinc-400">
              {dict.landing.finalCtaSubtitle}
            </p>
            <div className="mt-8 flex flex-col items-start gap-3">
              <Link
                href={`/${locale}/lab/indexing`}
                className="button-md focus-ring inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-[#000000] transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-zinc-200 active:scale-[0.98]"
              >
                <span>{dict.landing.primaryCta}</span>
                <ArrowRight size={18} weight="bold" />
              </Link>
              <p className="caption-4 text-zinc-500">
                {dict.landing.finalCtaNote}
              </p>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
