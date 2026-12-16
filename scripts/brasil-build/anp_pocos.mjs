#!/usr/bin/env node
// Produção por bacia (BPROD) e por campo (FPROD) do Atlas do Brasil, a partir da produção por poço da ANP.
// Altera só as linhas `const BPROD` e `const FPROD` de public/atlas-brasil/data.js (e o mesmo em out_stats.json).
// Rode DEPOIS de build_stats.mjs/assemble_and_validate.mjs, se algum dia forem rodados.
// Uso: node scripts/brasil-build/anp_pocos.mjs "<pasta Fontes de Dados>" [--check]
//
// Petróleo (kbpd): óleo + condensado por poço, 1941 em diante. Fecha com o "petróleo" da ANP por estado (±0,1% desde 2006, ±0,6% antes).
//   LGN e óleo de xisto não estão nos poços: vêm de anp/producao (1997 em diante) e ficam em linha própria, sem bacia,
//   junto com o que a ANP atribui às bacias de Barreirinhas e do Paraná (menos de 0,1 kbpd). Nada é reescalado ao total do EI.
// Gás (Mm³/d), 2006 em diante: produção associada + não associada MENOS a injeção de gás. Queima e consumo próprio
//   não estão nos dados, então a soma fica acima do gás comercializado do EI. Antes de 2006 os valores antigos
//   (estimativas) ficam: a ANP por poço não traz o gás de 2003–2005 completo nem a injeção antes de 2003.
// 2026: média jan–set, o último mês presente nos arquivos de terra e de mar.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.resolve(HERE, "../../public/atlas-brasil/data.js");
const STATS = path.join(HERE, "out_stats.json");
const src = process.argv[2];
const check = process.argv.includes("--check");
const partes = (process.argv.find((a) => a.startsWith("--partes=")) || "--partes=oleo,gas").slice(9).split(",");
if (!src) { console.error('uso: node anp_pocos.mjs "<pasta Fontes de Dados>" [--check]'); process.exit(2); }

const MESES_2026 = 9, DIAS_2026 = 273, GAS_Y0 = 2006, LGN_Y0 = 1997;
const dias = (y) => (y === 2026 ? DIAS_2026 : new Date(y, 1, 29).getMonth() === 1 ? 366 : 365);
const SEM_BACIA = "LGN e xisto (sem divisão por bacia)";
const BACIA = {
  "Santos": "Santos", "Campos": "Campos", "Espírito Santo": "Espírito Santo", "Mucuri": "Espírito Santo",
  "Recôncavo": "Recôncavo", "Tucano Sul": "Recôncavo", "Sergipe": "Sergipe-Alagoas", "Alagoas": "Sergipe-Alagoas",
  "Potiguar": "Potiguar", "Ceará": "Potiguar", "Camamu": "Camamu-Almada", "Jequitinhonha": "Camamu-Almada",
  "Solimões": "Solimões", "Amazonas": "Solimões", "Parnaíba": "Parnaíba",
  "Barreirinhas": SEM_BACIA, "Paraná": SEM_BACIA,
};
// Campo do atlas -> [bacias da ANP, teste do nome do campo na ANP (em maiúsculas)]
const um = (...nomes) => (c) => nomes.includes(c);
const S = ["Santos"], C = ["Campos"], R = ["Recôncavo"], P = ["Potiguar"];
const CAMPOS = {
  "Tupi (Lula)": [S, um("TUPI", "LULA", "SUL DE TUPI", "SUL DE LULA", "ANC_TUPI", "ANC_LULA")],
  "Búzios": [S, um("BÚZIOS", "BÚZIOS_ECO")],
  "Mero (Libra)": [S, um("MERO", "ANC_MERO")],
  "Sapinhoá": [S, (c) => /^((SUDOESTE|NOROESTE|NORDESTE) DE )?SAPINHO[ÁA]$/.test(c)],
  "Atapu": [S, um("ATAPU", "ATAPU_ECO", "OESTE DE ATAPU", "ANC_NORTE_ATAPU")],
  "Sépia": [S, um("SÉPIA", "SÉPIA_ECO", "SÉPIA LESTE")],
  "Itapu": [S, um("ITAPU", "ITAPU_ECO")],
  "Berbigão / Sururu": [S, um("BERBIGÃO", "SURURU", "SUL DE BERBIGÃO", "NORTE DE BERBIGÃO")],
  "Bacalhau": [S, um("BACALHAU", "BACALHAU NORTE")],
  "Mexilhão": [S, um("MEXILHÃO")],
  "Merluza": [S, um("MERLUZA")],
  "Marlim": [C, um("MARLIM")],
  "Marlim Sul": [C, um("MARLIM SUL")],
  "Marlim Leste": [C, um("MARLIM LESTE")],
  "Roncador": [C, um("RONCADOR")],
  "Albacora": [C, um("ALBACORA")],
  "Albacora Leste": [C, um("ALBACORA LESTE")],
  "Barracuda / Caratinga": [C, um("BARRACUDA", "CARATINGA")],
  "Jubarte (Parque das Baleias)": [C, (c) => /^(JUBARTE|CACHALOTE|BALEIA (FRANCA|AZUL|ANÃ)|PIRAMBU|CAXAREU|ANC_JUBARTE_.*)$/.test(c)],
  "Garoupa": [C, um("GAROUPA")],
  "Enchova": [C, um("ENCHOVA")],
  "Namorado": [C, um("NAMORADO")],
  "Peregrino": [C, um("PEREGRINO")],
  "Frade": [C, um("FRADE")],
  "Polvo / Tubarão Martelo": [C, um("POLVO", "TUBARÃO MARTELO")],
  "Papa-Terra": [C, um("PAPA-TERRA")],
  "Golfinho": [["Espírito Santo"], um("GOLFINHO")],
  "Peroá / Cangoá": [["Espírito Santo"], um("PEROÁ", "CANGOÁ")],
  "Guaricema": [["Sergipe"], um("GUARICEMA")],
  "Carmópolis": [["Sergipe"], um("CARMÓPOLIS", "CARMÓPOLIS NOROESTE")],
  "Lobato": [R, um("LOBATO")],
  "Candeias": [R, um("CANDEIAS")],
  "Dom João": [R, um("DOM JOÃO", "DOM JOÃO MAR")],
  "Água Grande": [R, um("ÁGUA GRANDE")],
  "Manati": [["Camamu"], um("MANATI")],
  "Canto do Amaro": [P, um("CANTO DO AMARO")],
  "Fazenda Belém": [P, um("FAZENDA BELÉM", "FAZENDA BELÉM CE")],
  "Pescada / Arabaiana": [P, um("PESCADA", "ARABAIANA", "NORTE DE PESCADA")],
  "Urucu (Rio Urucu / Leste)": [["Solimões"], um("RIO URUCU", "LESTE DO URUCU")],
  "Azulão": [["Amazonas"], um("AZULÃO", "AZULÃO OESTE")],
  "Parque dos Gaviões (Gavião Real)": [["Parnaíba"], (c) => c.startsWith("GAVIÃO ")],
};

const split = (l) => {
  const o = []; let c = "", q = false;
  for (let i = 0; i < l.length; i++) {
    const ch = l[i];
    if (q) { if (ch === '"') { if (l[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
    else if (ch === '"') q = true;
    else if (ch === ",") { o.push(c); c = ""; }
    else c += ch;
  }
  o.push(c); return o;
};
const num = (s, onde) => {
  if (s === "") return 0;
  const v = Number(s.replace(/\./g, "").replace(",", "."));
  if (!Number.isFinite(v)) throw new Error(`Número inválido "${s}" em ${onde}`);
  return v;
};
const MESNOME = { jan: 1, fev: 2, mar: 3, abr: 4, mai: 5, jun: 6, jul: 7, ago: 8, set: 9, out: 10, nov: 11, dez: 12 };
const COL = ["Ano", "Mês/Ano", "Bacia", "Campo", "Produção de Óleo (m³)", "Produção de Condensado (m³)", "Produção de Gás Associado (Mm³)", "Produção de Gás Não Associado (Mm³)", "Injeção de Gás (Mm³)"];

// ano -> "bacia ANP|CAMPO" -> [óleo+condensado m³, gás mil m³, injeção mil m³]
const poco = {};
const raiz = path.join(src, "anp/producao-por-poco");
const arquivos = fs.readdirSync(raiz, { recursive: true }).filter((f) => /\.csv$/i.test(f)).sort();
for (const rel of arquivos) {
  const bytes = fs.readFileSync(path.join(raiz, rel));
  let T;
  try { T = new TextDecoder("utf-8", { fatal: true }).decode(bytes); } catch { T = bytes.toString("latin1"); }
  const L = T.replace(/^﻿/, "").split(/\r?\n/);
  const H = split(L[0]).map((s) => s.replace(/^\[|\]$/g, ""));
  const I = COL.map((c) => H.indexOf(c));
  if (I.some((x) => x < 0)) throw new Error(`Cabeçalho inesperado em ${rel}`);
  for (let i = 1; i < L.length; i++) {
    if (!L[i]) continue;
    let c = split(L[i]);
    if (c.length === 1) c = split(c[0]); // alguns arquivos trazem a linha inteira entre aspas
    if (c.length !== H.length) throw new Error(`${rel}:${i + 1} tem ${c.length} colunas`);
    const y = +c[I[0]], mt = c[I[1]].split("/")[0].toLowerCase(), m = MESNOME[mt] || +mt;
    if (!(m >= 1 && m <= 12) || !y) throw new Error(`${rel}:${i + 1} data inválida`);
    if (y === 2026 && m > MESES_2026) continue;
    const b = c[I[2]];
    if (!(b in BACIA)) throw new Error(`Bacia sem regra: ${b}`);
    const a = ((poco[y] ??= {})[b + "|" + c[I[3]].toUpperCase()] ??= [0, 0, 0]);
    a[0] += num(c[I[4]], rel) + num(c[I[5]], rel);
    a[1] += num(c[I[6]], rel) + num(c[I[7]], rel);
    a[2] += num(c[I[8]], rel);
  }
}
const anos = Object.keys(poco).map(Number).sort((a, b) => a - b);
const kbpd = (m3, y) => (m3 * 6.28981) / dias(y) / 1000;
const mm3d = (milm3, y) => milm3 / dias(y) / 1000;
const r2 = (v) => Math.round(v * 100) / 100;

const oleoB = {}, gasB = {}; // bacia do atlas -> ano -> valor
const soma = (o, k, y, v) => { (o[k] ??= {})[y] = (o[k][y] || 0) + v; };
for (const y of anos) for (const [k, [o, g, inj]] of Object.entries(poco[y])) {
  const b = BACIA[k.split("|")[0]];
  soma(oleoB, b, y, kbpd(o, y));
  if (y >= GAS_Y0) soma(gasB, b, y, mm3d(g - inj, y));
}
const MES3 = "JAN FEV MAR ABR MAI JUN JUL AGO SET OUT NOV DEZ".split(" ");
function porEstado(arquivo, filtro) {
  for (const l of fs.readFileSync(path.join(src, "anp/producao", arquivo), "utf8").trim().split(/\r?\n/).slice(1)) {
    const r = l.split(";"), y = +r[0];
    if (y < LGN_Y0 || y > 2026 || (y === 2026 && MES3.indexOf(r[1]) >= MESES_2026) || !filtro(r)) continue;
    soma(oleoB, SEM_BACIA, y, kbpd(Number(r[r.length - 1].replace(",", ".")), y));
  }
}
porEstado("producao-lgn-m3.csv", () => true);
porEstado("producao-petroleo-m3.csv", (r) => r[3] === "PARANÁ" && r[5] === "TERRA");

let txt = fs.readFileSync(DATA, "utf8");
const original = txt;
const re = (n) => new RegExp(`^const ${n}=(.*);(?=\\r?$)`, "m");
const linha = (n) => {
  const m = txt.match(re(n));
  if (!m) throw new Error(`const ${n} não encontrada`);
  return JSON.parse(m[1]);
};
const B = linha("BPROD"), F = linha("FPROD");
const FIELDS = new Function(`return ${txt.match(re("FIELDS"))[1]}`)();

// série anual do 1º ano com produção até 2026 (zeros depois do fim, para o campo não "continuar" produzindo)
const serie = (porAno) => {
  const out = [];
  let comecou = false;
  for (let y = anos[0]; y <= 2026; y++) {
    const v = r2(Math.max(porAno[y] || 0, 0));
    if (!comecou && v <= 0) continue;
    comecou = true;
    out.push([y, v]);
  }
  return out;
};
if (partes.includes("oleo")) {
  for (const b of new Set([...Object.values(BACIA)])) {
    const s = serie(oleoB[b] || {});
    const antes = (B[b]?.o || []).filter(([y]) => y < (s.length ? s[0][0] : 0));
    (B[b] ??= { o: [], g: [] }).o = [...antes, ...s];
  }
}
if (partes.includes("gas")) {
  for (const b of new Set(Object.values(BACIA))) {
    if (b === SEM_BACIA) continue;
    const s = [];
    for (let y = GAS_Y0; y <= 2026; y++) s.push([y, r2(Math.max(gasB[b]?.[y] || 0, 0))]);
    const antes = B[b].g.filter(([y]) => y < GAS_Y0);
    B[b].g = antes.length || s.some(([, v]) => v > 0) ? [...antes, ...s] : [];
  }
}
for (const f of FIELDS) {
  const regra = CAMPOS[f.n];
  if (!regra) continue;
  const gas = f.t === "gas";
  if (!partes.includes(gas ? "gas" : "oleo")) continue;
  const porAno = {};
  let achou = false;
  for (const y of anos) for (const [k, [o, g, inj]] of Object.entries(poco[y])) {
    const [b, c] = k.split("|");
    if (!regra[0].includes(b) || !regra[1](c)) continue;
    achou = true;
    if (!gas) porAno[y] = (porAno[y] || 0) + kbpd(o, y);
    else if (y >= GAS_Y0) porAno[y] = (porAno[y] || 0) + mm3d(g - inj, y);
  }
  if (!achou) throw new Error(`Campo sem dado na ANP: ${f.n}`);
  if (!gas) F[f.n] = serie(porAno);
  else {
    const antes = (F[f.n] || []).filter(([y]) => y < GAS_Y0);
    const s = [];
    for (let y = GAS_Y0; y <= 2026; y++) {
      const v = r2(Math.max(porAno[y] || 0, 0));
      if (!antes.length && !s.length && v <= 0) continue;
      s.push([y, v]);
    }
    F[f.n] = [...antes, ...s];
  }
}

const troca = (n, obj) => { txt = txt.replace(new RegExp(`^const ${n}=.*;(?=\\r?$)`, "m"), () => `const ${n}=${JSON.stringify(obj)};`); };
troca("BPROD", B);
troca("FPROD", F);

const at = (A, y) => {
  if (!A || !A.length || y < A[0][0]) return 0;
  for (let i = 1; i < A.length; i++) if (y <= A[i][0]) {
    const [a, va] = A[i - 1], [b, vb] = A[i];
    return va + ((vb - va) * (y - a)) / (b - a);
  }
  return A[A.length - 1][1];
};
const OIL = linha("OIL"), GAS = linha("GAS");
const pc = (a, b) => ((100 * a) / b).toFixed(1) + "%";
console.log("ano   óleo: bacias/EI  +LGN e xisto/EI   gás: bacias/EI");
for (const y of [1960, 1970, 1980, 1990, 2000, 2006, 2010, 2015, 2020, 2024, 2025, 2026]) {
  let bac = 0, sem = 0, g = 0;
  for (const [b, v] of Object.entries(B)) { if (b === SEM_BACIA) sem = at(v.o, y); else { bac += at(v.o, y); g += at(v.g, y); } }
  console.log(y, pc(bac, OIL[y]).padStart(13), pc(bac + sem, OIL[y]).padStart(14), pc(g, GAS[y]).padStart(16));
}
if (check) {
  const ok = txt === original;
  console.log(ok ? "OK: data.js bate com a ANP" : "DIFERENTE: data.js não bate com a ANP");
  process.exit(ok ? 0 : 1);
}
fs.writeFileSync(DATA, txt);
const st = JSON.parse(fs.readFileSync(STATS, "utf8"));
for (const [b, v] of Object.entries(B)) st.BPROD[b] = v;
for (const n of Object.keys(CAMPOS)) if (F[n]) st.FPROD[n] = F[n];
fs.writeFileSync(STATS, JSON.stringify(st, null, 2));
