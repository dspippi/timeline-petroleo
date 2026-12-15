#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const BUILD_DIR = path.join(ROOT, "scripts/eua-build");
const OUT_DIR = path.join(ROOT, "public/atlas-eua");
const SHARED_DIR = path.join(ROOT, "public/atlas-shared");
const SHARED_FLAGS = path.join(SHARED_DIR, "flags");
const topojson = require(path.join(SHARED_DIR, "vendor/topojson-client.min.js"));

const contract = JSON.parse(fs.readFileSync(path.join(BUILD_DIR, "contract.json"), "utf8"));
const geo = JSON.parse(fs.readFileSync(path.join(BUILD_DIR, "out_geo.json"), "utf8"));
const stats = JSON.parse(fs.readFileSync(path.join(BUILD_DIR, "out_stats.json"), "utf8"));
const editorial = JSON.parse(fs.readFileSync(path.join(BUILD_DIR, "out_editorial.json"), "utf8"));

const groupByBasin = new Map(contract.basins.map((b) => [b.n, b.group]));
const BASINS = geo.BASINS.map((b) => ({
  n: b.n,
  y: b.y,
  grp: b.grp || groupByBasin.get(b.n) || "Outros",
  l: b.l,
  d: b.d,
  g: b.g,
}));

function serializeComp(compList) {
  const parts = compList.map((c) => {
    const obj = {
      k: c.k,
      n: c.n,
      sc: c.sc,
      tp: c.tp,
      pz: c.pz,
      s: c.s,
      t: c.t,
    };
    const jsonStr = JSON.stringify(obj);
    const rePattern = typeof c.re === "string" ? c.re : (c.re?.pattern || c.n);
    const reLiteral = `new RegExp(${JSON.stringify(rePattern)}, "i")`;
    return jsonStr.slice(0, -1) + `,"re":${reLiteral}}`;
  });
  return `[${parts.join(",")}]`;
}

// Build rel.json from world_hi.json for all partner countries in contract + REL
const ISO_MAP = {
  "Estados Unidos": "840",
  "Canadá": "124",
  "México": "484",
  "Arábia Saudita": "682",
  "Venezuela": "862",
  "Nigéria": "566",
  "Iraque": "368",
  "Kuwait": "414",
  "Colômbia": "170",
  "Brasil": "076",
  "China": "156",
  "Japão": "392",
  "Coreia do Sul": "410",
  "Índia": "356",
  "Países Baixos": "528",
  "Reino Unido": "826",
  "França": "250",
  "Espanha": "724",
  "Alemanha": "276",
  "Itália": "380",
  "Bélgica": "056",
  "Polônia": "616",
  "Turquia": "792",
  "Taiwan": "158",
  "Singapura": "702",
  "Catar": "634",
  "Rússia": "643",
  "Noruega": "578",
  "Angola": "024",
  "Argélia": "012",
  "Trinidad e Tobago": "780",
  "Guiana": "328",
  "Chile": "152",
  "Argentina": "032",
  "Peru": "604",
  "Emirados Árabes Unidos": "784",
  "Emirados Árabes": "784",
  "Irã": "364",
  "Ucrânia": "804",
  "Egito": "818",
  "Israel": "376",
  "Bolívia": "068",
  "Uruguai": "858",
  "Paraguai": "600",
  "Portugal": "620",
  "Suriname": "740",
  "Austrália": "036",
  "Indonésia": "360",
  "Malásia": "458",
  "Líbia": "434",
  "Omã": "512",
  "Bahrein": "048",
};

const world = JSON.parse(fs.readFileSync(path.join(SHARED_DIR, "world_hi.json"), "utf8"));
const geomsByIso = new Map(
  world.objects.countries.geometries.map((g) => [String(g.id).padStart(3, "0"), g])
);

const relNames = new Set(contract.countries || []);
for (const r of editorial.REL || []) {
  for (const cn of r[0] || []) relNames.add(cn);
}
const relObj = {};
for (const cn of relNames) {
  const iso = ISO_MAP[cn];
  if (!iso) continue;
  const g = geomsByIso.get(iso);
  if (g) relObj[cn] = topojson.feature(world, g).geometry;
}

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, "rel.json"), JSON.stringify({ "": relObj }), "utf8");

// Build data.js
const lines = [
  "// Atlas Geopolítico dos Estados Unidos — dados consolidados (gerado por scripts/eua-build/assemble_and_validate.mjs)",
  `const FIELDS=${JSON.stringify(geo.FIELDS)};`,
  `const PIPES=${JSON.stringify(geo.PIPES)};`,
  `const EXP=${JSON.stringify(editorial.EXP)};`,
  `const ERAS=${JSON.stringify(editorial.ERAS)};`,
  `const COMP=${serializeComp(editorial.COMP)};`,
  `const COMPPROD=${JSON.stringify(stats.COMPPROD)};`,
  `const COMPPRODG=${JSON.stringify(stats.COMPPRODG || {})};`,
  `const BASINS=${JSON.stringify(BASINS)};`,
  `const PRESAL_POLY=${JSON.stringify(geo.PRESAL_POLY)};`,
  `const COUNTRIES=${JSON.stringify(stats.COUNTRIES)};`,
  `const CITIES=${JSON.stringify(geo.CITIES)};`,
  `const OIL=${JSON.stringify(stats.OIL)};`,
  `const OILT=${JSON.stringify(stats.OILT || {})};`,
  `const GAS=${JSON.stringify(stats.GAS)};`,
  `const GAST=${JSON.stringify(stats.GAST || {})};`,
  `const BIOFUELS=${JSON.stringify(stats.BIOFUELS || {})};`,
  `const PR=${JSON.stringify(stats.PR)};`,
  `const PRICE=${JSON.stringify(stats.PRICE)};`,
  `const FX=${JSON.stringify(stats.FX || {})};`,
  `const GASP=${JSON.stringify(stats.GASP)};`,
  `const GASPI=new Set();`,
  `const HUBS=${JSON.stringify(geo.HUBS)};`,
  `const FLOW=${JSON.stringify(stats.FLOW)};`,
  `const LEADERS=${JSON.stringify(editorial.LEADERS)};`,
  `const EVTAG=${JSON.stringify(editorial.EVTAG)};`,
  `const WMK_EV=${JSON.stringify(stats.WMK_EV)};`,
  `const EVENTS=${JSON.stringify(editorial.EVENTS)};`,
  `const DISC=${JSON.stringify(geo.DISC)};`,
  `const DISC_EST=new Set();`,
  `const FPROD=${JSON.stringify(stats.FPROD)};`,
  `const FADJ_GZ=new Set();`,
  `const TRADE=${JSON.stringify(stats.TRADE)};`,
  `const BPROD=${JSON.stringify(stats.BPROD)};`,
  `const TTOT=${JSON.stringify(stats.TTOT)};`,
  `const TSRC=${JSON.stringify(stats.TSRC)};`,
  `const REL=${JSON.stringify(editorial.REL)};`,
  `const LNG=${JSON.stringify(geo.LNG)};`,
  `const SEA=${JSON.stringify(geo.SEA)};`,
  `const GLOSS=${JSON.stringify(editorial.GLOSS)};`,
  `const TRAILS=${JSON.stringify(editorial.TRAILS)};`,
  `const READ=${JSON.stringify(editorial.READ)};`,
  `const REG=${JSON.stringify(editorial.REG)};`,
  `const REGL=${JSON.stringify(editorial.REGL)};`,
  "",
];

const dataJsPath = path.join(OUT_DIR, "data.js");
fs.writeFileSync(dataJsPath, lines.join("\n"), "utf8");

// --- Comprehensive Validation ---
const errors = [];
const warnings = [];
const assert = (cond, msg) => { if (!cond) errors.push(msg); };
const warn = (cond, msg) => { if (!cond) warnings.push(msg); };

const ctx = { window: {} };
vm.createContext(ctx);
const jsFiles = ["data.js", "portraits.js", "capitulos.js", "fotos.js", "quadros.js", "fontes.js"];
for (const jf of jsFiles) {
  const full = path.join(OUT_DIR, jf);
  if (!fs.existsSync(full)) {
    errors.push(`Missing file: ${jf}`);
    continue;
  }
  const code = fs.readFileSync(full, "utf8");
  try {
    vm.runInContext(code.replace(/^(const|let)\s+/gm, "var "), ctx);
  } catch (e) {
    errors.push(`Syntax/runtime error in ${jf}: ${e.message}`);
  }
}

const basinSet = new Set((ctx.BASINS || []).map((b) => b.n));
const fieldSet = new Set((ctx.FIELDS || []).map((f) => f.n));
const pipeSet = new Set((ctx.PIPES || []).map((p) => p.n));
const hubSet = new Set((ctx.HUBS || []).map((h) => h.n));
const lngSet = new Set((ctx.LNG || []).map((l) => l.n));
const seaSet = new Set((ctx.SEA || []).map((s) => s.n));

for (const b of contract.basins) assert(basinSet.has(b.n), `Missing contract basin: ${b.n}`);
for (const f of contract.fields) assert(fieldSet.has(f), `Missing contract field: ${f}`);
for (const p of contract.pipes) assert(pipeSet.has(p), `Missing contract pipe: ${p}`);
for (const h of contract.hubs) assert(hubSet.has(h), `Missing contract hub: ${h}`);
for (const l of contract.lng) assert(lngSet.has(l), `Missing contract lng: ${l}`);
for (const s of contract.sea) assert(seaSet.has(s), `Missing contract sea: ${s}`);

for (const b of ctx.BASINS || []) {
  assert(Boolean(b.grp), `Basin ${b.n} missing grp`);
  assert(typeof b.d === "string" && b.d.length > 20, `Basin ${b.n} missing description d`);
}

for (const f of ctx.FIELDS || []) {
  assert(basinSet.has(f.b), `Field ${f.n} references unknown basin ${f.b}`);
  assert(Array.isArray(f.c) && f.c.length === 2 && Number.isFinite(f.c[0]) && Number.isFinite(f.c[1]), `Invalid coords on field ${f.n}`);
  assert(f.c[0] >= -180 && f.c[0] <= 180 && f.c[1] >= -90 && f.c[1] <= 90, `Out-of-bounds coords on field ${f.n}`);
  assert(ctx.DISC[f.n] != null, `Field ${f.n} missing in DISC`);
  assert(ctx.FPROD[f.n] != null, `Field ${f.n} missing in FPROD`);
  assert(Array.isArray(f.note) && f.note.length > 0 && f.note.every((p) => typeof p === "string" && p.length > 20), `Field ${f.n} missing didactic note array`);
}
for (const fn of Object.keys(ctx.FPROD || {})) assert(fieldSet.has(fn), `FPROD entry ${fn} missing from FIELDS`);
for (const dn of Object.keys(ctx.DISC || {})) assert(fieldSet.has(dn), `DISC entry ${dn} missing from FIELDS`);

for (const pn of Object.keys(ctx.FLOW || {})) assert(pipeSet.has(pn), `FLOW entry ${pn} missing from PIPES`);
for (const p of ctx.PIPES || []) {
  assert(Array.isArray(p.L) && p.L.length > 0, `Pipeline ${p.n} has empty geometry`);
  p.L.forEach((br) => br.forEach((pt) => {
    assert(Number.isFinite(pt[0]) && Number.isFinite(pt[1]) && pt[0] >= -180 && pt[0] <= 180 && pt[1] >= -90 && pt[1] <= 90, `Invalid pipe point in ${p.n}`);
  }));
}

for (const h of ctx.HUBS || []) {
  assert(Array.isArray(h.c) && h.c.length === 2 && Number.isFinite(h.c[0]) && Number.isFinite(h.c[1]), `Invalid coords on hub ${h.n}`);
  for (const pn of h.p || []) assert(pipeSet.has(pn), `Hub ${h.n} references unknown pipe ${pn}`);
}

for (const f of ctx.FIELDS || []) {
  for (const op of f.ops || []) {
    const matched = (ctx.COMP || []).some((c) => c.re.test(op[2]));
    warn(matched, `Field ${f.n} operator "${op[2]}" (${op[0]}) didn't match any COMP.re`);
  }
}

// Numeric reconciliation check
// D1: OIL/GAS/COMPPROD já em kbpd e Mm³/d; KO/KG = 1 mantêm a conciliação com BPROD (kbpd, Mm³/d).
const KO = 1;
const KG = 1;
const ip = (T, y) => {
  if (!T) return null;
  if (T[y] != null) return T[y];
  const ks = Object.keys(T).map(Number).sort((a, b) => a - b);
  const lo = ks.filter((k) => k < y), hi = ks.filter((k) => k > y);
  if (!lo.length || !hi.length) return null;
  const a = lo[lo.length - 1], b = hi[0];
  return T[a] + ((T[b] - T[a]) * (y - a)) / (b - a);
};
const bAt = (A, y) => {
  if (!A || !A.length || y < A[0][0]) return 0;
  for (let i = 1; i < A.length; i++) if (y <= A[i][0]) {
    const [a, va] = A[i - 1], [b, vb] = A[i];
    return va + ((vb - va) * (y - a)) / (b - a);
  }
  return A[A.length - 1][1];
};

for (const y of [1900, 1920, 1940, 1960, 1970, 1985, 2000, 2008, 2015, 2020, 2024, 2025]) {
  const natO = ip(ctx.OIL, y) * KO;
  const sumBO = Object.values(ctx.BPROD).reduce((s, b) => s + bAt(b.o, y), 0);
  assert(sumBO <= natO * 1.05, `Year ${y}: sum BPROD oil (${sumBO.toFixed(1)}) > 105% of OIL (${natO.toFixed(1)})`);
  const natG = ip(ctx.GAS, y) * KG;
  const sumBG = Object.values(ctx.BPROD).reduce((s, b) => s + bAt(b.g, y), 0);
  assert(sumBG <= natG * 1.05 + 0.5, `Year ${y}: sum BPROD gas (${sumBG.toFixed(1)}) > 105% of GAS (${natG.toFixed(1)})`);
  const sumCO = Object.values(ctx.COMPPROD).reduce((s, arr) => s + bAt(arr, y), 0);
  assert(sumCO <= ip(ctx.OIL, y) * 1.03, `Year ${y}: sum COMPPROD (${sumCO.toFixed(1)}) > 103% of OIL (${ip(ctx.OIL, y).toFixed(1)})`);
  const sumCG = Object.values(ctx.COMPPRODG || {}).reduce((s, arr) => s + bAt(arr, y), 0);
  assert(sumCG <= ip(ctx.GAS, y) * 1.03, `Year ${y}: sum COMPPRODG (${sumCG.toFixed(1)}) > 103% of GAS (${ip(ctx.GAS, y).toFixed(1)})`);
}

// Chapters & trails
const caps = ctx.CAPITULOS || ctx.window.CAPITULOS || [];
assert(caps.length === 8, `Expected 8 chapters, got ${caps.length}`);
const fotos = ctx.window.FOTOS || {};
const allTrails = [...caps, ...(ctx.TRAILS || []).filter((t) => !t.cap)];
assert(allTrails.length === 12, `Expected 12 trails+chapters, got ${allTrails.length}`);

for (const c of allTrails) {
  let prevY = -Infinity;
  for (const st of c.s || []) {
    assert(st.y >= prevY, `Trail/Chapter ${c.id} step "${st.t}" (${st.y}) goes backwards after ${prevY}`);
    prevY = st.y;
    assert(Boolean(fotos[`${c.id}:${st.t}`]), `Stop ${c.id}:${st.t} missing in fotos.js`);
    assert(Array.isArray(st.q) && st.q.length === 4 && st.q[0] < st.q[2] && st.q[1] < st.q[3], `Stop ${c.id}:${st.t} invalid/missing quadros.js bbox`);
    if (st.hl) {
      for (const fn of st.hl.f || []) assert(fieldSet.has(fn), `${c.id} "${st.t}" hl.f unknown field: ${fn}`);
      for (const pn of st.hl.p || []) assert(pipeSet.has(pn), `${c.id} "${st.t}" hl.p unknown pipe: ${pn}`);
      for (const bn of st.hl.b || []) assert(basinSet.has(bn), `${c.id} "${st.t}" hl.b unknown basin: ${bn}`);
      for (const hn of st.hl.h || []) assert(hubSet.has(hn), `${c.id} "${st.t}" hl.h unknown hub: ${hn}`);
      for (const ln of st.hl.l || []) assert(lngSet.has(ln), `${c.id} "${st.t}" hl.l unknown lng: ${ln}`);
      for (const sn of st.hl.s || []) assert(seaSet.has(sn), `${c.id} "${st.t}" hl.s unknown sea: ${sn}`);
    }
  }
}

// REL & TRADE flags
const relCountries = new Set(Object.keys(relObj));
for (const r of ctx.REL || []) {
  for (const cn of r[0]) assert(relCountries.has(cn), `REL country "${cn}" missing in rel.json`);
}

const flagCtx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(SHARED_DIR, "flags.js"), "utf8"), flagCtx);
const FLAG_MAP = flagCtx.window.FLAG_MAP || {};
const sharedFlags = new Set(fs.readdirSync(SHARED_FLAGS).map((f) => f.replace(".svg", "")));
for (const tr of ctx.TRADE || []) {
  for (const bucket of ["oe", "oi", "ge", "gi"]) {
    for (const cn of Object.keys(tr[bucket] || {})) {
      const clean = cn.replace(/\s*\(.*\)\s*$/, "").trim();
      if (/Outros|Ásia|Europa|Oriente|América|Caribe|África|Oceania/i.test(clean)) continue;
      const cc = FLAG_MAP[cn] || FLAG_MAP[clean];
      assert(Boolean(cc), `TRADE country "${cn}" missing FLAG_MAP mapping`);
      if (cc) assert(sharedFlags.has(cc), `Missing SVG flag "${cc}.svg" for ${cn}`);
    }
  }
}

console.log(`Generated ${dataJsPath} (${(fs.statSync(dataJsPath).size / 1024).toFixed(1)} KB) and rel.json (${Object.keys(relObj).length} countries)`);
console.log(`Warnings (${warnings.length}):`, warnings.slice(0, 10));
if (errors.length) {
  console.error(`VALIDATION FAILED (${errors.length} errors):`);
  errors.forEach((e) => console.error(" -", e));
  process.exit(1);
}
console.log("ALL EUA VALIDATIONS PASSED WITH 0 ERRORS.");
