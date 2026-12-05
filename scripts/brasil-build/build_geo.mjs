import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../..");
const BUILD_DIR = path.resolve(ROOT, "scripts/brasil-build");
const OUT_GEO = path.join(BUILD_DIR, "out_geo.json");
const OUT_REL = path.join(ROOT, "public/atlas-brasil/rel.json");
const OUT_FLAGS_DIR = path.join(ROOT, "public/atlas-brasil/flags");

const contract = JSON.parse(fs.readFileSync(path.join(BUILD_DIR, "contract.json"), "utf8"));
const campos = JSON.parse(fs.readFileSync(path.join(ROOT, "archive/mapa-offshore-brasil/public/data/fields/campos.json"), "utf8"));
const platforms = JSON.parse(fs.readFileSync(path.join(ROOT, "archive/mapa-offshore-brasil/public/data/platforms.json"), "utf8"));
const dutosTopo = JSON.parse(fs.readFileSync(path.join(ROOT, "archive/mapa-offshore-brasil/public/data/dutos_brasil_site_v3.topojson"), "utf8"));
const worldHi = JSON.parse(fs.readFileSync(path.join(ROOT, "public/atlas-russia/world_hi.json"), "utf8"));

// ---------- Geometry Helpers ----------
const roundCoord = ([lon, lat], dec = 4) => {
  const f = 10 ** dec;
  return [Math.round(lon * f) / f, Math.round(lat * f) / f];
};

function sqSegDist(p, a, b) {
  let x = a[0], y = a[1];
  let dx = b[0] - x, dy = b[1] - y;
  if (dx !== 0 || dy !== 0) {
    const t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy);
    if (t > 1) { x = b[0]; y = b[1]; }
    else if (t > 0) { x += dx * t; y += dy * t; }
  }
  dx = p[0] - x;
  dy = p[1] - y;
  return dx * dx + dy * dy;
}

function douglasPeucker(pts, tol) {
  if (pts.length <= 2) return pts;
  const sqTol = tol * tol;
  let maxD = 0, idx = 0;
  const a = pts[0], b = pts[pts.length - 1];
  for (let i = 1; i < pts.length - 1; i++) {
    const d = sqSegDist(pts[i], a, b);
    if (d > maxD) { maxD = d; idx = i; }
  }
  if (maxD > sqTol) {
    const left = douglasPeucker(pts.slice(0, idx + 1), tol);
    const right = douglasPeucker(pts.slice(idx), tol);
    return left.slice(0, -1).concat(right);
  }
  return [a, b];
}

function simplifyRing(ring, tol, dec = 3) {
  if (ring.length <= 4) return ring.map(c => roundCoord(c, dec));
  const open = ring.slice(0, -1);
  const simp = douglasPeucker(open, tol);
  if (simp.length < 3) return ring.map(c => roundCoord(c, dec));
  const closed = [...simp, simp[0]].map(c => roundCoord(c, dec));
  return closed;
}

function ringArea(ring) {
  let a = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  }
  return Math.abs(a) * 0.5;
}

function polyCentroid(geom) {
  const rings = geom.type === "Polygon" ? [geom.coordinates[0]] : geom.coordinates.map(p => p[0]);
  let sx = 0, sy = 0, sa = 0;
  for (const r of rings) {
    let a = 0, cx = 0, cy = 0;
    for (let i = 0; i < r.length - 1; i++) {
      const [x0, y0] = r[i], [x1, y1] = r[i + 1];
      const cr = x0 * y1 - x1 * y0;
      a += cr;
      cx += (x0 + x1) * cr;
      cy += (y0 + y1) * cr;
    }
    a *= 0.5;
    if (Math.abs(a) > 1e-12) {
      sx += (cx / (6 * a)) * Math.abs(a);
      sy += (cy / (6 * a)) * Math.abs(a);
      sa += Math.abs(a);
    }
  }
  if (sa > 0) return roundCoord([sx / sa, sy / sa], 4);
  const pts = rings[0];
  return roundCoord([pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length], 4);
}

function decodeTopo(topo, dec = 5) {
  const { transform, arcs } = topo;
  const decodedArcs = arcs.map(arc => {
    let x = 0, y = 0;
    return arc.map(([dx, dy]) => {
      x += dx; y += dy;
      if (transform) {
        return roundCoord([x * transform.scale[0] + transform.translate[0], y * transform.scale[1] + transform.translate[1]], dec);
      }
      return [x, y];
    });
  });

  const stitch = refs => {
    const pts = [];
    for (const ref of refs) {
      const idx = ref < 0 ? ~ref : ref;
      const arc = decodedArcs[idx];
      const seq = ref < 0 ? [...arc].reverse() : arc;
      for (let i = 0; i < seq.length; i++) {
        if (i === 0 && pts.length) {
          const prev = pts[pts.length - 1];
          if (prev[0] === seq[i][0] && prev[1] === seq[i][1]) continue;
        }
        pts.push(seq[i]);
      }
    }
    return pts;
  };

  const toGeo = geom => {
    if (geom.type === "LineString") return { type: "LineString", coordinates: stitch(geom.arcs) };
    if (geom.type === "MultiLineString") return { type: "MultiLineString", coordinates: geom.arcs.map(stitch) };
    if (geom.type === "Polygon") return { type: "Polygon", coordinates: geom.arcs.map(stitch) };
    if (geom.type === "MultiPolygon") return { type: "MultiPolygon", coordinates: geom.arcs.map(p => p.map(stitch)) };
    return null;
  };

  return { toGeo };
}

function dist(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

function chainSegments(lines, snapTol = 0.03) {
  // Deduplicate identical/near-identical segments and greedily join touching endpoints
  const pool = lines
    .filter(l => l.length >= 2)
    .map(l => [...l]);

  const chains = [];
  while (pool.length) {
    let cur = pool.shift();
    let changed = true;
    while (changed) {
      changed = false;
      const head = cur[0], tail = cur[cur.length - 1];
      let bestIdx = -1, bestDist = snapTol, mode = "";
      for (let i = 0; i < pool.length; i++) {
        const seg = pool[i];
        const s0 = seg[0], s1 = seg[seg.length - 1];
        const d1 = dist(tail, s0);
        const d2 = dist(tail, s1);
        const d3 = dist(head, s1);
        const d4 = dist(head, s0);
        if (d1 < bestDist) { bestDist = d1; bestIdx = i; mode = "append"; }
        if (d2 < bestDist) { bestDist = d2; bestIdx = i; mode = "appendRev"; }
        if (d3 < bestDist) { bestDist = d3; bestIdx = i; mode = "prepend"; }
        if (d4 < bestDist) { bestDist = d4; bestIdx = i; mode = "prependRev"; }
      }
      if (bestIdx >= 0) {
        const [seg] = pool.splice(bestIdx, 1);
        if (mode === "append") cur = cur.concat(seg.slice(1));
        else if (mode === "appendRev") cur = cur.concat([...seg].reverse().slice(1));
        else if (mode === "prepend") cur = seg.slice(0, -1).concat(cur);
        else if (mode === "prependRev") cur = [...seg].reverse().slice(0, -1).concat(cur);
        changed = true;
      }
    }
    chains.push(cur);
  }
  return chains;
}

function simplifyPipeLines(lines, tol = 0.035, minLenDeg = 0.05, snapTol = 0.05) {
  const chained = chainSegments(lines, snapTol);
  const out = [];
  for (const line of chained) {
    let total = 0;
    for (let i = 1; i < line.length; i++) total += dist(line[i - 1], line[i]);
    if (total < minLenDeg && chained.length > 1) continue;
    let s = douglasPeucker(line, tol);
    if (s.length > 48) s = douglasPeucker(line, tol * 2);
    if (s.length >= 2) out.push(s.map(c => roundCoord(c, 3)));
  }
  return out;
}

// ---------- 1. BASINS (11 canonical basins) ----------
// Derived from campos.json extents + ANP sedimentary basin boundaries
function closePoly(pts) {
  const r = pts.map(c => roundCoord(c, 2));
  if (r[0][0] !== r[r.length - 1][0] || r[0][1] !== r[r.length - 1][1]) r.push(r[0]);
  return r;
}

function buildBasins() {
  const shapes = {
    "Santos": [
      [[-48.4, -27.8], [-47.3, -26.2], [-46.1, -24.1], [-44.8, -23.4], [-42.2, -23.0], [-41.6, -24.0], [-41.8, -25.8], [-43.5, -26.8], [-46.2, -27.5], [-48.4, -27.8]]
    ],
    "Campos": [
      [[-42.1, -23.0], [-41.1, -22.2], [-40.9, -21.0], [-39.6, -20.8], [-39.3, -21.9], [-39.7, -23.3], [-40.8, -23.8], [-41.7, -23.8], [-42.1, -23.0]]
    ],
    "Espírito Santo": [
      [[-40.5, -20.8], [-40.0, -19.2], [-39.7, -18.3], [-38.8, -18.5], [-38.9, -20.0], [-39.4, -20.8], [-40.5, -20.8]]
    ],
    "Recôncavo": [
      [[-38.85, -12.95], [-38.8, -12.1], [-38.45, -11.55], [-37.9, -11.75], [-38.05, -12.6], [-38.45, -13.05], [-38.85, -12.95]]
    ],
    "Sergipe-Alagoas": [
      [[-37.45, -11.45], [-37.05, -10.5], [-36.2, -9.6], [-35.5, -9.3], [-35.3, -9.9], [-36.05, -11.45], [-36.9, -11.65], [-37.45, -11.45]]
    ],
    "Potiguar": [
      [[-38.05, -5.0], [-37.7, -4.4], [-36.5, -4.4], [-35.75, -4.85], [-36.05, -5.65], [-37.35, -5.85], [-37.95, -5.4], [-38.05, -5.0]]
    ],
    "Camamu-Almada": [
      [[-39.15, -14.85], [-39.0, -13.8], [-38.8, -13.1], [-38.45, -13.2], [-38.55, -14.2], [-38.8, -14.9], [-39.15, -14.85]]
    ],
    "Solimões": [
      // Província petrolífera do Solimões (Urucu/Juruá/Carauari) + sub-bacia do Médio Amazonas (Azulão)
      [[-68.2, -5.3], [-66.5, -3.5], [-63.5, -3.5], [-62.2, -4.5], [-63.4, -5.7], [-66.5, -5.8], [-68.2, -5.3]],
      [[-59.3, -3.4], [-58.8, -2.3], [-57.6, -2.3], [-57.5, -3.4], [-59.3, -3.4]]
    ],
    "Parnaíba": [
      [[-46.2, -6.5], [-45.5, -4.1], [-43.2, -3.7], [-41.8, -5.0], [-42.2, -7.2], [-44.5, -7.7], [-46.2, -6.5]]
    ],
    "Margem Equatorial": [
      [[-51.0, 4.7], [-48.2, 3.6], [-45.5, 0.9], [-42.2, -1.6], [-39.4, -2.3], [-39.8, -3.2], [-43.0, -2.5], [-46.5, -0.3], [-49.3, 1.8], [-51.3, 3.8], [-51.0, 4.7]]
    ],
    "Pelotas": [
      [[-53.2, -33.9], [-51.8, -31.8], [-49.7, -29.4], [-48.4, -27.9], [-47.0, -28.4], [-48.7, -31.2], [-51.3, -34.0], [-53.2, -33.9]]
    ]
  };

  return contract.basins.map(b => {
    const polys = shapes[b.n];
    assert(polys, `Missing basin polygon for ${b.n}`);
    const g = {
      type: "MultiPolygon",
      coordinates: polys.map(ring => [closePoly(ring)])
    };
    const l = polyCentroid({ type: "Polygon", coordinates: [closePoly(polys[0])] });
    return { n: b.n, y: b.y, l, g };
  });
}

// ---------- 2. PRESAL_POLY ----------
function buildPresalPoly() {
  // Official Pré-Sal Polygon (Lei 12.351/2010) offshore Santos & Campos (~27.2°S to ~21.2°S, 100–350 km off coast)
  const ring = closePoly([
    [-46.9, -27.2], [-45.6, -25.6], [-44.3, -24.5], [-42.7, -23.7], [-41.2, -23.0],
    [-40.2, -21.9], [-39.9, -21.2], [-39.4, -21.4], [-39.5, -22.8], [-40.4, -23.9],
    [-41.5, -24.9], [-42.6, -26.1], [-44.0, -26.9], [-45.7, -27.3], [-46.9, -27.2]
  ]);
  return { type: "MultiPolygon", coordinates: [[ring]] };
}

// ---------- 3. FIELDS (all 45 canonical fields) ----------
const parseYear = s => {
  if (!s) return null;
  const m = String(s).match(/(\d{4})/);
  return m ? Number(m[1]) : null;
};

function findCampo(name) {
  return campos.features.find(f => f.properties.NOM_CAMPO === name);
}

function getPlatformsFor(campoNames) {
  const set = new Set(campoNames);
  return platforms.filter(pl =>
    (pl.campos || "").split("/").map(s => s.trim()).some(c => set.has(c))
  );
}

function buildFields() {
  // Field definitions matching the exact 45 names in contract.json
  const defs = [
    { n: "Tupi (Lula)", campo: "TUPI", aliases: ["TUPI", "SUL DE TUPI"], b: "Santos", t: "oil", dy: 2006, y: 2010,
      ops: [[2006, 2016, "Petrobras (65%), BG/Shell (25%), Galp (10%)", "conc"], [2016, null, "Petrobras (67,2%), Shell (23%), Galp (9,2%), PPSA", "abert"]],
      note: "maior descoberta do Pré-Sal (ex-Lula)" },
    { n: "Búzios", campo: "BÚZIOS", aliases: ["BÚZIOS", "BÚZIOS_ECO"], b: "Santos", t: "oil", dy: 2010, y: 2018,
      ops: [[2010, 2019, "Petrobras (Cessão Onerosa)", "partilha"], [2019, null, "Petrobras (88,99%), CNOOC (7,34%), CNODC/CNPC (3,67%)", "abert"]],
      note: "maior campo produtor em águas profundas do mundo" },
    { n: "Mero (Libra)", campo: "MERO", aliases: ["MERO"], b: "Santos", t: "oil", dy: 2010, y: 2017,
      ops: [[2013, null, "Petrobras (38,6%), Shell (19,3%), TotalEnergies (19,3%), CNPC (9,65%), CNOOC (9,65%), PPSA", "partilha"]],
      note: "primeiro contrato de Partilha de Produção (bloco de Libra)" },
    { n: "Sapinhoá", campo: "SAPINHOÁ", aliases: ["SAPINHOÁ"], b: "Santos", t: "oil", dy: 2008, y: 2013,
      ops: [[2008, 2016, "Petrobras (45%), BG/Shell (30%), Repsol Sinopec (25%)", "conc"], [2016, null, "Petrobras (45%), Shell (30%), Repsol Sinopec (25%)", "abert"]],
      note: "ex-Guará (BM-S-9)" },
    { n: "Atapu", campo: "ATAPU", aliases: ["ATAPU", "ATAPU_ECO", "OESTE DE ATAPU"], b: "Santos", t: "oil", dy: 2013, y: 2020,
      ops: [[2010, 2021, "Petrobras (Cessão Onerosa)", "partilha"], [2021, null, "Petrobras (65,7%), Shell (16,7%), TotalEnergies (15%), Petrogal/Galp (1,7%), PPSA", "partilha"]],
      note: "Cessão Onerosa + 2ª Rodada de Excedentes" },
    { n: "Sépia", campo: "SÉPIA", aliases: ["SÉPIA", "SÉPIA LESTE", "SÉPIA_ECO"], b: "Santos", t: "oil", dy: 2012, y: 2021,
      ops: [[2010, 2021, "Petrobras (Cessão Onerosa)", "partilha"], [2021, null, "Petrobras (55,3%), TotalEnergies (16,9%), Petronas (12,7%), QatarEnergy (12,7%), Galp (2,4%)", "partilha"]],
      note: "Cessão Onerosa + 2ª Rodada de Excedentes" },
    { n: "Itapu", campo: "ITAPU", aliases: ["ITAPU", "ITAPU_ECO"], b: "Santos", t: "oil", dy: 2012, y: 2023,
      ops: [[2010, 2019, "Petrobras (Cessão Onerosa)", "partilha"], [2019, null, "Petrobras (100% na 1ª Rodada de Excedentes)", "partilha"]],
      note: "ex-Florim, Cessão Onerosa" },
    { n: "Berbigão / Sururu", campo: "BERBIGÃO", aliases: ["BERBIGÃO", "SUL DE BERBIGÃO"], b: "Santos", t: "oil", dy: 2008, y: 2018,
      ops: [[2008, 2016, "Petrobras (65%), BG/Shell (25%), Galp (10%)", "conc"], [2016, null, "Petrobras (65%), Shell (25%), Petrogal/Galp (10%)", "abert"]],
      note: "área de Iara (BM-S-11A)" },
    { n: "Bacalhau", campo: "BACALHAU", aliases: ["BACALHAU", "BACALHAU NORTE"], b: "Santos", t: "oil", dy: 2012, y: 2025, st: "dev",
      ops: [[2012, 2016, "Petrobras (66%), Petrogal/Galp (14%), Queiroz Galvão (10%), Barra (10%)", "conc"], [2016, null, "Equinor (40%, operadora), ExxonMobil (40%), Petrogal/Galp (20%)", "abert"]],
      note: "primeiro mega-projeto do Pré-Sal operado por estrangeira (ex-Carcará)" },
    { n: "Raia (BM-C-33)", campo: "RAIA", aliases: ["RAIA"], b: "Campos", t: "gas", dy: 2010, y: null, st: "dev", lam: 2800,
      ops: [[2010, 2016, "Repsol Sinopec (operadora), Statoil/Equinor, Petrobras", "conc"], [2016, null, "Equinor (35%, operadora), Repsol Sinopec (35%), Petrobras (30%)", "abert"]],
      note: "bloco BM-C-33 (Pão de Açúcar/Gávea/Seat); escoamento previsto de 16 Mm³/d de gás até Cabiúnas" },
    { n: "Mexilhão", campo: "MEXILHÃO", aliases: ["MEXILHÃO"], b: "Santos", t: "gas", dy: 2001, y: 2011,
      ops: [[2001, null, "Petrobras", "conc"]],
      note: "pioneiro do gás no pós-sal profundo de Santos (plataforma fixa PMXL-1)" },
    { n: "Merluza", campo: "MERLUZA", aliases: ["MERLUZA"], b: "Santos", t: "gas", dy: 1979, y: 1992,
      ops: [[1979, 1988, "Pecten/Shell (contrato de risco)", "risco"], [1988, 1997, "Petrobras", "mono"], [1997, null, "Petrobras", "conc"]],
      note: "único campo comercial originado de contrato de risco dos anos 1970–80" },
    { n: "Marlim", campo: "MARLIM", aliases: ["MARLIM"], b: "Campos", t: "oil", dy: 1985, y: 1991,
      ops: [[1985, 1997, "Petrobras", "mono"], [1997, null, "Petrobras (revitalização P-70/Anna Nery/Anita Garibaldi)", "conc"]],
      note: "marco das águas profundas na Bacia de Campos" },
    { n: "Marlim Sul", campo: "MARLIM SUL", aliases: ["MARLIM SUL"], b: "Campos", t: "oil", dy: 1987, y: 1994,
      ops: [[1987, 1997, "Petrobras", "mono"], [1997, null, "Petrobras", "conc"]],
      note: "estendeu a fronteira de Campos para lâminas acima de 1.400 m" },
    { n: "Marlim Leste", campo: "MARLIM LESTE", aliases: ["MARLIM LESTE"], b: "Campos", t: "oil", dy: 1987, y: 2000,
      ops: [[1987, 1997, "Petrobras", "mono"], [1997, null, "Petrobras", "conc"]],
      note: "inclui reservatórios pós-sal e pré-sal de Jabuti (P-53)" },
    { n: "Roncador", campo: "RONCADOR", aliases: ["RONCADOR"], b: "Campos", t: "oil", dy: 1996, y: 1999,
      ops: [[1996, 1997, "Petrobras", "mono"], [1997, 2017, "Petrobras", "conc"], [2017, null, "Petrobras (75%), Equinor (25%)", "abert"]],
      note: "supergigante em águas ultraprofundas de Campos" },
    { n: "Albacora", campo: "ALBACORA", aliases: ["ALBACORA"], b: "Campos", t: "oil", dy: 1984, y: 1987,
      ops: [[1984, 1997, "Petrobras", "mono"], [1997, null, "Petrobras", "conc"]],
      note: "primeiro gigante descoberto em águas profundas de Campos (1984)" },
    { n: "Albacora Leste", campo: "ALBACORA LESTE", aliases: ["ALBACORA LESTE"], b: "Campos", t: "oil", dy: 1986, y: 1998,
      ops: [[1986, 1997, "Petrobras", "mono"], [1997, 2023, "Petrobras (90%), Repsol Sinopec (10%)", "conc"], [2023, null, "PRIO (90%, operadora), Repsol Sinopec (10%)", "abert"]],
      note: "vendido pela Petrobras à PRIO no ciclo de desinvestimentos" },
    { n: "Barracuda / Caratinga", campo: "BARRACUDA", aliases: ["BARRACUDA", "CARATINGA"], b: "Campos", t: "oil", dy: 1990, y: 1997,
      ops: [[1990, 1997, "Petrobras", "mono"], [1997, null, "Petrobras", "conc"]],
      note: "complexo em águas profundas (FPSOs P-43 e P-48)" },
    { n: "Jubarte (Parque das Baleias)", campo: "JUBARTE", aliases: ["JUBARTE"], b: "Campos", t: "oil", dy: 2001, y: 2002,
      ops: [[2001, null, "Petrobras", "conc"]],
      note: "polo norte de Campos (ES); primeiro óleo do pré-sal brasileiro em teste (2008)" },
    { n: "Garoupa", campo: "GAROUPA", aliases: ["GAROUPA"], b: "Campos", t: "oil", dy: 1974, y: 1979,
      ops: [[1974, 1997, "Petrobras", "mono"], [1997, null, "Petrobras (em descomissionamento)", "conc"]],
      note: "descoberta pioneira da Bacia de Campos (1974)" },
    { n: "Enchova", campo: "ENCHOVA", aliases: ["ENCHOVA", "ENCHOVA OESTE"], b: "Campos", t: "oil", dy: 1976, y: 1977,
      ops: [[1976, 1997, "Petrobras", "mono"], [1997, 2020, "Petrobras", "conc"], [2020, null, "Trident Energy (Polo Pampo/Enchova)", "abert"]],
      note: "primeiro campo de Campos a produzir óleo em escala comercial (1977)" },
    { n: "Namorado", campo: "NAMORADO", aliases: ["NAMORADO"], b: "Campos", t: "oil", dy: 1975, y: 1979,
      ops: [[1975, 1997, "Petrobras", "mono"], [1997, null, "Petrobras", "conc"]],
      note: "campo clássico da fase inicial da Bacia de Campos" },
    { n: "Peregrino", campo: "PEREGRINO", aliases: ["PEREGRINO"], b: "Campos", t: "oil", dy: 2004, y: 2011,
      ops: [[2004, 2008, "Anadarko / Norsk Hydro", "conc"], [2008, 2024, "Equinor (60%, operadora), Sinochem (40%)", "conc"], [2024, null, "PRIO (operadora após aquisição)", "abert"]],
      note: "maior campo operado por privada na pós-sal de Campos" },
    { n: "Frade", campo: "FRADE", aliases: ["FRADE"], b: "Campos", t: "oil", dy: 1986, y: 2009,
      ops: [[1986, 1997, "Petrobras", "mono"], [1997, 2019, "Chevron (operadora), Petrobras, Frade Japão", "conc"], [2019, null, "PRIO (100%)", "abert"]],
      note: "revitalizado pela PRIO após aquisição da Chevron e Petrobras" },
    { n: "Polvo / Tubarão Martelo", campo: "POLVO", aliases: ["POLVO", "TUBARÃO MARTELO"], b: "Campos", t: "oil", dy: 2004, y: 2007,
      ops: [[2004, 2013, "Devon / BP", "conc"], [2013, null, "PRIO (cluster Polvo + Tubarão Martelo via tieback)", "abert"]],
      note: "primeiro cluster privado conectado em Campos (PRIO)" },
    { n: "Papa-Terra", campo: "PAPA-TERRA", aliases: ["PAPA-TERRA"], b: "Campos", t: "oil", dy: 2003, y: 2013,
      ops: [[2003, 2022, "Petrobras (62,5%), Chevron (37,5%)", "conc"], [2022, null, "Brava Energia (3R Petroleum) / Nova Técnica", "abert"]],
      note: "óleo pesado no sul de Campos (TLP P-61 + FPSO P-63)" },
    { n: "Golfinho", campo: "GOLFINHO", aliases: ["GOLFINHO"], b: "Espírito Santo", t: "oil", dy: 2003, y: 2006,
      ops: [[2003, 2023, "Petrobras", "conc"], [2023, null, "BW Energy", "abert"]],
      note: "óleo leve em águas profundas do Espírito Santo" },
    { n: "Peroá / Cangoá", campo: "PEROÁ", aliases: ["PEROÁ", "CANGOÁ"], b: "Espírito Santo", t: "gas", dy: 1988, y: 2006,
      ops: [[1988, 1997, "Petrobras", "mono"], [1997, 2022, "Petrobras", "conc"], [2022, null, "Brava Energia (3R Petroleum)", "abert"]],
      note: "gás não associado do Espírito Santo (ligado a Cacimbas)" },
    { n: "Guaricema", campo: "GUARICEMA", aliases: ["GUARICEMA"], b: "Sergipe-Alagoas", t: "oil", dy: 1968, y: 1968,
      ops: [[1968, 1997, "Petrobras", "mono"], [1997, null, "Petrobras (em descomissionamento)", "conc"]],
      note: "primeira descoberta offshore do Brasil (1968)" },
    { n: "Carmópolis", c: [-36.98, -10.65], b: "Sergipe-Alagoas", t: "oil", dy: 1963, y: 1965, lam: 0,
      ops: [[1963, 1997, "Petrobras", "mono"], [1997, 2022, "Petrobras", "conc"], [2022, null, "Carmo Energy (Grupo Cobra)", "abert"]],
      note: "maior campo terrestre do Brasil em volume original de óleo" },
    { n: "Sergipe Águas Profundas (SEAP)", c: [-36.35, -11.35], b: "Sergipe-Alagoas", t: "oil", dy: 2012, y: null, st: "dev", lam: 2600,
      ops: [[2012, null, "Petrobras (SEAP I e II, blocos BM-SEAL-4/10/11)", "conc"]],
      note: "nova fronteira em águas ultraprofundas no Nordeste (óleo leve e gás)" },
    { n: "Lobato", c: [-38.49, -12.92], b: "Recôncavo", t: "oil", dy: 1939, y: 1939, lam: 0,
      ops: [[1939, 1953, "Conselho Nacional do Petróleo (CNP)", "cnp"], [1953, 1979, "Petrobras", "mono"]],
      note: "primeiro petróleo jorrado no Brasil (poço DNPM-163, 1939, subcomercial)" },
    { n: "Candeias", c: [-38.55, -12.67], b: "Recôncavo", t: "oil", dy: 1941, y: 1941, lam: 0,
      ops: [[1941, 1953, "Conselho Nacional do Petróleo (CNP)", "cnp"], [1953, 1997, "Petrobras", "mono"], [1997, 2020, "Petrobras", "conc"], [2020, null, "PetroRecôncavo / Brava Energia", "abert"]],
      note: "primeiro campo comercial do Brasil (1941)" },
    { n: "Dom João", c: [-38.68, -12.63], b: "Recôncavo", t: "oil", dy: 1947, y: 1947, lam: 0,
      ops: [[1947, 1953, "Conselho Nacional do Petróleo (CNP)", "cnp"], [1953, 1997, "Petrobras", "mono"], [1997, 2021, "Petrobras", "conc"], [2021, null, "PetroRecôncavo / Brava Energia", "abert"]],
      note: "estendeu-se para a lâmina rasa da Baía de Todos os Santos" },
    { n: "Água Grande", c: [-38.33, -12.27], b: "Recôncavo", t: "oil", dy: 1951, y: 1954, lam: 0,
      ops: [[1951, 1953, "Conselho Nacional do Petróleo (CNP)", "cnp"], [1953, 1997, "Petrobras", "mono"], [1997, 2021, "Petrobras", "conc"], [2021, null, "PetroRecôncavo / Brava Energia", "abert"]],
      note: "principal campo terrestre do Recôncavo nos anos 1950–60" },
    { n: "Manati", campo: "MANATI", aliases: ["MANATI"], b: "Camamu-Almada", t: "gas", dy: 2000, y: 2007,
      ops: [[2000, null, "Petrobras (35%, operadora), Enauta/Brava (45%), Geopark/PetroRio (20%)", "conc"]],
      note: "principal supridor de gás da Bahia na década de 2010" },
    { n: "Canto do Amaro", c: [-37.24, -5.23], b: "Potiguar", t: "oil", dy: 1985, y: 1986, lam: 0,
      ops: [[1985, 1997, "Petrobras", "mono"], [1997, 2023, "Petrobras", "conc"], [2023, null, "Brava Energia (3R Petroleum Potiguar)", "abert"]],
      note: "maior produtor terrestre do Rio Grande do Norte" },
    { n: "Fazenda Belém", c: [-37.65, -4.67], b: "Potiguar", t: "oil", dy: 1980, y: 1981, lam: 0,
      ops: [[1980, 1997, "Petrobras", "mono"], [1997, 2022, "Petrobras", "conc"], [2022, null, "Brava Energia (3R Petroleum)", "abert"]],
      note: "polo terrestre cearense da Bacia Potiguar (Aracati/Icapuí)" },
    { n: "Pescada / Arabaiana", campo: "PESCADA", aliases: ["PESCADA", "ARABAIANA"], b: "Potiguar", t: "gas", dy: 1980, y: 1999,
      ops: [[1980, 1997, "Petrobras", "mono"], [1997, 2023, "Petrobras", "conc"], [2023, null, "Brava Energia (3R Petroleum Potiguar)", "abert"]],
      note: "campos marítimos rasos de gás e óleo no RN (ligados a Guamaré)" },
    { n: "Pitu", c: [-36.32, -4.60], b: "Potiguar", t: "oil", dy: 2013, y: null, st: "und", lam: 1731,
      ops: [[2013, null, "Petrobras (Bloco BM-POT-17, águas profundas)", "conc"]],
      note: "primeira descoberta em águas profundas da Bacia Potiguar (Margem Equatorial leste)" },
    { n: "Urucu (Rio Urucu / Leste)", c: [-65.2965, -4.8659], b: "Solimões", t: "gas", dy: 1986, y: 1988, lam: 0,
      ops: [[1986, 1997, "Petrobras", "mono"], [1997, null, "Petrobras (Polo Urucu)", "conc"]],
      note: "maior província terrestre de gás e óleo leve da Amazônia (Coari/AM)" },
    { n: "Azulão", c: [-58.38, -2.85], b: "Solimões", t: "gas", dy: 1999, y: 2021, lam: 0,
      ops: [[1999, 2017, "Petrobras", "conc"], [2017, null, "Eneva (modelo reservoir-to-wire para Boa Vista)", "abert"]],
      note: "gás liquefeito em Silves (AM) e transportado por carretas criogênicas até Boa Vista" },
    { n: "Parque dos Gaviões (Gavião Real)", c: [-44.38, -4.72], b: "Parnaíba", t: "gas", dy: 2010, y: 2013, lam: 0,
      ops: [[2010, 2016, "OGX / Parnaíba Gás Natural", "conc"], [2016, null, "Eneva (Complexo Parnaíba)", "abert"]],
      note: "gás onshore do Maranhão integrado a térmicas (modelo reservoir-to-wire)" },
    { n: "Poço Morpho (Foz do Amazonas)", c: [-48.62, 2.28], b: "Margem Equatorial", t: "oil", dy: 2025, y: null, st: "und", lam: 2880,
      ops: [[2013, null, "Petrobras (Bloco FZA-M-59)", "conc"]],
      note: "poço exploratório na fronteira da Foz do Amazonas (Amapá offshore, bloco FZA-M-59)" }
  ];

  const DISC = {};
  const fields = defs.map(def => {
    let c = def.c;
    let dy = def.dy;
    let y = def.y;
    let lam = def.lam;
    let platStr = "";

    if (def.campo) {
      const feat = findCampo(def.campo);
      assert(feat, `Campo not found in campos.json: ${def.campo}`);
      c = polyCentroid(feat.geometry);
      const p = feat.properties;
      const dDisc = parseYear(p.DAT_DESCOB);
      const dIni = parseYear(p.DAT_INICIO);
      if (dDisc && !def.dy) dy = dDisc;
      else if (dDisc) dy = dDisc;
      if (dIni && def.y === undefined) y = dIni;
      if (p.MED_LAMINA && p.MED_LAMINA > 0) lam = Math.round(p.MED_LAMINA);

      const plats = getPlatformsFor(def.aliases || [def.campo]);
      if ((!lam || lam === 0) && plats.length) {
        const lams = plats.map(pl => pl.lamina_agua_m).filter(v => v > 0);
        if (lams.length) lam = Math.round(lams.reduce((a, b) => a + b, 0) / lams.length);
      }
      if (plats.length) {
        const topPlats = plats
          .slice()
          .sort((a, b) => (a.ano_inicio_operacao || 9999) - (b.ano_inicio_operacao || 9999))
          .slice(0, 4)
          .map(pl => pl.sigla);
        platStr = ` · plataformas: ${topPlats.join(", ")}${plats.length > 4 ? ` (+${plats.length - 4})` : ""}`;
      }
    }

    const lamStr = lam && lam > 0 ? `lâmina d'água ~${lam.toLocaleString("pt-BR")} m` : "campo terrestre";
    const d = `${def.note} · ${lamStr}${platStr}`;
    DISC[def.n] = dy;

    const out = {
      n: def.n,
      t: def.t,
      b: def.b,
      c,
      y,
      dy,
      lam: lam ?? 0,
      d,
      ops: def.ops
    };
    if (def.st) out.st = def.st;
    return out;
  });

  return { fields, DISC };
}

// ---------- 4. PIPES (all 21 canonical pipelines) ----------
function buildPipes() {
  const { toGeo } = decodeTopo(dutosTopo, 4);
  const geoms = dutosTopo.objects.dutos.geometries;

  const extractLines = pred => {
    const out = [];
    for (const g of geoms) {
      if (!pred(g)) continue;
      const geo = toGeo(g);
      if (!geo) continue;
      if (geo.type === "LineString") out.push(geo.coordinates);
      else if (geo.type === "MultiLineString") out.push(...geo.coordinates);
    }
    return out;
  };

  // GASBOL: Bolivian Río Grande/Santa Cruz -> Corumbá + ANP trunk (anp-gas-57..106), plus Guararema spur (anp-gas-95)
  const gasbolBolivia = [
    [-63.18, -17.78], [-62.90, -18.19], [-61.50, -18.45], [-59.52, -18.64], [-57.8182, -19.1105]
  ];
  const gasbolTrunkIds = new Set(["anp-gas-57", "anp-gas-58", "anp-gas-52", "anp-gas-61", "anp-gas-59", "anp-gas-60", "anp-gas-90", "anp-gas-106"]);
  const gasbolTrunkLines = [gasbolBolivia, ...extractLines(g => gasbolTrunkIds.has(g.properties.id))];
  const gasbolGuararemaLines = extractLines(g => g.properties.id === "anp-gas-95");

  const pipeSpecs = [
    {
      n: "GASBOL (Bolívia–Brasil)", t: "gas", y: 1999,
      ops: [[1999, null, "TBG (lado brasileiro) / GTB (lado boliviano)"]],
      desc: "Com 3.150 km de Santa Cruz de la Sierra (Bolívia) a Canoas (RS), integrou o gás boliviano ao mercado industrial do Sul e Sudeste.",
      customBranches: [gasbolTrunkLines, gasbolGuararemaLines], tol: 0.05
    },
    {
      n: "Lateral Cuiabá", t: "gas", y: 2002,
      ops: [[2002, null, "GasOcidente do Mato Grosso (GOM)"]],
      desc: "Ramal de 645 km de San Matías (Bolívia) à UTE Mário Covas em Cuiabá (MT).",
      raw: extractLines(g => /Lateral Cuiab/i.test(g.properties.duto || "")), tol: 0.03
    },
    {
      n: "GASENE (Cacimbas–Catu)", t: "gas", y: 2010,
      ops: [[2010, 2019, "Petrobras / TAG"], [2019, null, "TAG (Engie / CDPQ)"]],
      desc: "Eixo de ~1.387 km entre Espírito Santo e Bahia que interligou as malhas Sudeste e Nordeste.",
      raw: extractLines(g => g.properties.id?.startsWith("anp-gas-") && /GASCAC|Cacimbas - Vit/i.test(g.properties.duto || "")), tol: 0.035
    },
    {
      n: "Nordestão (Guamaré–Cabo)", t: "gas", y: 1986,
      ops: [[1986, 2019, "Petrobras / Transpetro"], [2019, null, "TAG"]],
      desc: "Gasoduto tronco do Nordeste (Guamaré/RN ao Cabo de Santo Agostinho/PE, ~424 km).",
      raw: extractLines(g => ["anp-gas-42", "anp-gas-43"].includes(g.properties.id)), tol: 0.025
    },
    {
      n: "GASFOR (Guamaré–Pecém)", t: "gas", y: 1999,
      ops: [[1999, 2019, "Petrobras / Transpetro"], [2019, null, "TAG"]],
      desc: "Liga o polo de Guamaré (RN) à Região Metropolitana de Fortaleza e ao Pecém (CE).",
      raw: extractLines(g => g.properties.id === "anp-gas-64"), tol: 0.025
    },
    {
      n: "GASEB / GASALP (Sergipe–PE)", t: "gas", y: 1988,
      ops: [[1988, 2019, "Petrobras / Transpetro"], [2019, null, "TAG"]],
      desc: "Corredor costeiro de gás natural entre Catu (BA), Carmópolis (SE), Pilar (AL) e Cabo (PE).",
      raw: extractLines(g => ["anp-gas-68", "anp-gas-83", "anp-gas-45"].includes(g.properties.id)), tol: 0.025, snapTol: 0.45
    },
    {
      n: "Urucu–Coari–Manaus", t: "gas", y: 2009,
      ops: [[2009, 2019, "Petrobras"], [2019, null, "TAG"]],
      desc: "Com ~663 km na Amazônia, leva o gás de Urucu até Coari e às térmicas de Manaus.",
      raw: extractLines(g => g.properties.id?.startsWith("anp-gas-") && /GARSOL|GASCOM/i.test(g.properties.duto || "")), tol: 0.03
    },
    {
      n: "GASCAR (Campinas–Rio)", t: "gas", y: 2007,
      ops: [[2007, 2017, "Petrobras / Transpetro"], [2017, null, "NTS (Nova Transportadora do Sudeste)"]],
      desc: "Gasoduto de 453 km entre Paulínia (REPLAN) e Japeri/REDUC pelo Vale do Paraíba.",
      raw: extractLines(g => g.properties.id?.startsWith("anp-gas-") && /GASCAR/i.test(g.properties.duto || "")), tol: 0.025
    },
    {
      n: "GASBEL (Rio–Belo Horizonte)", t: "gas", y: 1996,
      ops: [[1996, 2017, "Petrobras / Transpetro"], [2017, null, "NTS"]],
      desc: "Leva gás da Bacia de Campos e do Rio (REDUC) à Região Metropolitana de Belo Horizonte (REGAP).",
      raw: extractLines(g => g.properties.id?.startsWith("anp-gas-") && /GASBEL \(/i.test(g.properties.duto || "")), tol: 0.025
    },
    {
      n: "GASPAL (Volta Redonda–SP)", t: "gas", y: 1988,
      ops: [[1988, 2017, "Petrobras / Transpetro"], [2017, null, "NTS"]],
      desc: "Eixo pioneiro que levou o gás de Campos (via REDUC/Volta Redonda) ao mercado paulista.",
      raw: extractLines(g => g.properties.id?.startsWith("anp-gas-") && /^(GASPAL \(|GASVOL|GASPAL II)/i.test(g.properties.duto || "")), tol: 0.025
    },
    {
      n: "GASCAV (Cabiúnas–Vitória)", t: "gas", y: 2003,
      ops: [[2003, 2019, "Petrobras / Transpetro"], [2019, null, "TAG"]],
      desc: "Liga o Terminal de Cabiúnas (Macaé/RJ) a Vitória (ES), conectando Campos ao GASENE.",
      raw: extractLines(g => g.properties.id?.startsWith("anp-gas-") && /GASCAV/i.test(g.properties.duto || "")), tol: 0.025
    },
    {
      n: "Rota 1 (Pré-Sal–Caraguatatuba)", t: "gas", y: 2011,
      ops: [[2011, null, "Petrobras (com sócios do BM-S-11)"]],
      desc: "Primeiro gasoduto de escoamento do Pré-Sal de Santos (Tupi–Mexilhão–UTGCA Caraguatatuba–Taubaté).",
      raw: [
        ...extractLines(g => /Gasoduto Rota 1|GASTAU|PMXL-1 P\/ UTGCA/i.test(g.properties.nome || "")),
        [[-45.2202, -23.6973], [-45.5042, -23.6549]]
      ], tol: 0.025, snapTol: 0.08
    },
    {
      n: "Rota 2 (Pré-Sal–Cabiúnas)", t: "gas", y: 2016,
      ops: [[2016, null, "Petrobras e sócios do Pré-Sal"]],
      desc: "Maior gasoduto submarino do Brasil (~400 km), ligando o Pré-Sal de Santos ao Terminal de Cabiúnas.",
      raw: extractLines(g => /Gasoduto Rota 2|Interligação Rota 3 - Cabiúnas/i.test(g.properties.nome || "")), tol: 0.025, snapTol: 0.08
    },
    {
      n: "Rota 3 (Pré-Sal–Itaboraí)", t: "gas", y: 2024,
      ops: [[2024, null, "Petrobras e sócios do Pré-Sal"]],
      desc: "Terceira rota de escoamento do Pré-Sal (~355 km até Maricá e o Complexo Boaventura em Itaboraí).",
      raw: [
        ...extractLines(g => /Gasoduto Rota 3/i.test(g.properties.nome || "")),
        [[-42.6637, -22.9497], [-42.75, -22.81], [-42.868, -22.678]]
      ], tol: 0.025, snapTol: 0.08
    },
    {
      n: "Gasoduto Mexilhão", t: "gas", y: 2011,
      ops: [[2011, null, "Petrobras"]],
      desc: "Duto submarino de 34 polegadas (~146 km) ligando a plataforma PMXL-1 à UTGCA em Caraguatatuba.",
      raw: extractLines(g => /PMXL-1 P\/ UTGCA/i.test(g.properties.nome || "")), tol: 0.02
    },
    {
      n: "Raia (BM-C-33–Cabiúnas)", t: "gas", y: 2028, st: "plan",
      ops: [[2028, null, "Equinor (35%), Repsol Sinopec (35%), Petrobras (30%)"]],
      desc: "Gasoduto offshore em construção (~200 km) para escoar até 16 Mm³/d do campo de Raia (BM-C-33) a Cabiúnas.",
      manual: [[[-40.13, -23.359], [-40.48, -23.08], [-40.88, -22.78], [-41.32, -22.52], [-41.724, -22.283]]]
    },
    {
      n: "OSBRA (Paulínia–Brasília)", t: "ref", y: 1996,
      ops: [[1996, 1998, "Petrobras"], [1998, null, "Transpetro"]],
      desc: "Poliduto de ~964 km que abastece o Centro-Oeste (Ribeirão Preto, Uberaba, Uberlândia, Goiânia e Brasília) a partir da REPLAN.",
      raw: [
        ...extractLines(g => /OSBRA/i.test(g.properties.nome || "")),
        [[-48.3874, -15.9984], [-47.94, -15.82]]
      ], tol: 0.035
    },
    {
      n: "ORBEL (Rio–Belo Horizonte)", t: "oil", y: 1968,
      ops: [[1968, 1998, "Petrobras"], [1998, null, "Transpetro"]],
      desc: "Oleoduto de ~357 km que abastece a refinaria REGAP (Betim/MG) a partir da REDUC (RJ).",
      raw: extractLines(g => /^ORBEL \(/i.test(g.properties.nome || "")), tol: 0.025
    },
    {
      n: "OSBAT / OSPLAN (São Sebastião–SP)", t: "oil", y: 1969,
      ops: [[1969, 1998, "Petrobras"], [1998, null, "Transpetro"]],
      desc: "Sistema de oleodutos ligando o terminal marítimo TEBAR (São Sebastião) às refinarias RPBC (Cubatão), REVAP e REPLAN (Paulínia).",
      raw: extractLines(g => /São Sebastião-Cubatão|OSPLAN II|OSVAT 38/i.test(g.properties.nome || "")), tol: 0.025
    },
    {
      n: "ORBIG (Angra–REDUC)", t: "oil", y: 1977,
      ops: [[1977, 1998, "Petrobras"], [1998, null, "Transpetro"]],
      desc: "Oleoduto de grande diâmetro ligando o terminal marítimo TEBIG (Angra dos Reis) à refinaria REDUC (Duque de Caxias).",
      raw: [
        ...extractLines(g => /^ORBIG$/i.test(g.properties.nome || "")),
        [[-43.6343, -22.7833], [-43.4210, -22.6863]]
      ], tol: 0.015, snapTol: 0.05
    },
    {
      n: "ORSUB (Madre de Deus–BA)", t: "ref", y: 1998,
      ops: [[1998, null, "Transpetro"]],
      desc: "Poliduto do Recôncavo ao sul da Bahia ligando TEMADRE/RLAM (Madre de Deus) a Jequié, Ipiaú e Itabuna.",
      raw: extractLines(g => /^ORSUB/i.test(g.properties.nome || "")), tol: 0.02
    }
  ];

  return pipeSpecs.map(spec => {
    let L;
    if (spec.manual) L = spec.manual;
    else if (spec.customBranches) L = spec.customBranches.flatMap(b => simplifyPipeLines(b, spec.tol || 0.03, 0.04, 0.08));
    else L = simplifyPipeLines(spec.raw, spec.tol || 0.025, 0.04, spec.snapTol || 0.05);
    assert(L.length > 0, `Empty geometry for pipe ${spec.n}`);
    const out = {
      n: spec.n,
      t: spec.t,
      y: spec.y,
      ops: spec.ops,
      desc: spec.desc,
      L
    };
    if (spec.st) out.st = spec.st;
    return out;
  });
}

// ---------- 5. HUBS (16 canonical refineries and terminals) ----------
function buildHubs() {
  return [
    { n: "REPLAN (Paulínia, SP)", c: [-47.133, -22.720], t: "both", k: "Refinaria", y: 1972,
      p: ["GASBOL (Bolívia–Brasil)", "GASCAR (Campinas–Rio)", "OSBRA (Paulínia–Brasília)", "OSBAT / OSPLAN (São Sebastião–SP)"],
      d: "Maior refinaria do Brasil em capacidade (~434 kbpd), principal nó de combustíveis de São Paulo e do Centro-Oeste." },
    { n: "REDUC (Duque de Caxias, RJ)", c: [-43.263, -22.715], t: "both", k: "Refinaria", y: 1961,
      p: ["GASBEL (Rio–Belo Horizonte)", "GASPAL (Volta Redonda–SP)", "ORBEL (Rio–Belo Horizonte)", "ORBIG (Angra–REDUC)", "Rota 2 (Pré-Sal–Cabiúnas)"],
      d: "Maior complexo de refino, lubrificantes e gás do Rio de Janeiro, recebendo óleo de Campos/Pré-Sal e TEBIG." },
    { n: "RLAM / Mataripe (BA)", c: [-38.573, -12.711], t: "oil", k: "Refinaria", y: 1950,
      p: ["ORSUB (Madre de Deus–BA)"],
      d: "Primeira refinaria moderna da Petrobras (inaugurada pelo CNP em 1950 como Landulpho Alves); privatizada em 2021 para a Acelen (Mubadala)." },
    { n: "REVAP (São José dos Campos, SP)", c: [-45.822, -23.188], t: "both", k: "Refinaria", y: 1980,
      p: ["GASCAR (Campinas–Rio)", "GASPAL (Volta Redonda–SP)", "OSBAT / OSPLAN (São Sebastião–SP)"],
      d: "Refinaria Henrique Lage no Vale do Paraíba, suprida pelo TEBAR e pelo eixo GASCAR/GASPAL." },
    { n: "RPBC (Cubatão, SP)", c: [-46.425, -23.869], t: "oil", k: "Refinaria", y: 1955,
      p: ["OSBAT / OSPLAN (São Sebastião–SP)"],
      d: "Refinaria Presidente Bernardes (1955), marco da industrialização da Petrobras na Baixada Santista." },
    { n: "REPAR (Araucária, PR)", c: [-49.373, -25.577], t: "both", k: "Refinaria", y: 1977,
      p: ["GASBOL (Bolívia–Brasil)"],
      d: "Refinaria Presidente Getúlio Vargas na Grande Curitiba, conectada ao terminal marítimo de Paranaguá e ao GASBOL." },
    { n: "REFAP (Canoas, RS)", c: [-51.148, -29.874], t: "both", k: "Refinaria", y: 1968,
      p: ["GASBOL (Bolívia–Brasil)"],
      d: "Refinaria Alberto Pasqualini no Rio Grande do Sul, ponto terminal sul do GASBOL." },
    { n: "REGAP (Betim, MG)", c: [-44.104, -19.981], t: "both", k: "Refinaria", y: 1968,
      p: ["GASBEL (Rio–Belo Horizonte)", "ORBEL (Rio–Belo Horizonte)"],
      d: "Refinaria Gabriel Passos em Minas Gerais, abastecida a partir do Rio de Janeiro pelos dutos ORBEL e GASBEL." },
    { n: "RNEST (Ipojuca/Suape, PE)", c: [-35.030, -8.385], t: "both", k: "Refinaria", y: 2014,
      p: ["Nordestão (Guamaré–Cabo)", "GASEB / GASALP (Sergipe–PE)"],
      d: "Refinaria Abreu e Lima em Suape (PE), projetada para óleo pesado e diesel S-10 no Nordeste." },
    { n: "REMAN (Manaus, AM)", c: [-59.952, -3.138], t: "both", k: "Refinaria", y: 1956,
      p: ["Urucu–Coari–Manaus"],
      d: "Refinaria da Amazônia (ex-Isaac Sabbá), hoje operada pela Atem; recebe óleo de Urucu por balsa e gás pelo gasoduto Urucu–Manaus." },
    { n: "TEBAR (São Sebastião, SP)", c: [-45.410, -23.803], t: "oil", k: "Terminal marítimo", y: 1969,
      p: ["OSBAT / OSPLAN (São Sebastião–SP)"],
      d: "Principal terminal marítimo de petróleo bruto do estado de São Paulo, interligado a RPBC, REVAP e REPLAN." },
    { n: "TEBIG (Angra dos Reis, RJ)", c: [-44.236, -23.058], t: "oil", k: "Terminal marítimo", y: 1977,
      p: ["ORBIG (Angra–REDUC)"],
      d: "Terminal da Baía da Ilha Grande, histórico porto de importação e hoje polo de exportação e transbordo do Pré-Sal." },
    { n: "Porto do Açu (T-OIL, RJ)", c: [-41.005, -21.825], t: "oil", k: "Terminal marítimo", y: 2016,
      p: [],
      d: "Terminal privado em São João da Barra (Vast Infraestrutura), principal ponto de transbordo ship-to-ship das exportações do Pré-Sal." },
    { n: "Terminal de Cabiúnas (Macaé, RJ)", c: [-41.724, -22.283], t: "both", k: "Terminal e UTG", y: 1982,
      p: ["GASCAV (Cabiúnas–Vitória)", "Rota 2 (Pré-Sal–Cabiúnas)", "Raia (BM-C-33–Cabiúnas)"],
      d: "Principal centro de recebimento, tratamento e compressão de óleo e gás da Bacia de Campos e do Pré-Sal (Rota 2)." },
    { n: "Complexo Boaventura / Itaboraí (RJ)", c: [-42.868, -22.678], t: "gas", k: "Complexo de gás", y: 2024,
      p: ["Rota 3 (Pré-Sal–Itaboraí)"],
      d: "Antigo Comperj, reconvertido em Unidade de Processamento de Gás Natural (UPGN) ligada ao gasoduto Rota 3 (21 Mm³/d)." },
    { n: "TEMADRE (Madre de Deus, BA)", c: [-38.622, -12.746], t: "oil", k: "Terminal marítimo", y: 1958,
      p: ["ORSUB (Madre de Deus–BA)"],
      d: "Terminal aquaviário histórico da Baía de Todos os Santos, integrado à refinaria de Mataripe e ao Recôncavo." }
  ];
}

// ---------- 6. LNG (all 8 canonical regasification terminals) ----------
function buildLng() {
  return [
    { n: "GNL Baía de Guanabara (RJ)", c: [-43.153, -22.805], y: 2009, cap: "20 Mm³/d", k: "Importação",
      op: [[2009, 2024, "Petrobras (FSRU)"], [2024, null, "Excelerate Energy (arrendamento Petrobras)"]],
      d: "Terminal pioneiro de regaseificação no Sudeste (Ilha Redonda), chave para o despacho térmico nos picos de demanda." },
    { n: "GNL Pecém (CE)", c: [-38.804, -3.532], y: 2009, cap: "7 Mm³/d", k: "Importação",
      op: [[2009, null, "Petrobras (FSRU)"]],
      d: "Primeiro terminal de GNL a entrar em operação no Brasil (2009), atendendo térmicas e a malha do Ceará." },
    { n: "GNL Baía de Todos os Santos (BA)", c: [-38.645, -12.785], y: 2014, cap: "20 Mm³/d", k: "Importação",
      op: [[2014, 2021, "Petrobras (TRBA)"], [2021, null, "Excelerate Energy"]],
      d: "Terminal flutuante (FSRU) em Salvador/Madre de Deus, arrendado à Excelerate após o programa de desinvestimentos." },
    { n: "GNL Porto de Sergipe (SE)", c: [-36.932, -10.896], y: 2020, cap: "21 Mm³/d", k: "Importação",
      op: [[2020, 2022, "CELSE (New Fortress Energy / Ebrasil)"], [2022, null, "Eneva (HUB Sergipe)"]],
      d: "Terminal privado integrado à megatérmica Porto de Sergipe I (1,5 GW) e conectado à malha da TAG." },
    { n: "GNL Porto do Açu (RJ)", c: [-40.998, -21.842], y: 2021, cap: "21 Mm³/d", k: "Importação",
      op: [[2021, null, "GNA — Gás Natural Açu (Prumo, BP, Siemens, SPIC)"]],
      d: "Terminal integrado ao maior parque termelétrico a gás da América Latina (GNA I e II, ~3 GW)." },
    { n: "GNL Barcarena (PA)", c: [-48.745, -1.528], y: 2024, cap: "15 Mm³/d", k: "Importação",
      op: [[2024, null, "New Fortress Energy (NFE)"]],
      d: "Primeiro terminal de GNL da Região Norte, suprindo a indústria de alumínio e térmicas no Pará." },
    { n: "GNL Suape (PE)", c: [-34.960, -8.395], y: 2024, cap: "14 Mm³/d", k: "Importação",
      op: [[2024, null, "Oncorp / Ebrasil (Terminal Suape)"]],
      d: "Terminal no Porto de Suape voltado à distribuição em pequena escala (GNL rodoviário) e térmicas no Nordeste." },
    { n: "TRSP (Santos, SP)", c: [-46.342, -23.952], y: 2024, cap: "14 Mm³/d", k: "Importação",
      op: [[2024, null, "Compass Gás e Energia (Cosan)"]],
      d: "Terminal de Regaseificação de São Paulo, primeiro projeto privado de GNL conectado diretamente à rede da Comgás." }
  ];
}

// ---------- 7. SEA (6-7 ocean routes verified land-free) ----------
function buildSea() {
  return [
    {
      n: "Pré-Sal (Açu/Angra) → China (petróleo)", t: "oil", y: 2010,
      d: "Principal rota de exportação do petróleo brasileiro (mais de 40% dos embarques), contornando o Cabo da Boa Esperança e cruzando o Estreito de Malaca rumo às refinarias chinesas.",
      L: [
        [-40.7, -21.9], [-30.0, -25.0], [-10.0, -31.0], [10.0, -35.5], [18.5, -35.8],
        [28.0, -35.5], [48.0, -30.0], [72.0, -18.0], [92.0, -3.0], [94.5, 6.5],
        [97.5, 5.8], [99.8, 3.6], [101.0, 2.45], [102.3, 2.0], [103.3, 1.35],
        [103.85, 1.22], [104.5, 1.35], [106.5, 2.5], [114.0, 12.0], [120.5, 20.5],
        [123.5, 25.0], [123.0, 32.0], [121.0, 35.8]
      ]
    },
    {
      n: "Pré-Sal → Estados Unidos (petróleo)", t: "oil", y: 2010,
      d: "Embarques do Pré-Sal para refinarias da Costa do Golfo e Costa Leste dos EUA (óleo de médio-baixo enxofre, substituto de crus venezuelanos e mexicanos).",
      L: [
        [-40.7, -21.9], [-36.5, -16.0], [-33.8, -6.0], [-37.0, 3.0], [-52.0, 11.0],
        [-60.5, 14.2], [-66.0, 15.5], [-77.0, 16.5], [-82.5, 18.0], [-85.4, 21.8],
        [-89.0, 26.5], [-94.5, 29.0]
      ]
    },
    {
      n: "Pré-Sal → Europa (Roterdã / Espanha / Portugal)", t: "oil", y: 2010,
      d: "Fluxo de petróleo do Pré-Sal para Portugal (Sines), Espanha e o polo de refino de Roterdã, ampliado após o embargo europeu à Rússia em 2022.",
      L: [
        [-40.7, -21.9], [-36.5, -16.0], [-33.8, -6.0], [-28.0, 8.0], [-20.0, 24.0],
        [-12.0, 36.5], [-10.2, 39.0], [-10.0, 44.0], [-5.2, 49.0], [-1.5, 50.0],
        [1.4, 50.9], [2.6, 51.5], [3.8, 52.0]
      ]
    },
    {
      n: "Oriente Médio (Golfo Pérsico) → Brasil (petróleo)", t: "oil", y: 1960, yEnd: 2006,
      d: "Rota histórica de dependência externa (1960–2005): petróleo saudita, iraquiano e iraniano contornando a África pelo Cabo até os terminais de São Sebastião (TEBAR) e Angra (TEBIG).",
      L: [
        [50.8, 26.5], [53.0, 26.0], [56.5, 26.55], [57.0, 25.4], [59.8, 24.0],
        [62.0, 16.0], [54.0, 4.0], [43.0, -14.0], [37.0, -27.0], [28.0, -35.5],
        [18.5, -35.8], [5.0, -33.0], [-18.0, -29.0], [-38.0, -25.0], [-44.2, -23.4]
      ]
    },
    {
      n: "GNL (EUA / Trinidad / Catar) → Costa Brasileira", t: "gas", y: 2009,
      d: "Importação flexível de GNL em navios metaneiros para os terminais FSRU de Pecém, Suape, Sergipe, Bahia, Açu, Guanabara e Santos durante secas hidrelétricas.",
      L: [
        [-93.8, 29.3], [-88.0, 26.0], [-84.8, 21.5], [-76.0, 16.5], [-63.0, 13.5],
        [-52.0, 10.0], [-37.0, 2.0], [-33.8, -5.8], [-34.5, -9.0], [-37.5, -13.8],
        [-39.8, -21.2], [-40.8, -22.2], [-41.8, -23.1], [-42.9, -23.1]
      ]
    },
    {
      n: "Diesel (Rússia / Báltico) → Brasil (2023+)", t: "ref", y: 2023,
      d: "A partir de 2023, após o teto de preços do G7 e embargo da UE, a Rússia tornou-se a principal fornecedora de diesel importado ao Brasil pelos portos de Paranaguá, Santos e Itaqui.",
      L: [
        [28.6, 60.35], [25.5, 59.9], [22.9, 59.5], [20.7, 58.6], [19.0, 56.5],
        [16.2, 55.3], [15.1, 54.57], [14.17, 54.82], [13.18, 54.98], [12.778, 55.3],
        [12.734, 55.734], [12.68, 55.92], [12.65, 56.04], [12.50, 56.15], [12.313, 56.288],
        [11.58, 56.54], [11.1, 56.25], [10.9, 56.25],
        [11.06, 56.37], [11.44, 57.17], [10.72, 58.04], [8.92, 57.82], [4.97, 55.13], [2.5, 52.8],
        [1.4, 50.9], [-1.5, 50.0], [-5.2, 49.0], [-11.0, 43.0], [-14.0, 32.0],
        [-23.0, 15.0], [-32.0, 0.0], [-33.8, -6.0], [-36.5, -16.0], [-40.5, -22.3],
        [-42.0, -23.2], [-45.5, -24.6], [-47.8, -25.7]
      ]
    },
    {
      n: "Pré-Sal → Chile / Cone Sul (petróleo)", t: "oil", y: 2015,
      d: "Exportação de petróleo leve brasileiro ao Chile (ENAP, Quintero/San Vicente) e ao Cone Sul pelo Atlântico Sul e Cabo Horn.",
      L: [
        [-44.2, -23.4], [-47.5, -28.0], [-52.0, -35.0], [-60.0, -44.0], [-63.0, -52.0],
        [-66.5, -56.5], [-72.0, -56.5], [-77.0, -53.0], [-77.0, -45.0], [-74.5, -36.0],
        [-72.0, -33.0]
      ]
    }
  ];
}

// ---------- 8. CITIES (~28 key energy cities) ----------
function buildCities() {
  return [
    { n: "Rio de Janeiro", c: [-43.17, -22.91], f: 1565, t: 1, h: [] },
    { n: "São Paulo", c: [-46.63, -23.55], f: 1554, t: 1, h: [] },
    { n: "Brasília", c: [-47.88, -15.79], f: 1960, t: 1, h: [] },
    { n: "Salvador", c: [-38.50, -12.97], f: 1549, t: 1, h: [] },
    { n: "Macaé", c: [-41.79, -22.37], f: 1813, t: 2, h: [] },
    { n: "Santos", c: [-46.33, -23.96], f: 1546, t: 2, h: [] },
    { n: "Vitória", c: [-40.31, -20.32], f: 1551, t: 1, h: [] },
    { n: "Manaus", c: [-60.02, -3.12], f: 1669, t: 1, h: [] },
    { n: "Coari", c: [-63.14, -4.08], f: 1932, t: 2, h: [] },
    { n: "Aracaju", c: [-37.07, -10.91], f: 1855, t: 1, h: [] },
    { n: "Natal", c: [-35.21, -5.79], f: 1599, t: 1, h: [] },
    { n: "Fortaleza", c: [-38.54, -3.72], f: 1726, t: 1, h: [] },
    { n: "Recife", c: [-34.88, -8.05], f: 1537, t: 1, h: [] },
    { n: "São Luís", c: [-44.30, -2.53], f: 1612, t: 1, h: [] },
    { n: "Belém", c: [-48.50, -1.46], f: 1616, t: 1, h: [] },
    { n: "Belo Horizonte", c: [-43.94, -19.92], f: 1897, t: 1, h: [] },
    { n: "Curitiba", c: [-49.27, -25.43], f: 1693, t: 1, h: [] },
    { n: "Porto Alegre", c: [-51.23, -30.03], f: 1772, t: 1, h: [] },
    { n: "Paulínia", c: [-47.15, -22.76], f: 1964, t: 2, h: [] },
    { n: "Duque de Caxias", c: [-43.31, -22.79], f: 1943, t: 2, h: [] },
    { n: "Cubatão", c: [-46.42, -23.89], f: 1949, t: 2, h: [] },
    { n: "São Sebastião", c: [-45.41, -23.80], f: 1636, t: 2, h: [] },
    { n: "Itaboraí", c: [-42.86, -22.74], f: 1833, t: 2, h: [] },
    { n: "São João da Barra", c: [-41.05, -21.64], f: 1677, t: 2, h: [] },
    { n: "Santa Cruz de la Sierra", c: [-63.18, -17.78], f: 1561, t: 2, h: [] },
    { n: "Buenos Aires", c: [-58.38, -34.60], f: 1536, t: 1, h: [] },
    { n: "Montevidéu", c: [-56.16, -34.90], f: 1724, t: 1, h: [] },
    { n: "Georgetown", c: [-58.16, 6.80], f: 1781, t: 1, h: [] }
  ];
}

// ---------- 9. rel.json from world_hi.json ----------
function buildRelJson() {
  const { toGeo } = decodeTopo(worldHi, 4);
  const ptToWorldHi = {
    "Estados Unidos": "United States of America",
    "Iraque": "Iraq",
    "Arábia Saudita": "Saudi Arabia",
    "Irã": "Iran",
    "Bolívia": "Bolivia",
    "China": "China",
    "Argentina": "Argentina",
    "Venezuela": "Venezuela",
    "Nigéria": "Nigeria",
    "Argélia": "Algeria",
    "Angola": "Angola",
    "Noruega": "Norway",
    "Portugal": "Portugal",
    "Espanha": "Spain",
    "Países Baixos": "Netherlands",
    "Catar": "Qatar",
    "Trinidad e Tobago": "Trinidad and Tobago",
    "Rússia": "Russia",
    "Guiana": "Guyana",
    "Suriname": "Suriname",
    "Chile": "Chile",
    "Uruguai": "Uruguay",
    "Reino Unido": "United Kingdom",
    "Índia": "India",
    "França": "France",
    "Itália": "Italy",
    "Singapura": "Singapore",
    "Coreia do Sul": "South Korea",
    "Colômbia": "Colombia",
    "Peru": "Peru",
    "Paraguai": "Paraguay"
  };

  const modern = {};
  for (const [ptName, enName] of Object.entries(ptToWorldHi)) {
    const geomObj = worldHi.objects.countries.geometries.find(g => g.properties?.n === enName);
    assert(geomObj, `Country not found in world_hi.json: ${enName}`);
    const geo = toGeo(geomObj);
    const rawPolys = geo.type === "Polygon" ? [geo.coordinates] : geo.coordinates;

    // Sort by outer ring area descending; always keep the largest polygon + any > 0.025 sq deg
    const scored = rawPolys
      .map(poly => ({ poly, area: ringArea(poly[0]) }))
      .sort((a, b) => b.area - a.area);

    const kept = scored
      .filter((item, idx) => idx === 0 || item.area > 0.025)
      .map(item => item.poly.map(ring => simplifyRing(ring, 0.04, 2)))
      .filter(poly => poly[0] && poly[0].length >= 4);

    modern[ptName] = { type: "MultiPolygon", coordinates: kept };
  }

  return { "": modern };
}

// ---------- 10. Missing SVG flags ----------
function buildMissingFlags() {
  const star5 = (cx, cy, r, fill = "#fff") => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r : r * 0.382;
      pts.push(`${(cx + Math.cos(ang) * rad).toFixed(1)},${(cy + Math.sin(ang) * rad).toFixed(1)}`);
    }
    return `<polygon fill="${fill}" points="${pts.join(" ")}"/>`;
  };

  const svgWrap = (id, body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" id="flag-icons-${id}" viewBox="0 0 640 480">\n  ${body}\n</svg>\n`;

  const flags = {
    ar: svgWrap("ar", [
      `<path fill="#74acdf" d="M0 0h640v480H0z"/>`,
      `<path fill="#fff" d="M0 160h640v160H0z"/>`,
      `<circle cx="320" cy="240" r="44" fill="#f6b40e" stroke="#85340a" stroke-width="3"/>`
    ].join("\n  ")),

    ao: svgWrap("ao", [
      `<path fill="#cc092f" d="M0 0h640v240H0z"/>`,
      `<path fill="#000" d="M0 240h640v240H0z"/>`,
      `<path fill="none" stroke="#ffcb00" stroke-width="22" stroke-dasharray="18 14" d="M320 148a92 92 0 1 1-65 157"/>`,
      star5(320, 224, 30, "#ffcb00")
    ].join("\n  ")),

    bo: svgWrap("bo", [
      `<path fill="#d52b1e" d="M0 0h640v160H0z"/>`,
      `<path fill="#f9e300" d="M0 160h640v160H0z"/>`,
      `<path fill="#007934" d="M0 320h640v160H0z"/>`
    ].join("\n  ")),

    cl: svgWrap("cl", [
      `<path fill="#fff" d="M0 0h640v240H0z"/>`,
      `<path fill="#d52b1e" d="M0 240h640v240H0z"/>`,
      `<path fill="#0039a6" d="M0 0h240v240H0z"/>`,
      star5(120, 120, 56, "#fff")
    ].join("\n  ")),

    co: svgWrap("co", [
      `<path fill="#fcd116" d="M0 0h640v240H0z"/>`,
      `<path fill="#003893" d="M0 240h640v120H0z"/>`,
      `<path fill="#ce1126" d="M0 360h640v120H0z"/>`
    ].join("\n  ")),

    dz: svgWrap("dz", [
      `<path fill="#006633" d="M0 0h320v480H0z"/>`,
      `<path fill="#fff" d="M320 0h320v480H320z"/>`,
      `<circle cx="320" cy="240" r="110" fill="#d21034"/>`,
      `<circle cx="348" cy="240" r="88" fill="#fff"/>`,
      `<path fill="#006633" d="M320 130a110 110 0 0 0 0 220 88 88 0 0 1 0-220z"/>`,
      star5(362, 240, 38, "#d21034")
    ].join("\n  ")),

    gy: svgWrap("gy", [
      `<path fill="#009e49" d="M0 0h640v480H0z"/>`,
      `<path fill="#fff" d="M0 0l640 240L0 480z"/>`,
      `<path fill="#fcd116" d="M0 24l580 216L0 456z"/>`,
      `<path fill="#000" d="M0 0l320 240L0 480z"/>`,
      `<path fill="#ce1126" d="M0 32l278 208L0 448z"/>`
    ].join("\n  ")),

    iq: svgWrap("iq", [
      `<path fill="#ce1126" d="M0 0h640v160H0z"/>`,
      `<path fill="#fff" d="M0 160h640v160H0z"/>`,
      `<path fill="#000" d="M0 320h640v160H0z"/>`,
      `<path fill="#007a3d" d="M210 218h46v44h-46zm88 0h46v44h-46zm88 0h46v44h-46z"/>`
    ].join("\n  ")),

    ng: svgWrap("ng", [
      `<path fill="#008751" d="M0 0h640v480H0z"/>`,
      `<path fill="#fff" d="M213.3 0h213.4v480H213.3z"/>`
    ].join("\n  ")),

    no: svgWrap("no", [
      `<path fill="#ba0c2f" d="M0 0h640v480H0z"/>`,
      `<path fill="#fff" d="M180 0h120v480H180zM0 180h640v120H0z"/>`,
      `<path fill="#00205b" d="M210 0h60v480h-60zM0 210h640v60H0z"/>`
    ].join("\n  ")),

    pe: svgWrap("pe", [
      `<path fill="#d91023" d="M0 0h640v480H0z"/>`,
      `<path fill="#fff" d="M213.3 0h213.4v480H213.3z"/>`
    ].join("\n  ")),

    pt: svgWrap("pt", [
      `<path fill="#006600" d="M0 0h256v480H0z"/>`,
      `<path fill="#ff0000" d="M256 0h384v480H256z"/>`,
      `<circle cx="256" cy="240" r="80" fill="#ff0"/>`,
      `<path fill="#fff" stroke="#da291c" stroke-width="14" d="M226 206h60v46a30 30 0 0 1-60 0z"/>`
    ].join("\n  ")),

    py: svgWrap("py", [
      `<path fill="#d52b1e" d="M0 0h640v160H0z"/>`,
      `<path fill="#fff" d="M0 160h640v160H0z"/>`,
      `<path fill="#0038a8" d="M0 320h640v160H0z"/>`,
      `<circle cx="320" cy="240" r="46" fill="none" stroke="#009b3a" stroke-width="6"/>`,
      star5(320, 240, 22, "#f6d000")
    ].join("\n  ")),

    qa: svgWrap("qa", [
      `<path fill="#8d1b3d" d="M0 0h640v480H0z"/>`,
      `<path fill="#fff" d="M0 0h180l50 26.7-50 26.6 50 26.7-50 26.7 50 26.6-50 26.7 50 26.7-50 26.6 50 26.7-50 26.7 50 26.6-50 26.7 50 26.7-50 26.6 50 26.7-50 26.7 50 26.6L180 480H0z"/>`
    ].join("\n  ")),

    sr: svgWrap("sr", [
      `<path fill="#377e3f" d="M0 0h640v480H0z"/>`,
      `<path fill="#fff" d="M0 96h640v288H0z"/>`,
      `<path fill="#b40a2d" d="M0 144h640v192H0z"/>`,
      star5(320, 240, 74, "#ecc81d")
    ].join("\n  ")),

    tt: svgWrap("tt", [
      `<path fill="#ce1126" d="M0 0h640v480H0z"/>`,
      `<path fill="#fff" d="M0 0h140L640 480H500z"/>`,
      `<path fill="#000" d="M26 0h88L614 480h-88z"/>`
    ].join("\n  ")),

    uy: svgWrap("uy", [
      `<path fill="#fff" d="M0 0h640v480H0z"/>`,
      `<path fill="#0038a8" d="M0 53.3h640v53.3H0zm0 106.7h640v53.3H0zm0 106.7h640v53.3H0zm0 106.6h640v53.4H0z"/>`,
      `<path fill="#fff" d="M0 0h266.7v266.7H0z"/>`,
      `<circle cx="133.3" cy="133.3" r="56" fill="#fcd116" stroke="#85340a" stroke-width="3"/>`
    ].join("\n  ")),

    ve: svgWrap("ve", [
      `<path fill="#ffcc00" d="M0 0h640v160H0z"/>`,
      `<path fill="#00247d" d="M0 160h640v160H0z"/>`,
      `<path fill="#cf142b" d="M0 320h640v160H0z"/>`,
      ...[-3, -2, -1, 0, 1, 2, 3, 4].map(i => {
        const ang = (-90 + i * 16 - 8) * Math.PI / 180;
        return star5(320 + Math.cos(ang) * 105, 290 + Math.sin(ang) * 75, 11, "#fff");
      })
    ].join("\n  "))
  };

  fs.mkdirSync(OUT_FLAGS_DIR, { recursive: true });
  for (const [iso, svg] of Object.entries(flags)) {
    fs.writeFileSync(path.join(OUT_FLAGS_DIR, `${iso}.svg`), svg, "utf8");
  }
  return Object.keys(flags);
}

// ---------- Verification Helpers ----------
function pointInRing(pt, ring) {
  let inside = false;
  const [x, y] = pt;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

function segIntersects(a, b, c, d) {
  const ccw = (p1, p2, p3) => (p3[1] - p1[1]) * (p2[0] - p1[0]) > (p2[1] - p1[1]) * (p3[0] - p1[0]);
  return ccw(a, c, d) !== ccw(b, c, d) && ccw(a, b, c) !== ccw(a, b, d);
}

function verifySeaRoutesOverWater(seaRoutes) {
  const { toGeo } = decodeTopo(worldHi, 4);
  const landPolys = [];
  for (const g of worldHi.objects.countries.geometries) {
    const geo = toGeo(g);
    if (!geo) continue;
    const polys = geo.type === "Polygon" ? [geo.coordinates] : geo.coordinates;
    for (const poly of polys) {
      const outer = poly[0];
      let minX = 180, maxX = -180, minY = 90, maxY = -90;
      for (const [x, y] of outer) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
      landPolys.push({ name: g.properties?.n, outer, bbox: [minX, minY, maxX, maxY] });
    }
  }

  for (const route of seaRoutes) {
    for (let i = 0; i < route.L.length; i++) {
      const pt = route.L[i];
      for (const lp of landPolys) {
        const [minX, minY, maxX, maxY] = lp.bbox;
        if (pt[0] >= minX && pt[0] <= maxX && pt[1] >= minY && pt[1] <= maxY) {
          assert(!pointInRing(pt, lp.outer), `SEA route "${route.n}" point ${i} ${JSON.stringify(pt)} falls on land (${lp.name})`);
        }
      }
      if (i > 0) {
        const a = route.L[i - 1], b = route.L[i];
        const sMinX = Math.min(a[0], b[0]), sMaxX = Math.max(a[0], b[0]);
        const sMinY = Math.min(a[1], b[1]), sMaxY = Math.max(a[1], b[1]);
        for (const lp of landPolys) {
          const [minX, minY, maxX, maxY] = lp.bbox;
          if (sMaxX < minX || sMinX > maxX || sMaxY < minY || sMinY > maxY) continue;
          const r = lp.outer;
          for (let k = 0; k < r.length - 1; k++) {
            assert(!segIntersects(a, b, r[k], r[k + 1]), `SEA route "${route.n}" segment ${i - 1}->${i} crosses land (${lp.name})`);
          }
        }
      }
    }
  }
}

function assertValidCoords(val, ctx) {
  if (Array.isArray(val) && typeof val[0] === "number" && typeof val[1] === "number" && val.length === 2) {
    assert(Number.isFinite(val[0]) && val[0] >= -180 && val[0] <= 180, `${ctx}: invalid lon ${val[0]}`);
    assert(Number.isFinite(val[1]) && val[1] >= -90 && val[1] <= 90, `${ctx}: invalid lat ${val[1]}`);
    return;
  }
  if (Array.isArray(val)) {
    for (const item of val) assertValidCoords(item, ctx);
  }
}

// ---------- Main Execution ----------
function main() {
  const BASINS = buildBasins();
  const PRESAL_POLY = buildPresalPoly();
  const { fields: FIELDS, DISC } = buildFields();
  const PIPES = buildPipes();
  const HUBS = buildHubs();
  const LNG = buildLng();
  const SEA = buildSea();
  const CITIES = buildCities();
  const REL_GEO = buildRelJson();
  const flagList = buildMissingFlags();

  const outGeo = { BASINS, PRESAL_POLY, FIELDS, DISC, PIPES, HUBS, LNG, SEA, CITIES };

  // Assertions against contract.json
  const basinNames = new Set(contract.basins.map(b => b.n));
  const pipeNames = new Set(contract.pipes);
  const regimeKeys = new Set(Object.keys(contract.regimes));

  assert.deepEqual(BASINS.map(b => b.n), contract.basins.map(b => b.n), "BASINS canonical names mismatch");
  assert.deepEqual(FIELDS.map(f => f.n), contract.fields, "FIELDS canonical names mismatch");
  assert.deepEqual(PIPES.map(p => p.n), contract.pipes, "PIPES canonical names mismatch");
  assert.deepEqual(HUBS.map(h => h.n), contract.hubs, "HUBS canonical names mismatch");
  assert.deepEqual(LNG.map(l => l.n), contract.lng, "LNG canonical names mismatch");

  for (const f of FIELDS) {
    assert(basinNames.has(f.b), `Field "${f.n}" has invalid basin "${f.b}"`);
    assertValidCoords(f.c, `Field ${f.n}`);
    assert(Array.isArray(f.ops) && f.ops.length > 0, `Field "${f.n}" missing ops`);
    for (const op of f.ops) {
      assert(regimeKeys.has(op[3]), `Field "${f.n}" has invalid regime key "${op[3]}"`);
    }
  }
  for (const h of HUBS) {
    assertValidCoords(h.c, `Hub ${h.n}`);
    for (const pn of h.p) {
      assert(pipeNames.has(pn), `Hub "${h.n}" references non-canonical pipe "${pn}"`);
    }
  }
  for (const p of PIPES) assertValidCoords(p.L, `Pipe ${p.n}`);
  for (const b of BASINS) assertValidCoords(b.g.coordinates, `Basin ${b.n}`);
  assertValidCoords(PRESAL_POLY.coordinates, "PRESAL_POLY");
  for (const l of LNG) assertValidCoords(l.c, `LNG ${l.n}`);
  for (const s of SEA) assertValidCoords(s.L, `SEA ${s.n}`);
  for (const c of CITIES) assertValidCoords(c.c, `City ${c.n}`);

  // Verify sea routes never cross land
  verifySeaRoutesOverWater(SEA);

  // Write outputs
  fs.mkdirSync(path.dirname(OUT_REL), { recursive: true });
  fs.writeFileSync(OUT_GEO, JSON.stringify(outGeo), "utf8");
  fs.writeFileSync(OUT_REL, JSON.stringify(REL_GEO), "utf8");

  const geoKb = (fs.statSync(OUT_GEO).size / 1024).toFixed(1);
  const relKb = (fs.statSync(OUT_REL).size / 1024).toFixed(1);

  console.log(`OK out_geo.json: ${geoKb} KB`);
  console.log(`  BASINS=${BASINS.length}, FIELDS=${FIELDS.length}, PIPES=${PIPES.length}, HUBS=${HUBS.length}, LNG=${LNG.length}, SEA=${SEA.length}, CITIES=${CITIES.length}`);
  console.log(`OK rel.json: ${relKb} KB (${Object.keys(REL_GEO[""]).length} countries)`);
  console.log(`OK flags: ${flagList.length} SVGs written (${flagList.join(", ")})`);
}

main();
