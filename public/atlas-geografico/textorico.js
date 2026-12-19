/* Texto rico dos capítulos: nomes de lugares clicáveis e mensagens-chave em negrito.
   - Negrito: o texto-fonte marca o trecho com **dois asteriscos**.
   - Lugares: um índice nome -> coordenadas é montado dos marcadores das paradas,
     de GEO_DATA (picos, cordilheiras, rios, estreitos, mares, regiões físicas) e dos países do mapa.
     A primeira menção de cada nome em um parágrafo vira um botão (.loc) que leva o mapa ao local. */
(function (global) {
  "use strict";

  const ZOOM_MARCADOR = { capital: 6, point: 5, barrier: 4.6, choke: 5.2 };
  const PREFIXOS = /^(?:Rio|Montes|Monte|Montanhas|Mar|Oceano|Lago|Ilhas|Estreito (?:de|do|da)|Canal (?:de|do|da)|Cordilheira (?:dos|do|da)|Planalto (?:de|do|da)|Deserto (?:de|do|da)|Golfo (?:de|do|da)|Península (?:de|do|da)|Ilha (?:de|do|da)|Arco (?:dos|do|da)|Porto (?:de|do|da)|Passo (?:de|do|da)|Vale (?:de|do|da)) /;
  const MIN = 4;

  let cache = null;

  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  const maiuscula = (s) => /^\p{Lu}/u.test(s);
  const ok = (c) => Array.isArray(c) && c.length === 2 && Number.isFinite(c[0]) && Number.isFinite(c[1]);

  function variantes(nome) {
    const out = new Set();
    const base = nome.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
    const parte = (t) => {
      if (!t) return;
      out.add(t);
      const m = PREFIXOS.exec(t);
      if (m) out.add(t.slice(m[0].length));
      if (/^Oceano (?:Atlântico|Pacífico) (?:Norte|Sul)$/.test(t)) out.add(t.split(" ")[1]);
    };
    parte(base);
    if (base.includes(", ")) parte(base.split(", ")[0]);
    // "Tigre e Eufrates", "Rio Obi-Irtich": cada parte com inicial maiúscula vira entrada própria
    const pedacos = base.split(/ e |-/);
    if (pedacos.length > 1 && pedacos.every((p) => maiuscula(p.trim()))) pedacos.forEach((p) => parte(p.trim()));
    return [...out].filter((v) => v.length >= MIN && maiuscula(v));
  }

  function montar() {
    const map = new Map();
    const add = (nome, c, z, tipo) => {
      if (!nome || !ok(c)) return;
      for (const v of variantes(nome)) if (!map.has(v)) map.set(v, { nome: v, c, z, tipo });
    };
    const TM = global.TIM_MARSHALL_BOOKS, G = global.GEO_DATA;
    if (TM) for (const ch of TM.chapters) for (const st of ch.stops || []) for (const k of st.markers || []) add(k[2], [k[0], k[1]], ZOOM_MARCADOR[k[3]] || 5, "lugar");
    if (G) {
      (G.peaks || []).forEach((p) => add(p.n, p.c, 5.6, "monte"));
      (G.ranges || []).forEach((r) => add(r.n, r.l, 4.5, "cordilheira"));
      (G.rivers || []).forEach((r) => {
        const mid = global.GEO_HIDRO?.rivers?.[r.id]?.m || (r.coords && r.coords[Math.floor(r.coords.length / 2)]);
        add(r.n, mid, 4.4, "rio");
      });
      (G.straits || []).forEach((s) => add(s.n, s.c, 5, "estreito"));
      (G.seas || []).forEach((s) => add(s[0], [s[1], s[2]], s[3] === 0 ? 2.6 : 4, "mar"));
      (G.regionsPhys || []).forEach((r) => add(r.n, r.c, 4.2, "região"));
    }
    let paises = [];
    try { paises = global.geoMap?.paises?.() || []; } catch (e) { paises = []; }
    paises.forEach((p) => {
      const z = p.a > 800 ? 3.2 : p.a > 200 ? 3.8 : p.a > 30 ? 4.6 : 5.6;
      add(p.n, p.c, z, "país");
    });
    const chaves = [...map.keys()].sort((a, b) => b.length - a.length).map(reEsc);
    const re = chaves.length ? new RegExp("(?<![\\p{L}\\p{N}-])(?:" + chaves.join("|") + ")(?![\\p{L}\\p{N}])", "gu") : null;
    return { map, re, comPaises: paises.length > 0 };
  }

  function indice() {
    if (cache && (cache.comPaises || !global.geoMap?.paises)) return cache;
    const novo = montar();
    // só guarda quando a lista de países já existe, para não fixar um índice incompleto
    if (novo.comPaises || !global.geoMap?.paises) cache = novo;
    return novo;
  }

  /** Converte texto-fonte em HTML: escapa, aplica **negrito** e liga a primeira menção de cada lugar. */
  function rich(raw, opt) {
    const link = !opt || opt.link !== false;
    const idx = link ? indice() : null;
    const vistos = new Set();
    return String(raw ?? "").split("**").map((seg, i) => {
      let html = "";
      if (!idx || !idx.re) html = esc(seg);
      else {
        let ult = 0, m;
        idx.re.lastIndex = 0;
        while ((m = idx.re.exec(seg))) {
          if (vistos.has(m[0])) continue;
          vistos.add(m[0]);
          html += esc(seg.slice(ult, m.index)) + `<span class="loc" role="button" tabindex="0" data-loc="${esc(m[0])}" title="Mostrar no mapa">${esc(m[0])}</span>`;
          ult = m.index + m[0].length;
        }
        html += esc(seg.slice(ult));
      }
      return i % 2 ? `<strong class="kp">${html}</strong>` : html;
    }).join("");
  }

  global.GeoTexto = {
    rich,
    lookup(chave) { return indice().map.get(chave) || null; },
    reset() { cache = null; },
  };
})(typeof window !== "undefined" ? window : globalThis);
