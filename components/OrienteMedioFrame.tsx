"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const PREFIX = process.env.NEXT_PUBLIC_BASE_PATH || "";
const BASE = `${PREFIX}/atlas-oriente-medio/index.html`;

/** Atlas do Oriente Médio em iframe; repassa o país em foco e o ano (?pais=ir&ano=1979). */
export default function OrienteMedioFrame() {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    q.set("embed", "1"); // o frame já mostra a barra com "Início"
    setSrc(`${BASE}?${q}`);
  }, []);

  return (
    <div className="flex flex-col h-[100dvh] w-full overflow-hidden bg-app">
      <div className="shrink-0 h-9 px-3 border-b border-line bg-surface flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-content-secondary hover:text-content-primary transition-colors"
        >
          <span aria-hidden="true">←</span>
          <span>Início</span>
        </Link>
        <span className="text-[11px] font-medium uppercase tracking-wider text-content-tertiary truncate">
          Atlas Geopolítico do Oriente Médio
        </span>
      </div>
      {src ? (
        <iframe
          src={src}
          className="flex-1 min-h-0 w-full border-0"
          title="Atlas geopolítico do Oriente Médio"
        />
      ) : (
        <div className="flex-1 min-h-0" />
      )}
    </div>
  );
}
