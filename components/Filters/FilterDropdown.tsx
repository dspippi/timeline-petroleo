"use client";

import { memo, useState, useRef, useEffect, useMemo } from "react";

interface Option {
  value: string;
  label: string;
  color?: string;
}

interface Props {
  label: string;
  options: Option[];
  selected: Set<string>;
  onToggle: (value: string) => void;
  onClear: () => void;
}

function normalize(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export const FilterDropdown = memo(function FilterDropdown({
  label,
  options,
  selected,
  onToggle,
  onClear,
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const count = selected.size;

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const onPointerDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const filteredOptions = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return options;
    return options.filter((opt) => normalize(opt.label).includes(q));
  }, [options, query]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`flex items-center gap-1 min-h-[34px] px-2.5 py-1.5 text-xs md:min-h-0 md:px-2 md:py-1 md:text-[11px] rounded border transition-colors whitespace-nowrap ${
          count > 0
            ? "border-amber-400 bg-amber-50 text-amber-700 dark:border-[#b7ff00] dark:bg-[rgba(183,255,0,0.09)] dark:text-[#d8ff66] dark:shadow-brand-glow"
            : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:text-gray-800 dark:border-[#2a3948] dark:bg-[#071018] dark:text-[#dce8e1] dark:hover:border-[#b7ff00] dark:hover:text-[#f2f7f4]"
        }`}
      >
        <span className="font-medium">{label}</span>
        {count > 0 && (
          <span className="bg-amber-500 dark:bg-[#b7ff00] text-white dark:text-[#061018] text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-bold leading-none shrink-0">
            {count}
          </span>
        )}
        <svg
          className={`w-3 h-3 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 bg-black/40 z-40 md:hidden"
            onClick={() => setOpen(false)}
          />
          <div className="fixed inset-x-0 bottom-0 z-50 rounded-t-2xl max-h-[72dvh] flex flex-col bg-surface border-t md:border border-gray-200 dark:border-[#2a3948] shadow-2xl md:shadow-lg pb-[env(safe-area-inset-bottom)] md:pb-0 md:absolute md:inset-auto md:top-full md:left-0 md:mt-1 md:rounded md:min-w-[180px] md:max-h-[280px] dark:md:shadow-[0_12px_36px_rgba(0,0,0,0.42),0_0_0_1px_rgba(183,255,0,0.06)]">
            <div className="flex md:hidden items-center justify-between px-4 py-3 border-b border-line shrink-0">
              <span className="text-sm font-bold text-content-primary">{label}</span>
              <div className="flex items-center gap-3">
                {count > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onClear();
                      setOpen(false);
                    }}
                    className="text-xs font-medium text-content-tertiary hover:text-content-primary"
                  >
                    Limpar
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="text-xs font-semibold text-brand px-2 py-1 rounded-md"
                >
                  Concluir
                </button>
              </div>
            </div>

            {options.length > 8 && (
              <div className="p-2 border-b border-line shrink-0">
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar..."
                  className="w-full rounded-md border border-line-strong bg-app px-2.5 py-1.5 text-sm md:text-xs text-content-primary placeholder:text-content-muted focus:outline-none focus:border-brand"
                />
              </div>
            )}

            {count > 0 && (
              <button
                type="button"
                onClick={() => {
                  onClear();
                  setOpen(false);
                }}
                className="hidden md:block w-full text-left px-3 py-1.5 text-[11px] text-brand hover:bg-amber-50 dark:hover:bg-[rgba(183,255,0,0.08)] border-b border-gray-100 dark:border-[#1d2a36] font-medium shrink-0"
              >
                Limpar seleção
              </button>
            )}

            <div className="overflow-y-auto flex-1 min-h-0">
              {filteredOptions.length === 0 ? (
                <div className="px-4 py-4 text-center text-xs text-content-muted">
                  Nenhuma opção encontrada
                </div>
              ) : (
                filteredOptions.map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-center gap-2.5 md:gap-2 px-4 py-2.5 md:px-3 md:py-1.5 hover:bg-gray-50 dark:hover:bg-[#0d1823] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selected.has(opt.value)}
                      onChange={() => onToggle(opt.value)}
                      className="w-4 h-4 md:w-3 md:h-3 accent-brand shrink-0"
                    />
                    {opt.color && (
                      <span
                        className="w-2.5 h-2.5 md:w-2 md:h-2 rounded-sm shrink-0"
                        style={{ backgroundColor: opt.color }}
                      />
                    )}
                    <span className="text-sm md:text-[11px] text-gray-700 dark:text-[#dce8e1] truncate">
                      {opt.label}
                    </span>
                  </label>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
});
