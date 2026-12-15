#!/usr/bin/env node
// Petróleo por bacia (BPROD.o, 1997 em diante) a partir da produção oficial da ANP por estado e localização.
// Altera só a linha `const BPROD` e a série de Urucu em `const FPROD` de public/atlas-brasil/data.js (e o mesmo em out_stats.json).
// Rode DEPOIS de build_stats.mjs/assemble_and_validate.mjs, se algum dia forem rodados.
// Uso: node scripts/brasil-build/anp_bacias.mjs <pasta "Fontes de Dados"> [--check]
//
// O que é da ANP (exato, m³ -> kbpd): Recôncavo = BA terra (+ BA mar até 2006); Camamu-Almada = BA mar desde 2007;
//   Sergipe-Alagoas = SE + AL; Potiguar = RN + CE (inclui o Ceará em águas rasas); Solimões = AM; Parnaíba = MA;
//   e o total de Santos + Campos + Espírito Santo = ES + RJ + SP + PR mar + SC mar.
// O que é estimativa: a divisão desse total do Sudeste entre Santos, Campos e Espírito Santo (a ANP, neste arquivo,
//   dá o estado, não a bacia). Usa as proporções que o atlas já tinha, sem deixar Santos ou Campos abaixo da soma dos
//   campos desenhados neles; a soma das três fecha com a ANP.
// LGN (só por estado) e óleo de xisto (PR em terra) ficam numa linha própria, sem bacia. Nada é reescalado ao total do EI.
// 2026: média jan–out (último mês com produção no arquivo baixado em 15/12/2026).
// Gás: não muda. O arquivo da ANP é produção bruta (com reinjeção e queima); o atlas mostra gás comercializado.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.resolve(HERE, "../../public/atlas-brasil/data.js");
const STATS = path.join(HERE, "out_stats.json");
const src = process.argv[2];
const check = process.argv.includes("--check");
if (!src) { console.error('uso: node anp_bacias.mjs "<pasta Fontes de Dados>" [--check]'); process.exit(2); }

const MES = "JAN FEV MAR ABR MAI JUN JUL AGO SET OUT NOV DEZ".split(" ");
const Y0 = 1997, Y1 = 2026, MESES_2026 = 10;
const LINHA_SEM_BACIA = "LGN e xisto (sem divisão por bacia)";

function bacia(uf, loc, y) {
  switch (uf) {
    case "BAHIA": return loc === "MAR" && y >= 2007 ? "Camamu-Almada" : "Recôncavo";
    case "SERGIPE": case "ALAGOAS": return "Sergipe-Alagoas";
    case "RIO GRANDE DO NORTE": case "CEARÁ": return "Potiguar";
    case "AMAZONAS": return "Solimões";
    case "MARANHÃO": return "Parnaíba";
    case "ESPÍRITO SANTO": return loc === "MAR" ? "_sudeste" : "_esTerra";
    case "RIO DE JANEIRO": case "SÃO PAULO": if (loc === "MAR") return "_sudeste"; break;
    case "PARANÁ": case "SANTA CATARINA": return loc === "MAR" ? "_sudeste" : LINHA_SEM_BACIA;
  }
  throw new Error(`Sem regra para ${uf} ${loc}`);
}

const anp = {}; // ano -> chave -> kbpd
function ler(arquivo, chave) {
  const linhas = fs.readFileSync(path.join(src, "anp/producao", arquivo), "utf8").replace(/^﻿/, "").trim().split(/\r?\n/).slice(1);
  for (const l of linhas) {
    const r = l.split(";"), y = +r[0], m = MES.indexOf(r[1]);
    const v = Number(r[r.length - 1].replace(",", "."));
    if (!Number.isFinite(v) || m < 0) throw new Error(`Linha inválida em ${arquivo}: ${l}`);
    if (y < Y0 || y > Y1 || (y === 2026 && m >= MESES_2026) || v === 0) continue;
    const dias = y === 2026 ? 304 : new Date(y, 1, 29).getMonth() === 1 ? 366 : 365;
    const k = chave(r, y);
    (anp[y] ??= {})[k] = (anp[y][k] || 0) + (v * 6.28981) / dias / 1000;
  }
}
ler("producao-petroleo-m3.csv", (r, y) => bacia(r[3], r[5], y));
ler("producao-lgn-m3.csv", () => LINHA_SEM_BACIA);

const at = (A, y) => {
  if (!A || !A.length || y < A[0][0]) return 0;
  for (let i = 1; i < A.length; i++) if (y <= A[i][0]) {
    const [a, va] = A[i - 1], [b, vb] = A[i];
    return va + ((vb - va) * (y - a)) / (b - a);
  }
  return A[A.length - 1][1];
};
const r2 = (v) => Math.round(v * 100) / 100;

let txt = fs.readFileSync(DATA, "utf8");
const linha = (n) => {
  const m = txt.match(new RegExp(`^const ${n}=(.*);(?=\\r?$)`, "m"));
  if (!m) throw new Error(`const ${n} não encontrada`);
  return JSON.parse(m[1]);
};
const antes = linha("BPROD"), B = structuredClone(antes), F = linha("FPROD");
const fm = txt.match(/^const FIELDS=(.*);(?=\r?$)/m);
const FIELDS = new Function(`return ${fm[1]}`)();
const campos = (b, y) => FIELDS.filter((f) => f.b === b && f.t === "oil").reduce((s, f) => s + at(F[f.n], y), 0);

const novas = {};
for (let y = Y0; y <= Y1; y++) {
  const a = anp[y] || {}, t = {};
  for (const b of ["Recôncavo", "Camamu-Almada", "Sergipe-Alagoas", "Potiguar", "Solimões", "Parnaíba", LINHA_SEM_BACIA]) t[b] = a[b] || 0;
  const mar = a._sudeste || 0, terraES = a._esTerra || 0;
  const esMar = Math.min(Math.max(at(antes["Espírito Santo"].o, y) - terraES, 0), mar);
  const s = at(antes.Santos.o, y), c = at(antes.Campos.o, y);
  t["Espírito Santo"] = terraES + esMar;
  t.Santos = ((mar - esMar) * s) / (s + c);
  t.Campos = mar - esMar - t.Santos;
  const min = campos("Campos", y), max = mar - esMar - campos("Santos", y);
  if (min <= max) t.Campos = Math.min(Math.max(t.Campos, min), max);
  t.Santos = mar - esMar - t.Campos;
  for (const [b, v] of Object.entries(t)) (novas[b] ??= []).push([y, r2(v)]);
}
for (const [b, pts] of Object.entries(novas)) {
  const i = pts.findIndex(([, v]) => v > 0);
  const velhos = (B[b]?.o || []).filter(([y]) => y < Y0);
  const uteis = i < 0 ? [] : velhos.length ? pts : pts.slice(i);
  (B[b] ??= { o: [], g: [] }).o = [...velhos, ...uteis];
}

// Urucu é campo de gás no atlas (Mm³/d), mas a série guardada era de óleo (kbpd).
// Gás comercializado de Urucu = gás da bacia do Solimões menos Azulão (estimativa).
const URUCU = "Urucu (Rio Urucu / Leste)";
const anosU = [...new Set([...B["Solimões"].g, ...F["Azulão"]].map(([y]) => y))].sort((a, b) => a - b);
F[URUCU] = anosU.map((y) => [y, r2(Math.max(at(B["Solimões"].g, y) - at(F["Azulão"], y), 0))]);

const troca = (n, obj) => {
  txt = txt.replace(new RegExp(`^const ${n}=.*;(?=\\r?$)`, "m"), () => `const ${n}=${JSON.stringify(obj)};`);
};
const original = txt;
troca("BPROD", B);
troca("FPROD", F);

const OIL = linha("OIL");
console.log("ano   OIL    bacias   bacias/OIL  +LGN e xisto  /OIL");
for (const y of [1997, 2000, 2005, 2010, 2015, 2020, 2023, 2024, 2025, 2026]) {
  let bac = 0, lgn = 0;
  for (const [b, v] of Object.entries(B)) b === LINHA_SEM_BACIA ? (lgn = at(v.o, y)) : (bac += at(v.o, y));
  console.log(y, String(OIL[y]).padStart(6), bac.toFixed(1).padStart(7), ((100 * bac) / OIL[y]).toFixed(1).padStart(8) + "%", (bac + lgn).toFixed(1).padStart(10), ((100 * (bac + lgn)) / OIL[y]).toFixed(1).padStart(8) + "%");
}
if (check) {
  // tolerância de 0,05 por ponto: a divisão Santos/Campos parte das proporções já gravadas, então o arredondamento oscila
  const igual = (a, b) => a.length === b.length && a.every(([y, v], i) => y === b[i][0] && Math.abs(v - b[i][1]) <= 0.05);
  const ok = Object.keys(B).every((b) => antes[b] && igual(B[b].o, antes[b].o));
  console.log(ok ? "OK: data.js bate com a ANP" : "DIFERENTE: data.js não bate com a ANP");
  process.exit(ok ? 0 : 1);
}
fs.writeFileSync(DATA, txt);
const st = JSON.parse(fs.readFileSync(STATS, "utf8"));
for (const [b, v] of Object.entries(novas)) if (v.length) (st.BPROD[b] ??= { o: [], g: [] }).o = B[b].o;
st.FPROD[URUCU] = F[URUCU];
fs.writeFileSync(STATS, JSON.stringify(st, null, 2));
