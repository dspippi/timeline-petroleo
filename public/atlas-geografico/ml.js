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
  let nomesPt = {};
  let CLP = null;
  let seaMaskFeat = null;
  let clioLoadPromise = null;
  const clioSnapCache = new Map();
  let lastHistY = null;
  let baseWorldKey = null;
  let worldGeoms = [];
  let neighbors = [];
  const worldCache = new Map();
  let curWorld = null;
  let seaRasterData = null;
  let seaMaskSet = false;
  let staticGeoSet = false;
  let lastState = null;
  let callbacks = {};
  let selectedEntityName = null;
  let activeChapterOverlay = null;
  let climaUrl = null; // URL de mosaicos em uso na fonte "clima"
  let placeMarker = null;
  let hoverKey = null;
  const nomeGeoms = new Map(); // "lago:|rio2:|grat:" + nome -> geometria completa (lagos, afluentes e linhas de referência não têm id)
  const hoverGeoms = new Map(); // "camada:id" -> geometria completa (o mapa só devolve o pedaço visível)
  const WORLD_BOUNDS = [[-180, -58], [180, 80]];
  const GLOBE_ZOOM = 2.3;
  // zoom mínimo: o mundo nunca fica menor que a largura do mapa (sem cópias repetidas)
  function minZoomFor(el) {
    const w = (el && el.clientWidth) || 1000;
    return Math.max(0.4, Math.log2(w / 512) - 0.15);
  }
  // no globo, só os nomes de países maiores aparecem até aproximar
  function applyProjLabels() {
    if (!map || !map.getLayer || !map.getLayer("ctry-label")) return;
    try { map.setLayerZoomRange("ctry-label", projMode === "globe" ? 3.2 : 1.3, 24); } catch { /* estilo em troca */ }
  }
  let terrainExag = 3; // exagero vertical uniforme do 3D: mantém a proporção entre as altitudes

  // Paleta cartográfica para diferenciar territórios/impérios sem poluir o relevo
  const PALETTE_LIGHT = [
    "#d1495b", "#edae49", "#00798c", "#30638e", "#8d6a9f",
    "#5b9a5f", "#e07a39", "#c07c9a", "#7a7f2a", "#6a6fc4",
  ];
  const PALETTE_DARK = [
    "#b0394a", "#b88528", "#00606f", "#2a5578", "#6f527f",
    "#437547", "#b35d27", "#965d77", "#5c601f", "#50549b",
  ];

  function hashIndex(name) {
    let h = 2166136261;
    const s = String(name || "");
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h) % PALETTE_LIGHT.length;
  }

  // Coloração gulosa: parte da cor do nome (estável entre anos) e pula as cores já usadas pelos vizinhos.
  // adj: Map nome -> Set de nomes vizinhos. Devolve Map nome -> índice na paleta.
  function colorGraph(names, adj) {
    const out = new Map();
    const order = [...names].sort((a, b) => (adj.get(b)?.size || 0) - (adj.get(a)?.size || 0) || a.localeCompare(b));
    const n = PALETTE_LIGHT.length;
    for (const name of order) {
      const used = new Map();
      for (const v of adj.get(name) || []) {
        const c = out.get(v);
        if (c !== undefined) used.set(c, (used.get(c) || 0) + 1);
      }
      const start = hashIndex(name);
      let best = start;
      for (let k = 0; k < n; k++) {
        const c = (start + k) % n;
        if ((used.get(c) || 0) < (used.get(best) || 0)) best = c;
        if (!used.has(c)) { best = c; break; }
      }
      out.set(name, best);
    }
    return out;
  }

  // Adjacência por nome a partir dos arcos compartilhados do TopoJSON
  function adjacency(geomNeighbors, nameOf) {
    const adj = new Map();
    geomNeighbors.forEach((list, i) => {
      const a = nameOf(i);
      if (!adj.has(a)) adj.set(a, new Set());
      for (const j of list) {
        const b = nameOf(j);
        if (a !== b) adj.get(a).add(b);
      }
    });
    return adj;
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
    window.GeoClima?.registrarProtocolo(maplibregl);
    const b64 = (x) => {
      const t = atob(x);
      const u = new Uint8Array(t.length);
      for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i);
      return u.buffer;
    };
    // Altitude em níveis pré-calculada: mosaicos PNG num só arquivo (alt_niveis.pack), lidos por faixa de bytes (Range)
    const PNG_VAZIO = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR4nGNgAAIAAAUAAXpeqz8AAAAASUVORK5CYII="; // 1×1 totalmente transparente (o anterior era azul a 50%)
    const altnGuard = new Map();
    maplibregl.addProtocol("altn", async (p) => {
      const m = /^altn:\/\/(\d+)\/(\d+)\/(\d+)/.exec(p.url);
      const vazio = () => ({ data: b64(PNG_VAZIO) });
      if (!m || !altnIdx) return vazio();
      const z = Number(m[1]), x = Number(m[2]), y = Number(m[3]);
      if (z > 6) return vazio();
      const pos = ((4 ** z - 1) / 3 + x * 2 ** z + y) * 2;
      const off = altnIdx[pos], len = altnIdx[pos + 1];
      if (!len) return vazio();
      const g = altnGuard.get(p.url);
      if (g) return { data: g.slice(0) };
      const r = await fetch("alt_niveis.pack?v=1", { headers: { Range: `bytes=${off}-${off + len - 1}` } });
      if (r.status !== 206) return vazio();
      const buf = await r.arrayBuffer();
      altnGuard.set(p.url, buf.slice(0));
      if (altnGuard.size > 300) altnGuard.delete(altnGuard.keys().next().value);
      return { data: buf };
    });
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

  function ringArea(r) {
    let a = 0;
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1];
    return Math.abs(a / 2);
  }

  // Ponto interior mais afastado das bordas do maior polígono (busca em grade, com refinamento).
  function labelPoint(geom) {
    if (!geom) return null;
    const polys = geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates || [];
    let poly = null;
    let area = 0;
    for (const p of polys) {
      if (!p[0] || p[0].length < 4) continue;
      const a = ringArea(p[0]) * Math.cos((p[0][0][1] * Math.PI) / 180);
      if (a > area) { area = a; poly = p; }
    }
    if (!poly) return null;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const [x, y] of poly[0]) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    const k = Math.max(0.2, Math.cos((((y0 + y1) / 2) * Math.PI) / 180));
    // distância (ao quadrado) até a borda; negativa fora do polígono
    const score = (px, py) => {
      let inside = false;
      let min = 1e18;
      for (const r of poly) {
        for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
          const a = r[i], b = r[j];
          if (a[1] > py !== b[1] > py && px < ((b[0] - a[0]) * (py - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
          const ax = (a[0] - px) * k, ay = a[1] - py;
          const dx = (b[0] - a[0]) * k, dy = b[1] - a[1];
          const len = dx * dx + dy * dy;
          const t = len ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len)) : 0;
          const d = (ax + t * dx) ** 2 + (ay + t * dy) ** 2;
          if (d < min) min = d;
        }
      }
      return inside ? min : -min;
    };
    let best = [(x0 + x1) / 2, (y0 + y1) / 2];
    let bs = score(best[0], best[1]);
    let cx = best[0], cy = best[1], w = x1 - x0, h = y1 - y0;
    for (const N of [14, 6, 6]) {
      for (let i = 0; i <= N; i++) {
        for (let j = 0; j <= N; j++) {
          const px = cx - w / 2 + (w * i) / N;
          const py = cy - h / 2 + (h * j) / N;
          const s = score(px, py);
          if (s > bs) { bs = s; best = [px, py]; }
        }
      }
      [cx, cy] = best;
      w = (2 * w) / N;
      h = (2 * h) / N;
    }
    return { center: best, area, bbox: [x0, y0, x1, y1] };
  }

  // Estados surgidos depois de 1992: para anos anteriores à criação, reúne-os ao território de origem.
  function mergesFor(year) {
    const m = [];
    if (year < 1992 || year >= 2026) return m;
    if (year < 1993) m.push(["Tchecoslováquia", ["Czechia", "Slovakia"]], ["Etiópia", ["Ethiopia", "Eritrea"]]);
    if (year < 1999) m.push(["Indonésia", ["Indonesia", "Timor-Leste"]]);
    if (year < 2006) m.push([year < 2003 ? "Iugoslávia" : "Sérvia e Montenegro", ["Serbia", "Montenegro", "Kosovo"]]);
    else if (year < 2008) m.push(["Sérvia", ["Serbia", "Kosovo"]]);
    if (year < 2011) m.push(["Sudão", ["Sudan", "S. Sudan"]]);
    return m;
  }

  // Feições, rótulos e cores das fronteiras atuais ajustadas ao ano
  function worldFor(year) {
    const merges = mergesFor(year);
    const key = JSON.stringify(merges);
    if (worldCache.has(key)) return worldCache.get(key);

    const groupOf = new Map();
    merges.forEach(([, members], gi) => members.forEach((en) => groupOf.set(en, gi)));
    const members = merges.map(() => []);
    const finalName = [];
    const features = [];
    worldGeoms.forEach((g, i) => {
      const gi = groupOf.get(g.en);
      if (gi === undefined) {
        finalName[i] = g.feature.properties.name;
        features.push(g.feature);
      } else {
        finalName[i] = merges[gi][0];
        members[gi].push(g);
      }
    });
    merges.forEach(([name], gi) => {
      if (!members[gi].length) return;
      const geometry = window.topojson.merge(wtopo, members[gi].map((g) => g.topo));
      const info = labelPoint(geometry);
      features.push(feat(geometry, {
        iso: members[gi][0].feature.properties.iso, name, n: name,
        center: info ? info.center : [0, 0], area: info ? info.area : 0,
      }));
    });

    const colors = colorGraph(features.map((f) => f.properties.name), adjacency(neighbors, (i) => finalName[i]));
    const labels = features
      .filter((f) => f.properties.area > 0.12)
      .map((f) => feat({ type: "Point", coordinates: f.properties.center }, { n: f.properties.name, area: f.properties.area }));
    const out = { key, features, labels: fc(labels), colors, merged: merges.map((x) => x[0]) };
    worldCache.set(key, out);
    return out;
  }

  // Máscara do oceano rasterizada (0,25°) para separar costa de divisa terrestre
  function seaRaster() {
    if (seaRasterData) return seaRasterData;
    const W = 1440, H = 720;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    const g = seaMaskFeat.geometry;
    for (const poly of g.type === "Polygon" ? [g.coordinates] : g.coordinates) {
      ctx.beginPath();
      for (const ring of poly) {
        ring.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"]((x + 180) * 4, (90 - y) * 4));
        ctx.closePath();
      }
      ctx.fill("evenodd");
    }
    const px = ctx.getImageData(0, 0, W, H).data;
    seaRasterData = (lon, lat) => {
      const x = Math.floor(((((lon + 180) % 360) + 360) % 360) * 4);
      const y = Math.floor((90 - lat) * 4);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const yy = y + dy;
          if (yy < 0 || yy >= H) continue;
          if (px[(yy * W + ((x + dx + W) % W)) * 4 + 3] > 100) return true;
        }
      }
      return false;
    };
    return seaRasterData;
  }

  // Divisas históricas sem repetir o litoral: arcos entre entidades diferentes +
  // trechos de borda externa que estão longe do mar (limite com áreas sem Estado).
  function histBorderLines(st) {
    const geoms = st.i.map((gi) => ({ ...CLP.topo.objects.r.geometries[gi], properties: { o: CLP.geo[gi].o } }));
    const col = { type: "GeometryCollection", geometries: geoms };
    const lines = window.topojson.mesh(CLP.topo, col, (a, b) => a.properties.o !== b.properties.o).coordinates.slice();
    const coastal = seaRaster();
    for (const l of window.topojson.mesh(CLP.topo, col, (a, b) => a === b).coordinates) {
      let run = [];
      for (let i = 1; i < l.length; i++) {
        const a = l[i - 1], b = l[i];
        if (coastal((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) {
          if (run.length > 1) lines.push(run);
          run = [];
        } else {
          if (!run.length) run.push(a);
          run.push(b);
        }
      }
      if (run.length > 1) lines.push(run);
    }
    return lines;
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

  // Só a máscara do mar (1 MB), usada para pintar oceanos e mares com um tom liso
  let seaLoad = null;
  // Altitude em níveis pré-calculada (zoom 0–6): confere o índice e se o servidor aceita Range; senão usa o cálculo ao vivo
  let altnIdx = null;
  let altnOk = null;
  let altnLoad = null;
  function ensureAltn() {
    if (altnLoad) return;
    altnLoad = (async () => {
      try {
        const r = await fetch("alt_niveis_idx.bin?v=1");
        if (!r.ok) throw new Error("sem índice");
        altnIdx = new Uint32Array(await r.arrayBuffer());
        const t = await fetch("alt_niveis.pack?v=1", { headers: { Range: "bytes=0-0" } });
        altnOk = t.status === 206;
        try { await t.body?.cancel(); } catch { /* corpo já lido */ }
      } catch { altnOk = false; }
      if (lastState) {
        const res = updateMapData(lastState);
        if (callbacks.onDataUpdated) callbacks.onDataUpdated(res);
      }
    })();
  }

  function ensureSeaMask() {
    if (seaMaskFeat || seaLoad) return;
    seaLoad = fetchJson(`${SHARED}sea_mask.json`)
      .then((d) => {
        seaMaskFeat = feat(d, {});
        if (lastState) {
          updateMapData(lastState); // grava a máscara na fonte
          const res = updateMapData(lastState); // e só então os modos passam a usá-la
          if (callbacks.onDataUpdated) callbacks.onDataUpdated(res);
        }
      })
      .catch(() => { seaLoad = null; });
  }

  // Carregamento sob demanda de Cliopatria + sea_mask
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
        if (callbacks.onClioReady) {
          callbacks.onClioReady(CLP.st.map((s) => s.y));
        }
        return true;
      })
      .catch((err) => {
        console.warn("Fronteiras históricas indisponíveis:", err);
        clioLoadPromise = null;
        return false;
      });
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
    const polGroups = new Map();
    const rawLabels = [];

    for (const gi of st.i) {
      const g = decodeClioGeom(gi);
      const pol = CLP.pol[g.o];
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

    const histBordersFC = fc([feat({ type: "MultiLineString", coordinates: histBorderLines(st) }, {})]);
    const histLabelsFC = fc(
      dedupLabels(rawLabels).map(([n, coords, s]) => feat({ type: "Point", coordinates: coords }, { n, s }))
    );

    const polEntries = [...polGroups.values()];
    const geoms = st.i.map((gi) => CLP.topo.objects.r.geometries[gi]);
    const nameOf = (i) => CLP.pol[CLP.geo[st.i[i]].o].n;
    const colors = colorGraph([...new Set(st.i.map((_, i) => nameOf(i)))], adjacency(window.topojson.neighbors(geoms), nameOf));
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
        fill: PALETTE_LIGHT[colors.get(grp.pol.n)],
      }));
      polFeatsDark.push(feat(gm, {
        kind: "polity",
        n: grp.pol.n,
        y: st.y,
        fill: PALETTE_DARK[colors.get(grp.pol.n)],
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

  // Cores do oceano repintadas por cima das entidades históricas (transparente em terra firme).
  // opacity reproduz a mistura do relevo com o fundo, para o mar ficar igual ao do mapa-base.
  function seaRamp(dark, opacity) {
    const ramp = hypsometricRamp(dark).slice(3);
    const bg = dark ? [11, 22, 36] : [207, 227, 242];
    const mix = (hex) => {
      const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
      return `rgb(${c.map((v, i) => Math.round(v * opacity + bg[i] * (1 - opacity))).join(",")})`;
    };
    const clear = "rgba(0,0,0,0)";
    return [
      "interpolate", ["linear"], ["elevation"],
      ramp[0], mix(ramp[1]), ramp[2], mix(ramp[3]), ramp[4], mix(ramp[5]),
      -1, mix(ramp[5]), 0, clear, 9000, clear,
    ];
  }

  // Mar de cor única, transparente em terra: recorta a camada de clima na linha de costa
  function seaFlat(color) {
    const clear = "rgba(0,0,0,0)";
    return ["interpolate", ["linear"], ["elevation"], -11000, color, -1, color, 0, clear, 9000, clear];
  }

  function climaTiles(st) {
    const c = st?.clima;
    return window.GeoClima ? window.GeoClima.urlMosaicos(c?.v, c?.m) : "clima://temp/0/{z}/{x}/{y}";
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
          tileSize: 256, // 256 pede ~4× menos mosaicos por tela que 128 (era o maior custo ao navegar)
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
        // Mapas-base raster da Esri: relevo físico no estilo de atlas e imagem de satélite (sem rótulos)
        "esri-phys": {
          type: "raster",
          tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Physical_Map/MapServer/tile/{z}/{y}/{x}"],
          tileSize: 256,
          maxzoom: 8,
          attribution: "Esri, USGS, NOAA",
        },
        "esri-img": {
          type: "raster",
          tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],
          tileSize: 256,
          maxzoom: 17,
          attribution: "Esri, Maxar, Earthstar Geographics e a comunidade GIS",
        },
        altn: { type: "raster", tiles: ["altn://{z}/{x}/{y}"], tileSize: 256, maxzoom: 6 },
        // Clima mês a mês (GeoClima, mosaicos gerados no navegador; dado de 0,5°, por isso maxzoom 5)
        clima: { type: "raster", tiles: [(climaUrl = climaTiles(lastState))], tileSize: 256, minzoom: 0, maxzoom: 5 },
        "ctry-base": { type: "geojson", data: EMPTY },
        "ctry-labels": { type: "geojson", data: EMPTY },
        "hist-polys": { type: "geojson", data: EMPTY },
        "hist-lines": { type: "geojson", data: EMPTY },
        "hist-labels": { type: "geojson", data: EMPTY },
        "sel-entity": { type: "geojson", data: EMPTY },
        seamask: { type: "geojson", data: EMPTY },
        lakes: { type: "geojson", data: EMPTY },
        "lakes-lab": { type: "geojson", data: EMPTY },
        "grat-reg": { type: "geojson", data: EMPTY },
        "grat-spec": { type: "geojson", data: EMPTY },
        "grat-lab": { type: "geojson", data: EMPTY },
        seas: { type: "geojson", data: EMPTY },
        ranges: { type: "geojson", data: EMPTY },
        "ranges-lab": { type: "geojson", data: EMPTY },
        rivers: { type: "geojson", data: EMPTY },
        "rivers-lab": { type: "geojson", data: EMPTY },
        "rivers-sec": { type: "geojson", data: EMPTY },
        "rivers-sec-lab": { type: "geojson", data: EMPTY },
        "phys-reg": { type: "geojson", data: EMPTY },
        peaks: { type: "geojson", data: EMPTY },
        straits: { type: "geojson", data: EMPTY },
        "measure-lines": { type: "geojson", data: EMPTY },
        "measure-pts": { type: "geojson", data: EMPTY },
        "chapter-lines": { type: "geojson", data: EMPTY },
        "chapter-pts": { type: "geojson", data: EMPTY },
        "hover-hl": { type: "geojson", data: EMPTY },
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

        {
          id: "esri-phys-l",
          type: "raster",
          source: "esri-phys",
          layout: { visibility: "none" },
          paint: { "raster-opacity": 1, "raster-brightness-max": dark ? 0.7 : 1, "raster-contrast": dark ? 0.08 : 0 },
        },
        {
          id: "esri-img-l",
          type: "raster",
          source: "esri-img",
          layout: { visibility: "none" },
          paint: { "raster-opacity": 1, "raster-brightness-max": dark ? 0.85 : 1 },
        },

        // Sobreposição de altitude (opcional): cores contínuas ou faixas de nível, só em terra
        {
          id: "alt-ov",
          type: "color-relief",
          source: "dem",
          layout: { visibility: "none" },
          paint: { "color-relief-color": ["interpolate", ["linear"], ["elevation"], 0, "rgba(0,0,0,0)", 9000, "rgba(0,0,0,0)"], "color-relief-opacity": 0.6 },
        },

        { id: "alt-ov-px", type: "raster", source: "altn", maxzoom: 6.5, layout: { visibility: "none" }, paint: { "raster-opacity": 0.62, "raster-resampling": "linear", "raster-fade-duration": 0 } },

        // Clima ao longo do ano (temperatura, chuva, Köppen) e o mar repintado por cima dele
        {
          id: "clima-l",
          type: "raster",
          source: "clima",
          layout: { visibility: "none" },
          paint: { "raster-opacity": 0.82, "raster-fade-duration": 260, "raster-resampling": "linear" },
        },
        // Modo Natural: montanhas marrons e brancas só acima de ~2.000 m, transparente abaixo
        {
          id: "natural-alt",
          type: "color-relief",
          source: "dem",
          layout: { visibility: "none" },
          paint: {
            "color-relief-opacity": 0.9,
            "color-relief-color": [
              "interpolate", ["linear"], ["elevation"],
              900, "rgba(160,125,82,0)", 1500, "rgba(160,125,82,0.5)", 2500, "rgba(136,98,66,0.85)",
              3500, "rgba(120,86,62,0.95)", 4500, "rgba(176,156,140,0.97)", 5500, "rgba(228,224,218,1)", 6500, "rgba(255,255,255,1)",
            ],
          },
        },
        {
          id: "clima-mar",
          type: "color-relief",
          source: "dem",
          layout: { visibility: "none" },
          paint: { "color-relief-color": seaRamp(dark, 0.92), "color-relief-opacity": 1 },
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

        // Recorte do oceano sobre polígonos históricos (Cliopatria avança sobre o mar).
        // No hipsométrico o mar é repintado pela própria elevação; nos demais, pela máscara.
        {
          id: "hypso-sea",
          type: "color-relief",
          source: "dem",
          layout: { visibility: "none" },
          paint: { "color-relief-color": seaRamp(dark, 0.92), "color-relief-opacity": 1 },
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

        // Filtro de altitude: terra acima de uma cota (planaltos) ou abaixo dela (subida do mar)
        {
          id: "alt-filter",
          type: "color-relief",
          source: "dem",
          layout: { visibility: "none" },
          paint: { "color-relief-color": ["interpolate", ["linear"], ["elevation"], 0, "rgba(0,0,0,0)", 9000, "rgba(0,0,0,0)"], "color-relief-opacity": 1 },
        },

        // Modo Natural: oceano liso por cima do sombreamento (o fundo do mar não entra no relevo)
        {
          id: "natural-sea",
          type: "color-relief",
          source: "dem",
          layout: { visibility: "none" },
          paint: { "color-relief-color": seaFlat(dark ? "#26303b" : "#c3cdd5"), "color-relief-opacity": 1 },
        },

        // Oceano e mares pela máscara de polígonos (não pela elevação): depressões em terra,
        // como a planície ao norte do Cáspio, não viram "mar"
        {
          id: "sea-flat",
          type: "fill",
          source: "seamask",
          layout: { visibility: "none" },
          paint: { "fill-color": dark ? "#26303b" : "#c3cdd5", "fill-antialias": false },
        },

        {
          id: "seamask-hist",
          type: "fill",
          source: "seamask",
          layout: { visibility: "none" },
          paint: { "fill-color": sea, "fill-opacity": 0.95 },
        },

        // Grandes lagos
        {
          id: "lakes-f",
          type: "fill",
          source: "lakes",
          paint: {
            "fill-color": dark ? sea : "#b4d5ea", // no tema escuro, a mesma cor do oceano
            "fill-outline-color": dark ? "#38bdf8" : "#0369a1",
          },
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

        // Fronteiras contemporâneas: contorno claro por baixo e traço escuro por cima
        {
          id: "ctry-border-halo",
          type: "line",
          source: "ctry-base",
          layout: { "line-join": "round" },
          paint: {
            "line-color": dark ? "rgba(8,12,20,0.6)" : "rgba(255,255,255,0.7)",
            "line-width": ["interpolate", ["linear"], ["zoom"], 1, 2.4, 4, 4.2, 8, 6.5],
            "line-blur": 0.6,
          },
        },
        {
          id: "ctry-border",
          type: "line",
          source: "ctry-base",
          layout: { "line-join": "round" },
          paint: {
            "line-color": dark ? "rgba(241,245,249,0.95)" : "rgba(23,32,52,0.92)",
            "line-width": ["interpolate", ["linear"], ["zoom"], 1, 1, 4, 1.8, 8, 2.8],
          },
        },

        // Fronteiras históricas (Cliopatria)
        {
          id: "hist-border-halo",
          type: "line",
          source: "hist-lines",
          layout: { visibility: "none", "line-join": "round" },
          paint: {
            "line-color": dark ? "rgba(8,12,20,0.55)" : "rgba(255,255,255,0.65)",
            "line-width": ["interpolate", ["linear"], ["zoom"], 1, 2.4, 5, 4.2],
            "line-blur": 0.6,
          },
        },
        {
          id: "hist-border",
          type: "line",
          source: "hist-lines",
          layout: { visibility: "none", "line-join": "round" },
          paint: {
            "line-color": dark ? "rgba(253,230,178,0.96)" : "rgba(64,30,10,0.92)",
            "line-width": ["interpolate", ["linear"], ["zoom"], 1, 1, 5, 2],
          },
        },

        // Destaque da entidade selecionada: interior levemente pintado e borda com brilho (glow)
        {
          id: "sel-entity-fill",
          type: "fill",
          source: "sel-entity",
          paint: { "fill-color": dark ? "#fbbf24" : "#f59e0b", "fill-opacity": dark ? 0.16 : 0.18 },
        },
        {
          id: "sel-entity-glow-wide",
          type: "line",
          source: "sel-entity",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": dark ? "#fbbf24" : "#f59e0b",
            "line-width": ["interpolate", ["linear"], ["zoom"], 1, 8, 5, 16, 9, 24],
            "line-blur": ["interpolate", ["linear"], ["zoom"], 1, 6, 5, 11, 9, 16],
            "line-opacity": 0.38,
          },
        },
        {
          id: "sel-entity-glow",
          type: "line",
          source: "sel-entity",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": dark ? "#fde68a" : "#fbbf24",
            "line-width": ["interpolate", ["linear"], ["zoom"], 1, 4, 5, 7, 9, 10],
            "line-blur": 2.5,
            "line-opacity": 0.75,
          },
        },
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

        // Rios secundários e afluentes (aparecem conforme o zoom)
        ...[2.5, 3.8, 5].map((z) => ({
          id: "rivers-sec-" + String(z).replace(".", "_"),
          type: "line",
          source: "rivers-sec",
          minzoom: z,
          filter: ["==", ["get", "z"], z],
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": dark ? "#38bdf8" : "#0369a1",
            "line-width": ["interpolate", ["linear"], ["zoom"], 3, z === 2.5 ? 1.1 : 0.6, 8, z === 2.5 ? 2.4 : 1.6],
            "line-opacity": z === 2.5 ? 0.88 : 0.72,
          },
        })),
        {
          id: "rivers-sec-t",
          type: "symbol",
          source: "rivers-sec",
          minzoom: 5,
          filter: ["!=", ["get", "z"], 2.5],
          layout: {
            "symbol-placement": "line",
            "text-field": ["get", "n"],
            "text-font": FONT,
            "text-size": 9.2,
          },
          paint: {
            "text-color": dark ? "#7dd3fc" : "#075985",
            "text-halo-color": halo,
            "text-halo-width": 1.3,
          },
        },

        // os maiores afluentes ganham nome mais cedo
        {
          id: "rivers-sec-t-maj",
          type: "symbol",
          source: "rivers-sec-lab",
          minzoom: 3.4,
          layout: { "text-field": ["get", "n"], "text-font": FONT, "text-size": 9.6 },
          paint: { "text-color": dark ? "#7dd3fc" : "#075985", "text-halo-color": halo, "text-halo-width": 1.3 },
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
        // Cordilheiras: sem traçado fixo no mapa (só o rótulo); o contorno aparece no realce ao passar o mouse
        // Destaque de capítulos geopolíticos (rotas, corredores e barreiras)
        {
          id: "chapter-l-halo",
          type: "line",
          source: "chapter-lines",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": dark ? "rgba(10,16,26,0.72)" : "rgba(255,255,255,0.82)",
            "line-width": 5.5,
          },
        },
        // MapLibre 5.6 não aceita expressão por dado em line-dasharray:
        // barreiras (tracejadas) ficam numa camada própria, filtrada por kind.
        {
          id: "chapter-l",
          type: "line",
          source: "chapter-lines",
          filter: ["!=", ["get", "kind"], "barrier"],
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": [
              "match",
              ["get", "kind"],
              "route", dark ? "#2dd4bf" : "#0f766e",
              dark ? "#fbbf24" : "#b45309",
            ],
            "line-width": 2.8,
          },
        },
        {
          id: "chapter-l-barrier",
          type: "line",
          source: "chapter-lines",
          filter: ["==", ["get", "kind"], "barrier"],
          layout: { "line-cap": "butt", "line-join": "round" },
          paint: {
            "line-color": dark ? "#f87171" : "#dc2626",
            "line-width": 2.8,
            "line-dasharray": [3, 2],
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
        ...[["ranges-t", 0, 1.8], ["ranges-t-min", 1, 3.4]].map(([id, menor, minzoom]) => ({
          id,
          type: "symbol",
          source: "ranges-lab",
          minzoom,
          filter: menor ? ["==", ["get", "mn"], 1] : ["!=", ["get", "mn"], 1],
          layout: {
            "text-field": ["get", "n"],
            "text-font": FBOLD,
            "text-size": menor ? 9.4 : 10,
            "text-max-width": 10,
          },
          paint: {
            "text-color": dark ? "#fdba74" : "#7c2d12",
            "text-halo-color": halo,
            "text-halo-width": 1.5,
          },
        })),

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

        // Rótulos dos grandes lagos
        {
          id: "lakes-t",
          type: "symbol",
          source: "lakes-lab",
          minzoom: 3,
          layout: { "text-field": ["get", "n"], "text-font": FONT, "text-size": 9.8, "text-max-width": 7 },
          paint: { "text-color": dark ? "#7dd3fc" : "#075985", "text-halo-color": halo, "text-halo-width": 1.4 },
        },

        // Destaque do elemento sob o mouse (rio, cordilheira, pico, estreito, região, traçado de capítulo)
        {
          id: "hover-fill",
          type: "fill",
          source: "hover-hl",
          filter: ["in", ["geometry-type"], ["literal", ["Polygon", "MultiPolygon"]]],
          paint: { "fill-color": ["case", ["==", ["get", "w"], 1], "rgba(56,189,248,0.38)", "rgba(255,196,48,0.35)"], "fill-outline-color": ["case", ["==", ["get", "w"], 1], "#0ea5e9", "#ff7a00"] },
        },
        {
          id: "hover-line-halo",
          type: "line",
          source: "hover-hl",
          filter: ["in", ["geometry-type"], ["literal", ["LineString", "MultiLineString"]]],
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": ["case", ["==", ["get", "w"], 1], "rgba(56,189,248,0.6)", "rgba(255,196,48,0.55)"], // azul na água (rios, lagos, mares), laranja no resto
            "line-width": ["interpolate", ["linear"], ["zoom"], 1, 8, 5, 13, 9, 18],
            "line-blur": 3,
          },
        },
        {
          id: "hover-line",
          type: "line",
          source: "hover-hl",
          filter: ["in", ["geometry-type"], ["literal", ["LineString", "MultiLineString"]]],
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": ["case", ["==", ["get", "w"], 1], "#0ea5e9", "#ff7a00"],
            "line-width": ["interpolate", ["linear"], ["zoom"], 1, 3, 5, 4.6, 9, 6],
          },
        },
        {
          id: "hover-pt",
          type: "circle",
          source: "hover-hl",
          filter: ["==", ["geometry-type"], "Point"],
          paint: {
            "circle-radius": 15,
            "circle-color": ["case", ["==", ["get", "w"], 1], "rgba(56,189,248,0.28)", "rgba(255,196,48,0.28)"],
            "circle-stroke-color": ["case", ["==", ["get", "w"], 1], "#0ea5e9", "#ff7a00"],
            "circle-stroke-width": 2.6,
          },
        },

        // Rótulos de países (contemporâneos e históricos): ficam por cima para ter prioridade
        {
          id: "ctry-label",
          type: "symbol",
          source: "ctry-labels",
          minzoom: 1.3,
          layout: {
            "text-field": ["get", "n"],
            "text-font": FBOLD,
            // adaptativo: pequeno com o mapa afastado, cresce com o zoom; países grandes ficam um pouco maiores
            "text-size": ctryLabelSize(),
            "text-max-width": 7,
            "text-transform": "uppercase",
            "text-letter-spacing": ["interpolate", ["linear"], ["zoom"], 1.5, 0.03, 5, 0.07],
            "text-padding": 3,
            "symbol-sort-key": ["-", 0, ["get", "area"]],
            "text-variable-anchor": ["center", "top", "bottom"],
            "text-radial-offset": 0.4,
            "text-justify": "auto",
          },
          paint: {
            "text-color": dark ? "#f8fafc" : "#101826",
            "text-halo-color": dark ? "rgba(8,12,20,0.95)" : "rgba(255,255,255,0.96)",
            "text-halo-width": ["interpolate", ["linear"], ["zoom"], 1.5, 1.4, 5, 2.2],
            "text-halo-blur": 0.4,
          },
        },
        {
          id: "hist-label",
          type: "symbol",
          source: "hist-labels",
          minzoom: 1.3,
          layout: {
            visibility: "none",
            "text-field": ["get", "n"],
            "text-font": FBOLD,
            "text-size": ["interpolate", ["linear"], ["zoom"], 1.5, 8, 3, 10, 5, 13, 8, 17],
            "text-max-width": 9,
            "text-letter-spacing": 0.04,
            "symbol-sort-key": ["-", 0, ["get", "s"]],
          },
          paint: {
            "text-color": dark ? "#fde68a" : "#3a1a05",
            "text-halo-color": dark ? "rgba(8,12,20,0.95)" : "rgba(255,255,255,0.96)",
            "text-halo-width": 2.4,
            "text-halo-blur": 0.4,
          },
        },

        // Marcadores de foco do capítulo ativo (Tim Marshall)
        {
          id: "chapter-p",
          type: "circle",
          source: "chapter-pts",
          paint: {
            "circle-radius": 9,
            "circle-color": [
              "match",
              ["get", "kind"],
              "choke", dark ? "#38d9a9" : "#0f766e",
              "barrier", dark ? "#ff6b6b" : "#dc2626",
              "capital", dark ? "#ffa94d" : "#b45309",
              dark ? "#74c0fc" : "#2563eb",
            ],
            "circle-stroke-color": "#ffffff",
            "circle-stroke-width": 2,
          },
        },
        {
          id: "chapter-n",
          type: "symbol",
          source: "chapter-pts",
          layout: {
            "text-field": ["to-string", ["get", "i"]],
            "text-font": FBOLD,
            "text-size": 11,
            "text-allow-overlap": true, // o número do marcador sempre aparece...
            "text-ignore-placement": false, // ...mas ocupa espaço: rótulos de países e lugares desviam dele
            "text-padding": 12,
          },
          paint: { "text-color": dark ? "#0b1220" : "#ffffff" },
        },
        {
          id: "chapter-t",
          type: "symbol",
          source: "chapter-pts",
          layout: {
            "text-field": ["get", "n"],
            "text-font": FBOLD,
            "text-size": 10.8,
            "text-offset": [0, -1.25],
            "text-anchor": "bottom",
            "text-allow-overlap": true,
            "text-max-width": 12,
          },
          paint: {
            "text-color": dark ? "#fef3c7" : "#111827",
            "text-halo-color": halo,
            "text-halo-width": 2.0,
          },
        },
      ],
    };
  }

  function setVis(id, show) {
    if (!map || !map.getLayer(id)) return;
    map.setLayoutProperty(id, "visibility", show ? "visible" : "none");
  }

  // Afluentes: arquivo à parte, buscado só depois do mapa pronto (e de novo após trocar o estilo)
  let riosSecPromise = null;
  const riosSecPreenchidos = new WeakSet();
  // um rótulo por rio grande (z 2.5), no meio do trecho mais longo
  function rotulosDosMaiores(data) {
    const maior = new Map();
    for (const f of data.features) {
      const { z, n } = f.properties;
      if (z !== 2.5 || !n) continue;
      if (!maior.has(n) || f.geometry.coordinates.length > maior.get(n).length) maior.set(n, f.geometry.coordinates);
    }
    return fc([...maior].map(([n, c]) => feat({ type: "Point", coordinates: c[Math.floor(c.length / 2)] }, { n })));
  }

  function loadRiosSecundarios() {
    const source = map?.getSource("rivers-sec");
    if (!source || riosSecPreenchidos.has(source)) return;
    riosSecPreenchidos.add(source);
    riosSecPromise ||= fetch("hidro_detalhe.json").then((r) => {
      if (!r.ok) throw new Error("hidro_detalhe.json: " + r.status);
      return r.json();
    }).then((trechos) => fc(trechos.map(([z, n, c]) => feat({ type: "LineString", coordinates: c }, { z, n, kind: "river", sec: 1 }))));
    riosSecPromise.then((data) => {
      if (map.getSource("rivers-sec") !== source) return;
      source.setData(data);
      // geometria inteira de cada afluente, para o realce ao passar o mouse (o mapa devolve só o pedaço do mosaico)
      for (const k of [...nomeGeoms.keys()]) if (k.startsWith("rio2:")) nomeGeoms.delete(k);
      for (const f of data.features) {
        const k = "rio2:" + f.properties.n, a = nomeGeoms.get(k);
        if (a) a.coordinates.push(f.geometry.coordinates); else nomeGeoms.set(k, { type: "MultiLineString", coordinates: [f.geometry.coordinates] });
      }
      map.getSource("rivers-sec-lab")?.setData(rotulosDosMaiores(data));
    }).catch((e) => {
      console.warn(e);
      riosSecPromise = null;
      riosSecPreenchidos.delete(source);
    });
  }

  function populateStaticGeo() {
    if (staticGeoSet || !map || !styleReady || !window.GEO_DATA) return;
    const G = window.GEO_DATA;
    const grat = buildGraticule();
    map.getSource("grat-reg")?.setData(grat.regular);
    map.getSource("grat-spec")?.setData(grat.special);
    map.getSource("grat-lab")?.setData(grat.labels);

    map.getSource("seas")?.setData(fc(
      G.seas.map(([n, lon, lat, lvl]) => feat({ type: "Point", coordinates: [lon, lat] }, { kind: "sea", n, lvl }))
    ));

    map.getSource("ranges")?.setData(fc(
      G.ranges.map((r) => feat({ type: "LineString", coordinates: r.coords }, {
        kind: "range", id: r.id, n: r.n, reg: r.reg, len: r.len, maxAlt: r.maxAlt, desc: r.desc, mn: r.mn ? 1 : 0,
      }))
    ));
    map.getSource("ranges-lab")?.setData(fc(
      G.ranges.map((r) => feat({ type: "Point", coordinates: r.l }, { kind: "range", id: r.id, n: r.n, desc: r.desc, reg: r.reg, len: r.len, maxAlt: r.maxAlt, mn: r.mn ? 1 : 0 }))
    ));

    const hidro = window.GEO_HIDRO || { rivers: {}, lakes: [] };
    const riverProps = (r) => ({ kind: "river", id: r.id, n: r.n, reg: r.reg, len: r.len, desc: r.desc });
    map.getSource("rivers")?.setData(fc(
      G.rivers.map((r) => feat(
        hidro.rivers[r.id]
          ? { type: "MultiLineString", coordinates: hidro.rivers[r.id].l }
          : { type: "LineString", coordinates: r.coords },
        riverProps(r)
      ))
    ));
    map.getSource("rivers-lab")?.setData(fc(
      G.rivers.map((r) => {
        const mid = hidro.rivers[r.id]?.m || r.coords[Math.floor(r.coords.length / 2)];
        return feat({ type: "Point", coordinates: mid }, riverProps(r));
      })
    ));
    map.getSource("lakes")?.setData(fc(
      hidro.lakes.map((l) => feat({ type: "MultiPolygon", coordinates: l.g }, { kind: "lake", n: l.n }))
    ));
    map.getSource("lakes-lab")?.setData(fc(
      hidro.lakes.map((l) => {
        const info = labelPoint({ type: "MultiPolygon", coordinates: l.g });
        return info && feat({ type: "Point", coordinates: info.center }, { kind: "lake", n: l.n });
      }).filter(Boolean)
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

    hoverGeoms.clear();
    for (const k of [...nomeGeoms.keys()]) if (!k.startsWith("rio2:")) nomeGeoms.delete(k);
    for (const l of hidro.lakes) {
      const k = "lago:" + l.n, a = nomeGeoms.get(k);
      if (a) a.coordinates.push(...l.g); else nomeGeoms.set(k, { type: "MultiPolygon", coordinates: [...l.g] });
    }
    for (const f of grat.special.features) nomeGeoms.set("grat:" + f.properties.n, f.geometry);
    G.ranges.forEach((r) => hoverGeoms.set("ranges-l:" + r.id, { type: "LineString", coordinates: r.coords }));
    G.ranges.forEach((r) => {
      const g = { type: "LineString", coordinates: r.coords };
      hoverGeoms.set("ranges-l-min:" + r.id, g);
      hoverGeoms.set("ranges-t:" + r.id, g);
      hoverGeoms.set("ranges-t-min:" + r.id, g);
    });
    G.rivers.forEach((r) => {
      const g = hidro.rivers[r.id]
        ? { type: "MultiLineString", coordinates: hidro.rivers[r.id].l }
        : { type: "LineString", coordinates: r.coords };
      hoverGeoms.set("rivers-l:" + r.id, g);
      hoverGeoms.set("rivers-t:" + r.id, g);
    });
    G.peaks.forEach((p) => hoverGeoms.set("peaks-i:" + p.id, { type: "Point", coordinates: p.c }));
    G.straits.forEach((s) => hoverGeoms.set("straits-i:" + s.id, { type: "Point", coordinates: s.c }));
    G.regionsPhys.forEach((p) => hoverGeoms.set("phys-reg-t:" + p.id, { type: "Point", coordinates: p.c }));

    staticGeoSet = true;
  }

  function applySky(on) {
    if (!map || typeof map.setSky !== "function") return;
    try {
      const dk = isDark();
      map.setSky(on ? {
        "sky-color": dk ? "#0f1c33" : "#7fb0e6",
        "horizon-color": dk ? "#27364d" : "#dbe7f2",
        "fog-color": dk ? "#27364d" : "#dbe7f2",
        "sky-horizon-blend": 0.55,
        "horizon-fog-blend": 0.6,
        "fog-ground-blend": 0.25,
      } : { "sky-color": "rgba(0,0,0,0)", "horizon-color": "rgba(0,0,0,0)", "fog-color": "rgba(0,0,0,0)", "sky-horizon-blend": 0, "horizon-fog-blend": 0, "fog-ground-blend": 0 });
    } catch (e) { console.warn("sky:", e.message); }
  }

  function setHover(hit) {
    if (!map || !styleReady) return;
    const key = hit ? hit.layer.id + ":" + (hit.properties.id ?? hit.properties.n) : null;
    if (key === hoverKey) return;
    hoverKey = key;
    const src = map.getSource("hover-hl");
    if (!src) return;
    if (!hit) { src.setData(EMPTY); return; }
    const lid = hit.layer.id;
    let geom = hoverGeoms.get(lid + ":" + hit.properties.id);
    if (!geom) {
      const g = lid.startsWith("rivers-sec") ? "rio2" : lid.startsWith("lakes-") ? "lago" : lid === "grat-spec-l" ? "grat" : null;
      if (g) geom = nomeGeoms.get(g + ":" + hit.properties.n);
    }
    geom ||= hit.geometry;
    src.setData(fc([feat(geom, { w: ["river", "lake", "sea"].includes(hit.properties.kind) ? 1 : 0 })]));
  }

  // Rótulos de mares, rios e lagos adaptados ao mapa-base (opção D): sobre satélite/escuro, texto branco
  // com halo marinho espesso; sobre mapa claro, azul-profundo com halo branco. O tamanho cresce com o zoom.
  // Tamanho do nome de país: curva por zoom × fator pela área (graus², escala log: ~0,1 minúsculo, ~1000 gigante)
  function ctryLabelSize() {
    const k = ["interpolate", ["linear"], ["ln", ["max", ["coalesce", ["get", "area"], 1], 0.1]], -2, 0.78, 2, 0.92, 4, 1, 6, 1.15];
    const base = [[1.5, 7.5], [3, 9.5], [5, 12.5], [8, 17]];
    const out = ["interpolate", ["linear"], ["zoom"]];
    for (const [z, s] of base) out.push(z, ["*", s, k]);
    return out;
  }

  function applyLabelContrast(photo) {
    const txt = photo ? "#ffffff" : "#0c3d66";
    const txtRio = photo ? "#bfe6ff" : "#0b4a7a";
    const hal = photo ? "rgba(5,30,52,0.92)" : "rgba(255,255,255,0.95)";
    const paint = (id, cor, w, blur) => {
      if (!map.getLayer(id)) return;
      map.setPaintProperty(id, "text-color", cor);
      map.setPaintProperty(id, "text-halo-color", hal);
      map.setPaintProperty(id, "text-halo-width", w);
      map.setPaintProperty(id, "text-halo-blur", blur);
    };
    const size = (id, expr, ls) => {
      if (!map.getLayer(id)) return;
      map.setLayoutProperty(id, "text-size", expr);
      if (ls !== undefined) map.setLayoutProperty(id, "text-letter-spacing", ls);
    };
    paint("seas-t", txt, 2.8, 0.3);
    size(
      "seas-t",
      ["interpolate", ["linear"], ["zoom"],
        2, ["match", ["get", "lvl"], 0, 13, 1, 11, 10],
        6, ["match", ["get", "lvl"], 0, 18, 1, 15, 13]],
      ["match", ["get", "lvl"], 0, 0.18, 0.14],
    );
    for (const id of ["rivers-t", "lakes-t"]) {
      paint(id, txtRio, 2.4, 0.3);
      size(id, ["interpolate", ["linear"], ["zoom"], 2, 10.5, 6, 13]);
    }
    for (const id of ["rivers-sec-t", "rivers-sec-t-maj"]) {
      paint(id, txtRio, 2.2, 0.3);
      size(id, ["interpolate", ["linear"], ["zoom"], 3, 10, 7, 12]);
    }
  }

  function applyBaseMode(state) {
    const bm = state.baseMode || "esri-physical";
    const relExag = typeof state.reliefExag === "number" ? state.reliefExag : 0.6;
    const relOp = typeof state.reliefOpacity === "number" ? state.reliefOpacity : 0.92;
    const tintOp = typeof state.tintOpacity === "number" ? state.tintOpacity : 0.24;

    const isHypso = bm === "hypsometric";
    const isHill = bm === "hillshade";
    const isTopoRel = bm === "topo-relief";
    const isTopoFull = bm === "topo";
    const isEsriPhys = bm === "esri-physical";
    const isEsriImg = bm === "esri-imagery";
    const isEsri = isEsriPhys || isEsriImg;
    const isPol = bm === "political";
    const isNat = bm === "natural";
    const rc = state.reliefColor || "vegetacao";
    const natAlt = isNat && rc === "altitude";
    const natFlat = isNat && !natAlt; // vegetação ou temperatura: a cor vem do clima
    const climaOn = Boolean(state.clima?.v) || natFlat;

    // com o clima ligado, a hipsometria daria cor de altitude por baixo: troca pela terra neutra
    setVis("ctry-land", isHill || isPol || (climaOn && (isHypso || isNat)));
    setVis("hypso-l", (isHypso || natAlt) && !climaOn);
    setVis("natural-alt", isNat && rc === "vegetacao" && !state.clima?.v);
    // fundo do mar oculto (padrão): mar liso em qualquer modo, sem relevo submarino nem fossas
    const hideSea = state.hideSeabed !== false;
    const flatWanted = ((natFlat && !state.clima?.v) || hideSea) && !isEsri; // as bases da Esri já trazem o mar
    const maskOk = Boolean(seaMaskFeat) && seaMaskSet;
    setVis("natural-sea", flatWanted && !maskOk);
    setVis("sea-flat", flatWanted && maskOk);
    if (map.getLayer("sea-flat")) {
      const corMar = isNat ? (isDark() ? "#26303b" : "#c3cdd5") : cssVar("--sea");
      map.setPaintProperty("sea-flat", "fill-color", corMar);
      if (isDark() && map.getLayer("lakes-f")) map.setPaintProperty("lakes-f", "fill-color", corMar); // lagos acompanham o oceano
    }
    if (map.getLayer("natural-sea")) {
      map.setPaintProperty("natural-sea", "color-relief-color", seaFlat(isNat ? (isDark() ? "#26303b" : "#c3cdd5") : cssVar("--sea")));
    }
    if (map.getLayer("peaks-i")) {
      map.setFilter("peaks-i", hideSea ? ["==", ["get", "kind"], "peak"] : null);
    }
    setVis("hillshade-l", isHypso || isHill || isNat);
    setVis("topo-rel-l", isTopoRel);
    setVis("topo-full-l", isTopoFull);
    setVis("esri-phys-l", isEsriPhys);
    setVis("esri-img-l", isEsriImg);

    if (map.getLayer("hypso-l")) {
      map.setPaintProperty("hypso-l", "color-relief-opacity", relOp);
    }
    if (map.getLayer("hypso-sea")) {
      map.setPaintProperty("hypso-sea", "color-relief-color", state.hideSeabed !== false ? seaFlat(cssVar("--sea")) : seaRamp(isDark(), relOp));
    }
    if (map.getLayer("hillshade-l")) {
      map.setPaintProperty("hillshade-l", "hillshade-method", isNat ? "multidirectional" : "standard");
      map.setPaintProperty("hillshade-l", "hillshade-shadow-color", isNat ? "#1c1710" : isDark() ? "#000000" : "#3a342e");
      map.setPaintProperty("hillshade-l", "hillshade-highlight-color", isNat ? "#fffaf0" : isDark() ? "#7c8ea8" : "#fffdf7");
      map.setPaintProperty("hillshade-l", "hillshade-accent-color", isNat ? "#3a2f22" : isDark() ? "#141d2b" : "#70665c");
      map.setPaintProperty("hillshade-l", "hillshade-exaggeration", Math.max(0.05, Math.min(1, isNat ? Math.max(relExag, 0.85) : relExag)));
    }
    if (map.getLayer("topo-rel-l")) {
      map.setPaintProperty("topo-rel-l", "raster-opacity", relOp);
    }
    if (map.getLayer("topo-full-l")) {
      map.setPaintProperty("topo-full-l", "raster-opacity", relOp);
    }
    if (map.getLayer("esri-phys-l")) map.setPaintProperty("esri-phys-l", "raster-opacity", relOp);
    if (map.getLayer("esri-img-l")) map.setPaintProperty("esri-img-l", "raster-opacity", relOp);

    const effTint = climaOn ? 0 : isPol ? Math.max(0.42, tintOp) : isTopoFull ? Math.min(0.18, tintOp) : isEsriImg ? Math.min(0.1, tintOp) : tintOp;
    if (map.getLayer("ctry-tint")) {
      map.setPaintProperty("ctry-tint", "fill-opacity", state.layers.tint ? effTint : 0);
    }
    if (map.getLayer("hist-tint")) {
      map.setPaintProperty("hist-tint", "fill-opacity", state.layers.tint ? Math.min(0.85, effTint + 0.08) : 0);
    }

    applyClima(state, isHypso || natAlt, relOp);
    applyAltFiltro(state);
    applyAltOv(state);
    applyLabelContrast(isEsri || isDark());

    // No Top-O-Map completo, ocultamos rótulos modernos redundantes para não poluir
    return { isTopoFull, isTopoAny: isTopoRel || isTopoFull };
  }

  // Filtro de altitude. modo "acima": realça o terreno acima de m metros; modo "mar": mostra o que ficaria
  // abaixo da cota m (nível do mar + m), sem checar conexão com o oceano.
  // Sobreposição de altitude: "cores" (gradiente contínuo) ou "niveis" (faixas de 0–200, 200–500 … acima de 5.000 m)
  const ALT_CORES = [[0, "#3f9b5a"], [200, "#8cc063"], [500, "#d8d96a"], [1000, "#f0c35a"], [2000, "#e08a3c"], [3000, "#b4552f"], [4000, "#8a3b3b"], [5000, "#c9b3b3"], [6500, "#ffffff"]];
  const ALT_NIVEIS = [[0, 200, "#4c9f70"], [200, 500, "#a6cf6a"], [500, 1000, "#f3e07a"], [1000, 2000, "#f0a64a"], [2000, 3000, "#d9703a"], [3000, 4000, "#a8452f"], [4000, 5000, "#7b2f3c"], [5000, 9000, "#f2f2f5"]];
  const CLARO = "rgba(0,0,0,0)";
  function altOvRamp(modo) {
    if (modo === "cores") {
      return ["interpolate", ["linear"], ["elevation"], -1, CLARO, 0, CLARO, 1, ALT_CORES[0][1], ...ALT_CORES.slice(1).flat()];
    }
    const r = ["interpolate", ["linear"], ["elevation"], -1, CLARO, 0, CLARO, 1, ALT_NIVEIS[0][2]];
    ALT_NIVEIS.forEach(([lo, hi, cor], i) => {
      if (i > 0) r.push(lo, cor);
      if (i < ALT_NIVEIS.length - 1) r.push(hi - 0.5, cor);
    });
    r.push(9000, ALT_NIVEIS[ALT_NIVEIS.length - 1][2]);
    return r;
  }
  let altOvKey = null;
  function applyAltOv(state) {
    const modo = state.altOv === "cores" || state.altOv === "niveis" ? state.altOv : "off";
    const on = modo !== "off" && map.getLayer("alt-ov");
    if (modo === "niveis" && altnOk === null) ensureAltn();
    // níveis: mosaicos prontos até o zoom 6,5 e cálculo ao vivo acima disso (mais nítido); sem o pacote, tudo ao vivo
    const px = Boolean(on) && modo === "niveis" && altnOk === true && map.getLayer("alt-ov-px");
    setVis("alt-ov", Boolean(on));
    setVis("alt-ov-px", Boolean(px));
    if (!on) { altOvKey = null; return; }
    const chave = modo + (px ? "-px" : "");
    if (chave === altOvKey) return;
    altOvKey = chave;
    try { map.setLayerZoomRange("alt-ov", px ? 6.5 : 0, 24); } catch { /* estilo em troca */ }
    map.setPaintProperty("alt-ov", "color-relief-color", altOvRamp(modo));
    map.setPaintProperty("alt-ov", "color-relief-opacity", modo === "cores" ? 0.5 : 0.62);
  }

  let altFiltroKey = null;
  function applyAltFiltro(state) {
    const f = state.altFiltro || { modo: "off", m: 0 };
    const on = (f.modo === "acima" || f.modo === "mar") && map.getLayer("alt-filter");
    setVis("alt-filter", Boolean(on));
    if (!on) { altFiltroKey = null; return; }
    const key = f.modo + ":" + f.m;
    if (key === altFiltroKey) return;
    altFiltroKey = key;
    const m = Math.max(1, Math.min(8800, Number(f.m) || 1));
    const ramp = f.modo === "acima"
      ? ["interpolate", ["linear"], ["elevation"], m - 1, "rgba(214,40,40,0)", m, "rgba(214,40,40,0.62)", 9000, "rgba(214,40,40,0.62)"]
      : ["interpolate", ["linear"], ["elevation"], 0, "rgba(20,90,230,0)", 1, "rgba(20,90,230,0.72)", m, "rgba(20,90,230,0.72)", m + 1, "rgba(20,90,230,0)"];
    map.setPaintProperty("alt-filter", "color-relief-color", ramp);
  }

  function applyClima(state, isHypso, relOp) {
    const rcor = state.reliefColor || "vegetacao";
    const nat = (state.baseMode || "") === "natural" && rcor !== "altitude" && !state.clima?.v;
    const natC = rcor === "temperatura" ? { v: "temp", m: window.GeoClima?.ANO ?? 12, op: 1 } : { v: "natural", m: 0, op: 1 };
    const c = nat ? natC : state.clima || {};
    const on = Boolean(c.v) && Boolean(window.GeoClima);
    setVis("clima-l", on);
    setVis("clima-mar", on && !(seaMaskFeat && seaMaskSet && state.hideSeabed !== false));
    if (!on) return;
    const url = nat ? window.GeoClima.urlMosaicos(natC.v, natC.m) : climaTiles(state);
    if (url !== climaUrl) {
      map.getSource("clima")?.setTiles([url]);
      climaUrl = url;
    }
    if (map.getLayer("clima-l")) {
      map.setPaintProperty("clima-l", "raster-opacity", typeof c.op === "number" ? c.op : 0.82);
      // categorias (Köppen) não se interpolam entre células
      map.setPaintProperty("clima-l", "raster-resampling", c.v === "koppen" ? "nearest" : "linear");
    }
    if (map.getLayer("clima-mar")) {
      map.setPaintProperty("clima-mar", "color-relief-color", nat ? seaFlat(isDark() ? "#26303b" : "#c3cdd5") : isHypso && state.hideSeabed === false ? seaRamp(isDark(), relOp) : seaFlat(cssVar("--sea")));
    }
  }

  function updateSelectionHighlight(state, useHist, snapData) {
    if (!selectedEntityName) {
      map.getSource("sel-entity")?.setData(EMPTY);
      return;
    }
    const list = useHist && snapData
      ? (isDark() ? snapData.polDarkFC.features : snapData.polLightFC.features)
      : curWorld?.features || [];
    const hit = list.find((f) => (f.properties.n || f.properties.name) === selectedEntityName);
    map.getSource("sel-entity")?.setData(hit ? fc([hit]) : EMPTY);
  }

  function updateMapData(state) {
    lastState = state;
    if (!map || !styleReady) return null;

    populateStaticGeo();
    const dark = isDark();

    const Y = state.year;
    const { isTopoFull } = applyBaseMode(state);
    curWorld = worldFor(Y);
    if (baseWorldKey !== curWorld.key) {
      const tinted = curWorld.features.map((f) => ({
        ...f,
        properties: {
          ...f.properties,
          fill: (dark ? PALETTE_DARK : PALETTE_LIGHT)[curWorld.colors.get(f.properties.name)],
        },
      }));
      map.getSource("ctry-base")?.setData(fc(tinted));
      map.getSource("ctry-labels")?.setData(curWorld.labels);
      baseWorldKey = curWorld.key;
    }
    if (!seaMaskSet && seaMaskFeat) {
      map.getSource("seamask")?.setData(seaMaskFeat);
      seaMaskSet = true;
    } else if (!seaMaskFeat) {
      ensureSeaMask();
    }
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
      activePolities = curWorld.features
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

    // "Cores políticas" desligada usa opacidade 0 (ver applyBaseMode): a camada segue respondendo ao mouse
    setVis("ctry-tint", !useHist);
    setVis("ctry-border", !useHist && showBorders);
    setVis("ctry-border-halo", !useHist && showBorders);
    setVis("ctry-label", !useHist && showLabels);

    setVis("hist-tint", useHist);
    setVis("hist-border", useHist && showBorders);
    setVis("hist-border-halo", useHist && showBorders);
    setVis("hist-label", useHist && Boolean(state.layers.labels));
    // A máscara fica ativa em todo modo histórico (também serve para ignorar cliques no mar);
    // no hipsométrico é invisível e quem cobre as entidades é a camada hypso-sea.
    const hypsoMode = (state.baseMode || "esri-physical") === "hypsometric";
    setVis("seamask-hist", useHist);
    if (map.getLayer("seamask-hist")) {
      map.setPaintProperty("seamask-hist", "fill-opacity", hypsoMode ? 0 : 0.95);
    }
    setVis("hypso-sea", useHist && hypsoMode);

    const L = state.layers;
    setVis("grat-reg-l", Boolean(L.graticule));
    setVis("grat-spec-l", Boolean(L.graticule));
    setVis("grat-lab-t", Boolean(L.graticule));
    setVis("seas-t", Boolean(L.seas) && !isTopoFull);
    for (const id of ["ranges-t", "ranges-t-min"]) setVis(id, Boolean(L.ranges));
    setVis("rivers-l", Boolean(L.rivers));
    setVis("rivers-t", Boolean(L.rivers));
    for (const id of ["rivers-sec-2_5", "rivers-sec-3_8", "rivers-sec-5", "rivers-sec-t", "rivers-sec-t-maj"]) setVis(id, Boolean(L.rivers));
    if (L.rivers) loadRiosSecundarios();
    setVis("lakes-f", Boolean(L.rivers) && !isTopoFull);
    setVis("lakes-t", Boolean(L.rivers) && !isTopoFull);
    setVis("phys-reg-t", Boolean(L.physReg));
    setVis("peaks-i", Boolean(L.peaks));
    setVis("straits-i", Boolean(L.straits));

    updateSelectionHighlight(state, useHist, snapData);

    return {
      useHist,
      snapYear: activeSnapYear,
      polities: activePolities,
      merged: useHist ? [] : curWorld.merged,
      totalSnapshots: CLP?.st?.length || 0,
    };
  }

  // Entidade sob o cursor; no modo histórico, ignora o mar (Cliopatria avança sobre a água)
  function polityAt(point) {
    const useHist = lastHistY !== null;
    const layer = useHist ? "hist-tint" : "ctry-tint";
    if (!map.getLayer(layer)) return null;
    if (useHist && map.queryRenderedFeatures(point, { layers: ["seamask-hist"] }).length) return null;
    return map.queryRenderedFeatures(point, { layers: [layer] })[0] || null;
  }

  function wireInteractions() {
    // Tudo o que o atlas desenha como acidente físico é selecionável: traços, símbolos e também os rótulos.
    // A ordem é a prioridade (capítulos e pontos antes de linhas; áreas e linhas de referência por último).
    const pickLayers = [
      "chapter-p", "chapter-l", "chapter-l-barrier",
      "peaks-i", "straits-i", "phys-reg-t",
      "ranges-t", "ranges-t-min", "rivers-l", "rivers-t",
      "rivers-sec-2_5", "rivers-sec-3_8", "rivers-sec-5", "rivers-sec-t", "rivers-sec-t-maj",
      "lakes-t", "seas-t", "lakes-f", "grat-spec-l",
    ];
    // Margem de 5 px em volta do ponteiro: os rios têm 1 a 2 px de largura e seriam quase impossíveis de acertar
    const geoAt = (pt) => {
      const ls = pickLayers.filter((id) => map.getLayer(id));
      const box = [[pt.x - 5, pt.y - 5], [pt.x + 5, pt.y + 5]];
      const hits = map.queryRenderedFeatures(box, { layers: ls });
      // o MapLibre devolve na ordem do desenho; reordena pela prioridade acima
      return hits.sort((a, b) => ls.indexOf(a.layer.id) - ls.indexOf(b.layer.id));
    };

    // Uma passada por quadro: o mouse dispara 60–200 eventos por segundo, mas só a posição mais recente importa.
    // Ordem das consultas (para na primeira que achar): capítulos e acidentes → camadas de dados → países.
    let movEv = null;
    let movRaf = 0;
    const camadasDados = () => window.GeoCamadas;
    function aoMover(e) {
      if (callbacks.onCoords) {
        callbacks.onCoords(e.lngLat.lat, e.lngLat.wrap().lng);
      }
      if (measureMode) {
        setHover(null);
        camadasDados()?.esconderDica();
        map.getCanvas().style.cursor = "crosshair";
        return;
      }
      const geoHits = geoAt(e.point);
      setHover(geoHits[0] || null);
      if (geoHits.length) {
        camadasDados()?.esconderDica();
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

      // camada de dados (cidade, vulcão, porto…) sob o cursor: mostra a dica dela e não consulta os países
      if (camadasDados()?.dicaEm(e)) {
        if (callbacks.onHover) callbacks.onHover(null);
        return;
      }

      const useHist = lastHistY !== null;
      const hit = polityAt(e.point);
      if (hit) {
        map.getCanvas().style.cursor = "pointer";
        const p = hit.properties;
        if (callbacks.onHover) {
          callbacks.onHover({
            x: e.point.x,
            y: e.point.y,
            title: p.n || p.name,
            // no mapa atual o balão é completado pela interface (altitude, temperatura, região); no histórico, só o ano
            sub: useHist ? `Fronteiras históricas (${lastHistY})` : "",
            pais: !useHist,
            lngLat: [e.lngLat.wrap().lng, e.lngLat.lat],
          });
        }
        return;
      }

      map.getCanvas().style.cursor = "";
      if (callbacks.onHover) callbacks.onHover(null);
    }
    map.on("mousemove", (e) => {
      movEv = e;
      if (movRaf) return;
      movRaf = requestAnimationFrame(() => {
        movRaf = 0;
        const ev = movEv;
        movEv = null;
        if (ev) aoMover(ev);
      });
    });

    map.on("mouseleave", () => {
      movEv = null;
      camadasDados()?.esconderDica();
      setHover(null);
      if (callbacks.onHover) callbacks.onHover(null);
    });

    map.on("click", (e) => {
      if (measureMode) {
        measurePts.push([e.lngLat.lng, e.lngLat.lat]);
        updateMeasureLayer();
        return;
      }

      if (callbacks.onPlace) {
        const terr = polityAt(e.point);
        const histNow = lastHistY !== null;
        callbacks.onPlace({
          lngLat: [e.lngLat.wrap().lng, e.lngLat.lat],
          territorio: terr ? { nome: terr.properties.n || terr.properties.name, hist: histNow, ano: histNow ? lastHistY : lastState?.year || 2026 } : null,
        });
      }

      const geoHits = geoAt(e.point);
      if (geoHits.length) {
        const p = geoHits[0].properties;
        selectedEntityName = null;
        map.getSource("sel-entity")?.setData(EMPTY);
        if (callbacks.onSelect) {
          callbacks.onSelect({
            type: p.kind,
            sec: p.sec ? true : undefined,
            chapter: String(geoHits[0].layer.id).startsWith("chapter-"),
            id: p.id,
            name: p.n,
            reg: p.reg,
            alt: p.alt !== undefined ? Number(p.alt) : undefined,
            len: p.len,
            maxAlt: p.maxAlt,
            desc: p.desc,
            lngLat: [e.lngLat.wrap().lng, e.lngLat.lat],
          });
        }
        return;
      }

      // camada de dados (vulcão, cidade, porto, campo de petróleo, rota…): vira a seleção, com o mesmo texto da dica
      const dado = camadasDados()?.selecionarEm(e);
      if (dado) {
        selectedEntityName = null;
        map.getSource("sel-entity")?.setData(EMPTY);
        if (callbacks.onSelect) callbacks.onSelect({ ...dado, lngLat: [e.lngLat.wrap().lng, e.lngLat.lat] });
        return;
      }

      const useHist = lastHistY !== null;
      const hit = polityAt(e.point);
      if (hit) {
        const p = hit.properties;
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
            lngLat: [e.lngLat.wrap().lng, e.lngLat.lat],
          });
        }
        return;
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
      // sem WebGL o MapLibre falha de um jeito pouco claro: avisa antes de criar o mapa
      try {
        const cv = document.createElement("canvas");
        if (!(cv.getContext("webgl2") || cv.getContext("webgl"))) throw new Error("sem webgl");
      } catch (e) {
        const err = new Error("WEBGL_INDISPONIVEL");
        err.code = "WEBGL";
        throw err;
      }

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
        neighbors = window.topojson.neighbors(geoms);
        worldGeoms = fcWorld.features.map((f, idx) => {
          const rawId = geoms[idx]?.id ?? f.id;
          const iso = rawId === undefined ? "" : String(rawId).padStart(3, "0");
          const en = geoms[idx]?.properties?.n || "";
          // chave pelo nome em inglês resolve entradas sem id ou com id repetido
          const name = nomesPt[en] || nomesPt[iso] || en || iso;
          const info = labelPoint(f.geometry);
          return {
            en,
            topo: geoms[idx],
            feature: feat(f.geometry, {
              iso,
              name,
              n: name,
              center: info ? info.center : [0, 0],
              area: info ? info.area : 0,
            }),
          };
        });
      }

      map = new maplibregl.Map({
        container: containerId,
        style: createStyle(),
        bounds: WORLD_BOUNDS,
        fitBoundsOptions: { padding: 4 },
        renderWorldCopies: true, // mapa contínuo: dá para girar além de ±180° (Rússia → Alasca → EUA)
        minZoom: minZoomFor(document.getElementById(containerId)),
        maxZoom: 13,
        maxPitch: 70,
        attributionControl: false,
        fadeDuration: 0, // mosaicos aparecem direto, sem o "piscar" de 300 ms
        maxTileCacheSize: 400, // guarda mais mosaicos já decodificados ao voltar a áreas vistas
        maxTileCacheZoomLevels: 8,
        cancelPendingTileRequestsWhileZooming: true,
      });

      window.__geoMap = map;
      // preferência do sistema por menos movimento: voos e zooms viram saltos
      {
        const reduz = window.matchMedia("(prefers-reduced-motion: reduce)");
        for (const [nome, i] of [["flyTo", 0], ["easeTo", 0], ["fitBounds", 1], ["zoomTo", 1], ["panTo", 1]]) {
          const orig = map[nome].bind(map);
          map[nome] = (...args) => {
            if (reduz.matches) args[i] = { ...(args[i] || {}), duration: 0 };
            return orig(...args);
          };
        }
      }
      // mapa-base externo (Esri, OpenTopoMap) fora do ar: depois de várias falhas seguidas, avisa uma vez por fonte
      {
        const BASES_EXT = ["esri-phys", "esri-img", "topo-rel", "topo-full"];
        const falhas = {};
        const avisados = {};
        map.on("error", (e) => {
          const sid = e?.sourceId;
          if (!sid || !BASES_EXT.includes(sid) || avisados[sid]) return;
          const t = Date.now();
          falhas[sid] = (falhas[sid] || []).filter((x) => t - x < 15000).concat(t);
          if (falhas[sid].length >= 6) {
            avisados[sid] = true;
            if (callbacks.onBaseFalha) callbacks.onBaseFalha(sid);
          }
        });
      }
      map.on("resize", () => map.setMinZoom(minZoomFor(map.getContainer())));

      await new Promise((resolve) => {
        map.on("load", () => {
          styleReady = true;
          baseWorldKey = null;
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
      baseWorldKey = null;
      seaMaskSet = false;
      staticGeoSet = false;
      lastHistY = null;
      // diff:false garante o evento style.load (com diff o MapLibre não o dispara)
      map.setStyle(createStyle(), { diff: false });
      map.once("style.load", () => {
        styleReady = true;
        makeIcons();
        if (projMode === "globe" && typeof map.setProjection === "function") {
          map.setProjection({ type: "globe" });
        }
        applyProjLabels();
        if (terrain3D && typeof map.setTerrain === "function") {
          map.setTerrain({ source: "dem", exaggeration: terrainExag });
          applySky(true);
        }
        hoverKey = null;
        altFiltroKey = null;
        if (lastState) updateMapData(lastState);
        if (measurePts.length) updateMeasureLayer();
        if (activeChapterOverlay) window.geoMap.setChapterOverlay(activeChapterOverlay);
      });
    },

    flyTo(center, zoom, pitch) {
      if (!map) return;
      const narrow = matchMedia("(max-width: 700px)").matches;
      const z = zoom === undefined || zoom === null ? map.getZoom() : narrow ? Math.max(1, zoom - 1) : zoom;
      // offset: mantém o alvo visível acima da gaveta no celular
      const opts = { center, zoom: z, offset: callbacks.getFlyOffset?.() || [0, 0], duration: 900 };
      if (typeof pitch === "number") opts.pitch = pitch;
      map.flyTo(opts);
    },

    fitWorld() {
      if (!map) return;
      if (projMode === "globe") {
        map.flyTo({ center: [12, 18], zoom: GLOBE_ZOOM, pitch: 0, bearing: 0, duration: 850 });
        return;
      }
      map.fitBounds(WORLD_BOUNDS, { padding: 4, pitch: terrain3D ? 38 : 0, bearing: 0, duration: 850 });
    },

    zoomBy(delta) {
      if (!map) return;
      map.zoomTo(map.getZoom() + delta, { duration: 240 });
    },

    setProjection(mode) {
      projMode = mode === "globe" ? "globe" : "mercator";
      if (map && typeof map.setProjection === "function") {
        map.setProjection({ type: projMode });
        applyProjLabels();
        // o globo abre maior e com menos nomes de países
        if (projMode === "globe" && map.getZoom() < GLOBE_ZOOM - 0.3) map.easeTo({ zoom: GLOBE_ZOOM, duration: 600 });
      }
      return projMode;
    },

    setTerrainExag(v) {
      terrainExag = Math.max(1, Math.min(50, Number(v) || 3));
      if (map && styleReady && terrain3D) map.setTerrain({ source: "dem", exaggeration: terrainExag });
      return terrainExag;
    },

    setTerrain3D(enabled) {
      terrain3D = Boolean(enabled);
      if (!map || !styleReady) return terrain3D;
      applySky(terrain3D);
      if (terrain3D) {
        if (typeof map.setTerrain === "function") {
          map.setTerrain({ source: "dem", exaggeration: terrainExag });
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

    getMeasurePoints() {
      return measurePts.slice();
    },

    setMeasurePoints(pts) {
      measurePts = (pts || []).map((p) => [p[0], p[1]]);
      updateMeasureLayer();
    },

    clearMeasure() {
      measurePts = [];
      updateMeasureLayer();
    },

    // Alfinete do ponto da ficha do lugar (marcador DOM: sobrevive à troca de estilo e acompanha o 3D)
    setPlaceMarker(lngLat) {
      if (!map) return;
      if (!lngLat) {
        placeMarker?.remove();
        placeMarker = null;
        return;
      }
      if (!placeMarker) {
        const el = document.createElement("div");
        el.className = "place-pin";
        placeMarker = new maplibregl.Marker({ element: el });
      }
      placeMarker.setLngLat(lngLat).addTo(map);
    },

    // Balão que aparece ao passar o mouse no alfinete (HTML curto; null = sem balão)
    setPlaceTip(html) {
      const el = placeMarker?.getElement();
      if (!el) return;
      let tip = el.querySelector(".pp-tip");
      if (!html) { tip?.remove(); return; }
      if (!tip) {
        tip = document.createElement("span");
        tip.className = "pp-tip";
        el.appendChild(tip);
      }
      tip.innerHTML = html;
    },

    selectEntityByName(name) {
      selectedEntityName = name || null;
      if (lastState && styleReady) {
        const useHist = lastHistY !== null;
        const snap = useHist && CLP ? buildHistSnapshotData(clioSnapshotFor(lastState.year)) : null;
        updateSelectionHighlight(lastState, useHist, snap);
      }
    },

    ensureClio() {
      return ensureClioAndSeaMask();
    },

    altOvLegenda() {
      return { cores: ALT_CORES, niveis: ALT_NIVEIS };
    },

    /** Países atuais (nome em português, ponto central e área) para os links de lugar dos textos. */
    paises() {
      return (worldGeoms || []).map((g) => ({ n: g.feature.properties.name, c: g.feature.properties.center, a: g.feature.properties.area }));
    },
    hypsoRamp() {
      const r = hypsometricRamp(isDark()).slice(3);
      return Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i], r[2 * i + 1]]);
    },

    getClioYears() {
      return CLP?.st ? CLP.st.map((s) => s.y) : [];
    },

    setChapterOverlay(overlay) {
      activeChapterOverlay = overlay || null;
      if (!map || !styleReady) return;
      if (!overlay) {
        map.getSource("chapter-lines")?.setData(EMPTY);
        map.getSource("chapter-pts")?.setData(EMPTY);
        return;
      }
      const lineFeats = (overlay.lines || []).map((ln) => {
        // traçado detalhado (rotas_data.js) quando houver; senão, os pontos do capítulo
        const det = window.GEO_ROTAS?.[ln.label];
        if (det) {
          return feat(
            { type: "MultiLineString", coordinates: det },
            { kind: ln.kind || "corridor", n: ln.label || "", reg: "Tim Marshall · Foco do capítulo" }
          );
        }
        const coords = ln.coords || [];
        // Quebra no antimeridiano quando necessário (ex: Rota do Ártico)
        const parts = [];
        if (coords.length) {
          let cur = [coords[0]];
          for (let i = 1; i < coords.length; i++) {
            if (Math.abs(coords[i][0] - coords[i - 1][0]) > 180) {
              if (cur.length > 1) parts.push(cur);
              cur = [coords[i]];
            } else {
              cur.push(coords[i]);
            }
          }
          if (cur.length > 1) parts.push(cur);
        }
        return feat(
          parts.length > 1
            ? { type: "MultiLineString", coordinates: parts }
            : { type: "LineString", coordinates: parts[0] || coords },
          { kind: ln.kind || "corridor", n: ln.label || "", reg: "Tim Marshall · Foco do capítulo" }
        );
      });
      const ptFeats = (overlay.markers || []).map(([lon, lat, label, kind], idx) =>
        feat({ type: "Point", coordinates: [lon, lat] }, {
          kind: kind || "point",
          n: label,
          i: idx + 1,
          reg: kind === "choke" ? "Gargalo estratégico" : kind === "barrier" ? "Barreira geográfica" : kind === "capital" ? "Núcleo político" : "Ponto-chave do capítulo",
        })
      );
      map.getSource("chapter-lines")?.setData(fc(lineFeats));
      map.getSource("chapter-pts")?.setData(fc(ptFeats));
    },
  };
})();
