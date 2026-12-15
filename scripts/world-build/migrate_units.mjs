// Migração de unidades dos atlas de país (decisão D1): OIL/OILT/COMPPROD passam de Mt/ano para kbpd e GAS/GAST/COMPPRODG de bcm/ano para Mm³/d.
// Uso: node scripts/world-build/migrate_units.mjs brasil|eua|russia   (idempotente: se OIL já está em kbpd, não faz nada)
// 1965+ (petróleo) e 1970+ (gás): valores do EI 2026 (scripts/world-build/ei_prod.json). Antes: valor antigo x 20,08 (Mt -> kbpd) ou x 1000/365 (bcm -> Mm³/d).
// 2026: variação do valor antigo sobre 2025 aplicada ao 2025 do EI (projeção; ver "2026" em fontes.js).
// Atualiza public/atlas-<a>/data.js e, quando existe, scripts/<a>-build/out_stats.json.
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const EI = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/world-build/ei_prod.json"), "utf8"));
const atlas = process.argv[2]; const KO = 20.08, BC = 1000 / 365;
const ei = (k, n, y) => { const v = EI[k][n]?.[String(y)]; return typeof v === "number" && v !== 0 ? v : null; };
const r1 = v => v == null ? null : Math.abs(v) < 100 ? +v.toFixed(3) : +v.toFixed(1), r2 = v => v == null ? null : +v.toFixed(2);
const P = { oil: { brasil: "Brazil", eua: "US", russia: "Russian Federation" }, bio: { brasil: "Brazil", eua: "US" } };
function series(old, kind, nm, opts = {}) { // old: {ano: valor}; kind oil|gas
  const f = kind === "oil" ? KO : BC, ek = kind === "oil" ? "oil" : "gas", y1 = kind === "oil" ? 1965 : 1970, rd = kind === "oil" ? r1 : r2;
  const out = {}, ys = Object.keys(old).map(Number).sort((a, b) => a - b);
  const alt = opts.alt || (() => null); // fonte alternativa por ano (URSS etc.)
  for (const y of ys) {
    let v = null;
    if (y <= 2025) {
      const e = alt(y), e2 = nm && y >= y1 ? ei(ek, nm, y) : null; const eiv = e != null ? e : (e2 == null ? null : e2 * (kind === "gas" ? BC : 1));
      v = eiv != null && !isNaN(eiv) ? eiv : old[y] * f;
    } else if (opts.v2026 != null) v = opts.v2026;
    else { const a = old[2025], b = old[y]; const base = out[2025]; v = (a && base != null) ? base * b / a : old[y] * f; }
    out[y] = rd(v);
  }
  return out;
}
const conv = (cp, f, rd) => Object.fromEntries(Object.entries(cp).map(([k, a]) => [k, a.map(([y, v]) => [y, rd(v * f)])]));
function migrate(S) { // S: objeto com OIL, GAS, ...; devolve novo
  const N = { ...S };
  if (S.OIL[2024] > 1000) return null; // já migrado
  const cis = (k, y) => ei(k, "Total CIS", y);
  if (atlas === "brasil") {
    N.OIL = series(S.OIL, "oil", P.oil.brasil, { v2026: 4268 });
    N.GAS = series(S.GAS, "gas", "Brazil", { v2026: r2(28.5 * BC) });
    N.BIOFUELS = { ...S.BIOFUELS }; for (let y = 1990; y <= 2025; y++) { const v = ei("bio", "Brazil", y); if (v != null) N.BIOFUELS[y] = r2(v); }
  } else if (atlas === "eua") {
    N.OIL = series(S.OIL, "oil", "US"); N.GAS = series(S.GAS, "gas", "US");
    const b = { ...S.BIOFUELS }; const a25 = ei("bio", "US", 2025);
    for (let y = 1990; y <= 2025; y++) { const v = ei("bio", "US", y); if (v != null) b[y] = r2(v); }
    if (S.BIOFUELS[2026] != null) b[2026] = r2(a25 * S.BIOFUELS[2026] / S.BIOFUELS[2025]);
    N.BIOFUELS = b;
    N.COMPPRODG = conv(S.COMPPRODG, BC, r2);
  } else if (atlas === "russia") {
    N.OIL = series(S.OIL, "oil", "Russian Federation"); N.GAS = series(S.GAS, "gas", "Russian Federation");
    N.OILT = series(S.OILT, "oil", "USSR", { alt: y => y >= 1985 && y <= 1991 ? cis("oil", y) : null });
    N.GAST = series(S.GAST, "gas", "USSR", { alt: y => y >= 1985 && y <= 1991 ? (cis("gas", y) == null ? null : cis("gas", y) * BC) : null });
  }
  N.COMPPROD = conv(S.COMPPROD, KO, r1);
  return N;
}
const dj = path.join(ROOT, `public/atlas-${atlas}/data.js`);
let src = fs.readFileSync(dj, "utf8");
const get = n => { const m = src.match(new RegExp("^const " + n + "=(\\{.*?\\});(.*)$", "m")); return m ? new Function("return " + m[1])() : undefined; };
const names = ["OIL", "GAS", "OILT", "GAST", "BIOFUELS", "COMPPROD", "COMPPRODG"];
const S = {}; names.forEach(n => { const v = get(n); if (v !== undefined) S[n] = v; });
const N = migrate(S);
if (!N) { console.log("já migrado"); process.exit(0); }
for (const n of names) if (S[n] !== undefined && N[n] !== S[n]) src = src.replace(new RegExp("^const " + n + "=\\{.*?\\};(.*)$", "m"), (_, tail) => `const ${n}=${JSON.stringify(N[n])};${tail}`);
fs.writeFileSync(dj, src);
const os = path.join(ROOT, `scripts/${atlas}-build/out_stats.json`);
if (fs.existsSync(os)) {
  const O = JSON.parse(fs.readFileSync(os, "utf8"));
  if (atlas === "brasil") { // out_stats do Brasil divergiu do data.js: aplica a mesma regra sobre as séries dele
    const O2 = migrate({ ...O }); if (O2) { for (const n of ["OIL", "GAS", "BIOFUELS", "COMPPROD"]) O[n] = O2[n]; fs.writeFileSync(os, JSON.stringify(O)); }
  } else { for (const n of names) if (N[n] !== undefined && O[n] !== undefined) O[n] = N[n]; fs.writeFileSync(os, JSON.stringify(O)); }
}
for (const [n, y] of [["OIL", 1965], ["OIL", 2024], ["OIL", 2025], ["OIL", 2026], ["GAS", 2025], ["GAS", 2026], ["OILT", 1985], ["OILT", 1991]]) if (N[n]) console.log(n, y, N[n][y]);
