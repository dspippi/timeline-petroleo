"use client";

import { useMemo, useState, useRef, useCallback, useEffect } from "react";
import { OilEvent, SerializedOilEvent } from "@/types";
import {
  buildScale,
  buildDensityScale,
  getDefaultDomain,
  getFitPxPerDay,
  getZoomPercent,
  MIN_PX_PER_DAY,
  MAX_PX_PER_DAY,
} from "@/lib/timelineScale";
import { clamp } from "@/lib/utils";
import { useFilters } from "@/hooks/useFilters";
import { useOilPrices } from "@/hooks/useOilPrices";
import { useIsMobile } from "@/hooks/useIsMobile";
import { usePxPerDay, useSetPxPerDay, useDensityMode, useSetDensityMode } from "@/context/TimelineSyncContext";
import { DEFAULT_PX_PER_DAY } from "@/lib/timelineScale";
import { FilterDropdown } from "@/components/Filters/FilterDropdown";
import { Timeline } from "@/components/Timeline/Timeline";
import { MobileViews, MobileViewId } from "@/components/Timeline/MobileViews";
import { LABEL_WIDTH } from "@/components/Timeline/TimelineRows";
import { OilPriceChart } from "@/components/OilChart/OilPriceChart";
import { EventCard } from "@/components/EventCard/EventCard";
import { Toggle } from "@/components/ui/Toggle";
import { DarkModeButton } from "@/components/ui/DarkModeButton";
import { useCategories } from "@/context/CategoriesContext";
import { SettingsPanel } from "@/components/Settings/SettingsPanel";
import { parseLocalDate } from "@/lib/date";
import { OverviewPanel } from "@/components/Overview/OverviewPanel";

interface Props {
  serializedEvents: SerializedOilEvent[];
}

export function TimelineClientWrapper({ serializedEvents }: Props) {
  const allEvents = useMemo<OilEvent[]>(
    () =>
      serializedEvents.map((e) => ({
        ...e,
        start_date: parseLocalDate(e.start_date),
        end_date: e.end_date ? parseLocalDate(e.end_date) : undefined,
      })),
    [serializedEvents]
  );

  const pxPerDay = usePxPerDay();
  const setPxPerDay = useSetPxPerDay();
  const densityMode = useDensityMode();
  const setDensityMode = useSetDensityMode();
  const isMobile = useIsMobile();
  const { categories } = useCategories();
  const [showChart, setShowChart] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<OilEvent | null>(null);
  const [eventNavList, setEventNavList] = useState<OilEvent[] | null>(null);
  const [mobileView, setMobileView] = useState<MobileViewId>("eventos");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [overviewMode, setOverviewMode] = useState(false);
  const settingsBtnRef = useRef<HTMLButtonElement>(null);

  const {
    filters,
    filteredEvents,
    toggleCountry,
    toggleType,
    toggleCompany,
    clearAll,
    clearTypes,
    clearCountries,
    clearCompanies,
    activeCount,
  } = useFilters(allEvents);

  const { prices } = useOilPrices();

  const [domainStart, domainEnd] = useMemo(() => getDefaultDomain(allEvents), [allEvents]);
  const scale = useMemo(
    () => densityMode
      ? buildDensityScale(allEvents, domainStart, domainEnd, pxPerDay)
      : buildScale(domainStart, domainEnd, pxPerDay),
    [densityMode, allEvents, domainStart, domainEnd, pxPerDay]
  );

  const scrollEndLimit = useMemo(() => new Date(2031, 11, 31), []);

  const getMaxAllowedScrollLeft = useCallback((el: HTMLDivElement) => {
    const contentWidth = scale.totalWidthPx + LABEL_WIDTH;
    const maxByContent = Math.max(0, contentWidth - el.clientWidth);

    const limitPlotPxRaw = scale.toPixel(scrollEndLimit);
    const limitPlotPx = clamp(limitPlotPxRaw, 0, scale.totalWidthPx);
    const limitContentPx = LABEL_WIDTH + limitPlotPx;
    const maxByLimit = Math.max(0, limitContentPx - el.clientWidth);

    return Math.min(maxByContent, maxByLimit);
  }, [scale, scrollEndLimit]);

  const clampScrollLeftPairInPlace = useCallback((primary: HTMLDivElement, secondary: HTMLDivElement) => {
    const maxAllowed = getMaxAllowedScrollLeft(primary);
    if (primary.scrollLeft <= maxAllowed) return false;
    primary.scrollLeft = maxAllowed;
    secondary.scrollLeft = maxAllowed;
    return true;
  }, [getMaxAllowedScrollLeft]);

  const hasFit = useRef(false);
  const hasScrolled = useRef(false);
  const initialZoomPxPerDayRef = useRef(DEFAULT_PX_PER_DAY);

  useEffect(() => {
    if (isMobile !== false) return;
    const timelineEl = timelineScrollRef.current;
    if (!timelineEl || scale.totalWidthPx === 0) return;

    let cancelled = false;

    const initializeDesktopTimeline = () => {
      if (cancelled) return;
      const el = timelineScrollRef.current;
      if (!el) return;

      const containerWidth = el.clientWidth ?? 0;
      if (containerWidth <= 0) return;

      if (!hasFit.current) {
        const initialFitPxPerDay = getFitPxPerDay(
          pxPerDay,
          containerWidth,
          scale.totalWidthPx,
          LABEL_WIDTH
        );
        hasFit.current = true;
        initialZoomPxPerDayRef.current = initialFitPxPerDay;
        setPxPerDay(initialFitPxPerDay);
        return;
      }

      if (hasScrolled.current) return;

      requestAnimationFrame(() => {
        if (cancelled || !timelineScrollRef.current) return;

        timelineScrollRef.current.scrollLeft = Math.min(
          timelineScrollRef.current.scrollWidth,
          getMaxAllowedScrollLeft(timelineScrollRef.current)
        );

        if (chartScrollRef.current) {
          chartScrollRef.current.scrollLeft = timelineScrollRef.current.scrollLeft;
        }

        hasScrolled.current = true;
      });
    };

    initializeDesktopTimeline();

    const observer = new ResizeObserver(() => {
      initializeDesktopTimeline();
    });
    observer.observe(timelineEl);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [isMobile, scale.totalWidthPx, getMaxAllowedScrollLeft, pxPerDay, setPxPerDay]);

  // When chart prices arrive asynchronously, sync its scroll to the timeline.
  useEffect(() => {
    if (prices.length === 0 || !chartScrollRef.current || !timelineScrollRef.current) return;
    chartScrollRef.current.scrollLeft = timelineScrollRef.current.scrollLeft;
  }, [prices.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const timelineScrollRef = useRef<HTMLDivElement>(null);
  const chartScrollRef = useRef<HTMLDivElement>(null);
  const isSyncing = useRef(false);
  const visibleRangeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [visibleRange, setVisibleRange] = useState<{ start: Date; end: Date } | null>(null);

  const updateVisibleRange = useCallback(() => {
    const scrollEl = timelineScrollRef.current ?? chartScrollRef.current;
    if (!scrollEl || scale.totalWidthPx <= 0) return;

    const startPx = clamp(scrollEl.scrollLeft - LABEL_WIDTH, 0, scale.totalWidthPx);
    const endPx = clamp(scrollEl.scrollLeft + scrollEl.clientWidth - LABEL_WIDTH, startPx, scale.totalWidthPx);
    setVisibleRange({
      start: scale.toDate(startPx),
      end: scale.toDate(endPx),
    });
  }, [scale]);

  const scheduleVisibleRangeUpdate = useCallback((delay = 180) => {
    if (visibleRangeTimer.current !== null) clearTimeout(visibleRangeTimer.current);
    visibleRangeTimer.current = setTimeout(updateVisibleRange, delay);
  }, [updateVisibleRange]);

  useEffect(() => {
    scheduleVisibleRangeUpdate();
    return () => {
      if (visibleRangeTimer.current !== null) clearTimeout(visibleRangeTimer.current);
    };
  }, [prices.length, scale, scheduleVisibleRangeUpdate]);

  // Pure DOM scroll sync — no React state, no re-renders, runs every scroll frame.
  const handleTimelineScroll = useCallback(() => {
    if (isSyncing.current || !timelineScrollRef.current || !chartScrollRef.current) return;
    isSyncing.current = true;
    chartScrollRef.current.scrollLeft = timelineScrollRef.current.scrollLeft;
    clampScrollLeftPairInPlace(timelineScrollRef.current, chartScrollRef.current);
    isSyncing.current = false;
    scheduleVisibleRangeUpdate();
  }, [scheduleVisibleRangeUpdate, clampScrollLeftPairInPlace]);

  const handleChartScroll = useCallback(() => {
    if (isSyncing.current || !timelineScrollRef.current || !chartScrollRef.current) return;
    isSyncing.current = true;
    timelineScrollRef.current.scrollLeft = chartScrollRef.current.scrollLeft;
    clampScrollLeftPairInPlace(chartScrollRef.current, timelineScrollRef.current);
    isSyncing.current = false;
    scheduleVisibleRangeUpdate();
  }, [scheduleVisibleRangeUpdate, clampScrollLeftPairInPlace]);

  const countries = useMemo(
    () => Array.from(new Set(allEvents.map((e) => e.country))).sort(),
    [allEvents]
  );

  const companies = useMemo(
    () =>
      Array.from(
        new Set(
          allEvents
            .flatMap((e) =>
              e.company
                ? e.company.split(";").map((c) => c.trim()).filter(Boolean)
                : []
            )
        )
      ).sort(),
    [allEvents]
  );

  const typeOptions = categories.map((cat) => ({
    value: cat.id,
    label: cat.label,
    color: cat.color,
  }));

  const countryOptions = countries.map((c) => ({ value: c, label: c }));
  const companyOptions = companies.map((c) => ({ value: c, label: c }));

  const zoomIn = useCallback(() => {
    setPxPerDay(clamp(pxPerDay * 1.4, MIN_PX_PER_DAY, MAX_PX_PER_DAY));
  }, [pxPerDay, setPxPerDay]);

  const zoomOut = useCallback(() => {
    setPxPerDay(clamp(pxPerDay / 1.4, MIN_PX_PER_DAY, MAX_PX_PER_DAY));
  }, [pxPerDay, setPxPerDay]);

  const zoomReset = useCallback(() => {
    setPxPerDay(initialZoomPxPerDayRef.current);
  }, [setPxPerDay]);

  const zoomFit = useCallback(() => {
    const containerWidth = timelineScrollRef.current?.clientWidth ?? 800;
    setPxPerDay(getFitPxPerDay(pxPerDay, containerWidth, scale.totalWidthPx, LABEL_WIDTH));
  }, [pxPerDay, scale.totalWidthPx, setPxPerDay]);

  const zoomPercent = getZoomPercent(pxPerDay, initialZoomPxPerDayRef.current);

  const handleEventClick = useCallback((event: OilEvent, contextList?: OilEvent[]) => {
    setSelectedEvent(event);
    setEventNavList(contextList ?? null);
  }, []);

  const activeNavList = eventNavList ?? filteredEvents;
  const selectedIndex = selectedEvent
    ? activeNavList.findIndex((e) => e.id === selectedEvent.id)
    : -1;
  const handlePrevEvent =
    selectedIndex > 0 ? () => setSelectedEvent(activeNavList[selectedIndex - 1]) : undefined;
  const handleNextEvent =
    selectedIndex >= 0 && selectedIndex < activeNavList.length - 1
      ? () => setSelectedEvent(activeNavList[selectedIndex + 1])
      : undefined;
  const positionLabel =
    selectedIndex >= 0 ? `${selectedIndex + 1} / ${activeNavList.length}` : undefined;

  const showMobileFilters = mobileView === "eventos" || mobileView === "visao";

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-app">

      {/* ── Toolbar ── */}
      <div className={`${showMobileFilters ? "flex" : "hidden md:flex"} shrink-0 flex-wrap items-center gap-2 px-3 py-2 border-b border-line bg-surface`}>
        {/* Filter dropdowns */}
        <FilterDropdown
          label="Tipo"
          options={typeOptions}
          selected={filters.types as Set<string>}
          onToggle={toggleType as (v: string) => void}
          onClear={clearTypes}
        />
        <FilterDropdown
          label="País"
          options={countryOptions}
          selected={filters.countries}
          onToggle={toggleCountry}
          onClear={clearCountries}
        />
        {companyOptions.length > 0 && (
          <FilterDropdown
            label="Empresa"
            options={companyOptions}
            selected={filters.companies}
            onToggle={toggleCompany}
            onClear={clearCompanies}
          />
        )}

        {/* Separator */}
        <div className="w-px h-4 bg-surface-alt mx-1 hidden md:block" />

        {/* Brent toggle */}
        <div className="hidden md:block">
          <Toggle enabled={showChart} onChange={setShowChart} label="Preço do Barril (USD)" />
        </div>

        {/* Density scale toggle */}
        <div className="hidden" aria-hidden="true">
          <Toggle enabled={densityMode} onChange={setDensityMode} label="Escala por Densidade" />
        </div>

        <div className="w-px h-4 bg-surface-alt mx-1 hidden md:block" />

        <div className="hidden md:flex items-center gap-1">
          <span className="text-[11px] text-content-tertiary uppercase tracking-wider font-medium mr-1">Zoom</span>
          <button
            onClick={zoomOut}
            disabled={pxPerDay <= MIN_PX_PER_DAY}
            className="w-6 h-6 flex items-center justify-center rounded text-sm font-bold text-content-secondary hover:bg-surface-hover disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="Reduzir zoom"
          >
            −
          </button>
          <button
            onClick={zoomReset}
            className="px-2 h-6 text-[11px] font-mono text-content-secondary hover:bg-surface-hover rounded transition-colors min-w-[42px] text-center"
            title="Resetar zoom"
          >
            {zoomPercent}%
          </button>
          <button
            onClick={zoomIn}
            disabled={pxPerDay >= MAX_PX_PER_DAY}
            className="w-6 h-6 flex items-center justify-center rounded text-sm font-bold text-content-secondary hover:bg-surface-hover disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="Aumentar zoom"
          >
            +
          </button>
          <button
            onClick={zoomFit}
            className="px-2 h-6 text-[11px] text-content-secondary hover:bg-surface-hover rounded transition-colors"
            title="Ajustar toda a timeline à tela"
          >
            Fit
          </button>
        </div>

        <span className="text-[10px] text-content-muted hidden xl:block">Ctrl+Scroll para zoom · Arraste para navegar</span>

        <div className="w-px h-4 bg-surface-alt mx-1 hidden md:block" />

        {/* Overview mode toggle */}
        <button
          onClick={() => setOverviewMode((v) => !v)}
          className={`hidden md:flex items-center gap-1.5 px-2 h-6 rounded text-[11px] font-medium transition-colors ${
            overviewMode
              ? "bg-brand-bg text-brand dark:shadow-brand-glow"
              : "text-content-secondary hover:bg-surface-hover"
          }`}
          title="Visão geral compacta de todos os eventos"
        >
          <svg viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3">
            <rect x="1" y="1" width="6" height="3" rx="0.5" />
            <rect x="9" y="1" width="6" height="3" rx="0.5" />
            <rect x="1" y="6.5" width="6" height="3" rx="0.5" />
            <rect x="9" y="6.5" width="6" height="3" rx="0.5" />
            <rect x="1" y="12" width="6" height="3" rx="0.5" />
            <rect x="9" y="12" width="6" height="3" rx="0.5" />
          </svg>
          Visão Geral
        </button>

        {/* Event count + clear */}
        <span className="text-[11px] text-content-tertiary ml-auto">
          {filteredEvents.length} de {allEvents.length} eventos
          {activeCount > 0 && (
            <button
              onClick={clearAll}
              className="ml-2 text-brand hover:text-brand-hover underline transition-colors"
            >
              limpar filtros
            </button>
          )}
        </span>

        <div className="relative hidden md:block">
          <button
            ref={settingsBtnRef}
            onClick={() => setSettingsOpen((o) => !o)}
            className={`w-7 h-7 flex items-center justify-center rounded-full transition-colors ${settingsOpen ? "bg-brand-bg text-brand dark:shadow-brand-glow" : "text-gray-400 hover:text-gray-700 dark:text-[#8896a8] dark:hover:text-[#b7ff00] hover:bg-surface-hover"
              }`}
            title="Configurações"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
              <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
            </svg>
          </button>
          <SettingsPanel
            open={settingsOpen}
            onClose={() => setSettingsOpen(false)}
            anchorRef={settingsBtnRef}
          />
        </div>

        {/* Dark mode toggle */}
        <DarkModeButton className="hidden md:flex w-7 h-7 items-center justify-center rounded-full text-gray-400 hover:text-gray-700 dark:text-[#8896a8] dark:hover:text-[#b7ff00] hover:bg-surface-hover transition-all" />
      </div>

      {isMobile === null ? (
        <div className="flex-1 min-h-0" />
      ) : isMobile ? (
        <div className="flex flex-1 min-h-0 min-w-0 w-full overflow-hidden">
          <MobileViews
            view={mobileView}
            onViewChange={setMobileView}
            events={filteredEvents}
            prices={prices}
            onEventClick={handleEventClick}
          />
        </div>
      ) : (
        <>
          {/* Chart */}
          {showChart && !overviewMode && (
            <div>
              <OilPriceChart
                prices={prices}
                scale={scale}
                scrollRef={chartScrollRef}
                onScroll={handleChartScroll}
                visibleRange={visibleRange}
              />
            </div>
          )}

          {/* Timeline */}
          {!overviewMode && (
            <div className="flex flex-1 min-h-0 min-w-0 w-full overflow-hidden">
              <Timeline
                events={filteredEvents}
                scale={scale}
                scrollRef={timelineScrollRef}
                onScroll={handleTimelineScroll}
                onEventClick={handleEventClick}
                onTypeFilter={toggleType}
              />
            </div>
          )}

          {/* Overview mode */}
          {overviewMode && (
            <div className="flex flex-1 min-h-0 min-w-0 w-full">
              <OverviewPanel events={filteredEvents} onEventClick={handleEventClick} />
            </div>
          )}
        </>
      )}

      <EventCard
        event={selectedEvent}
        onClose={() => {
          setSelectedEvent(null);
          setEventNavList(null);
        }}
        onPrev={handlePrevEvent}
        onNext={handleNextEvent}
        positionLabel={positionLabel}
      />
    </div>
  );
}
