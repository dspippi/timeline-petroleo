// Gera public/atlas-geografico/zee_data.js (window.GEO_ZEE): limites das zonas econômicas exclusivas (ZEE).
// Fonte: Marine Regions / VLIZ, "Marine Regions: Maritime Boundaries v12" (CC BY 4.0), camada eez_boundaries,
// em "Fontes de Dados/eez-marineregions/". Classes: z = limite de 200 milhas ou acordado (tratado, sentença, linha mediana);
// c = disputado ou sem acordo (Unsettled…); j = regime conjunto. Linhas simplificadas (Douglas-Peucker, 0,03°).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(aqui, "..", "..");
const SRC = path.resolve(RAIZ, "..", "Fontes de Dados", "eez-marineregions", "eez_boundaries_v12.json");
const OUT = path.join(RAIZ, "public", "atlas-geografico", "zee_data.js");

const classe = (t) => {
  if (["200 NM", "Treaty", "Court ruling", "Median line", "Unilateral claim (undisputed)"].includes(t)) return "z";
  if (t === "Joint regime") return "j";
  if (/^Unsettled/.test(t)) return "c";
  return null;
};

function dp(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const pilha = [[0, pts.length - 1]];
  while (pilha.length) {
    const [a, b] = pilha.pop();
    const [ax, ay] = pts[a], [bx, by] = pts[b];
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    let maior = 0, im = -1;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = pts[i];
      const t = l2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0;
      const dd = Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
      if (dd > maior) { maior = dd; im = i; }
    }
    if (maior > tol && im > 0) { keep[im] = 1; pilha.push([a, im], [im, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const r2 = (n) => Math.round(n * 100) / 100;

const fc = JSON.parse(fs.readFileSync(SRC, "utf8"));
const linhas = [];
for (const f of fc.features) {
  const k = classe(f.properties.line_type);
  if (!k) continue;
  const partes = f.geometry.type === "MultiLineString" ? f.geometry.coordinates : [f.geometry.coordinates];
  const c = partes.map((p) => dp(p, 0.03).map(([x, y]) => [r2(x), r2(y)])).filter((p) => p.length > 1);
  if (!c.length) continue;
  const p = f.properties;
  linhas.push({ k, n: p.line_name, t: p.line_type, a: p.territory1, b: p.territory2, c });
}
const dados = {
  fonte: "Marine Regions (VLIZ), Maritime Boundaries v12 (CC BY 4.0): limites das zonas econômicas exclusivas",
  linhas,
};
const js = "/* Gerado por scripts/geografico-build/zee.mjs — não edite. */\nwindow.GEO_ZEE=" + JSON.stringify(dados) + ";\n";
fs.writeFileSync(OUT, js);
const cont = {};
linhas.forEach((l) => (cont[l.k] = (cont[l.k] || 0) + 1));
console.log(linhas.length, "linhas", JSON.stringify(cont), `${(js.length / 1024).toFixed(0)} KB`);
