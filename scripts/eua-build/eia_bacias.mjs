// Séries por bacia dos EUA com dados da EIA (BPROD em public/atlas-eua/data.js).
//
//   node scripts/eua-build/eia_bacias.mjs [--fontes "<pasta Fontes de Dados>"] [--check]
//
// - 7 regiões do Drilling Productivity Report (eia/producao-por-play): médias anuais 2007–2023,
//   2024 = média jan–jun (a planilha termina em jun/2024).
// - Golfo federal e Califórnia (petróleo e gás bruto) e North Slope (só petróleo):
//   séries anuais por estado/área (eia/producao-por-estado), até 2025.
// - Depois do último dado da EIA, o ponto é estimativa (nível C): último valor da EIA
//   multiplicado pela variação que a série anterior do atlas já trazia.
// - Fort Worth, East Texas / Gulf Coast, gás do North Slope e os anos anteriores à EIA não mudam.
// - Nada é reescalado para fechar com o total nacional.
//
// Os fatores da variação ficam em eia_bacias.base.json (pontos anteriores à troca), para o
// script dar sempre o mesmo resultado.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const XLSX = createRequire(import.meta.url)("xlsx");
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const arg = (n) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : null; };
const FONTES = arg("--fontes") || process.env.FONTES_DADOS || "B:/Google Drive/1-PROJETOS/Atlas Geopolítico da Energia/Fontes de Dados";
const check = process.argv.includes("--check");

const DATA = path.join(root, "public/atlas-eua/data.js");
const STATS = path.join(here, "out_stats.json");
const txt = fs.readFileSync(DATA, "utf8");
const m = txt.match(/^const BPROD=(.*);(\r?)$/m);
if (!m) throw new Error("linha const BPROD não encontrada");
const BPROD = JSON.parse(m[1]);

const REG = {
  "Apalaches (Marcellus / Utica)": "Appalachia",
  "Haynesville": "Haynesville",
  "Permian (Midland / Delaware)": "Permian",
  "Eagle Ford": "Eagle Ford",
  "Williston (Bakken)": "Bakken",
  "Anadarko / Mid-Continent": "Anadarko",
  "Denver–Julesburg / Niobrara": "Niobrara",
};
const MM3 = 28.3168; // m³ por mil pés cúbicos
const r2 = (v) => Math.round(v * 100) / 100;
const dt = (s) => new Date(Math.round((s - 25569) * 864e5));
const dias = (y) => (new Date(Date.UTC(y + 1, 0, 1)) - new Date(Date.UTC(y, 0, 1))) / 864e5;
const rowsOf = (file, sheet) => {
  const wb = XLSX.read(fs.readFileSync(path.join(FONTES, "eia", file)));
  if (!wb.Sheets[sheet]) throw new Error(`${file}: aba ${sheet} não encontrada`);
  return XLSX.utils.sheet_to_json(wb.Sheets[sheet], { header: 1, defval: null, raw: true });
};

const novo = {}; // bacia -> {o:{ano:valor}, g:{ano:valor}}
for (const [b, reg] of Object.entries(REG)) {
  const acc = {};
  for (const r of rowsOf("producao-por-play/dpr-data.xlsx", `${reg} Region`)) {
    if (typeof r[0] !== "number" || typeof r[4] !== "number" || typeof r[7] !== "number") continue;
    const d = dt(r[0]), y = d.getUTCFullYear(), n = new Date(Date.UTC(y, d.getUTCMonth() + 1, 0)).getUTCDate();
    const a = (acc[y] ??= { n: 0, o: 0, g: 0, m: 0 });
    a.n += n; a.o += r[4] * n; a.g += r[7] * n; a.m++;
  }
  novo[b] = { o: {}, g: {} };
  for (let y = 2007; y <= 2024; y++) {
    const a = acc[y];
    if (!a || a.m !== (y === 2024 ? 6 : 12)) throw new Error(`${reg} ${y}: ${a?.m ?? 0} meses`);
    novo[b].o[y] = r2(a.o / a.n / 1000);
    novo[b].g[y] = r2(a.g / a.n * MM3 / 1e6);
  }
}
const estado = (file, re, conv, de) => {
  const rows = rowsOf(`producao-por-estado/${file}`, "Data 1");
  const i = rows[2].findIndex((h) => h && re.test(h));
  if (i < 0) throw new Error(`${file}: coluna ${re} não encontrada`);
  const out = {};
  for (const r of rows.slice(3)) {
    if (typeof r[0] !== "number" || typeof r[i] !== "number") continue;
    const y = dt(r[0]).getUTCFullYear();
    if (y >= de && y <= 2025) out[y] = r2(conv(r[i], y));
  }
  for (let y = de; y <= 2025; y++) if (!(y in out)) throw new Error(`${file} ${re}: falta ${y}`);
  return out;
};
const OLEO = "PET_CRD_CRPDN_ADC_MBBL_A.xls", GAS = "NG_PROD_SUM_A_EPG0_FGW_MMCF_A.xls";
const kbpd = (v, y) => v / dias(y), mm3d = (v, y) => v * MM3 / dias(y) / 1000;
novo["Golfo do México (Offshore)"] = {
  o: estado(OLEO, /^Federal Offshore--Gulf of America Field Production/, kbpd, 1981),
  g: estado(GAS, /^Federal Offshore--Gulf of America Natural Gas Gross Withdrawals/, mm3d, 1997),
};
novo["North Slope (Alasca)"] = { o: estado(OLEO, /^Alaska North Slope Crude Oil Production/, kbpd, 1981) };
novo["Califórnia (San Joaquin / LA)"] = {
  o: estado(OLEO, /^California Field Production/, kbpd, 1981),
  g: estado(GAS, /^California Natural Gas Gross Withdrawals \(/, mm3d, 1967),
};

const BASE = path.join(here, "eia_bacias.base.json");
const at = (A, y) => {
  if (y < A[0][0]) return 0;
  for (let i = 1; i < A.length; i++) if (y <= A[i][0]) { const [a, va] = A[i - 1], [b, vb] = A[i]; return va + (vb - va) * (y - a) / (b - a); }
  return A[A.length - 1][1];
};
let base;
if (fs.existsSync(BASE)) base = JSON.parse(fs.readFileSync(BASE, "utf8"));
else {
  if (check) throw new Error("eia_bacias.base.json não existe");
  base = {};
  for (const [b, s] of Object.entries(novo)) for (const f of Object.keys(s)) {
    const ult = Math.max(...Object.keys(s[f]).map(Number));
    for (let y = ult + 1; y <= 2026; y++) ((base[b] ??= {})[f] ??= {})[y] = at(BPROD[b][f], y) / at(BPROD[b][f], ult);
  }
  fs.writeFileSync(BASE, JSON.stringify(base, null, 1) + "\n");
}

for (const [b, s] of Object.entries(novo)) for (const [f, anos] of Object.entries(s)) {
  const ys = Object.keys(anos).map(Number), de = Math.min(...ys), ult = Math.max(...ys);
  const antes = BPROD[b][f].filter((p) => p[0] < de);
  const serie = ys.sort((a, c) => a - c).map((y) => [y, anos[y]]);
  for (let y = ult + 1; y <= 2026; y++) serie.push([y, r2(anos[ult] * base[b][f][y])]);
  BPROD[b][f] = [...antes, ...serie];
}

const linha = `const BPROD=${JSON.stringify(BPROD)};${m[2]}`;
const saida = txt.replace(m[0], () => linha);
if (check) {
  if (saida !== txt) { console.error("DESATUALIZADO: BPROD difere das fontes da EIA"); process.exit(1); }
  console.log("OK: BPROD confere com as fontes da EIA");
} else {
  fs.writeFileSync(DATA, saida);
  if (fs.existsSync(STATS)) {
    const raw = fs.readFileSync(STATS, "utf8"), st = JSON.parse(raw);
    if (st.BPROD) {
      st.BPROD = BPROD;
      fs.writeFileSync(STATS, JSON.stringify(st, null, /^\{\r?\n/.test(raw) ? 2 : 0) + (raw.endsWith("\n") ? "\n" : ""));
    }
  }
  console.log("BPROD atualizado");
}
