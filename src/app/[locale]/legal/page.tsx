import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LOCALES, isLocale } from "@/i18n/config";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

async function LegalContent({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const isPt = locale === "pt";

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <Link
        href={`/${locale}`}
        className="caption-4 focus-ring inline-flex items-center rounded-lg border border-[#313131] bg-[#181818] px-3 py-2 text-zinc-300 transition-colors duration-300 hover:bg-[#272727] hover:text-white"
      >
        {isPt ? "Voltar ao início" : "Back to home"}
      </Link>

      <h1 className="heading-3 mt-8 text-white">
        {isPt ? "Privacidade e termos de uso" : "Privacy policy and terms"}
      </h1>

      <div className="mt-8 space-y-6">
        <section className="surface-card rounded-2xl p-6">
          <h2 className="title-2 text-white">
            {isPt ? "Privacidade e dados de demonstração" : "Privacy and demo data"}
          </h2>
          <p className="body-6 mt-3 text-zinc-400">
            {isPt
              ? "Esta aplicação é um laboratório educacional e de portfólio. Nenhum dado pessoal, conta ou cartão real é coletado. Um único cookie funcional armazena sua preferência de idioma entre português e inglês. Os registros criados no laboratório de idempotência são sintéticos, isolados por sessão e removidos automaticamente."
              : "This application is an educational engineering lab and portfolio showcase. No personal accounts, tracking profiles, or real payment details are collected. One functional cookie stores your language choice between Portuguese and English. Records created inside the idempotency lab are synthetic, session scoped, and automatically pruned."}
          </p>
        </section>

        <section className="surface-card rounded-2xl p-6">
          <h2 className="title-2 text-white">
            {isPt ? "Termos de uso e código aberto" : "Terms of use and source code"}
          </h2>
          <p className="body-6 mt-3 text-zinc-400">
            {isPt
              ? "Os laboratórios interativos são disponibilizados no estado em que se encontram para fins de avaliação técnica, estudo e demonstração de arquitetura. O tráfego em ambiente público está sujeito aos limites de taxa aplicados nas rotas de demonstração."
              : "The interactive labs are provided as is for technical evaluation, learning, and architecture demonstration. Public deployment traffic is subject to the rate limits enforced by the demo API routes."}
          </p>
        </section>
      </div>
    </div>
  );
}

export default function LegalPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl space-y-6 px-4 py-16 sm:px-6">
          <div className="h-10 w-64 animate-pulse rounded-xl bg-[#181818]" />
          <div className="h-48 w-full animate-pulse rounded-2xl bg-[#181818]" />
        </div>
      }
    >
      <LegalContent params={params} />
    </Suspense>
  );
}
