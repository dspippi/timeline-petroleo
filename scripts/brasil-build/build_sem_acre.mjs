// Gera public/atlas-brasil/br_sem_acre.json: o Brasil sem o Acre, para as fronteiras históricas
// anteriores ao Tratado de Petrópolis (1903). O contorno do Acre é o do estado atual (aproximação).
// Uso: npm i --no-save polygon-clipping
//      node scripts/brasil-build/build_sem_acre.mjs ne_10m_admin_1_states_provinces.geojson
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(import.meta.url);
const topojson = require(path.join(ROOT, "public/atlas-shared/vendor/topojson-client.min.js"));
const pc = require("polygon-clipping");
if (!process.argv[2]) throw new Error("informe ne_10m_admin_1_states_provinces.geojson");

const mundo = JSON.parse(fs.readFileSync(path.join(ROOT, "public/atlas-shared/world_hi.json"), "utf8"));
const br = topojson.merge(mundo, mundo.objects.countries.geometries.filter((g) => Number(g.id) === 76)).coordinates;
const acre = JSON.parse(fs.readFileSync(process.argv[2], "utf8")).features
  .find((f) => f.properties.name === "Acre" && f.properties.adm0_a3 === "BRA").geometry.coordinates;
// as duas fontes não desenham a divisa igual: o recorte avança um pouco para oeste e sul (lado estrangeiro)
const mover = (dx, dy) => acre.map((r) => r.map(([x, y]) => [x + dx, y + dy]));
const corte = pc.union(acre, mover(-0.15, 0), mover(0, -0.15), mover(-0.15, -0.15));

const area = (r) => Math.abs(r.reduce((s, [x, y], i) => { const [u, v] = r[(i + 1) % r.length]; return s + x * v - u * y; }, 0) / 2);
const r3 = (p) => [Math.round(p[0] * 1000) / 1000, Math.round(p[1] * 1000) / 1000];
const out = br.flatMap((pg) => {
  const d = pc.difference(pg, corte);
  // só o continente muda; nele, as sobras finas ao longo da divisa são descartadas
  const mudou = d.length !== 1 || Math.abs(area(d[0][0]) - area(pg[0])) > 0.01;
  return mudou ? d.filter((q) => area(q[0]) > 1) : [pg];
}).map((pg) => pg.map((r) => r.map(r3)));

const antes = br.reduce((s, pg) => s + area(pg[0]), 0), depois = out.reduce((s, pg) => s + area(pg[0]), 0);
console.log(`polígonos ${br.length} → ${out.length} · área retirada ${(antes - depois).toFixed(1)} graus² (Acre ≈ ${area(acre[0]).toFixed(1)})`);
fs.writeFileSync(path.join(ROOT, "public/atlas-brasil/br_sem_acre.json"), JSON.stringify({ type: "MultiPolygon", coordinates: out }));
