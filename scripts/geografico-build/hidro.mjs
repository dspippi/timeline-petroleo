// Gera public/atlas-geografico/hidro_data.js (traçado dos grandes rios e contorno dos grandes lagos)
// e public/atlas-geografico/hidro_detalhe.json (rios secundários e afluentes, carregados depois do mapa)
// a partir do Natural Earth 1:10m (domínio público, github.com/nvkelso/natural-earth-vector, pasta geojson/):
//   ne_10m_rivers_lake_centerlines.geojson e ne_10m_lakes.geojson
// Uso: node scripts/geografico-build/hidro.mjs <pasta com os dois arquivos>
import fs from "node:fs";
import path from "node:path";

const src = process.argv[2];
if (!src) throw new Error("Informe a pasta com os GeoJSON do Natural Earth.");
const root = path.resolve(import.meta.dirname, "../..");
const load = (f) => JSON.parse(fs.readFileSync(path.join(src, f), "utf8")).features;

// id em geo_data.js -> nomes de trechos no Natural Earth
const RIOS = {
  amazonas: ["Amazonas", "Ucayali"],
  nilo: ["Nile", "Victoria Nile", "Albert Nile", "Bahr el Jebel", "El Bahr el Abyad", "Damietta Branch", "Rosetta Branch", "El Bahr el Azraq", "Abay"],
  yangtze: ["Yangtze", "Chang Jiang", "Jinsha", "Tongtian", "Tuotuo"],
  mississipi: ["Mississippi", "Missouri"],
  congo_r: ["Congo", "Lualaba"],
  parana: ["Paraná"],
  danubio: ["Danube", "Donau", "Bratul Sulina", "Bratul Chillia", "Bratul Sfintu Gheorghe"],
  volga: ["Volga"],
  tigre: ["Tigris", "Dicle", "Euphrates", "Firat", "Al Furat", "Shatt al Arab"],
  ganges: ["Ganges"],
  indo: ["Indus", "Shiquan"],
  mekong: ["Mekong", "Lancang"],
  niger: ["Niger"],
  obi: ["Ob", "Irtysh", "Ertis", "Ertix"],
  ienissei: ["Yenisey", "Verkhniy Yenisey"],
};

const LAGOS = {
  "Lake Superior": "Lago Superior", "Lake Michigan": "Lago Michigan", "Lake Huron": "Lago Huron", "Lake Erie": "Lago Erie",
  "Lake Ontario": "Lago Ontário", "Great Bear Lake": "Grande Lago do Urso", "Great Slave Lake": "Grande Lago do Escravo",
  "Lake Winnipeg": "Lago Winnipeg", "Great Salt Lake": "Grande Lago Salgado", "Lago de Nicaragua": "Lago Nicarágua",
  "Lago Titicaca": "Lago Titicaca", "Lake Victoria": "Lago Vitória", "Lake Tanganyika": "Lago Tanganica",
  "Lake Malawi": "Lago Malawi", "Lake Chad": "Lago Chade", "Lake Turkana": "Lago Turkana", "Lake Albert": "Lago Alberto",
  "Lake Tana": "Lago Tana", "Lake Volta": "Lago Volta", "Lake Nasser": "Lago Nasser", "Lake Kariba": "Lago Kariba",
  "Lake Ladoga": "Lago Ladoga", "Lake Onega": "Lago Onega", "Vänern": "Lago Vänern", "Lake Baikal": "Lago Baikal",
  "Lake Balkhash": "Lago Balkhash", "Issyk-Kul": "Lago Issyk-Kul", "North Aral Sea": "Mar de Aral (norte)",
  "South Aral Sea": "Mar de Aral (sul)", "Lake Urmia": "Lago Urmia", "Lake Van": "Lago Van", "Qinghai Hu": "Lago Qinghai",
  "Dead Sea": "Mar Morto", "Lake Eyre North": "Lago Eyre",
};

const round = (p) => [Math.round(p[0] * 1000) / 1000, Math.round(p[1] * 1000) / 1000];

// Douglas-Peucker
function simplify(pts, tol) {
  if (pts.length < 3) return pts.map(round);
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = pts[a];
    const dx = pts[b][0] - ax, dy = pts[b][1] - ay;
    const len2 = dx * dx + dy * dy;
    let best = 0, idx = -1;
    for (let i = a + 1; i < b; i++) {
      const px = pts[i][0] - ax, py = pts[i][1] - ay;
      const t = len2 ? Math.max(0, Math.min(1, (px * dx + py * dy) / len2)) : 0;
      const d = Math.hypot(px - t * dx, py - t * dy);
      if (d > best) { best = d; idx = i; }
    }
    if (best > tol) {
      keep[idx] = 1;
      stack.push([a, idx], [idx, b]);
    }
  }
  return pts.filter((_, i) => keep[i]).map(round);
}

const length = (l) => l.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0);

const rivers = {};
const feats = load("ne_10m_rivers_lake_centerlines.geojson");
for (const [id, names] of Object.entries(RIOS)) {
  const lines = [];
  for (const f of feats) {
    if (!names.includes(f.properties.name) || !f.geometry) continue;
    const g = f.geometry;
    for (const l of g.type === "LineString" ? [g.coordinates] : g.coordinates) lines.push(simplify(l, 0.006));
  }
  // O Natural Earth encerra o Amazonas antes do estuário: completa o canal norte até o Atlântico.
  if (id === "amazonas") lines.push([[-52.664, -1.57], [-51.95, -1.43], [-51.6, -0.9], [-51.05, -0.02], [-50.2, 0.6], [-49.5, 1.0]]);
  // Idem para o Yangtzé: liga o último ponto ao mar, ao norte de Xangai.
  if (id === "yangtze") {
    const fim = lines.flat().reduce((a, b) => (b[0] > a[0] ? b : a));
    lines.push([fim, [120.3, 31.95], [120.95, 31.78], [121.4, 31.52], [121.95, 31.35]]);
  }
  if (!lines.length) { console.warn("sem traçado:", id); continue; }
  // ponto do rótulo: meio do trecho mais longo
  const main = [...lines].sort((a, b) => length(b) - length(a))[0];
  let acc = 0;
  const half = length(main) / 2;
  let mid = main[0];
  for (let i = 1; i < main.length; i++) {
    acc += Math.hypot(main[i][0] - main[i - 1][0], main[i][1] - main[i - 1][1]);
    if (acc >= half) { mid = main[i]; break; }
  }
  rivers[id] = { m: mid, l: lines };
  const all = lines.flat();
  console.log(id, lines.length, "trechos", all.length, "pts",
    "lon", Math.min(...all.map((p) => p[0])), Math.max(...all.map((p) => p[0])),
    "lat", Math.min(...all.map((p) => p[1])), Math.max(...all.map((p) => p[1])));
}

const lakes = [];
const found = new Set();
for (const f of load("ne_10m_lakes.geojson")) {
  const name = f.properties.name;
  if (!LAGOS[name] || !f.geometry) continue;
  found.add(name);
  const g = f.geometry;
  const polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  lakes.push({ n: LAGOS[name], g: polys.map((p) => p.map((r) => simplify(r, 0.006))).filter((p) => p[0].length >= 4).map((p) => p.filter((r) => r.length >= 4)) });
}
console.log("lagos não encontrados:", Object.keys(LAGOS).filter((n) => !found.has(n)).join(", ") || "nenhum");

const out = `/* Gerado por scripts/geografico-build/hidro.mjs — Natural Earth 1:10m (domínio público). Não editar à mão. */\nwindow.GEO_HIDRO = ${JSON.stringify({ rivers, lakes })};\n`;
fs.writeFileSync(path.join(root, "public/atlas-geografico/hidro_data.js"), out);
console.log("hidro_data.js", (out.length / 1024).toFixed(0), "KB");

// Rios secundários e afluentes: os trechos que não estão acima, até a categoria 7 do Natural Earth.
// z = zoom do mapa a partir do qual aparecem.
const principais = new Set(Object.values(RIOS).flat());
const sec = [];
const NOMES = {
  Huang: "Rio Amarelo", Rhine: "Rio Reno", Jordan: "Rio Jordão", Amur: "Rio Amur", Brahmaputra: "Rio Brahmaputra", Ohio: "Rio Ohio",
  Madeira: "Rio Madeira", Murray: "Rio Murray", Orange: "Rio Orange", Yamuna: "Rio Yamuna", "Amu Darya": "Amu Dária", "Syr Darya": "Sir Dária",
};
for (const f of feats) {
  const p = f.properties, g = f.geometry;
  if (!g || p.scalerank > 7 || principais.has(p.name)) continue;
  const z = p.scalerank <= 4 ? 2.5 : p.scalerank <= 6 ? 3.8 : 5;
  const nome = String(p.name_pt || p.name_en || p.name || "").replace(/\s+/g, " ").trim();
  const n = NOMES[String(p.name || "").replace(/\s+/g, " ")] || nome;
  for (const l of g.type === "LineString" ? [g.coordinates] : g.coordinates) sec.push([z, n, simplify(l, 0.008)]);
}
const det = JSON.stringify(sec);
fs.writeFileSync(path.join(root, "public/atlas-geografico/hidro_detalhe.json"), det);
console.log("hidro_detalhe.json", sec.length, "trechos", (det.length / 1024).toFixed(0), "KB");
