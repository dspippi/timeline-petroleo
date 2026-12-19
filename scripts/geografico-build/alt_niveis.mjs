// Gera public/atlas-geografico/alt_niveis.pack e alt_niveis_idx.bin: mosaicos PNG já pintados com as faixas de altitude
// (0–200, 200–500, 500–1.000, 1.000–2.000, 2.000–3.000, 3.000–4.000, 4.000–5.000 e acima de 5.000 m; mar transparente), zoom 0 a 6.
// Fonte: mosaicos Terrarium (Mapzen / AWS Open Data, a partir de NASA SRTM e outras), a mesma do mapa ao vivo. Cópia de origem em
// "Fontes de Dados/relevo-terrarium-z0-6/<z>/<x>/<y>.png" (baixada por este script, fora do Git).
// Formato: o .pack é a concatenação dos PNG; o índice tem, para cada mosaico (zoom, depois x, depois y), 2 × uint32 LE: deslocamento e tamanho
// (tamanho 0 = mosaico sem terra, todo transparente). Posição no índice = (4^z − 1)/3 + x·2^z + y.
// Uso: node scripts/geografico-build/alt_niveis.mjs
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(aqui, "..", "..");
const SRC = path.resolve(RAIZ, "..", "Fontes de Dados", "relevo-terrarium-z0-6");
const OUT = path.join(RAIZ, "public", "atlas-geografico");
const ZMAX = 6;

// faixas: limite superior (m) e cor; deve coincidir com ALT_NIVEIS do ml.js
const FAIXAS = [
  [200, "#4c9f70"], [500, "#a6cf6a"], [1000, "#f3e07a"], [2000, "#f0a64a"],
  [3000, "#d9703a"], [4000, "#a8452f"], [5000, "#7b2f3c"], [Infinity, "#f2f2f5"],
];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

// ---------- PNG: leitura (8 bits, RGB ou RGBA, sem entrelaçamento) ----------
function lerPng(buf) {
  let p = 8, w = 0, h = 0, tipo = 0;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), nome = buf.toString("latin1", p + 4, p + 8);
    if (nome === "IHDR") { w = buf.readUInt32BE(p + 8); h = buf.readUInt32BE(p + 12); if (buf[p + 16] !== 8 || buf[p + 20] !== 0) throw new Error("PNG fora do formato"); tipo = buf[p + 17]; }
    else if (nome === "IDAT") idat.push(buf.subarray(p + 8, p + 8 + len));
    p += 12 + len;
  }
  const bpp = tipo === 2 ? 3 : tipo === 6 ? 4 : 0;
  if (!bpp) throw new Error("tipo de cor " + tipo);
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * bpp;
  const out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    const lin = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? out[y * stride + i - bpp] : 0;
      const b = y ? out[(y - 1) * stride + i] : 0;
      const c = i >= bpp && y ? out[(y - 1) * stride + i - bpp] : 0;
      let v = lin[i];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[y * stride + i] = v & 255;
    }
  }
  return { w, h, bpp, px: out };
}

// ---------- PNG: escrita com paleta de 4 bits ----------
const crc = (b) => zlib.crc32(b) >>> 0;
function bloco(nome, dados) {
  const n = Buffer.alloc(4); n.writeUInt32BE(dados.length);
  const corpo = Buffer.concat([Buffer.from(nome, "latin1"), dados]);
  const c = Buffer.alloc(4); c.writeUInt32BE(crc(corpo));
  return Buffer.concat([n, corpo, c]);
}
const PALETA = [[0, 0, 0], ...FAIXAS.map(([, h]) => rgb(h))];
function escrevePng(idx) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(256, 0); ihdr.writeUInt32BE(256, 4); ihdr[8] = 4; ihdr[9] = 3;
  const linhas = Buffer.alloc(256 * (1 + 128));
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x += 2) linhas[y * 129 + 1 + (x >> 1)] = (idx[y * 256 + x] << 4) | idx[y * 256 + x + 1];
  }
  const plte = Buffer.from(PALETA.flat());
  const trns = Buffer.from([0]);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    bloco("IHDR", ihdr), bloco("PLTE", plte), bloco("tRNS", trns),
    bloco("IDAT", zlib.deflateSync(linhas, { level: 9 })), bloco("IEND", Buffer.alloc(0)),
  ]);
}

// ---------- download com cópia local ----------
async function baixa(z, x, y) {
  const f = path.join(SRC, String(z), String(x), y + ".png");
  if (fs.existsSync(f) && fs.statSync(f).size > 100) return fs.readFileSync(f);
  const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;
  for (let t = 0; t < 5; t++) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(String(r.status));
      const b = Buffer.from(await r.arrayBuffer());
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, b);
      return b;
    } catch (e) {
      if (t === 4) throw new Error(`falhou ${url}: ${e.message}`);
      await new Promise((ok) => setTimeout(ok, 800 * (t + 1)));
    }
  }
}

function pinta(png) {
  const { px, bpp } = lerPng(png);
  const idx = new Uint8Array(256 * 256);
  let terra = 0;
  for (let i = 0; i < 65536; i++) {
    const e = px[i * bpp] * 256 + px[i * bpp + 1] + px[i * bpp + 2] / 256 - 32768;
    if (e <= 0) continue;
    let k = 0;
    while (e >= FAIXAS[k][0]) k++;
    idx[i] = k + 1;
    terra++;
  }
  return terra ? idx : null;
}

// ---------- principal ----------
const jobs = [];
for (let z = 0; z <= ZMAX; z++) for (let x = 0; x < 2 ** z; x++) for (let y = 0; y < 2 ** z; y++) jobs.push([z, x, y]);
console.log("mosaicos:", jobs.length);
const total = (4 ** (ZMAX + 1) - 1) / 3;
const indice = Buffer.alloc(total * 8);
const partes = [];
let desloc = 0, feitos = 0, vazios = 0;
const resultados = new Array(jobs.length);
let prox = 0;
async function trabalhador() {
  while (prox < jobs.length) {
    const i = prox++;
    const [z, x, y] = jobs[i];
    const idx = pinta(await baixa(z, x, y));
    resultados[i] = idx ? escrevePng(idx) : null;
    if (++feitos % 250 === 0) console.log(feitos, "/", jobs.length);
  }
}
await Promise.all(Array.from({ length: 8 }, trabalhador));
jobs.forEach(([z, x, y], i) => {
  const pos = (4 ** z - 1) / 3 + x * 2 ** z + y;
  const b = resultados[i];
  if (!b) { vazios++; return; }
  indice.writeUInt32LE(desloc, pos * 8);
  indice.writeUInt32LE(b.length, pos * 8 + 4);
  partes.push(b);
  desloc += b.length;
});
fs.writeFileSync(path.join(OUT, "alt_niveis.pack"), Buffer.concat(partes));
fs.writeFileSync(path.join(OUT, "alt_niveis_idx.bin"), indice);
console.log(`pack: ${(desloc / 1e6).toFixed(1)} MB, ${jobs.length - vazios} mosaicos com terra, ${vazios} vazios`);
