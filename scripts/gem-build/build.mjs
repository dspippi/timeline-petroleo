// Aplica os dados do Global Energy Monitor (GOIT/GGIT) a PIPES, LNG e FLOW dos quatro atlas.
//
//   node scripts/gem-build/build.mjs <pasta com os 3 GeoJSON extraídos dos zips do GEM>   extrai gem.json e aplica
//   node scripts/gem-build/build.mjs                                                      só aplica o gem.json versionado
//
// Extraia os zips numa pasta nova, fora de "Fontes de Dados". Os GeoJSON não são versionados; gem.json é.
// O que muda em data.js: campo "gem" nos itens de PIPES e LNG, "L" dos dutos com tr:1 no mapa.mjs e
// "nv":"C" nos fluxos estimados (m:"e"). Nenhum valor de fluxo é alterado. É idempotente.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DUTOS, GNL } from "./mapa.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const out = path.join(here, "gem.json");
const ATLAS = Object.keys(DUTOS);
const num = (v) => { const x = parseFloat(String(v ?? "").replace(/,/g, "")); return Number.isFinite(x) && x > 0 ? x : null; };
const r1 = (x) => (x == null ? null : x >= 10 ? Math.round(x) : Math.round(x * 100) / 100);
const txt = (v) => { const s = String(v ?? "").trim(); return s && s !== "--" ? s : null; };
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null && v !== ""));
const owner = (s) => txt(s)?.replace(/(\d)\.0*%/g, "$1%") ?? null;

function simplify(line, eps = 0.008) {
  if (line.length < 3) return line;
  const keep = new Array(line.length).fill(false);
  keep[0] = keep[line.length - 1] = true;
  const st = [[0, line.length - 1]];
  while (st.length) {
    const [a, b] = st.pop();
    let md = 0, mi = -1;
    const [x1, y1] = line[a], [x2, y2] = line[b], dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy;
    for (let i = a + 1; i < b; i++) {
      const [x, y] = line[i];
      const t = L2 ? Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / L2)) : 0;
      const d = Math.hypot(x - x1 - t * dx, y - y1 - t * dy);
      if (d > md) { md = d; mi = i; }
    }
    if (md > eps) { keep[mi] = true; st.push([a, mi], [mi, b]); }
  }
  return line.filter((_, i) => keep[i]).map(([x, y]) => [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000]);
}
function merge(lines, tol = 0.01) { // emenda trechos que se tocam pelas pontas
  const ls = lines.map((l) => l.slice());
  const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < tol;
  for (let ok = true; ok;) {
    ok = false;
    for (let i = 0; i < ls.length && !ok; i++) for (let j = i + 1; j < ls.length && !ok; j++) {
      const a = ls[i], b = ls[j], A = a[a.length - 1], B = b[b.length - 1];
      let m = null;
      if (near(A, b[0])) m = a.concat(b.slice(1));
      else if (near(A, B)) m = a.concat(b.slice(0, -1).reverse());
      else if (near(a[0], B)) m = b.concat(a.slice(1));
      else if (near(a[0], b[0])) m = b.slice().reverse().concat(a.slice(1));
      if (m) { ls[i] = m; ls.splice(j, 1); ok = true; }
    }
  }
  return ls;
}
const linesOf = (g) => !g ? [] : g.type === "LineString" ? [g.coordinates] : g.type === "MultiLineString" ? g.coordinates
  : g.type === "GeometryCollection" ? g.geometries.flatMap(linesOf) : [];

function extract(dir) {
  const find = (re) => {
    const f = fs.readdirSync(dir).find((n) => re.test(n) && n.endsWith(".geojson"));
    if (!f) throw new Error(`GeoJSON ${re} não encontrado em ${dir}`);
    return JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")).features;
  };
  const oil = new Map(find(/GOIT/).map((f) => [f.properties.ProjectID, f]));
  const gas = new Map(find(/Gas-Pipelines/).map((f) => [f.properties.ProjectID, f]));
  const lng = find(/LNG-Terminals/);
  const res = { dutos: {}, gnl: {} };
  for (const a of ATLAS) {
    res.dutos[a] = {}; res.gnl[a] = {};
    for (const [n, m] of Object.entries(DUTOS[a])) {
      const g = { r: [] };
      if (m.p) g.p = 1;
      const L = [];
      for (const id of m.ids) {
        const f = gas.get(id) || oil.get(id);
        if (!f) throw new Error(`${a} / ${n}: ${id} não existe no GEM`);
        const p = f.properties, isGas = gas.has(id);
        const bcm = num(p["CapacityBcm/y"]), boe = num(p.CapacityBOEd);
        g.r.push(clean({
          id, n: txt(p.PipelineName), t: txt(p.SegmentName), s: txt(p.Status),
          cap: r1(isGas ? (bcm == null ? null : bcm * 1000 / 365) : (boe == null ? null : boe / 1000)),
          u: (isGas ? bcm : boe) == null ? null : isGas ? "Mm³/d" : "kbpd",
          km: r1(num(p.LengthMergedKm)), c: txt(p.CountriesOrAreas), o: owner(p.Owner), w: txt(p.Wiki),
        }));
        if (m.tr) {
          if (!/^(high|very high)/.test(p.RouteAccuracy || "")) throw new Error(`${a} / ${n}: traçado ${id} sem precisão alta`);
          L.push(...merge(linesOf(f.geometry)).map((l) => simplify(l)).filter((l) => l.length > 1));
        }
      }
      if (m.tr && L.length > 3) throw new Error(`${a} / ${n}: traçado do GEM em ${L.length} pedaços; revisar antes de usar`);
      if (m.tr && L.length) { g.tr = 1; g.L = L; }
      res.dutos[a][n] = g;
    }
    for (const [n, m] of Object.entries(GNL[a])) {
      const units = lng.map((f) => f.properties).filter((p) => m.nomes.includes(p.TerminalName) && p.FacilityType === m.tipo);
      if (!units.length) { console.warn(`aviso: ${a} / ${n}: nenhuma unidade no GEM`); continue; }
      const sum = {};
      for (const p of units) {
        const s = p.Status, v = num(p.CapacityinMtpa);
        if (v != null) sum[s] = Math.round(((sum[s] || 0) + v) * 100) / 100;
      }
      const uniq = (k) => [...new Set(units.map((p) => txt(p[k])).filter(Boolean))];
      res.gnl[a][n] = clean({
        n: uniq("TerminalName").join(" + "), mtpa: sum, c: uniq("Country/Area").join(", "),
        op: uniq("Operator").join("; "), o: uniq("Owner").join("; ").length > 200 ? "varia por unidade (ver GEM)" : owner(uniq("Owner").join("; ")), w: uniq("Wiki")[0],
      });
    }
  }
  fs.writeFileSync(out, JSON.stringify(res, null, 1) + "\n");
  return res;
}

// ---- edição textual de data.js (preserva a formatação de cada atlas) ----
function span(src, start) { // índice logo após o valor [..] ou {..} que começa em start
  let d = 0, q = null;
  for (let i = start; i < src.length; i++) {
    const c = src[i];
    if (q) { if (c === "\\") i++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; continue; }
    if (c === "[" || c === "{") d++;
    else if ((c === "]" || c === "}") && --d === 0) return i + 1;
  }
  throw new Error("valor sem fechamento");
}
function region(src, name) {
  const m = new RegExp(`^(?:const|var|let) ${name}\\s*=\\s*`, "m").exec(src);
  if (!m) throw new Error(`${name} não encontrado`);
  const a = m.index + m[0].length;
  return [a, span(src, a)];
}
function objects(src, a, b) { // objetos de primeiro nível de um array
  const res = [];
  let q = null;
  for (let i = a + 1; i < b - 1; i++) {
    const c = src[i];
    if (c === "/" && src[i + 1] === "/") { i = src.indexOf("\n", i); continue; }
    if (c === "/" && src[i + 1] === "*") { i = src.indexOf("*/", i) + 1; continue; }
    if (c === "{") { const e = span(src, i); res.push([i, e]); i = e - 1; }
  }
  return res;
}
const evalLit = (s) => Function(`"use strict";return (${s})`)();
function patchArray(src, name, byName) {
  const [a, b] = region(src, name);
  const objs = objects(src, a, b), seen = new Set();
  for (let k = objs.length - 1; k >= 0; k--) {
    const [s, e] = objs[k];
    let t = src.slice(s, e);
    const o = evalLit(t);
    const add = byName[o.n];
    let g = t.search(/,\s*"?gem"?\s*:\s*\{/);
    if (g >= 0) { const v = t.indexOf("{", g); t = t.slice(0, g) + t.slice(span(t, v)); }
    if (add) {
      seen.add(o.n);
      const { L, ...gem } = add;
      if (L) {
        const m = /"?\bL"?\s*:\s*\[/.exec(t);
        if (!m) throw new Error(`${o.n}: sem L`);
        const v = m.index + m[0].length - 1;
        t = t.slice(0, v) + JSON.stringify(L) + t.slice(span(t, v));
      }
      t = t.slice(0, -1).replace(/\s+$/, "") + `,"gem":${JSON.stringify(gem)}}`;
    }
    src = src.slice(0, s) + t + src.slice(e);
  }
  for (const n of Object.keys(byName)) if (!seen.has(n)) throw new Error(`${name}: "${n}" não está em data.js`);
  return src;
}
function patchFlow(src) {
  const [a, b] = region(src, "FLOW");
  let t = src.slice(a, b).replace(/,\s*"?nv"?\s*:\s*"C"/g, "");
  t = t.replace(/("?m"?\s*:\s*)(["'])e\2/g, '$1$2e$2,"nv":"C"');
  return src.slice(0, a) + t + src.slice(b);
}

const gem = process.argv[2] ? extract(path.resolve(process.argv[2])) : JSON.parse(fs.readFileSync(out, "utf8"));
for (const a of ATLAS) {
  const file = path.join(root, `public/atlas-${a}/data.js`);
  const before = fs.readFileSync(file, "utf8");
  let s = patchArray(before, "PIPES", gem.dutos[a]);
  s = patchArray(s, "LNG", gem.gnl[a]);
  s = patchFlow(s);
  if (s !== before) fs.writeFileSync(file, s);
  console.log(a, "dutos com GEM:", Object.keys(gem.dutos[a]).length, "| GNL com GEM:", Object.keys(gem.gnl[a]).length);
}
// fontes de traçado usadas pelos builds do Brasil, dos EUA e do Oriente Médio
for (const [a, rel, kind] of [["brasil", "scripts/brasil-build/pipes.json", "list"], ["eua", "scripts/eua-build/pipes.json", "list"], ["oriente-medio", "scripts/oriente-medio-build/dutos_geo.json", "dict"]]) {
  const file = path.join(root, rel);
  const before = fs.readFileSync(file, "utf8");
  let s = before;
  for (const [n, g] of Object.entries(gem.dutos[a])) {
    if (!g.L) continue;
    const key = kind === "dict" ? JSON.stringify(n) + ":" : null;
    let at = kind === "dict" ? s.indexOf(key) : s.indexOf(`"n":${JSON.stringify(n)}`);
    if (at < 0) { console.warn(`aviso: ${n} não está em ${rel}`); continue; }
    if (kind === "list") at = s.indexOf('"L":', at);
    const v = s.indexOf("[", at);
    s = s.slice(0, v) + JSON.stringify(g.L) + s.slice(span(s, v));
  }
  if (s !== before) fs.writeFileSync(file, s);
}
