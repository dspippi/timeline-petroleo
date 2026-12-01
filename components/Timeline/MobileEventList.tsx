"use client";

import { useMemo, useRef, useState } from "react";
import { getYear } from "date-fns";
import { OilEvent } from "@/types";
import { formatEventDate, isBrasil } from "@/lib/utils";
import { useCategories } from "@/context/CategoriesContext";

interface Props {
  events: OilEvent[];
  onEventClick: (event: OilEvent, contextList?: OilEvent[]) => void;
}

function normalize(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function MobileEventList({ events, onEventClick }: Props) {
  const { getColor, getLabel } = useCategories();
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const listRef = useRef<HTMLDivElement>(null);

  const sortedEvents = useMemo(() => {
    const q = normalize(search.trim());
    const matching = q
      ? events.filter((e) =>
          normalize(
            `${e.title} ${e.country} ${e.region} ${e.company ?? ""} ${e.description}`
          ).includes(q)
        )
      : events;

    return [...matching].sort((a, b) =>
      sortOrder === "desc"
        ? b.start_date.getTime() - a.start_date.getTime()
        : a.start_date.getTime() - b.start_date.getTime()
    );
  }, [events, search, sortOrder]);

  const decades = useMemo(() => {
    const seen = new Set<number>();
    const out: number[] = [];
    for (const ev of sortedEvents) {
      const dec = Math.floor(getYear(ev.start_date) / 10) * 10;
      if (!seen.has(dec)) {
        seen.add(dec);
        out.push(dec);
      }
    }
    return out;
  }, [sortedEvents]);

  const scrollToDecade = (dec: number) => {
    const container = listRef.current;
    if (!container) return;
    const target = container.querySelector<HTMLElement>(`[data-decade="${dec}"]`);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  let currentYear: number | null = null;
  const seenDecades = new Set<number>();

  return (
    <div className="flex flex-1 min-h-0 flex-col bg-app">
      {/* Search, sort & decade jump bar */}
      <div className="shrink-0 border-b border-line bg-surface px-3 py-2 space-y-2">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar evento, país, empresa…"
              className="w-full min-h-[38px] rounded-lg border border-line-strong bg-app pl-3 pr-8 py-1.5 text-sm text-content-primary placeholder:text-content-muted focus:outline-none focus:border-brand"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Limpar busca"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-full text-content-tertiary hover:text-content-primary"
              >
                ×
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSortOrder((o) => (o === "desc" ? "asc" : "desc"))}
            className="min-h-[38px] shrink-0 rounded-lg border border-line-strong bg-app px-2.5 py-1.5 text-xs font-medium text-content-secondary hover:border-brand transition-colors whitespace-nowrap"
            title="Alternar ordem cronológica"
          >
            {sortOrder === "desc" ? "↓ Recentes" : "↑ Antigos"}
          </button>
        </div>

        {decades.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {decades.map((dec) => (
              <button
                key={dec}
                type="button"
                onClick={() => scrollToDecade(dec)}
                className="shrink-0 rounded-full border border-line bg-app px-2.5 py-1 font-mono text-[11px] font-medium text-content-secondary active:border-brand active:text-brand"
              >
                {dec}s
              </button>
            ))}
          </div>
        )}
      </div>

      {sortedEvents.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center text-sm text-content-muted">
          <p>Nenhum evento corresponde aos filtros ou à busca.</p>
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="text-xs font-semibold text-brand underline"
            >
              Limpar busca
            </button>
          )}
        </div>
      ) : (
        <div ref={listRef} className="flex-1 overflow-y-auto px-3 pb-6 pt-2">
          <div className="relative pl-5">
            <div className="absolute bottom-2 left-[10px] top-2 w-px bg-line-strong" />

            {sortedEvents.map((event) => {
              const year = getYear(event.start_date);
              const showYear = year !== currentYear;
              currentYear = year;
              const dec = Math.floor(year / 10) * 10;
              const isFirstOfDecade = showYear && !seenDecades.has(dec);
              if (isFirstOfDecade) seenDecades.add(dec);

              const color = getColor(event.type);
              const brasil = isBrasil(event.country);

              return (
                <div key={event.id}>
                  {showYear && (
                    <div
                      data-decade={isFirstOfDecade ? dec : undefined}
                      className="sticky top-0 z-10 -ml-5 mb-2 mt-3 flex items-center gap-2 bg-app/95 backdrop-blur-sm py-1"
                    >
                      <span className="rounded-full border border-line-strong bg-surface px-2 py-0.5 font-mono text-[11px] font-bold text-content-secondary shadow-sm">
                        {year}
                      </span>
                      <div className="h-px flex-1 bg-line" />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onEventClick(event, sortedEvents)}
                    className={`group relative mb-3 w-full rounded-2xl border p-3 text-left transition-all active:scale-[0.99] ${
                      brasil
                        ? "border-brand bg-brand-bg shadow-[0_10px_30px_rgba(245,158,11,0.10)] dark:shadow-brand-glow"
                        : "border-line bg-surface shadow-sm hover:border-line-strong hover:bg-surface-hover"
                    }`}
                  >
                    <span
                      className="absolute -left-[17px] top-5 h-3.5 w-3.5 rounded-full border-2 border-app"
                      style={{ backgroundColor: color }}
                    />

                    <div className="mb-2 flex flex-wrap items-center gap-1.5">
                      <span
                        className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                        style={{
                          backgroundColor: `${color}18`,
                          border: `1px solid ${color}44`,
                          color,
                        }}
                      >
                        {getLabel(event.type)}
                      </span>
                      <span className="rounded-full border border-line px-2 py-0.5 text-[11px] text-content-tertiary">
                        {event.region}
                      </span>
                    </div>

                    <h2
                      className={`text-sm font-bold leading-snug ${
                        brasil ? "text-brand-hover" : "text-content-primary"
                      }`}
                    >
                      {event.title}
                    </h2>

                    <div className="mt-2 flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 text-xs text-content-tertiary">
                      <span className="font-mono shrink-0">
                        {formatEventDate(event.start_date, event.end_date)}
                      </span>
                      <span className="h-3 w-px bg-line-strong shrink-0" />
                      <span className={brasil ? "font-semibold text-brand-hover" : ""}>
                        {event.country}
                      </span>
                      {event.company && (
                        <>
                          <span className="h-3 w-px bg-line-strong shrink-0" />
                          <span className="min-w-0 truncate">{event.company}</span>
                        </>
                      )}
                    </div>

                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-content-secondary">
                      {event.description}
                    </p>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
