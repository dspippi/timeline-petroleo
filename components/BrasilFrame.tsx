"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const PREFIX = process.env.NEXT_PUBLIC_BASE_PATH || "";
const DESKTOP_BASE = `${PREFIX}/atlas-brasil/index.html`;
const MOBILE_BASE = `${PREFIX}/atlas-brasil-mobile/index.html`;
const VALID_HASH = /^(?:#[\w-]+-\d+)?$/;

/**
 * Atlas do Brasil em iframe, com links diretos por capítulo e passo (#c1-2)
 * e roteamento automático para a versão celular em telas estreitas (≤ 700 px).
 */
export default function BrasilFrame() {
  const ref = useRef<HTMLIFrameElement>(null);
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const forceDesktop = params.get("desktop") === "1";
    const isNarrow = window.matchMedia(
      "(max-width: 700px), ((pointer: coarse) and (max-height: 520px))"
    ).matches;
    const rawHash = window.location.hash;
    const safeHash = VALID_HASH.test(rawHash) ? rawHash : "";

    if (isNarrow && !forceDesktop) {
      setSrc(`${MOBILE_BASE}?embed=1${safeHash}`);
    } else {
      setSrc(`${DESKTOP_BASE}?embed=1${safeHash}`);
    }

    function onMessage(e: MessageEvent) {
      if (e.origin !== window.location.origin) return;
      if (e.source !== ref.current?.contentWindow) return;
      const d = e.data as { atlas?: string; h?: string } | null;
      if (!d || d.atlas !== "hash" || typeof d.h !== "string") return;
      if (!VALID_HASH.test(d.h)) return;
      if (d.h === window.location.hash) return;
      const url = window.location.pathname + window.location.search + d.h;
      window.history.pushState(null, "", url);
    }

    function onPop() {
      const h = VALID_HASH.test(window.location.hash) ? window.location.hash : "";
      ref.current?.contentWindow?.postMessage(
        { atlas: "goto", h },
        window.location.origin,
      );
    }

    window.addEventListener("message", onMessage);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("message", onMessage);
      window.removeEventListener("popstate", onPop);
    };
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
          Atlas Geopolítico do Brasil
        </span>
      </div>
      {src ? (
        <iframe
          ref={ref}
          src={src}
          className="flex-1 min-h-0 w-full border-0"
          title="Atlas geopolítico do Brasil"
        />
      ) : (
        <div className="flex-1 min-h-0" />
      )}
    </div>
  );
}
