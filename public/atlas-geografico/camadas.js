/* Atlas Geográfico — camadas da Terra e da sociedade (window.GeoCamadas)
   Placas tectônicas, terremotos, vulcões, geleiras, portos e cidades.
   Dados em camadas_data.js (gerado por scripts/geografico-build/camadas.mjs), carregado só quando a primeira camada é ligada.
   Independente do ml.js: usa o mapa em window.__geoMap e se refaz sozinho quando o estilo é recarregado. */
(function () {
  "use strict";
  const FONT = ["NotoSans-Regular"];
  const ESTADO = { on: {}, magMin: 6.5 };
  let map = null;
  let dados = null;
  let carregando = null;
  let tip = null;
  const CATALOGO = [
    { id: "placas", nome: "Placas tectônicas", nota: "Limites do modelo PB2002; vermelho = subducção" },
    { id: "terremotos", nome: "Terremotos (M ≥ 6,5, 1900–hoje)", nota: "Tamanho = magnitude; cor = profundidade" },
    { id: "vulcoes", nome: "Vulcões do Holoceno", nota: "Ativos ou com erupção nos últimos 11.700 anos" },
    { id: "gelo", nome: "Geleiras e mantos de gelo", nota: "Natural Earth 50m" },
    { id: "portos", nome: "Portos principais", nota: "Natural Earth 10m" },
    { id: "cidades", nome: "Cidades com 1 milhão ou mais", nota: "População urbana (Natural Earth)" },
  ];
  const IDS = {
    placas: ["cam-placas-l"],
    terremotos: ["cam-quake"],
    vulcoes: ["cam-volc", "cam-volc-t"],
    gelo: ["cam-gelo", "cam-gelo-l"],
    portos: ["cam-porto", "cam-porto-t"],
    cidades: ["cam-cid", "cam-cid-t"],
  };

  function carregar() {
    if (dados) return Promise.resolve(dados);
    if (carregando) return carregando;
    carregando = new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "camadas_data.js?v=1";
      s.onload = () => { dados = window.GEO_CAMADAS; res(dados); };
      s.onerror = () => { carregando = null; rej(new Error("camadas_data.js")); };
      document.head.appendChild(s);
    });
    return carregando;
  }

  const fc = (feats) => ({ type: "FeatureCollection", features: feats });
  const pt = (c, p) => ({ type: "Feature", geometry: { type: "Point", coordinates: c }, properties: p });

  function fonte(id, data) {
    const src = map.getSource(id);
    if (src) src.setData(data);
    else map.addSource(id, { type: "geojson", data });
  }

  function montar(id) {
    if (!map || !dados) return;
    const D = dados;
    if (id === "placas" && !map.getLayer("cam-placas-l")) {
      fonte("cam-placas", fc(D.placas.map((p) => ({ type: "Feature", geometry: { type: "LineString", coordinates: p.c }, properties: { n: p.n, t: p.t } }))));
      map.addLayer({
        id: "cam-placas-l", type: "line", source: "cam-placas",
        paint: {
          "line-color": ["case", ["==", ["get", "t"], 1], "#d62828", "#f77f00"],
          "line-width": ["interpolate", ["linear"], ["zoom"], 1, 1.2, 6, 2.6],
          "line-opacity": 0.9,
        },
      });
    }
    if (id === "terremotos" && !map.getLayer("cam-quake")) {
      fonte("cam-quake", fc(D.quakes.map((q) => pt([q[0], q[1]], { m: q[2], a: q[3], d: q[4] }))));
      map.addLayer({
        id: "cam-quake", type: "circle", source: "cam-quake",
        filter: [">=", ["get", "m"], ESTADO.magMin],
        paint: {
          "circle-radius": ["interpolate", ["exponential", 1.9], ["get", "m"], 6.5, 2.2, 7.5, 5, 9.5, 20],
          "circle-color": ["step", ["get", "d"], "#e63946", 70, "#f4a261", 300, "#2a9d8f", 700, "#3a0ca3"],
          "circle-opacity": 0.62,
          "circle-stroke-color": "rgba(255,255,255,0.85)",
          "circle-stroke-width": 0.5,
        },
      });
    }
    if (id === "vulcoes" && !map.getLayer("cam-volc")) {
      fonte("cam-volc", fc(D.volc.map((v) => pt([v[0], v[1]], { n: v[2], p: v[3], t: v[4], u: v[5], e: v[6] }))));
      map.addLayer({
        id: "cam-volc", type: "circle", source: "cam-volc",
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 1, 2.4, 6, 5],
          "circle-color": "#ff4d00", "circle-stroke-color": "#fff", "circle-stroke-width": 1, "circle-opacity": 0.92,
        },
      });
      map.addLayer({
        id: "cam-volc-t", type: "symbol", source: "cam-volc", minzoom: 5.2,
        layout: { "text-field": ["get", "n"], "text-font": FONT, "text-size": 10.5, "text-offset": [0, 0.9], "text-anchor": "top", "text-optional": true },
        paint: { "text-color": "#8a2300", "text-halo-color": "rgba(255,255,255,0.95)", "text-halo-width": 1.6 },
      });
    }
    if (id === "gelo" && !map.getLayer("cam-gelo")) {
      fonte("cam-gelo", fc(D.gelo.map((g) => ({ type: "Feature", geometry: g, properties: {} }))));
      map.addLayer({ id: "cam-gelo", type: "fill", source: "cam-gelo", paint: { "fill-color": "#e8f6ff", "fill-opacity": 0.92 } });
      map.addLayer({ id: "cam-gelo-l", type: "line", source: "cam-gelo", paint: { "line-color": "#5fa8d3", "line-width": 0.8 } });
    }
    if (id === "portos" && !map.getLayer("cam-porto")) {
      fonte("cam-porto", fc(D.portos.map((p) => pt([p[0], p[1]], { n: p[2] }))));
      map.addLayer({
        id: "cam-porto", type: "circle", source: "cam-porto",
        paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 1, 1.8, 7, 4.5], "circle-color": "#0b3d91", "circle-stroke-color": "#fff", "circle-stroke-width": 1 },
      });
      map.addLayer({
        id: "cam-porto-t", type: "symbol", source: "cam-porto", minzoom: 5,
        layout: { "text-field": ["get", "n"], "text-font": FONT, "text-size": 10, "text-offset": [0, 0.8], "text-anchor": "top", "text-optional": true },
        paint: { "text-color": "#0b3d91", "text-halo-color": "rgba(255,255,255,0.95)", "text-halo-width": 1.5 },
      });
    }
    if (id === "cidades" && !map.getLayer("cam-cid")) {
      fonte("cam-cid", fc(D.cidades.map((c) => pt([c[0], c[1]], { n: c[2], p: c[3], h: c[4] }))));
      map.addLayer({
        id: "cam-cid", type: "circle", source: "cam-cid",
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["get", "h"], 1e6, 2.6, 5e6, 5.5, 3e7, 12],
          "circle-color": "#ffb703", "circle-opacity": 0.78, "circle-stroke-color": "#7a4b00", "circle-stroke-width": 0.8,
        },
      });
      map.addLayer({
        id: "cam-cid-t", type: "symbol", source: "cam-cid", minzoom: 3.4,
        layout: { "text-field": ["get", "n"], "text-font": FONT, "text-size": 10.5, "text-offset": [0, 0.9], "text-anchor": "top", "text-optional": true },
        paint: { "text-color": "#4a2f00", "text-halo-color": "rgba(255,255,255,0.95)", "text-halo-width": 1.6 },
      });
    }
  }

  function aplicarVis() {
    if (!map || !map.getStyle()) return;
    for (const c of CATALOGO) {
      for (const lid of IDS[c.id]) {
        if (map.getLayer(lid)) map.setLayoutProperty(lid, "visibility", ESTADO.on[c.id] ? "visible" : "none");
      }
    }
    if (map.getLayer("cam-quake")) map.setFilter("cam-quake", [">=", ["get", "m"], ESTADO.magMin]);
  }

  async function refazer() {
    if (!map) return;
    const ligados = CATALOGO.filter((c) => ESTADO.on[c.id]);
    if (!ligados.length) return;
    try { await carregar(); } catch { return; }
    for (const c of ligados) montar(c.id);
    aplicarVis();
  }

  function dica(e) {
    if (!tip) {
      tip = document.createElement("div");
      tip.id = "camTip";
      tip.hidden = true;
      (document.getElementById("mapWrap") || document.body).appendChild(tip);
    }
    const f = e.features && e.features[0];
    if (!f) { tip.hidden = true; map.getCanvas().style.cursor = ""; return; }
    const p = f.properties;
    const nf = (v) => Number(v).toLocaleString("pt-BR");
    let h = "";
    if (f.layer.id === "cam-quake") h = `<b>Terremoto M ${String(p.m).replace(".", ",")}</b><br>${p.a} · profundidade ${nf(p.d)} km`;
    else if (f.layer.id === "cam-volc") {
      const u = p.u === "null" || p.u === null || p.u === undefined ? "data desconhecida" : Number(p.u) < 0 ? `${nf(-p.u)} a.C.` : String(p.u);
      h = `<b>${p.n}</b><br>${p.p} · ${p.t}${p.e && p.e !== "null" ? ` · ${nf(p.e)} m` : ""}<br>Última erupção: ${u}`;
    } else if (f.layer.id === "cam-porto") h = `<b>Porto de ${p.n}</b>`;
    else if (f.layer.id === "cam-cid") h = `<b>${p.n}</b><br>${p.p} · ${nf(p.h)} hab.`;
    else if (f.layer.id === "cam-placas-l") h = `<b>Limite de placas ${p.n}</b><br>${Number(p.t) === 1 ? "Subducção" : "Divergente, transformante ou convergente (sem subducção)"}`;
    else { tip.hidden = true; return; }
    tip.innerHTML = h;
    tip.hidden = false;
    map.getCanvas().style.cursor = "pointer";
    const r = map.getCanvas().getBoundingClientRect();
    const w = (document.getElementById("mapWrap") || document.body).getBoundingClientRect();
    tip.style.left = Math.min(e.point.x + r.left - w.left + 14, w.width - 230) + "px";
    tip.style.top = Math.max(e.point.y + r.top - w.top - 8, 4) + "px";
  }

  const CAMADAS_HOVER = ["cam-quake", "cam-volc", "cam-porto", "cam-cid", "cam-placas-l"];

  window.GeoCamadas = {
    CATALOGO,
    FONTES: () => (dados ? dados.fonte : null),
    estado: () => ESTADO,
    ativas: () => CATALOGO.filter((c) => ESTADO.on[c.id]).map((c) => c.id),
    init(m, salvo) {
      map = m;
      if (salvo && typeof salvo === "object") {
        Object.assign(ESTADO.on, salvo.on || {});
        if (salvo.magMin) ESTADO.magMin = salvo.magMin;
      }
      map.on("style.load", refazer);
      map.on("mousemove", (e) => {
        const camadas = CAMADAS_HOVER.filter((l) => map.getLayer(l) && map.getLayoutProperty(l, "visibility") !== "none");
        if (!camadas.length) { if (tip) tip.hidden = true; return; }
        const box = [[e.point.x - 6, e.point.y - 6], [e.point.x + 6, e.point.y + 6]];
        e.features = map.queryRenderedFeatures(box, { layers: camadas });
        dica(e);
      });
      map.on("mouseout", () => { if (tip) tip.hidden = true; });
      return refazer();
    },
    async set(id, on) {
      ESTADO.on[id] = !!on;
      if (on) {
        await carregar();
        montar(id);
      }
      aplicarVis();
    },
    setMagMin(v) {
      ESTADO.magMin = Number(v);
      aplicarVis();
    },
    exportar: () => ({ on: { ...ESTADO.on }, magMin: ESTADO.magMin }),
  };
})();
