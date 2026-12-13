"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CaretDown,
  CheckCircle,
  Code,
  Compass,
  Cube,
  Eye,
  Flask,
  Lightbulb,
  SquaresFour,
  WarningCircle,
} from "@phosphor-icons/react";
import {
  PRINCIPLES,
  SECTORS,
  getSectorById,
  type PrincipleDefinition,
} from "@/core/principles/catalog";
import { LAB_GUIDES } from "@/core/principles/lab-guides";
import { pickText, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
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
  const [directoryOpen, setDirectoryOpen] = useState(false);

  const currentIndex = PRINCIPLES.findIndex((p) => p.slug === principle.slug);
  const prevPrinciple =
    PRINCIPLES[(currentIndex - 1 + PRINCIPLES.length) % PRINCIPLES.length];
  const nextPrinciple = PRINCIPLES[(currentIndex + 1) % PRINCIPLES.length];

  const isPt = locale === "pt";

  const renderSectorDirectory = (onSelect?: () => void) => (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {SECTORS.map((sec) => {
        const sectorLabs = PRINCIPLES.filter((p) => p.sectorId === sec.id);
        return (
          <div
            key={sec.id}
            className="min-w-0 rounded-xl border border-[#313131] bg-[#131209] p-3"
          >
            <div className="flex items-center gap-2 border-b border-[#313131] pb-2">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: sec.accentHex }}
              />
              <span className="caption-3 truncate font-mono text-zinc-300">
                {pickText(sec.shortName, locale)}
              </span>
            </div>
            <div className="mt-2 space-y-2">
              {sectorLabs.map((item) => {
                const isCurrent = item.slug === principle.slug;
                return (
                  <Link
                    key={item.slug}
                    href={`/${locale}/lab/${item.slug}`}
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={onSelect}
                    className={cn(
                      "focus-ring block rounded-lg border px-3 py-2 transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98]",
                      isCurrent
                        ? "border-white bg-white text-[#000000]"
                        : "border-[#313131] bg-[#1f1f1f] text-zinc-200 hover:bg-[#272727] hover:text-white"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "caption-5 shrink-0 font-mono",
                          isCurrent ? "text-[#000000]/70" : "text-zinc-400"
                        )}
                      >
                        {String(item.order).padStart(2, "0")}
                      </span>
                      <span className="title-5 truncate">
                        {pickText(item.name, locale)}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Top Breadcrumb and Lab Header */}
      <div className="border-b border-[#313131] pb-6">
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
      </div>

      {/* Mode Tabs + Prev / Next Navigation */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
        <div className="grid w-full grid-cols-2 gap-1 rounded-2xl border border-[#313131] bg-[#181818] p-2 sm:inline-flex sm:w-auto">
          <button
            type="button"
            onClick={() => setActiveTab("lab")}
            className={cn(
              "button-sm focus-ring inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-center transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
              activeTab === "lab"
                ? "bg-white text-[#000000]"
                : "text-zinc-400 hover:text-white"
            )}
          >
            <Flask size={16} className="shrink-0" />
            <span>{dict.lab.tabSimulator}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("code")}
            className={cn(
              "button-sm focus-ring inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-center transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
              activeTab === "code"
                ? "bg-white text-[#000000]"
                : "text-zinc-400 hover:text-white"
            )}
          >
            <Code size={16} className="shrink-0" />
            <span>{dict.lab.tabCode}</span>
          </button>
        </div>

        <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-start">
          <Link
            href={`/${locale}/lab/${prevPrinciple.slug}`}
            className="button-sm focus-ring inline-flex items-center gap-1 rounded-lg border border-[#313131] bg-[#181818] px-2 py-2 text-zinc-300 transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#272727] hover:text-white active:scale-[0.98] sm:gap-2 sm:px-3"
          >
            <ArrowLeft size={14} weight="bold" />
            <span className="hidden lg:inline">
              {pickText(prevPrinciple.name, locale)}
            </span>
            <span className="lg:hidden">{dict.lab.prevLab}</span>
          </Link>

          <button
            type="button"
            aria-expanded={directoryOpen}
            onClick={() => setDirectoryOpen((open) => !open)}
            className={cn(
              "button-sm focus-ring inline-flex items-center gap-1 rounded-lg border px-2 py-2 transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] sm:gap-2 sm:px-3",
              directoryOpen
                ? "border-white bg-white text-[#000000]"
                : "border-[#313131] bg-[#1f1f1f] text-white hover:bg-[#272727]"
            )}
          >
            <SquaresFour size={16} weight="regular" className="shrink-0" />
            <span className="hidden sm:inline">
              {directoryOpen ? dict.lab.hideAllLabs : dict.lab.allLabs}
            </span>
            <span className="sm:hidden">Labs</span>
            <span
              className={cn(
                "caption-5 font-mono",
                directoryOpen ? "text-[#000000]/75" : "text-zinc-400"
              )}
            >
              {String(principle.order).padStart(2, "0")}/{PRINCIPLES.length}
            </span>
            <CaretDown
              size={14}
              weight="bold"
              className={cn(
                "shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                directoryOpen && "rotate-180"
              )}
            />
          </button>

          <Link
            href={`/${locale}/lab/${nextPrinciple.slug}`}
            className="button-sm focus-ring inline-flex items-center gap-1 rounded-lg border border-[#313131] bg-[#181818] px-2 py-2 text-zinc-300 transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#272727] hover:text-white active:scale-[0.98] sm:gap-2 sm:px-3"
          >
            <span className="hidden lg:inline">
              {pickText(nextPrinciple.name, locale)}
            </span>
            <span className="lg:hidden">{dict.lab.nextLab}</span>
            <ArrowRight size={14} weight="bold" />
          </Link>
        </div>
      </div>

      {/* Expandable 5-Sector Lab Directory */}
      {directoryOpen && (
        <nav
          aria-label={dict.lab.allLabs}
          className="surface-card mt-4 rounded-2xl p-4"
        >
          {renderSectorDirectory(() => setDirectoryOpen(false))}
        </nav>
      )}

      {/* Always-visible Compact Quick Jump Strip (All 10 Principles) */}
      <nav
        aria-label={dict.lab.jumpToLab}
        className="mt-4 rounded-2xl border border-[#313131] bg-[#181818] p-2"
      >
        <div className="flex gap-2 overflow-x-auto pb-1 md:grid md:grid-cols-5 md:overflow-visible md:pb-0">
          {PRINCIPLES.map((item) => {
            const isCurrent = item.slug === principle.slug;
            const itemSector = getSectorById(item.sectorId);
            return (
              <Link
                key={item.slug}
                href={`/${locale}/lab/${item.slug}`}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "focus-ring flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] md:min-w-0",
                  isCurrent
                    ? "bg-white text-[#000000]"
                    : "bg-[#1f1f1f] text-zinc-300 hover:bg-[#272727] hover:text-white"
                )}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor: isCurrent
                      ? "#000000"
                      : itemSector.accentHex,
                  }}
                />
                <span
                  className={cn(
                    "caption-5 shrink-0 font-mono",
                    isCurrent ? "text-[#000000]/70" : "text-zinc-500"
                  )}
                >
                  {String(item.order).padStart(2, "0")}
                </span>
                <span className="caption-4 truncate">
                  {pickText(item.name, locale)}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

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
            <section className="surface-card rounded-2xl p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-white">
                  <Eye size={20} weight="regular" className="shrink-0" />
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

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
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
            <section className="surface-card rounded-2xl p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-white">
                  <BookOpen size={20} weight="regular" className="shrink-0" />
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
            <section className="surface-card rounded-2xl p-4 sm:p-6">
              <div className="flex items-center gap-2 text-white">
                <Compass size={20} weight="regular" className="shrink-0" />
                <h2 className="title-1">
                  {isPt
                    ? "Quando isso faz diferença em casos reais"
                    : "Where this matters in real production systems"}
                </h2>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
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
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="surface-card min-w-0 rounded-2xl p-4 sm:p-6 lg:col-span-7">
              <div className="border-b border-[#313131] pb-4">
                <div className="caption-4 font-mono text-zinc-400">
                  {dict.lab.codeLocation}
                </div>
                <div className="title-4 mt-1 break-words font-mono text-white">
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

            <div className="min-w-0 space-y-4 lg:col-span-5">
              <div className="surface-card rounded-2xl p-4 sm:p-6">
                <div className="title-3 flex items-center gap-2 text-white">
                  <CheckCircle size={18} className="shrink-0 text-emerald-400" />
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

              <div className="surface-card rounded-2xl p-4 sm:p-6">
                <div className="title-3 flex items-center gap-2 text-white">
                  <WarningCircle size={18} className="shrink-0 text-amber-400" />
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
      {/* Bottom Lab Explorer (All 5 Sectors & 10 Principles) */}
      <nav
        aria-label={dict.lab.exploreMoreLabs}
        className="surface-card mt-10 rounded-2xl p-4 sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="title-1 text-white">{dict.lab.exploreMoreLabs}</h2>
            <p className="body-6 mt-1 text-zinc-400">
              {dict.lab.exploreMoreSubtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/${locale}/lab/${prevPrinciple.slug}`}
              className="button-sm focus-ring inline-flex items-center gap-2 rounded-lg border border-[#313131] bg-[#1f1f1f] px-3 py-2 text-zinc-200 transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#272727] hover:text-white active:scale-[0.98]"
            >
              <ArrowLeft size={14} weight="bold" />
              <span>{pickText(prevPrinciple.name, locale)}</span>
            </Link>
            <Link
              href={`/${locale}/lab/${nextPrinciple.slug}`}
              className="button-sm focus-ring inline-flex items-center gap-2 rounded-lg border border-[#313131] bg-[#1f1f1f] px-3 py-2 text-zinc-200 transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#272727] hover:text-white active:scale-[0.98]"
            >
              <span>{pickText(nextPrinciple.name, locale)}</span>
              <ArrowRight size={14} weight="bold" />
            </Link>
          </div>
        </div>

        <div className="mt-6">{renderSectorDirectory()}</div>
      </nav>
    </div>
  );
}
