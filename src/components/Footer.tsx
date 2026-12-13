import Link from "next/link";
import {
  ArrowUpRight,
  GithubLogo,
  Globe,
  LinkedinLogo,
} from "@phosphor-icons/react/dist/ssr";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { PROJECT_LINKS } from "@/lib/links";

interface FooterProps {
  locale: Locale;
}

export function Footer({ locale }: FooterProps) {
  const dict = getDictionary(locale);

  return (
    <footer className="border-t border-[#313131] bg-[#000000]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          {/* Brand */}
          <div className="space-y-3">
            <Link
              href={`/${locale}`}
              className="focus-ring inline-flex items-center gap-2 rounded-lg text-white transition-opacity duration-300 hover:opacity-85"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-md border border-[#313131] bg-[#181818] font-mono text-xs font-semibold text-white">
                EV
              </span>
              <span className="title-4 text-white">{dict.brand}</span>
            </Link>
            <p className="caption-2 max-w-sm text-zinc-400">
              {dict.footer.tagline}
            </p>
          </div>

          {/* Site links + Author external links */}
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-4"
            >
              <Link
                href={`/${locale}/hub`}
                className="caption-1 focus-ring rounded-lg text-zinc-400 transition-colors duration-300 hover:text-white"
              >
                {dict.footer.hub}
              </Link>
              <Link
                href={`/${locale}/lab/indexing`}
                className="caption-1 focus-ring rounded-lg text-zinc-400 transition-colors duration-300 hover:text-white"
              >
                {dict.footer.labs}
              </Link>
            </nav>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={PROJECT_LINKS.portfolio}
                target="_blank"
                rel="noopener noreferrer"
                className="button-sm focus-ring inline-flex items-center gap-2 rounded-lg border border-[#313131] bg-[#181818] px-3 py-2 text-zinc-200 transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#272727] hover:text-white active:scale-[0.98]"
              >
                <Globe size={16} weight="regular" />
                <span>{dict.footer.portfolio}</span>
                <ArrowUpRight size={14} weight="bold" />
              </a>
              <a
                href={PROJECT_LINKS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="button-sm focus-ring inline-flex items-center gap-2 rounded-lg border border-[#313131] bg-[#181818] px-3 py-2 text-zinc-200 transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#272727] hover:text-white active:scale-[0.98]"
              >
                <LinkedinLogo size={16} weight="regular" />
                <span>{dict.footer.linkedin}</span>
                <ArrowUpRight size={14} weight="bold" />
              </a>
              <a
                href={PROJECT_LINKS.githubRepo}
                target="_blank"
                rel="noopener noreferrer"
                className="button-sm focus-ring inline-flex items-center gap-2 rounded-lg border border-[#313131] bg-[#181818] px-3 py-2 text-zinc-200 transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#272727] hover:text-white active:scale-[0.98]"
              >
                <GithubLogo size={16} weight="regular" />
                <span>{dict.footer.github}</span>
                <ArrowUpRight size={14} weight="bold" />
              </a>
            </div>
          </div>
        </div>

        {/* Attribution bar */}
        <div className="mt-8 flex flex-col gap-3 border-t border-[#313131] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="body-6 text-zinc-400">
            {dict.footer.developedByPrefix}{" "}
            <span
              role="img"
              aria-label={locale === "pt" ? "coração" : "heart"}
            >
              ❤️
            </span>{" "}
            {dict.footer.developedBySuffix}
          </p>
          <a
            href={PROJECT_LINKS.githubRepo}
            target="_blank"
            rel="noopener noreferrer"
            className="caption-4 focus-ring inline-flex max-w-full items-center gap-1 rounded-lg font-mono text-zinc-500 transition-colors duration-300 hover:text-zinc-300"
          >
            <span className="break-all">Paulo-Augusto12/software-engineer-principles</span>
            <ArrowUpRight size={12} weight="bold" className="shrink-0" />
          </a>
        </div>
      </div>
    </footer>
  );
}
