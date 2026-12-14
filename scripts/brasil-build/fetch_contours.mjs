#!/usr/bin/env node
// Gera contours.json (bacias + polígono do pré-sal) a partir de fontes oficiais.
// Só precisa ser rodado quando as fontes mudarem; build_geo.mjs lê o JSON versionado.
// Uso: npm i --no-save polygon-clipping && node scripts/brasil-build/fetch_contours.mjs
//
// Bacias: Serviço Geológico do Brasil (SGB), camada "Bacias Sedimentares - Outline",
//   baixada com pouca simplificação e reduzida aqui por Douglas-Peucker com tolerância
//   proporcional ao tamanho da bacia (simplifyMulti).
// Sub-bacias: linhas de divisa internas das bacias fundidas (subbacias.js, só visual).
// Pré-sal: vértices do Anexo da Lei 12.351/2010 (policônica / SAD69 / MC 54°W).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import polygonClipping from "polygon-clipping";

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "contours.json");
const SGB = "https://geoportal.sgb.gov.br/server/rest/services/geologia/bacias_sedimentares/FeatureServer/1/query" +
  "?where=1%3D1&outFields=nome_bacia,tipo&outSR=4326&geometryPrecision=4&maxAllowableOffset=0.003&f=geojson";

// bacia do atlas -> nomes no SGB (partes terrestres e marítimas são unidas)
const GROUPS = {
  "Santos": ["Bacia de Santos"],
  "Campos": ["Bacia de Campos/Marítima"],
  "Espírito Santo": ["Bacia do Espírito Santo/Marítima"],
  "Recôncavo": ["Bacia do Recôncavo"],
  "Sergipe-Alagoas": ["Bacia de Sergipe", "Bacia de Alagoas", "Bacia de SEAL"],
  "Potiguar": ["Bacia Potiguar"],
  "Camamu-Almada": ["Bacia de Camamu-Almada/Marítima"],
  "Solimões": ["Bacia do Solimões", "Bacia do Amazonas"], // Amazonas: Azulão
  "Parnaíba": ["Bacia do Parnaíba"],
  "Margem Equatorial": ["Bacia da Foz do Amazonas/Marítima", "Bacia Pará-Maranhão", "Bacia de Barreirinhas/Marítima", "Bacia do Ceará/Marítima"],
  "Pelotas": ["Bacia de Pelotas/Marítima"]
};

// Bacias só marítimas: a borda interna é fechada automaticamente contra a costa do mapa
// do atlas (world_hi.json, mais simplificada que a do SGB) por snapToBorder; depois se
// desconta a terra do mesmo mapa e as vizinhas: (bacia + fecho) - terra - vizinhas.
// Não há mais faixas desenhadas à mão: o que sobra aqui são decisões editoriais.
//   neighbors  bacias já ajustadas, descontadas para as bordas coincidirem
//   seam       cunha sobre a fresta de ~5 km que o SGB deixa entre Campos e Santos
//   exclude    estuários do Amazonas e do Pará: a bacia marítima termina na boca
// (a ordem importa: cada bacia desconta as vizinhas já ajustadas)
const COAST_SNAP = 0.3; // graus (~33 km): distância máxima do fecho entre a borda da bacia e a costa
const COAST_FIT = {
  "Camamu-Almada": { neighbors: ["Recôncavo", "Sergipe-Alagoas"] },
  "Pelotas": { neighbors: ["Santos"] },
  "Espírito Santo": { neighbors: ["Campos"] },
  "Campos": { seam: [[-42.043, -22.9], [-41.9, -22.9], [-40.191, -25.923], [-40.35, -25.8], [-42.07, -22.965]], neighbors: ["Espírito Santo", "Santos"] },
  "Santos": { neighbors: ["Campos", "Pelotas"] },
  "Margem Equatorial": {
    neighbors: ["Potiguar", "Solimões", "Parnaíba"],
    exclude: [[-52.5, -3], [-47.8, -3], [-47.8, -1], [-48.9, -0.45], [-49.7, -0.25], [-50.4, 0.95], [-52.5, 0.95]]
  }
};

// polígonos de terra do mesmo mapa que o atlas desenha
function mapLand(ids = [76, 858, 254, 250, 740, 328]) { // Brasil, Uruguai, Guiana Francesa/França, Suriname, Guiana
  const topo = JSON.parse(fs.readFileSync(path.join(path.dirname(OUT), "../../public/atlas-shared/world_hi.json"), "utf8"));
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
  return topo.objects.countries.geometries
    .filter(g => ids.includes(Number(g.id)))
    .flatMap(g => (g.type === "Polygon" ? [g.arcs] : g.arcs).map(poly => poly.map(ring)));
}

const round = v => Math.round(v * 1000) / 1000;

// área com sinal (positiva = anti-horário)
const area = r => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;

// d3-geo exige anel externo horário e furos anti-horários
const wind = (ring, hole) => ((area(ring) > 0) !== hole ? [...ring].reverse() : ring);

// largura média de um anel (2 × área / perímetro): acusa frestas compridas e finas entre feições vizinhas
const width = r => 2 * Math.abs(area(r)) / r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0);

// Arredonda a 3 casas e passa pela união, que devolve anéis sem autointerseção (a simplificação
// e o próprio arredondamento podem criar cruzamentos minúsculos em espigões da costa).
function clean(multi) {
  const rounded = multi.map(poly => poly.map(r => r.map(([x, y]) => [round(x), round(y)])));
  let simple;
  try { simple = polygonClipping.union(rounded); } catch { simple = rounded; }
  return simple
    .filter(poly => Math.abs(area(poly[0])) > 0.01) // descarta lascas e ilhotas
    .sort((a, b) => Math.abs(area(b[0])) - Math.abs(area(a[0])))
    .map(poly => poly
      .filter((r, i) => i === 0 || (Math.abs(area(r)) > 0.01 && width(r) > 0.01))
      .map((r, i) => wind(r.map(([x, y]) => [round(x), round(y)]), i > 0)));
}

// Douglas-Peucker em anel fechado: o anel é aberto no ponto mais a oeste e no mais distante dele.
function dp(pts, tol) {
  if (pts.length < 3) return pts;
  const [ax, ay] = pts[0], [bx, by] = pts[pts.length - 1], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1e-12;
  let k = 0, m = -1;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = Math.abs(dy * (pts[i][0] - ax) - dx * (pts[i][1] - ay)) / L;
    if (d > m) { m = d; k = i; }
  }
  return m <= tol ? [pts[0], pts[pts.length - 1]] : [...dp(pts.slice(0, k + 1), tol).slice(0, -1), ...dp(pts.slice(k), tol)];
}
function simplifyRing(ring, tol) {
  const r = ring.slice(0, -1); // sem o ponto repetido
  const i0 = r.reduce((b, p, i) => (p[0] < r[b][0] ? i : b), 0), o = [...r.slice(i0), ...r.slice(0, i0)];
  const i1 = o.reduce((b, p, i) => (Math.hypot(p[0] - o[0][0], p[1] - o[0][1]) > Math.hypot(o[b][0] - o[0][0], o[b][1] - o[0][1]) ? i : b), 0);
  const out = [...dp(o.slice(0, i1 + 1), tol).slice(0, -1), ...dp([...o.slice(i1), o[0]], tol)];
  return out.length < 3 ? null : [...out, out[0]];
}
// tolerância proporcional ao tamanho: bacias pequenas (Campos, Camamu) mantêm o detalhe,
// as enormes (Solimões, Parnaíba) perdem pontos que o olho não vê
const tolFor = multi => Math.min(0.02, Math.max(0.004, 0.002 * Math.sqrt(multi.reduce((t, p) => t + Math.abs(area(p[0])), 0))));
function simplifyMulti(multi, tol = tolFor(multi)) {
  return multi.map(poly => poly.map(r => simplifyRing(r, tol)).filter((r, i) => r || i > 0)).filter(poly => poly[0]);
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

// união das feições do SGB citadas ("Bacia X" ou "Bacia X/Tipo"), já simplificada
const fromSgb = sources => clean(simplifyMulti(polygonClipping.union(...sources.flatMap(src => {
  const [nome, tipo] = src.split("/");
  const found = features.filter(f => f.properties.nome_bacia.trim() === nome && (!tipo || f.properties.tipo === tipo));
  if (!found.length) throw new Error(`Bacia não encontrada no SGB: ${src}`);
  return found.map(f => f.geometry.coordinates);
}))));

const basins = {};
for (const [name, sources] of Object.entries(GROUPS)) basins[name] = { type: "MultiPolygon", coordinates: fromSgb(sources) };

// Solimões/Amazonas: detalhe do SGB, recortado na fronteira do Brasil desenhada pelo mapa.
// Onde a borda da bacia passa perto da fronteira, o vão é preenchido para que as duas
// linhas coincidam exatamente.
let skipped = 0; // triângulos de fecho que a biblioteca de polígonos recusou
const brazil = mapLand([76]);
const nearestOn = (p, rings) => {
  let best = null, min = Infinity;
  for (const r of rings) {
    for (let i = 0; i < r.length - 1; i++) {
      const [ax, ay] = r[i], dx = r[i + 1][0] - ax, dy = r[i + 1][1] - ay;
      const t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy || 1)));
      const d = Math.hypot(p[0] - ax - t * dx, p[1] - ay - t * dy);
      if (d < min) { min = d; best = [ax + t * dx, ay + t * dy]; }
    }
  }
  return { point: best, dist: min };
};
function snapToBorder(multi, border, SNAP = 0.45) {
  const rings = multi.map(poly => poly[0]);
  const fill = [];
  for (const ring of border) {
    const pts = ring.slice(0, -1).flatMap((p, i) => {
      const q = ring[i + 1], k = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.08));
      return Array.from({ length: k }, (_, j) => [p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k]);
    });
    const near = pts.map(p => {
      const { point, dist } = nearestOn(p, rings);
      // avança um pouco para dentro da bacia, para a união não deixar frestas
      return dist < SNAP && { p, in: dist ? [0, 1].map(c => point[c] + (point[c] - p[c]) * 0.05 / dist) : point };
    });
    near.forEach((a, i) => {
      const b = near[(i + 1) % near.length];
      if (a && b) fill.push([[a.p, b.p, a.in, a.p]], [[b.p, b.in, a.in, b.p]]);
    });
  }
  // coordenadas em grade fixa e união uma a uma: a biblioteca falha com vértices quase coincidentes
  const grid = rs => rs.map(r => r.map(([x, y]) => [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000]));
  const flat = t => Math.abs(area(grid(t)[0].slice(0, -1))) < 1e-5;
  return fill.filter(t => !flat(t)).reduce((acc, t) => { try { return polygonClipping.union(acc, grid(t)); } catch { skipped++; return acc; } }, multi.map(grid));
}
const snapped = snapToBorder(basins["Solimões"].coordinates, brazil.map(poly => poly[0]));
basins["Solimões"] = {
  type: "MultiPolygon",
  coordinates: clean(polygonClipping.intersection(snapped, brazil))
    .filter(p => Math.abs(area(p[0])) > 0.5)
    .map(p => p.filter((r, i) => i === 0 || Math.abs(area(r)) > 0.1)) // sem frestas residuais
};

const land = mapLand();
const coastRings = land.map(poly => poly[0]);
for (const [name, { seam, neighbors, exclude }] of Object.entries(COAST_FIT)) {
  const sealed = snapToBorder(basins[name].coordinates, coastRings, COAST_SNAP);
  const filled = seam ? polygonClipping.union(sealed, [[...seam, seam[0]]]) : sealed;
  const fitted = polygonClipping.difference(filled, land, ...neighbors.map(n => basins[n].coordinates),
    ...(exclude ? [[[...exclude, exclude[0]]]] : []));
  // sobras soltas (lagoas, vãos junto à divisa) ficam de fora
  basins[name] = { type: "MultiPolygon", coordinates: clean(fitted).filter(p => Math.abs(area(p[0])) > 0.5) };
}
if (skipped) console.log(`  aviso: ${skipped} triângulos de fecho descartados pela biblioteca de polígonos`);

// ---------- Sub-bacias (só visual) ----------
// Bacias que o atlas funde em uma só mantêm as divisas internas como linhas finas e rótulos,
// que o mapa mostra com zoom. Não são entradas de BASINS: os nomes canônicos (BPROD, campos,
// contrato) continuam sendo os das 11 bacias. Saída: public/atlas-brasil/subbacias.js.
const SUBS = {
  "Margem Equatorial": [
    ["Foz do Amazonas", ["Bacia da Foz do Amazonas/Marítima"]], ["Pará-Maranhão", ["Bacia Pará-Maranhão"]],
    ["Barreirinhas", ["Bacia de Barreirinhas/Marítima"]], ["Ceará", ["Bacia do Ceará/Marítima"]]
  ],
  "Solimões": [["Solimões", ["Bacia do Solimões"]], ["Amazonas", ["Bacia do Amazonas"]]]
};
const SUB_GAP = 0.12; // graus: divisas separadas por até ~13 km (frestas do SGB) contam como a mesma
const inRing = (r, [x, y]) => {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c;
  }
  return c;
};
const inside = (p, multi) => multi.some(poly => inRing(poly[0], p) && !poly.slice(1).some(h => inRing(h, p)));

// linhas onde cada peça encosta nas seguintes (cada divisa sai uma vez só), só dentro da bacia-mãe
function interfaces(pieces, parent) {
  const lines = [];
  pieces.forEach((a, i) => {
    const rings = pieces.slice(i + 1).flatMap(o => o.coords.flat());
    if (!rings.length) return;
    for (const ring of a.coords.flat()) {
      let cur = [];
      const flush = () => { if (cur.length > 1 && Math.hypot(cur.at(-1)[0] - cur[0][0], cur.at(-1)[1] - cur[0][1]) > 0.3) lines.push(cur.map(([x, y]) => [round(x), round(y)])); cur = []; };
      for (let k = 0; k < ring.length - 1; k++) {
        const p = ring[k], q = ring[k + 1], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        if (nearestOn(m, rings).dist < SUB_GAP && inside(m, parent)) { if (!cur.length) cur.push(p); cur.push(q); } else flush();
      }
      flush();
    }
  });
  return lines;
}

// ponto do polígono mais distante da borda (maior polígono, busca em grade)
function labelPoint(multi) {
  const poly = [...multi].sort((a, b) => Math.abs(area(b[0])) - Math.abs(area(a[0])))[0];
  const xs = poly[0].map(p => p[0]), ys = poly[0].map(p => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  let best = null, bd = -1;
  for (let i = 0; i < 60; i++) for (let j = 0; j < 60; j++) {
    const p = [x0 + (x1 - x0) * (i + .5) / 60, y0 + (y1 - y0) * (j + .5) / 60];
    if (!inside(p, [poly])) continue;
    const d = nearestOn(p, poly).dist;
    if (d > bd) { bd = d; best = p; }
  }
  return best.map(round);
}

const SUBBAS = {};
for (const [parent, defs] of Object.entries(SUBS)) {
  const pieces = defs.map(([n, src]) => ({ n, coords: fromSgb(src) }));
  const names = pieces.flatMap(p => {
    const part = polygonClipping.intersection(p.coords, basins[parent].coordinates).filter(poly => Math.abs(area(poly[0])) > 0.05);
    return part.length ? [{ n: p.n, l: labelPoint(part) }] : [];
  });
  SUBBAS[parent] = { L: interfaces(pieces, basins[parent].coordinates), n: names };
}
fs.writeFileSync(path.join(path.dirname(OUT), "../../public/atlas-brasil/subbacias.js"), [
  "// Gerado por scripts/brasil-build/fetch_contours.mjs — não editar à mão.",
  "// Divisas internas (L) e rótulos (n) das sub-bacias de bacias fundidas no atlas; só visual.",
  `const SUBBAS=${JSON.stringify(SUBBAS)};`, ""
].join("\n"), "utf8");

const PRESAL = { type: "MultiPolygon", coordinates: [[wind(presal.map(([x, y]) => [round(x), round(y)]), false)]] };
fs.writeFileSync(OUT, JSON.stringify({ basins, presal: PRESAL }), "utf8");

console.log(`OK contours.json: ${(fs.statSync(OUT).size / 1024).toFixed(1)} KB`);
for (const [n, g] of Object.entries(basins)) console.log(`  ${n}: ${g.coordinates.length} polígonos, ${g.coordinates.flat(2).length} vértices`);
for (const [n, v] of Object.entries(SUBBAS)) console.log(`  sub-bacias de ${n}: ${v.n.map(x => x.n).join(", ")} · ${v.L.length} linhas, ${v.L.flat().length} pontos`);
console.log("  pré-sal (vértices oficiais):", PRESAL_VERTICES.map(v => inversePolyconic(v).map(round).join(" ")).join(" | "));
