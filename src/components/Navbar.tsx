"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Command,
  Cube,
  Database,
  Globe,
  Stack,
} from "@phosphor-icons/react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import type { DbMode } from "@/infra/db/client";
import { cn } from "@/lib/cn";
import { CommandPalette } from "./CommandPalette";

interface NavbarProps {
  locale: Locale;
  dbMode: DbMode;
}

export function Navbar({ locale, dbMode }: NavbarProps) {
  const pathname = usePathname();
  const dict = getDictionary(locale);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const otherLocale: Locale = locale === "pt" ? "en" : "pt";
  const switchedPath = pathname.replace(
    new RegExp(`^/${locale}(?=/|$)`),
    `/${otherLocale}`
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const isOverview = pathname === `/${locale}`;
  const isHub = pathname === `/${locale}/hub`;
  const isLab = pathname.startsWith(`/${locale}/lab/`);

  const navLinks = [
    { href: `/${locale}`, label: dict.nav.overview, active: isOverview },
    { href: `/${locale}/hub`, label: dict.nav.hub3d, active: isHub },
    { href: `/${locale}/lab/indexing`, label: dict.nav.labs, active: isLab },
  ];

  return (
    <>
      {/* Floating centered navigation bar */}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-40 flex justify-center px-4">
        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto flex items-center gap-2 rounded-2xl border border-[#313131] bg-[#181818]/85 p-2 backdrop-blur-md"
        >
          <Link
            href={`/${locale}`}
            className="focus-ring flex items-center gap-2 rounded-lg px-2 py-2 text-white transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#272727]"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-md border border-[#313131] bg-[#000000] font-mono text-xs font-semibold text-white">
              EV
            </span>
            <span className="title-4 hidden text-white sm:inline">
              {dict.brand}
            </span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden items-center gap-1 md:flex">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={cn(
                  "title-4 focus-ring rounded-lg px-3 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  item.active
                    ? "bg-[#272727] text-white"
                    : "text-zinc-400 hover:bg-[#1f1f1f] hover:text-white"
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="hidden h-4 w-px bg-[#313131] md:block" />

          {/* Utility Actions */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="button-sm focus-ring flex items-center gap-2 rounded-lg border border-[#313131] bg-[#1f1f1f] px-3 py-2 text-zinc-300 transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#272727] hover:text-white active:scale-[0.98]"
              aria-label={dict.nav.searchShortcut}
            >
              <Command size={16} weight="regular" />
              <span className="hidden sm:inline">{dict.nav.searchShortcut}</span>
              <kbd className="caption-4 hidden rounded bg-[#000000] px-1 py-0.5 font-mono text-zinc-400 lg:inline">
                ⌘K
              </kbd>
            </button>

            <div
              className="caption-4 hidden items-center gap-1 rounded-lg border border-[#313131] bg-[#131209] px-2 py-2 font-mono text-zinc-300 xl:flex"
              title={dict.dbStatus[dbMode]}
            >
              <Database size={14} weight="regular" className="text-zinc-400" />
              <span>{dict.dbStatus[dbMode]}</span>
            </div>

            <Link
              href={switchedPath}
              onClick={() => {
                document.cookie = `sep_locale=${otherLocale}; path=/; max-age=31536000`;
              }}
              className="button-sm focus-ring flex items-center gap-1 rounded-lg border border-[#313131] bg-[#1f1f1f] px-3 py-2 font-mono uppercase text-zinc-300 transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#272727] hover:text-white active:scale-[0.98]"
              aria-label="Switch language"
            >
              <Globe size={16} weight="regular" />
              <span>{otherLocale}</span>
            </Link>

            {/* Animated mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? dict.nav.menuClose : dict.nav.menuOpen}
              className="focus-ring relative flex h-10 w-10 items-center justify-center rounded-lg border border-[#313131] bg-[#1f1f1f] text-white transition-colors duration-300 hover:bg-[#272727] md:hidden"
            >
              <span
                className={cn(
                  "absolute h-0.5 w-4 rounded-full bg-white transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  mobileOpen ? "translate-y-0 rotate-45" : "-translate-y-1 rotate-0"
                )}
              />
              <span
                className={cn(
                  "absolute h-0.5 w-4 rounded-full bg-white transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  mobileOpen ? "translate-y-0 -rotate-45" : "translate-y-1 rotate-0"
                )}
              />
            </button>
          </div>
        </nav>
      </div>

      {/* Full-height mobile menu panel */}
      <div
        aria-hidden={!mobileOpen}
        className={cn(
          "fixed inset-0 z-30 flex flex-col justify-between overflow-y-auto bg-[#000000]/95 px-6 pb-12 pt-24 backdrop-blur-xl transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden",
          mobileOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        )}
      >
        <div className="flex flex-col gap-4">
          {navLinks.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              style={{
                transitionDelay: mobileOpen ? `${Math.min(index * 60, 360)}ms` : "0ms",
              }}
              className={cn(
                "heading-4 focus-ring flex items-center justify-between rounded-2xl border border-[#313131] px-6 py-4 transition-[transform,opacity,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                item.active ? "bg-[#272727] text-white" : "bg-[#181818] text-zinc-300",
                mobileOpen ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
              )}
            >
              <span>{item.label}</span>
              {index === 1 ? <Cube size={20} /> : <Stack size={20} />}
            </Link>
          ))}
        </div>

        <div className="caption-4 flex items-center justify-between rounded-2xl border border-[#313131] bg-[#181818] p-4 font-mono text-zinc-400">
          <span>{dict.dbStatus[dbMode]}</span>
          <span>{dict.brand}</span>
        </div>
      </div>

      <CommandPalette
        locale={locale}
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
      />
    </>
  );
}
