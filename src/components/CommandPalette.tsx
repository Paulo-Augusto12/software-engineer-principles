"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Cube, MagnifyingGlass, X } from "@phosphor-icons/react";
import { PRINCIPLES, getSectorById } from "@/core/principles/catalog";
import { pickText, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

interface CommandPaletteProps {
  locale: Locale;
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ locale, open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const dict = getDictionary(locale);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRINCIPLES;
    return PRINCIPLES.filter((p) => {
      const name = pickText(p.name, locale).toLowerCase();
      const tagline = pickText(p.tagline, locale).toLowerCase();
      const sector = pickText(getSectorById(p.sectorId).name, locale).toLowerCase();
      return (
        name.includes(q) ||
        tagline.includes(q) ||
        sector.includes(q) ||
        p.slug.includes(q)
      );
    });
  }, [query, locale]);

  if (!open) return null;

  const navigate = (href: string) => {
    onClose();
    setQuery("");
    router.push(href);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#000000]/80 px-4 pt-16 backdrop-blur-sm sm:pt-24"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#313131] bg-[#181818]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#313131] px-4 py-3">
          <MagnifyingGlass size={18} className="shrink-0 text-zinc-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.nav.searchShortcut}
            className="body-6 w-full min-w-0 bg-transparent text-white placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="focus-ring shrink-0 rounded-lg p-1 text-zinc-400 transition-colors duration-300 hover:bg-[#272727] hover:text-white"
          >
            <X size={16} />
          </button>
        </div>

        <div className="max-h-[70vh] space-y-1 overflow-y-auto p-2 sm:max-h-96">
          <button
            type="button"
            onClick={() => navigate(`/${locale}/hub`)}
            className="focus-ring flex w-full items-center justify-between gap-2 rounded-lg px-3 py-3 text-left transition-colors duration-300 hover:bg-[#272727]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#313131] bg-[#1f1f1f] text-white">
                <Cube size={16} />
              </div>
              <div className="min-w-0">
                <div className="title-4 truncate text-white">{dict.hub.title}</div>
                <div className="caption-5 truncate text-zinc-400">{dict.hub.dragHint}</div>
              </div>
            </div>
            <ArrowRight size={16} className="shrink-0 text-zinc-500" />
          </button>

          <div className="my-2 h-px bg-[#313131]" />

          {filtered.length === 0 ? (
            <div className="body-6 px-3 py-8 text-center text-zinc-400">
              {locale === "pt"
                ? "Nenhum princípio encontrado para esta busca."
                : "No matching principles found."}
            </div>
          ) : (
            filtered.map((p) => {
              const sector = getSectorById(p.sectorId);
              return (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => navigate(`/${locale}/lab/${p.slug}`)}
                  className="focus-ring flex w-full items-center justify-between rounded-lg px-3 py-3 text-left transition-colors duration-300 hover:bg-[#272727]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="title-4 truncate text-white">
                        {pickText(p.name, locale)}
                      </span>
                      <span className="caption-5 rounded border border-[#313131] bg-[#1f1f1f] px-2 py-0.5 font-mono text-zinc-400">
                        {pickText(sector.shortName, locale)}
                      </span>
                    </div>
                    <div className="caption-5 mt-0.5 truncate text-zinc-400">
                      {pickText(p.tagline, locale)}
                    </div>
                  </div>
                  <ArrowRight size={16} className="shrink-0 text-zinc-500" />
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
