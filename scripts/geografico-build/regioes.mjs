// Gera public/atlas-geografico/regioes.json.gz: estados, províncias e regiões administrativas do mundo (nível 1),
// para mostrar a região sob o mouse (balão do país) e na seleção.
// Fonte: Natural Earth 1:10m "Admin 1 – States, Provinces" (domínio público), em
// "Fontes de Dados/regioes-naturalearth-admin1/ne_10m_admin_1_states_provinces.geojson".
// Nomes: campo name_pt do Natural Earth (tradução dele, nem sempre a grafia usual no Brasil).
// Formato (JSON em gzip): { v, fonte, r: [[nome, tipo, iso2, [x0,y0,x1,y1], polis], ...] }
//   coordenadas em centésimos de grau (inteiros); cada anel é uma lista plana [x0,y0,dx,dy,dx,dy…] (primeiro ponto absoluto, depois diferenças);
//   polis = lista de polígonos, cada um uma lista de anéis (o primeiro é o externo, os demais são buracos).
//   Linhas simplificadas por Douglas-Peucker (0,015°); anéis menores que 0,02° de lado são descartados.
// Uso: node scripts/geografico-build/regioes.mjs
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(aqui, "..", "..");
const SRC = path.resolve(RAIZ, "..", "Fontes de Dados", "regioes-naturalearth-admin1", "ne_10m_admin_1_states_provinces.geojson");
const OUT = path.join(RAIZ, "public", "atlas-geografico", "regioes.json.gz");
const TOL = 0.015;

// tipo da divisão (type_en do Natural Earth) em português; o que não está aqui fica sem tipo
const TIPOS = {
  Province: "província", State: "estado", Region: "região", District: "distrito", County: "condado", Department: "departamento",
  Municipality: "município", Prefecture: "prefeitura", Governorate: "governadoria", Governarate: "governadoria",
  "Autonomous Region": "região autônoma", "Autonomous Community": "comunidade autônoma", "Autonomous Province": "província autônoma",
  "Autonomous Republic": "república autônoma", "Autonomous City": "cidade autônoma", "Autonomous District": "distrito autônomo",
  "Autonomous Okrug": "distrito autônomo", Oblast: "oblast", Krai: "krai", Republic: "república", Territory: "território",
  "Union Territory": "território da União", "Federal District": "distrito federal", "Capital Territory": "território da capital",
  "National Capital Territory": "território da capital", "Special Administrative Region": "região administrativa especial",
  "Special Municipality": "município especial", Canton: "cantão", Parish: "paróquia", Emirate: "emirado", City: "cidade",
  "Metropolitan department": "departamento metropolitano", Voivodeship: "voivodia", Division: "divisão", Commune: "comuna",
  "Unitary Authority": "autoridade unitária", "Administrative County": "condado administrativo", Atoll: "atol", Island: "ilha",
  "Statistical Region": "região estatística", "Regional Council": "conselho regional", "Administrative State": "estado",
  Emirates: "emirado", "Metropolitan Borough": "distrito metropolitano", "London Borough": "distrito de Londres", Borough: "distrito",
  Land: "estado", "Federal State": "estado", Kingdom: "reino", Zone: "zona", "Administrative Zone": "zona administrativa", Quarter: "bairro",
  Sheading: "sheading", Shire: "condado", Voivodship: "voivodia", Okrug: "distrito", Raion: "distrito", Rayon: "distrito",
};
const tipoPt = (t) => (t ? TIPOS[String(t).split("|")[0].trim()] || "" : "");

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

// anel simplificado, em centésimos de grau, sem pontos repetidos; null se virou degenerado
function anel(r) {
  let pts = dp(r.slice(0, -1), TOL).map(([x, y]) => [Math.round(x * 100), Math.round(y * 100)]);
  pts = pts.filter((p, i) => i === 0 || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1]);
  if (pts.length < 3) return null;
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  if (Math.max(...xs) - Math.min(...xs) < 2 && Math.max(...ys) - Math.min(...ys) < 2) return null;
  const flat = [pts[0][0], pts[0][1]];
  for (let i = 1; i < pts.length; i++) flat.push(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return { flat, pts };
}

const gj = JSON.parse(fs.readFileSync(SRC, "utf8"));
const saida = [];
let nPts = 0, sem = 0;
for (const f of gj.features) {
  const p = f.properties;
  const g = f.geometry;
  if (!g) continue;
  const polis = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  const outPolis = [];
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const poli of polis) {
    const aneis = [];
    poli.forEach((r, i) => {
      const a = anel(r);
      if (!a) return;
      if (i > 0 && !aneis.length) return; // buraco sem anel externo
      aneis.push(a.flat);
      nPts += a.pts.length;
      if (i === 0) for (const [x, y] of a.pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    });
    if (aneis.length) outPolis.push(aneis);
  }
  if (!outPolis.length) { sem++; continue; }
  let nome = p.name_pt || p.name || p.name_en;
  if (!nome) continue;
  let tipo = tipoPt(p.type_en);
  // a tradução do Natural Earth vem às vezes como "de Tarapacá", "da Jämtland", "concelho de Ribeira Brava": tira o prefixo
  nome = nome.replace(/^(concelho|distrito|região|província|condado)\s+(de|do|da)\s+/i, "").replace(/^(de|do|da|das|dos)\s+/i, "");
  nome = nome.charAt(0).toUpperCase() + nome.slice(1);
  // correções pontuais de grafia
  if (p.iso_a2 === "BR" && nome === "Federal") { nome = "Distrito Federal"; tipo = ""; }
  if (nome === "Sujuão") nome = "Sichuan";
  saida.push([nome, tipo, p.iso_a2 || "", [x0, y0, x1, y1], outPolis]);
}

const obj = { v: 1, fonte: "Natural Earth 1:10m, Admin 1 – States, Provinces (domínio público)", r: saida };
const gz = zlib.gzipSync(Buffer.from(JSON.stringify(obj)), { level: 9 });
fs.writeFileSync(OUT, gz);
console.log(`${saida.length} regiões (${sem} sem geometria útil), ${nPts} pontos, ${(gz.length / 1e6).toFixed(2)} MB gz → ${path.relative(RAIZ, OUT)}`);
