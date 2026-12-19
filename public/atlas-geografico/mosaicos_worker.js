/* Worker dos mosaicos de biomas e de gelo marinho em % do ano.
   Baixa e descompacta as grades, pinta os mosaicos de 256 × 256 e responde ao bioma de um ponto,
   tudo fora da thread principal (antes cada mosaico travava a tela por alguns milissegundos).
   Mensagens: {id, t:"bioma"|"gelo"|"biomaEm", ...}  →  {id, png}|{id, v}|{id, erro}. */
"use strict";
let cores = null; // cores dos biomas: [ [r,g,b] | null, ... ]
let gradeBioma = null, promBioma = null;
let gradeGelo = null, promGelo = null;
const GELO_CLASSES = [[10, 219, 238, 249], [25, 169, 214, 239], [50, 107, 176, 224], [75, 59, 120, 196], [90, 58, 71, 159], [100, 43, 29, 107]];

function carregar(url) {
  return fetch(url).then((r) => {
    if (!r.ok) throw new Error(url);
    return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  }).then((b) => new Uint8Array(b));
}
function carregarBioma(base) {
  if (gradeBioma) return Promise.resolve(gradeBioma);
  return promBioma || (promBioma = carregar(base + "bioma.bin.gz?v=1").then((g) => (gradeBioma = g)).catch((e) => { promBioma = null; throw e; }));
}
function carregarGelo(base) {
  if (gradeGelo) return Promise.resolve(gradeGelo);
  return promGelo || (promGelo = carregar(base + "gelo_ano.bin.gz?v=1").then((g) => (gradeGelo = g)).catch((e) => { promGelo = null; throw e; }));
}
const biomaIdx = (lon, lat) => {
  const c = Math.min(3599, Math.max(0, Math.floor((lon + 180) / 0.1)));
  const r = Math.min(1799, Math.max(0, Math.floor((90 - lat) / 0.1)));
  return gradeBioma[r * 3600 + c];
};
const latDe = (z, y, py) => {
  const my = Math.PI * (1 - (2 * (y + (py + 0.5) / 256)) / Math.pow(2, z));
  return (Math.atan(Math.sinh(my)) * 180) / Math.PI;
};
const lonDe = (z, x, px) => ((x + (px + 0.5) / 256) / Math.pow(2, z)) * 360 - 180;

async function png(img) {
  const cv = new OffscreenCanvas(256, 256);
  cv.getContext("2d").putImageData(img, 0, 0);
  return (await cv.convertToBlob({ type: "image/png" })).arrayBuffer();
}
async function mosaicoBioma(z, x, y) {
  const img = new ImageData(256, 256), d = img.data;
  for (let py = 0; py < 256; py++) {
    const lat = latDe(z, y, py);
    for (let px = 0; px < 256; px++) {
      const b = biomaIdx(lonDe(z, x, px), lat);
      if (!b) continue;
      const c = cores[b], o = (py * 256 + px) * 4;
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    }
  }
  return png(img);
}
async function mosaicoGelo(z, x, y) {
  const img = new ImageData(256, 256), d = img.data;
  for (let py = 0; py < 256; py++) {
    const lat = latDe(z, y, py);
    if (Math.abs(lat) < 30) continue;
    const r = Math.min(719, Math.max(0, Math.floor((90 - lat) / 0.25)));
    for (let px = 0; px < 256; px++) {
      const c = Math.min(1439, Math.max(0, Math.floor((lonDe(z, x, px) + 180) / 0.25)));
      const v = gradeGelo[r * 1440 + c];
      if (!v || v > 100) continue;
      const k = GELO_CLASSES.find((q) => v <= q[0]), o = (py * 256 + px) * 4;
      d[o] = k[1]; d[o + 1] = k[2]; d[o + 2] = k[3]; d[o + 3] = 255;
    }
  }
  return png(img);
}
function biomaPerto(lon, lat) {
  let b = biomaIdx(lon, lat);
  if (b) return b;
  // litoral: procura o bioma mais próximo num raio de ≈ 0,3°
  for (const [dx, dy] of [[0.1, 0], [-0.1, 0], [0, 0.1], [0, -0.1], [0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) {
    b = biomaIdx(lon + dx, lat + dy);
    if (b) return b;
  }
  return 0;
}

self.onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.cores) cores = m.cores;
    if (m.t === "bioma") {
      await carregarBioma(m.base);
      const buf = await mosaicoBioma(m.z, m.x, m.y);
      self.postMessage({ id: m.id, png: buf }, [buf]);
    } else if (m.t === "gelo") {
      await carregarGelo(m.base);
      const buf = await mosaicoGelo(m.z, m.x, m.y);
      self.postMessage({ id: m.id, png: buf }, [buf]);
    } else if (m.t === "biomaEm") {
      await carregarBioma(m.base);
      self.postMessage({ id: m.id, v: biomaPerto(m.lon, m.lat) });
    } else if (m.t === "pre") {
      if (m.qual === "bioma") await carregarBioma(m.base); else await carregarGelo(m.base);
      self.postMessage({ id: m.id, v: 1 });
    }
  } catch (err) {
    self.postMessage({ id: m.id, erro: String((err && err.message) || err) });
  }
};
