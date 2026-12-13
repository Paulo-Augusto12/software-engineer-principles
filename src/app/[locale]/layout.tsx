import { Suspense } from "react";
import { notFound } from "next/navigation";
import { LOCALES, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getDbRuntimeInfo } from "@/infra/db/client";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

async function LocaleShell({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const dbInfo = getDbRuntimeInfo();

  return (
    <div className="flex min-h-screen flex-col bg-[#000000]">
      <a
        href="#main-content"
        className="button-sm focus-ring sr-only fixed left-4 top-4 z-50 rounded-lg bg-white px-3 py-2 text-[#000000] focus:not-sr-only"
      >
        {dict.skipToContent}
      </a>

      <Navbar locale={locale} dbMode={dbInfo.mode} />

      <main id="main-content" className="flex-1 pb-16 pt-24">
        {children}
      </main>

      <Footer locale={locale} />
    </div>
  );
}

export default function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#000000] px-4 pt-24">
          <div className="mx-auto max-w-6xl space-y-6">
            <div className="h-12 w-72 animate-pulse rounded-xl bg-[#181818]" />
            <div className="h-96 w-full animate-pulse rounded-2xl bg-[#181818]" />
          </div>
        </div>
      }
    >
      <LocaleShell params={params}>{children}</LocaleShell>
    </Suspense>
  );
}
