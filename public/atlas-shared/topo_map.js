/* Módulo compartilhado Top-O-Map para todos os atlas MapLibre (Brasil, Rússia, Oriente Médio e futuros).
   Expõe window.AtlasTopo: injeta opções de fundo, camadas raster, controle de opacidade e créditos obrigatórios. */
(() => {
  "use strict";
  const MODES = ["flat", "relief", "topo-relief", "topo", "night"];
  const isTopo = m => m === "topo" || m === "topo-relief";
  const isFull = m => m === "topo";
  let prevBase = "flat";

  const CSS =
    "#topoAttr{position:absolute;left:10px;bottom:8px;z-index:6;display:flex;align-items:center;gap:7px;" +
    "max-width:min(540px,calc(100% - 20px));padding:3px 8px;border-radius:6px;" +
    "background:color-mix(in srgb,var(--card) 88%,transparent);backdrop-filter:blur(4px);" +
    "border:1px solid var(--line);font-size:10px;line-height:1.3;color:var(--mute)}" +
    "#topoAttr[hidden]{display:none!important}" +
    "#topoAttr .ta-logo{display:inline-flex;align-items:center;flex:none}" +
    "#topoAttr .ta-logo img{display:block;height:18px;width:auto}" +
    "#topoAttr a{color:inherit;text-decoration:underline;text-underline-offset:2px}" +
    "#topoSeg[hidden]{display:none!important}" +
    "body.mh .mzoom #topoQ{padding:0 4px;font-size:calc(11.5px*var(--fz))}" +
    "@media(max-width:700px){#topoAttr{bottom:42px;left:8px;max-width:calc(100% - 16px);font-size:9.5px}}";

  const ATTR_HTML =
    '<a class="ta-logo" href="https://top-o-map.com" target="_blank" rel="noopener noreferrer" title="Top-O-Map">' +
    '<img src="https://top-o-map.com/top-o-map.png" alt="Top-O-Map" height="18"></a>' +
    '<span class="ta-txt">Map data: &copy; <a href="https://openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors' +
    ' | Elevation: <a href="https://top-o-map.com/data-sources.html" target="_blank" rel="noopener noreferrer">Copernicus, Sonny</a>' +
    ' | Style: &copy; <a href="https://opentopomap.org" target="_blank" rel="noopener noreferrer">OpenTopoMap</a>' +
    ' (<a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer">CC-BY-SA</a>)' +
    ' | Provided by <a href="https://top-o-map.com" target="_blank" rel="noopener noreferrer">Top-O-Map</a>' +
    ' | <a href="https://top-o-map.com/terms" target="_blank" rel="noopener noreferrer">Terms of Use</a>' +
    ' | <a href="https://top-o-map.com/privacy" target="_blank" rel="noopener noreferrer">Privacy</a></span>';

  function ensureUI() {
    if (!document.getElementById("topoAttrCss")) {
      const st = document.createElement("style");
      st.id = "topoAttrCss";
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    const sel = document.getElementById("mlBaseSel");
    if (sel && !sel.querySelector('option[value="topo-relief"]')) {
      const refOpt = sel.querySelector('option[value="relief"]');
      const mk = (v, t) => {
        const o = document.createElement("option");
        o.value = v;
        o.textContent = t;
        return o;
      };
      const oRel = mk("topo-relief", "Topográfico — só relevo");
      const oFull = mk("topo", "Topográfico completo");
      if (refOpt && refOpt.nextSibling) {
        sel.insertBefore(oFull, refOpt.nextSibling);
        sel.insertBefore(oRel, oFull);
      } else {
        sel.appendChild(oRel);
        sel.appendChild(oFull);
      }
    }
    const pq = document.getElementById("projQ");
    if (pq && pq.parentNode && !document.getElementById("topoSeg")) {
      const seg = document.createElement("div");
      seg.className = "seg";
      seg.id = "topoSeg";
      seg.setAttribute("role", "group");
      seg.setAttribute("aria-label", "Mapa topográfico");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "topoQ";
      btn.textContent = "Topográfico";
      btn.title = "Ativar ou desativar relevo topográfico (Top-O-Map)";
      btn.setAttribute("aria-pressed", "false");
      btn.addEventListener("click", () => {
        const s = document.getElementById("mlBaseSel");
        if (!s) return;
        if (s.value === "topo-relief") {
          s.value = prevBase || "flat";
        } else {
          if (!isTopo(s.value)) prevBase = s.value || "flat";
          s.value = "topo-relief";
        }
        s.dispatchEvent(new Event("change", { bubbles: true }));
      });
      seg.appendChild(btn);
      if (pq.nextSibling) pq.parentNode.insertBefore(seg, pq.nextSibling);
      else pq.parentNode.appendChild(seg);
    }
    const mb = document.getElementById("mapbox");
    if (mb && !document.getElementById("topoAttr")) {
      const el = document.createElement("div");
      el.id = "topoAttr";
      el.hidden = true;
      el.setAttribute("aria-label", "Créditos do mapa topográfico");
      el.innerHTML = ATTR_HTML;
      const h3d = document.getElementById("hint3d");
      if (h3d && h3d.parentNode === mb) mb.insertBefore(el, h3d);
      else mb.appendChild(el);
    }
    const srcUl = document.querySelector("#popSrc ul");
    if (srcUl && !srcUl.querySelector('[data-topo-src]') && !srcUl.textContent.includes("Top-O-Map")) {
      const li = document.createElement("li");
      li.setAttribute("data-topo-src", "1");
      li.innerHTML =
        '<b>Fundo topográfico opcional:</b> <a href="https://top-o-map.com" target="_blank" rel="noopener noreferrer">Top-O-Map</a> ' +
        '(<a href="https://openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>, ' +
        '<a href="https://top-o-map.com/data-sources.html" target="_blank" rel="noopener noreferrer">Copernicus / Sonny</a>, estilo ' +
        '<a href="https://opentopomap.org" target="_blank" rel="noopener noreferrer">OpenTopoMap</a> CC-BY-SA).';
      srcUl.appendChild(li);
    }
  }

  function addLayers(map, topoAmt) {
    if (!map) return;
    if (!map.getSource("topo-rel")) {
      map.addSource("topo-rel", {
        type: "raster",
        tiles: ["https://tile.top-o-map.de/relief/{z}/{x}/{y}.png"],
        tileSize: 256,
        maxzoom: 12,
        attribution: "Top-O-Map",
      });
    }
    if (!map.getSource("topo-full")) {
      map.addSource("topo-full", {
        type: "raster",
        tiles: ["https://tile.top-o-map.com/{z}/{x}/{y}{ratio}.png"],
        tileSize: 256,
        maxzoom: 17,
        attribution: "Top-O-Map",
      });
    }
    const layers = (map.getStyle && map.getStyle().layers) || [];
    const idx = layers.findIndex(l => l.id === "ctry-f");
    const before = idx >= 0 && idx + 1 < layers.length ? layers[idx + 1].id : undefined;
    const op = typeof topoAmt === "number" ? topoAmt : 0.85;
    if (!map.getLayer("topo-rel-l")) {
      map.addLayer({ id: "topo-rel-l", type: "raster", source: "topo-rel", layout: { visibility: "none" }, paint: { "raster-opacity": op } }, before);
    }
    if (!map.getLayer("topo-full-l")) {
      map.addLayer({ id: "topo-full-l", type: "raster", source: "topo-full", layout: { visibility: "none" }, paint: { "raster-opacity": op } }, before);
    }
  }

  function apply(map, opts) {
    const o = opts || {};
    const bm = o.baseMode || "flat";
    const tp = bm === "topo";
    const tr = bm === "topo-relief";
    const anyT = tp || tr;
    const op = typeof o.topoAmt === "number" ? o.topoAmt : 0.85;
    const dk = !!o.dark;
    const vis = (id, show) => map && map.getLayer(id) && map.setLayoutProperty(id, "visibility", show ? "visible" : "none");
    const set = (id, p, v) => map && map.getLayer(id) && map.setPaintProperty(id, p, v);

    vis("topo-rel-l", tr);
    vis("topo-full-l", tp);
    set("ctry-f", "fill-opacity", anyT ? 0 : 1);
    set("h-mask", "fill-opacity", anyT ? 0 : 1);
    set("ctry-l", "line-opacity", tp ? 0.75 : 1);
    if (o.focusLayer) set(o.focusLayer, "fill-opacity", anyT ? 0.45 : 1);
    ["topo-rel-l", "topo-full-l"].forEach(id => {
      set(id, "raster-opacity", op);
      set(id, "raster-brightness-max", dk ? 0.78 : 1);
      set(id, "raster-contrast", dk ? 0.08 : 0);
    });

    const ta = document.getElementById("topoAttr");
    if (ta) ta.hidden = !o.on || !anyT;
    const ts = document.getElementById("topoSeg");
    if (ts) ts.hidden = !o.on;
    const tq = document.getElementById("topoQ");
    if (tq) {
      tq.classList.toggle("on", tr);
      tq.setAttribute("aria-pressed", String(tr));
    }
    if (!anyT) prevBase = bm;
    const bn = document.getElementById("mlBaseNote");
    if (bn) {
      bn.textContent = tp
        ? o.mode === "h"
          ? "Top-O-Map completo (gratuito, com marcas d\u2019água). Fronteiras e nomes atuais aparecem no fundo mesmo em anos históricos."
          : "Top-O-Map completo (gratuito, pode exibir marcas d\u2019água). Nomes de países do atlas ficam ocultos para evitar sobreposição."
        : tr
          ? "Top-O-Map só relevo (Copernicus 30 m, sem rótulos — compatível com fronteiras históricas)."
          : "";
    }
    return { tp, tr, anyT };
  }

  function syncSlider(baseMode, relAmt, topoAmt) {
    const r = document.getElementById("mlRelRow");
    if (!r) return;
    const anyT = isTopo(baseMode);
    r.hidden = baseMode !== "relief" && !anyT;
    const sp = r.querySelector("label>span");
    const rr = document.getElementById("mlRelAmt");
    const rv = document.getElementById("mlRelV");
    if (sp) sp.textContent = anyT ? "Opacidade" : "Relevo";
    const v = Math.round((anyT ? topoAmt : relAmt) * 100);
    if (rr) rr.value = v;
    if (rv) rv.textContent = v + "%";
  }

  function hideUI() {
    const ta = document.getElementById("topoAttr");
    if (ta) ta.hidden = true;
    const ts = document.getElementById("topoSeg");
    if (ts) ts.hidden = true;
  }

  window.AtlasTopo = { MODES, isTopo, isFull, ensureUI, addLayers, apply, syncSlider, hideUI };
})();
