"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { OilEvent } from "@/types";
import { formatEventDate, isBrasil } from "@/lib/utils";
import { useCategories } from "@/context/CategoriesContext";

interface Props {
  event: OilEvent | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  positionLabel?: string;
}

export function EventCard({ event, onClose, onPrev, onNext, positionLabel }: Props) {
  const { getColor, getLabel } = useCategories();

  useEffect(() => {
    if (!event) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onPrev?.();
      else if (e.key === "ArrowRight") onNext?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [event, onClose, onPrev, onNext]);

  return (
    <AnimatePresence>
      {event && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-black/30 dark:bg-black/60 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          <motion.div
            key="card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-card-title"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50 flex flex-col bg-surface border-0 shadow-2xl md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[500px] md:max-w-[92vw] md:max-h-[90vh] md:rounded-2xl md:border md:border-line-strong dark:shadow-[0_24px_70px_rgba(0,0,0,0.62),0_0_32px_rgba(183,255,0,0.08)]"
          >
            {/* Top accent */}
            <div
              className="h-1 w-full shrink-0 md:rounded-t-2xl"
              style={{ backgroundColor: getColor(event.type) }}
            />

            <div className="flex-1 overflow-y-auto px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-6 md:p-6">
              {/* Header */}
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex flex-wrap gap-1.5">
                  <span
                    className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: getColor(event.type) + "18",
                      color: getColor(event.type),
                      border: `1px solid ${getColor(event.type)}44`,
                    }}
                  >
                    {getLabel(event.type)}
                  </span>
                  <span className="text-[11px] text-content-tertiary px-2 py-0.5 rounded-full border border-gray-200 dark:border-[#2a3948]">
                    {event.region}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fechar"
                  className="shrink-0 w-10 h-10 md:w-8 md:h-8 flex items-center justify-center rounded-full text-content-tertiary hover:text-brand hover:bg-gray-100 dark:hover:bg-[rgba(183,255,0,0.09)] transition-all text-xl md:text-lg leading-none"
                >
                  ×
                </button>
              </div>

              {/* Title */}
              <h2
                id="event-card-title"
                className={`text-xl font-bold leading-tight mb-2 ${
                  isBrasil(event.country) ? "text-brand-hover" : "text-content-primary"
                }`}
              >
                {event.title}
              </h2>

              {/* Meta */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-4 text-sm text-content-tertiary">
                <span>{formatEventDate(event.start_date, event.end_date)}</span>
                <span className="w-px h-3 bg-gray-200 dark:bg-[#2a3948]" />
                <span className={isBrasil(event.country) ? "text-brand-hover font-medium" : ""}>
                  {event.country}
                </span>
                {event.company && (
                  <>
                    <span className="w-px h-3 bg-gray-200 dark:bg-[#2a3948]" />
                    <span className="text-content-tertiary">{event.company}</span>
                  </>
                )}
              </div>

              {/* Description */}
              <p className="text-sm text-gray-600 dark:text-[#a8b4c2] leading-relaxed mb-5">
                {event.description}
              </p>

              {/* Wikipedia link */}
              {event.wikipedia && (
                <a
                  href={event.wikipedia}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-blue-600 dark:text-[#7fb3ff] hover:text-blue-800 dark:hover:text-[#b7ff00] transition-colors group"
                >
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                    <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
                  </svg>
                  Saber mais
                </a>
              )}
            </div>

            {(onPrev || onNext) && (
              <div className="shrink-0 flex items-center justify-between gap-2 px-4 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:py-3 border-t border-line bg-surface md:rounded-b-2xl">
                <button
                  type="button"
                  onClick={onPrev}
                  disabled={!onPrev}
                  className="min-h-[44px] px-3 rounded-lg border border-line text-xs font-semibold text-content-secondary hover:bg-surface-hover disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                >
                  ← Anterior
                </button>
                {positionLabel && (
                  <span className="text-[11px] font-mono text-content-tertiary">
                    {positionLabel}
                  </span>
                )}
                <button
                  type="button"
                  onClick={onNext}
                  disabled={!onNext}
                  className="min-h-[44px] px-3 rounded-lg border border-line text-xs font-semibold text-content-secondary hover:bg-surface-hover disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                >
                  Próximo →
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
