"use client";

import { useEffect, useRef, useState } from "react";

const PREFIX = process.env.NEXT_PUBLIC_BASE_PATH || "";
const DESKTOP_BASE = `${PREFIX}/atlas-russia/index.html`;
const MOBILE_BASE = `${PREFIX}/atlas-russia-mobile/index.html`;
const VALID_HASH = /^(?:#[\w-]+-\d+)?$/;

/**
 * Atlas da Rússia em iframe, com links diretos por capítulo e passo (#c3-2)
 * e roteamento automático para a versão celular em telas estreitas (≤ 700 px).
 */
export default function RussiaFrame() {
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
      setSrc(MOBILE_BASE + safeHash);
    } else {
      setSrc(DESKTOP_BASE + safeHash);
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

  if (!src) return null;
  return (
    <iframe
      ref={ref}
      src={src}
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        border: "none",
      }}
      title="Atlas geopolítico da Rússia"
    />
  );
}
