import { parseEvents } from "@/lib/parseEvents";
import { TimelineClientWrapper } from "@/components/Timeline/TimelineClientWrapper";
import { SerializedOilEvent } from "@/types";
import { serializeLocalDate } from "@/lib/date";
import Link from "next/link";

export default function HomePage() {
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
        <div>
          <h1 className="text-base md:text-lg font-bold text-content-primary tracking-tight leading-none dark:drop-shadow-text-glow">
            Timeline do Petróleo
          </h1>
          <p className="text-[11px] text-content-tertiary mt-0.5 tracking-wide uppercase">
            Geopolítica energética
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/mapaplataformas"
            className="text-xs font-medium text-content-tertiary hover:text-gray-900 dark:hover:text-[#f2f7f4] transition-colors bg-black/5 dark:bg-white/5 px-2.5 py-1.5 rounded-md flex items-center gap-1.5"
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="12" height="12" aria-hidden="true">
              <circle cx="8" cy="8" r="6.5"/>
              <path d="M8 1.5C8 1.5 5.5 5 5.5 8s2.5 6.5 2.5 6.5M8 1.5C8 1.5 10.5 5 10.5 8S8 14.5 8 14.5M1.5 8h13"/>
            </svg>
            Mapa Offshore Brasil
          </Link>
          <Link
            href="/sources"
            className="text-xs font-medium text-content-tertiary hover:text-gray-900 dark:hover:text-[#f2f7f4] transition-colors bg-black/5 dark:bg-white/5 px-2.5 py-1.5 rounded-md"
          >
            Fontes
          </Link>
          <Link
            href="/russia"
            className="text-xs font-medium text-content-tertiary hover:text-gray-900 dark:hover:text-[#f2f7f4] transition-colors bg-black/5 dark:bg-white/5 px-2.5 py-1.5 rounded-md"
          >
            Atlas Rússia
          </Link>
        </div>
      </header>

      <TimelineClientWrapper serializedEvents={serialized} />
    </main>
  );
}
