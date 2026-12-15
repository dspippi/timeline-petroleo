import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { DarkModeButton } from "@/components/ui/DarkModeButton";
import { parseEvents } from "@/lib/parseEvents";
import { ATLAS_PAIS, type AtlasPais } from "@/lib/homeAtlas";

const focoCls =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-content-primary";

function Seta() {
  return (
    <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">
      →
    </span>
  );
}

function CardPais({ a, prioridade }: { a: AtlasPais; prioridade: boolean }) {
  const estilo = { "--c": a.cor, "--cd": a.corEscuro } as CSSProperties;
  return (
    <article
      style={estilo}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-panel focus-within:ring-2 focus-within:ring-[color:var(--c)] dark:focus-within:ring-[color:var(--cd)]"
    >
      <div className="h-1.5 w-full bg-[color:var(--c)] dark:bg-[color:var(--cd)]" aria-hidden="true" />

      <div className="relative aspect-[16/10] overflow-hidden border-b border-line-subtle bg-surface-alt">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={a.imagem}
          alt={a.imagemAlt}
          width={1000}
          height={625}
          loading={prioridade ? "eager" : "lazy"}
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 flex -space-x-1.5" aria-hidden="true">
          {a.bandeiras.map((c) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={c}
              src={`/atlas-shared/flags/${c}.svg`}
              alt=""
              width={28}
              height={28}
              className="h-7 w-7 rounded-full border-2 border-white object-cover shadow"
            />
          ))}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[color:var(--c)] dark:text-[color:var(--cd)]">
          Atlas cartográfico · {a.periodo}
        </p>
        <h3 className="mt-1.5 text-xl font-bold tracking-tight text-content-primary sm:text-2xl">
          <Link
            href={a.href}
            className={`${focoCls} rounded after:absolute after:inset-0 after:content-['']`}
          >
            {a.titulo}
          </Link>
        </h3>
        <p className="mb-5 mt-3 text-sm leading-relaxed text-content-secondary">{a.descricao}</p>

        <dl className="mt-auto grid grid-cols-4 gap-2 border-t border-line-subtle pt-4">
          {a.numeros.map((n) => (
            <div key={n.rotulo}>
              <dt className="sr-only">{n.rotulo}</dt>
              <dd className="text-lg font-bold tabular-nums text-content-primary">{n.valor}</dd>
              <dd className="-mt-0.5 text-[11px] text-content-tertiary" aria-hidden="true">
                {n.rotulo}
              </dd>
            </div>
          ))}
        </dl>

        <div className="flex items-center justify-between gap-3 pt-5">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[color:var(--c)] dark:text-[color:var(--cd)]">
            Abrir o atlas <Seta />
          </span>
          <Link
            href={`${a.href}#c1-1`}
            className={`${focoCls} relative z-10 rounded text-xs font-medium text-content-secondary underline-offset-2 hover:text-content-primary hover:underline`}
          >
            Começar pelo capítulo 1
          </Link>
        </div>
      </div>
    </article>
  );
}

function CardApoio({
  href,
  rotulo,
  titulo,
  descricao,
  detalhe,
  gradiente,
  icone,
}: {
  href: string;
  rotulo: string;
  titulo: string;
  descricao: string;
  detalhe: string;
  gradiente: string;
  icone: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`${focoCls} group flex items-start gap-4 rounded-xl border border-line bg-surface p-5 transition-colors hover:border-line-strong hover:bg-surface-hover`}
    >
      <span
        className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white"
        style={{ background: gradiente }}
        aria-hidden="true"
      >
        {icone}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-content-tertiary">
          {rotulo}
        </span>
        <span className="mt-0.5 block text-base font-bold text-content-primary">{titulo}</span>
        <span className="mt-1.5 block text-sm leading-relaxed text-content-secondary">{descricao}</span>
        <span className="mt-3 flex items-center justify-between text-xs">
          <span className="font-semibold text-content-primary">
            Abrir <Seta />
          </span>
          <span className="text-content-tertiary">{detalhe}</span>
        </span>
      </span>
    </Link>
  );
}

const svgProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className: "h-5 w-5",
};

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

      <div className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 md:py-14">
        {/* Abertura */}
        <section className="max-w-3xl">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-content-primary leading-tight dark:drop-shadow-text-glow">
            Geopolítica da Energia
          </h1>
          <p className="mt-3 text-sm sm:text-base text-content-secondary leading-relaxed">
            Atlas interativos do petróleo e do gás no Brasil, na Rússia, no Oriente Médio e nos Estados Unidos.
            Cada um reúne mapa, capítulos guiados, linha do tempo e séries históricas de produção, comércio e preços.
          </p>
        </section>

        {/* Atlas por país */}
        <section className="mt-10 md:mt-12" aria-labelledby="h-paises">
          <h2 id="h-paises" className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-content-tertiary">
            Atlas por país
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {ATLAS_PAIS.map((a, i) => (
              <CardPais key={a.slug} a={a} prioridade={i < 2} />
            ))}
          </div>
        </section>

        {/* Timeline: destaque próprio */}
        <section className="mt-12 md:mt-14" aria-labelledby="h-timeline">
          <h2 id="h-timeline" className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-content-tertiary">
            Cronologia
          </h2>
          <Link
            href="/timeline"
            className={`${focoCls} group flex flex-col gap-5 rounded-2xl border border-line bg-surface p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-panel sm:flex-row sm:items-center sm:justify-between sm:p-8`}
          >
            <div className="flex items-start gap-5">
              <span className="mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-bg text-amber-600 dark:text-[#b7ff00]" aria-hidden="true">
                <svg {...svgProps} className="h-6 w-6">
                  <path d="M3 17l5-5 4 3 9-8" />
                  <path d="M17 7h4v4" />
                  <path d="M3 21h18" />
                </svg>
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-content-tertiary">
                  Eventos e preços do barril · 1854–2026
                </p>
                <h3 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-content-primary">
                  Timeline do Petróleo
                </h3>
                <p className="mt-2 max-w-2xl text-sm text-content-secondary leading-relaxed">
                  Marcos geopolíticos, guerras, descobertas e políticas energéticas sobre a série histórica do preço
                  do barril.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center justify-between gap-6 sm:flex-col sm:items-end sm:gap-1">
              <span className="text-sm font-semibold text-amber-600 dark:text-[#b7ff00]">
                Acessar Timeline <Seta />
              </span>
              <span className="text-xs text-content-tertiary">{eventCount} eventos</span>
            </div>
          </Link>
        </section>

        {/* Auxiliares */}
        <section className="mt-12 md:mt-14" aria-labelledby="h-apoio">
          <h2 id="h-apoio" className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-content-tertiary">
            Mapas de apoio
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <CardApoio
              href="/mundo"
              rotulo="Visão global · 1806–hoje"
              titulo="Atlas Geopolítico Mundial"
              descricao="Campos, dutos, bacias, terminais de GNL, empresas e séries de produção dos quatro atlas em um só mapa, para comparar países."
              detalhe="4 atlas integrados"
              gradiente="linear-gradient(135deg, #d52b1e 0%, #2563eb 40%, #008542 70%, #e0a101 100%)"
              icone={
                <svg {...svgProps}>
                  <circle cx="12" cy="12" r="9" />
                  <path d="M3 12h18" />
                  <path d="M12 3a14 14 0 0 0 0 18" />
                  <path d="M12 3a14 14 0 0 1 0 18" />
                </svg>
              }
            />
            <CardApoio
              href="/geografico"
              rotulo="Geografia física e história · 1299–hoje"
              titulo="Atlas Geográfico Mundial"
              descricao="Relevo, terreno 3D, rios e estreitos, fronteiras históricas e capítulos inspirados nos livros de Tim Marshall. Não trata de petróleo."
              detalhe="Mapa & capítulos"
              gradiente="linear-gradient(135deg, #0f766e 0%, #9bc28c 50%, #b45309 100%)"
              icone={
                <svg {...svgProps}>
                  <path d="M3 18l5-10 4 6 3-4 6 8H3z" />
                  <path d="M3 21h18" />
                </svg>
              }
            />
          </div>
        </section>
      </div>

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
