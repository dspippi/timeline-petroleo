import Link from "next/link";
import { DarkModeButton } from "@/components/ui/DarkModeButton";
import { parseEvents } from "@/lib/parseEvents";

export default function HomePage() {
  const eventCount = parseEvents().length;

  return (
    <main className="min-h-[100dvh] flex flex-col bg-app text-content-primary">
      {/* Top bar */}
      <header className="max-w-6xl w-full mx-auto px-6 pt-6 flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-content-tertiary">
          Geopolítica da Energia
        </span>
        <DarkModeButton className="w-9 h-9 flex items-center justify-center rounded-full border border-line bg-surface text-content-secondary hover:text-content-primary hover:bg-surface-hover transition-colors" />
      </header>

      {/* Center content */}
      <section className="flex-1 flex items-center justify-center px-6 py-10 md:py-16">
        <div className="max-w-6xl w-full mx-auto">
          <div className="max-w-2xl mb-10 md:mb-12">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-content-primary leading-tight dark:drop-shadow-text-glow">
              Geopolítica da Energia
            </h1>
            <p className="mt-3 text-sm sm:text-base text-content-secondary leading-relaxed">
              Escolha um dos estudos interativos abaixo para explorar a cronologia histórica do petróleo, o atlas geográfico, o mapa mundial integrado ou os atlas cartográficos da Rússia, do Brasil, do Oriente Médio e dos Estados Unidos.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
            {/* Card Geo: Atlas Geográfico Mundial */}
            <Link
              href="/geografico"
              className="group relative flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-8 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-content-primary"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-6">
                  <span
                    className="h-1 w-16 rounded-full"
                    style={{
                      background:
                        "linear-gradient(90deg, #0f766e 0%, #9bc28c 45%, #d8b475 75%, #b45309 100%)",
                    }}
                    aria-hidden="true"
                  />
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-5 h-5 text-content-secondary"
                    aria-hidden="true"
                  >
                    <path d="M3 18l5-10 4 6 3-4 6 8H3z" />
                    <path d="M3 21h18" />
                  </svg>
                </div>

                <p className="text-[11px] font-semibold uppercase tracking-wider text-content-tertiary">
                  Geografia Física &amp; História · 1299–Hoje
                </p>
                <h2 className="mt-2 text-xl sm:text-2xl font-bold tracking-tight text-content-primary">
                  Atlas Geográfico Mundial
                </h2>
                <p className="mt-3 text-sm text-content-secondary leading-relaxed">
                  Mapa-múndi de relevo, terreno 3D, cordilheiras, rios e estreitos, com fronteiras históricas e capítulos inspirados nos livros de geografia política de Tim Marshall.
                </p>
              </div>

              <div className="mt-8 pt-5 border-t border-line-subtle flex items-center justify-between">
                <span className="text-sm font-semibold text-content-primary inline-flex items-center gap-1.5">
                  Acessar Atlas
                  <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">
                    →
                  </span>
                </span>
                <span className="text-xs text-content-tertiary">
                  Mapa &amp; Capítulos
                </span>
              </div>
            </Link>

            {/* Card 0: Mapa Mundial Integrado */}
            <Link
              href="/mundo"
              className="group relative flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-8 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-content-primary"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-6">
                  <span
                    className="h-1 w-16 rounded-full"
                    style={{
                      background:
                        "linear-gradient(90deg, #d52b1e 0%, #2563eb 33%, #008542 66%, #e0a101 100%)",
                    }}
                    aria-hidden="true"
                  />
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-5 h-5 text-content-secondary"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M3 12h18" />
                    <path d="M12 3a14 14 0 0 0 0 18" />
                    <path d="M12 3a14 14 0 0 1 0 18" />
                  </svg>
                </div>

                <p className="text-[11px] font-semibold uppercase tracking-wider text-content-tertiary">
                  Visão Global · 1806–Hoje
                </p>
                <h2 className="mt-2 text-xl sm:text-2xl font-bold tracking-tight text-content-primary">
                  Atlas Geopolítico Mundial
                </h2>
                <p className="mt-3 text-sm text-content-secondary leading-relaxed">
                  Mapa Explorar integrado com todos os campos, dutos, bacias, terminais de GNL, empresas globais e séries de produção dos quatro atlas específicos.
                </p>
              </div>

              <div className="mt-8 pt-5 border-t border-line-subtle flex items-center justify-between">
                <span className="text-sm font-semibold text-content-primary inline-flex items-center gap-1.5">
                  Explorar Mapa Global
                  <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">
                    →
                  </span>
                </span>
                <span className="text-xs text-content-tertiary">
                  4 atlas integrados
                </span>
              </div>
            </Link>

            {/* Card 1: Timeline do Petróleo */}
            <Link
              href="/timeline"
              className="group relative flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-8 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-6">
                  <span className="h-1 w-12 rounded-full bg-brand" aria-hidden="true" />
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-5 h-5 text-amber-600 dark:text-[#b7ff00]"
                    aria-hidden="true"
                  >
                    <path d="M3 17l5-5 4 3 9-8" />
                    <path d="M17 7h4v4" />
                    <path d="M3 21h18" />
                  </svg>
                </div>

                <p className="text-[11px] font-semibold uppercase tracking-wider text-content-tertiary">
                  Cronologia &amp; Preços · 1854–2026
                </p>
                <h2 className="mt-2 text-xl sm:text-2xl font-bold tracking-tight text-content-primary">
                  Timeline do Petróleo
                </h2>
                <p className="mt-3 text-sm text-content-secondary leading-relaxed">
                  Cronologia interativa dos principais marcos geopolíticos, guerras, descobertas e políticas energéticas correlacionados ao preço histórico do barril Brent.
                </p>
              </div>

              <div className="mt-8 pt-5 border-t border-line-subtle flex items-center justify-between">
                <span className="text-sm font-semibold text-amber-600 dark:text-[#b7ff00] inline-flex items-center gap-1.5">
                  Acessar Timeline
                  <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">
                    →
                  </span>
                </span>
                <span className="text-xs text-content-tertiary">
                  {eventCount} eventos
                </span>
              </div>
            </Link>

            {/* Card 2: Atlas Geopolítico da Rússia */}
            <Link
              href="/russia"
              className="group relative flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-8 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d52b1e]"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-6">
                  <span className="h-1 w-12 rounded-full bg-[#d52b1e]" aria-hidden="true" />
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-5 h-5 text-[#d52b1e] dark:text-[#ff6b5e]"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 3c-2.6 3-2.6 15 0 18" />
                    <path d="M12 3c2.6 3 2.6 15 0 18" />
                    <path d="M3.5 9.5h17" />
                    <path d="M3.5 14.5h17" />
                  </svg>
                </div>

                <p className="text-[11px] font-semibold uppercase tracking-wider text-content-tertiary">
                  Atlas Cartográfico · 1480–Hoje
                </p>
                <h2 className="mt-2 text-xl sm:text-2xl font-bold tracking-tight text-content-primary">
                  Atlas Geopolítico da Rússia
                </h2>
                <p className="mt-3 text-sm text-content-secondary leading-relaxed">
                  Mapa interativo da evolução territorial, campos, oleodutos, gasodutos, empresas, comércio exterior e fluxos de petróleo e gás da Rússia, com capítulos guiados.
                </p>
              </div>

              <div className="mt-8 pt-5 border-t border-line-subtle flex items-center justify-between">
                <span className="text-sm font-semibold text-[#d52b1e] dark:text-[#ff6b5e] inline-flex items-center gap-1.5">
                  Acessar Atlas
                  <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">
                    →
                  </span>
                </span>
                <span className="text-xs text-content-tertiary">
                  Mapa &amp; Capítulos
                </span>
              </div>
            </Link>

            {/* Card 3: Atlas Geopolítico do Brasil */}
            <Link
              href="/brasil"
              className="group relative flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-8 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e0a100]"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-6">
                  <span className="h-1 w-12 rounded-full bg-[#fdc82f]" aria-hidden="true" />
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-5 h-5 text-[#8a6300] dark:text-[#fbbf24]"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 3c-2.6 3-2.6 15 0 18" />
                    <path d="M12 3c2.6 3 2.6 15 0 18" />
                    <path d="M3.5 9.5h17" />
                    <path d="M3.5 14.5h17" />
                  </svg>
                </div>

                <p className="text-[11px] font-semibold uppercase tracking-wider text-content-tertiary">
                  Atlas Cartográfico · 1858–Hoje
                </p>
                <h2 className="mt-2 text-xl sm:text-2xl font-bold tracking-tight text-content-primary">
                  Atlas Geopolítico do Brasil
                </h2>
                <p className="mt-3 text-sm text-content-secondary leading-relaxed">
                  Mapa interativo das bacias, campos, Pré-Sal, dutos, refinarias, Proálcool, empresas e comércio exterior de petróleo e gás do Brasil, com capítulos guiados.
                </p>
              </div>

              <div className="mt-8 pt-5 border-t border-line-subtle flex items-center justify-between">
                <span className="text-sm font-semibold text-[#8a6300] dark:text-[#fbbf24] inline-flex items-center gap-1.5">
                  Acessar Atlas
                  <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">
                    →
                  </span>
                </span>
                <span className="text-xs text-content-tertiary">
                  Mapa &amp; Capítulos
                </span>
              </div>
            </Link>

            {/* Card 4: Atlas Geopolítico do Oriente Médio */}
            <Link
              href="/oriente-medio"
              className="group relative flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-8 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008542]"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-6">
                  <span className="h-1 w-12 rounded-full bg-[#008542]" aria-hidden="true" />
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-5 h-5 text-[#008542] dark:text-[#34d399]"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 3c-2.6 3-2.6 15 0 18" />
                    <path d="M12 3c2.6 3 2.6 15 0 18" />
                    <path d="M3.5 9.5h17" />
                    <path d="M3.5 14.5h17" />
                  </svg>
                </div>

                <p className="text-[11px] font-semibold uppercase tracking-wider text-content-tertiary">
                  Atlas Cartográfico · 1299–Hoje
                </p>
                <h2 className="mt-2 text-xl sm:text-2xl font-bold tracking-tight text-content-primary">
                  Atlas Geopolítico do Oriente Médio
                </h2>
                <p className="mt-3 text-sm text-content-secondary leading-relaxed">
                  Impérios, povos e religiões, Sykes-Picot e o petróleo e gás de oito países do Golfo Pérsico, com capítulos guiados.
                </p>
              </div>
              <div className="mt-8 pt-5 border-t border-line-subtle flex items-center justify-between">
                <span className="text-sm font-semibold text-[#008542] dark:text-[#34d399] inline-flex items-center gap-1.5">
                  Acessar Atlas
                  <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">
                    →
                  </span>
                </span>
                <span className="text-xs text-content-tertiary">
                  Mapa &amp; Capítulos
                </span>
              </div>
            </Link>

            {/* Card 5: Atlas Geopolítico dos Estados Unidos */}
            <Link
              href="/eua"
              className="group relative flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-8 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-6">
                  <span className="h-1 w-12 rounded-full bg-[#2563eb]" aria-hidden="true" />
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-5 h-5 text-[#2563eb] dark:text-[#60a5fa]"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 3c-2.6 3-2.6 15 0 18" />
                    <path d="M12 3c2.6 3 2.6 15 0 18" />
                    <path d="M3.5 9.5h17" />
                    <path d="M3.5 14.5h17" />
                  </svg>
                </div>

                <p className="text-[11px] font-semibold uppercase tracking-wider text-content-tertiary">
                  Atlas Cartográfico · 1859–Hoje
                </p>
                <h2 className="mt-2 text-xl sm:text-2xl font-bold tracking-tight text-content-primary">
                  Atlas Geopolítico dos Estados Unidos
                </h2>
                <p className="mt-3 text-sm text-content-secondary leading-relaxed">
                  Da Standard Oil ao Golfo do México e à revolução do{" "}
                  <strong className="font-semibold text-content-primary">shale gas &amp; tight oil</strong>
                  : bacias Permian e Marcellus, dutos, Cushing, Henry Hub e exportações de GNL.
                </p>
              </div>

              <div className="mt-8 pt-5 border-t border-line-subtle flex items-center justify-between">
                <span className="text-sm font-semibold text-[#2563eb] dark:text-[#60a5fa] inline-flex items-center gap-1.5">
                  Acessar Atlas
                  <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">
                    →
                  </span>
                </span>
                <span className="text-xs text-content-tertiary">
                  Mapa &amp; Capítulos
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-6xl w-full mx-auto px-6 pb-6 pt-2 text-xs text-content-tertiary">
        Criado e revisado por{" "}
        <a
          href="https://www.linkedin.com/in/calegaribr/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-content-secondary hover:text-content-primary underline-offset-2 hover:underline transition-colors"
        >
          Diogo S. P. Calegari
        </a>
      </footer>
    </main>
  );
}
