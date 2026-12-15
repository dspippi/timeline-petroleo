"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const VALID_HASH = /^(?:#[\w-]+-\d+)?$/;

const ALLOWED_NAV = new Set(["/", "/geografico", "/mundo", "/brasil", "/russia", "/oriente-medio", "/eua", "/timeline"]);

const SWITCHER_ROUTES = [
  { href: "/geografico", label: "Atlas Geográfico" },
  { href: "/mundo", label: "Mapa Mundial" },
  { href: "/brasil", label: "Brasil" },
  { href: "/russia", label: "Rússia" },
  { href: "/oriente-medio", label: "Oriente Médio" },
  { href: "/eua", label: "Estados Unidos" },
  { href: "/timeline", label: "Linha do Tempo" },
] as const;

export interface AtlasFrameProps {
  slug: "geografico" | "mundo" | "brasil" | "russia" | "oriente-medio" | "eua";
  title: string;
  desktopBase: string;
  mobileBase?: string;
  forwardQuery?: boolean;
}

/**
 * Shell unificado em iframe para os atlas interativos:
 * - roteamento automático para versão mobile em telas estreitas (salvo ?desktop=1)
 * - sincronização bidirecional de hash (#cap-passo) via postMessage / popstate
 * - barra superior com retorno ao início e seletor rápido entre estudos
 */
export default function AtlasFrame({
  slug,
  title,
  desktopBase,
  mobileBase,
  forwardQuery = false,
}: AtlasFrameProps) {
  const router = useRouter();
  const ref = useRef<HTMLIFrameElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [isMobileView, setIsMobileView] = useState(false);

  useEffect(() => {
    const currentParams = new URLSearchParams(window.location.search);
    const forceDesktop = currentParams.get("desktop") === "1";
    const isNarrow = window.matchMedia(
      "(max-width: 700px), ((pointer: coarse) and (max-height: 520px))"
    ).matches;

    const useMobile = Boolean(mobileBase && isNarrow && !forceDesktop);
    setIsMobileView(useMobile);
    const base = useMobile && mobileBase ? mobileBase : desktopBase;

    const query = forwardQuery
      ? new URLSearchParams(window.location.search)
      : new URLSearchParams();
    query.set("embed", "1");

    const rawHash = window.location.hash;
    const safeHash = VALID_HASH.test(rawHash) ? rawHash : "";

    setSrc(`${base}?${query.toString()}${safeHash}`);

    function onMessage(e: MessageEvent) {
      if (e.origin !== window.location.origin) return;
      if (e.source !== ref.current?.contentWindow) return;
      const d = e.data as { atlas?: string; h?: string; href?: string } | null;
      if (!d) return;
      if (d.atlas === "nav" && typeof d.href === "string" && ALLOWED_NAV.has(d.href)) {
        router.push(d.href);
        return;
      }
      if (d.atlas !== "hash" || typeof d.h !== "string") return;
      if (!VALID_HASH.test(d.h)) return;
      if (d.h === window.location.hash) return;
      const url = window.location.pathname + window.location.search + d.h;
      window.history.pushState(null, "", url);
    }

    function onPop() {
      const h = VALID_HASH.test(window.location.hash) ? window.location.hash : "";
      ref.current?.contentWindow?.postMessage(
        { atlas: "goto", h },
        window.location.origin
      );
    }

    window.addEventListener("message", onMessage);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("message", onMessage);
      window.removeEventListener("popstate", onPop);
    };
  }, [desktopBase, mobileBase, forwardQuery, router]);

  const currentRoute = `/${slug}`;

  return (
    <div className="flex flex-col h-[100dvh] w-full overflow-hidden bg-app">
      {isMobileView && (
        <div className="shrink-0 h-9 px-3 border-b border-line bg-surface flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-content-secondary hover:text-content-primary transition-colors whitespace-nowrap"
            >
              <span aria-hidden="true">←</span>
              <span>Início</span>
            </Link>
            <span aria-hidden="true" className="text-line select-none">
              |
            </span>
            <select
              aria-label="Trocar de atlas"
              value={currentRoute}
              onChange={(e) => {
                const target = e.target.value;
                if (target && target !== currentRoute) {
                  router.push(target);
                }
              }}
              className="h-6 px-2 text-xs font-medium rounded border border-line bg-app text-content-secondary hover:text-content-primary focus:outline-none focus:ring-1 focus:ring-content-tertiary cursor-pointer"
            >
              {SWITCHER_ROUTES.map((item) => (
                <option key={item.href} value={item.href}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <span className="text-[11px] font-medium uppercase tracking-wider text-content-tertiary truncate">
            {title}
          </span>
        </div>
      )}
      {src ? (
        <iframe
          ref={ref}
          src={src}
          className="flex-1 min-h-0 w-full border-0"
          title={title}
        />
      ) : (
        <div className="flex-1 min-h-0" />
      )}
    </div>
  );
}
