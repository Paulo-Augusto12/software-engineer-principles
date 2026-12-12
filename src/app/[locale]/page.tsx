import { Suspense } from "react";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { LandingView } from "@/features/landing/LandingView";

async function LocaleHomeContent({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return <LandingView locale={locale} />;
}

export default function LocaleHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-8 px-4 py-16 sm:px-6">
          <div className="h-16 max-w-xl animate-pulse rounded-xl bg-[#181818]" />
          <div className="h-96 w-full animate-pulse rounded-2xl bg-[#181818]" />
        </div>
      }
    >
      <LocaleHomeContent params={params} />
    </Suspense>
  );
}
