"use client";

import { useMemo, useState } from "react";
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
import { format } from "date-fns";
import { OilEvent, OilPrice } from "@/types";
import { MobileEventList } from "@/components/Timeline/MobileEventList";
import { OverviewPanel } from "@/components/Overview/OverviewPanel";
import { withBasePath } from "@/lib/basePath";
import { useDarkMode } from "@/context/SettingsContext";

type ViewId = "eventos" | "preco" | "visao" | "mapa" | "russia";

const VIEWS: { id: ViewId; label: string }[] = [
  { id: "eventos", label: "Timeline (lista de eventos)" },
  { id: "preco", label: "Preço do barril (USD)" },
  { id: "visao", label: "Visão geral" },
  { id: "mapa", label: "Mapa de plataformas offshore" },
  { id: "russia", label: "Atlas geopolítico da Rússia" },
];

const SHOCKS = [
  { name: "Embargo Árabe", date: new Date(1973, 9, 17) },
  { name: "Revolução Iraniana", date: new Date(1979, 0, 16) },
  { name: "Crise do Golfo", date: new Date(1990, 7, 2) },
  { name: "Pico de 2008", date: new Date(2008, 6, 3) },
  { name: "Colapso do Shale", date: new Date(2014, 5, 20) },
  { name: "COVID-19", date: new Date(2020, 3, 20) },
  { name: "Guerra Rússia-Ucrânia", date: new Date(2022, 1, 24) },
  { name: "Estreito de Hormuz", date: new Date(2026, 2, 1) },
];

function MobilePriceChart({ prices }: { prices: OilPrice[] }) {
  const dark = useDarkMode();
  const data = useMemo(
    () => prices.map((p) => ({ t: p.date.getTime(), price: p.price })),
    [prices]
  );
  const stroke = dark ? "#b7ff00" : "#2563eb";

  if (data.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-content-muted">
        Carregando preços…
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-3 pb-6 pt-3">
      <div className="rounded-2xl border border-line bg-surface p-3 shadow-panel">
        <p className="mb-2 text-xs text-content-tertiary">
          Preço do barril (USD). Toque no gráfico para ver os valores.
        </p>
        <div style={{ width: "100%", height: 280 }}>
          <ResponsiveContainer>
            <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
              <XAxis
                dataKey="t"
                type="number"
                scale="time"
                domain={["dataMin", "dataMax"]}
                tickFormatter={(v) => format(new Date(v), "yyyy")}
                tick={{ fontSize: 10 }}
                minTickGap={28}
              />
              <YAxis tick={{ fontSize: 10 }} width={42} />
              <Tooltip
                labelFormatter={(v) => format(new Date(v as number), "dd/MM/yyyy")}
                formatter={(v: number) => [`US$ ${v.toFixed(2)}`, "Preço"]}
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
              />
              <Area
                type="monotone"
                dataKey="price"
                stroke={stroke}
                fill={stroke}
                fillOpacity={0.15}
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
              {SHOCKS.map((s, i) => (
                <ReferenceLine
                  key={s.name}
                  x={s.date.getTime()}
                  stroke="#ef4444"
                  strokeDasharray="2 3"
                  label={{ value: String(i + 1), fontSize: 9, fill: "#ef4444", position: "top" }}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <ol className="mt-3 grid grid-cols-1 gap-0.5 text-[11px] text-content-secondary">
          {SHOCKS.map((s, i) => (
            <li key={s.name}>
              <span className="font-bold text-red-500">{i + 1}</span> · {s.name} ({s.date.getFullYear()})
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

interface Props {
  events: OilEvent[];
  prices: OilPrice[];
  onEventClick: (event: OilEvent) => void;
}

export function MobileViews({ events, prices, onEventClick }: Props) {
  const [view, setView] = useState<ViewId>("eventos");

  return (
    <div className="flex flex-1 min-h-0 min-w-0 w-full flex-col overflow-hidden">
      <div className="shrink-0 border-b border-line bg-surface px-3 py-2">
        <label className="sr-only" htmlFor="mobile-view-select">
          Escolher gráfico
        </label>
        <select
          id="mobile-view-select"
          value={view}
          onChange={(e) => setView(e.target.value as ViewId)}
          className="w-full rounded-lg border border-line-strong bg-app px-3 py-2 text-sm font-medium text-content-primary"
        >
          {VIEWS.map((v) => (
            <option key={v.id} value={v.id}>
              {v.label}
            </option>
          ))}
        </select>
      </div>

      {view === "eventos" && <MobileEventList events={events} onEventClick={onEventClick} />}
      {view === "preco" && <MobilePriceChart prices={prices} />}
      {view === "visao" && (
        <div className="flex flex-1 min-h-0 min-w-0 w-full overflow-hidden">
          <OverviewPanel events={events} onEventClick={onEventClick} />
        </div>
      )}
      {view === "mapa" && (
        <iframe
          src={withBasePath("/world-oil-map/index.html")}
          title="Mapa de Plataformas Offshore"
          className="flex-1 w-full border-0"
        />
      )}
      {view === "russia" && (
        <iframe
          src={withBasePath("/atlas-russia-mobile/index.html")}
          title="Atlas geopolítico da Rússia, versão celular"
          className="flex-1 w-full border-0"
        />
      )}
    </div>
  );
}
