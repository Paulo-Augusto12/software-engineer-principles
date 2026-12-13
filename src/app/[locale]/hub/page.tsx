import { Suspense } from "react";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { HubExperience } from "@/features/hub-3d/HubExperience";

async function HubContent({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return <HubExperience locale={locale} />;
}

export default function HubPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
          <div className="h-10 w-64 max-w-full animate-pulse rounded-xl bg-[#181818]" />
          <div className="h-[360px] w-full animate-pulse rounded-2xl bg-[#181818] sm:h-[460px] lg:h-[520px]" />
        </div>
      }
    >
      <HubContent params={params} />
    </Suspense>
  );
}
