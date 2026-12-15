// Gera public/atlas-geografico/rotas_data.js: o traçado detalhado das linhas dos capítulos (tim_marshall.js).
// Fonte: Natural Earth 1:10m (domínio público, github.com/nvkelso/natural-earth-vector, pasta geojson/):
//   ne_10m_land, ne_10m_minor_islands, ne_10m_rivers_lake_centerlines, ne_10m_rivers_europe,
//   ne_10m_rivers_north_america, ne_10m_railroads, ne_10m_roads
// Uso: node scripts/geografico-build/rotas.mjs <pasta com os arquivos>
// Cada linha é escolhida pelo "label" usado em tim_marshall.js. Sem entrada aqui, o mapa usa os pontos originais.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const src = process.argv[2];
if (!src) throw new Error("Informe a pasta com os GeoJSON do Natural Earth.");
const root = path.resolve(import.meta.dirname, "../..");
const atlas = path.join(root, "public/atlas-geografico");
const load = (f) => JSON.parse(fs.readFileSync(path.join(src, `ne_10m_${f}.geojson`), "utf8")).features;

/* Como traçar cada linha.
   mar: caminho pela água passando pelos pontos · rio/trem/estrada: caminho sobre a rede · curva: linha conceitual suave
   fixo: pontos intermediários informados à mão (oleodutos: o Natural Earth não traz; traçado aproximado) */
const SPEC = {
  "Rota de invasões pela planície europeia": { curva: [[10, 52.5], [14.5, 52.4], [21, 52.2], [27.5, 53.9], [32, 54.8], [37.6, 55.75]] },
  "Saída naval: Crimeia → Bósforo → Mediterrâneo": { mar: [[33.5, 44.55], [29.1, 41.25], [28.9, 40.8], [26.2, 40.05], [25.2, 36.6], [35.85, 34.9]] },
  "Ferrovia Transiberiana": { trem: [[37.62, 55.75], [39.87, 57.63], [49.66, 58.6], [56.25, 58.0], [60.6, 56.84], [65.53, 57.15], [73.37, 54.99], [82.92, 55.03], [92.87, 56.01], [104.3, 52.29], [107.6, 51.83], [113.5, 52.03], [127.5, 50.3], [135.07, 48.48], [131.9, 43.12]] },
  "Corredor de Hexi → Ásia Central (Rota da Seda)": { estrada: [[103.8, 36.06], [102.6, 37.93], [100.45, 38.93], [98.5, 39.74], [93.5, 42.8], [89.2, 42.95], [87.6, 43.8], [86.15, 41.75], [80.26, 41.17], [76.0, 39.47]] },
  "Primeira Cadeia de Ilhas": { curva: [[130.6, 31.4], [129.5, 28.4], [127.8, 26.3], [124.2, 24.4], [121.6, 24.9], [120.9, 22.0], [121.0, 18.5], [120.3, 14.8], [118.5, 10.0], [116.0, 6.0], [112.5, 3.0]] },
  "Rota marítima do petróleo via Malaca": { mar: [[56.45, 26.55], [60, 22.5], [77.5, 6.5], [81, 5.4], [95.5, 6], [100.5, 3], [103.8, 1.2], [105.5, 2.5], [114, 14], [119.5, 23], [122.2, 31]] },
  "Corredor China-Paquistão (CPEC)": { estrada: [[75.99, 39.47], [75.23, 37.77], [74.63, 36.32], [73.2, 33.9], [71.45, 30.2], [68.86, 27.7], [67.01, 24.86], [62.33, 25.12]] },
  "Sistema fluvial Mississipi-Missouri": { rio: ["Missouri", "Mississippi"], pts: [[-111.5, 45.93], [-100.35, 44.37], [-94.6, 39.1], [-90.2, 38.63], [-89.15, 37.0], [-90.05, 35.15], [-91.2, 30.45], [-89.3, 29.1]] },
  "Ligação leste-oeste (Atlântico → Pacífico)": { trem: [[-74.0, 40.73], [-87.63, 41.88], [-95.94, 41.26], [-104.82, 41.14], [-111.89, 40.76], [-119.81, 39.53], [-122.3, 37.8]] },
  "Golfo do México → Canal do Panamá → Pacífico": { mar: [[-89.3, 28.9], [-85.5, 22.3], [-80, 10.2], [-79.92, 9.38], [-79.53, 8.85], [-79.8, 7], [-86, 9], [-105, 19], [-118.25, 33.65]] },
  "Rio Reno até Roterdã": { rio: ["Rhine", "Rhein", "Rhin", "Rijn", "Waal", "Nieuwe Maas"], pts: [[7.6, 47.57], [8.4, 49.0], [7.6, 50.36], [6.77, 51.22], [5.87, 51.86], [4.1, 51.95]] },
  "Rio Danúbio até o Mar Negro": { rio: ["Danube", "Donau", "Dunărea", "Duna", "Dunav"], pts: [[8.5, 47.95], [12.1, 49.02], [16.37, 48.22], [19.05, 47.5], [20.45, 44.82], [25.95, 43.85], [28.05, 45.43], [29.7, 45.17]] },
  "França, Alemanha e Polônia na planície": { curva: [[2.35, 48.85], [6.1, 49.6], [9.68, 50.55], [13.4, 52.52], [21.0, 52.2]] },
  "Rio Congo (navegável por trechos, com quedas perto da foz)": { rio: ["Congo", "Lualaba"], pts: [[26.5, -10.0], [25.9, -2.95], [25.2, 0.52], [18.25, 0.05], [15.3, -4.3], [12.4, -6.05]] },
  "Rio Nilo": { rio: ["Nile", "Victoria Nile", "Albert Nile", "Bahr el Jebel", "El Bahr el Abyad", "Damietta Branch"], pts: [[33.2, 0.45], [31.4, 2.25], [31.6, 4.85], [32.5, 15.62], [31.55, 18.0], [32.9, 24.1], [31.24, 30.05], [31.8, 31.5]] },
  "Traçado aproximado da linha Sykes-Picot": { fixo: [[35.07, 32.92], [35.6, 32.7], [36.6, 32.9], [39.5, 34.4], [42.0, 36.3], [44.39, 35.47]] },
  "Tigre e Eufrates até o Golfo Pérsico": { rio: ["Euphrates", "Firat", "Al Furat", "Shatt al Arab"], pts: [[39.0, 39.0], [38.3, 37.0], [40.15, 35.33], [44.3, 32.5], [47.43, 31.0], [48.6, 29.95]], mais: { rio: ["Tigris", "Dicle"], pts: [[39.4, 38.4], [40.23, 37.92], [43.13, 36.34], [44.4, 33.33], [47.15, 31.84], [47.43, 31.0]] } },
  "Rota de exportação do Golfo Pérsico": { mar: [[49.9, 29.0], [52.5, 26.7], [55.5, 26.2], [56.45, 26.55], [60, 24.2]] },
  "Rio Indo": { rio: ["Indus", "Shiquan"], pts: [[81.0, 31.5], [77.6, 34.15], [74.7, 35.85], [72.7, 33.9], [70.9, 30.0], [68.86, 27.7], [67.45, 24.0]] },
  "Rotas e portos do Oceano Índico": { mar: [[62.33, 25.0], [72.7, 18.9], [76, 8.5], [81.1, 5.8], [92.7, 11.4], [98, 7], [101.0, 2.6]] },
  "Rio Yalu (China e Coreia do Norte)": { rio: ["Yalu", "Amnok"], pts: [[124.35, 39.95], [126.3, 41.15], [128.15, 41.4]] },
  "Rota japonesa de energia e comércio": { mar: [[139.8, 35.2], [135, 33], [129.4, 34.3], [122.5, 26], [115, 15], [105.5, 2.5], [103.8, 1.2], [101.2, 2.5]] },
  "Ligação possível entre Pacífico e Atlântico": { estrada: [[-77.04, -12.05], [-71.97, -13.53], [-68.15, -16.5], [-63.18, -17.78], [-56.1, -15.6], [-49.25, -16.68], [-46.63, -23.55]] },
  "Hidrovia Paraguai-Paraná": { rio: ["Paraguay", "Paraguai", "Paraná"], pts: [[-57.65, -25.3], [-58.6, -27.3], [-60.65, -32.95], [-58.45, -34.2]] },
  "Rota do Mar do Norte (costa siberiana)": { mar: [[33.5, 69.3], [45, 70.5], [60, 71.5], [68, 74], [85, 76], [104, 77.9], [125, 76], [142, 73.2], [160, 70.5], [180, 70], [-171, 66.5], [-169, 65.6]] },
  "Passagem do Noroeste (Ártico canadense)": { mar: [[-60, 62], [-57, 68], [-70, 74], [-82, 74.3], [-95, 74.4], [-106, 74.4], [-117.6, 73], [-124, 71], [-140, 70.7], [-157, 71.6], [-169, 65.8]] },
  "Faixa mais povoada do sudeste e sul": { estrada: [[153.03, -27.47], [151.2, -33.87], [149.13, -35.3], [144.96, -37.81], [138.6, -34.93]] },
  "Rota do minério da Austrália ao Leste Asiático": { mar: [[118.55, -20.2], [115.75, -8.6], [118.2, -1], [119.5, 2], [122, 6], [120, 13], [120, 21], [122.2, 31]] },
  "Ligação terrestre com o Líbano (cortada em 2024)": { estrada: [[51.4, 35.7], [48.5, 34.8], [44.4, 33.33], [40.9, 34.4], [38.25, 34.55], [36.3, 33.52], [35.5, 33.89]] },
  "Oleoduto Leste-Oeste até o Mar Vermelho": { fixo: [[49.68, 25.93], [48.3, 25.1], [46.9, 24.3], [44.6, 24.1], [42.3, 24.2], [39.9, 24.2], [38.06, 24.09]] },
  "Travessia do Canal da Mancha": { fixo: [[1.14, 51.09], [1.45, 51.04], [1.6, 50.98], [1.81, 50.92]] },
  "Linha de vigilância GIUK": { curva: [[-42, 62.5], [-33, 65.5], [-22.5, 65.6], [-15, 64.6], [-6.9, 62], [-3.2, 58.9]] },
  "Rota marítima do Egeu": { mar: [[26.15, 40.0], [25.3, 38.8], [24.6, 37.3], [25.5, 36.2], [27, 35.4]] },
  "Ligação Alexandrópolis → Bulgária → Romênia": { trem: [[25.87, 40.85], [25.6, 42.0], [24.75, 42.15], [23.32, 42.7], [25.96, 43.85], [26.1, 44.43]] },
  "Rota do Canal de Suez ao Pireu": { mar: [[32.35, 31.45], [27, 34.3], [23.6, 37.9]] },
  "Estreitos turcos (Mar Negro → Mármara → Egeu)": { mar: [[29.2, 41.35], [28.95, 40.9], [27.5, 40.75], [26.15, 40.0]] },
  "Oleoduto Baku-Tbilisi-Ceyhan": { fixo: [[49.47, 40.19], [48.9, 40.0], [47.15, 40.65], [46.35, 40.75], [45.05, 41.5], [44.1, 41.6], [43.0, 41.63], [42.7, 41.1], [41.27, 39.91], [39.5, 39.75], [37.6, 39.2], [36.95, 37.75], [35.95, 36.9]] },
  "Faixa do Sahel (Atlântico → Mar Vermelho)": { curva: [[-17.4, 14.7], [-8, 14.3], [2.1, 14.2], [14, 13.6], [25, 13.4], [32.5, 15.3], [38.9, 15.4]] },
  "Estrada de abastecimento Dacar → Bamako": { estrada: [[-17.45, 14.7], [-13.67, 13.77], [-11.44, 14.44], [-8.0, 12.65]] },
  "Estrada de abastecimento Abidjan → Bamako": { estrada: [[-4.02, 5.33], [-5.03, 7.69], [-5.63, 9.46], [-5.67, 11.32], [-8.0, 12.65]] },
  "Nilo Azul: do Planalto Etíope ao Egito": { rio: ["Abay", "El Bahr el Azraq", "Blue Nile", "Nile", "Damietta Branch"], pts: [[37.4, 11.6], [37.9, 10.1], [35.1, 11.2], [32.5, 15.62], [31.55, 18.0], [32.9, 24.1], [31.24, 30.05]] },
  "Ferrovia até o porto de Djibuti": { trem: [[38.74, 9.03], [41.86, 9.6], [43.14, 11.59]] },
  "Caminho até Assab": { estrada: [[38.74, 9.03], [39.63, 11.13], [40.95, 11.8], [42.74, 13.0]] },
  "Caminho até Berbera": { estrada: [[38.74, 9.03], [42.12, 9.31], [42.8, 9.35], [45.01, 10.43]] },
  "Pirenéus": { curva: [[-1.8, 43.3], [-0.8, 42.9], [0.6, 42.7], [1.7, 42.55], [3.15, 42.43]] },
  "Rota marítima Atlântico → Mediterrâneo": { mar: [[-10, 36], [-5.6, 35.95], [-2, 36.2]] },
  "Equador (a órbita geoestacionária fica sobre ele)": { fixo: [[-180, 0], [-90, 0], [0, 0], [90, 0], [180, 0]] },
};

/* ---------- utilidades ---------- */
const RAD = Math.PI / 180;
const dist = (a, b) => {
  let dx = Math.abs(a[0] - b[0]); if (dx > 180) dx = 360 - dx;
  return Math.hypot(dx * Math.cos((a[1] + b[1]) / 2 * RAD), a[1] - b[1]);
};
const round = (p) => [Math.round(p[0] * 1000) / 1000, Math.round(p[1] * 1000) / 1000];
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = pts[a], dx = pts[b][0] - ax, dy = pts[b][1] - ay, len2 = dx * dx + dy * dy;
    let best = 0, idx = -1;
    for (let i = a + 1; i < b; i++) {
      const px = pts[i][0] - ax, py = pts[i][1] - ay;
      const t = len2 ? Math.max(0, Math.min(1, (px * dx + py * dy) / len2)) : 0;
      const d = Math.hypot(px - t * dx, py - t * dy);
      if (d > best) { best = d; idx = i; }
    }
    if (best > tol) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
class Heap {
  constructor() { this.k = []; this.v = []; }
  push(key, val) {
    const k = this.k, v = this.v; let i = k.length; k.push(key); v.push(val);
    while (i) { const p = (i - 1) >> 1; if (k[p] <= key) break; k[i] = k[p]; v[i] = v[p]; i = p; }
    k[i] = key; v[i] = val;
  }
  pop() {
    const k = this.k, v = this.v, top = v[0], key = k.pop(), val = v.pop();
    if (k.length) {
      let i = 0;
      for (;;) {
        let c = 2 * i + 1; if (c >= k.length) break;
        if (c + 1 < k.length && k[c + 1] < k[c]) c++;
        if (k[c] >= key) break;
        k[i] = k[c]; v[i] = v[c]; i = c;
      }
      k[i] = key; v[i] = val;
    }
    return top;
  }
  get size() { return this.k.length; }
}

/* ---------- curva suave (Catmull-Rom) ---------- */
function curva(p) {
  const out = [p[0]];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
    const n = Math.max(4, Math.ceil(dist(b, c) / 0.4));
    for (let s = 1; s <= n; s++) {
      const t = s / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
    }
  }
  return out;
}

/* ---------- mar: grade de 0,05° ---------- */
const RES = 0.05, W = 7200, H = 3600;
// canais e estreitos mais estreitos que a célula: abertos à força
const CANAIS = [
  [[32.33, 31.35], [32.31, 30.6], [32.56, 29.95], [32.58, 29.7]], // Suez
  [[-79.92, 9.45], [-79.92, 9.28], [-79.68, 9.12], [-79.57, 8.95], [-79.5, 8.8]], // Panamá
  [[29.15, 41.28], [29.08, 41.17], [29.06, 41.09], [29.0, 41.02], [28.97, 40.95]], // Bósforo
  [[26.75, 40.45], [26.68, 40.4], [26.45, 40.2], [26.38, 40.14], [26.17, 40.02], [26.05, 39.98]], // Dardanelos
  [[103.4, 1.25], [103.75, 1.17], [104.1, 1.23], [104.4, 1.3]], // Singapura
];
let grid = null;
function buildGrid() {
  const land = new Uint8Array(W * H);
  for (const f of [...load("land"), ...load("minor_islands")]) {
    const g = f.geometry; if (!g) continue;
    for (const poly of g.type === "Polygon" ? [g.coordinates] : g.coordinates) {
      const rows = new Map();
      for (const ring of poly) {
        for (let i = 1; i < ring.length; i++) {
          let [x1, y1] = ring[i - 1], [x2, y2] = ring[i];
          if (y1 === y2) continue;
          const lo = Math.min(y1, y2), hi = Math.max(y1, y2);
          for (let r = Math.ceil((lo + 90) / RES - 0.5); (r + 0.5) * RES - 90 < hi; r++) {
            const y = (r + 0.5) * RES - 90;
            if (y < lo) continue;
            if (!rows.has(r)) rows.set(r, []);
            rows.get(r).push(x1 + (x2 - x1) * (y - y1) / (y2 - y1));
          }
        }
      }
      for (const [r, xs] of rows) {
        xs.sort((a, b) => a - b);
        for (let i = 0; i + 1 < xs.length; i += 2) {
          for (let c = Math.ceil((xs[i] + 180) / RES - 0.5); c < W && (c + 0.5) * RES - 180 < xs[i + 1]; c++) if (c >= 0 && r >= 0 && r < H) land[r * W + c] = 1;
        }
      }
    }
  }
  for (const canal of CANAIS) {
    for (let i = 1; i < canal.length; i++) {
      const n = Math.ceil(dist(canal[i - 1], canal[i]) / (RES / 4));
      for (let s = 0; s <= n; s++) {
        const x = canal[i - 1][0] + (canal[i][0] - canal[i - 1][0]) * s / n;
        const y = canal[i - 1][1] + (canal[i][1] - canal[i - 1][1]) * s / n;
        land[Math.floor((y + 90) / RES) * W + Math.floor((x + 180) / RES)] = 0;
      }
    }
  }
  // distância até a costa (em células, até 8): empurra a rota para o meio dos canais e para longe das praias
  const d = new Uint8Array(W * H).fill(9);
  let front = [];
  for (let i = 0; i < W * H; i++) if (land[i]) { d[i] = 0; front.push(i); }
  for (let k = 1; k <= 8; k++) {
    const next = [];
    for (const i of front) {
      const c = i % W, r = (i / W) | 0;
      for (const j of [r * W + ((c + 1) % W), r * W + ((c + W - 1) % W), r > 0 ? i - W : -1, r < H - 1 ? i + W : -1]) {
        if (j >= 0 && d[j] > k) { d[j] = k; next.push(j); }
      }
    }
    front = next;
  }
  return d;
}
const cellOf = (p) => Math.min(H - 1, Math.floor((p[1] + 90) / RES)) * W + (Math.floor((p[0] + 180) / RES) % W);
const lonlat = (i) => [(i % W + 0.5) * RES - 180, (((i / W) | 0) + 0.5) * RES - 90];
function nearestWater(p) {
  const i0 = cellOf(p); if (grid[i0]) return i0;
  const c0 = i0 % W, r0 = (i0 / W) | 0;
  for (let k = 1; k < 80; k++) {
    let best = -1, bd = Infinity;
    for (let dr = -k; dr <= k; dr++) for (let dc = -k; dc <= k; dc++) {
      if (Math.max(Math.abs(dr), Math.abs(dc)) !== k) continue;
      const j = (r0 + dr) * W + ((c0 + dc + W) % W);
      if (grid[j]) { const q = dist(p, lonlat(j)); if (q < bd) { bd = q; best = j; } }
    }
    if (best >= 0) return best;
  }
  throw new Error("sem água perto de " + p);
}
const g = new Float32Array(W * H), from = new Int32Array(W * H), seen = new Uint32Array(W * H);
let run = 0;
function astar(a, b) {
  run++;
  const goal = lonlat(b), heap = new Heap();
  g[a] = 0; from[a] = -1; seen[a] = run; heap.push(0, a);
  const closed = new Set();
  while (heap.size) {
    const i = heap.pop();
    if (i === b) { const path = []; for (let j = b; j >= 0; j = from[j]) path.push(j); return path.reverse(); }
    if (closed.has(i)) continue; closed.add(i);
    const c = i % W, r = (i / W) | 0, here = lonlat(i);
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const rr = r + dr; if (rr < 0 || rr >= H) continue;
      const j = rr * W + ((c + dc + W) % W);
      if (!grid[j]) continue;
      const there = lonlat(j);
      const cost = g[i] + dist(here, there) * (1 + (9 - grid[j]) * 0.12);
      if (seen[j] !== run || cost < g[j]) { seen[j] = run; g[j] = cost; from[j] = i; heap.push(cost + dist(there, goal), j); }
    }
  }
  throw new Error(`sem caminho marítimo entre ${lonlat(a)} e ${goal}`);
}
// linha reta entre duas células sem chegar mais perto da costa do que as pontas
function clear(i, j) {
  const a = lonlat(i), b = lonlat(j);
  let dx = b[0] - a[0]; if (dx > 180) dx -= 360; if (dx < -180) dx += 360;
  const min = Math.min(grid[i], grid[j], 7);
  const n = Math.ceil(Math.hypot(dx, b[1] - a[1]) / (RES / 2));
  for (let s = 1; s < n; s++) {
    let x = a[0] + dx * s / n; if (x >= 180) x -= 360; if (x < -180) x += 360;
    if (grid[cellOf([x, a[1] + (b[1] - a[1]) * s / n])] < min) return false;
  }
  return true;
}
function mar(pts) {
  grid ||= buildGrid();
  const stops = pts.map(nearestWater);
  let cells = [stops[0]];
  for (let k = 1; k < stops.length; k++) cells.push(...astar(stops[k - 1], stops[k]).slice(1));
  // estica o caminho em degraus da grade
  const pulled = [cells[0]];
  for (let i = 0; i < cells.length - 1;) {
    let j = i + 1;
    while (j + 1 < cells.length && j - i < 60 && clear(i === j ? cells[i] : cells[i], cells[j + 1])) j++;
    pulled.push(cells[j]); i = j;
  }
  let line = pulled.map(lonlat);
  for (let k = 0; k < 2; k++) { // Chaikin: arredonda as quinas
    const s = [line[0]];
    for (let i = 0; i < line.length - 1; i++) {
      const a = line[i], b = line[i + 1];
      if (Math.abs(a[0] - b[0]) > 180) { s.push(a, b); continue; }
      s.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    s.push(line.at(-1)); line = s;
  }
  return line;
}

/* ---------- redes (rios, ferrovias, estradas) ---------- */
function rede(features, pts, peso, emenda) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const box = [Math.min(...xs) - 8, Math.min(...ys) - 8, Math.max(...xs) + 8, Math.max(...ys) + 8];
  const nodes = [], adj = [], ids = new Map(), ends = [];
  const node = (p) => {
    const key = p[0].toFixed(4) + "," + p[1].toFixed(4);
    let i = ids.get(key);
    if (i === undefined) { i = nodes.length; ids.set(key, i); nodes.push(p); adj.push([]); }
    return i;
  };
  const link = (a, b, w) => { const d = dist(nodes[a], nodes[b]) * w; adj[a].push([b, d]); adj[b].push([a, d]); };
  for (const f of features) {
    const gm = f.geometry; if (!gm) continue;
    const w = peso(f.properties);
    for (const l of gm.type === "LineString" ? [gm.coordinates] : gm.coordinates) {
      if (!l.some((p) => p[0] >= box[0] && p[0] <= box[2] && p[1] >= box[1] && p[1] <= box[3])) continue;
      let prev = node(l[0]); ends.push(prev);
      for (let i = 1; i < l.length; i++) { const n = node(l[i]); if (n !== prev) link(prev, n, w); prev = n; }
      ends.push(prev);
    }
  }
  // emenda falhas: liga pontas de trechos a nós vizinhos
  const cell = new Map();
  nodes.forEach((p, i) => { const k = Math.floor(p[0] / emenda) + ":" + Math.floor(p[1] / emenda); (cell.get(k) || cell.set(k, []).get(k)).push(i); });
  for (const e of ends) {
    const [x, y] = nodes[e];
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++)
      for (const j of cell.get((Math.floor(x / emenda) + dx) + ":" + (Math.floor(y / emenda) + dy)) || [])
        if (j !== e && dist(nodes[e], nodes[j]) < emenda) link(e, j, 6);
  }
  const near = (p) => { let best = 0, bd = Infinity; nodes.forEach((q, i) => { const d = dist(p, q); if (d < bd) { bd = d; best = i; } }); return [best, bd]; };
  const stops = pts.map(near);
  const out = [], falhas = [];
  for (let k = 1; k < stops.length; k++) {
    const [a] = stops[k - 1], [b] = stops[k];
    const best = new Map([[a, 0]]), prev = new Map(), heap = new Heap(); heap.push(0, a);
    while (heap.size) {
      const i = heap.pop(); if (i === b) break;
      for (const [j, d] of adj[i]) {
        const c = best.get(i) + d;
        if (!best.has(j) || c < best.get(j)) { best.set(j, c); prev.set(j, i); heap.push(c, j); }
      }
    }
    let seg;
    if (!best.has(b)) { falhas.push(k); seg = [pts[k - 1], pts[k]]; }
    else { seg = []; for (let j = b; j !== undefined; j = j === a ? undefined : prev.get(j)) seg.push(nodes[j]); seg.reverse(); }
    out.push(...(out.length ? seg.slice(1) : seg));
  }
  const longe = stops.map(([, d], i) => [i, d]).filter(([, d]) => d > 0.35).map(([i, d]) => `ponto ${i} a ${d.toFixed(1)}°`);
  return { line: out, avisos: [...falhas.map((k) => `sem ligação no trecho ${k}`), ...longe] };
}
const cache = {};
const feats = (f) => (cache[f] ||= load(f));
const rios = () => (cache.rios ||= [...feats("rivers_lake_centerlines"), ...feats("rivers_europe"), ...feats("rivers_north_america")]);

/* ---------- geração ---------- */
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(atlas, "tim_marshall.js"), "utf8"), sandbox);
const labels = new Set();
(function walk(o) {
  if (!o || typeof o !== "object") return;
  if (Array.isArray(o.coords) && o.label) { labels.add(o.label); return; }
  Object.values(o).forEach(walk);
})(sandbox.window);
for (const l of labels) if (!SPEC[l]) console.warn("SEM ESPECIFICAÇÃO:", l);
for (const l of Object.keys(SPEC)) if (!labels.has(l)) console.warn("NÃO USADA:", l);

const rotas = {};
for (const [label, s] of Object.entries(SPEC)) {
  const parts = [], avisos = [];
  for (const t of [s, s.mais].filter(Boolean)) {
    if (t.mar) parts.push(mar(t.mar));
    else if (t.curva) parts.push(curva(t.curva));
    else if (t.fixo) parts.push(t.fixo);
    else {
      const nomes = new Set(t.rio || []);
      const r = t.rio ? rede(rios(), t.pts, (p) => (nomes.has(p.name) ? 1 : 4), 0.06)
        : t.trem ? rede(feats("railroads"), t.trem, () => 1, 0.04)
        : rede(feats("roads"), t.estrada, (p) => (p.type === "Ferry Route" ? 5 : p.type === "Major Highway" ? 1 : 1.15), 0.04);
      parts.push(r.line); avisos.push(...r.avisos);
    }
  }
  // quebra no antimeridiano
  const out = [];
  for (const line of parts) {
    let cur = [line[0]];
    for (let i = 1; i < line.length; i++) {
      if (Math.abs(line[i][0] - line[i - 1][0]) > 180 && !s.fixo) { out.push(cur); cur = []; }
      cur.push(line[i]);
    }
    out.push(cur);
  }
  rotas[label] = out.filter((l) => l.length > 1).map((l) => simplify(l, s.fixo ? 0 : 0.006).map(round));
  console.log(label, "→", rotas[label].flat().length, "pts", avisos.length ? "  AVISO: " + avisos.join("; ") : "");
}
const out = `/* Gerado por scripts/geografico-build/rotas.mjs — Natural Earth 1:10m (domínio público). Não editar à mão. */\nwindow.GEO_ROTAS = ${JSON.stringify(rotas)};\n`;
fs.writeFileSync(path.join(atlas, "rotas_data.js"), out);
console.log("rotas_data.js", (out.length / 1024).toFixed(0), "KB");
