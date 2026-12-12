"use client";

import {
  ArrowUpRight,
  Briefcase,
  CheckCircle,
  Code,
  Info,
  X,
} from "@phosphor-icons/react";
import type { PrincipleSlug } from "@/core/principles/catalog";
import { getCasesForPrinciple } from "@/content/portfolio-cases";
import { pickText, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

interface PortfolioDrawerProps {
  locale: Locale;
  principleSlug: PrincipleSlug;
  principleName: string;
  accentHex: string;
  open: boolean;
  onClose: () => void;
}

export function PortfolioDrawer({
  locale,
  principleSlug,
  principleName,
  open,
  onClose,
}: PortfolioDrawerProps) {
  const dict = getDictionary(locale);
  const cases = getCasesForPrinciple(principleSlug);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#000000]/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <aside
        aria-label={dict.lab.portfolioDrawerTitle}
        className="flex h-full w-full max-w-lg flex-col border-l border-[#313131] bg-[#181818]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-[#313131] p-6">
          <div>
            <div className="caption-4 flex items-center gap-2 font-mono text-zinc-400">
              <Briefcase size={14} />
              <span>{principleName}</span>
            </div>
            <h2 className="heading-6 mt-2 text-white">
              {dict.lab.portfolioDrawerTitle}
            </h2>
            <p className="caption-2 mt-1 text-zinc-400">
              {dict.lab.portfolioDrawerSub}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="focus-ring rounded-lg border border-[#313131] bg-[#1f1f1f] p-2 text-zinc-400 transition-colors duration-300 hover:bg-[#272727] hover:text-white"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {cases.map((item) => (
            <article
              key={item.id}
              className="space-y-4 rounded-2xl border border-[#313131] bg-[#1f1f1f] p-6"
            >
              <div>
                <h3 className="title-2 text-white">{item.projectName}</h3>
                <p className="caption-4 mt-1 font-mono text-zinc-400">
                  {pickText(item.role, locale)}
                </p>
              </div>

              {item.isTemplatePlaceholder && (
                <div className="caption-5 flex items-start gap-2 rounded-lg border border-[#313131] bg-[#131209] p-3 text-zinc-300">
                  <Info size={16} className="mt-0.5 shrink-0 text-zinc-400" />
                  <span>{dict.lab.placeholderNote}</span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <div className="caption-3 text-zinc-400">{dict.lab.context}</div>
                  <p className="body-6 mt-1 text-zinc-200">
                    {pickText(item.context, locale)}
                  </p>
                </div>

                <div>
                  <div className="caption-3 text-zinc-400">{dict.lab.problem}</div>
                  <p className="body-6 mt-1 text-zinc-200">
                    {pickText(item.problem, locale)}
                  </p>
                </div>

                <div>
                  <div className="caption-3 text-zinc-400">{dict.lab.solution}</div>
                  <p className="body-6 mt-1 text-zinc-200">
                    {pickText(item.solution, locale)}
                  </p>
                </div>

                <div>
                  <div className="caption-3 text-zinc-400">{dict.lab.impact}</div>
                  <ul className="mt-2 space-y-2">
                    {item.impactMetrics.map((metric, idx) => (
                      <li
                        key={idx}
                        className="body-5 flex items-center gap-2 text-white"
                      >
                        <CheckCircle size={16} className="shrink-0 text-emerald-400" />
                        <span>{pickText(metric, locale)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {item.stack.map((tech) => (
                  <span
                    key={tech}
                    className="caption-4 rounded-lg border border-[#313131] bg-[#272727] px-2 py-1 font-mono text-zinc-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {(item.repoUrl || item.liveUrl) && (
                <div className="flex items-center gap-4 border-t border-[#313131] pt-4">
                  {item.repoUrl && (
                    <a
                      href={item.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="button-sm focus-ring inline-flex items-center gap-1 text-zinc-300 transition-colors duration-300 hover:text-white"
                    >
                      <Code size={16} />
                      <span>GitHub</span>
                    </a>
                  )}
                  {item.liveUrl && (
                    <a
                      href={item.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="button-sm focus-ring inline-flex items-center gap-1 text-white transition-colors duration-300 hover:text-zinc-300"
                    >
                      <ArrowUpRight size={16} />
                      <span>Live demo</span>
                    </a>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      </aside>
    </div>
  );
}
