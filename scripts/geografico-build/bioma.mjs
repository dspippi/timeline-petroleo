// Gera public/atlas-geografico/bioma.bin.gz: grade de biomas de 0,1° (3600 × 1800, linha 0 = 90°N) a partir de
// RESOLVE Ecoregions 2017 (Dinerstein et al., 2017, BioScience; CC BY 4.0), em "Fontes de Dados/biomas-resolve-ecoregions2017/".
// Cada célula guarda o número do bioma (1–14; 15 = rocha e gelo; 0 = sem dado). Rasteriza por varredura de linhas (par-ímpar).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(aqui, "..", "..");
const SRC = path.resolve(RAIZ, "..", "Fontes de Dados", "biomas-resolve-ecoregions2017", "Ecoregions2017.zip");
const OUT = path.join(RAIZ, "public", "atlas-geografico", "bioma.bin.gz");
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "bioma-"));
execFileSync("unzip", ["-oq", SRC, "Ecoregions2017.shp", "Ecoregions2017.dbf", "-d", TMP]);

const RES = 0.1, W = 3600, H = 1800;

// atributos (dbf)
const d = fs.readFileSync(path.join(TMP, "Ecoregions2017.dbf"));
const n = d.readUInt32LE(4), hl = d.readUInt16LE(8), rl = d.readUInt16LE(10);
const campos = [];
for (let o = 32, off = 1; d[o] !== 0x0d; o += 32) {
  const len = d[o + 16];
  campos.push({ nm: d.toString("latin1", o, o + 11).replace(/\0.*/, ""), len, off });
  off += len;
}
const campo = (nm) => campos.find((c) => c.nm === nm);
const cBio = campo("BIOME_NUM"), cNome = campo("BIOME_NAME");
const biomaDe = (i) => {
  const s = hl + i * rl;
  const nome = d.toString("utf8", s + cNome.off, s + cNome.off + cNome.len).trim();
  const num = Math.round(parseFloat(d.toString("latin1", s + cBio.off, s + cBio.off + cBio.len)));
  return nome === "N/A" ? 15 : num;
};

// geometria (shp, tipo 5 = polígono)
const b = fs.readFileSync(path.join(TMP, "Ecoregions2017.shp"));
const grade = new Uint8Array(W * H);
let o = 100, reg = 0;
while (o + 8 <= b.length && reg < n) {
  const len = b.readInt32BE(o + 4) * 2;
  const c = o + 8;
  if (b.readInt32LE(c) === 5) {
    const nPartes = b.readInt32LE(c + 36), nPts = b.readInt32LE(c + 40);
    const partes = [];
    for (let i = 0; i < nPartes; i++) partes.push(b.readInt32LE(c + 44 + 4 * i));
    const p0 = c + 44 + 4 * nPartes;
    const cruz = new Map();
    for (let i = 0; i < nPartes; i++) {
      const ini = partes[i], fim = i + 1 < nPartes ? partes[i + 1] : nPts;
      let x0 = b.readDoubleLE(p0 + 16 * ini), y0 = b.readDoubleLE(p0 + 16 * ini + 8);
      for (let k = ini + 1; k < fim; k++) {
        const x1 = b.readDoubleLE(p0 + 16 * k), y1 = b.readDoubleLE(p0 + 16 * k + 8);
        if (y0 !== y1) {
          const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
          // linhas r com centro lat = 90 - (r + 0.5) * RES dentro de [ya, yb)
          const rIni = Math.max(0, Math.ceil((90 - yb) / RES - 0.5)), rFim = Math.min(H - 1, Math.floor((90 - ya) / RES - 0.5));
          for (let r = rIni; r <= rFim; r++) {
            const lat = 90 - (r + 0.5) * RES;
            if (lat < ya || lat >= yb) continue;
            const x = x0 + ((lat - y0) / (y1 - y0)) * (x1 - x0);
            let l = cruz.get(r);
            if (!l) cruz.set(r, (l = []));
            l.push(x);
          }
        }
        x0 = x1; y0 = y1;
      }
    }
    const bio = biomaDe(reg);
    for (const [r, xs] of cruz) {
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const cA = Math.max(0, Math.ceil((xs[k] + 180) / RES - 0.5)), cB = Math.min(W - 1, Math.floor((xs[k + 1] + 180) / RES - 0.5));
        for (let col = cA; col <= cB; col++) grade[r * W + col] = bio;
      }
    }
    reg++;
  }
  o = c + len;
}
fs.rmSync(TMP, { recursive: true, force: true });
const gz = zlib.gzipSync(Buffer.from(grade), { level: 9 });
fs.writeFileSync(OUT, gz);
const cont = new Array(16).fill(0);
for (const v of grade) cont[v]++;
console.log(`ecorregiões ${reg}; ${(gz.length / 1024).toFixed(0)} KB; células por bioma:`, cont.join(" "));
