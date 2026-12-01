"use client";

import { useSettings, useDarkMode } from "@/context/SettingsContext";

interface Props {
  className?: string;
}

export function DarkModeButton({ className }: Props) {
  const { updateSettings } = useSettings();
  const darkMode = useDarkMode();
  const label = darkMode ? "Modo claro" : "Modo noturno";

  return (
    <button
      type="button"
      onClick={() => updateSettings({ darkMode: !darkMode })}
      className={
        className ??
        "min-w-[36px] min-h-[36px] md:min-w-0 md:min-h-0 md:w-7 md:h-7 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-700 dark:text-[#8896a8] dark:hover:text-[#b7ff00] hover:bg-surface-hover transition-all"
      }
      title={label}
      aria-label={label}
    >
      {darkMode ? (
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>
      ) : (
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </button>
  );
}
