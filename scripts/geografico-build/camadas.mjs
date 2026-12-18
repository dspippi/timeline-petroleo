// Gera public/atlas-geografico/camadas_data.js (window.GEO_CAMADAS) a partir de "Fontes de Dados/geografico-camadas/".
// Fontes (registradas em Fontes de Dados/LEIAME.md): PB2002 (Bird 2003), USGS, Smithsonian GVP, Natural Earth.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(aqui, "..", "..");
const SRC = path.resolve(RAIZ, "..", "Fontes de Dados", "geografico-camadas");
const OUT = path.join(RAIZ, "public", "atlas-geografico", "camadas_data.js");
const lerJson = (f) => JSON.parse(fs.readFileSync(path.join(SRC, f), "utf8"));
const r2 = (n) => Math.round(n * 100) / 100;
const r1 = (n) => Math.round(n * 10) / 10;

// Placas: linhas; t = 1 subducção, 0 demais (PB2002 só marca subducção no campo Type)
const placas = lerJson("PB2002_boundaries.json").features.map((f) => ({
  n: f.properties.Name,
  t: f.properties.Type === "subduction" ? 1 : 0,
  c: f.geometry.coordinates.map(([x, y]) => [r2(x), r2(y)]),
}));

// Terremotos: [lon, lat, magnitude, ano, profundidade km]
const csv = fs.readFileSync(path.join(SRC, "usgs_m65_1900-2026.csv"), "utf8").trim().split("\n");
const cab = csv[0].split(",");
const iT = cab.indexOf("time"), iLa = cab.indexOf("latitude"), iLo = cab.indexOf("longitude"), iD = cab.indexOf("depth"), iM = cab.indexOf("mag");
const quakes = csv.slice(1).map((l) => {
  // as 5 primeiras colunas não têm vírgula entre aspas
  const p = l.split(",");
  return [r2(+p[iLo]), r2(+p[iLa]), r1(+p[iM]), +p[iT].slice(0, 4), Math.round(+p[iD] || 0)];
}).filter((q) => q.every((v) => Number.isFinite(v)));

// Vulcões: [lon, lat, nome, país, tipo, último ano de erupção (null = desconhecido), altitude m]
const volc = lerJson("gvp_holocene_volcanoes.json").features.map((f) => {
  const p = f.properties;
  return [r2(f.geometry.coordinates[0]), r2(f.geometry.coordinates[1]), p.Volcano_Name, p.Country, p.Primary_Volcano_Type, p.Last_Eruption_Year ?? null, p.Elevation ?? null];
});

// Geleiras e mantos de gelo (polígonos, GeoJSON arredondado)
const arred = (g) => {
  const a = (c) => (typeof c[0] === "number" ? [r2(c[0]), r2(c[1])] : c.map(a));
  return { type: g.type, coordinates: a(g.coordinates) };
};
const gelo = lerJson("ne_50m_glaciated_areas.geojson").features.map((f) => arred(f.geometry));

// Portos [lon, lat, nome]
const portos = lerJson("ne_10m_ports.geojson").features.map((f) => [r2(f.geometry.coordinates[0]), r2(f.geometry.coordinates[1]), f.properties.name]);

// Cidades com 1 milhão ou mais [lon, lat, nome, país, população]
const cidades = lerJson("ne_10m_populated_places_simple.geojson").features
  .filter((f) => (f.properties.pop_max || 0) >= 1_000_000)
  .map((f) => [r2(f.geometry.coordinates[0]), r2(f.geometry.coordinates[1]), f.properties.name, f.properties.adm0name, f.properties.pop_max])
  .sort((a, b) => b[4] - a[4]);

// População urbana: localidades com 100 mil ou mais [lon, lat, população]
const pop = lerJson("ne_10m_populated_places_simple.geojson").features
  .filter((f) => (f.properties.pop_max || 0) >= 100_000)
  .map((f) => [r2(f.geometry.coordinates[0]), r2(f.geometry.coordinates[1]), f.properties.pop_max]);

const dados = {
  fonte: {
    placas: "Bird (2003), PB2002 — Geochem. Geophys. Geosyst. 4(3)",
    terremotos: "USGS Earthquake Catalog, M ≥ 6,5, 1900 a dez/2026",
    vulcoes: "Smithsonian Institution, Global Volcanism Program, Volcanoes of the World (Holoceno)",
    gelo: "Natural Earth 50m, geleiras e mantos de gelo",
    portos: "Natural Earth 10m, portos",
    cidades: "Natural Earth 10m, localidades com 1 milhão ou mais de habitantes",
    pop: "Natural Earth 10m, localidades com 100 mil ou mais habitantes (população urbana)",
  },
  placas, quakes, volc, gelo, portos, cidades, pop,
};
const js = "/* Gerado por scripts/geografico-build/camadas.mjs — não edite. Fontes em dados.fonte. */\nwindow.GEO_CAMADAS=" + JSON.stringify(dados) + ";\n";
fs.writeFileSync(OUT, js);
console.log(`placas ${placas.length} · terremotos ${quakes.length} · vulcões ${volc.length} · gelo ${gelo.length} · portos ${portos.length} · cidades ${cidades.length} · ${(js.length / 1024).toFixed(0)} KB`);
