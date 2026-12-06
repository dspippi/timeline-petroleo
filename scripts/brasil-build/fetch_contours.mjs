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
  "Campos": ["Bacia de Campos/Marítima"],
  "Espírito Santo": ["Bacia do Espírito Santo/Marítima"],
  "Recôncavo": ["Bacia do Recôncavo"],
  "Sergipe-Alagoas": ["Bacia de Sergipe", "Bacia de Alagoas", "Bacia de SEAL"],
  "Potiguar": ["Bacia Potiguar"],
  "Camamu-Almada": ["Bacia de Camamu-Almada"],
  "Solimões": ["Bacia do Solimões", "Bacia do Amazonas"], // Amazonas: Azulão
  "Parnaíba": ["Bacia do Parnaíba"],
  "Margem Equatorial": ["Bacia da Foz do Amazonas/Marítima", "Bacia Pará-Maranhão", "Bacia de Barreirinhas/Marítima", "Bacia do Ceará/Marítima"],
  "Pelotas": ["Bacia de Pelotas"]
};

// Bacias só marítimas: a borda interna deve coincidir com a costa do mapa do atlas
// (world_hi.json, mais simplificada que a do SGB). A faixa abaixo vai de dentro da
// bacia até bem dentro do continente; o resultado é (bacia + faixa) - terra do mapa.
const COAST_FIT = {
  // a ordem importa: cada bacia desconta as vizinhas já ajustadas
  "Espírito Santo": {
    strip: [[-39.67, -18.35], [-40.5, -18.1], [-41.5, -19.88], [-40.34, -20.45], [-39.6, -19.7], [-39.4, -18.6]],
    neighbors: ["Campos"]
  },
  "Campos": {
    strip: [[-40.34, -20.45], [-41.5, -19.88], [-43.0, -22.4], [-42.04, -22.96], [-41.5, -22.8], [-40.4, -22.1], [-40.1, -20.9]],
    neighbors: ["Espírito Santo", "Santos"]
  },
  "Santos": {
    strip: [[-48.1, -27.8], [-47.9, -26.4], [-47.2, -25.5], [-46.0, -24.6], [-45.0, -24.1], [-43.5, -23.6], [-42.2, -23.3],
      [-41.9, -22.5], [-45.0, -22.4], [-47.5, -23.8], [-49.5, -25.5], [-49.5, -27.8]],
    neighbors: ["Campos", "Pelotas"]
  },
  "Margem Equatorial": {
    strip: [[-50.9, 4.4], [-50.2, 2.8], [-49.2, 1.2], [-47.8, 0.2], [-46.0, -0.4], [-44.0, -1.4], [-42.0, -2.2], [-40.0, -2.2], [-38.5, -3.0], [-37.4, -4.0],
      [-37.4, -6.0], [-42.0, -5.0], [-48.0, -3.0], [-52.5, 1.0], [-53.0, 4.4]],
    neighbors: ["Potiguar", "Solimões", "Parnaíba"],
    // estuários do Amazonas e do Pará: a bacia marítima termina na boca, sem subir pelos canais
    exclude: [[-52.5, -3], [-47.8, -3], [-47.8, -1], [-48.9, -0.45], [-49.7, -0.25], [-50.4, 0.95], [-52.5, 0.95]]
  }
};

// polígonos de terra do mesmo mapa que o atlas desenha
function mapLand() {
  const topo = JSON.parse(fs.readFileSync(path.join(path.dirname(OUT), "../../public/atlas-russia/world_hi.json"), "utf8"));
  const { scale, translate } = topo.transform || { scale: [1, 1], translate: [0, 0] };
  const arcs = topo.arcs.map(arc => {
    let x = 0, y = 0;
    return arc.map(([dx, dy]) => {
      if (!topo.transform) return [dx, dy];
      x += dx; y += dy;
      return [x * scale[0] + translate[0], y * scale[1] + translate[1]];
    });
  });
  const ring = refs => refs.flatMap((i, k) => (i < 0 ? [...arcs[~i]].reverse() : arcs[i]).slice(k ? 1 : 0));
  const ids = new Set([76, 858, 254, 250, 740, 328]); // Brasil, Uruguai, Guiana Francesa/França, Suriname, Guiana
  return topo.objects.countries.geometries
    .filter(g => ids.has(Number(g.id)))
    .flatMap(g => (g.type === "Polygon" ? [g.arcs] : g.arcs).map(poly => poly.map(ring)));
}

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

const land = mapLand();
for (const [name, { strip, neighbors, exclude }] of Object.entries(COAST_FIT)) {
  const filled = polygonClipping.union(basins[name].coordinates, [[...strip, strip[0]]]);
  const fitted = polygonClipping.difference(filled, land, ...neighbors.map(n => basins[n].coordinates),
    ...(exclude ? [[[...exclude, exclude[0]]]] : []));
  // sobras soltas (lagoas, vãos junto à divisa) ficam de fora
  basins[name] = { type: "MultiPolygon", coordinates: clean(fitted).filter(p => Math.abs(area(p[0])) > 0.5) };
}

const PRESAL = { type: "MultiPolygon", coordinates: [[wind(presal.map(([x, y]) => [round(x), round(y)]), false)]] };
fs.writeFileSync(OUT, JSON.stringify({ basins, presal: PRESAL }), "utf8");

console.log(`OK contours.json: ${(fs.statSync(OUT).size / 1024).toFixed(1)} KB`);
for (const [n, g] of Object.entries(basins)) console.log(`  ${n}: ${g.coordinates.length} polígonos, ${g.coordinates.flat(2).length} vértices`);
console.log("  pré-sal (vértices oficiais):", PRESAL_VERTICES.map(v => inversePolyconic(v).map(round).join(" ")).join(" | "));
