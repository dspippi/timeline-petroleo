// Lê o CSV do OPEC Annual Statistical Bulletin 2026 (Table 5.2, exportações de petróleo bruto, kbpd, 1980–2025) e grava asb_exporta.json.
// Uso: node scripts/oriente-medio-build/asb_extrai.mjs [caminho do CSV]   (o CSV usa ponto como separador de milhar: 9.223 = 9223)
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url));
const csv = process.argv[2] || path.join(here, "..", "..", "..", "Exportações de petróleo bruto no Golfo, 1980–2025 (kbpd) - Exportações kbpd.csv");
const L = fs.readFileSync(csv, "utf8").replace(/^\uFEFF/, "").split(/\r?\n/);
const K = ["sa", "ir", "iq", "kw", "ae", "qa", "om"], out = {}; K.forEach(k => out[k] = {});
for (const l of L) { const c = l.split(","); if (!/^\d{4}$/.test(c[0])) continue; K.forEach((k, i) => { const v = Number(String(c[i + 1]).replace(/\./g, "")); if (v > 0) out[k][c[0]] = v; }); }
fs.writeFileSync(path.join(here, "asb_exporta.json"), JSON.stringify({ fonte: "OPEC, Annual Statistical Bulletin 2026, Table 5.2 (World crude oil exports by country, 1.000 b/d); pode incluir condensado de campo e volumes em trânsito", kbpd: out }));
console.log(K.map(k => k + ":" + Object.keys(out[k]).length).join(" "), "| SA 2023/2024:", out.sa[2023], out.sa[2024]);
