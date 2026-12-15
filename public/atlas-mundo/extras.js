/* Atlas Mundial — extras do modo Explorar:
   - cortina esquerda (narrativa do ano: marco, indicadores animados, eventos)
   - aba "Análise" (corrida de produtores, participação histórica, Brent × choques, variação anual)
   - botão de fluxos animados e compensação do mapa pelas cortinas sobrepostas.
   Usa apenas a API exposta por index.html (window.__mundo); não importa JS dos atlas nacionais. */
(() => {
  "use strict";

  let A = null;
  const $ = (s) => document.querySelector(s);
  const NS = "http://www.w3.org/2000/svg";
  const ERA_COLORS = ["#e0a101", "#2563eb", "#15803d", "#d52b1e", "#7c3aed", "#0e7490", "#db2777", "#ea580c"];
  const PALETTE = ["#2563eb", "#d52b1e", "#15803d", "#e0a101", "#7c3aed", "#0e7490", "#db2777", "#ea580c"];
  const SHOCKS = [
    [1973, 1974, "Embargo árabe"],
    [1979, 1981, "Rev. iraniana"],
    [1986, 1986, "Contra-choque"],
    [2008, 2009, "Crise financeira"],
    [2014, 2016, "Queda de preços"],
    [2020, 2020, "Pandemia"],
    [2022, 2022, "Ucrânia"],
  ];
  const LS_PFX = "atlasMundo";
  const lsGet = (k, d) => {
    try {
      const v = localStorage.getItem(LS_PFX + k);
      return v === null ? d : JSON.parse(v);
    } catch {
      return d;
    }
  };
  const lsSet = (k, v) => {
    try {
      localStorage.setItem(LS_PFX + k, JSON.stringify(v));
    } catch {}
  };

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lastCounts = null;
  let lastYear = null;
  let paddingSynced = false;

  // ---------- util ----------
  function animateNumber(el, to, dec, format) {
    if (!el) return;
    const from = typeof el._v === "number" ? el._v : to;
    el._v = to;
    cancelAnimationFrame(el._raf || 0);
    const fmt = format || ((v) => A.fmtNum(v, dec));
    if (reduceMotion || from === to || !Number.isFinite(from) || !Number.isFinite(to)) {
      el.textContent = Number.isFinite(to) ? fmt(to) : "—";
      return;
    }
    const t0 = performance.now();
    const dur = 480;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (p < 1) el._raf = requestAnimationFrame(step);
    };
    el._raf = requestAnimationFrame(step);
  }

  function priceAt(y) {
    const p = typeof PRICE !== "undefined" ? PRICE[String(y)] : null;
    return typeof p === "number" ? p : null;
  }

  function worldSeries(fuel) {
    const wp = A.getWorldProd();
    const e = wp && wp.c && wp.c.Mundo;
    return e && e[fuel] ? e[fuel] : null;
  }

  function seriesAt(entry, y) {
    if (!entry) return null;
    const idx = y - entry[0];
    return idx >= 0 && idx < entry[1].length ? entry[1][idx] : null;
  }

  // ---------- sincronização do mapa com as cortinas ----------
  const mobile = matchMedia("(max-width:700px)");
  const isOpen = (side) => !document.body.classList.contains(side + "-collapsed");

  function syncPadding(duration) {
    if (!window.mundoMap) return;
    const lp = $("#leftPanel");
    const rp = $("#rightPanel");
    // no celular as cortinas são gavetas inferiores
    if (mobile.matches) {
      const open = isOpen("l") ? lp : isOpen("r") ? rp : null;
      window.mundoMap.setPadding({ bottom: open ? open.offsetHeight : 0 }, duration);
      return;
    }
    window.mundoMap.setPadding({ left: isOpen("l") && lp ? lp.offsetWidth : 0, right: isOpen("r") && rp ? rp.offsetWidth : 0 }, duration);
  }

  function paintTabs() {
    const l = isOpen("l");
    const r = isOpen("r");
    const lt = $("#leftTab");
    const rt = $("#rightTab");
    lt.textContent = mobile.matches ? (l ? "Fechar ✕" : "Narrativa") : l ? "‹" : "›";
    rt.textContent = mobile.matches ? (r ? "Fechar ✕" : "Painel") : r ? "›" : "‹ Painel";
    lt.setAttribute("aria-expanded", String(l));
    rt.setAttribute("aria-expanded", String(r));
  }

  // Cortinas no carregamento e quando a largura muda de categoria
  function applyLayout() {
    const b = document.body.classList;
    if (mobile.matches) {
      b.add("l-collapsed", "r-collapsed");
    } else {
      b.toggle("l-collapsed", !lsGet("LeftOpen", window.innerWidth >= 1100));
      b.remove("r-collapsed");
    }
    paintTabs();
  }

  // ---------- cortina esquerda ----------
  const lp = { built: false, evKey: "" };

  function buildLeft() {
    const host = $("#leftPanel");
    if (!host) return;
    host.innerHTML = `
      <div class="lp-head" id="lpHead">
        <div class="lp-kicker">Narrativa do ano</div>
        <div class="lp-year" id="lpYear">${A.state.year}</div>
        <div class="lp-era" id="lpEra"><i></i><span>—</span></div>
        <button type="button" class="lp-next" id="lpNext" hidden></button>
      </div>
      <div class="lp-kpis">
        <div class="lp-kpi"><div class="k">Brent</div><div><span class="v" id="kpBrent">—</span><span class="u">US$/b</span></div><div class="d eq" id="kpBrentD"></div></div>
        <div class="lp-kpi"><div class="k">Petróleo mundial</div><div><span class="v" id="kpOil">—</span><span class="u">kbpd</span></div><div class="d eq" id="kpOilD"></div></div>
        <div class="lp-kpi"><div class="k">Gás mundial</div><div><span class="v" id="kpGas">—</span><span class="u">Mm³/d</span></div><div class="d eq" id="kpGasD"></div></div>
        <div class="lp-kpi"><div class="k">Ativos no mapa</div><div><span class="v" id="kpAssets">—</span></div><div class="d eq" id="kpAssetsD"></div></div>
        <div class="lp-spark"><svg viewBox="0 0 270 46" id="lpSpark" preserveAspectRatio="none" aria-hidden="true"></svg></div>
      </div>
      <div class="lp-sec" id="lpEvSec">Acontecimentos</div>
      <div class="lp-evs" id="lpEvs"></div>`;
    lp.built = true;
    buildSpark();
  }

  const spark = { x: null, ys: null, y0: 0, y1: 0 };
  function buildSpark() {
    const svg = $("#lpSpark");
    if (!svg || typeof PRICE === "undefined") return;
    const yrs = Object.keys(PRICE).map(Number).filter((n) => Number.isFinite(n) && typeof PRICE[String(n)] === "number").sort((a, b) => a - b);
    if (yrs.length < 2) return;
    const y0 = yrs[0], y1 = yrs[yrs.length - 1];
    const BP = window.Brent ? Brent.points(y0, y1) : yrs.map((y) => [y, PRICE[String(y)]]);
    const vmax = Math.max(...BP.map((p) => p[1]), 1);
    const sx = (y) => ((y - y0) / (y1 - y0)) * 270;
    const sy = (v) => 42 - (v / vmax) * 38;
    const d = BP.map(([y, v], i) => `${i ? "L" : "M"}${sx(y).toFixed(1)},${sy(v).toFixed(1)}`).join("");
    svg.innerHTML = `<path d="${d}L270,44L0,44Z" fill="var(--accent)" opacity=".12"/><path d="${d}" fill="none" stroke="var(--accent)" stroke-width="1.4" vector-effect="non-scaling-stroke"/>
      <line id="spCur" x1="0" x2="0" y1="0" y2="46" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="2 2" vector-effect="non-scaling-stroke" class="an-cur"/>
      <circle id="spDot" r="3" cx="0" cy="0" fill="var(--ink)"/>`;
    spark.sx = sx;
    spark.sy = sy;
    spark.y0 = y0;
    spark.y1 = y1;
  }

  function updateSpark(y) {
    const cur = $("#spCur");
    const dot = $("#spDot");
    if (!cur || !spark.sx) return;
    const yy = Math.max(spark.y0, Math.min(spark.y1, y));
    const x = spark.sx(yy);
    cur.setAttribute("x1", x);
    cur.setAttribute("x2", x);
    const p = priceAt(yy);
    if (p !== null && dot) {
      dot.setAttribute("cx", x);
      dot.setAttribute("cy", spark.sy(p));
    }
  }

  function setDelta(el, cur, prev, unit, pctMode) {
    if (!el) return;
    if (cur === null || prev === null || prev === 0 || !Number.isFinite(cur) || !Number.isFinite(prev)) {
      el.textContent = "";
      el.className = "d eq";
      return;
    }
    const diff = cur - prev;
    const pct = (diff / prev) * 100;
    const up = diff > 0.0001;
    const dn = diff < -0.0001;
    el.className = "d " + (up ? "up" : dn ? "dn" : "eq");
    el.textContent = `${up ? "▲" : dn ? "▼" : "■"} ${pct >= 0 ? "+" : ""}${A.fmtNum(pct, 1)}% vs. ${A.state.year - 1}`;
  }

  function updateLeft() {
    if (!lp.built) return;
    const st = A.state;
    const y = st.year;

    // ano e marco
    const yearEl = $("#lpYear");
    if (lastYear !== y) {
      animateNumber(yearEl, y, 0, (v) => String(Math.round(v)));
      const yl = $("#yLab");
      if (yl && lastYear !== null && !reduceMotion) {
        yl.classList.remove("tick");
        void yl.offsetWidth;
        yl.classList.add("tick");
      }
    }
    const wmk = typeof WMK_EV !== "undefined" ? WMK_EV : [];
    let idx = -1;
    for (let i = 0; i < wmk.length; i++) if (wmk[i][0] <= y) idx = i;
    const cur = idx >= 0 ? wmk[idx] : null;
    const nxt = idx + 1 < wmk.length ? wmk[idx + 1] : null;
    const col = ERA_COLORS[(idx < 0 ? 0 : idx) % ERA_COLORS.length];
    $("#leftPanel").style.setProperty("--lp-c", col);
    const era = $("#lpEra");
    if (era) {
      const label = cur ? `${cur[0]} · ${cur[1]}` : "Antes do primeiro marco";
      if (era.dataset.l !== label) {
        era.dataset.l = label;
        const n = era.cloneNode(true);
        n.querySelector("span").textContent = label;
        n.title = label;
        era.replaceWith(n);
      }
    }
    const nx = $("#lpNext");
    if (nx) {
      if (nxt) {
        nx.hidden = false;
        nx.textContent = `Próximo marco: ${nxt[0]} · ${nxt[1]} →`;
        nx.onclick = () => A.setYear(nxt[0]);
      } else {
        nx.hidden = true;
      }
    }

    // indicadores
    const b = priceAt(y);
    animateNumber($("#kpBrent"), b === null ? NaN : b, 1);
    setDelta($("#kpBrentD"), b, priceAt(y - 1));
    const oS = worldSeries("o");
    const gS = worldSeries("g");
    const o = seriesAt(oS, y);
    const g = seriesAt(gS, y);
    animateNumber($("#kpOil"), o === null ? NaN : o, 0);
    animateNumber($("#kpGas"), g === null ? NaN : g, 0);
    setDelta($("#kpOilD"), o, seriesAt(oS, y - 1));
    setDelta($("#kpGasD"), g, seriesAt(gS, y - 1));
    if (lastCounts) {
      const tot = lastCounts.fields + lastCounts.pipes + lastCounts.hubs + lastCounts.lng;
      animateNumber($("#kpAssets"), tot, 0);
      const el = $("#kpAssetsD");
      if (el) {
        el.className = "d eq";
        el.textContent = `${lastCounts.fields} campos · ${lastCounts.pipes} dutos`;
      }
    }
    updateSpark(y);

    // eventos do ano (só re-renderiza quando muda)
    const key = y + "|" + [...st.activeAtlases].sort().join(",");
    if (key !== lp.evKey) {
      lp.evKey = key;
      renderEvents(y);
    }
  }

  function renderEvents(y) {
    const box = $("#lpEvs");
    const sec = $("#lpEvSec");
    if (!box) return;
    const list = typeof EVENTS_LIST !== "undefined" ? EVENTS_LIST : {};
    const active = A.state.activeAtlases;
    const now = (list[String(y)] || []).filter((e) => active.has(e.atlas));
    const mk = (e, i, near, yr) => {
      const m = A.metaById.get(e.atlas);
      const txt = String(e.text).replace(/\*\*/g, "");
      return `<div class="lp-ev ${near ? "near" : ""}" style="--ec:${A.esc(m?.color || "#64748b")};--i:${i}" ${near ? `data-yr="${yr}"` : ""}>
        <div class="lp-ey"><span>${near ? yr : "Em " + y}</span><span>${A.esc(e.shortLabel || m?.shortLabel || "")}</span></div>${A.esc(txt)}</div>`;
    };
    if (now.length) {
      sec.textContent = `Acontecimentos em ${y}`;
      box.innerHTML = now.map((e, i) => mk(e, i, false, y)).join("");
      return;
    }
    // sem eventos no ano: mostra os mais próximos
    const near = [];
    for (let d = 1; d <= 8 && near.length < 4; d++) {
      for (const yr of [y - d, y + d]) {
        for (const e of list[String(yr)] || []) {
          if (active.has(e.atlas) && near.length < 4) near.push({ e, yr });
        }
      }
    }
    if (!near.length) {
      sec.textContent = "Acontecimentos";
      box.innerHTML = `<div class="lp-empty">Nenhum acontecimento registrado perto de ${y} para os atlas ativos.</div>`;
      return;
    }
    sec.textContent = `Nada em ${y} — mais próximos`;
    box.innerHTML = near.map((n, i) => mk(n.e, i, true, n.yr)).join("");
    box.querySelectorAll("[data-yr]").forEach((el) => el.addEventListener("click", () => A.setYear(Number(el.dataset.yr))));
  }

  // ---------- aba Análise ----------
  const an = { root: null, fuel: "o", cache: {}, rows: new Map(), els: {} };
  const XMIN = 1900;

  function el(tag, attrs, html) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (html !== undefined) e.innerHTML = html;
    return e;
  }

  function attachScrub(svg, W, L, R, x0, x1) {
    let drag = false;
    const go = (cx) => {
      const r = svg.getBoundingClientRect();
      const px = ((cx - r.left) / Math.max(1, r.width)) * W;
      const yr = Math.round(x0 + ((px - L) / Math.max(1, W - L - R)) * (x1 - x0));
      A.setYear(Math.max(x0, Math.min(x1, yr)));
    };
    svg.addEventListener("pointerdown", (e) => {
      drag = true;
      svg.setPointerCapture(e.pointerId);
      go(e.clientX);
    });
    svg.addEventListener("pointermove", (e) => drag && go(e.clientX));
    svg.addEventListener("pointerup", () => (drag = false));
    svg.addEventListener("pointercancel", () => (drag = false));
  }

  function buildAnalysis() {
    const root = document.createElement("div");
    root.className = "an-root";
    root.innerHTML = `
      <section class="an-sec">
        <h4><span>Corrida de produtores</span>
          <span class="seg"><button type="button" data-anf="o" class="on">Petróleo</button><button type="button" data-anf="g">Gás</button></span></h4>
        <p class="an-sub" id="anRaceSub">Top 8 do ano · kbpd (petróleo) ou Mm³/d (gás)</p>
        <div class="an-race" id="anRace"></div>
        <div class="an-stat" id="anStat"></div>
      </section>
      <section class="an-sec">
        <h4><span>Participação na produção mundial</span></h4>
        <p class="an-sub">Principais países ao longo da história (% do total) · clique ou arraste para viajar no tempo</p>
        <svg class="an-svg" id="anShare" viewBox="0 0 320 150"></svg>
        <div class="an-leg" id="anShareLeg"></div>
      </section>
      <section class="an-sec">
        <h4><span>Brent e choques do petróleo</span></h4>
        <p class="an-sub">US$/barril (nominal) · faixas destacam os grandes choques</p>
        <svg class="an-svg" id="anBrent" viewBox="0 0 320 130"></svg>
        <div class="an-sub" id="anBrentNote" style="margin-top:4px"></div>
      </section>
      <section class="an-sec">
        <h4><span>Variação anual da produção mundial</span></h4>
        <p class="an-sub">% sobre o ano anterior · barras vermelhas = queda</p>
        <svg class="an-svg" id="anDelta" viewBox="0 0 320 118"></svg>
      </section>`;
    an.root = root;
    root.querySelectorAll("[data-anf]").forEach((b) =>
      b.addEventListener("click", () => {
        an.fuel = b.dataset.anf;
        root.querySelectorAll("[data-anf]").forEach((x) => x.classList.toggle("on", x === b));
        buildShare();
        buildDelta();
        updateAnalysis();
      })
    );
    buildShare();
    buildBrent();
    buildDelta();
  }

  // dados de participação (cacheados por combustível)
  function shareData(fuel) {
    if (an.cache[fuel]) return an.cache[fuel];
    const wp = A.getWorldProd();
    if (!wp) return null;
    const world = wp.c.Mundo && wp.c.Mundo[fuel];
    if (!world) return null;
    const names = Object.keys(wp.c).filter((n) => n !== "Mundo" && wp.c[n][fuel]);
    const tot = names.map((n) => {
      const [s, v] = wp.c[n][fuel];
      return { n, sum: v.reduce((a, b) => a + (b || 0), 0) };
    });
    tot.sort((a, b) => b.sum - a.sum);
    const keys = tot.slice(0, 7).map((t) => t.n);
    const years = [];
    const rows = [];
    for (let y = XMIN; y <= A.maxYear; y++) {
      const w = seriesAt(world, y);
      if (!w) continue;
      const r = { y };
      let sum = 0;
      for (const k of keys) {
        // 1985–1991: a URSS inclui a Rússia; conta só a Rússia
        const dup = k === "URSS" && seriesAt(wp.c["Rússia"] && wp.c["Rússia"][fuel], y) != null;
        const v = dup ? 0 : seriesAt(wp.c[k][fuel], y) || 0;
        r[k] = v / w;
        sum += v;
      }
      r["Outros"] = Math.max(0, 1 - sum / w);
      // normaliza (URSS e Rússia não se sobrepõem, mas arredondamentos podem passar de 1)
      const tt = keys.reduce((a, k) => a + r[k], 0) + r["Outros"];
      if (tt > 0) for (const k of [...keys, "Outros"]) r[k] /= tt;
      rows.push(r);
      years.push(y);
    }
    return (an.cache[fuel] = { keys, rows, years });
  }

  function buildShare() {
    const leg = an.root.querySelector("#anShareLeg");
    const s = shareData(an.fuel);
    const svgEl = an.root.querySelector("#anShare");
    if (!s || !window.d3) {
      svgEl.innerHTML = "";
      leg.textContent = "Carregando série mundial…";
      return;
    }
    const W = 320, H = 150, P = { l: 28, r: 8, t: 6, b: 18 };
    const keys = [...s.keys, "Outros"];
    const colors = keys.map((k, i) => (k === "Outros" ? "#94a3b8" : PALETTE[i % PALETTE.length]));
    const x = d3.scaleLinear().domain([s.years[0], s.years[s.years.length - 1]]).range([P.l, W - P.r]);
    const y = d3.scaleLinear().domain([0, 1]).range([H - P.b, P.t]);
    const stack = d3.stack().keys(keys)(s.rows);
    const area = d3.area().x((d) => x(d.data.y)).y0((d) => y(d[0])).y1((d) => y(d[1])).curve(d3.curveMonotoneX);
    svgEl.innerHTML = "";
    stack.forEach((layer, i) => {
      svgEl.appendChild(el("path", { d: area(layer), fill: colors[i], opacity: 0.82 }));
    });
    [0, 0.25, 0.5, 0.75, 1].forEach((t) => {
      svgEl.appendChild(el("line", { x1: P.l, x2: W - P.r, y1: y(t), y2: y(t), stroke: "var(--bg)", "stroke-opacity": 0.35, "stroke-width": 0.6 }));
      svgEl.appendChild(el("text", { x: P.l - 4, y: y(t) + 3, "font-size": 8, fill: "var(--mute)", "text-anchor": "end" }, Math.round(t * 100) + "%"));
    });
    for (const yr of [1900, 1950, 2000, s.years[s.years.length - 1]]) {
      svgEl.appendChild(el("text", { x: x(yr), y: H - 5, "font-size": 8.5, fill: "var(--mute)", "text-anchor": yr === 1900 ? "start" : yr > 2010 ? "end" : "middle" }, String(yr)));
    }
    const cur = el("line", { y1: P.t, y2: H - P.b, stroke: "var(--ink)", "stroke-width": 1.3, "stroke-dasharray": "2 2", class: "an-cur" });
    svgEl.appendChild(cur);
    an.els.shareCur = cur;
    an.els.shareX = x;
    leg.innerHTML = keys.map((k, i) => `<span><i style="background:${colors[i]}"></i>${A.esc(k)}</span>`).join("");
    if (!svgEl._scrub) {
      svgEl._scrub = true;
      attachScrub(svgEl, W, P.l, P.r, s.years[0], s.years[s.years.length - 1]);
    }
  }

  function buildBrent() {
    const svg = an.root.querySelector("#anBrent");
    if (typeof PRICE === "undefined") return;
    const yrs = Object.keys(PRICE).map(Number).filter((n) => Number.isFinite(n) && typeof PRICE[String(n)] === "number").sort((a, b) => a - b);
    if (yrs.length < 2) return;
    const W = 320, H = 130, P = { l: 28, r: 8, t: 8, b: 18 };
    const y0 = yrs[0], y1 = yrs[yrs.length - 1];
    const BP = window.Brent ? Brent.points(y0, y1) : yrs.map((y) => [y, PRICE[String(y)]]);
    const vmax = Math.ceil(Math.max(...BP.map((p) => p[1])) / 20) * 20;
    const sx = (y) => P.l + ((y - y0) / (y1 - y0)) * (W - P.l - P.r);
    const sy = (v) => H - P.b - (v / vmax) * (H - P.t - P.b);
    let h = "";
    [0, vmax / 2, vmax].forEach((t) => {
      h += `<line x1="${P.l}" x2="${W - P.r}" y1="${sy(t)}" y2="${sy(t)}" stroke="var(--line)" stroke-width=".7"/><text x="${P.l - 4}" y="${sy(t) + 3}" font-size="8" fill="var(--mute)" text-anchor="end">${Math.round(t)}</text>`;
    });
    SHOCKS.forEach(([a, b, lab], i) => {
      if (b < y0 || a > y1) return;
      const xa = sx(Math.max(a, y0)) - 1.5;
      const xb = sx(Math.min(b, y1)) + 1.5;
      h += `<rect class="an-band" x="${xa}" y="${P.t}" width="${Math.max(3, xb - xa)}" height="${H - P.t - P.b}" fill="#dc2626"/>`;
      h += `<text class="an-band-lab" x="${(xa + xb) / 2}" y="${P.t + 8 + (i % 4) * 9}" text-anchor="middle">${A.esc(lab)}</text>`;
    });
    const d = BP.map(([y, v], i) => `${i ? "L" : "M"}${sx(y).toFixed(1)},${sy(v).toFixed(1)}`).join("");
    h += `<path d="${d}L${sx(y1)},${H - P.b}L${sx(y0)},${H - P.b}Z" fill="var(--accent)" opacity=".1"/><path d="${d}" fill="none" stroke="var(--accent)" stroke-width="1.7" stroke-linejoin="round"/>`;
    [y0, 1950, 2000, y1].forEach((yr) => {
      h += `<text x="${sx(yr)}" y="${H - 5}" font-size="8.5" fill="var(--mute)" text-anchor="${yr === y0 ? "start" : yr === y1 ? "end" : "middle"}">${yr}</text>`;
    });
    h += `<line id="anBrentCur" y1="${P.t}" y2="${H - P.b}" stroke="var(--ink)" stroke-width="1.3" stroke-dasharray="2 2" class="an-cur"/><circle id="anBrentDot" r="3.4" fill="var(--ink)"/>`;
    svg.innerHTML = h;
    an.els.brent = { sx, sy, y0, y1 };
    attachScrub(svg, W, P.l, P.r, y0, y1);
  }

  function buildDelta() {
    const svg = an.root.querySelector("#anDelta");
    const world = worldSeries(an.fuel);
    if (!world) {
      svg.innerHTML = "";
      return;
    }
    const W = 320, H = 118, P = { l: 28, r: 8, t: 6, b: 24 };
    const pts = [];
    for (let y = Math.max(XMIN + 1, world[0] + 1); y <= A.maxYear; y++) {
      const a = seriesAt(world, y - 1), b = seriesAt(world, y);
      if (a && b) pts.push([y, ((b - a) / a) * 100]);
    }
    if (pts.length < 2) {
      svg.innerHTML = "";
      return;
    }
    const lim = Math.min(25, Math.max(8, Math.ceil(Math.max(...pts.map((p) => Math.abs(p[1]))) / 2) * 2));
    const x0 = pts[0][0], x1 = pts[pts.length - 1][0];
    const sx = (y) => P.l + ((y - x0) / (x1 - x0)) * (W - P.l - P.r);
    const sy = (v) => P.t + ((lim - Math.max(-lim, Math.min(lim, v))) / (2 * lim)) * (H - P.t - P.b);
    const bw = Math.max(1, ((W - P.l - P.r) / pts.length) * 0.78);
    let h = "";
    [-lim, 0, lim].forEach((t) => {
      h += `<line x1="${P.l}" x2="${W - P.r}" y1="${sy(t)}" y2="${sy(t)}" stroke="${t === 0 ? "var(--mute)" : "var(--line)"}" stroke-width=".7"/><text x="${P.l - 4}" y="${sy(t) + 3}" font-size="8" fill="var(--mute)" text-anchor="end">${t > 0 ? "+" : ""}${t}%</text>`;
    });
    pts.forEach(([y, v]) => {
      const y1b = sy(Math.max(v, 0)), y2b = sy(Math.min(v, 0));
      h += `<rect x="${(sx(y) - bw / 2).toFixed(1)}" y="${y1b.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(0.6, y2b - y1b).toFixed(1)}" fill="${v >= 0 ? "#16a34a" : "#dc2626"}" opacity=".85"><title>${y}: ${v >= 0 ? "+" : ""}${v.toFixed(1)}%</title></rect>`;
    });
    [x0, 1950, 2000, x1].forEach((yr) => {
      h += `<text x="${sx(yr)}" y="${H - 5}" font-size="8.5" fill="var(--mute)" text-anchor="${yr === x0 ? "start" : yr === x1 ? "end" : "middle"}">${yr}</text>`;
    });
    h += `<line id="anDeltaCur" y1="${P.t}" y2="${H - P.b}" stroke="var(--ink)" stroke-width="1.3" stroke-dasharray="2 2" class="an-cur"/>`;
    svg.innerHTML = h;
    an.els.delta = { sx, x0, x1 };
    if (!svg._scrub) {
      svg._scrub = true;
      attachScrub(svg, W, P.l, P.r, x0, x1);
    }
  }

  const ROW_H = 24;
  function updateRace() {
    const wp = A.getWorldProd();
    const box = an.root.querySelector("#anRace");
    if (!wp) {
      box.innerHTML = `<p class="an-sub">Carregando série mundial…</p>`;
      return;
    }
    const fuel = an.fuel;
    const y = A.state.year;
    const rows = [];
    for (const [name, entry] of Object.entries(wp.c)) {
      if (name === "Mundo") continue;
      const v = A.wpValue(entry, fuel, y);
      if (v !== null && v > 0) rows.push({ name, v });
    }
    rows.sort((a, b) => b.v - a.v);
    const top = rows.slice(0, 8);
    const max = top[0]?.v || 1;
    box.style.height = Math.max(top.length, 1) * ROW_H + "px";
    an.root.querySelector("#anRaceSub").textContent = `Top 8 em ${y} · ${fuel === "o" ? "kbpd (petróleo)" : "Mm³/d (gás)"}`;
    const keep = new Set(top.map((r) => r.name));
    for (const [name, node] of an.rows) {
      if (!keep.has(name)) {
        node.style.opacity = "0";
        setTimeout(() => node.isConnected && node.style.opacity === "0" && node.remove(), 320);
        an.rows.delete(name);
      }
    }
    if (an.rowsFuel !== fuel) {
      for (const node of an.rows.values()) node.remove();
      an.rows.clear();
      an.rowsFuel = fuel;
    }
    top.forEach((r, i) => {
      let node = an.rows.get(r.name);
      if (!node) {
        node = document.createElement("div");
        node.className = "an-rrow";
        node.innerHTML = `<div class="nm">${A.flagHtml(r.name)}<span>${A.esc(r.name)}</span></div><div><div class="bar"></div></div><div class="vl"></div>`;
        node.style.transform = `translateY(${i * ROW_H + 8}px)`;
        node.style.opacity = "0";
        box.appendChild(node);
        an.rows.set(r.name, node);
        requestAnimationFrame(() => {
          node.style.opacity = "1";
          node.style.transform = `translateY(${i * ROW_H}px)`;
        });
      } else {
        node.style.opacity = "1";
        node.style.transform = `translateY(${i * ROW_H}px)`;
      }
      const bar = node.querySelector(".bar");
      bar.style.width = Math.max(2, (r.v / max) * 100) + "%";
      bar.style.background = A.countryBarColor(r.name);
      node.querySelector(".vl").textContent = A.fmtNum(r.v, 0);
    });

    // estatísticas: líder, concentração Top-3, OPEP
    const world = seriesAt(wp.c.Mundo && wp.c.Mundo[fuel], y);
    const top3 = top.slice(0, 3).reduce((a, r) => a + r.v, 0);
    let opecV = null;
    if (wp.b && wp.b.OPEP && wp.b.OPEP[fuel]) opecV = A.wpValue(wp.b.OPEP, fuel, y);
    const pct = (v) => (world && v !== null && v !== undefined ? A.fmtNum((v / world) * 100, 0) + "%" : "—");
    an.root.querySelector("#anStat").innerHTML = `
      <div><small>Líder</small><b style="font-size:12px;line-height:1.5">${top[0] ? A.esc(top[0].name) : "—"}</b></div>
      <div><small>Top 3</small><b>${top.length ? pct(top3) : "—"}</b></div>
      <div><small>OPEP</small><b>${pct(opecV)}</b></div>`;
  }

  function updateAnalysis() {
    if (!an.root) return;
    const y = A.state.year;
    updateRace();
    const s = shareData(an.fuel);
    if (s && !an.root.querySelector("#anShare path")) buildShare();
    if (!an.els.delta) buildDelta();
    if (s && an.els.shareCur && an.els.shareX) {
      const x = an.els.shareX(Math.max(s.years[0], Math.min(s.years[s.years.length - 1], y)));
      an.els.shareCur.setAttribute("x1", x);
      an.els.shareCur.setAttribute("x2", x);
    }
    const b = an.els.brent;
    if (b) {
      const yy = Math.max(b.y0, Math.min(b.y1, y));
      const x = b.sx(yy);
      const cur = an.root.querySelector("#anBrentCur");
      const dot = an.root.querySelector("#anBrentDot");
      cur.setAttribute("x1", x);
      cur.setAttribute("x2", x);
      const p = priceAt(yy);
      if (p !== null) {
        dot.setAttribute("cx", x);
        dot.setAttribute("cy", b.sy(p));
        dot.style.display = "";
      } else dot.style.display = "none";
      const sh = SHOCKS.find(([a, e]) => y >= a && y <= e);
      an.root.querySelector("#anBrentNote").innerHTML =
        `<b style="color:var(--ink)">${y}</b>: ${p === null ? "sem cotação" : A.fmtNum(p, 1) + " US$/b"}` + (sh ? ` · <b style="color:#dc2626">${A.esc(sh[2])}</b>` : "");
    }
    const d = an.els.delta;
    if (d) {
      const cur = an.root.querySelector("#anDeltaCur");
      const x = d.sx(Math.max(d.x0, Math.min(d.x1, y)));
      cur.setAttribute("x1", x);
      cur.setAttribute("x2", x);
    }
  }

  // ---------- API pública ----------
  window.mundoExtras = {
    init(api) {
      A = api;
      buildLeft();

      // cortinas: padrão fechadas em telas estreitas; no celular, uma gaveta por vez
      applyLayout();
      mobile.addEventListener("change", () => {
        applyLayout();
        syncPadding();
        window.mundoMap?.resize();
      });
      $("#leftTab").addEventListener("click", () => {
        const c = document.body.classList.toggle("l-collapsed");
        if (!mobile.matches) lsSet("LeftOpen", !c);
        else if (!c) document.body.classList.add("r-collapsed");
        paintTabs();
        syncPadding();
      });

      // fluxos animados
      const bf = $("#btnFlow");
      // com "reduzir movimento" a animação começa desligada, mesmo com preferência salva
      const flowPref = reduceMotion ? false : lsGet("Flow", true);
      window.mundoMap?.setFlowAnim(flowPref);
      const paintBtn = () => {
        const on = window.mundoMap?.isFlowAnim?.() ?? flowPref;
        bf.classList.toggle("on", on);
        bf.setAttribute("aria-pressed", String(on));
      };
      paintBtn();
      bf.addEventListener("click", () => {
        const on = window.mundoMap.setFlowAnim(!window.mundoMap.isFlowAnim());
        lsSet("Flow", on);
        paintBtn();
      });

      matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", (e) => {
        window.mundoMap?.setFlowAnim(e.matches ? false : lsGet("Flow", true));
        paintBtn();
      });

      window.addEventListener("resize", () => syncPadding());
    },

    syncPadding,

    onRightToggle() {
      if (mobile.matches && isOpen("r")) document.body.classList.add("l-collapsed");
      paintTabs();
      syncPadding();
    },

    // abre a ficha no celular quando um ativo é escolhido
    openRight() {
      if (!mobile.matches || isOpen("r")) return;
      document.body.classList.remove("r-collapsed");
      this.onRightToggle();
    },

    onRefresh(counts) {
      if (!A) return;
      if (counts) lastCounts = counts;
      updateLeft();
      lastYear = A.state.year;
      if (!paddingSynced && window.__mlMap) {
        paddingSynced = true;
        syncPadding();
      }
    },

    renderAnalysis(pane) {
      if (!an.root) buildAnalysis();
      if (pane.firstElementChild !== an.root || pane.children.length !== 1) pane.replaceChildren(an.root);
      updateAnalysis();
    },
  };
})();
