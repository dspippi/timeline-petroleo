#!/usr/bin/env node
// Gera scripts/eua-build/contours.json (12 bacias sedimentares + 7 formações de shale)
// a partir das bases geoespaciais oficiais da EIA, BOEM (Golfo do México) e Alaska DNR/DGGS.
// Só precisa ser rodado quando as fontes mudarem; build_geo.mjs lê o contours.json versionado.
// Uso: npm i --no-save polygon-clipping && node scripts/eua-build/fetch_contours.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import polygonClipping from "polygon-clipping";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../..");
const OUT = path.join(__dirname, "contours.json");

const URLS = {
  basins:
    "https://services7.arcgis.com/FGr1D95XCGALKXqM/arcgis/rest/services/SedimentaryBasins_US_EIA/FeatureServer/109/query" +
    "?where=1%3D1&outFields=Name,Area_sq_km&outSR=4326&geometryPrecision=4&maxAllowableOffset=0.01&f=geojson",
  plays:
    "https://services7.arcgis.com/FGr1D95XCGALKXqM/arcgis/rest/services/TightOil_ShaleGas_Plays_Lower48_EIA/FeatureServer/0/query" +
    "?where=1%3D1&outFields=Shale_play,Basin,Area_sq_km&outSR=4326&geometryPrecision=4&maxAllowableOffset=0.01&f=geojson",
  boem:
    "https://services6.arcgis.com/2DGR1sZBUvcPcd8Z/arcgis/rest/services/BOEM%20Oil%20and%20Gas%20Planning%20Area/FeatureServer/0/query" +
    "?where=MMS_PLAN_A+IN+(%27WGM%27,%27CGM%27)&outFields=MMS_PLAN_A,TEXT_LABEL&outSR=4326&geometryPrecision=4&maxAllowableOffset=0.01&f=geojson",
  akSlope:
    "https://geoportal.dggs.dnr.alaska.gov/enterprise1/rest/services/Alaska_Sedimentary_Basins/FeatureServer/0/query" +
    "?where=objectid=10&outFields=name&outSR=4326&geometryPrecision=4&maxAllowableOffset=0.02&f=geojson",
};

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.json();
}

function mapLand(ids) {
  const topo = JSON.parse(fs.readFileSync(path.join(ROOT, "public/atlas-shared/world_hi.json"), "utf8"));
  const { scale, translate } = topo.transform || { scale: [1, 1], translate: [0, 0] };
  const arcs = topo.arcs.map((arc) => {
    let x = 0, y = 0;
    return arc.map(([dx, dy]) => {
      if (!topo.transform) return [dx, dy];
      x += dx; y += dy;
      return [x * scale[0] + translate[0], y * scale[1] + translate[1]];
    });
  });
  const ring = (refs) => refs.flatMap((i, k) => (i < 0 ? [...arcs[~i]].reverse() : arcs[i]).slice(k ? 1 : 0));
  return topo.objects.countries.geometries
    .filter((g) => !ids || ids.includes(Number(g.id)))
    .flatMap((g) => (g.type === "Polygon" ? [g.arcs] : g.arcs).map((poly) => poly.map(ring)));
}

const round = (v) => Math.round(v * 1000) / 1000;
const area = (r) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
const wind = (ring, hole) => ((area(ring) > 0) !== hole ? [...ring].reverse() : ring);
const toMulti = (geom) => (geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates);

function dp(pts, tol) {
  if (pts.length < 3) return pts;
  const [ax, ay] = pts[0], [bx, by] = pts[pts.length - 1], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1e-12;
  let k = 0, m = -1;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = Math.abs(dy * (pts[i][0] - ax) - dx * (pts[i][1] - ay)) / L;
    if (d > m) { m = d; k = i; }
  }
  return m <= tol ? [pts[0], pts[pts.length - 1]] : [...dp(pts.slice(0, k + 1), tol).slice(0, -1), ...dp(pts.slice(k), tol)];
}

function simplifyRing(ring, tol) {
  const r = ring.slice(0, -1);
  if (r.length < 3) return null;
  const i0 = r.reduce((b, p, i) => (p[0] < r[b][0] ? i : b), 0);
  const o = [...r.slice(i0), ...r.slice(0, i0)];
  const i1 = o.reduce((b, p, i) => (Math.hypot(p[0] - o[0][0], p[1] - o[0][1]) > Math.hypot(o[b][0] - o[0][0], o[b][1] - o[0][1]) ? i : b), 0);
  const out = [...dp(o.slice(0, i1 + 1), tol).slice(0, -1), ...dp([...o.slice(i1), o[0]], tol)];
  return out.length < 3 ? null : [...out, out[0]];
}

function simplifyMulti(multi, tol = 0.018) {
  return multi
    .map((poly) => poly.map((r) => simplifyRing(r, tol)).filter((r, i) => r || i > 0))
    .filter((poly) => poly[0]);
}

function clean(multi, minArea = 0.03) {
  const rounded = multi.map((poly) => poly.map((r) => r.map(([x, y]) => [round(x), round(y)])));
  let simple;
  try { simple = polygonClipping.union(rounded); } catch { simple = rounded; }
  return simple
    .filter((poly) => Math.abs(area(poly[0])) > minArea)
    .sort((a, b) => Math.abs(area(b[0])) - Math.abs(area(a[0])))
    .map((poly) => [wind(poly[0].map(([x, y]) => [round(x), round(y)]), false)]);
}

function unionGeoms(list) {
  const multis = list.map((g) => (g.type ? toMulti(g) : g));
  return multis.length === 1 ? multis[0] : polygonClipping.union(...multis);
}

function makeEllipse(cx, cy, rx, ry, n = 24) {
  const ring = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    ring.push([round(cx + rx * Math.cos(a)), round(cy + ry * Math.sin(a))]);
  }
  ring.push(ring[0]);
  return [[ring]];
}

const [eiaBasins, eiaPlays, boem, akSlope] = await Promise.all([
  fetchJson(URLS.basins),
  fetchJson(URLS.plays),
  fetchJson(URLS.boem),
  fetchJson(URLS.akSlope),
]);

const getBasin = (name) => unionGeoms(eiaBasins.features.filter((f) => f.properties.Name === name).map((f) => f.geometry));
const getPlay = (playName, basinFilter) =>
  unionGeoms(
    eiaPlays.features
      .filter((f) => f.properties.Shale_play === playName && (!basinFilter || f.properties.Basin === basinFilter))
      .map((f) => f.geometry)
  );

const usLand = mapLand([840]);
const northAmLand = mapLand([840, 484, 124, 192]);
const eagleRaw = polygonClipping.intersection(getPlay("Eagle Ford"), usLand);
const gulfBase = polygonClipping.intersection(unionGeoms([getBasin("WESTERN GULF"), getBasin("TX-LA-MS SALT")]), usLand);

const basins = {
  "Apalaches (Marcellus / Utica)": { type: "MultiPolygon", coordinates: clean(simplifyMulti(polygonClipping.intersection(getBasin("APPALACHIAN"), usLand), 0.022), 0.08) },
  "Haynesville": { type: "MultiPolygon", coordinates: clean(simplifyMulti(getPlay("Haynesville-Bossier"), 0.014), 0.03) },
  "Permian (Midland / Delaware)": { type: "MultiPolygon", coordinates: clean(simplifyMulti(getBasin("PERMIAN"), 0.016), 0.05) },
  "Eagle Ford": { type: "MultiPolygon", coordinates: clean(simplifyMulti(eagleRaw, 0.014), 0.03) },
  "Fort Worth (Barnett)": { type: "MultiPolygon", coordinates: clean(simplifyMulti(getBasin("FORT WORTH"), 0.016), 0.04) },
  "East Texas / Gulf Coast": { type: "MultiPolygon", coordinates: clean(simplifyMulti(polygonClipping.difference(gulfBase, eagleRaw), 0.02), 0.12) },
  "Anadarko / Mid-Continent": {
    type: "MultiPolygon",
    coordinates: clean(
      simplifyMulti(
        unionGeoms([getBasin("ANADARKO"), getBasin("CHEROKEE PLATFORM"), getBasin("ARKOMA"), getBasin("ARDMORE"), getBasin("MARIETTA"), makeEllipse(-97.48, 35.48, 0.22, 0.22)]),
        0.022
      ),
      0.08
    ),
  },
  "Williston (Bakken)": { type: "MultiPolygon", coordinates: clean(simplifyMulti(polygonClipping.intersection(getBasin("WILLISTON"), usLand), 0.018), 0.06) },
  "Denver–Julesburg / Niobrara": {
    type: "MultiPolygon",
    coordinates: clean(simplifyMulti(unionGeoms([getBasin("DENVER"), getBasin("GREATER GREEN RIVER"), getBasin("SAN JUAN")]), 0.018), 0.06),
  },
  "Golfo do México (Offshore)": {
    type: "MultiPolygon",
    coordinates: clean(simplifyMulti(polygonClipping.difference(unionGeoms(boem.features.map((f) => f.geometry)), northAmLand), 0.02), 0.25),
  },
  "North Slope (Alasca)": {
    type: "MultiPolygon",
    coordinates: clean(simplifyMulti(polygonClipping.intersection(toMulti(akSlope.features[0].geometry), usLand), 0.035), 0.15),
  },
  "Califórnia (San Joaquin / LA)": {
    type: "MultiPolygon",
    coordinates: clean(
      simplifyMulti(unionGeoms([getBasin("SAN JOAQUIN BASIN"), getBasin("LOS ANGELES BASIN"), getBasin("VENTURA BASIN"), getBasin("SANTA MARIA BASIN")]), 0.014),
      0.03
    ),
  },
};

const largestPoly = (multi, tol = 0.018) => clean(simplifyMulti(multi, tol), 0.03)[0];
const presal = {
  type: "MultiPolygon",
  coordinates: [
    largestPoly(polygonClipping.intersection(unionGeoms([getPlay("Marcellus"), getPlay("Utica")]), usLand), 0.022),
    largestPoly(getPlay("Haynesville-Bossier"), 0.014),
    largestPoly(getPlay("Barnett"), 0.014),
    largestPoly(eagleRaw, 0.014),
    largestPoly(unionGeoms([getPlay("Wolfcamp"), getPlay("Wolfcamp - Midland"), getPlay("Delaware"), getPlay("Bone Spring"), getPlay("Spraberry")]), 0.016),
    largestPoly(polygonClipping.intersection(unionGeoms([getPlay("Bakken"), getPlay("Three Forks")]), usLand), 0.018),
    largestPoly(getPlay("Niobrara", "Denver Basin"), 0.016),
  ],
};

fs.writeFileSync(OUT, JSON.stringify({ basins, presal }), "utf8");
console.log(`OK contours.json: ${(fs.statSync(OUT).size / 1024).toFixed(1)} KB`);
