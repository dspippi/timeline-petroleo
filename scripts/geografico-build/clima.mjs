// Gera public/atlas-geografico/clima_mensal.bin.gz: normais climáticas mensais (temperatura e chuva)
// sobre os continentes, para o mapa mês a mês e a ficha do lugar (climograma).
//
// Fonte: University of Delaware Air Temperature & Precipitation v5.01, médias de longo prazo 1981–2010,
// grade de 0,5°, distribuída pela NOAA PSL (https://psl.noaa.gov/data/gridded/data.UDel_AirT_Precip.html).
// Arquivos de origem (pasta "Fontes de Dados/clima-udel-v501", fora do Git):
//   air.mon.v501.ltm.1981-2010.nc     temperatura do ar, °C
//   precip.mon.v501.ltm.1981-2010.nc  precipitação, cm/mês
//
// Uso: node scripts/geografico-build/clima.mjs [pasta com os dois .nc]
//
// Formato de saída (gzip de):
//   "GCL1" | u16 W=720 | u16 H=360 | u32 L (células com dado) | máscara de W*H bits (linha 0 = 89,75°N,
//   coluna 0 = −179,75°; bit i&7 do byte i>>3) | 24 planos de L valores int16 (12 de temperatura em 0,1 °C,
//   12 de chuva em mm), cada plano gravado como L bytes baixos seguidos de L bytes altos.
//   Codificação de cada plano: diferença para o mês anterior (a partir de fevereiro) e, em seguida,
//   diferença para a célula anterior na ordem da máscara. Só arredonda a 0,1 °C e 1 mm; nada mais é alterado.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { readNetcdf3 } from "./netcdf3.mjs";

const root = path.resolve(import.meta.dirname, "../..");
const src = path.resolve(process.argv[2] || path.join(root, "../Fontes de Dados/clima-udel-v501"));
const OUT = path.join(root, "public/atlas-geografico/clima_mensal.bin.gz");
const W = 720, H = 360, N = W * H;

const air = readNetcdf3(path.join(src, "air.mon.v501.ltm.1981-2010.nc"));
const pre = readNetcdf3(path.join(src, "precip.mon.v501.ltm.1981-2010.nc"));
for (const nc of [air, pre]) {
  const lat = nc.read("lat").data, lon = nc.read("lon").data;
  if (lat.length !== H || lon.length !== W || lat[0] !== 89.75 || lon[0] !== 0.25) throw new Error("grade inesperada");
}
if (pre.vars.precip.attrs.units !== "cm" || air.vars.air.attrs.units !== "degC") throw new Error("unidades inesperadas");
const A = air.read("air").data;
const P = pre.read("precip").data;
const miss = (x) => !(x > -1e20) || Number.isNaN(x);

// Reordena longitudes de 0..360 para −180..180 (coluna 0 = −179,75°)
const idxSrc = (row, col) => row * W + ((col + W / 2) % W);

const valid = [];
for (let r = 0; r < H; r++) {
  for (let c = 0; c < W; c++) {
    const s = idxSrc(r, c);
    let ok = true;
    for (let m = 0; m < 12 && ok; m++) ok = !miss(A[m * N + s]) && !miss(P[m * N + s]);
    if (ok) valid.push([r * W + c, s]);
    else {
      // uma célula com dado em alguns meses e não em outros seria descartada em silêncio: avisa
      let any = false;
      for (let m = 0; m < 12; m++) any ||= !miss(A[m * N + s]) || !miss(P[m * N + s]);
      if (any) console.warn("célula incompleta descartada", r, c);
    }
  }
}
const L = valid.length;

const mask = Buffer.alloc(N / 8);
for (const [i] of valid) mask[i >> 3] |= 1 << (i & 7);

const planes = [];
for (const [arr, scale] of [[A, 10], [P, 10]]) { // °C → 0,1 °C ; cm → mm
  let prevMonth = null;
  for (let m = 0; m < 12; m++) {
    const raw = new Int32Array(L);
    for (let k = 0; k < L; k++) raw[k] = Math.round(arr[m * N + valid[k][1]] * scale);
    const plane = new Int16Array(L);
    let prev = 0;
    for (let k = 0; k < L; k++) {
      const t = prevMonth ? raw[k] - prevMonth[k] : raw[k];
      const d = t - prev;
      if (d < -32768 || d > 32767) throw new Error("estouro do int16");
      plane[k] = d;
      prev = t;
    }
    prevMonth = raw;
    planes.push(plane);
  }
}

const head = Buffer.alloc(12);
head.write("GCL1", 0, "latin1");
head.writeUInt16LE(W, 4);
head.writeUInt16LE(H, 6);
head.writeUInt32LE(L, 8);
const body = Buffer.alloc(L * 2 * planes.length);
let o = 0;
for (const pl of planes) {
  for (let k = 0; k < L; k++) body[o++] = pl[k] & 255;
  for (let k = 0; k < L; k++) body[o++] = (pl[k] >> 8) & 255;
}
const gz = zlib.gzipSync(Buffer.concat([head, mask, body]), { level: 9 });
fs.writeFileSync(OUT, gz);

// Conferência: Moscou (55,75°N 37,75°L), Manaus, Cairo
const probe = (lat, lon) => {
  const r = Math.round((89.75 - lat) / 0.5), c = Math.round((lon + 179.75) / 0.5);
  const s = idxSrc(r, c);
  return {
    t: Array.from({ length: 12 }, (_, m) => Math.round(A[m * N + s] * 10) / 10),
    p: Array.from({ length: 12 }, (_, m) => Math.round(P[m * N + s] * 10)),
  };
};
console.log(`clima_mensal.bin.gz: ${L} células, ${(gz.length / 1024).toFixed(0)} KB`);
for (const [n, la, lo] of [["Moscou", 55.75, 37.75], ["Manaus", -3.25, -60.25], ["Cairo", 30.25, 31.25]]) {
  const v = probe(la, lo);
  console.log(n.padEnd(7), "T", v.t.join(" "), "| P", v.p.join(" "));
}
