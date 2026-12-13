"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowCounterClockwise,
  ArrowRight,
  Cube,
  Stack,
} from "@phosphor-icons/react";
import {
  PRINCIPLES,
  SECTORS,
  getSectorById,
  type SectorId,
} from "@/core/principles/catalog";
import { pickText, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { cn } from "@/lib/cn";

const LivingArchitectureCanvas = dynamic(
  () =>
    import("./LivingArchitectureCanvas").then((m) => m.LivingArchitectureCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[360px] w-full flex-col justify-between rounded-2xl border border-[#313131] bg-[#131209] p-4 sm:h-[460px] sm:p-6 lg:h-[520px]">
        <div className="h-6 w-32 animate-pulse rounded-lg bg-[#1f1f1f]" />
        <div className="mx-auto h-32 w-64 max-w-full animate-pulse rounded-xl bg-[#181818]" />
        <div className="h-6 w-48 max-w-full animate-pulse rounded-lg bg-[#1f1f1f]" />
      </div>
    ),
  }
);

export function HubExperience({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const [selectedSector, setSelectedSector] = useState<SectorId | null>("data");
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");

  const activeSectorObj = selectedSector ? getSectorById(selectedSector) : null;
  const activePrinciples = activeSectorObj
    ? PRINCIPLES.filter((p) => p.sectorId === activeSectorObj.id)
    : PRINCIPLES.slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="max-w-[680px]">
          <p className="caption-4 font-mono text-zinc-400">
            5 {locale === "pt" ? "setores" : "sectors"} · 10{" "}
            {locale === "pt" ? "laboratórios" : "labs"}
          </p>
          <h1 className="heading-3 mt-2 text-white">{dict.hub.title}</h1>
          <p className="body-6 mt-2 text-zinc-400">{dict.hub.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-2xl border border-[#313131] bg-[#181818] p-2">
            <button
              type="button"
              onClick={() => setViewMode("3d")}
              className={cn(
                "button-sm focus-ring flex items-center gap-2 rounded-lg px-3 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                viewMode === "3d"
                  ? "bg-white text-[#000000]"
                  : "text-zinc-400 hover:text-white"
              )}
            >
              <Cube size={16} />
              <span>{dict.hub.mode3d}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("2d")}
              className={cn(
                "button-sm focus-ring flex items-center gap-2 rounded-lg px-3 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                viewMode === "2d"
                  ? "bg-white text-[#000000]"
                  : "text-zinc-400 hover:text-white"
              )}
            >
              <Stack size={16} />
              <span>{dict.hub.mode2d}</span>
            </button>
          </div>

          {selectedSector && viewMode === "3d" && (
            <button
              type="button"
              onClick={() => setSelectedSector(null)}
              className="button-sm focus-ring flex items-center gap-2 rounded-lg border border-[#313131] bg-[#181818] px-3 py-2 text-zinc-300 transition-colors duration-300 hover:bg-[#272727] hover:text-white active:scale-[0.98]"
            >
              <ArrowCounterClockwise size={16} />
              <span>{dict.hub.resetCamera}</span>
            </button>
          )}
        </div>
      </div>

      {/* Sector quick-jump bar */}
      <div className="mb-6 inline-flex max-w-full flex-wrap gap-2 rounded-2xl border border-[#313131] bg-[#181818] p-2">
        {SECTORS.map((sector) => {
          const isSelected = selectedSector === sector.id;
          return (
            <button
              key={sector.id}
              type="button"
              onClick={() => setSelectedSector(sector.id)}
              className={cn(
                "button-sm focus-ring rounded-lg px-3 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98]",
                isSelected
                  ? "bg-white text-[#000000]"
                  : "text-zinc-400 hover:bg-[#272727] hover:text-white"
              )}
            >
              {pickText(sector.name, locale)}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          {viewMode === "3d" ? (
            <div className="relative">
              <LivingArchitectureCanvas
                locale={locale}
                selectedSector={selectedSector}
                onSelectSector={(id) => setSelectedSector(id)}
                className="h-[360px] sm:h-[460px] lg:h-[520px]"
              />
              <div className="caption-4 pointer-events-none absolute inset-x-4 bottom-4 rounded-lg border border-[#313131] bg-[#181818]/90 px-3 py-2 font-mono text-zinc-300 backdrop-blur-md sm:right-auto">
                {dict.hub.dragHint}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 content-start gap-4 rounded-2xl border border-[#313131] bg-[#131209] p-4 sm:min-h-[520px] sm:grid-cols-2 sm:content-center sm:p-6">
              {SECTORS.map((sector) => {
                const isSelected = selectedSector === sector.id;
                return (
                  <button
                    key={sector.id}
                    type="button"
                    onClick={() => setSelectedSector(sector.id)}
                    className={cn(
                      "focus-ring min-w-0 rounded-lg border p-4 text-left transition-colors duration-300",
                      isSelected
                        ? "border-white bg-[#272727]"
                        : "border-[#313131] bg-[#181818] hover:bg-[#1f1f1f]"
                    )}
                  >
                    <div className="caption-4 font-mono text-zinc-400">
                      0{sector.order} · {pickText(sector.shortName, locale)}
                    </div>
                    <div className="title-3 mt-1 text-white">
                      {pickText(sector.name, locale)}
                    </div>
                    <p className="caption-2 mt-1 text-zinc-400">
                      {pickText(sector.description, locale)}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <aside className="surface-card flex min-w-0 flex-col justify-between rounded-2xl p-4 sm:p-6 lg:col-span-4">
          <div>
            <div className="caption-4 font-mono text-zinc-400">
              {dict.hub.selectedSector}
            </div>
            {activeSectorObj ? (
              <>
                <h2 className="heading-5 mt-2 text-white">
                  {pickText(activeSectorObj.name, locale)}
                </h2>
                <p className="body-6 mt-2 text-zinc-400">
                  {pickText(activeSectorObj.description, locale)}
                </p>
              </>
            ) : (
              <h2 className="heading-5 mt-2 text-white">
                {dict.landing.filterAll}
              </h2>
            )}

            <div className="mt-6 space-y-3">
              {activePrinciples.map((principle) => (
                <Link
                  key={principle.slug}
                  href={`/${locale}/lab/${principle.slug}`}
                  className="focus-ring group block rounded-lg border border-[#313131] bg-[#1f1f1f] p-4 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#272727]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="title-4 text-white">
                      {pickText(principle.name, locale)}
                    </span>
                    <span className="caption-5 shrink-0 rounded border border-[#313131] bg-[#181818] px-2 py-0.5 font-mono text-zinc-300">
                      {dict.executionBadge[principle.executionMode]}
                    </span>
                  </div>
                  <p className="caption-2 mt-2 text-zinc-400">
                    {pickText(principle.summary, locale)}
                  </p>
                  <div className="button-xsm mt-3 flex items-center justify-between gap-2 text-white">
                    <span className="text-zinc-300">
                      {pickText(principle.impactHeadline, locale)}
                    </span>
                    <ArrowRight
                      size={14}
                      weight="bold"
                      className="shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <Link
            href={`/${locale}`}
            className="button-sm focus-ring mt-6 flex items-center justify-center gap-2 rounded-lg border border-[#313131] bg-[#1f1f1f] px-3 py-2 text-zinc-300 transition-colors duration-300 hover:bg-[#272727] hover:text-white"
          >
            <span>{dict.lab.backToOverview}</span>
            <ArrowRight size={14} weight="bold" />
          </Link>
        </aside>
      </div>
    </div>
  );
}
