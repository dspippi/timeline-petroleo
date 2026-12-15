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
  let animRaf = 0;
  let lastDashStep = -1;
  const DASH_SEQ = [
    [0, 4, 3], [0.5, 4, 2.5], [1, 4, 2], [1.5, 4, 1.5], [2, 4, 1], [2.5, 4, 0.5], [3, 4, 0],
    [0, 0.5, 3, 3.5], [0, 1, 3, 3], [0, 1.5, 3, 2.5], [0, 2, 3, 2], [0, 2.5, 3, 1.5], [0, 3, 3, 1], [0, 3.5, 3, 0.5],
  ];

  function applyFlowVisibility() {
    for (const id of ["pipes-flow", "sea-flow", "fields-pulse"]) setLayerVis(id, flowOn);
  }

  function animateFrame(ts) {
    animRaf = requestAnimationFrame(animateFrame);
    if (!map || !styleReady || !flowOn) return;
    const step = Math.floor((ts * flowSpeed) / 75) % DASH_SEQ.length;
    if (step !== lastDashStep) {
      lastDashStep = step;
      if (map.getLayer("pipes-flow")) map.setPaintProperty("pipes-flow", "line-dasharray", DASH_SEQ[step]);
      if (map.getLayer("sea-flow")) map.setPaintProperty("sea-flow", "line-dasharray", DASH_SEQ[(DASH_SEQ.length - step) % DASH_SEQ.length]);
    }
    if (map.getLayer("fields-pulse")) {
      const ph = ((ts / 1400) % 1);
      map.setPaintProperty("fields-pulse", "circle-radius", ["+", ["get", "r"], 2 + ph * 12]);
      map.setPaintProperty("fields-pulse", "circle-stroke-opacity", 0.9 * (1 - ph));
    }
  }

  function startAnimLoop() {
    if (!animRaf) animRaf = requestAnimationFrame(animateFrame);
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
      CLP ? Promise.resolve(CLP) : fetchJson(`${SHARED}fronteiras_clio.json?v=sh2`),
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

  function compileCompanyMatcher(comp) {
    if (!comp) return null;
    const parts = [];
    if (comp.rx) parts.push(comp.rx);
    else if (comp.n) parts.push(comp.n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    if (!parts.length) return null;
    try {
      return new RegExp(parts.join("|"), "i");
    } catch {
      return null;
    }
  }

  function itemMatchesCompany(kind, item, re, comp) {
    if (!re) return false;
    if (comp?.atlases && !comp.atlases.includes(item.atlas)) return false;
    const ops = item.ops || item.op || [];
    for (const row of ops) {
      if (Array.isArray(row) && typeof row[2] === "string" && re.test(row[2])) return true;
    }
    if (typeof item.d === "string" && re.test(item.d)) return true;
    if (typeof item.desc === "string" && re.test(item.desc)) return true;
    if (Array.isArray(item.note) && item.note.some((n) => re.test(String(n)))) return true;
    if (kind === "hub" && typeof item.k === "string" && re.test(item.k)) return true;
    return false;
  }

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
    const compRe = compileCompanyMatcher(state.selectedCompany);

    // 1. Países e Fronteiras Históricas (fronteiras_clio.json <= 1991; world_hi.json >= 1992)
    const wantHist = Boolean(lay.histBorders) && Y <= 1991;
    const modern = buildModernCountryFeatures(state);
    if (!baseWorldSet) {
      map.getSource("ctry-base")?.setData(modern.base);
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
    if (lay.sea !== false) {
      for (const s of (typeof SEA !== "undefined" ? SEA : [])) {
        if (!active.has(s.atlas)) continue;
        if (s.y !== null && s.y > Y) continue;
        if (!assetVisibleProduct(s.t, prod)) continue;
        seaFeats.push(
          feat(splitLinesAM(s.L), {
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
        if (isPlan) pipePlan.push(feat(gm, props));
        else pipeActive.push(feat(gm, props));

        const isSel =
          (state.selectedItem && state.selectedItem.kind === "pipe" && state.selectedItem.item.n === p.n) ||
          (compRe && itemMatchesCompany("pipe", p, compRe, state.selectedCompany));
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
          (compRe && itemMatchesCompany("hub", h, compRe, state.selectedCompany));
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
          (compRe && itemMatchesCompany("lng", l, compRe, state.selectedCompany));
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
          (compRe && itemMatchesCompany("field", f, compRe, state.selectedCompany));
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
      if (kind === "sea" && item.L) selHaloLines.push(feat(splitLinesAM(item.L), { c: prodColor(item.t) }));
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
          id: "sea-flow",
          type: "line",
          source: "sea",
          layout: { "line-cap": "butt", "line-join": "round" },
          paint: { "line-color": "rgba(255,255,255,0.8)", "line-width": 1.1, "line-dasharray": DASH_SEQ[0] },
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
          id: "pipes-flow",
          type: "line",
          source: "pipes",
          layout: { "line-cap": "butt", "line-join": "round" },
          paint: {
            "line-color": "rgba(255,255,255,0.92)",
            "line-width": ["max", 1, ["*", ["get", "w"], 0.42]],
            "line-dasharray": DASH_SEQ[0],
          },
        },
        {
          id: "pipes-plan",
          type: "line",
          source: "pipes-plan",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: { "line-color": ["get", "c"], "line-width": 1.8, "line-dasharray": [2.5, 2.5], "line-opacity": 0.68 },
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
          id: "hist-label",
          type: "symbol",
          source: "hist-labels",
          minzoom: 1.5,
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
      await Promise.all([loadMapLibre(), loadFonts()]);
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
          const name = geoms[idx]?.properties?.n || f.properties?.n || iso;
          return {
            type: "Feature",
            geometry: f.geometry,
            properties: { iso, name },
          };
        });
      }

      map = new maplibregl.Map({
        container: containerId,
        style: createStyle(),
        center: [10, 22],
        zoom: 1.55,
        minZoom: 1.1,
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
          startAnimLoop();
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
        lastDashStep = -1;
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

    resetWorld() {
      if (!map) return;
      map.flyTo({ center: [10, 22], zoom: 1.55, duration: 650 });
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
    setPadding(p) {
      if (!map) return;
      const pad = { top: p.top || 0, bottom: p.bottom || 0, left: p.left || 0, right: p.right || 0 };
      map.easeTo({ padding: pad, duration: 350 });
    },
  };
})();
