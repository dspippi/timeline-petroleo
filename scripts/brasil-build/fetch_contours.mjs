#!/usr/bin/env node
// Gera contours.json (bacias + polígono do pré-sal) a partir de fontes oficiais.
// Só precisa ser rodado quando as fontes mudarem; build_geo.mjs lê o JSON versionado.
// Uso: npm i --no-save polygon-clipping && node scripts/brasil-build/fetch_contours.mjs
//
// Bacias: Serviço Geológico do Brasil (SGB), camada "Bacias Sedimentares - Outline".
// Pré-sal: vértices do Anexo da Lei 12.351/2010 (policônica / SAD69 / MC 54°W).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import polygonClipping from "polygon-clipping";

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "contours.json");
const SGB = "https://geoportal.sgb.gov.br/server/rest/services/geologia/bacias_sedimentares/FeatureServer/1/query" +
  "?where=1%3D1&outFields=nome_bacia,tipo&outSR=4326&geometryPrecision=4&maxAllowableOffset=0.01&f=geojson";

// bacia do atlas -> nomes no SGB (partes terrestres e marítimas são unidas)
const GROUPS = {
  "Santos": ["Bacia de Santos"],
  "Campos": ["Bacia de Campos"],
  "Espírito Santo": ["Bacia do Espírito Santo"],
  "Recôncavo": ["Bacia do Recôncavo"],
  "Sergipe-Alagoas": ["Bacia de Sergipe", "Bacia de Alagoas", "Bacia de SEAL"],
  "Potiguar": ["Bacia Potiguar"],
  "Camamu-Almada": ["Bacia de Camamu-Almada"],
  "Solimões": ["Bacia do Solimões", "Bacia do Amazonas"], // Amazonas: Azulão
  "Parnaíba": ["Bacia do Parnaíba"],
  "Margem Equatorial": ["Bacia da Foz do Amazonas/Marítima", "Bacia Pará-Maranhão", "Bacia de Barreirinhas/Marítima", "Bacia do Ceará/Marítima"],
  "Pelotas": ["Bacia de Pelotas"]
};

const round = v => Math.round(v * 1000) / 1000;

// área com sinal (positiva = anti-horário)
const area = r => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;

// d3-geo exige anel externo horário e furos anti-horários
const wind = (ring, hole) => ((area(ring) > 0) !== hole ? [...ring].reverse() : ring);

function clean(multi) {
  return multi
    .filter(poly => Math.abs(area(poly[0])) > 0.01) // descarta lascas e ilhotas
    .sort((a, b) => Math.abs(area(b[0])) - Math.abs(area(a[0])))
    .map(poly => poly
      .filter((r, i) => i === 0 || Math.abs(area(r)) > 0.01)
      .map((r, i) => wind(r.map(([x, y]) => [round(x), round(y)]), i > 0)));
}

// Inversa da policônica (Snyder, 18-12 a 18-21) no elipsoide SAD69.
// A diferença de datum SAD69 -> WGS84 (~60 m) é desprezível nesta escala.
function inversePolyconic([E, N]) {
  const a = 6378160, f = 1 / 298.25, e2 = 2 * f - f * f;
  const x = E - 5000000, y = N - 10000000, lon0 = -54;
  const c0 = 1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256;
  const c2 = 3 * e2 / 8 + 3 * e2 ** 2 / 32 + 45 * e2 ** 3 / 1024;
  const c4 = 15 * e2 ** 2 / 256 + 45 * e2 ** 3 / 1024;
  const c6 = 35 * e2 ** 3 / 3072;
  const A = y / a, B = (x * x) / (a * a) + A * A;
  let phi = A, C = 0;
  for (let i = 0; i < 20; i++) {
    C = Math.sqrt(1 - e2 * Math.sin(phi) ** 2) * Math.tan(phi);
    const Ma = c0 * phi - c2 * Math.sin(2 * phi) + c4 * Math.sin(4 * phi) - c6 * Math.sin(6 * phi);
    const Mp = c0 - 2 * c2 * Math.cos(2 * phi) + 4 * c4 * Math.cos(4 * phi) - 6 * c6 * Math.cos(6 * phi);
    const d = (A * (C * Ma + 1) - Ma - 0.5 * (Ma * Ma + B) * C) /
      (e2 * Math.sin(2 * phi) * (Ma * Ma + B - 2 * A * Ma) / (4 * C) + (A - Ma) * (C * Mp - 2 / Math.sin(2 * phi)) - Mp);
    phi -= d;
    if (Math.abs(d) < 1e-12) break;
  }
  const lam = Math.asin((x * C) / a) / Math.sin(phi);
  return [lon0 + (lam * 180) / Math.PI, (phi * 180) / Math.PI];
}

const PRESAL_VERTICES = [
  [5828309.85, 7131717.65], [5929556.50, 7221864.57], [6051237.54, 7283090.25], [6267090.28, 7318567.19],
  [6435210.56, 7528148.23], [6424907.47, 7588826.11], [6474447.16, 7641777.76], [6549160.52, 7502144.27],
  [6502632.19, 7429577.67], [6152150.71, 7019438.85], [5836128.16, 6995039.24]
];

// as arestas são retas no plano projetado: adensa antes de converter
const presal = PRESAL_VERTICES.flatMap((p, i) => {
  const q = PRESAL_VERTICES[(i + 1) % PRESAL_VERTICES.length];
  const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 20000);
  return Array.from({ length: n }, (_, k) => inversePolyconic([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]));
});
presal.push(presal[0]);

const res = await fetch(SGB);
if (!res.ok) throw new Error(`SGB HTTP ${res.status}`);
const { features } = await res.json();

const basins = {};
for (const [name, sources] of Object.entries(GROUPS)) {
  const parts = sources.flatMap(src => {
    const [nome, tipo] = src.split("/");
    const found = features.filter(f => f.properties.nome_bacia.trim() === nome && (!tipo || f.properties.tipo === tipo));
    if (!found.length) throw new Error(`Bacia não encontrada no SGB: ${src}`);
    return found.map(f => f.geometry.coordinates);
  });
  basins[name] = { type: "MultiPolygon", coordinates: clean(polygonClipping.union(...parts)) };
}

const PRESAL = { type: "MultiPolygon", coordinates: [[wind(presal.map(([x, y]) => [round(x), round(y)]), false)]] };
fs.writeFileSync(OUT, JSON.stringify({ basins, presal: PRESAL }), "utf8");

console.log(`OK contours.json: ${(fs.statSync(OUT).size / 1024).toFixed(1)} KB`);
for (const [n, g] of Object.entries(basins)) console.log(`  ${n}: ${g.coordinates.length} polígonos, ${g.coordinates.flat(2).length} vértices`);
console.log("  pré-sal (vértices oficiais):", PRESAL_VERTICES.map(v => inversePolyconic(v).map(round).join(" ")).join(" | "));
