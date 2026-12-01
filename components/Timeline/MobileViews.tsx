"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { format, getYear } from "date-fns";
import { OilEvent, OilPrice } from "@/types";
import { MobileEventList } from "@/components/Timeline/MobileEventList";
import { withBasePath } from "@/lib/basePath";
import { OIL_SHOCKS } from "@/lib/oilShocks";
import { useDarkMode } from "@/context/SettingsContext";
import { useCategories } from "@/context/CategoriesContext";
import { isBrasil } from "@/lib/utils";

export type MobileViewId = "eventos" | "preco" | "visao" | "russia";

type PriceRangeId = "all" | "1970" | "2000" | "10y";

const PRICE_RANGES: { id: PriceRangeId; label: string }[] = [
  { id: "all", label: "Tudo" },
  { id: "1970", label: "1970+" },
  { id: "2000", label: "2000+" },
  { id: "10y", label: "10 anos" },
];

interface ChartDatum {
  t: number;
  price: number;
}

/** Downsamples dense time series while preserving local min/max peaks per bucket. */
function decimatePrices(points: ChartDatum[], maxPoints = 240): ChartDatum[] {
  if (points.length <= maxPoints) return points;
  const bucketSize = Math.ceil((points.length - 2) / ((maxPoints - 2) / 2));
  const out: ChartDatum[] = [points[0]];
  for (let i = 1; i < points.length - 1; i += bucketSize) {
    const end = Math.min(i + bucketSize, points.length - 1);
    let minPt = points[i];
    let maxPt = points[i];
    for (let j = i + 1; j < end; j++) {
      if (points[j].price < minPt.price) minPt = points[j];
      if (points[j].price > maxPt.price) maxPt = points[j];
    }
    if (minPt === maxPt) {
      out.push(minPt);
    } else if (minPt.t <= maxPt.t) {
      out.push(minPt, maxPt);
    } else {
      out.push(maxPt, minPt);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

function findNearestPrice(points: ChartDatum[], targetMs: number): number | null {
  if (points.length === 0) return null;
  let best = points[0];
  let bestDiff = Math.abs(best.t - targetMs);
  for (let i = 1; i < points.length; i++) {
    const diff = Math.abs(points[i].t - targetMs);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = points[i];
    }
  }
  return bestDiff <= 200 * 86_400_000 ? best.price : null;
}

function MobilePriceChart({ prices }: { prices: OilPrice[] }) {
  const dark = useDarkMode();
  const [range, setRange] = useState<PriceRangeId>("all");
  const [activeShockId, setActiveShockId] = useState<number | null>(null);

  const allPoints = useMemo<ChartDatum[]>(
    () => prices.map((p) => ({ t: p.date.getTime(), price: p.price })),
    [prices]
  );

  const filteredPoints = useMemo(() => {
    if (allPoints.length === 0) return [];
    const lastMs = allPoints[allPoints.length - 1].t;
    let minMs = -Infinity;
    if (range === "1970") minMs = new Date(1970, 0, 1).getTime();
    else if (range === "2000") minMs = new Date(2000, 0, 1).getTime();
    else if (range === "10y") {
      const d = new Date(lastMs);
      minMs = new Date(d.getFullYear() - 10, d.getMonth(), d.getDate()).getTime();
    }
    return allPoints.filter((p) => p.t >= minMs);
  }, [allPoints, range]);

  const chartData = useMemo(() => decimatePrices(filteredPoints), [filteredPoints]);

  const stats = useMemo(() => {
    if (filteredPoints.length === 0) return null;
    let min = Infinity;
    let max = -Infinity;
    for (const p of filteredPoints) {
      if (p.price < min) min = p.price;
      if (p.price > max) max = p.price;
    }
    const last = filteredPoints[filteredPoints.length - 1].price;
    return { min, max, last };
  }, [filteredPoints]);

  const visibleShocks = useMemo(() => {
    if (filteredPoints.length === 0) return [];
    const minT = filteredPoints[0].t;
    const maxT = filteredPoints[filteredPoints.length - 1].t;
    return OIL_SHOCKS.filter((s) => {
      const t = s.date.getTime();
      return t >= minT && t <= maxT;
    });
  }, [filteredPoints]);

  const stroke = dark ? "#b7ff00" : "#2563eb";
  const gridStroke = dark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)";
  const tickFill = dark ? "#8896a8" : "#6b7280";

  if (allPoints.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-content-muted">
        Carregando preços…
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-3 pb-6 pt-3">
      <div className="rounded-2xl border border-line bg-surface p-3 shadow-panel">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-content-secondary">
            Brent / histórico (USD/barril)
          </p>
          <div className="flex items-center gap-1">
            {PRICE_RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setRange(r.id);
                  setActiveShockId(null);
                }}
                className={`min-h-[30px] rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  range === r.id
                    ? "bg-brand-bg text-brand border border-brand/50"
                    : "bg-app text-content-tertiary border border-line"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {stats && (
          <div className="mb-2 grid grid-cols-3 gap-1.5 text-center">
            <div className="rounded-lg bg-app px-2 py-1.5 border border-line">
              <div className="text-[10px] uppercase text-content-tertiary">Mínimo</div>
              <div className="font-mono text-xs font-bold text-content-primary">
                US$ {stats.min.toFixed(1)}
              </div>
            </div>
            <div className="rounded-lg bg-app px-2 py-1.5 border border-line">
              <div className="text-[10px] uppercase text-content-tertiary">Máximo</div>
              <div className="font-mono text-xs font-bold text-content-primary">
                US$ {stats.max.toFixed(1)}
              </div>
            </div>
            <div className="rounded-lg bg-app px-2 py-1.5 border border-line">
              <div className="text-[10px] uppercase text-content-tertiary">Último</div>
              <div className="font-mono text-xs font-bold text-brand">
                US$ {stats.last.toFixed(1)}
              </div>
            </div>
          </div>
        )}

        <div style={{ width: "100%", height: 250 }}>
          <ResponsiveContainer>
            <AreaChart data={chartData} margin={{ top: 16, right: 8, bottom: 0, left: -12 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis
                dataKey="t"
                type="number"
                scale="time"
                domain={["dataMin", "dataMax"]}
                tickFormatter={(v) => format(new Date(v), "yyyy")}
                tick={{ fontSize: 10, fill: tickFill }}
                minTickGap={30}
              />
              <YAxis tick={{ fontSize: 10, fill: tickFill }} width={42} />
              <Tooltip
                labelFormatter={(v) => format(new Date(v as number), "dd/MM/yyyy")}
                formatter={(v: number) => [`US$ ${v.toFixed(2)}`, "Preço"]}
                contentStyle={{
                  fontSize: 12,
                  borderRadius: 10,
                  backgroundColor: dark ? "#071018" : "#ffffff",
                  borderColor: dark ? "rgba(183,255,0,0.28)" : "#e5e7eb",
                  color: dark ? "#f2f7f4" : "#111827",
                }}
                labelStyle={{ color: dark ? "#dce8e1" : "#4b5563", fontWeight: 600 }}
                itemStyle={{ color: dark ? "#b7ff00" : "#2563eb" }}
              />
              <Area
                type="monotone"
                dataKey="price"
                stroke={stroke}
                fill={stroke}
                fillOpacity={0.15}
                strokeWidth={1.6}
                dot={false}
                isAnimationActive={false}
              />
              {visibleShocks.map((s) => {
                const isActive = activeShockId === s.id;
                const showLabel = activeShockId === null || isActive;
                return (
                  <ReferenceLine
                    key={s.id}
                    x={s.date.getTime()}
                    stroke={isActive ? "#f59e0b" : "#ef4444"}
                    strokeWidth={isActive ? 2 : 1}
                    strokeOpacity={activeShockId !== null && !isActive ? 0.35 : 0.85}
                    strokeDasharray={isActive ? undefined : "2 3"}
                    label={
                      showLabel
                        ? {
                            value: String(s.id),
                            fontSize: isActive ? 11 : 9,
                            fontWeight: isActive ? 700 : 500,
                            fill: isActive ? "#f59e0b" : "#ef4444",
                            position: "top",
                          }
                        : undefined
                    }
                  />
                );
              })}
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {visibleShocks.length > 0 && (
          <div className="mt-3">
            <p className="mb-1.5 text-[11px] font-medium text-content-tertiary">
              Toque em um choque para destacar no gráfico:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {visibleShocks.map((s) => {
                const isActive = activeShockId === s.id;
                const nearest = isActive ? findNearestPrice(filteredPoints, s.date.getTime()) : null;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveShockId((prev) => (prev === s.id ? null : s.id))}
                    className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-left text-[11px] transition-colors ${
                      isActive
                        ? "border-amber-500 bg-amber-500/10 text-content-primary font-semibold"
                        : "border-line bg-app text-content-secondary"
                    }`}
                  >
                    <span className="font-bold text-red-500">{s.id}</span> · {s.name} (
                    {s.date.getFullYear()})
                    {nearest !== null && (
                      <span className="ml-1 font-mono text-brand">· US$ {nearest.toFixed(1)}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MobileOverview({
  events,
  onEventClick,
}: {
  events: OilEvent[];
  onEventClick: (event: OilEvent, contextList?: OilEvent[]) => void;
}) {
  const { getColor, getLabel } = useCategories();

  const { regions, byRegion, minTime, maxTime, legendTypes } = useMemo(() => {
    const map: Record<string, OilEvent[]> = {};
    const typesSet = new Set<string>();
    let minT = Infinity;
    let maxT = -Infinity;

    for (const e of events) {
      (map[e.region] ??= []).push(e);
      typesSet.add(e.type);
      const t = e.start_date.getTime();
      if (t < minT) minT = t;
      if (t > maxT) maxT = t;
    }

    const sortedRegions = Object.keys(map).sort((a, b) => a.localeCompare(b, "pt"));
    for (const r of sortedRegions) {
      map[r].sort((a, b) => b.start_date.getTime() - a.start_date.getTime());
    }

    const legend = [...typesSet].sort((a, b) =>
      getLabel(a).localeCompare(getLabel(b), "pt")
    );

    return {
      regions: sortedRegions,
      byRegion: map,
      minTime: minT,
      maxTime: maxT === minT ? minT + 1 : maxT,
      legendTypes: legend,
    };
  }, [events, getLabel]);

  if (events.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center px-6 text-center text-sm text-content-muted">
        Nenhum evento corresponde aos filtros selecionados.
      </div>
    );
  }

  const minYear = getYear(new Date(minTime));
  const maxYear = getYear(new Date(maxTime));

  return (
    <div className="flex-1 overflow-y-auto bg-app px-3 pb-6 pt-3 space-y-3">
      {/* Legend */}
      <div className="rounded-xl border border-line bg-surface px-3 py-2.5 flex flex-wrap gap-x-3 gap-y-1.5">
        {legendTypes.map((type) => {
          const color = getColor(type);
          return (
            <span key={type} className="inline-flex items-center gap-1.5 text-[11px] text-content-secondary">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: color }}
              />
              {getLabel(type)}
            </span>
          );
        })}
      </div>

      {/* Region cards */}
      {regions.map((region) => {
        const list = byRegion[region];
        return (
          <section
            key={region}
            className="rounded-2xl border border-line bg-surface p-3 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <h2 className="text-sm font-bold text-content-primary">{region}</h2>
              <span className="rounded-full bg-app border border-line px-2 py-0.5 font-mono text-[11px] text-content-tertiary">
                {list.length}
              </span>
            </div>

            {/* Proportional timeline spark-bar */}
            <div className="mb-3">
              <div className="relative h-5 rounded-md bg-app border border-line px-2 flex items-center">
                <div className="relative w-full h-px bg-line-strong">
                  {list.map((ev) => {
                    const pct = ((ev.start_date.getTime() - minTime) / (maxTime - minTime)) * 100;
                    const color = getColor(ev.type);
                    return (
                      <span
                        key={ev.id}
                        className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full"
                        style={{ left: `${pct}%`, backgroundColor: color }}
                      />
                    );
                  })}
                </div>
              </div>
              <div className="mt-1 flex justify-between font-mono text-[10px] text-content-tertiary">
                <span>{minYear}</span>
                <span>{maxYear}</span>
              </div>
            </div>

            {/* Tappable event chips */}
            <div className="flex flex-wrap gap-1.5">
              {list.map((ev) => {
                const color = getColor(ev.type);
                const brasil = isBrasil(ev.country);
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => onEventClick(ev, list)}
                    className={`min-h-[34px] max-w-full inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-left text-xs transition-colors active:scale-[0.98] ${
                      brasil
                        ? "border-brand bg-brand-bg text-brand-hover font-semibold"
                        : "border-line bg-app text-content-primary hover:border-line-strong"
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <span className="font-mono text-[11px] text-content-tertiary shrink-0">
                      {getYear(ev.start_date)}
                    </span>
                    <span className="truncate">{ev.title}</span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

interface Props {
  view: MobileViewId;
  onViewChange: (view: MobileViewId) => void;
  events: OilEvent[];
  prices: OilPrice[];
  onEventClick: (event: OilEvent, contextList?: OilEvent[]) => void;
}

export function MobileViews({ view, onViewChange, events, prices, onEventClick }: Props) {
  const dark = useDarkMode();
  const initialThemeRef = useRef<"dark" | "light">(dark ? "dark" : "light");
  const russiaIframeRef = useRef<HTMLIFrameElement>(null);

  const russiaSrc = useMemo(
    () => `${withBasePath("/atlas-russia-mobile/index.html")}?embed=1&theme=${initialThemeRef.current}`,
    []
  );

  const syncRussiaTheme = () => {
    try {
      russiaIframeRef.current?.contentWindow?.postMessage(
        { atlas: "theme", theme: dark ? "dark" : "light" },
        window.location.origin
      );
    } catch {
      // Ignore cross-frame timing errors before iframe is ready
    }
  };

  useEffect(() => {
    if (view === "russia") {
      syncRussiaTheme();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dark, view]);

  const navItems: { id: MobileViewId; label: string; icon: JSX.Element }[] = [
    {
      id: "eventos",
      label: "Eventos",
      icon: (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" className="w-4 h-4" aria-hidden="true">
          <path strokeLinecap="round" d="M4 5h12M4 10h12M4 15h8" />
        </svg>
      ),
    },
    {
      id: "preco",
      label: "Preço",
      icon: (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" className="w-4 h-4" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 15l4-5 3.5 3L16 6" />
        </svg>
      ),
    },
    {
      id: "visao",
      label: "Visão Geral",
      icon: (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" className="w-4 h-4" aria-hidden="true">
          <rect x="3" y="3" width="6" height="6" rx="1" />
          <rect x="11" y="3" width="6" height="6" rx="1" />
          <rect x="3" y="11" width="6" height="6" rx="1" />
          <rect x="11" y="11" width="6" height="6" rx="1" />
        </svg>
      ),
    },
    {
      id: "russia",
      label: "Rússia",
      icon: (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" className="w-4 h-4" aria-hidden="true">
          <circle cx="10" cy="10" r="7" />
          <path d="M10 3c-2.2 2.5-2.2 11.5 0 14M10 3c2.2 2.5 2.2 11.5 0 14M3 10h14" />
        </svg>
      ),
    },
  ];

  return (
    <div className="flex flex-1 min-h-0 min-w-0 w-full flex-col overflow-hidden">
      <div className="flex flex-1 min-h-0 min-w-0 w-full flex-col overflow-hidden">
        {view === "eventos" && (
          <MobileEventList events={events} onEventClick={onEventClick} />
        )}
        {view === "preco" && <MobilePriceChart prices={prices} />}
        {view === "visao" && (
          <MobileOverview events={events} onEventClick={onEventClick} />
        )}
        {view === "russia" && (
          <iframe
            ref={russiaIframeRef}
            src={russiaSrc}
            onLoad={syncRussiaTheme}
            title="Atlas geopolítico da Rússia, versão celular"
            className="flex-1 w-full border-0"
          />
        )}
      </div>

      <nav
        aria-label="Navegação mobile"
        className="shrink-0 grid grid-cols-4 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]"
      >
        {navItems.map((item) => {
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onViewChange(item.id)}
              aria-current={active ? "page" : undefined}
              className={`min-h-[52px] flex flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] transition-colors ${
                active
                  ? "text-brand font-semibold"
                  : "text-content-tertiary hover:text-content-primary"
              }`}
            >
              {item.icon}
              <span className="truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
