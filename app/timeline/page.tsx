import type { Metadata } from "next";
import Link from "next/link";
import { parseEvents } from "@/lib/parseEvents";
import { TimelineClientWrapper } from "@/components/Timeline/TimelineClientWrapper";
import { DarkModeButton } from "@/components/ui/DarkModeButton";
import { SerializedOilEvent } from "@/types";
import { serializeLocalDate } from "@/lib/date";

const titulo = "Timeline do Petróleo";
const descricao =
  "Visualização interativa da geopolítica do petróleo e correlação com preços históricos do petróleo (Brent desde 1984).";

export const metadata: Metadata = {
  title: titulo,
  description: descricao,
  openGraph: {
    title: titulo,
    description: descricao,
    type: "website",
    locale: "pt_BR",
    url: "/timeline",
  },
  twitter: { card: "summary_large_image", title: titulo, description: descricao },
};

export default function TimelinePage() {
  const events = parseEvents();

  const serialized: SerializedOilEvent[] = events.map((e) => ({
    ...e,
    start_date: serializeLocalDate(e.start_date),
    end_date: e.end_date ? serializeLocalDate(e.end_date) : null,
  }));

  return (
    <main className="flex flex-col h-[100dvh] overflow-hidden bg-app">
      {/* Header */}
      <header className="shrink-0 px-4 md:px-6 py-2.5 border-b border-line flex items-center gap-3 bg-surface dark:shadow-brand-glow shadow-sm">
        <Link
          href="/"
          aria-label="Voltar à página inicial"
          title="Voltar ao início"
          className="text-xs font-medium text-content-tertiary hover:text-content-primary bg-black/5 dark:bg-white/5 px-2 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          ← Início
        </Link>
        <div className="min-w-0">
          <h1 className="text-base md:text-lg font-bold text-content-primary tracking-tight leading-none truncate dark:drop-shadow-text-glow">
            Timeline do Petróleo
          </h1>
          <p className="text-[11px] text-content-tertiary mt-0.5 tracking-wide uppercase truncate">
            Geopolítica energética
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2 shrink-0">
          <Link
            href="/sources"
            className="text-xs font-medium text-content-tertiary hover:text-gray-900 dark:hover:text-[#f2f7f4] transition-colors bg-black/5 dark:bg-white/5 px-2.5 py-1.5 rounded-md whitespace-nowrap shrink-0"
          >
            Fontes
          </Link>
          <DarkModeButton className="md:hidden w-8 h-8 flex items-center justify-center rounded-full text-content-tertiary hover:bg-surface-hover transition-all shrink-0" />
        </div>
      </header>

      <TimelineClientWrapper serializedEvents={serialized} />
    </main>
  );
}
