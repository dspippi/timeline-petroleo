#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve("b:/Google Drive/1-PROJETOS/Atlas Geopolítico da Energia/timeline-petroleo");
const BUILD_DIR = path.join(ROOT, "scripts/brasil-build");
const OUT_DIR = path.join(ROOT, "public/atlas-brasil");
const RUSSIA_FLAGS = path.join(ROOT, "public/atlas-russia/vendor/flags");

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

// Build data.js cleanly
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

const lines = [
  "// Atlas Geopolítico do Brasil — dados consolidados (gerado por scripts/brasil-build/assemble_and_validate.mjs)",
  `const FIELDS=${JSON.stringify(geo.FIELDS)};`,
  `const PIPES=${JSON.stringify(geo.PIPES)};`,
  `const EXP=${JSON.stringify(editorial.EXP)};`,
  `const ERAS=${JSON.stringify(editorial.ERAS)};`,
  `const COMP=${serializeComp(editorial.COMP)};`,
  `const COMPPROD=${JSON.stringify(stats.COMPPROD)};`,
  `const BASINS=${JSON.stringify(BASINS)};`,
  `const PRESAL_POLY=${JSON.stringify(geo.PRESAL_POLY)};`,
  `const COUNTRIES=${JSON.stringify(stats.COUNTRIES)};`,
  `const CITIES=${JSON.stringify(geo.CITIES)};`,
  `const OIL=${JSON.stringify(stats.OIL)};`,
  `const OILT=${JSON.stringify(stats.OILT)};`,
  `const GAS=${JSON.stringify(stats.GAS)};`,
  `const GAST=${JSON.stringify(stats.GAST)};`,
  `const BIOFUELS=${JSON.stringify(stats.BIOFUELS)};`,
  `const PR=${JSON.stringify(stats.PR)};`,
  `const PRICE=${JSON.stringify(stats.PRICE)};`,
  `const FX=${JSON.stringify(stats.FX)};`,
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

// 1. Evaluate data.js, capitulos.js, fotos.js, portraits.js, fontes.js in VM
const ctx = { window: {} };
vm.createContext(ctx);
const jsFiles = ["data.js", "portraits.js", "capitulos.js", "fotos.js", "fontes.js"];
for (const jf of jsFiles) {
  const code = fs.readFileSync(path.join(OUT_DIR, jf), "utf8");
  try {
    vm.runInContext(code.replace(/^(const|let)\s+/gm, "var "), ctx);
  } catch (e) {
    errors.push(`Syntax/runtime error in ${jf}: ${e.message}`);
  }
}

// 2. Check cross-references
const basinSet = new Set(ctx.BASINS.map((b) => b.n));
const fieldSet = new Set(ctx.FIELDS.map((f) => f.n));
const pipeSet = new Set(ctx.PIPES.map((p) => p.n));
const hubSet = new Set(ctx.HUBS.map((h) => h.n));
const lngSet = new Set(ctx.LNG.map((l) => l.n));
const seaSet = new Set(ctx.SEA.map((s) => s.n));

for (const b of contract.basins) assert(basinSet.has(b.n), `Missing basin: ${b.n}`);
for (const b of ctx.BASINS) {
  assert(Boolean(b.grp), `Basin ${b.n} missing grp`);
  assert(typeof b.d === "string" && b.d.length > 20, `Basin ${b.n} missing description d`);
}

for (const f of ctx.FIELDS) {
  assert(basinSet.has(f.b), `Field ${f.n} references unknown basin ${f.b}`);
  assert(Array.isArray(f.c) && f.c.length === 2 && Number.isFinite(f.c[0]) && Number.isFinite(f.c[1]), `Invalid coords on field ${f.n}`);
  assert(f.c[0] >= -180 && f.c[0] <= 180 && f.c[1] >= -90 && f.c[1] <= 90, `Out-of-bounds coords on field ${f.n}`);
  assert(ctx.DISC[f.n] != null, `Field ${f.n} missing in DISC`);
  assert(ctx.FPROD[f.n] != null, `Field ${f.n} missing in FPROD`);
  assert(Array.isArray(f.note) && f.note.length > 0 && f.note.every((p) => typeof p === "string" && p.length > 20), `Field ${f.n} missing didactic note array`);
}
for (const fn of Object.keys(ctx.FPROD)) assert(fieldSet.has(fn), `FPROD entry ${fn} missing from FIELDS`);
for (const dn of Object.keys(ctx.DISC)) assert(fieldSet.has(dn), `DISC entry ${dn} missing from FIELDS`);

for (const pn of Object.keys(ctx.FLOW)) assert(pipeSet.has(pn), `FLOW entry ${pn} missing from PIPES`);
for (const p of ctx.PIPES) {
  assert(Array.isArray(p.L) && p.L.length > 0, `Pipeline ${p.n} has empty geometry`);
  p.L.forEach((br) => br.forEach((pt) => {
    assert(Number.isFinite(pt[0]) && Number.isFinite(pt[1]) && pt[0] >= -180 && pt[0] <= 180 && pt[1] >= -90 && pt[1] <= 90, `Invalid pipe point in ${p.n}`);
  }));
}

for (const h of ctx.HUBS) {
  assert(Array.isArray(h.c) && h.c.length === 2 && Number.isFinite(h.c[0]) && Number.isFinite(h.c[1]), `Invalid coords on hub ${h.n}`);
  for (const pn of h.p || []) assert(pipeSet.has(pn), `Hub ${h.n} references unknown pipe ${pn}`);
}

// 3. Operator regex match check on active operators
for (const f of ctx.FIELDS) {
  for (const op of f.ops || []) {
    const matched = ctx.COMP.some((c) => c.re.test(op[2]));
    warn(matched, `Field ${f.n} operator "${op[2]}" (${op[0]}) didn't match any COMP.re`);
  }
}

// 4. Numeric reconciliation check (BPROD & COMPPROD vs OIL / GAS)
const KO = 20.08;
const KG = 1000 / 365;
const ip = (T, y) => {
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
for (const y of [1960, 1970, 1980, 1990, 2000, 2010, 2015, 2020, 2024, 2025]) {
  const natO = ip(ctx.OIL, y) * KO;
  const sumBO = Object.values(ctx.BPROD).reduce((s, b) => s + bAt(b.o, y), 0);
  assert(sumBO <= natO * 1.05, `Year ${y}: sum BPROD oil (${sumBO.toFixed(1)}) > 105% of OIL (${natO.toFixed(1)})`);
  const natG = ip(ctx.GAS, y) * KG;
  const sumBG = Object.values(ctx.BPROD).reduce((s, b) => s + bAt(b.g, y), 0);
  assert(sumBG <= natG * 1.05 + 0.2, `Year ${y}: sum BPROD gas (${sumBG.toFixed(1)}) > 105% of GAS (${natG.toFixed(1)})`);
  const sumCO = Object.values(ctx.COMPPROD).reduce((s, arr) => s + bAt(arr, y), 0);
  assert(sumCO <= ip(ctx.OIL, y) * 1.03, `Year ${y}: sum COMPPROD (${sumCO.toFixed(1)}) > 103% of OIL (${ip(ctx.OIL, y).toFixed(1)})`);
}

// 5. Chapters chronological order & highlights
const caps = ctx.CAPITULOS || ctx.window.CAPITULOS || [];
assert(caps.length === 8, `Expected 8 chapters, got ${caps.length}`);
const fotos = ctx.window.FOTOS || {};
const allTrails = [...caps, ...(ctx.TRAILS || []).filter((t) => !t.cap)];
for (const c of allTrails) {
  let prevY = -Infinity;
  for (const st of c.s || []) {
    assert(st.y >= prevY, `Trail/Chapter ${c.id} step "${st.t}" (${st.y}) goes backwards after ${prevY}`);
    prevY = st.y;
    if (st.hl) {
      for (const fn of st.hl.f || []) assert(fieldSet.has(fn), `${c.id} "${st.t}" hl.f unknown field: ${fn}`);
      for (const pn of st.hl.p || []) assert(pipeSet.has(pn), `${c.id} "${st.t}" hl.p unknown pipe: ${pn}`);
      for (const bn of st.hl.b || []) assert(basinSet.has(bn), `${c.id} "${st.t}" hl.b unknown basin: ${bn}`);
      for (const hn of st.hl.h || []) assert(hubSet.has(hn), `${c.id} "${st.t}" hl.h unknown hub: ${hn}`);
      for (const ln of st.hl.l || []) assert(lngSet.has(ln), `${c.id} "${st.t}" hl.l unknown lng: ${ln}`);
      for (const sn of st.hl.s || []) assert(seaSet.has(sn), `${c.id} "${st.t}" hl.s unknown sea: ${sn}`);
    }
    if (!c.cap) {
      assert(Boolean(fotos[`${c.id}:${st.t}`]), `Thematic trail ${c.id} step "${st.t}" missing mapped photo in fotos.js`);
    }
  }
}

// 6. REL countries in rel.json and TRADE flags
const relJson = JSON.parse(fs.readFileSync(path.join(OUT_DIR, "rel.json"), "utf8"));
const relCountries = new Set(Object.keys(relJson[""] || {}));
for (const r of ctx.REL) {
  for (const cn of r[0]) assert(relCountries.has(cn), `REL country "${cn}" missing in rel.json`);
}

const FLAG_CODES = {
  "Brasil": "br", "Argentina": "ar", "Angola": "ao", "Bolívia": "bo", "Chile": "cl",
  "Colômbia": "co", "Guiana": "gy", "Nigéria": "ng", "Noruega": "no", "Peru": "pe",
  "Portugal": "pt", "Paraguai": "py", "Catar": "qa", "Suriname": "sr",
  "Trinidad e Tobago": "tt", "Uruguai": "uy", "Venezuela": "ve", "China": "cn",
  "Estados Unidos": "us", "Espanha": "es", "Países Baixos": "nl", "Índia": "in",
  "Iraque": "iq", "Arábia Saudita": "sa", "Irã": "ir", "Argélia": "dz",
  "Rússia": "ru", "Reino Unido": "gb", "França": "fr", "Itália": "it",
  "Alemanha": "de", "Singapura": "sg", "Coreia do Sul": "kr", "Japão": "jp",
};
const localFlags = new Set(fs.readdirSync(path.join(OUT_DIR, "flags")).map((f) => f.replace(".svg", "")));
const russiaFlags = new Set(fs.readdirSync(RUSSIA_FLAGS).map((f) => f.replace(".svg", "")));
for (const tr of ctx.TRADE) {
  for (const bucket of ["oe", "oi", "ge", "gi"]) {
    for (const cn of Object.keys(tr[bucket] || {})) {
      if (cn === "Outros") continue;
      const cc = FLAG_CODES[cn];
      assert(Boolean(cc), `TRADE country "${cn}" missing FLAG_CODES mapping`);
      if (cc) assert(localFlags.has(cc) || russiaFlags.has(cc), `Missing SVG flag "${cc}.svg" for ${cn}`);
    }
  }
}

console.log(`Generated ${dataJsPath} (${(fs.statSync(dataJsPath).size / 1024).toFixed(1)} KB)`);
console.log(`Warnings (${warnings.length}):`, warnings.slice(0, 10));
if (errors.length) {
  console.error(`VALIDATION FAILED (${errors.length} errors):`);
  errors.forEach((e) => console.error(" -", e));
  process.exit(1);
}
console.log("ALL VALIDATIONS PASSED WITH 0 ERRORS.");
