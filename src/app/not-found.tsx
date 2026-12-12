import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#000000] px-4 py-24 text-center">
      <div className="surface-card max-w-md rounded-2xl p-8">
        <p className="caption-4 font-mono text-zinc-400">404</p>
        <h1 className="heading-4 mt-3 text-white">Página não encontrada</h1>
        <p className="body-6 mt-4 text-zinc-400">
          O endereço que você tentou abrir não existe neste laboratório ou foi movido.
        </p>
        <div className="mt-6 flex justify-center">
          <Link
            href="/pt"
            className="button-md focus-ring inline-flex items-center justify-center rounded-lg bg-white px-3 py-2 text-[#000000] transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-zinc-200 active:scale-[0.98]"
          >
            Voltar ao início
          </Link>
        </div>
      </div>
    </main>
  );
}
