// Gera public/atlas-oriente-medio/data.js e rel.json a partir de src.mjs, world_prod.json
// e das séries globais (preço, lista de países) do atlas do Brasil.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as S from "./src.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const rd = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const OUT = path.join(ROOT, "public/atlas-oriente-medio");
const require = createRequire(import.meta.url);
const topojson = require(path.join(ROOT, "public/atlas-shared/vendor/topojson-client.min.js"));

const BR = new Function(rd("public/atlas-brasil/data.js") + ";return {PRICE,PR,GASP,GASPI,COUNTRIES}")();
const WP = JSON.parse(rd("public/atlas-shared/world_prod.json"));

// ---------- produção: óleo em Mt/ano e gás em bcm/ano (unidades do motor) ----------
const KO = 20.08, KG = 1000 / 365, BCM_POR_MTEP = 1.163;
const r4 = (v) => Math.round(v * 1e4) / 1e4;
function serie(nome, k, mult) {
  const d = WP.c[nome]?.[k];
  if (!d) return null;
  const o = {};
  d[1].forEach((v, i) => { if (v != null) o[d[0] + i] = r4(v * mult); });
  return o;
}
function denso(pts, div) { // interpola pontos esparsos ano a ano
  const o = {};
  for (let i = 1; i < pts.length; i++) {
    const [a, va] = pts[i - 1], [b, vb] = pts[i];
    for (let y = a; y <= b; y++) o[y] = r4((va + (vb - va) * (y - a) / (b - a)) / div);
  }
  return o;
}
const prod = {};
for (const p of S.PAISES) {
  const x = S.PROD_EXTRA[p.k];
  prod[p.k] = x
    ? { o: denso(x.o, KO), g: denso(x.g, KG), est: true }
    : { o: serie(p.n, "o", 1), g: serie(p.n, "g", BCM_POR_MTEP), est: false };
  if (!prod[p.k].o || !prod[p.k].g) throw new Error("sem série de produção: " + p.n);
}
const soma = (k) => {
  const o = {};
  for (const p of S.PAISES) for (const [y, v] of Object.entries(prod[p.k][k])) o[y] = r4((o[y] || 0) + v);
  return o;
};
// o Statistical Review vai até 2024: 2025 repete o último valor de cada país (antes de somar a região)
for (const x of Object.values(prod)) for (const k of ["o", "g"]) if (x[k][2025] == null) x[k][2025] = x[k][2024];
prod[""] = { o: soma("o"), g: soma("g") };

// ---------- entidades no formato do motor ----------
const nomePais = Object.fromEntries(S.PAISES.map((p) => [p.k, p.n]));
const FIELDS = S.CAMPOS.map(([n, t, k, lon, lat, dy, y, d, ops]) => ({ n, t, b: nomePais[k], k, c: [lon, lat], y, dy, d: `${d} · ${nomePais[k]}`, note: [`**${n}** (${nomePais[k]}): ${d}. Descoberta em ${dy}; produção a partir de ${y}.`], ops }));
const PIPES = S.DUTOS;
const HUBS = S.HUBS.map(([n, lon, lat, t, k, y, d]) => ({ n, c: [lon, lat], t, k, y, p: [], d }));
const LNG = S.GNL.map(([n, lon, lat, y, k, d]) => ({ n, c: [lon, lat], y, cap: "", k, op: [[y, null, k]], d }));
const COMP = S.EMPRESAS.map(([k, n, rx, sc, tp, pz, s, t]) => ({ k, n, rx, sc, tp, pz, s, t: [t] }));
const CITIES = S.CIDADES.map(([n, lon, lat]) => ({ n, c: [lon, lat], f: 1299, t: 1, h: [] }));
// "bacias" = países, para o gráfico empilhado (sem geometria: nada é desenhado no mapa)
const BASINS = S.PAISES.map((p) => ({ n: p.n, y: +Object.keys(prod[p.k].o)[0], grp: "Golfo", l: [p.v[0], p.v[1]], d: "" }));
const BPROD = Object.fromEntries(S.PAISES.map((p) => [p.n, {
  o: Object.entries(prod[p.k].o).map(([y, v]) => [+y, r4(v * KO)]),
  g: Object.entries(prod[p.k].g).map(([y, v]) => [+y, r4(v * KG)]),
}]));
const DISC = Object.fromEntries(FIELDS.map((f) => [f.n, f.dy]));
const EVENTS = Object.fromEntries(Object.entries(S.EVENTOS).map(([y, t]) => [y, `**${y}**: ${t}`]));
// etiqueta "temas.escopo" de cada evento: temas P política, O petróleo, G gás, M mercado; escopo B = Golfo, W = mundo.
// Sem isso todos viravam "P.B" e os filtros "Onde" e "Tema" da linha do tempo não separavam nada.
const TAGS = {
  1299: "P.B", 1453: "P.W", 1501: "P.B", 1514: "P.B", 1517: "P.W", 1639: "P.B", 1744: "P.B",
  1901: "O.B", 1908: "O.B", 1914: "PO.W", 1916: "P.W", 1917: "P.W", 1920: "PO.W", 1923: "P.W", 1928: "PO.W",
  1932: "PO.B", 1933: "O.B", 1938: "O.B", 1945: "PO.W", 1948: "PO.W", 1951: "PO.B", 1953: "PO.W", 1956: "PM.W",
  1960: "PM.W", 1971: "P.B", 1973: "PM.W", 1979: "PM.W", 1980: "PM.B", 1984: "PO.B", 1990: "PM.B", 1991: "PO.B",
  2003: "PO.W", 2016: "OM.W", 2017: "P.B", 2019: "OM.B", 2023: "PM.W",
};
for (const y of Object.keys(S.EVENTOS)) if (!TAGS[y]) console.warn("aviso: evento sem etiqueta de tema/escopo:", y);
const EVTAG = Object.fromEntries(Object.keys(S.EVENTOS).map((y) => [y, TAGS[y] || "P.B"]));
const WMK_EV = [[1960, "OPEP fundada"], [1973, "1º choque"], [1979, "2º choque"], [1990, "Kuwait"], [2016, "OPEP+"]];

// anel no sentido horário (convenção do d3-geo para polígonos pequenos)
const horario = (r) => {
  let a = 0;
  for (let i = 0; i < r.length; i++) { const [x1, y1] = r[i], [x2, y2] = r[(i + 1) % r.length]; a += x1 * y2 - x2 * y1; }
  const ring = a > 0 ? r.slice().reverse() : r.slice();
  return [...ring, ring[0]];
};
const AREAS = S.AREAS.map(({ p, ...a }) => ({ ...a, geo: { type: "Polygon", coordinates: [horario(p)] } }));

// ---------- validação ----------
const erros = [];
for (const f of FIELDS) for (const o of f.ops) {
  if (!S.REGIMES[o[3]]) erros.push(`regime desconhecido em ${f.n}: ${o[3]}`);
  if (!COMP.some((c) => new RegExp(c.rx, "i").test(o[2]))) console.warn(`aviso: operador sem empresa (${f.n}): ${o[2]}`);
}
for (const k of ["", ...S.PAISES.map((p) => p.k)]) {
  if (!S.LIDERES[k] || !S.REGL[k]) erros.push("faltam governantes/regimes: " + (k || "região"));
}

// ---------- países das relações (geometria) ----------
const world = JSON.parse(rd("public/atlas-shared/world_hi.json"));
const ISO_REL = { "Reino Unido": "826", "Rússia": "643", "Estados Unidos": "840", "Egito": "818", "Israel": "376", "China": "156", "Iêmen": "887" };
const rel = {};
for (const r of S.RELACOES) for (const n of r[0]) {
  const g = world.objects.countries.geometries.find((x) => String(x.id) === ISO_REL[n]);
  if (!g) { erros.push("país sem geometria: " + n); continue; }
  rel[n] = topojson.feature(world, g).geometry;
}
if (erros.length) { console.error(erros.join("\n")); process.exit(1); }

const c = (nome, v) => `const ${nome}=${JSON.stringify(v)};`;
// longe dos campos e dutos, para o nome do país não ser descartado por colisão
const LABEL_POS = { "Arábia Saudita": [44.8, 21.4] };
const js = [
  "// GERADO por scripts/oriente-medio-build/build.mjs — não editar à mão.",
  c("PAISES", S.PAISES),
  // país em foco: ?pais=sa (vazio = região)
  "const FOCO=(()=>{const k=new URLSearchParams(location.search).get(\"pais\");return PAISES.some(p=>p.k===k)?k:\"\";})();",
  "const FOCO_ISO=PAISES.filter(p=>!FOCO||p.k===FOCO).map(p=>p.iso);",
  "const FOCO_NOME=FOCO?PAISES.find(p=>p.k===FOCO).n:\"Golfo Pérsico\";",
  c("PROD", prod), "const OIL=PROD[FOCO].o,GAS=PROD[FOCO].g,OILT={},GAST={};",
  c("LIDERES", S.LIDERES), "const LEADERS=LIDERES[FOCO];",
  c("REG", S.REGIMES), c("REGLS", S.REGL), "const REGL=REGLS[FOCO];",
  c("FIELDS", FIELDS), c("PIPES", PIPES), c("HUBS", HUBS), c("LNG", LNG), c("SEA", S.ROTAS),
  c("COMP", COMP), "COMP.forEach(x=>x.re=new RegExp(x.rx,\"i\"));", "const COMPPROD={};",
  c("BASINS", BASINS), c("BPROD", BPROD), c("CITIES", CITIES), c("AREAS", AREAS),
  c("REL", S.RELACOES), c("GLOSS", S.GLOSSARIO), c("ERAS", S.ERAS), c("EVENTS", EVENTS), c("EVTAG", EVTAG), c("WMK_EV", WMK_EV),
  c("DISC", DISC), "const DISC_EST={},FPROD={},FADJ_GZ={},FLOW={},EXP=[],TRAILS=[],READ=[],TRADE=[],TTOT={},TSRC=[],BIOFUELS={},FX={};",
  c("PRICE", BR.PRICE), c("PR", BR.PR), c("GASP", BR.GASP), c("GASPI", BR.GASPI), c("COUNTRIES", BR.COUNTRIES.map((x) => (LABEL_POS[x[0]] ? [x[0], LABEL_POS[x[0]], x[2]] : x))),
].join("\n") + "\n";

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "data.js"), js);
fs.writeFileSync(path.join(OUT, "rel.json"), JSON.stringify({ "": rel }));
console.log(`data.js ${(js.length / 1024).toFixed(0)} KB · ${FIELDS.length} campos · ${PIPES.length} dutos`);
console.log("Região, 2024:", Math.round(prod[""].o[2024] * KO), "kbpd de óleo;", Math.round(prod[""].g[2024] * KG), "Mm³/d de gás");
