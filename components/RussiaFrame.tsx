"use client";

import { useEffect, useRef, useState } from "react";

const BASE = "/atlas-russia/index.html";

/**
 * Atlas da Rússia em iframe, com links diretos por capítulo e passo (#c3-2).
 * O atlas avisa cada passo por postMessage; aqui o endereço da página é atualizado
 * (e o botão Voltar do navegador devolve o endereço ao atlas).
 */
export default function RussiaFrame() {
  const ref = useRef<HTMLIFrameElement>(null);
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    // abre direto no passo pedido pelo endereço
    setSrc(BASE + window.location.hash);

    function onMessage(e: MessageEvent) {
      if (e.origin !== window.location.origin) return;
      if (e.source !== ref.current?.contentWindow) return;
      const d = e.data as { atlas?: string; h?: string } | null;
      if (!d || d.atlas !== "hash" || typeof d.h !== "string") return;
      if (d.h === window.location.hash) return;
      const url = window.location.pathname + window.location.search + d.h;
      window.history.pushState(null, "", url);
    }
    function onPop() {
      ref.current?.contentWindow?.postMessage(
        { atlas: "goto", h: window.location.hash },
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
