/* Atlas Geográfico Mundial — Motor MapLibre GL (v5.6+)
   Combina relevo hipsométrico (color-relief + hillshade + terreno 3D sobre Terrarium DEM),
   Top-O-Map (Copernicus 30m / OpenTopoMap), fronteiras históricas Cliopatria (1299–1991),
   fronteiras contemporâneas (world_hi.json + nomes_pt.json), acidentes geográficos e medidor geodésico. */
(() => {
  "use strict";

  const SHARED = "../atlas-shared/";
  const VENDOR = SHARED + "vendor/";
  const GLYPHS = "mlf://{fontstack}/{range}";
  const FONT = ["NotoSans-Regular"];
  const FBOLD = ["NotoSans-Bold"];

  const EMPTY = { type: "FeatureCollection", features: [] };
  const fc = (features) => ({ type: "FeatureCollection", features });
  const feat = (geometry, properties) => ({ type: "Feature", geometry, properties: properties || {} });

  let map = null;
  let styleReady = false;
  let protocolRegistered = false;
  let projMode = "mercator";
  let terrain3D = false;
  let measureMode = false;
  let measurePts = [];

  let wtopo = null;
  let worldFeatures = [];
  let worldLabelsFC = EMPTY;
  let nomesPt = {};
  let CLP = null;
  let seaMaskFeat = null;
  let clioLoadPromise = null;
  const clioSnapCache = new Map();
  let lastHistY = null;
  let baseWorldSet = false;
  let seaMaskSet = false;
  let staticGeoSet = false;
  let lastState = null;
  let callbacks = {};
  let selectedEntityName = null;

  // Paleta cartográfica suave para diferenciar territórios/impérios sem poluir o relevo
  const PALETTE_LIGHT = [
    "#d97757", "#5b8e7d", "#7b8cde", "#d4a359", "#b07aa1",
    "#68a0b0", "#c97b84", "#84a970", "#9c89b8", "#c29263",
    "#5c9ead", "#b5838d", "#7f9c6c", "#8e9aaf", "#d08c60",
  ];
  const PALETTE_DARK = [
    "#b85d43", "#417061", "#5868b0", "#ad813d", "#8d5b80",
    "#497d8c", "#a35b64", "#628550", "#776691", "#996f46",
    "#407a87", "#8f616b", "#5c784b", "#667287", "#a86b43",
  ];

  function hashColor(name, dark) {
    let h = 2166136261;
    const s = String(name || "");
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const pal = dark ? PALETTE_DARK : PALETTE_LIGHT;
    return pal[Math.abs(h) % pal.length];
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

  function loadScript(src) {
    return new Promise((ok, no) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = ok;
      s.onerror = () => no(new Error(`Falha ao carregar ${src}`));
      document.head.appendChild(s);
    });
  }

  function loadMapLibre() {
    if (window.maplibregl && window.topojson) return Promise.resolve();
    const tasks = [];
    if (!window.maplibregl) {
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = VENDOR + "maplibre-gl.css";
      document.head.appendChild(l);
      tasks.push(loadScript(VENDOR + "maplibre-gl.js"));
    }
    if (!window.topojson) {
      tasks.push(loadScript(VENDOR + "topojson-client.min.js"));
    }
    return Promise.all(tasks);
  }

  function loadFonts() {
    if (window.MLF) return Promise.resolve();
    return loadScript(SHARED + "ml_fonts.js");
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

  // Corte seguro no antimeridiano (±180°) para polígonos históricos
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

  // Centro aproximado de um polígono/multipolígono (usa maior anel)
  function roughCenter(geom) {
    const polys = geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates || [];
    let bestRing = null;
    let bestArea = -1;
    for (const poly of polys) {
      const ring = poly[0];
      if (!ring || ring.length < 3) continue;
      let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      for (const p of ring) {
        if (p[0] < minX) minX = p[0];
        if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1];
        if (p[1] > maxY) maxY = p[1];
      }
      const area = (maxX - minX) * (maxY - minY);
      if (area > bestArea) {
        bestArea = area;
        bestRing = { ring, minX, maxX, minY, maxY };
      }
    }
    if (!bestRing) return null;
    let sx = 0, sy = 0;
    for (const p of bestRing.ring) {
      sx += p[0];
      sy += p[1];
    }
    return {
      center: [sx / bestRing.ring.length, sy / bestRing.ring.length],
      area: bestArea,
      bbox: [bestRing.minX, bestRing.minY, bestRing.maxX, bestRing.maxY],
    };
  }

  // Grade geográfica (paralelos, meridianos, Equador, Trópicos, Círculos Polares)
  function buildGraticule() {
    const regular = [];
    const special = [];
    const labels = [];

    for (let lon = -180; lon <= 180; lon += 15) {
      const pts = [];
      for (let lat = -85; lat <= 85; lat += 5) pts.push([lon, lat]);
      if (lon === 0) {
        special.push(feat({ type: "LineString", coordinates: pts }, { kind: "prime", n: "Greenwich 0°" }));
      } else {
        regular.push(feat({ type: "LineString", coordinates: pts }, { kind: "meridian" }));
      }
      if (lon !== -180 && lon !== 180 && lon % 30 === 0) {
        const lbl = lon === 0 ? "0°" : `${Math.abs(lon)}°${lon > 0 ? "L" : "O"}`;
        labels.push(feat({ type: "Point", coordinates: [lon, 2.5] }, { n: lbl }));
      }
    }

    for (let lat = -75; lat <= 75; lat += 15) {
      const pts = [];
      for (let lon = -180; lon <= 180; lon += 5) pts.push([lon, lat]);
      if (lat === 0) {
        special.push(feat({ type: "LineString", coordinates: pts }, { kind: "equator", n: "Equador" }));
      } else {
        regular.push(feat({ type: "LineString", coordinates: pts }, { kind: "parallel" }));
      }
      if (lat !== 0 && lat % 30 === 0) {
        const lbl = `${Math.abs(lat)}°${lat > 0 ? "N" : "S"}`;
        labels.push(feat({ type: "Point", coordinates: [-168, lat] }, { n: lbl }));
      }
    }

    const tropics = [
      [23.436, "Trópico de Câncer"],
      [-23.436, "Trópico de Capricórnio"],
      [66.564, "Círculo Polar Ártico"],
      [-66.564, "Círculo Polar Antártico"],
    ];
    for (const [lat, name] of tropics) {
      const pts = [];
      for (let lon = -180; lon <= 180; lon += 6) pts.push([lon, lat]);
      special.push(feat({ type: "LineString", coordinates: pts }, { kind: "tropic", n: name }));
      labels.push(feat({ type: "Point", coordinates: [-35, lat + (lat > 0 ? 1.5 : -1.5)] }, { n: name }));
    }

    return { regular: fc(regular), special: fc(special), labels: fc(labels) };
  }

  // Distância geodésica (Haversine) e pontos de arco grande-círculo
  function haversineKm(a, b) {
    const R = 6371.0088;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(b[1] - a[1]);
    const dLon = toRad(b[0] - a[0]);
    const la1 = toRad(a[1]);
    const la2 = toRad(b[1]);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  function greatCircleSegment(a, b, steps = 40) {
    const toRad = (d) => (d * Math.PI) / 180;
    const toDeg = (r) => (r * 180) / Math.PI;
    const lat1 = toRad(a[1]), lon1 = toRad(a[0]);
    const lat2 = toRad(b[1]), lon2 = toRad(b[0]);
    const d = 2 * Math.asin(Math.min(1, Math.sqrt(
      Math.sin((lat2 - lat1) / 2) ** 2 +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin((lon2 - lon1) / 2) ** 2
    )));
    if (d < 1e-6) return [a, b];
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const A = Math.sin((1 - f) * d) / Math.sin(d);
      const B = Math.sin(f * d) / Math.sin(d);
      const x = A * Math.cos(lat1) * Math.cos(lon1) + B * Math.cos(lat2) * Math.cos(lon2);
      const y = A * Math.cos(lat1) * Math.sin(lon1) + B * Math.cos(lat2) * Math.sin(lon2);
      const z = A * Math.sin(lat1) + B * Math.sin(lat2);
      pts.push([toDeg(Math.atan2(y, x)), toDeg(Math.atan2(z, Math.hypot(x, y)))]);
    }
    return pts;
  }

  function updateMeasureLayer() {
    if (!map || !styleReady) return;
    const lineFeats = [];
    const ptFeats = [];
    let totalKm = 0;
    for (let i = 0; i < measurePts.length; i++) {
      const pt = measurePts[i];
      if (i > 0) {
        const segKm = haversineKm(measurePts[i - 1], pt);
        totalKm += segKm;
        const arc = greatCircleSegment(measurePts[i - 1], pt, 36);
        // Quebra no antimeridiano
        let cur = [arc[0]];
        for (let k = 1; k < arc.length; k++) {
          if (Math.abs(arc[k][0] - arc[k - 1][0]) > 180) {
            if (cur.length > 1) lineFeats.push(feat({ type: "LineString", coordinates: cur }, {}));
            cur = [arc[k]];
          } else {
            cur.push(arc[k]);
          }
        }
        if (cur.length > 1) lineFeats.push(feat({ type: "LineString", coordinates: cur }, {}));
      }
      ptFeats.push(feat({ type: "Point", coordinates: pt }, {
        idx: i + 1,
        lbl: i === 0 ? "Início" : `${Math.round(totalKm).toLocaleString("pt-BR")} km`,
      }));
    }
    map.getSource("measure-lines")?.setData(fc(lineFeats));
    map.getSource("measure-pts")?.setData(fc(ptFeats));
    if (callbacks.onMeasureChange) {
      callbacks.onMeasureChange({ points: measurePts.slice(), totalKm });
    }
  }

  // Carregamento sob demanda de Cliopatria + sea_mask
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
        if (callbacks.onClioReady) {
          callbacks.onClioReady(CLP.st.map((s) => s.y));
        }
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
          ([m, u, v]) => m === n && Math.hypot((x - u) * Math.cos((y * Math.PI) / 180), y - v) < 12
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
        for (const ring of poly) borderLines.push(ring);
      }
      let grp = polGroups.get(g.o);
      if (!grp) {
        grp = { pol, coords: [], maxScore: 0, labelPt: null };
        polGroups.set(g.o, grp);
      }
      for (const poly of g.c) grp.coords.push(poly);
      for (const [x, y, s] of g.l || []) {
        rawLabels.push([pol.n, [x, y], s]);
        if (s > grp.maxScore) {
          grp.maxScore = s;
          grp.labelPt = [x, y];
        }
      }
    }

    for (const [x, y, n] of st.g || []) {
      rawLabels.push([n, [x, y], 1]);
    }

    const histBordersFC = fc([feat({ type: "MultiLineString", coordinates: borderLines }, {})]);
    const histLabelsFC = fc(
      dedupLabels(rawLabels).map(([n, coords, s]) => feat({ type: "Point", coordinates: coords }, { n, s }))
    );

    const polEntries = [...polGroups.values()];
    const dark = isDark();
    const polFeatsLight = [];
    const polFeatsDark = [];
    const polSummary = [];

    for (const grp of polEntries) {
      const gm = splitAM({ type: "MultiPolygon", coordinates: grp.coords });
      const center = grp.labelPt || roughCenter(gm)?.center || [0, 0];
      polFeatsLight.push(feat(gm, {
        kind: "polity",
        n: grp.pol.n,
        y: st.y,
        fill: hashColor(grp.pol.n, false),
      }));
      polFeatsDark.push(feat(gm, {
        kind: "polity",
        n: grp.pol.n,
        y: st.y,
        fill: hashColor(grp.pol.n, true),
      }));
      polSummary.push({ name: grp.pol.n, center, score: grp.maxScore, year: st.y, isHist: true });
    }
    polSummary.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, "pt-BR"));

    const out = {
      y: st.y,
      histBordersFC,
      histLabelsFC,
      polLightFC: fc(polFeatsLight),
      polDarkFC: fc(polFeatsDark),
      polSummary,
    };
    clioSnapCache.set(st.y, out);
    void dark;
    return out;
  }

  function makeIcons() {
    const setImg = (id, canvas) => {
      const ctx = canvas.getContext("2d");
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      if (map.hasImage(id)) map.removeImage(id);
      map.addImage(id, imgData, { pixelRatio: 2 });
    };
    const mk = (sz, fn) => {
      const c = document.createElement("canvas");
      c.width = sz;
      c.height = sz;
      fn(c.getContext("2d"), sz);
      return c;
    };

    // Pico (triângulo alpino)
    setImg("ico-peak", mk(24, (ctx, s) => {
      ctx.fillStyle = "#8c3b1c";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(s / 2, 3);
      ctx.lineTo(s - 3, s - 4);
      ctx.lineTo(3, s - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cume nevado
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(s / 2, 5.5);
      ctx.lineTo(s / 2 + 3.2, 11);
      ctx.lineTo(s / 2 - 3.2, 11);
      ctx.closePath();
      ctx.fill();
    }));

    // Depressão / fossa (triângulo invertido azul escuro)
    setImg("ico-trench", mk(24, (ctx, s) => {
      ctx.fillStyle = "#0b4f8a";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(3, 5);
      ctx.lineTo(s - 3, 5);
      ctx.lineTo(s / 2, s - 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }));

    // Estreito / canal (losango turquesa)
    setImg("ico-strait", mk(22, (ctx, s) => {
      ctx.translate(s / 2, s / 2);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = "#0d9488";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.fillRect(-5.5, -5.5, 11, 11);
      ctx.strokeRect(-5.5, -5.5, 11, 11);
    }));
  }

  function hypsometricRamp(dark) {
    if (dark) {
      return [
        "interpolate", ["linear"], ["elevation"],
        -6000, "#071426",
        -2000, "#0b223d",
        -200, "#123254",
        0, "#1a3b2e",
        150, "#244a35",
        500, "#3a5938",
        1000, "#5c5d3a",
        1800, "#75583a",
        2800, "#7a4c36",
        4000, "#755c52",
        5500, "#9ba5b0",
        7500, "#dce4ec",
      ];
    }
    return [
      "interpolate", ["linear"], ["elevation"],
      -6000, "#6fa3c7",
      -2000, "#8ebbd9",
      -200, "#b4d5ea",
      0, "#9bc28c",
      150, "#b5d198",
      450, "#d7df9e",
      900, "#e6d593",
      1600, "#d8b475",
      2500, "#c28d5b",
      3600, "#a66d4a",
      4800, "#b8a89d",
      6200, "#e3e8ee",
      8000, "#ffffff",
    ];
  }

  function createStyle() {
    const dark = isDark();
    const sea = cssVar("--sea");
    const land = cssVar("--land");
    const cbord = cssVar("--cbord");
    const ink = cssVar("--ink");
    const mute = cssVar("--mute");
    const halo = dark ? "rgba(11,17,27,0.88)" : "rgba(255,255,255,0.9)";

    return {
      version: 8,
      glyphs: GLYPHS,
      sources: {
        dem: {
          type: "raster-dem",
          tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
          encoding: "terrarium",
          tileSize: 256,
          maxzoom: 11,
          attribution: "Relevo: Mapzen / AWS / NASA SRTM",
        },
        "topo-rel": {
          type: "raster",
          tiles: ["https://tile.top-o-map.de/relief/{z}/{x}/{y}.png"],
          tileSize: 256,
          maxzoom: 12,
          attribution: "Top-O-Map",
        },
        "topo-full": {
          type: "raster",
          tiles: ["https://tile.top-o-map.com/{z}/{x}/{y}{ratio}.png"],
          tileSize: 256,
          maxzoom: 17,
          attribution: "Top-O-Map",
        },
        "ctry-base": { type: "geojson", data: EMPTY },
        "ctry-labels": { type: "geojson", data: EMPTY },
        "hist-polys": { type: "geojson", data: EMPTY },
        "hist-lines": { type: "geojson", data: EMPTY },
        "hist-labels": { type: "geojson", data: EMPTY },
        "sel-entity": { type: "geojson", data: EMPTY },
        seamask: { type: "geojson", data: EMPTY },
        "grat-reg": { type: "geojson", data: EMPTY },
        "grat-spec": { type: "geojson", data: EMPTY },
        "grat-lab": { type: "geojson", data: EMPTY },
        seas: { type: "geojson", data: EMPTY },
        ranges: { type: "geojson", data: EMPTY },
        "ranges-lab": { type: "geojson", data: EMPTY },
        rivers: { type: "geojson", data: EMPTY },
        "rivers-lab": { type: "geojson", data: EMPTY },
        "phys-reg": { type: "geojson", data: EMPTY },
        peaks: { type: "geojson", data: EMPTY },
        straits: { type: "geojson", data: EMPTY },
        "measure-lines": { type: "geojson", data: EMPTY },
        "measure-pts": { type: "geojson", data: EMPTY },
      },
      layers: [
        { id: "bg", type: "background", paint: { "background-color": sea } },

        // Base terrestre (usada no modo sombreado e político)
        { id: "ctry-land", type: "fill", source: "ctry-base", paint: { "fill-color": land, "fill-opacity": 1 } },

        // Relevo hipsométrico (MapLibre 5.6 color-relief)
        {
          id: "hypso-l",
          type: "color-relief",
          source: "dem",
          layout: { visibility: "visible" },
          paint: {
            "color-relief-color": hypsometricRamp(dark),
            "color-relief-opacity": 0.92,
          },
        },

        // Relevo sombreado (hillshade sobre Terrarium)
        {
          id: "hillshade-l",
          type: "hillshade",
          source: "dem",
          layout: { visibility: "visible" },
          paint: {
            "hillshade-exaggeration": 0.55,
            "hillshade-shadow-color": dark ? "#000000" : "#3a342e",
            "hillshade-highlight-color": dark ? "#7c8ea8" : "#fffdf7",
            "hillshade-accent-color": dark ? "#141d2b" : "#70665c",
          },
        },

        // Top-O-Map só relevo (Copernicus 30m)
        {
          id: "topo-rel-l",
          type: "raster",
          source: "topo-rel",
          layout: { visibility: "none" },
          paint: {
            "raster-opacity": 0.9,
            "raster-brightness-max": dark ? 0.78 : 1,
            "raster-contrast": dark ? 0.08 : 0,
          },
        },

        // Top-O-Map completo
        {
          id: "topo-full-l",
          type: "raster",
          source: "topo-full",
          layout: { visibility: "none" },
          paint: {
            "raster-opacity": 0.92,
            "raster-brightness-max": dark ? 0.78 : 1,
            "raster-contrast": dark ? 0.08 : 0,
          },
        },

        // Máscara oceânica suave no modo hipsométrico/relevo para limpar ruído marinho quando necessário
        {
          id: "seamask-tint",
          type: "fill",
          source: "seamask",
          layout: { visibility: "none" },
          paint: { "fill-color": sea, "fill-opacity": 0.48 },
        },

        // Coloração política translúcida (países atuais)
        {
          id: "ctry-tint",
          type: "fill",
          source: "ctry-base",
          paint: {
            "fill-color": ["get", "fill"],
            "fill-opacity": 0.22,
          },
        },

        // Coloração política translúcida (impérios/Estados históricos Cliopatria)
        {
          id: "hist-tint",
          type: "fill",
          source: "hist-polys",
          layout: { visibility: "none" },
          paint: {
            "fill-color": ["get", "fill"],
            "fill-opacity": 0.32,
          },
        },

        // Recorte do oceano sobre polígonos históricos (Cliopatria pode avançar sobre o mar)
        {
          id: "seamask-hist",
          type: "fill",
          source: "seamask",
          layout: { visibility: "none" },
          paint: { "fill-color": sea, "fill-opacity": 0.86 },
        },

        // Grade geográfica
        {
          id: "grat-reg-l",
          type: "line",
          source: "grat-reg",
          layout: { visibility: "visible" },
          paint: {
            "line-color": dark ? "rgba(180,205,235,0.22)" : "rgba(30,58,95,0.18)",
            "line-width": 0.65,
          },
        },
        {
          id: "grat-spec-l",
          type: "line",
          source: "grat-spec",
          layout: { visibility: "visible" },
          paint: {
            "line-color": dark ? "rgba(250,204,21,0.45)" : "rgba(180,83,9,0.42)",
            "line-width": 1.0,
            "line-dasharray": [4, 3],
          },
        },

        // Fronteiras contemporâneas
        {
          id: "ctry-border",
          type: "line",
          source: "ctry-base",
          paint: {
            "line-color": dark ? "rgba(226,232,240,0.65)" : "rgba(30,41,59,0.62)",
            "line-width": ["interpolate", ["linear"], ["zoom"], 1, 0.7, 5, 1.25],
          },
        },

        // Fronteiras históricas (Cliopatria)
        {
          id: "hist-border",
          type: "line",
          source: "hist-lines",
          layout: { visibility: "none", "line-join": "round" },
          paint: {
            "line-color": dark ? "rgba(248,220,165,0.82)" : "rgba(74,38,16,0.78)",
            "line-width": ["interpolate", ["linear"], ["zoom"], 1, 0.85, 5, 1.5],
          },
        },

        // Destaque da entidade selecionada
        {
          id: "sel-entity-line",
          type: "line",
          source: "sel-entity",
          paint: {
            "line-color": dark ? "#fbbf24" : "#b45309",
            "line-width": 2.6,
            "line-opacity": 0.95,
          },
        },

        // Grandes rios
        {
          id: "rivers-l",
          type: "line",
          source: "rivers",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": dark ? "#38bdf8" : "#0369a1",
            "line-width": ["interpolate", ["linear"], ["zoom"], 1.2, 1.2, 5, 2.5],
            "line-opacity": 0.88,
          },
        },

        // Cordilheiras (traçado topológico estilizado)
        {
          id: "ranges-l",
          type: "line",
          source: "ranges",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": dark ? "#f59e0b" : "#7c2d12",
            "line-width": ["interpolate", ["linear"], ["zoom"], 1.2, 1.8, 5, 3.0],
            "line-dasharray": [2.2, 1.6],
            "line-opacity": 0.75,
          },
        },

        // Medição geodésica
        {
          id: "measure-l",
          type: "line",
          source: "measure-lines",
          layout: { "line-cap": "round" },
          paint: {
            "line-color": "#ef4444",
            "line-width": 2.6,
            "line-dasharray": [3, 2],
          },
        },
        {
          id: "measure-p",
          type: "circle",
          source: "measure-pts",
          paint: {
            "circle-radius": 5,
            "circle-color": "#ef4444",
            "circle-stroke-color": "#ffffff",
            "circle-stroke-width": 2,
          },
        },
        {
          id: "measure-t",
          type: "symbol",
          source: "measure-pts",
          layout: {
            "text-field": ["get", "lbl"],
            "text-font": FBOLD,
            "text-size": 11,
            "text-offset": [0, -1.2],
            "text-allow-overlap": true,
          },
          paint: { "text-color": "#dc2626", "text-halo-color": "#ffffff", "text-halo-width": 1.6 },
        },

        // Rótulos de oceanos e mares
        {
          id: "seas-t",
          type: "symbol",
          source: "seas",
          layout: {
            "text-field": ["get", "n"],
            "text-font": FONT,
            "text-size": ["match", ["get", "lvl"], 0, 12, 1, 10, 9],
            "text-letter-spacing": 0.08,
            "text-max-width": 10,
          },
          paint: {
            "text-color": dark ? "rgba(147,197,253,0.72)" : "rgba(14,72,117,0.72)",
            "text-halo-color": sea,
            "text-halo-width": 1.1,
          },
        },

        // Rótulos da grade geográfica
        {
          id: "grat-lab-t",
          type: "symbol",
          source: "grat-lab",
          minzoom: 1.4,
          layout: {
            "text-field": ["get", "n"],
            "text-font": FONT,
            "text-size": 9.5,
          },
          paint: {
            "text-color": dark ? "rgba(250,204,21,0.7)" : "rgba(146,64,14,0.7)",
            "text-halo-color": halo,
            "text-halo-width": 1,
          },
        },

        // Rótulos de países contemporâneos
        {
          id: "ctry-label",
          type: "symbol",
          source: "ctry-labels",
          minzoom: 1.8,
          layout: {
            "text-field": ["get", "n"],
            "text-font": FBOLD,
            "text-size": ["interpolate", ["linear"], ["zoom"], 2, 9.5, 5, 12],
            "text-max-width": 8,
          },
          paint: { "text-color": ink, "text-halo-color": halo, "text-halo-width": 1.5 },
        },

        // Rótulos históricos (Cliopatria)
        {
          id: "hist-label",
          type: "symbol",
          source: "hist-labels",
          minzoom: 1.4,
          layout: {
            visibility: "none",
            "text-field": ["get", "n"],
            "text-font": FBOLD,
            "text-size": ["interpolate", ["linear"], ["zoom"], 1.5, 10, 5, 12.5],
            "text-max-width": 9,
          },
          paint: {
            "text-color": dark ? "#fde68a" : "#451a03",
            "text-halo-color": halo,
            "text-halo-width": 1.6,
          },
        },

        // Planaltos, desertos e bacias
        {
          id: "phys-reg-t",
          type: "symbol",
          source: "phys-reg",
          minzoom: 2.0,
          layout: {
            "text-field": ["get", "n"],
            "text-font": FONT,
            "text-size": 10.5,
            "text-max-width": 9,
          },
          paint: {
            "text-color": dark ? "#fcd34d" : "#78350f",
            "text-halo-color": halo,
            "text-halo-width": 1.4,
          },
        },

        // Rótulos de cordilheiras
        {
          id: "ranges-t",
          type: "symbol",
          source: "ranges-lab",
          minzoom: 1.8,
          layout: {
            "text-field": ["get", "n"],
            "text-font": FBOLD,
            "text-size": 10,
            "text-max-width": 10,
          },
          paint: {
            "text-color": dark ? "#fdba74" : "#7c2d12",
            "text-halo-color": halo,
            "text-halo-width": 1.5,
          },
        },

        // Rótulos de rios
        {
          id: "rivers-t",
          type: "symbol",
          source: "rivers-lab",
          minzoom: 2.5,
          layout: {
            "text-field": ["get", "n"],
            "text-font": FONT,
            "text-size": 9.8,
          },
          paint: {
            "text-color": dark ? "#7dd3fc" : "#075985",
            "text-halo-color": halo,
            "text-halo-width": 1.4,
          },
        },

        // Estreitos e canais
        {
          id: "straits-i",
          type: "symbol",
          source: "straits",
          minzoom: 2.2,
          layout: {
            "icon-image": "ico-strait",
            "icon-size": 0.72,
            "icon-allow-overlap": true,
            "text-field": ["get", "n"],
            "text-font": FONT,
            "text-size": 9.5,
            "text-offset": [0, 1.05],
            "text-anchor": "top",
            "text-optional": true,
          },
          paint: {
            "text-color": dark ? "#5eead4" : "#115e59",
            "text-halo-color": halo,
            "text-halo-width": 1.4,
          },
        },

        // Picos e fossas
        {
          id: "peaks-i",
          type: "symbol",
          source: "peaks",
          minzoom: 1.5,
          layout: {
            "icon-image": ["case", ["==", ["get", "kind"], "peak"], "ico-peak", "ico-trench"],
            "icon-size": ["interpolate", ["linear"], ["zoom"], 1.5, 0.72, 5, 0.95],
            "icon-allow-overlap": true,
            "text-field": ["get", "lbl"],
            "text-font": FBOLD,
            "text-size": 9.8,
            "text-offset": [0, 1.1],
            "text-anchor": "top",
            "text-optional": true,
          },
          paint: {
            "text-color": ["case", ["==", ["get", "kind"], "peak"], dark ? "#fed7aa" : "#7c2d12", dark ? "#93c5fd" : "#1e3a8a"],
            "text-halo-color": halo,
            "text-halo-width": 1.5,
          },
        },
      ],
    };
  }

  function setVis(id, show) {
    if (!map || !map.getLayer(id)) return;
    map.setLayoutProperty(id, "visibility", show ? "visible" : "none");
  }

  function populateStaticGeo() {
    if (staticGeoSet || !map || !styleReady || !window.GEO_DATA) return;
    const G = window.GEO_DATA;
    const grat = buildGraticule();
    map.getSource("grat-reg")?.setData(grat.regular);
    map.getSource("grat-spec")?.setData(grat.special);
    map.getSource("grat-lab")?.setData(grat.labels);

    map.getSource("seas")?.setData(fc(
      G.seas.map(([n, lon, lat, lvl]) => feat({ type: "Point", coordinates: [lon, lat] }, { n, lvl }))
    ));

    map.getSource("ranges")?.setData(fc(
      G.ranges.map((r) => feat({ type: "LineString", coordinates: r.coords }, {
        kind: "range", id: r.id, n: r.n, reg: r.reg, len: r.len, maxAlt: r.maxAlt, desc: r.desc,
      }))
    ));
    map.getSource("ranges-lab")?.setData(fc(
      G.ranges.map((r) => feat({ type: "Point", coordinates: r.l }, { kind: "range", id: r.id, n: r.n }))
    ));

    map.getSource("rivers")?.setData(fc(
      G.rivers.map((r) => feat({ type: "LineString", coordinates: r.coords }, {
        kind: "river", id: r.id, n: r.n, reg: r.reg, len: r.len, desc: r.desc,
      }))
    ));
    map.getSource("rivers-lab")?.setData(fc(
      G.rivers.map((r) => {
        const mid = r.coords[Math.floor(r.coords.length / 2)];
        return feat({ type: "Point", coordinates: mid }, { kind: "river", id: r.id, n: r.n });
      })
    ));

    map.getSource("phys-reg")?.setData(fc(
      G.regionsPhys.map((p) => feat({ type: "Point", coordinates: p.c }, {
        kind: "phys", subkind: p.kind, id: p.id, n: p.n, reg: p.reg, desc: p.desc,
      }))
    ));

    map.getSource("peaks")?.setData(fc(
      G.peaks.map((p) => feat({ type: "Point", coordinates: p.c }, {
        kind: p.kind,
        id: p.id,
        n: p.n,
        alt: p.alt,
        lbl: `${p.n} (${p.alt > 0 ? p.alt.toLocaleString("pt-BR") : p.alt.toLocaleString("pt-BR")} m)`,
        reg: p.reg,
        desc: p.desc,
      }))
    ));

    map.getSource("straits")?.setData(fc(
      G.straits.map((s) => feat({ type: "Point", coordinates: s.c }, {
        kind: "strait", id: s.id, n: s.n, reg: s.reg, desc: s.desc,
      }))
    ));

    staticGeoSet = true;
  }

  function applyBaseMode(state) {
    const bm = state.baseMode || "hypsometric";
    const relExag = typeof state.reliefExag === "number" ? state.reliefExag : 0.6;
    const relOp = typeof state.reliefOpacity === "number" ? state.reliefOpacity : 0.92;
    const tintOp = typeof state.tintOpacity === "number" ? state.tintOpacity : 0.24;

    const isHypso = bm === "hypsometric";
    const isHill = bm === "hillshade";
    const isTopoRel = bm === "topo-relief";
    const isTopoFull = bm === "topo";
    const isPol = bm === "political";

    setVis("ctry-land", isHill || isPol);
    setVis("hypso-l", isHypso);
    setVis("hillshade-l", isHypso || isHill);
    setVis("topo-rel-l", isTopoRel);
    setVis("topo-full-l", isTopoFull);

    if (map.getLayer("hypso-l")) {
      map.setPaintProperty("hypso-l", "color-relief-opacity", relOp);
    }
    if (map.getLayer("hillshade-l")) {
      map.setPaintProperty("hillshade-l", "hillshade-exaggeration", Math.max(0.05, Math.min(1, relExag)));
    }
    if (map.getLayer("topo-rel-l")) {
      map.setPaintProperty("topo-rel-l", "raster-opacity", relOp);
    }
    if (map.getLayer("topo-full-l")) {
      map.setPaintProperty("topo-full-l", "raster-opacity", relOp);
    }

    const effTint = isPol ? Math.max(0.42, tintOp) : isTopoFull ? Math.min(0.18, tintOp) : tintOp;
    if (map.getLayer("ctry-tint")) {
      map.setPaintProperty("ctry-tint", "fill-opacity", state.layers.tint ? effTint : 0);
    }
    if (map.getLayer("hist-tint")) {
      map.setPaintProperty("hist-tint", "fill-opacity", state.layers.tint ? Math.min(0.85, effTint + 0.08) : 0);
    }

    // No Top-O-Map completo, ocultamos rótulos modernos redundantes para não poluir
    return { isTopoFull, isTopoAny: isTopoRel || isTopoFull };
  }

  function updateSelectionHighlight(state, useHist, snapData) {
    if (!selectedEntityName) {
      map.getSource("sel-entity")?.setData(EMPTY);
      return;
    }
    const list = useHist && snapData
      ? (isDark() ? snapData.polDarkFC.features : snapData.polLightFC.features)
      : worldFeatures;
    const hit = list.find((f) => (f.properties.n || f.properties.name) === selectedEntityName);
    map.getSource("sel-entity")?.setData(hit ? fc([hit]) : EMPTY);
  }

  function updateMapData(state) {
    lastState = state;
    if (!map || !styleReady) return null;

    populateStaticGeo();
    const dark = isDark();

    if (!baseWorldSet) {
      const tinted = worldFeatures.map((f) => ({
        ...f,
        properties: { ...f.properties, fill: hashColor(f.properties.name, dark) },
      }));
      map.getSource("ctry-base")?.setData(fc(tinted));
      map.getSource("ctry-labels")?.setData(worldLabelsFC);
      baseWorldSet = true;
    }

    const { isTopoFull } = applyBaseMode(state);

    const Y = state.year;
    const wantHist = Boolean(state.layers.borders) && Boolean(state.layers.histBorders) && Y <= 1991;
    const clioSnap = wantHist && CLP && seaMaskFeat ? clioSnapshotFor(Y) : null;
    const useHist = Boolean(clioSnap);

    let activePolities = [];
    let activeSnapYear = Y;
    let snapData = null;

    if (useHist) {
      snapData = buildHistSnapshotData(clioSnap);
      activeSnapYear = clioSnap.y;
      activePolities = snapData.polSummary;
      if (lastHistY !== clioSnap.y) {
        map.getSource("hist-polys")?.setData(dark ? snapData.polDarkFC : snapData.polLightFC);
        map.getSource("hist-lines")?.setData(snapData.histBordersFC);
        map.getSource("hist-labels")?.setData(snapData.histLabelsFC);
        lastHistY = clioSnap.y;
      }
      if (!seaMaskSet && seaMaskFeat) {
        map.getSource("seamask")?.setData(seaMaskFeat);
        seaMaskSet = true;
      }
    } else {
      activePolities = worldFeatures
        .map((f) => ({ name: f.properties.name, center: f.properties.center, area: f.properties.area, iso: f.properties.iso, isHist: false }))
        .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
      if (lastHistY !== null) {
        map.getSource("hist-polys")?.setData(EMPTY);
        map.getSource("hist-lines")?.setData(EMPTY);
        map.getSource("hist-labels")?.setData(EMPTY);
        lastHistY = null;
      }
      if (wantHist && (!CLP || !seaMaskFeat)) {
        ensureClioAndSeaMask().then((ok) => {
          if (ok && lastState) {
            const res = updateMapData(lastState);
            if (callbacks.onDataUpdated) callbacks.onDataUpdated(res);
          }
        });
      }
    }

    const showBorders = Boolean(state.layers.borders);
    const showLabels = Boolean(state.layers.labels) && !isTopoFull;

    setVis("ctry-tint", !useHist && Boolean(state.layers.tint));
    setVis("ctry-border", !useHist && showBorders);
    setVis("ctry-label", !useHist && showLabels);

    setVis("hist-tint", useHist && Boolean(state.layers.tint));
    setVis("hist-border", useHist && showBorders);
    setVis("hist-label", useHist && Boolean(state.layers.labels));
    // Só aplica máscara de oceano sobre Cliopatria quando não estamos no modo hipsométrico puro (ou com opacidade menor)
    setVis("seamask-hist", useHist && (state.baseMode === "political" || state.baseMode === "hillshade"));

    const L = state.layers;
    setVis("grat-reg-l", Boolean(L.graticule));
    setVis("grat-spec-l", Boolean(L.graticule));
    setVis("grat-lab-t", Boolean(L.graticule));
    setVis("seas-t", Boolean(L.seas) && !isTopoFull);
    setVis("ranges-l", Boolean(L.ranges));
    setVis("ranges-t", Boolean(L.ranges));
    setVis("rivers-l", Boolean(L.rivers));
    setVis("rivers-t", Boolean(L.rivers));
    setVis("phys-reg-t", Boolean(L.physReg));
    setVis("peaks-i", Boolean(L.peaks));
    setVis("straits-i", Boolean(L.straits));

    updateSelectionHighlight(state, useHist, snapData);

    return {
      useHist,
      snapYear: activeSnapYear,
      polities: activePolities,
      totalSnapshots: CLP?.st?.length || 0,
    };
  }

  function wireInteractions() {
    const pickLayers = ["peaks-i", "straits-i", "phys-reg-t", "ranges-l", "rivers-l"];

    map.on("mousemove", (e) => {
      if (callbacks.onCoords) {
        callbacks.onCoords(e.lngLat.lat, e.lngLat.lng);
      }
      if (measureMode) {
        map.getCanvas().style.cursor = "crosshair";
        return;
      }
      const geoHits = map.queryRenderedFeatures(e.point, { layers: pickLayers.filter((id) => map.getLayer(id)) });
      if (geoHits.length) {
        map.getCanvas().style.cursor = "pointer";
        const p = geoHits[0].properties;
        if (callbacks.onHover) {
          callbacks.onHover({
            x: e.point.x,
            y: e.point.y,
            title: p.n,
            sub: p.alt ? `${Number(p.alt).toLocaleString("pt-BR")} m · ${p.reg || ""}` : (p.len ? `${p.len} · ${p.reg || ""}` : (p.reg || "")),
          });
        }
        return;
      }

      const useHist = lastHistY !== null;
      const polyLayer = useHist ? "hist-tint" : "ctry-tint";
      if (map.getLayer(polyLayer)) {
        const hits = map.queryRenderedFeatures(e.point, { layers: [polyLayer] });
        if (hits.length) {
          map.getCanvas().style.cursor = "pointer";
          const p = hits[0].properties;
          if (callbacks.onHover) {
            callbacks.onHover({
              x: e.point.x,
              y: e.point.y,
              title: p.n || p.name,
              sub: useHist ? `Fronteiras históricas (${lastHistY})` : "Fronteiras contemporâneas",
            });
          }
          return;
        }
      }

      map.getCanvas().style.cursor = "";
      if (callbacks.onHover) callbacks.onHover(null);
    });

    map.on("mouseleave", () => {
      if (callbacks.onHover) callbacks.onHover(null);
    });

    map.on("click", (e) => {
      if (measureMode) {
        measurePts.push([e.lngLat.lng, e.lngLat.lat]);
        updateMeasureLayer();
        return;
      }

      const geoHits = map.queryRenderedFeatures(e.point, { layers: pickLayers.filter((id) => map.getLayer(id)) });
      if (geoHits.length) {
        const p = geoHits[0].properties;
        selectedEntityName = null;
        map.getSource("sel-entity")?.setData(EMPTY);
        if (callbacks.onSelect) {
          callbacks.onSelect({
            type: p.kind === "peak" || p.kind === "dep" || p.kind === "trench" ? p.kind : p.kind,
            id: p.id,
            name: p.n,
            reg: p.reg,
            alt: p.alt !== undefined ? Number(p.alt) : undefined,
            len: p.len,
            maxAlt: p.maxAlt,
            desc: p.desc,
            lngLat: [e.lngLat.lng, e.lngLat.lat],
          });
        }
        return;
      }

      const useHist = lastHistY !== null;
      const polyLayer = useHist ? "hist-tint" : "ctry-tint";
      if (map.getLayer(polyLayer)) {
        const hits = map.queryRenderedFeatures(e.point, { layers: [polyLayer] });
        if (hits.length) {
          const p = hits[0].properties;
          const name = p.n || p.name;
          selectedEntityName = name;
          if (lastState) {
            const snap = useHist && CLP ? buildHistSnapshotData(clioSnapshotFor(lastState.year)) : null;
            updateSelectionHighlight(lastState, useHist, snap);
          }
          if (callbacks.onSelect) {
            callbacks.onSelect({
              type: useHist ? "polity" : "country",
              name,
              year: useHist ? lastHistY : lastState?.year || 2026,
              iso: p.iso,
              lngLat: [e.lngLat.lng, e.lngLat.lat],
            });
          }
          return;
        }
      }

      selectedEntityName = null;
      map.getSource("sel-entity")?.setData(EMPTY);
      if (callbacks.onSelect) callbacks.onSelect(null);
    });
  }

  window.geoMap = {
    async init(containerId, opts) {
      callbacks = opts || {};
      await Promise.all([loadMapLibre(), loadFonts()]);
      ensureGlyphProtocol();

      if (!wtopo) {
        const [topo, ptNames] = await Promise.all([
          fetchJson(SHARED + "world_hi.json"),
          fetchJson("nomes_pt.json").catch(() => ({})),
        ]);
        wtopo = topo;
        nomesPt = ptNames || {};
        const geoms = wtopo.objects.countries.geometries;
        const fcWorld = window.topojson.feature(wtopo, {
          type: "GeometryCollection",
          geometries: geoms,
        });
        const labFeats = [];
        worldFeatures = fcWorld.features.map((f, idx) => {
          const rawId = geoms[idx]?.id ?? f.id ?? "";
          const iso = String(rawId).padStart(3, "0");
          const name = nomesPt[iso] || geoms[idx]?.properties?.n || f.properties?.n || iso;
          const info = roughCenter(f.geometry);
          if (info && info.area > 0.35) {
            labFeats.push(feat({ type: "Point", coordinates: info.center }, { n: name, area: info.area }));
          }
          return {
            type: "Feature",
            geometry: f.geometry,
            properties: {
              iso,
              name,
              n: name,
              center: info ? info.center : [0, 0],
              area: info ? info.area : 0,
            },
          };
        });
        worldLabelsFC = fc(labFeats);
      }

      map = new maplibregl.Map({
        container: containerId,
        style: createStyle(),
        center: [12, 18],
        zoom: 1.55,
        minZoom: 1.0,
        maxZoom: 13,
        maxPitch: 70,
        attributionControl: false,
      });

      window.__geoMap = map;

      await new Promise((resolve) => {
        map.on("load", () => {
          styleReady = true;
          baseWorldSet = false;
          seaMaskSet = false;
          staticGeoSet = false;
          lastHistY = null;
          makeIcons();
          if (projMode === "globe" && typeof map.setProjection === "function") {
            map.setProjection({ type: "globe" });
          }
          wireInteractions();
          resolve();
        });
      });

      // Pré-carrega Cliopatria em segundo plano para troca instantânea de anos históricos
      ensureClioAndSeaMask();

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
      styleReady = false;
      baseWorldSet = false;
      seaMaskSet = false;
      staticGeoSet = false;
      lastHistY = null;
      map.setStyle(createStyle());
      map.once("style.load", () => {
        styleReady = true;
        makeIcons();
        if (projMode === "globe" && typeof map.setProjection === "function") {
          map.setProjection({ type: "globe" });
        }
        if (terrain3D && typeof map.setTerrain === "function") {
          map.setTerrain({ source: "dem", exaggeration: 1.6 });
        }
        if (lastState) updateMapData(lastState);
        if (measurePts.length) updateMeasureLayer();
      });
    },

    flyTo(center, zoom, pitch) {
      if (!map) return;
      const opts = { center, zoom: zoom ?? map.getZoom(), duration: 900 };
      if (typeof pitch === "number") opts.pitch = pitch;
      map.flyTo(opts);
    },

    fitWorld() {
      if (!map) return;
      map.flyTo({ center: [12, 18], zoom: 1.55, pitch: terrain3D ? 38 : 0, bearing: 0, duration: 850 });
    },

    zoomBy(delta) {
      if (!map) return;
      map.zoomTo(map.getZoom() + delta, { duration: 240 });
    },

    setProjection(mode) {
      projMode = mode === "globe" ? "globe" : "mercator";
      if (map && typeof map.setProjection === "function") {
        map.setProjection({ type: projMode });
      }
      return projMode;
    },

    setTerrain3D(enabled) {
      terrain3D = Boolean(enabled);
      if (!map || !styleReady) return terrain3D;
      if (terrain3D) {
        if (typeof map.setTerrain === "function") {
          map.setTerrain({ source: "dem", exaggeration: 1.7 });
        }
        if (map.getPitch() < 35) {
          map.easeTo({ pitch: 52, duration: 650 });
        }
      } else {
        if (typeof map.setTerrain === "function") {
          map.setTerrain(null);
        }
        map.easeTo({ pitch: 0, bearing: 0, duration: 500 });
      }
      return terrain3D;
    },

    setMeasureMode(on) {
      measureMode = Boolean(on);
      if (!measureMode && map) map.getCanvas().style.cursor = "";
      return measureMode;
    },

    clearMeasure() {
      measurePts = [];
      updateMeasureLayer();
    },

    selectEntityByName(name) {
      selectedEntityName = name || null;
      if (lastState && styleReady) {
        const useHist = lastHistY !== null;
        const snap = useHist && CLP ? buildHistSnapshotData(clioSnapshotFor(lastState.year)) : null;
        updateSelectionHighlight(lastState, useHist, snap);
      }
    },

    getClioYears() {
      return CLP?.st ? CLP.st.map((s) => s.y) : [];
    },
  };
})();
