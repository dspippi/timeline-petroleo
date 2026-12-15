// Gera public/atlas-oriente-medio/data.js e rel.json a partir de src.mjs, world_prod.json
// e das séries globais (preço, lista de países) do atlas do Brasil.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as S from "./src.mjs";
import * as SER from "./series.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const rd = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const OUT = path.join(ROOT, "public/atlas-oriente-medio");
const require = createRequire(import.meta.url);
const topojson = require(path.join(ROOT, "public/atlas-shared/vendor/topojson-client.min.js"));

const BR = new Function(rd("public/atlas-brasil/data.js") + ";return {PRICE,PR,GASP,GASPI,COUNTRIES}")();
const WP = JSON.parse(rd("public/atlas-shared/world_prod.json"));

// ---------- produção: óleo em kbpd e gás em Mm³/d (mesmas unidades do world_prod.json e do EI) ----------
const BCMD = 1000 / 365;
const EI = JSON.parse(rd("scripts/world-build/ei_prod.json"));
const r4 = (v) => Math.round(v * 1e4) / 1e4;
function serie(nome, k) {
  const d = WP.c[nome]?.[k];
  if (!d) return null;
  const o = {};
  d[1].forEach((v, i) => { if (v != null) o[d[0] + i] = r4(v); });
  return o;
}
function denso(pts) { // interpola pontos esparsos ano a ano
  const o = {};
  for (let i = 1; i < pts.length; i++) {
    const [a, va] = pts[i - 1], [b, vb] = pts[i];
    for (let y = a; y <= b; y++) o[y] = r4(va + (vb - va) * (y - a) / (b - a));
  }
  return o;
}
// Omã e Bahrein: direto do EI 2026 (barris/dia; gás em bcm x 1000/365), mais o 2026 estimado de PROD_EXTRA
function eiPais(nomeEI, k, extra) {
  const src = EI[k === "o" ? "oil" : "gas"][nomeEI];
  if (!src) return null;
  const o = {};
  for (const [y, v] of Object.entries(src)) if (v > 0) o[+y] = r4(k === "o" ? v : v * BCMD);
  for (const [y, v] of extra || []) o[y] = v;
  return o;
}
const prod = {};
for (const p of S.PAISES) {
  const x = S.PROD_EXTRA[p.k], nEI = { om: "Oman", bh: "Bahrain" }[p.k];
  if (x) {
    prod[p.k] = { o: eiPais(nEI, "o", x.o) || denso(x.o), g: eiPais(nEI, "g", x.g) || denso(x.g), est: !EI.oil[nEI] };
  } else prod[p.k] = { o: serie(p.n, "o"), g: serie(p.n, "g"), est: false };
  if (!prod[p.k].o || !prod[p.k].g) throw new Error("sem série de produção: " + p.n);
}
// Petróleo de 2026: projeção do EIA STEO por país (ver src.mjs); o total da região é a soma
for (const [k, v] of Object.entries(S.PROJ_STEO_2026)) prod[k].o[2026] = v;
// Gás do Catar em 2026: sem valor (a estimativa era anterior à guerra e o EIA STEO não traz gás por país); sem ele não há total do Golfo
delete prod.qa.g[2026];
const soma = (k) => {
  const o = {};
  const n = {};
  for (const p of S.PAISES) for (const [y, v] of Object.entries(prod[p.k][k])) { o[y] = r4((o[y] || 0) + v); n[y] = (n[y] || 0) + 1; }
  for (const y of Object.keys(o)) if (+y >= 2025 && n[y] < S.PAISES.length) delete o[y]; // 2025 em diante só com os oito países
  return o;
};
// Sem preenchimento: ano sem valor do país fica sem valor (não repete o ano anterior). A soma da região só existe nos anos em que os oito países têm valor.
prod[""] = { o: soma("o"), g: soma("g") };

// ---------- entidades no formato do motor ----------
const nomePais = {
  ...Object.fromEntries(S.PAISES.map((p) => [p.k, p.n])),
  ...(S.PAISES_EXTRA || {}),
};
const FIELDS = S.CAMPOS.map(([n, t, k, lon, lat, dy, y, d, ops, extra]) => ({
  n,
  t,
  b: nomePais[k],
  k,
  c: [lon, lat],
  y,
  dy,
  d: `${d} · ${nomePais[k]}`,
  note: [`**${n}** (${nomePais[k]}): ${d}. Descoberta em ${dy}; ${extra?.st === "und" ? "ainda não desenvolvido" : extra?.st === "dev" ? `início previsto ≈ ${y}` : `produção a partir de ${y}`}.`],
  ops,
  ...(extra || {}),
}));
const dutosGeoPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "dutos_geo.json");
const dutosGeo = fs.existsSync(dutosGeoPath) ? JSON.parse(fs.readFileSync(dutosGeoPath, "utf8")) : {};
// deslocamento lateral (px) para dutos que compartilham o mesmo corredor
const PIPE_OFF = {
  "Kirkuk – Haifa (IPC)": -2,
  "Kirkuk – Trípoli (IPC)": 0,
  "Kirkuk – Baniyas": 2,
  "Petroline (Leste–Oeste)": -1.8,
  "Master Gas System (Shedgum – Yanbu)": 1.8,
  "Duto de LGN Shedgum – Yanbu": 3.6,
  "IPSA (Iraque–Arábia Saudita)": -3.4,
  "Poliduto Abadan – Ahvaz – Teerã": 2.2,
  "Poliduto Dhahran – Riad": -2.4,
  "Poliduto Yanbu – Medina – Jeddah": 2.0,
};
// Ligações das pontas aos campos e terminais: o trajeto original fica intacto; só se acrescenta o trecho final.
// ini/fim: ponto antes/depois do trecho [seg]; ramal: trecho novo (só em dutos com vários trechos).
const LIGACOES = {
  "Kirkuk – Trípoli (IPC)": [{ ini: [44.35, 35.55] }], // Kirkuk
  "Kirkuk – Baniyas": [{ ini: [44.35, 35.55] }], // Kirkuk
  "Curdistão Iraquiano – Fishkhabur (KRI)": [{ ini: [44.12, 35.98] }], // Khurmala
  "Tapline (Trans-Arabian)": [{ fim: [35.34, 33.49] }], // Zahrani
  "Sistema Kharg (Khuzistão–Ilha de Kharg)": [
    { ini: [48.7, 31.35] }, // Ahvaz
    { seg: 1, fim: [50.417, 29.901] }, // ramal de Gachsaran até o tronco, em Goreh
    { ramal: [[49.83, 30.7], [49.897, 30.516]] }, // Agha Jari
  ],
  "Oleoduto Estratégico (Iraque Norte–Sul)": [
    { seg: 1, fim: [48.8, 29.8] }, // Al Faw
    { ramal: [[47.35, 30.2], [47.315, 30.497], [47.352, 30.554]] }, // Rumaila
  ],
  "IPSA (Iraque–Arábia Saudita)": [{ ini: [47.7, 30.4] }], // Zubair
  "SUMED (Suez–Mediterrâneo)": [{ fim: [29.68, 31.05] }], // Sidi Kerir
  "Petroline (Leste–Oeste)": [{ fim: [38.06, 24.09] }], // Yanbu
  "Master Gas System (Shedgum – Yanbu)": [{ fim: [38.06, 24.09] }], // Yanbu
};
function ligar(nome, L) {
  if (!LIGACOES[nome]) return L;
  const multi = typeof L[0][0] !== "number";
  const segs = (multi ? L : [L]).map((t) => [...t]);
  for (const { seg = 0, ini, fim, ramal } of LIGACOES[nome]) {
    if (ramal) segs.push(ramal);
    if (ini) segs[seg].unshift(ini);
    if (fim) segs[seg].push(fim);
  }
  return multi || segs.length > 1 ? segs : segs[0];
}
const PIPES = S.DUTOS.map((d) => ({
  ...d,
  L: ligar(d.n, dutosGeo[d.n] || d.L),
  ...(PIPE_OFF[d.n] ? { off: PIPE_OFF[d.n] } : {}),
}));

// Catmull-Rom centrípeta para suavizar rotas marítimas sem perder precisão nos estreitos
// trecho repetido em outra rota reaproveita a mesma curva, para as linhas coincidirem exatamente
const CURVAS = new Map();
function suavizarRota(pts, sub = 3) {
  if (!pts || pts.length < 3) return pts;
  const r2 = (v) => Math.round(v * 100) / 100;
  const out = [[r2(pts[0][0]), r2(pts[0][1])]];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const segLen = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    // em estreitos curtos (< 1.5°), mantém 1 subdivisão para não desviar sobre a terra
    const steps = segLen < 1.5 ? 1 : segLen < 4 ? 2 : sub;
    const chave = p1 + "|" + p2, ini = out.length;
    if (CURVAS.has(chave)) { out.push(...CURVAS.get(chave)); continue; }
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, t2 = t * t, t3 = t2 * t;
      const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      out.push([r2(x), r2(y)]);
    }
    CURVAS.set(chave, out.slice(ini));
  }
  return out;
}
// uma faixa por produto (line-offset em px): no máximo três linhas lado a lado em cada corredor
const SEA_OFF = { oil: -3, gas: 0, ref: 3 };
const SEA = S.ROTAS.map((r) => ({
  ...r,
  L: suavizarRota(r.L, 3),
  off: SEA_OFF[r.t] ?? 0,
}));
const HUBS = S.HUBS.map(([n, lon, lat, t, k, y, d, extra]) => ({
  n,
  c: [lon, lat],
  t,
  k,
  y,
  p: extra?.p || extra?.pipes || [],
  d,
  ...(extra || {}),
}));
const LNG = S.GNL.map((row) => {
  if (row.length >= 8) {
    const [n, lon, lat, y, k, cap, op, d, extra] = row;
    return { n, c: [lon, lat], y, cap, k, op, d, ...(extra || {}) };
  }
  const [n, lon, lat, y, k, d] = row;
  return { n, c: [lon, lat], y, cap: "", k, op: [[y, null, k]], d };
});
const COMP = S.EMPRESAS.map(([k, n, rx, sc, tp, pz, s, t]) => ({ k, n, rx, sc, tp, pz, s, t: [t] }));
const CITIES = S.CIDADES.map(([n, lon, lat]) => ({ n, c: [lon, lat], f: 1299, t: 1, h: [] }));
// "bacias" = países, para o gráfico empilhado (sem geometria: nada é desenhado no mapa)
const BASINS = S.PAISES.map((p) => ({ n: p.n, y: +Object.keys(prod[p.k].o)[0], grp: "Golfo", l: [p.v[0], p.v[1]], d: "" }));
const BPROD = Object.fromEntries(S.PAISES.map((p) => [p.n, {
  o: Object.entries(prod[p.k].o).map(([y, v]) => [+y, r4(v)]),
  g: Object.entries(prod[p.k].g).map(([y, v]) => [+y, r4(v)]),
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
  2003: "PO.W", 2016: "OM.W", 2017: "P.B", 2019: "OM.B", 2023: "PM.W", 2025: "PM.B", 2026: "POGM.W",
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
const areasPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "areas.json");
const areasGeo = fs.existsSync(areasPath) ? JSON.parse(fs.readFileSync(areasPath, "utf8")) : {};
const AREAS = S.AREAS.map(({ p, suave, iso, ...a }) => ({
  ...a,
  geo: areasGeo[a.n] || { type: "Polygon", coordinates: [horario(p)] },
}));

// ---------- validação ----------
const erros = [];
for (const f of FIELDS) {
  if (!nomePais[f.k]) erros.push(`país desconhecido em ${f.n}: ${f.k}`);
  for (const o of f.ops) {
    if (!S.REGIMES[o[3]]) erros.push(`regime desconhecido em ${f.n}: ${o[3]}`);
    if (!COMP.some((c) => new RegExp(c.rx, "i").test(o[2]))) console.warn(`aviso: operador sem empresa (${f.n}): ${o[2]}`);
  }
}
for (const k of ["", ...S.PAISES.map((p) => p.k)]) {
  if (!S.LIDERES[k] || !S.REGL[k]) erros.push("faltam governantes/regimes: " + (k || "região"));
}
for (const h of HUBS) {
  for (const pn of h.p || []) if (!PIPES.some((p) => p.n === pn)) erros.push(`hub ${h.n} referencia duto (p) inexistente: ${pn}`);
  for (const pn of h.pipes || []) if (!PIPES.some((p) => p.n === pn)) erros.push(`hub ${h.n} referencia duto (pipes) inexistente: ${pn}`);
  for (const sn of h.sea || []) if (!SEA.some((r) => r.n === sn)) erros.push(`hub ${h.n} referencia rota inexistente: ${sn}`);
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
// ---------- séries de campos, dutos, empresas, comércio e câmbio ----------
const fAt = (A, y) => {
  if (!A || !A.length || y < A[0][0]) return 0;
  for (let i = 1; i < A.length; i++) if (y <= A[i][0]) {
    const [a, va] = A[i - 1], [b, vb] = A[i];
    return va + (vb - va) * (y - a) / (b - a);
  }
  return A[A.length - 1][1];
};

// Reconcilia FPROD para que a soma dos campos de cada país nunca ultrapasse o total nacional
const FPROD = structuredClone(SER.FPROD);
for (const f of FIELDS) {
  if (f.st !== "und" && f.st !== "dev" && !FPROD[f.n]) erros.push(`campo sem FPROD: ${f.n}`);
}
for (const p of S.PAISES) {
  for (const [kind, mult] of [["oil", 1], ["gas", 1]]) {
    const fs = FIELDS.filter((f) => f.k === p.k && f.t === kind && FPROD[f.n]);
    if (!fs.length) continue;
    const natMap = prod[p.k][kind === "oil" ? "o" : "g"];
    for (let y = 1912; y <= 2026; y++) {
      const nat = (natMap[y] || 0) * mult;
      const sum = fs.reduce((s, f) => s + fAt(FPROD[f.n], y), 0);
      if (sum > nat * 1.005 && sum > 0.5) {
        const fac = nat / sum;
        for (const f of fs) {
          const arr = FPROD[f.n];
          const hit = arr.find((pt) => pt[0] === y);
          if (hit) hit[1] = r4(hit[1] * fac);
          else if (y > arr[0][0] && y < arr[arr.length - 1][0]) {
            arr.push([y, r4(fAt(arr, y) * fac)]);
            arr.sort((a, b) => a[0] - b[0]);
          }
        }
      }
    }
  }
}

for (const fn of Object.keys(SER.FLOW)) {
  if (!PIPES.some((p) => p.n === fn)) erros.push(`FLOW sem duto correspondente: ${fn}`);
}

// Empresas por país (óleo em kbpd, gás em Mm³/d) e soma regional
const COMPPRODS = { "": {} };
const COMPPRODS_G = { "": {} };
const accReg = (dst, k, y, v) => {
  if (!dst[k]) dst[k] = {};
  dst[k][y] = r4((dst[k][y] || 0) + v);
};
const regO = {}, regG = {};
for (const p of S.PAISES) {
  const co = {}, cg = {};
  for (const [ys, val] of Object.entries(prod[p.k].o)) {
    const y = +ys;
    const sh = SER.companyShare(p.k, y, "o");
    for (const [ck, w] of Object.entries(sh)) {
      if (w <= 0) continue;
      const v = r4(val * w);
      if (v <= 0) continue;
      (co[ck] = co[ck] || []).push([y, v]);
      accReg(regO, ck, y, v);
    }
  }
  for (const [ys, val] of Object.entries(prod[p.k].g)) {
    const y = +ys;
    const sh = SER.companyShare(p.k, y, "g");
    for (const [ck, w] of Object.entries(sh)) {
      if (w <= 0) continue;
      const v = r4(val * w);
      if (v <= 0) continue;
      (cg[ck] = cg[ck] || []).push([y, v]);
      accReg(regG, ck, y, v);
    }
  }
  COMPPRODS[p.k] = co;
  COMPPRODS_G[p.k] = cg;
}
for (const [ck, ym] of Object.entries(regO)) {
  COMPPRODS[""][ck] = Object.keys(ym).map(Number).sort((a, b) => a - b).map((y) => [y, ym[y]]);
}
for (const [ck, ym] of Object.entries(regG)) {
  COMPPRODS_G[""][ck] = Object.keys(ym).map(Number).sort((a, b) => a - b).map((y) => [y, ym[y]]);
}

// Comércio total (TTOTS) derivado de TRADES (exportações listadas + pequeno residual não discriminado quando aplicável)
const TTOTS = {};
for (const [fk, rows] of Object.entries(SER.TRADES)) {
  const to = {}, tg = {};
  for (const r of rows) {
    if (r.oe) {
      const s = Object.values(r.oe).reduce((a, b) => a + b, 0);
      const nat = prod[fk]?.o[r.y] || 0;
      const mult = fk === "" ? 1.09 : (fk === "bh" ? 1.04 : 1.06);
      to[r.y] = Math.round(fk === "bh" ? s * mult : Math.min(nat || s * mult, s * mult));
    }
    if (r.ge) {
      const s = Object.values(r.ge).reduce((a, b) => a + b, 0);
      const nat = (prod[fk]?.g[r.y] || 0) / BCMD; // exportações de gás seguem em bcm/ano
      tg[r.y] = r4(Math.min(nat || s * 1.04, s * 1.04));
    }
  }
  TTOTS[fk] = { o: to, g: tg };
}
// C5: o total nacional de exportação de petróleo bruto vem do OPEP (ASB 2026, Table 5.2, 1980–2025; asb_extrai.mjs), não da soma dos parceiros.
// Os parceiros (UN Comtrade) passam a ser a divisão desse total: se somarem mais, são reduzidos na mesma proporção; a diferença é "outros/não informado".
{
  const ASB = JSON.parse(rd("scripts/oriente-medio-build/asb_exporta.json")).kbpd;
  const paises = Object.keys(ASB);
  for (const k of paises) for (const [y, v] of Object.entries(ASB[k])) TTOTS[k].o[y] = v;
  for (let y = 1980; y <= 2025; y++) { // visão Região = soma dos países (+ Bahrein, estimativa à parte)
    TTOTS[""].o[y] = paises.reduce((s, k) => s + (ASB[k][y] || 0), 0) + (TTOTS.bh?.o[y] || 0);
  }
  for (const [fk, rows] of Object.entries(SER.TRADES)) for (const r of rows) {
    const T = TTOTS[fk]?.o[r.y];
    if (!r.oe || !T || r.y < 1980 || r.y > 2025) continue;
    const s = Object.values(r.oe).reduce((a, b) => a + b, 0);
    if (s > T) for (const n of Object.keys(r.oe)) r.oe[n] = Math.floor((r.oe[n] * T) / s);
  }
}

// Valida países de TRADES contra public/atlas-shared/flags.js
const flagsJs = rd("public/atlas-shared/flags.js");
const flagKeys = new Set([...flagsJs.matchAll(/"([^"]+)":\s*"[a-z]{2}"/g)].map((m) => m[1]));
for (const [fk, rows] of Object.entries(SER.TRADES)) {
  for (const r of rows) {
    for (const dir of ["oe", "ge", "oi", "gi"]) {
      for (const nm of Object.keys(r[dir] || {})) {
        if (!flagKeys.has(nm)) erros.push(`TRADES[${fk}][${r.y}].${dir}: país "${nm}" ausente de flags.js`);
      }
    }
  }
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
  c("FIELDS", FIELDS), c("PIPES", PIPES), c("HUBS", HUBS), c("LNG", LNG), c("SEA", SEA),
  c("COMP", COMP), "COMP.forEach(x=>x.re=new RegExp(x.rx,\"i\"));",
  c("COMPPRODS", COMPPRODS), c("COMPPRODS_G", COMPPRODS_G),
  "const COMPPROD=COMPPRODS[FOCO]||{},COMPPRODG=COMPPRODS_G[FOCO]||{};",
  c("BASINS", BASINS), c("BPROD", BPROD), c("CITIES", CITIES), c("AREAS", AREAS),
  c("REL", S.RELACOES), c("GLOSS", S.GLOSSARIO), c("ERAS", S.ERAS), c("EVENTS", EVENTS), c("EVTAG", EVTAG), c("WMK_EV", WMK_EV),
  c("DISC", DISC), "const DISC_EST={};",
  c("FPROD", FPROD), c("FLOW", SER.FLOW),
  c("TRADES", SER.TRADES), c("TTOTS", TTOTS), c("TSRCS", SER.TSRCS),
  "const TRADE=TRADES[FOCO]||[],TTOT=TTOTS[FOCO]||{o:{},g:{}},TSRC=TSRCS[FOCO]||TSRCS['']||[],EXP=[],TRAILS=[],READ=[],BIOFUELS={};",
  c("FXS", SER.FXS), c("FX_UNITS", SER.FX_UNITS),
  "const FX=FXS[FOCO]||{},FX_UNIT=FX_UNITS[FOCO]||\"\";",
  c("PRICE", BR.PRICE), c("PR", BR.PR), c("GASP", BR.GASP), c("GASPI", BR.GASPI), c("COUNTRIES", BR.COUNTRIES.map((x) => (LABEL_POS[x[0]] ? [x[0], LABEL_POS[x[0]], x[2]] : x))),
].join("\n") + "\n";

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "data.js"), js);
fs.writeFileSync(path.join(OUT, "rel.json"), JSON.stringify({ "": rel }));
console.log(`data.js ${(js.length / 1024).toFixed(0)} KB · ${FIELDS.length} campos · ${PIPES.length} dutos`);
console.log("Região, 2026 (est.):", prod[""].o[2026] == null ? "sem total de óleo (falta país)" : Math.round(prod[""].o[2026]) + " kbpd de óleo;", prod[""].g[2026] == null ? "sem total de gás (Catar sem valor)" : Math.round(prod[""].g[2026]) + " Mm³/d de gás");
