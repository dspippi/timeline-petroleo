// Gera public/atlas-geografico/gelo_marinho.js (window.GEO_GELO): borda mediana do gelo marinho por mês, 1981–2010.
// Fonte: NSIDC, Sea Ice Index G02135 v4 (Fetterer et al.), shapefiles "median_extent" em "Fontes de Dados/gelo-marinho-nsidc-g02135/".
// Usa o comando `unzip` para abrir os zips numa pasta temporária; lê o .shp (polilinhas) e desfaz a projeção polar estereográfica do NSIDC.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(aqui, "..", "..");
const SRC = path.resolve(RAIZ, "..", "Fontes de Dados", "gelo-marinho-nsidc-g02135");
const OUT = path.join(RAIZ, "public", "atlas-geografico", "gelo_marinho.js");
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "gelo-"));

// elipsoide de Hughes 1980 (NSIDC)
const A = 6378273, F = 1 / 298.279411123064, E2 = 2 * F - F * F, E = Math.sqrt(E2);
const FI_C = (70 * Math.PI) / 180;
const tcalc = (p) => Math.tan(Math.PI / 4 - p / 2) / Math.pow((1 - E * Math.sin(p)) / (1 + E * Math.sin(p)), E / 2);
const TC = tcalc(FI_C);
const MC = Math.cos(FI_C) / Math.sqrt(1 - E2 * Math.sin(FI_C) ** 2);
const e4 = E2 * E2, e6 = e4 * E2, e8 = e4 * e4;

function inversa(x, y, sul) {
  const rho = Math.hypot(x, y);
  const t = (rho * TC) / (A * MC);
  const chi = Math.PI / 2 - 2 * Math.atan(t);
  const fi =
    chi +
    (E2 / 2 + (5 * e4) / 24 + e6 / 12 + (13 * e8) / 360) * Math.sin(2 * chi) +
    ((7 * e4) / 48 + (29 * e6) / 240 + (811 * e8) / 11520) * Math.sin(4 * chi) +
    ((7 * e6) / 120 + (81 * e8) / 1120) * Math.sin(6 * chi) +
    ((4279 * e8) / 161280) * Math.sin(8 * chi);
  const lon0 = sul ? 0 : -45;
  const lam = sul ? Math.atan2(x, y) : Math.atan2(x, -y);
  let lon = (lon0 * Math.PI) / 180 + lam;
  lon = ((lon * 180) / Math.PI + 540) % 360 - 180;
  return [lon, ((sul ? -fi : fi) * 180) / Math.PI];
}

function lerPolilinhas(arq) {
  const b = fs.readFileSync(arq);
  const linhas = [];
  let o = 100;
  while (o + 8 <= b.length) {
    const len = b.readInt32BE(o + 4) * 2;
    const c = o + 8;
    if (b.readInt32LE(c) === 3) {
      const nPartes = b.readInt32LE(c + 36), nPts = b.readInt32LE(c + 40);
      const partes = [];
      for (let i = 0; i < nPartes; i++) partes.push(b.readInt32LE(c + 44 + 4 * i));
      const pts0 = c + 44 + 4 * nPartes;
      for (let i = 0; i < nPartes; i++) {
        const ini = partes[i], fim = i + 1 < nPartes ? partes[i + 1] : nPts;
        const l = [];
        for (let k = ini; k < fim; k++) l.push([b.readDoubleLE(pts0 + 16 * k), b.readDoubleLE(pts0 + 16 * k + 8)]);
        linhas.push(l);
      }
    }
    o = c + len;
  }
  return linhas;
}

// divide onde a linha cruza o antimeridiano
function divide(pts) {
  const partes = [];
  let atual = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    if (Math.abs(x1 - x0) > 180) {
      const lado = x0 > 0 ? 180 : -180;
      const x1b = x1 + (x0 > 0 ? 360 : -360);
      const f = (lado - x0) / (x1b - x0);
      const ym = y0 + f * (y1 - y0);
      atual.push([lado, ym]);
      partes.push(atual);
      atual = [[-lado, ym], pts[i]];
    } else atual.push(pts[i]);
  }
  partes.push(atual);
  return partes.filter((p) => p.length > 1);
}

const r2 = (n) => Math.round(n * 100) / 100;
const meses = [];
for (let m = 1; m <= 12; m++) {
  const mm = String(m).padStart(2, "0");
  const linhasMes = [];
  for (const h of ["N", "S"]) {
    const zip = path.join(SRC, `median_extent_${h}_${mm}_1981-2010_polyline_v4.0.zip`);
    execFileSync("unzip", ["-oq", zip, "-d", TMP]);
    const shp = path.join(TMP, `median_extent_${h}_${mm}_1981-2010_polyline_v4.0.shp`);
    for (const l of lerPolilinhas(shp)) {
      const geo = l.map(([x, y]) => inversa(x, y, h === "S"));
      // descarta pontos quase repetidos
      const lim = [geo[0]];
      for (const p of geo.slice(1)) {
        const u = lim[lim.length - 1];
        if (Math.abs(p[0] - u[0]) + Math.abs(p[1] - u[1]) > 0.05) lim.push(p);
      }
      if (lim.length < 2) continue;
      for (const parte of divide(lim)) linhasMes.push({ h, c: parte.map(([x, y]) => [r2(x), r2(y)]) });
    }
  }
  meses.push(linhasMes);
}
fs.rmSync(TMP, { recursive: true, force: true });
const dados = {
  fonte: "NSIDC Sea Ice Index (G02135) v4: borda mediana do gelo marinho (concentração ≥ 15%), 1981–2010",
  m: meses,
};
const js = "/* Gerado por scripts/geografico-build/gelo.mjs — não edite. */\nwindow.GEO_GELO=" + JSON.stringify(dados) + ";\n";
fs.writeFileSync(OUT, js);
console.log(meses.map((l, i) => `${i + 1}: ${l.length} linhas, ${l.reduce((s, x) => s + x.c.length, 0)} pts`).join(" | "), `· ${(js.length / 1024).toFixed(0)} KB`);
const teste = meses[8].filter((x) => x.h === "N").flatMap((x) => x.c);
console.log("set/N lat min", Math.min(...teste.map((p) => p[1])).toFixed(1), "max", Math.max(...teste.map((p) => p[1])).toFixed(1));
