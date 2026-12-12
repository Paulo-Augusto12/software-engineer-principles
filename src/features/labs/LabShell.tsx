"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle,
  Code,
  Compass,
  Cube,
  Eye,
  Flask,
  Lightbulb,
  WarningCircle,
} from "@phosphor-icons/react";
import {
  PRINCIPLES,
  getSectorById,
  type PrincipleDefinition,
} from "@/core/principles/catalog";
import { LAB_GUIDES } from "@/core/principles/lab-guides";
import { pickText, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { PortfolioDrawer } from "@/components/PortfolioDrawer";
import { VisualFlowDiagram } from "@/components/VisualFlowDiagram";
import { cn } from "@/lib/cn";

interface LabShellProps {
  locale: Locale;
  principle: PrincipleDefinition;
  children: ReactNode;
}

export function LabShell({ locale, principle, children }: LabShellProps) {
  const dict = getDictionary(locale);
  const sector = getSectorById(principle.sectorId);
  const guide = LAB_GUIDES[principle.slug];
  const [activeTab, setActiveTab] = useState<"lab" | "code">("lab");
  const [portfolioOpen, setPortfolioOpen] = useState(false);

  const currentIndex = PRINCIPLES.findIndex((p) => p.slug === principle.slug);
  const prevPrinciple =
    PRINCIPLES[(currentIndex - 1 + PRINCIPLES.length) % PRINCIPLES.length];
  const nextPrinciple = PRINCIPLES[(currentIndex + 1) % PRINCIPLES.length];

  const isPt = locale === "pt";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Top Breadcrumb + Portfolio CTA */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#313131] pb-6">
        <div className="max-w-[680px] space-y-2">
          <div className="caption-4 flex flex-wrap items-center gap-2 font-mono text-zinc-400">
            <Link
              href={`/${locale}`}
              className="focus-ring transition-colors duration-300 hover:text-white"
            >
              {dict.lab.backToOverview}
            </Link>
            <span>/</span>
            <Link
              href={`/${locale}/hub`}
              className="focus-ring inline-flex items-center gap-1 transition-colors duration-300 hover:text-white"
            >
              <Cube size={14} />
              <span>{dict.lab.backToHub}</span>
            </Link>
            <span>/</span>
            <span className="rounded-lg border border-[#313131] bg-[#181818] px-2 py-0.5 text-zinc-300">
              {pickText(sector.shortName, locale)}
            </span>
            <span className="rounded-lg border border-[#313131] bg-[#1f1f1f] px-2 py-0.5 text-zinc-200">
              {dict.executionBadge[principle.executionMode]}
            </span>
          </div>

          <h1 className="heading-3 text-white">
            {String(principle.order).padStart(2, "0")}.{" "}
            {pickText(principle.name, locale)}
          </h1>
          <p className="body-6 text-zinc-400">
            {pickText(principle.whyItMatters, locale)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPortfolioOpen(true)}
          className="button-sm focus-ring inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-[#000000] transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-zinc-200 active:scale-[0.98]"
        >
          <Briefcase size={16} weight="bold" />
          <span>{dict.lab.portfolioBtn}</span>
        </button>
      </div>

      {/* Mode Tabs + Prev / Next Navigation */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-2xl border border-[#313131] bg-[#181818] p-2">
          <button
            type="button"
            onClick={() => setActiveTab("lab")}
            className={cn(
              "button-sm focus-ring inline-flex items-center gap-2 rounded-lg px-3 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
              activeTab === "lab"
                ? "bg-white text-[#000000]"
                : "text-zinc-400 hover:text-white"
            )}
          >
            <Flask size={16} />
            <span>{dict.lab.tabSimulator}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("code")}
            className={cn(
              "button-sm focus-ring inline-flex items-center gap-2 rounded-lg px-3 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
              activeTab === "code"
                ? "bg-white text-[#000000]"
                : "text-zinc-400 hover:text-white"
            )}
          >
            <Code size={16} />
            <span>{dict.lab.tabCode}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/${locale}/lab/${prevPrinciple.slug}`}
            className="button-sm focus-ring inline-flex items-center gap-2 rounded-lg border border-[#313131] bg-[#181818] px-3 py-2 text-zinc-300 transition-colors duration-300 hover:bg-[#272727] hover:text-white"
          >
            <ArrowLeft size={14} weight="bold" />
            <span className="hidden sm:inline">
              {pickText(prevPrinciple.name, locale)}
            </span>
            <span className="sm:hidden">{dict.lab.prevLab}</span>
          </Link>
          <Link
            href={`/${locale}/lab/${nextPrinciple.slug}`}
            className="button-sm focus-ring inline-flex items-center gap-2 rounded-lg border border-[#313131] bg-[#181818] px-3 py-2 text-zinc-300 transition-colors duration-300 hover:bg-[#272727] hover:text-white"
          >
            <span className="hidden sm:inline">
              {pickText(nextPrinciple.name, locale)}
            </span>
            <span className="sm:hidden">{dict.lab.nextLab}</span>
            <ArrowRight size={14} weight="bold" />
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="mt-6">
        {activeTab === "lab" ? (
          <div className="space-y-8">
            {/* Guided Experiment Hint right above the 3D Stage */}
            <div className="flex items-start gap-3 rounded-2xl border border-[#313131] bg-[#131209] p-4">
              <Lightbulb
                size={18}
                weight="regular"
                className="mt-0.5 shrink-0 text-amber-400"
              />
              <div className="body-6 text-zinc-200">
                <span className="body-4 text-white">
                  {isPt ? "Experimente agora: " : "Try this: "}
                </span>
                {pickText(guide.tryThis, locale)}
              </div>
            </div>

            {/* Interactive 3D Simulator */}
            {children}

            {/* Animated Sem vs. Com Conveyor Infographic (easy visual reading) */}
            <VisualFlowDiagram slug={principle.slug} locale={locale} />

            {/* 1. How to read the 3D animation */}
            <section className="surface-card rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-white">
                  <Eye size={20} weight="regular" />
                  <h2 className="title-1">
                    {isPt
                      ? "O que a animação 3D está mostrando"
                      : "How to read the 3D animation"}
                  </h2>
                </div>
                <p className="caption-2 text-zinc-400">
                  {pickText(guide.animationSummary, locale)}
                </p>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {guide.animationCues.map((cue, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-[#313131] bg-[#1f1f1f] p-4"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: cue.dotHex }}
                      />
                      <span className="title-4 text-white">
                        {pickText(cue.label, locale)}
                      </span>
                    </div>
                    <p className="body-6 mt-2 text-zinc-400">
                      {pickText(cue.meaning, locale)}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 2. What this principle does under the hood */}
            <section className="surface-card rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-white">
                  <BookOpen size={20} weight="regular" />
                  <h2 className="title-1">
                    {isPt
                      ? "O que este princípio faz nos bastidores"
                      : "What this principle does under the hood"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("code")}
                  className="button-sm focus-ring inline-flex items-center gap-2 rounded-lg border border-[#313131] bg-[#1f1f1f] px-3 py-2 text-zinc-200 transition-colors duration-300 hover:bg-[#272727] hover:text-white"
                >
                  <Code size={16} />
                  <span>
                    {isPt ? "Ver código e trade offs" : "Inspect code and trade offs"}
                  </span>
                </button>
              </div>

              <p className="body-3 mt-4 max-w-4xl text-zinc-300">
                {pickText(guide.whatItDoes, locale)}
              </p>
            </section>

            {/* 3. When this matters in real production systems */}
            <section className="surface-card rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-white">
                  <Compass size={20} weight="regular" />
                  <h2 className="title-1">
                    {isPt
                      ? "Quando isso faz diferença em casos reais"
                      : "Where this matters in real production systems"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setPortfolioOpen(true)}
                  className="button-sm focus-ring inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-[#000000] transition-colors duration-300 hover:bg-zinc-200 active:scale-[0.98]"
                >
                  <Briefcase size={16} weight="bold" />
                  <span>{dict.lab.portfolioBtn}</span>
                </button>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {guide.realWorldScenarios.map((scenario, idx) => (
                  <article
                    key={idx}
                    className="rounded-lg border border-[#313131] bg-[#131209] p-4"
                  >
                    <div className="caption-4 font-mono text-zinc-500">
                      0{idx + 1}
                    </div>
                    <h3 className="title-3 mt-2 text-white">
                      {pickText(scenario.title, locale)}
                    </h3>
                    <p className="body-6 mt-2 text-zinc-400">
                      {pickText(scenario.detail, locale)}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="surface-card rounded-2xl p-6 lg:col-span-7">
              <div className="border-b border-[#313131] pb-4">
                <div className="caption-4 font-mono text-zinc-400">
                  {dict.lab.codeLocation}
                </div>
                <div className="title-4 mt-1 font-mono text-white">
                  {principle.codeReference.filePath} ·{" "}
                  <span className="text-zinc-400">
                    {principle.codeReference.symbol}
                  </span>
                </div>
              </div>
              <pre className="caption-4 mt-4 overflow-x-auto rounded-lg border border-[#313131] bg-[#131209] p-4 font-mono text-zinc-200">
                {principle.codeReference.snippet}
              </pre>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div className="surface-card rounded-2xl p-6">
                <div className="title-3 flex items-center gap-2 text-white">
                  <CheckCircle size={18} className="text-emerald-400" />
                  <span>{dict.lab.whenToUse}</span>
                </div>
                <ul className="mt-4 space-y-3">
                  {principle.whenToUse.map((item, idx) => (
                    <li key={idx} className="body-6 text-zinc-300">
                      {pickText(item, locale)}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="surface-card rounded-2xl p-6">
                <div className="title-3 flex items-center gap-2 text-white">
                  <WarningCircle size={18} className="text-amber-400" />
                  <span>{dict.lab.tradeOffs}</span>
                </div>
                <ul className="mt-4 space-y-3">
                  {principle.tradeOffs.map((item, idx) => (
                    <li key={idx} className="body-6 text-zinc-300">
                      {pickText(item, locale)}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      <PortfolioDrawer
        locale={locale}
        principleSlug={principle.slug}
        principleName={pickText(principle.name, locale)}
        accentHex={principle.accentHex}
        open={portfolioOpen}
        onClose={() => setPortfolioOpen(false)}
      />
    </div>
  );
}
