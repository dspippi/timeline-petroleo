/* Atlas Mundial Integrado — motor MapLibre GL dedicado ao modo Explorar.
   Lê os dados compostos de data.js / subbacias.js e renderiza ativos com cores por tipo
   e países nas cores de seus atlas locais (ATLAS_META). */
(() => {
  "use strict";

  const BASE = "../atlas-shared/vendor/";
  const SHARED = "../atlas-shared/";
  const GLYPHS = "mlf://{fontstack}/{range}";
  const FONT = ["NotoSans-Regular"];
  const FBOLD = ["NotoSans-Bold"];

  const EMPTY = { type: "FeatureCollection", features: [] };
  const fc = (features) => ({ type: "FeatureCollection", features });
  const feat = (geometry, properties) => ({ type: "Feature", geometry, properties: properties || {} });

  let map = null;
  let styleReady = false;
  let baseWorldSet = false;
  let seaMaskSet = false;
  let lastHistY = null;
  let wtopo = null;
  let worldFeatures = [];
  let CLP = null;
  let seaMaskFeat = null;
  let clioLoadPromise = null;
  const clioSnapCache = new Map();
  let lastState = null;
  let callbacks = {};
  let projMode = "mercator";
  let protocolRegistered = false;
  let hoverTip = null;
  let atlasByIso = new Map();
  let atlasById = new Map();
  let atlasByHistKey = new Map();
  let atlasByHistName = new Map();

  // ---- Animações (fluxos nos dutos/rotas e pulso em campos recém-descobertos) ----
  const reduceMotion = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let flowOn = !reduceMotion;
  let flowSpeed = 1;
  let animTimer = 0;
  const FRAME_MS = 100; // ~10 quadros/s bastam para o pulso
  let flowPaths = []; // traçados em operação percorridos pelos símbolos
  let flowRaf = 0;
  let flowLast = 0;
  let flowClock = 0; // segundos de animação, já com a velocidade aplicada
  let namesPt = {};
  function applyFlowVisibility() {
    for (const id of ["flow-i", "fields-pulse"]) setLayerVis(id, flowOn);
    syncAnimLoop();
  }

  function animateTick() {
    if (!map || !styleReady) return;
    const ts = performance.now();
    if (map.getLayer("fields-pulse")) {
      const ph = ((ts / 1400) % 1);
      map.setPaintProperty("fields-pulse", "circle-radius", ["+", ["get", "r"], 2 + ph * 12]);
      map.setPaintProperty("fields-pulse", "circle-stroke-opacity", 0.9 * (1 - ph));
    }
  }

  // ---- Barris, chamas e navios (como no Atlas Rússia) ----
  // kind: "oil" (barril), "ref" (barril de derivados), "gas" (chama), "ship-oil" | "ship-ref" | "ship-gas"
  function flowKind(t, sea) {
    const k = t === "gas" ? "gas" : t === "ref" ? "ref" : "oil";
    return sea ? "ship-" + k : k;
  }

  function addFlowPath(geom, kind, speed) {
    for (const co of geom.coordinates) {
      if (co.length < 2) continue;
      const cum = [0];
      let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
      co.forEach((q, i) => {
        if (i) cum.push(cum[i - 1] + Math.hypot(q[0] - co[i - 1][0], q[1] - co[i - 1][1]));
        minx = Math.min(minx, q[0]);
        maxx = Math.max(maxx, q[0]);
        miny = Math.min(miny, q[1]);
        maxy = Math.max(maxy, q[1]);
      });
      const tot = cum[cum.length - 1];
      if (tot > 0) flowPaths.push({ co, cum, tot, kind, speed, bb: [minx, miny, maxx, maxy], ph: Math.abs(co[0][0] * 7.3 + co[0][1] * 3.1) % 1 });
    }
  }

  // Duto parado, destruído ou nunca inaugurado não recebe símbolos
  function pipeFlows(p, year) {
    if (p.st === "plan" || p.st === "nunca" || p.y === null) return false;
    if (p.yHide && year >= p.yHide) return false;
    if (p.st === "destruido" && year >= p.yEnd) return false;
    if (p.st === "parado" && year >= 2025) return false;
    if (p.n.startsWith("Yamal") && year >= 2022) return false;
    return true;
  }

  // Posição e rumo (graus) a uma distância d do início do traçado
  function pointAlong(P, d) {
    const c = P.cum;
    let lo = 0, hi = c.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (c[mid] <= d) lo = mid;
      else hi = mid;
    }
    const a = P.co[lo], b = P.co[hi], u = (d - c[lo]) / (c[hi] - c[lo] || 1), la = ((a[1] + b[1]) / 2) * (Math.PI / 180);
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, (Math.atan2((b[0] - a[0]) * Math.cos(la), b[1] - a[1]) * 180) / Math.PI];
  }

  function drawFlow() {
    const src = map.getSource("flow");
    if (!src) return;
    const z = map.getZoom(), dpp = 360 / (512 * Math.pow(2, z));
    const shipSz = Math.min(0.92, Math.max(0.42, 0.42 + (z - 1.5) * 0.11));
    const b = map.getBounds(), w = b.getWest(), e = b.getEast(), so = b.getSouth(), no = b.getNorth(), mg = 3;
    const cull = projMode !== "globe" && e - w < 360;
    const t = flowClock, out = [];
    for (const P of flowPaths) {
      const q = P.bb;
      let sh = 0;
      if (cull) {
        // o mapa se repete: testa a cópia do mundo mais próxima da vista
        sh = Math.round(((w + e) / 2 - (q[0] + q[2]) / 2) / 360) * 360;
        if (q[2] + sh < w - mg || q[0] + sh > e + mg || q[3] < so - mg || q[1] > no + mg) continue;
      }
      const gap = Math.max(96 * dpp, P.tot / 26), off = (t * P.speed * dpp + P.ph * gap) % gap, fade = 22 * dpp;
      for (let d = off, i = 0; d < P.tot; d += gap, i++) {
        const f = pointAlong(P, d), op = Math.min(1, d / fade, (P.tot - d) / fade) * 0.95;
        if (op <= 0.02) continue;
        const ship = P.kind.startsWith("ship-");
        const ic = ship ? `fl-${P.kind}-${f[2] >= 0 ? "r" : "l"}`
          : P.kind === "oil" ? "fl-barrel"
          : P.kind === "ref" ? "fl-ref"
          : "fl-flame-" + (((t * 3 + i) | 0) % 2 ? "a" : "b");
        out.push({ type: "Feature", geometry: { type: "Point", coordinates: [f[0] + sh, f[1]] }, properties: { ic, op, sz: ship ? shipSz : 1.08 } });
      }
    }
    src.setData(fc(out));
  }

  function flowFrame(now) {
    flowRaf = 0;
    if (!flowOn || document.hidden || !map || !styleReady) return;
    flowRaf = requestAnimationFrame(flowFrame);
    if (now - flowLast < 45) return;
    flowClock += (Math.min(now - flowLast, 100) / 1000) * flowSpeed;
    flowLast = now;
    drawFlow();
  }

  // Só há temporizadores com a animação ligada e a aba visível
  function syncAnimLoop() {
    const run = flowOn && !document.hidden && styleReady;
    if (run && !animTimer) animTimer = setInterval(animateTick, FRAME_MS);
    else if (!run && animTimer) {
      clearInterval(animTimer);
      animTimer = 0;
    }
    if (run && !flowRaf) flowRaf = requestAnimationFrame(flowFrame);
    else if (!run && flowRaf) {
      cancelAnimationFrame(flowRaf);
      flowRaf = 0;
    }
  }
  document.addEventListener("visibilitychange", syncAnimLoop);

  // ---- Nomes de países em português ----
  const NAMES_BY_EN = {
    Australia: "Austrália",
    "Indian Ocean Ter.": "Territórios do Oceano Índico",
    "Ashmore and Cartier Is.": "Ilhas Ashmore e Cartier",
    Somaliland: "Somalilândia",
    Kosovo: "Kosovo",
    "N. Cyprus": "Chipre do Norte",
    "Siachen Glacier": "Geleira de Siachen",
  };
  const countryName = (iso, en) => NAMES_BY_EN[en] || namesPt[iso] || en;

  // Pontos de rótulo onde o centroide cairia mal
  const LABEL_AT = { "840": [-99, 39.5], "124": [-106, 58], "643": [95, 62], "076": [-53, -10] };

  function countryLabelFeatures() {
    const out = [];
    for (const f of worldFeatures) {
      const g = f.geometry;
      if (!g) continue;
      const polys = g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
      let best = null;
      let area = 0;
      for (const c of polys) {
        let a = d3.geoArea({ type: "Polygon", coordinates: c });
        if (a > 2 * Math.PI) a = 4 * Math.PI - a;
        if (a > area) {
          area = a;
          best = c;
        }
      }
      if (!best || area < 0.0002 || f.properties.en === "Antarctica") continue;
      const at = LABEL_AT[f.properties.iso] || d3.geoCentroid({ type: "Polygon", coordinates: best });
      out.push(feat({ type: "Point", coordinates: at }, { n: f.properties.name, a: area }));
    }
    return fc(out);
  }

  function buildMetaLookups() {
    atlasByIso = new Map();
    atlasById = new Map();
    atlasByHistKey = new Map();
    atlasByHistName = new Map();
    for (const m of (typeof ATLAS_META !== "undefined" ? ATLAS_META : [])) {
      atlasById.set(m.id, m);
      for (const iso of m.isoCodes || []) {
        atlasByIso.set(String(iso).padStart(3, "0"), m);
      }
      for (const k of m.histMatch?.keys || []) {
        atlasByHistKey.set(k, m);
      }
      for (const n of m.histMatch?.names || []) {
        atlasByHistName.set(n, m);
      }
    }
  }

  function matchHistAtlas(pol) {
    if (!pol) return null;
    if (pol.k && atlasByHistKey.has(pol.k)) return atlasByHistKey.get(pol.k);
    if (pol.n && atlasByHistName.has(pol.n)) return atlasByHistName.get(pol.n);
    return null;
  }

  function isDark() {
    const t = document.documentElement.getAttribute("data-theme");
    return t === "dark" || (t !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  }

  const probe = document.createElement("span");
  probe.style.display = "none";
  function cssVar(name) {
    if (!probe.isConnected) document.body.appendChild(probe);
    probe.style.color = name.startsWith("--") ? `var(${name})` : name;
    return getComputedStyle(probe).color;
  }

  function fetchJson(u) {
    return fetch(u).then((r) => {
      if (!r.ok) throw new Error(`${u} HTTP ${r.status}`);
      return r.json();
    });
  }

  function loadMapLibre() {
    if (window.maplibregl) return Promise.resolve();
    return new Promise((ok, no) => {
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = BASE + "maplibre-gl.css";
      document.head.appendChild(l);
      const s = document.createElement("script");
      s.src = BASE + "maplibre-gl.js";
      s.onload = ok;
      s.onerror = () => no(new Error("Falha ao carregar MapLibre GL."));
      document.head.appendChild(s);
    });
  }

  function loadFonts() {
    if (window.MLF) return Promise.resolve();
    return new Promise((ok, no) => {
      const s = document.createElement("script");
      s.src = SHARED + "ml_fonts.js";
      s.onload = ok;
      s.onerror = () => no(new Error("Falha ao carregar fontes locais."));
      document.head.appendChild(s);
    });
  }

  function ensureGlyphProtocol() {
    if (protocolRegistered || !window.maplibregl) return;
    protocolRegistered = true;
    const b64 = (x) => {
      const t = atob(x);
      const u = new Uint8Array(t.length);
      for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i);
      return u.buffer;
    };
    maplibregl.addProtocol("mlf", async (p) => {
      const m = /^mlf:\/\/([^/]+)\/([^/]+)$/.exec(p.url);
      const f = m && decodeURIComponent(m[1]).replace(/^NotoSans-/, "");
      return {
        data: m && m[2] === "0-255" && window.MLF && window.MLF[f]
          ? b64(window.MLF[f])
          : new ArrayBuffer(0),
      };
    });
  }

  // Corte seguro no antimeridiano (±180°) para polígonos e linhas (Rússia / Alasca)
  function clipRing(r, side) {
    const out = [];
    const inn = (p) => (side > 0 ? p[0] <= 180 : p[0] >= 180);
    for (let i = 0; i < r.length - 1; i++) {
      const a = r[i];
      const b = r[i + 1];
      const ia = inn(a);
      const ib = inn(b);
      if (ia) out.push(a);
      if (ia !== ib) {
        const t = (180 - a[0]) / (b[0] - a[0]);
        out.push([180, a[1] + t * (b[1] - a[1])]);
      }
    }
    if (out.length) out.push(out[0]);
    return out.length > 3 ? out : null;
  }

  function splitAM(gm) {
    const P = gm.type === "Polygon" ? [gm.coordinates] : gm.coordinates;
    const out = [];
    P.forEach((poly) => {
      const mx = Math.max(...poly[0].map((p) => p[0]));
      if (mx <= 180) {
        out.push(poly);
        return;
      }
      const A = poly.map((r) => clipRing(r, 1)).filter(Boolean);
      const B = poly
        .map((r) => clipRing(r, -1))
        .filter(Boolean)
        .map((r) => r.map((p) => [p[0] - 360, p[1]]));
      if (A.length) out.push(A);
      if (B.length) out.push(B);
    });
    return { type: "MultiPolygon", coordinates: out };
  }

  function splitLinesAM(rawLines) {
    const L = Array.isArray(rawLines[0]?.[0]) ? rawLines : [rawLines];
    const out = [];
    L.forEach((line) => {
      let cur = [];
      for (let i = 0; i < line.length; i++) {
        const p = line[i];
        const q = i ? line[i - 1] : null;
        if (
          q &&
          (Math.abs(p[0] - q[0]) > 180 ||
            (Math.abs(p[0]) >= 179.999 && Math.abs(q[0]) >= 179.999))
        ) {
          if (cur.length > 1) out.push(cur);
          cur = [p];
        } else {
          cur.push(p);
        }
      }
      if (cur.length > 1) out.push(cur);
    });
    return { type: "MultiLineString", coordinates: out };
  }

  function seriesVal(arr, year) {
    if (!Array.isArray(arr) || arr.length === 0) return null;
    if (year < arr[0][0]) return null;
    let prev = arr[0];
    for (let i = 0; i < arr.length; i++) {
      const pt = arr[i];
      if (pt[0] === year) return pt[1];
      if (pt[0] > year) {
        const span = pt[0] - prev[0];
        if (span <= 0) return pt[1];
        const t = (year - prev[0]) / span;
        return prev[1] + t * (pt[1] - prev[1]);
      }
      prev = pt;
    }
    return prev[1];
  }

  function prodColor(t) {
    if (t === "gas") return cssVar("--gas");
    if (t === "ref") return cssVar("--ref");
    return cssVar("--oil");
  }

  function makeIcon(size, drawFn) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    drawFn(ctx, size);
    return ctx.getImageData(0, 0, size, size);
  }

  // Barril, chama e navios que percorrem dutos e rotas: mesmos desenhos do Atlas Rússia
  function flowCanvas(w, h, fn) {
    const c = document.createElement("canvas");
    c.width = w * 2;
    c.height = h * 2;
    const x = c.getContext("2d");
    x.scale(2, 2);
    fn(x);
    return x.getImageData(0, 0, w * 2, h * 2);
  }

  function registerFlowIcons(setImg) {
    const canvas = flowCanvas;
    const bg = cssVar("--bg"), o = cssVar("--oil"), rf = cssVar("--ref"), dk = isDark();
   setImg("fl-barrel",canvas(12,14,x=>{x.fillStyle=bg;x.strokeStyle=o;x.lineWidth=1.3;x.beginPath();x.moveTo(3,1.5);x.lineTo(9,1.5);x.quadraticCurveTo(11,7,9,12.5);x.lineTo(3,12.5);x.quadraticCurveTo(1,7,3,1.5);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(2.2,5);x.lineTo(9.8,5);x.moveTo(2.2,9);x.lineTo(9.8,9);x.stroke();}));
   setImg("fl-ref",canvas(12,14,x=>{x.fillStyle=bg;x.strokeStyle=rf;x.lineWidth=1.4;x.beginPath();x.moveTo(3,1.5);x.lineTo(9,1.5);x.quadraticCurveTo(11,7,9,12.5);x.lineTo(3,12.5);x.quadraticCurveTo(1,7,3,1.5);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(2.2,5);x.lineTo(9.8,5);x.moveTo(2.2,9);x.lineTo(9.8,9);x.stroke();}));
   [["a",0],["b",1]].forEach(([id,f])=>setImg("fl-flame-"+id,canvas(12,15,x=>{x.translate(6,8);const w=f?-.6:.6;x.beginPath();x.moveTo(0,-6.5);x.bezierCurveTo(3.8+w,-2.5,4.6,0.5,3.2,3.4);x.bezierCurveTo(2.4,5.6,-2.4,5.6,-3.2,3.4);x.bezierCurveTo(-4.6,0.5,-2.6-w,-1.5,-1.2,-3.2);x.bezierCurveTo(-.6,-1.5,0,-2.5,0,-6.5);x.closePath();x.fillStyle="#ff7a00";x.fill();x.strokeStyle=bg;x.lineWidth=1.2;x.stroke();x.beginPath();x.moveTo(0,-1.2);x.bezierCurveTo(1.9,1,2.1,2.6,1.2,3.5);x.bezierCurveTo(.4,4.1,-.9,4.1,-1.3,3.4);x.bezierCurveTo(-2,2.2,-1.2,.6,0,-1.2);x.fillStyle="#ffd54a";x.fill();})));
   const drawShip=(kind,flip,fill,halo)=>canvas(34,18,x=>{
     if(flip){x.translate(34,0);x.scale(-1,1);}
     const shape=()=>{
       x.beginPath();
       x.moveTo(2.2,10.3);x.lineTo(6.7,10.3);x.lineTo(8.5,12.0);x.lineTo(25.2,12.0);
       x.lineTo(26.9,10.3);x.lineTo(31.4,10.3);x.lineTo(29.8,15.3);x.lineTo(5.4,15.3);x.closePath();
       if(kind==="gas"){
         [10.8,16.0,21.2].forEach(cx=>{
           x.moveTo(cx-2.1,11.35);x.arc(cx,11.35,2.1,Math.PI,0,false);x.closePath();
           x.rect(cx-1.1,9.0,2.2,0.55);
         });
         x.moveTo(25.3,11.35);x.lineTo(26.1,7.3);x.lineTo(25.2,7.3);x.lineTo(25.2,5.6);
         x.lineTo(27.3,5.6);x.lineTo(27.3,3.1);x.lineTo(28.0,3.1);x.lineTo(28.0,5.6);
         x.lineTo(28.5,5.6);x.lineTo(28.5,4.1);x.lineTo(29.1,4.1);x.lineTo(29.1,5.6);
         x.lineTo(29.6,5.6);x.lineTo(29.6,10.0);x.lineTo(26.6,10.0);x.lineTo(25.7,11.35);x.closePath();
       }else{
         x.rect(8.7,11.0,16.3,0.45);
         x.rect(13.2,8.4,0.85,2.7);
         x.rect(19.5,8.4,0.85,2.7);
         x.moveTo(25.3,11.35);x.lineTo(26.1,7.3);x.lineTo(25.2,7.3);x.lineTo(25.2,5.6);
         x.lineTo(27.2,5.6);x.lineTo(27.2,4.0);x.lineTo(27.8,4.0);x.lineTo(27.8,5.6);
         x.lineTo(28.3,5.6);x.lineTo(28.3,3.0);x.lineTo(29.0,3.0);x.lineTo(29.0,5.6);
         x.lineTo(29.6,5.6);x.lineTo(29.6,10.0);x.lineTo(26.6,10.0);x.lineTo(25.7,11.35);x.closePath();
       }
     };
     shape();x.lineJoin="round";x.lineWidth=1.6;x.strokeStyle=halo;x.stroke();
     shape();x.fillStyle=fill;x.fill();
     x.save();x.globalCompositeOperation="destination-out";x.fillStyle="#000";
     if(kind==="gas"){
       x.beginPath();x.moveTo(25.8,6.2);x.lineTo(28.0,6.2);x.lineTo(28.0,7.2);x.lineTo(26.2,7.2);x.closePath();x.fill();
       x.fillRect(28.4,6.2,0.75,1.0);
       x.fillRect(26.7,8.3,0.75,0.65);x.fillRect(27.9,8.3,0.75,0.65);
     }else{
       x.beginPath();x.moveTo(25.8,6.2);x.lineTo(28.0,6.2);x.lineTo(28.0,7.2);x.lineTo(26.2,7.2);x.closePath();x.fill();
       x.fillRect(28.4,6.2,0.75,1.0);
       x.fillRect(26.3,8.3,0.65,0.65);x.fillRect(27.3,8.3,0.65,0.65);x.fillRect(28.3,8.3,0.65,0.65);
     }
     x.restore();
   });
   const gasHalo=dk?"#0e1320":"#6b4c00",oilHalo=dk?"rgba(241,243,247,0.85)":"rgba(255,255,255,0.9)",refHalo=dk?"#0e1320":"rgba(255,255,255,0.92)";
   setImg("fl-ship-oil-l",drawShip("oil",false,"#111418",oilHalo));
   setImg("fl-ship-oil-r",drawShip("oil",true,"#111418",oilHalo));
   setImg("fl-ship-ref-l",drawShip("oil",false,rf,refHalo));
   setImg("fl-ship-ref-r",drawShip("oil",true,rf,refHalo));
   setImg("fl-ship-gas-l",drawShip("gas",false,"#ffbf00",gasHalo));
   setImg("fl-ship-gas-r",drawShip("gas",true,"#ffbf00",gasHalo));
  }

  function registerIcons() {
    if (!map) return;
    const bgEdge = isDark() ? "#0f141d" : "#ffffff";
    const oil = cssVar("--oil");
    const gas = cssVar("--gas");
    const gasEdge = cssVar("--gasEdge");
    const ref = cssVar("--ref");
    const lng = cssVar("--lng");

    const setImg = (id, img) => {
      if (map.hasImage(id)) map.updateImage(id, img);
      else map.addImage(id, img, { pixelRatio: 2 });
    };
    registerFlowIcons(setImg);

    const drawHub = (fill, stroke) =>
      makeIcon(24, (ctx, s) => {
        ctx.translate(s / 2, s / 2);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = fill;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.rect(-6, -6, 12, 12);
        ctx.fill();
        ctx.stroke();
      });

    setImg("hub-oil", drawHub(oil, bgEdge));
    setImg("hub-gas", drawHub(gas, gasEdge));
    setImg("hub-ref", drawHub(ref, bgEdge));
    setImg(
      "hub-both",
      makeIcon(24, (ctx, s) => {
        ctx.translate(s / 2, s / 2);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = oil;
        ctx.beginPath();
        ctx.rect(-6, -6, 6, 12);
        ctx.fill();
        ctx.fillStyle = gas;
        ctx.beginPath();
        ctx.rect(0, -6, 6, 12);
        ctx.fill();
        ctx.strokeStyle = bgEdge;
        ctx.lineWidth = 2.2;
        ctx.strokeRect(-6, -6, 12, 12);
      })
    );

    const drawLng = (up) =>
      makeIcon(26, (ctx, s) => {
        ctx.fillStyle = lng;
        ctx.strokeStyle = bgEdge;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        if (up) {
          ctx.moveTo(s / 2, 4);
          ctx.lineTo(s - 4, s - 5);
          ctx.lineTo(4, s - 5);
        } else {
          ctx.moveTo(4, 5);
          ctx.lineTo(s - 4, 5);
          ctx.lineTo(s / 2, s - 4);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

    setImg("lng-exp", drawLng(true));
    setImg("lng-imp", drawLng(false));
  }

  function ensureClioAndSeaMask() {
    if (CLP && seaMaskFeat) return Promise.resolve(true);
    if (clioLoadPromise) return clioLoadPromise;
    clioLoadPromise = Promise.all([
      CLP ? Promise.resolve(CLP) : fetchJson(`${SHARED}fronteiras_clio.json?v=sh3`),
      seaMaskFeat ? Promise.resolve(seaMaskFeat) : fetchJson(`${SHARED}sea_mask.json`),
    ])
      .then(([clioData, seaData]) => {
        CLP = clioData;
        seaMaskFeat = feat(seaData, {});
        return true;
      })
      .catch(() => false);
    return clioLoadPromise;
  }

  function clioSnapshotFor(year) {
    if (!CLP || !Array.isArray(CLP.st) || !CLP.st.length) return null;
    let best = CLP.st[0];
    for (const s of CLP.st) {
      if (s.y <= year) best = s;
      else break;
    }
    return best;
  }

  function decodeClioGeom(gi) {
    const g = CLP.geo[gi];
    if (!g.c) {
      const topoGeom = CLP.topo.objects.r.geometries[gi];
      g.c = window.topojson.feature(CLP.topo, topoGeom).geometry.coordinates;
    }
    return g;
  }

  function dedupLabels(rawList) {
    const kept = [];
    return [...rawList]
      .sort((a, b) => b[2] - a[2])
      .filter(([n, [x, y]]) => {
        const dup = kept.some(
          ([m, u, v]) => m === n && Math.hypot((x - u) * Math.cos((y * Math.PI) / 180), y - v) < 14
        );
        if (dup) return false;
        kept.push([n, x, y]);
        return true;
      });
  }

  function buildHistSnapshotData(st) {
    if (clioSnapCache.has(st.y)) return clioSnapCache.get(st.y);
    const borderLines = [];
    const polGroups = new Map();
    const rawLabels = [];

    for (const gi of st.i) {
      const g = decodeClioGeom(gi);
      const pol = CLP.pol[g.o];
      for (const poly of g.c) {
        for (const ring of poly) {
          borderLines.push(ring);
        }
      }
      let grp = polGroups.get(g.o);
      if (!grp) {
        grp = { pol, coords: [] };
        polGroups.set(g.o, grp);
      }
      for (const poly of g.c) {
        grp.coords.push(poly);
      }
      for (const [x, y, s] of g.l || []) {
        rawLabels.push([pol.n, [x, y], s]);
      }
    }

    for (const [x, y, n] of st.g || []) {
      rawLabels.push([n, [x, y], 1]);
    }

    const histBordersFC = fc([feat({ type: "MultiLineString", coordinates: borderLines }, {})]);
    const histLabelsFC = fc(
      dedupLabels(rawLabels).map(([n, coords]) => feat({ type: "Point", coordinates: coords }, { n }))
    );

    const polEntries = [...polGroups.values()];
    const out = { y: st.y, histBordersFC, histLabelsFC, polEntries };
    clioSnapCache.set(st.y, out);
    return out;
  }

  function assetVisibleProduct(t, products) {
    if (t === "both") return products.oil || products.gas;
    if (t === "oil") return products.oil;
    if (t === "gas") return products.gas;
    if (t === "ref") return products.ref;
    return true;
  }

  // ---- Vínculo empresa ↔ ativo (única implementação; o painel usa via window.mundoMatch) ----
  const compRxCache = new Map();
  function companyRegex(comp) {
    if (!compRxCache.has(comp.k)) compRxCache.set(comp.k, new RegExp(comp.rx, "i"));
    return compRxCache.get(comp.k);
  }

  // Com histórico de operadores, vale só ele; sem histórico (hubs), vale a descrição.
  function itemMatchesCompany(item, comp) {
    if (!comp || !comp.rx) return false;
    if (comp.atlases && !comp.atlases.includes(item.atlas)) return false;
    const re = companyRegex(comp);
    const rows = item.ops || item.op;
    if (Array.isArray(rows) && rows.length) {
      return rows.some(
        (r) => Array.isArray(r) && typeof r[2] === "string" && !(comp.until && r[0] > comp.until) && re.test(r[2])
      );
    }
    if (comp.until && !(item.y <= comp.until)) return false;
    return [item.d, item.desc, ...(Array.isArray(item.note) ? item.note : [])].some(
      (s) => typeof s === "string" && re.test(s)
    );
  }

  // Empresa citada primeiro no texto de um operador
  function companyForOp(text, atlasId, from) {
    if (!text) return null;
    let best = null;
    let at = Infinity;
    for (const c of COMP) {
      if (!c.rx || (atlasId && c.atlases && !c.atlases.includes(atlasId))) continue;
      if (c.until && from > c.until) continue;
      const m = companyRegex(c).exec(text);
      if (m && m.index < at) {
        at = m.index;
        best = c;
      }
    }
    return best;
  }

  window.mundoMatch = { item: itemMatchesCompany, op: companyForOp };

  function buildModernCountryFeatures(state) {
    const dark = isDark();
    const focus = state.focusAtlas;
    const active = state.activeAtlases;
    const ctryVisible = state.layers.countries !== false;

    const baseList = [];
    const coloredList = [];

    for (const f of worldFeatures) {
      const iso = f.properties.iso;
      const meta = atlasByIso.get(iso);
      baseList.push(f);
      if (!ctryVisible || !meta || !active.has(meta.id)) continue;
      const mc = meta.mapColors;
      if (!mc) continue;
      const dimmed = Boolean(focus && focus !== meta.id);
      coloredList.push({
        type: "Feature",
        geometry: f.geometry,
        properties: {
          iso,
          name: f.properties.name,
          atlas: meta.id,
          atlasLabel: meta.label,
          fill: dark ? mc.fillDark : mc.fillLight,
          edge: dark ? mc.edgeDark : mc.edgeLight,
          fillOp: dimmed ? 0.25 : 1,
          edgeW: focus === meta.id ? 1.8 : 1.1,
          edgeOp: dimmed ? 0.35 : 0.9,
        },
      });
    }
    return { base: fc(baseList), colored: fc(coloredList) };
  }

  function buildHistCountryColoredFeatures(snapData, state) {
    const dark = isDark();
    const focus = state.focusAtlas;
    const active = state.activeAtlases;
    const ctryVisible = state.layers.countries !== false;
    if (!ctryVisible) return EMPTY;

    const coloredList = [];
    for (const grp of snapData.polEntries) {
      const meta = matchHistAtlas(grp.pol);
      if (!meta || !active.has(meta.id)) continue;
      const mc = meta.mapColors;
      if (!mc) continue;
      const dimmed = Boolean(focus && focus !== meta.id);
      coloredList.push({
        type: "Feature",
        geometry: splitAM({ type: "MultiPolygon", coordinates: grp.coords }),
        properties: {
          name: grp.pol.n,
          atlas: meta.id,
          atlasLabel: meta.label,
          histYear: snapData.y,
          fill: dark ? mc.fillDark : mc.fillLight,
          edge: dark ? mc.edgeDark : mc.edgeLight,
          fillOp: dimmed ? 0.25 : 1,
          edgeW: focus === meta.id ? 1.8 : 1.1,
          edgeOp: dimmed ? 0.35 : 0.9,
        },
      });
    }
    return fc(coloredList);
  }

  function setLayerVis(id, visible) {
    if (!map || !map.getLayer(id)) return;
    map.setLayoutProperty(id, "visibility", visible ? "visible" : "none");
  }

  function updateMapData(state) {
    lastState = state;
    if (!map || !styleReady) return;
    const Y = state.year;
    const active = state.activeAtlases;
    const prod = state.products;
    const lay = state.layers;
    const showPlanned = Boolean(lay.planned);
    const comp = state.selectedCompany;

    // 1. Países e Fronteiras Históricas (fronteiras_clio.json <= 1991; world_hi.json >= 1992)
    const wantHist = Boolean(lay.histBorders) && Y <= 1991;
    const modern = buildModernCountryFeatures(state);
    if (!baseWorldSet) {
      map.getSource("ctry-base")?.setData(modern.base);
      map.getSource("ctry-lab")?.setData(countryLabelFeatures());
      baseWorldSet = true;
    }

    const clioSnap = wantHist && CLP && seaMaskFeat ? clioSnapshotFor(Y) : null;
    const useHist = Boolean(clioSnap);

    if (useHist) {
      const snapData = buildHistSnapshotData(clioSnap);
      map.getSource("ctry-atlas")?.setData(buildHistCountryColoredFeatures(snapData, state));
      if (lastHistY !== clioSnap.y) {
        map.getSource("hist-lines")?.setData(snapData.histBordersFC);
        map.getSource("hist-labels")?.setData(snapData.histLabelsFC);
        lastHistY = clioSnap.y;
      }
      if (!seaMaskSet) {
        map.getSource("seamask")?.setData(seaMaskFeat);
        seaMaskSet = true;
      }
    } else {
      map.getSource("ctry-atlas")?.setData(modern.colored);
      if (lastHistY !== null) {
        map.getSource("hist-lines")?.setData(EMPTY);
        map.getSource("hist-labels")?.setData(EMPTY);
        lastHistY = null;
      }
      if (wantHist && (!CLP || !seaMaskFeat)) {
        ensureClioAndSeaMask().then((ok) => {
          if (ok && lastState) updateMapData(lastState);
        });
      }
    }

    setLayerVis("ctry-border", !useHist);
    setLayerVis("ctry-label", !useHist);
    setLayerVis("hist-border", useHist);
    setLayerVis("hist-label", useHist);
    setLayerVis("seamask", useHist);

    // 3. Bacias
    const basinFeats = [];
    const basinLabFeats = [];
    if (lay.basins !== false) {
      for (const b of (typeof BASINS !== "undefined" ? BASINS : [])) {
        if (!active.has(b.atlas)) continue;
        if (b.y !== null && b.y > Y) continue;
        const meta = atlasById.get(b.atlas);
        const col = meta?.color || "#64748b";
        if (b.g) {
          basinFeats.push(
            feat(splitAM(b.g), {
              kind: "basin",
              n: b.n,
              atlas: b.atlas,
              col,
            })
          );
        }
        if (Array.isArray(b.l)) {
          basinLabFeats.push(feat({ type: "Point", coordinates: b.l }, { n: b.n, atlas: b.atlas }));
        }
      }
    }
    map.getSource("basins")?.setData(fc(basinFeats));
    map.getSource("basins-lab")?.setData(fc(basinLabFeats));

    // 4. Sub-bacias
    const subLines = [];
    const subLabs = [];
    if (lay.basins !== false && typeof SUBBAS !== "undefined" && typeof SUBBAS_ATLAS !== "undefined") {
      for (const [k, sb] of Object.entries(SUBBAS)) {
        const at = SUBBAS_ATLAS[k];
        if (!active.has(at)) continue;
        if (sb.L) subLines.push(feat(splitLinesAM(sb.L), { atlas: at }));
        for (const lb of sb.n || []) {
          if (Array.isArray(lb.c)) subLabs.push(feat({ type: "Point", coordinates: lb.c }, { n: lb.n }));
        }
      }
    }
    map.getSource("subbas-l")?.setData(fc(subLines));
    map.getSource("subbas-t")?.setData(fc(subLabs));

    // 5. Rotas marítimas
    const seaFeats = [];
    flowPaths = [];
    if (lay.sea !== false) {
      for (const s of (typeof SEA !== "undefined" ? SEA : [])) {
        if (!active.has(s.atlas)) continue;
        if (s.y !== null && s.y > Y) continue;
        if (s.y1 && Y > s.y1) continue; // rota encerrada
        if (!assetVisibleProduct(s.t, prod)) continue;
        const seaGeom = splitLinesAM(s.L);
        addFlowPath(seaGeom, flowKind(s.t, true), 26);
        seaFeats.push(
          feat(seaGeom, {
            kind: "sea",
            n: s.n,
            t: s.t,
            atlas: s.atlas,
            c: prodColor(s.t),
          })
        );
      }
    }
    map.getSource("sea")?.setData(fc(seaFeats));

    // 6. Dutos (ativos + planejados)
    const pipeActive = [];
    const pipePlan = [];
    const selHaloLines = [];
    const selHaloPts = [];

    if (lay.pipes !== false) {
      for (const p of (typeof PIPES !== "undefined" ? PIPES : [])) {
        if (!active.has(p.atlas)) continue;
        if (!assetVisibleProduct(p.t, prod)) continue;
        const isPlan = p.y === null || p.st === "plan";
        if (isPlan && !showPlanned) continue;
        if (!isPlan && p.y > Y) continue;
        if (p.ye && p.ye < Y) continue;

        const fv = typeof FLOW !== "undefined" ? seriesVal(FLOW[p.n], Y) : null;
        const w = fv ? Math.max(1.8, Math.min(4.8, 1.6 + Math.sqrt(Math.max(0, fv)) * 0.18)) : 2.1;
        const gm = splitLinesAM(p.L);
        const props = {
          kind: "pipe",
          n: p.n,
          t: p.t,
          atlas: p.atlas,
          c: prodColor(p.t),
          w,
          flow: fv,
        };
        if (pipeFlows(p, Y)) addFlowPath(gm, flowKind(p.t, false), 16);
        if (isPlan) pipePlan.push(feat(gm, props));
        else pipeActive.push(feat(gm, props));

        const isSel =
          (state.selectedItem && state.selectedItem.kind === "pipe" && state.selectedItem.item.n === p.n) ||
          itemMatchesCompany(p, comp);
        if (isSel) selHaloLines.push(feat(gm, { c: props.c }));
      }
    }
    map.getSource("pipes")?.setData(fc(pipeActive));
    applyFlowVisibility();
    map.getSource("pipes-plan")?.setData(fc(pipePlan));

    // 7. Hubs e refinarias
    const hubFeats = [];
    if (lay.hubs !== false) {
      for (const h of (typeof HUBS !== "undefined" ? HUBS : [])) {
        if (!active.has(h.atlas)) continue;
        if (h.y !== null && h.y > Y) continue;
        if (!assetVisibleProduct(h.t, prod)) continue;
        const icon =
          h.t === "gas" ? "hub-gas" : h.t === "ref" ? "hub-ref" : h.t === "both" ? "hub-both" : "hub-oil";
        hubFeats.push(
          feat(
            { type: "Point", coordinates: h.c },
            { kind: "hub", n: h.n, t: h.t, k: h.k || "", atlas: h.atlas, icon }
          )
        );
        const isSel =
          (state.selectedItem && state.selectedItem.kind === "hub" && state.selectedItem.item.n === h.n) ||
          itemMatchesCompany(h, comp);
        if (isSel) selHaloPts.push(feat({ type: "Point", coordinates: h.c }, { r: 13 }));
      }
    }
    map.getSource("hubs")?.setData(fc(hubFeats));

    // 8. Terminais de GNL
    const lngFeats = [];
    if (lay.lng !== false && prod.gas) {
      for (const l of (typeof LNG !== "undefined" ? LNG : [])) {
        if (!active.has(l.atlas)) continue;
        const isPlan = l.y === null || /previsto/i.test(l.k || "");
        if (isPlan && !showPlanned) continue;
        if (l.y !== null && l.y > Y) continue;
        const icon = /import/i.test(l.k || "") ? "lng-imp" : "lng-exp";
        lngFeats.push(
          feat(
            { type: "Point", coordinates: l.c },
            { kind: "lng", n: l.n, k: l.k || "GNL", atlas: l.atlas, icon }
          )
        );
        const isSel =
          (state.selectedItem && state.selectedItem.kind === "lng" && state.selectedItem.item.n === l.n) ||
          itemMatchesCompany(l, comp);
        if (isSel) selHaloPts.push(feat({ type: "Point", coordinates: l.c }, { r: 14 }));
      }
    }
    map.getSource("lng")?.setData(fc(lngFeats));

    // 9. Campos de petróleo e gás
    const fieldFeats = [];
    const gasEdge = cssVar("--gasEdge");
    const bgEdge = isDark() ? "#0f141d" : "#ffffff";
    if (lay.fields !== false) {
      for (const f of (typeof FIELDS !== "undefined" ? FIELDS : [])) {
        if (!active.has(f.atlas)) continue;
        if (!assetVisibleProduct(f.t, prod)) continue;
        const isPlan = f.y === null || f.st === "und";
        const refYear = isPlan ? f.dy : f.y;
        if (isPlan && !showPlanned) continue;
        if (refYear !== null && refYear !== undefined && refYear > Y) continue;

        const fv = typeof FPROD !== "undefined" ? seriesVal(FPROD[f.n], Y) : null;
        const r = fv ? Math.max(4.5, Math.min(15, 4 + Math.sqrt(Math.max(0, fv)) * 0.25)) : 4.6;
        const fill = prodColor(f.t);
        const stroke = f.t === "gas" ? gasEdge : bgEdge;

        fieldFeats.push(
          feat(
            { type: "Point", coordinates: f.c },
            {
              kind: "field",
              n: f.n,
              t: f.t,
              atlas: f.atlas,
              r,
              c: fill,
              sc: stroke,
              op: isPlan ? 0.55 : 0.92,
              fresh: !isPlan && typeof f.y === "number" && Y - f.y >= 0 && Y - f.y <= 2 ? 1 : 0,
              prod: fv,
            }
          )
        );
        const isSel =
          (state.selectedItem && state.selectedItem.kind === "field" && state.selectedItem.item.n === f.n) ||
          itemMatchesCompany(f, comp);
        if (isSel) selHaloPts.push(feat({ type: "Point", coordinates: f.c }, { r: r + 6 }));
      }
    }
    map.getSource("fields")?.setData(fc(fieldFeats));

    // 10. Cidades
    const cityFeats = [];
    if (lay.cities !== false) {
      for (const c of (typeof CITIES !== "undefined" ? CITIES : [])) {
        if (!active.has(c.atlas)) continue;
        if (typeof c.f === "number" && c.f > Y) continue;
        cityFeats.push(feat({ type: "Point", coordinates: c.c }, { n: c.n, t: c.t || 2, atlas: c.atlas }));
      }
    }
    map.getSource("cities")?.setData(fc(cityFeats));

    // 11. Seleção (inclui bacias ou rotas selecionadas)
    if (state.selectedItem) {
      const { kind, item } = state.selectedItem;
      if (kind === "sea" && item.L && !(item.y1 && state.year > item.y1)) selHaloLines.push(feat(splitLinesAM(item.L), { c: prodColor(item.t) }));
      if (kind === "basin" && item.g) selHaloLines.push(feat(splitLinesAM(item.g.coordinates.flat()), { c: "#f59e0b" }));
    }
    map.getSource("sel-lines")?.setData(fc(selHaloLines));
    map.getSource("sel-pts")?.setData(fc(selHaloPts));

    return {
      fields: fieldFeats.length,
      pipes: pipeActive.length + pipePlan.length,
      hubs: hubFeats.length,
      lng: lngFeats.length,
      sea: seaFeats.length,
      basins: basinFeats.length,
    };
  }

  function findOriginalItem(kind, name, atlasId) {
    const mapCol = {
      field: typeof FIELDS !== "undefined" ? FIELDS : [],
      pipe: typeof PIPES !== "undefined" ? PIPES : [],
      hub: typeof HUBS !== "undefined" ? HUBS : [],
      lng: typeof LNG !== "undefined" ? LNG : [],
      sea: typeof SEA !== "undefined" ? SEA : [],
      basin: typeof BASINS !== "undefined" ? BASINS : [],
    };
    const arr = mapCol[kind] || [];
    return arr.find((x) => x.n === name && (!atlasId || x.atlas === atlasId)) || null;
  }

  function createStyle() {
    const sea = cssVar("--sea");
    const land = cssVar("--land");
    const cbord = cssVar("--cbord");
    const ink = cssVar("--ink");
    const mute = cssVar("--mute");
    const pipeCase = isDark() ? "rgba(10,14,22,0.85)" : "rgba(255,255,255,0.88)";

    return {
      version: 8,
      glyphs: GLYPHS,
      sources: {
        "ctry-base": { type: "geojson", data: EMPTY },
        "ctry-atlas": { type: "geojson", data: EMPTY },
        "ctry-lab": { type: "geojson", data: EMPTY },
        "hist-lines": { type: "geojson", data: EMPTY },
        "hist-labels": { type: "geojson", data: EMPTY },
        seamask: { type: "geojson", data: EMPTY },
        basins: { type: "geojson", data: EMPTY },
        "basins-lab": { type: "geojson", data: EMPTY },
        "subbas-l": { type: "geojson", data: EMPTY },
        "subbas-t": { type: "geojson", data: EMPTY },
        sea: { type: "geojson", data: EMPTY },
        pipes: { type: "geojson", data: EMPTY },
        "pipes-plan": { type: "geojson", data: EMPTY },
        flow: { type: "geojson", data: EMPTY },
        hubs: { type: "geojson", data: EMPTY },
        lng: { type: "geojson", data: EMPTY },
        fields: { type: "geojson", data: EMPTY },
        cities: { type: "geojson", data: EMPTY },
        "sel-lines": { type: "geojson", data: EMPTY },
        "sel-pts": { type: "geojson", data: EMPTY },
      },
      layers: [
        { id: "bg", type: "background", paint: { "background-color": sea } },
        { id: "ctry-land", type: "fill", source: "ctry-base", paint: { "fill-color": land } },
        {
          id: "ctry-atlas-fill",
          type: "fill",
          source: "ctry-atlas",
          paint: {
            "fill-color": ["get", "fill"],
            "fill-opacity": ["get", "fillOp"],
          },
        },
        { id: "ctry-border", type: "line", source: "ctry-base", paint: { "line-color": cbord, "line-width": 0.65, "line-opacity": 0.7 } },
        {
          id: "hist-border",
          type: "line",
          source: "hist-lines",
          layout: { visibility: "none", "line-join": "round" },
          paint: { "line-color": cbord, "line-width": 0.75, "line-opacity": 0.78 },
        },
        {
          id: "ctry-atlas-edge",
          type: "line",
          source: "ctry-atlas",
          paint: {
            "line-color": ["get", "edge"],
            "line-width": ["get", "edgeW"],
            "line-opacity": ["get", "edgeOp"],
          },
        },
        {
          id: "seamask",
          type: "fill",
          source: "seamask",
          layout: { visibility: "none" },
          paint: { "fill-color": sea },
        },
        {
          id: "basins-fill",
          type: "fill",
          source: "basins",
          paint: { "fill-color": ["get", "col"], "fill-opacity": 0.09 },
        },
        {
          id: "basins-line",
          type: "line",
          source: "basins",
          paint: { "line-color": ["get", "col"], "line-width": 1.1, "line-opacity": 0.45, "line-dasharray": [2, 2] },
        },
        {
          id: "subbas-line",
          type: "line",
          source: "subbas-l",
          minzoom: 4.2,
          paint: { "line-color": mute, "line-width": 0.9, "line-dasharray": [2, 2], "line-opacity": 0.6 },
        },
        {
          id: "sea-line",
          type: "line",
          source: "sea",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: { "line-color": ["get", "c"], "line-width": 1.7, "line-dasharray": [4, 3], "line-opacity": 0.72 },
        },
        {
          id: "pipes-case",
          type: "line",
          source: "pipes",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: { "line-color": pipeCase, "line-width": ["+", ["get", "w"], 2] },
        },
        {
          id: "pipes-line",
          type: "line",
          source: "pipes",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: { "line-color": ["get", "c"], "line-width": ["get", "w"], "line-opacity": 0.92 },
        },
        {
          id: "pipes-plan",
          type: "line",
          source: "pipes-plan",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: { "line-color": ["get", "c"], "line-width": 1.8, "line-dasharray": [2.5, 2.5], "line-opacity": 0.68 },
        },
        {
          id: "flow-i",
          type: "symbol",
          source: "flow",
          layout: {
            "icon-image": ["get", "ic"],
            "icon-size": ["get", "sz"],
            "icon-allow-overlap": true,
            "icon-ignore-placement": true,
          },
          paint: { "icon-opacity": ["get", "op"] },
        },
        {
          id: "sel-halo-line",
          type: "line",
          source: "sel-lines",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: { "line-color": "#f59e0b", "line-width": 7, "line-opacity": 0.45 },
        },
        {
          id: "sel-halo-pt",
          type: "circle",
          source: "sel-pts",
          paint: {
            "circle-radius": ["get", "r"],
            "circle-color": "rgba(245,158,11,0.22)",
            "circle-stroke-color": "#f59e0b",
            "circle-stroke-width": 2.4,
          },
        },
        {
          id: "cities-pt",
          type: "circle",
          source: "cities",
          minzoom: 3.4,
          paint: {
            "circle-radius": ["case", ["==", ["get", "t"], 1], 3.4, 2.4],
            "circle-color": mute,
            "circle-stroke-color": pipeCase,
            "circle-stroke-width": 1,
          },
        },
        {
          id: "hubs-pt",
          type: "symbol",
          source: "hubs",
          minzoom: 2.3,
          layout: {
            "icon-image": ["get", "icon"],
            "icon-size": 0.68,
            "icon-allow-overlap": true,
          },
        },
        {
          id: "lng-pt",
          type: "symbol",
          source: "lng",
          layout: {
            "icon-image": ["get", "icon"],
            "icon-size": 0.72,
            "icon-allow-overlap": true,
          },
        },
        {
          id: "fields-pulse",
          type: "circle",
          source: "fields",
          filter: ["==", ["get", "fresh"], 1],
          paint: {
            "circle-radius": ["+", ["get", "r"], 6],
            "circle-color": "rgba(0,0,0,0)",
            "circle-stroke-color": ["get", "c"],
            "circle-stroke-width": 2,
            "circle-stroke-opacity": 0.6,
          },
        },
        {
          id: "fields-pt",
          type: "circle",
          source: "fields",
          paint: {
            "circle-radius": ["get", "r"],
            "circle-color": ["get", "c"],
            "circle-opacity": ["get", "op"],
            "circle-stroke-color": ["get", "sc"],
            "circle-stroke-width": 1.35,
          },
        },
        {
          id: "ctry-label",
          type: "symbol",
          source: "ctry-lab",
          // países menores só aparecem com mais zoom
          filter: ["step", ["zoom"], [">=", ["get", "a"], 0.03], 2.2, [">=", ["get", "a"], 0.008], 3.2, [">=", ["get", "a"], 0.0015], 4.4, true],
          layout: {
            "text-field": ["get", "n"],
            "text-font": FONT,
            "text-size": ["interpolate", ["linear"], ["zoom"], 1, 10, 5, 13],
            "symbol-sort-key": ["-", 0, ["get", "a"]],
            "text-max-width": 8,
          },
          paint: { "text-color": mute, "text-halo-color": land, "text-halo-width": 1.2 },
        },
        {
          id: "hist-label",
          type: "symbol",
          source: "hist-labels",
          minzoom: 0,
          layout: {
            visibility: "none",
            "text-field": ["get", "n"],
            "text-font": FONT,
            "text-size": 10.5,
            "text-allow-overlap": false,
          },
          paint: { "text-color": mute, "text-halo-color": land, "text-halo-width": 1.2 },
        },
        {
          id: "basins-label",
          type: "symbol",
          source: "basins-lab",
          minzoom: 3.2,
          layout: {
            "text-field": ["get", "n"],
            "text-font": FBOLD,
            "text-size": 10.5,
            "text-allow-overlap": false,
          },
          paint: { "text-color": mute, "text-halo-color": pipeCase, "text-halo-width": 1.5 },
        },
        {
          id: "subbas-label",
          type: "symbol",
          source: "subbas-t",
          minzoom: 4.5,
          layout: {
            "text-field": ["get", "n"],
            "text-font": FONT,
            "text-size": 9.5,
          },
          paint: { "text-color": mute, "text-halo-color": pipeCase, "text-halo-width": 1.3 },
        },
        {
          id: "cities-label",
          type: "symbol",
          source: "cities",
          minzoom: 4.1,
          layout: {
            "text-field": ["get", "n"],
            "text-font": FONT,
            "text-size": 10,
            "text-offset": [0, 1.05],
            "text-anchor": "top",
          },
          paint: { "text-color": ink, "text-halo-color": pipeCase, "text-halo-width": 1.3 },
        },
        {
          id: "fields-label",
          type: "symbol",
          source: "fields",
          minzoom: 4.6,
          layout: {
            "text-field": ["get", "n"],
            "text-font": FONT,
            "text-size": 10,
            "text-offset": [0, 1.15],
            "text-anchor": "top",
          },
          paint: { "text-color": ink, "text-halo-color": pipeCase, "text-halo-width": 1.4 },
        },
      ],
    };
  }

  function wireInteractions() {
    const clickableLayers = ["fields-pt", "lng-pt", "hubs-pt", "pipes-line", "pipes-plan", "sea-line", "basins-fill"];
    hoverTip = document.getElementById("mapTip");

    map.on("mousemove", (e) => {
      const hits = map.queryRenderedFeatures(e.point, { layers: clickableLayers });
      if (hits.length) {
        map.getCanvas().style.cursor = "pointer";
        const p = hits[0].properties || {};
        const meta = atlasById.get(p.atlas);
        if (hoverTip) {
          const kindLbl = {
            field: "Campo",
            pipe: "Duto",
            hub: p.k || "Hub/Refinaria",
            lng: `GNL · ${p.k || ""}`,
            sea: "Rota marítima",
            basin: "Bacia",
          }[p.kind] || p.kind;
          let extra = "";
          if (typeof p.prod === "number" && p.prod > 0) extra = ` · ${Math.round(p.prod)} ${p.t === "gas" ? "Mm³/d" : "kbpd"}`;
          else if (typeof p.flow === "number" && p.flow > 0) extra = ` · ${Math.round(p.flow)} ${p.t === "gas" ? "Mm³/d" : "kbpd"}`;
          hoverTip.innerHTML =
            `<div class="mt-n">${p.n || ""}</div>` +
            `<div class="mt-m"><span class="badge"><span class="badge-dot" style="background:${meta?.color || "#64748b"}"></span>${meta?.shortLabel || p.atlas}</span><span>${kindLbl}${extra}</span></div>`;
          hoverTip.style.left = Math.min(window.innerWidth - 290, e.originalEvent.clientX + 14) + "px";
          hoverTip.style.top = Math.min(window.innerHeight - 80, e.originalEvent.clientY + 14) + "px";
          hoverTip.hidden = false;
        }
        return;
      }

      const ctryHits = map.queryRenderedFeatures(e.point, { layers: ["ctry-atlas-fill"] });
      if (ctryHits.length) {
        map.getCanvas().style.cursor = "pointer";
        const p = ctryHits[0].properties || {};
        if (hoverTip) {
          const meta = atlasById.get(p.atlas);
          hoverTip.innerHTML =
            `<div class="mt-n">${p.name || p.atlasLabel}</div>` +
            `<div class="mt-m"><span class="badge"><span class="badge-dot" style="background:${meta?.color || "#64748b"}"></span>${p.atlasLabel}</span><span>Clique para focar no atlas</span></div>`;
          hoverTip.style.left = Math.min(window.innerWidth - 290, e.originalEvent.clientX + 14) + "px";
          hoverTip.style.top = Math.min(window.innerHeight - 80, e.originalEvent.clientY + 14) + "px";
          hoverTip.hidden = false;
        }
        return;
      }

      map.getCanvas().style.cursor = "";
      if (hoverTip) hoverTip.hidden = true;
    });

    map.on("mouseleave", () => {
      if (hoverTip) hoverTip.hidden = true;
    });

    map.on("click", (e) => {
      const hits = map.queryRenderedFeatures(e.point, { layers: clickableLayers });
      if (hits.length) {
        const p = hits[0].properties || {};
        const orig = findOriginalItem(p.kind, p.n, p.atlas);
        if (orig && callbacks.onSelect) {
          callbacks.onSelect({ kind: p.kind, item: orig });
        }
        return;
      }

      const ctryHits = map.queryRenderedFeatures(e.point, { layers: ["ctry-atlas-fill"] });
      if (ctryHits.length && callbacks.onCountryClick) {
        const p = ctryHits[0].properties || {};
        callbacks.onCountryClick({ atlas: p.atlas, iso: p.iso, name: p.name });
        return;
      }

      if (callbacks.onClearSelect) callbacks.onClearSelect();
    });
  }

  window.mundoMap = {
    async init(containerId, opts) {
      callbacks = opts || {};
      buildMetaLookups();
      const names = fetchJson("../atlas-geografico/nomes_pt.json").catch(() => ({}));
      await Promise.all([loadMapLibre(), loadFonts()]);
      namesPt = await names;
      ensureGlyphProtocol();

      if (!wtopo) {
        wtopo = await fetchJson(SHARED + "world_hi.json");
        const geoms = wtopo.objects.countries.geometries;
        const fcWorld = window.topojson.feature(wtopo, {
          type: "GeometryCollection",
          geometries: geoms,
        });
        worldFeatures = fcWorld.features.map((f, idx) => {
          const rawId = geoms[idx]?.id ?? f.id ?? "";
          const iso = String(rawId).padStart(3, "0");
          const en = geoms[idx]?.properties?.n || f.properties?.n || iso;
          return {
            type: "Feature",
            geometry: f.geometry,
            properties: { iso, en, name: countryName(iso, en) },
          };
        });
      }

      map = new maplibregl.Map({
        container: containerId,
        style: createStyle(),
        center: [10, 22],
        zoom: 1.55,
        minZoom: 0,
        maxZoom: 11,
        attributionControl: false,
      });

      window.__mlMap = map;

      await new Promise((resolve) => {
        map.on("load", () => {
          styleReady = true;
          baseWorldSet = false;
          seaMaskSet = false;
          lastHistY = null;
          registerIcons();
          if (projMode === "globe" && typeof map.setProjection === "function") {
            map.setProjection({ type: "globe" });
          }
          wireInteractions();
          applyFlowVisibility();
          resolve();
        });
      });

      if (opts.initialState) {
        return updateMapData(opts.initialState);
      }
      return null;
    },

    update(state) {
      return updateMapData(state);
    },

    restyle() {
      if (!map) return;
      const center = map.getCenter();
      const zoom = map.getZoom();
      styleReady = false;
      map.setStyle(createStyle(), { diff: false });
      map.once("style.load", () => {
        styleReady = true;
        baseWorldSet = false;
        seaMaskSet = false;
        lastHistY = null;
        registerIcons();
        if (projMode === "globe" && typeof map.setProjection === "function") {
          map.setProjection({ type: "globe" });
        }
        map.jumpTo({ center, zoom });
        applyFlowVisibility();
        if (lastState) updateMapData(lastState);
      });
    },

    setProjection(mode) {
      projMode = mode === "globe" ? "globe" : "mercator";
      if (map && typeof map.setProjection === "function") {
        map.setProjection({ type: projMode });
      }
    },

    zoomIn() {
      if (map) map.zoomIn({ duration: 220 });
    },

    zoomOut() {
      if (map) map.zoomOut({ duration: 220 });
    },

    // Enquadra das Américas ao Extremo Oriente na área livre das cortinas
    resetWorld(duration = 650) {
      if (!map) return;
      const narrow = map.getContainer().clientWidth < 700;
      map.fitBounds(narrow ? [[-122, -35], [100, 70]] : [[-132, -38], [152, 72]], { padding: 8, duration });
    },

    flyToBounds(bbox) {
      if (!map || !Array.isArray(bbox) || bbox.length !== 4) return;
      map.fitBounds(
        [
          [bbox[0], bbox[1]],
          [bbox[2], bbox[3]],
        ],
        { padding: 42, duration: 750, maxZoom: 6.5 }
      );
    },

    flyToPoint(lon, lat, zoom) {
      if (!map) return;
      map.flyTo({ center: [lon, lat], zoom: zoom || 5.2, duration: 650 });
    },

    resize() {
      if (map) map.resize();
    },

    setFlowAnim(on) {
      flowOn = Boolean(on);
      applyFlowVisibility();
      return flowOn;
    },

    isFlowAnim() {
      return flowOn;
    },

    setFlowSpeed(v) {
      flowSpeed = Math.max(0.25, Math.min(4, Number(v) || 1));
    },

    // Compensa as cortinas laterais sobrepostas ao mapa (centro visual do mapa livre)
    setPadding(p, duration = 350) {
      if (!map) return;
      const pad = { top: p.top || 0, bottom: p.bottom || 0, left: p.left || 0, right: p.right || 0 };
      map.easeTo({ padding: pad, duration });
    },
  };
})();
