// Gera scripts/oriente-medio-build/areas.json a partir de src.mjs e public/atlas-shared/world_hi.json.
// Recorta cada área histórica/de povos pela linha de costa real (world_hi.json) e suaviza contornos naturais.
// Uso: npm i --no-save polygon-clipping
//      node scripts/oriente-medio-build/areas.mjs
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as S from "./src.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, "../..");
const require = createRequire(import.meta.url);
const topojson = require(path.join(ROOT, "public/atlas-shared/vendor/topojson-client.min.js"));
const pc = require("polygon-clipping");

const world = JSON.parse(fs.readFileSync(path.join(ROOT, "public/atlas-shared/world_hi.json"), "utf8"));
const allGeoms = world.objects.countries.geometries;

// Recorta world_hi para a região de interesse (economiza tempo no polygon-clipping)
const BOX = [16, 10, 78, 46];
const inBox = (coords) => {
  for (const pg of coords) for (const r of pg) for (const [x, y] of r) {
    if (x >= BOX[0] && x <= BOX[2] && y >= BOX[1] && y <= BOX[3]) return true;
  }
  return false;
};
const landFull = topojson.merge(world, allGeoms);
const landRegion = landFull.coordinates.filter((pg) => inBox([pg]));

const isoGeom = (isos) => {
  const set = new Set(isos.map((s) => String(s).padStart(3, "0")));
  const gs = allGeoms.filter((g) => set.has(String(g.id).padStart(3, "0")));
  const m = topojson.merge(world, gs);
  return m.coordinates;
};

// Chaikin corner-cutting em anel fechado (suaviza contornos orgânicos/naturais)
function chaikin(pts, passes = 2) {
  let cur = pts;
  for (let p = 0; p < passes; p++) {
    const out = [];
    const n = cur.length;
    for (let i = 0; i < n; i++) {
      const a = cur[i], b = cur[(i + 1) % n];
      out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
      out.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    cur = out;
  }
  return cur;
}

const dSeg = (p, a, b) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
};

function simplifica(pts, tol) {
  if (pts.length < 4) return pts;
  let max = 0, k = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = dSeg(pts[i], pts[0], pts[pts.length - 1]);
    if (d > max) { max = d; k = i; }
  }
  if (max <= tol) return [pts[0], pts[pts.length - 1]];
  return [...simplifica(pts.slice(0, k + 1), tol).slice(0, -1), ...simplifica(pts.slice(k), tol)];
}

const r3 = (p) => [Math.round(p[0] * 1000) / 1000, Math.round(p[1] * 1000) / 1000];
const signedArea = (r) => {
  let a = 0;
  for (let i = 0; i < r.length; i++) {
    const [x1, y1] = r[i], [x2, y2] = r[(i + 1) % r.length];
    a += x1 * y2 - x2 * y1;
  }
  return a / 2;
};

// Convenção d3-geo para polígonos pequenos: anel externo horário (área assinada < 0), buracos anti-horário (> 0)
function normalizaAnel(r, isHole, tol) {
  const open = (r[0][0] === r[r.length - 1][0] && r[0][1] === r[r.length - 1][1]) ? r.slice(0, -1) : r.slice();
  const s = simplifica([...open, open[0]], tol).map(r3);
  const body = s.slice(0, -1);
  if (body.length < 3) return null;
  const a = signedArea(body);
  const wantNeg = !isHole;
  const oriented = (wantNeg ? a > 0 : a < 0) ? body.slice().reverse() : body;
  return [...oriented, oriented[0]];
}

const out = {};
for (const area of S.AREAS) {
  const pts = area.suave === false ? area.p : chaikin(area.p, 2);
  const ring = [...pts, pts[0]];
  const mask = area.iso ? isoGeom(area.iso) : landRegion;
  const clipped = pc.intersection([[ring]], mask);

  const isSmall = area.iso && area.iso.includes("048");
  const minArea = isSmall ? 1e-5 : 0.025;
  const tol = isSmall ? 0.004 : 0.022;

  const polys = [];
  for (const pg of clipped) {
    const extArea = Math.abs(signedArea(pg[0]));
    if (extArea < minArea) continue;
    const rings = [];
    const ext = normalizaAnel(pg[0], false, tol);
    if (!ext) continue;
    rings.push(ext);
    for (let h = 1; h < pg.length; h++) {
      if (Math.abs(signedArea(pg[h])) < minArea) continue;
      const hole = normalizaAnel(pg[h], true, tol);
      if (hole) rings.push(hole);
    }
    polys.push(rings);
  }

  if (!polys.length) throw new Error(`Recorte vazio para: ${area.n}`);
  out[area.n] = polys.length === 1
    ? { type: "Polygon", coordinates: polys[0] }
    : { type: "MultiPolygon", coordinates: polys };

  const totalPts = polys.reduce((s, pg) => s + pg.reduce((t, r) => t + r.length - 1, 0), 0);
  console.log(`${area.n}: ${polys.length} polígono(s), ${totalPts} pontos`);
}

const outPath = path.join(DIR, "areas.json");
fs.writeFileSync(outPath, JSON.stringify(out));
console.log(`Gravado ${outPath} (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);

