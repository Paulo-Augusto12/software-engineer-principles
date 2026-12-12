import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PRINCIPLES, getPrincipleBySlug } from "@/core/principles/catalog";
import { LOCALES, isLocale } from "@/i18n/config";
import { LabShell } from "@/features/labs/LabShell";
import { LabRenderer } from "@/features/labs/LabRenderer";

export function generateStaticParams() {
  return LOCALES.flatMap((locale) =>
    PRINCIPLES.map((p) => ({ locale, slug: p.slug }))
  );
}

async function LabContent({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const principle = getPrincipleBySlug(slug);
  if (!principle) notFound();

  return (
    <LabShell locale={locale} principle={principle}>
      <LabRenderer slug={principle.slug} locale={locale} />
    </LabShell>
  );
}

export default function LabPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
          <div className="h-12 w-80 animate-pulse rounded-xl bg-[#181818]" />
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="h-[340px] animate-pulse rounded-2xl bg-[#181818] lg:col-span-7" />
            <div className="h-[340px] animate-pulse rounded-2xl bg-[#181818] lg:col-span-5" />
          </div>
        </div>
      }
    >
      <LabContent params={params} />
    </Suspense>
  );
}
