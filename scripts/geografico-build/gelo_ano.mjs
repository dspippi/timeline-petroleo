// Gera public/atlas-geografico/gelo_ano.bin.gz e gelo_portos.js a partir dos mapas mensais de extensão do gelo marinho.
// Fonte: NSIDC, Sea Ice Index G02135 v4.0 (Fetterer et al.), GeoTIFF "extent" mensal, 1981–2010 (mesmo período da borda
// mediana de gelo.mjs), em "Fontes de Dados/gelo-marinho-nsidc-g02135-mensal/{N,S}/". Extensão = concentração ≥ 15%.
// Dez/1987 e jan/1988 não existem na série do NSIDC (lacuna do sensor): ficam de fora e a fração usa os meses disponíveis.
// Saída 1: grade global 0,25° (1440 × 720, linha 0 = 90°N) em bytes: 0–100 = % dos meses com gelo (1981–2010); 255 = sem dado.
// Saída 2: portos da Rússia com a mesma fração (anual e por mês), tomada na célula de mar mais próxima.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(aqui, "..", "..");
const SRC = path.resolve(RAIZ, "..", "Fontes de Dados", "gelo-marinho-nsidc-g02135-mensal");
const OUT = path.join(RAIZ, "public", "atlas-geografico");

// ---------- leitor mínimo de GeoTIFF (sem compressão, 8 bits, faixas) ----------
function lerTiff(arq) {
  const b = fs.readFileSync(arq);
  if (b.readUInt16LE(0) !== 0x4949) throw new Error("esperava TIFF little-endian: " + arq);
  const ifd = b.readUInt32LE(4);
  const n = b.readUInt16LE(ifd);
  const tag = {};
  for (let i = 0; i < n; i++) {
    const o = ifd + 2 + i * 12;
    const id = b.readUInt16LE(o), tipo = b.readUInt16LE(o + 2), cont = b.readUInt32LE(o + 4);
    const tam = { 1: 1, 2: 1, 3: 2, 4: 4, 12: 8 }[tipo];
    const ptr = tam * cont <= 4 ? o + 8 : b.readUInt32LE(o + 8);
    const v = [];
    for (let k = 0; k < cont; k++) {
      v.push(tipo === 3 ? b.readUInt16LE(ptr + k * 2) : tipo === 4 ? b.readUInt32LE(ptr + k * 4) : tipo === 12 ? b.readDoubleLE(ptr + k * 8) : b[ptr + k]);
    }
    tag[id] = v;
  }
  if (tag[259][0] !== 1 || tag[258][0] !== 8) throw new Error("TIFF fora do formato esperado: " + arq);
  const w = tag[256][0], h = tag[257][0], rps = tag[278][0];
  const px = Buffer.alloc(w * h);
  tag[273].forEach((off, s) => {
    const linhas = Math.min(rps, h - s * rps);
    b.copy(px, s * rps * w, off, off + linhas * w);
  });
  return { w, h, px, x0: tag[33922][3], y0: tag[33922][4], d: tag[33550][0] };
}

// ---------- projeção polar estereográfica do NSIDC (EPSG:3411 norte, 3412 sul; elipsoide de Hughes 1980) ----------
const A = 6378273, F = 1 / 298.279411123064, E2 = 2 * F - F * F, E = Math.sqrt(E2);
const FI_C = (70 * Math.PI) / 180;
const tcalc = (p) => Math.tan(Math.PI / 4 - p / 2) / Math.pow((1 - E * Math.sin(p)) / (1 + E * Math.sin(p)), E / 2);
const TC = tcalc(FI_C);
const MC = Math.cos(FI_C) / Math.sqrt(1 - E2 * Math.sin(FI_C) ** 2);
function direta(lon, lat, sul) {
  const fi = (Math.abs(lat) * Math.PI) / 180;
  const rho = (A * MC * tcalc(fi)) / TC;
  const lam = ((lon - (sul ? 0 : -45)) * Math.PI) / 180;
  return sul ? [rho * Math.sin(lam), rho * Math.cos(lam)] : [rho * Math.sin(lam), -rho * Math.cos(lam)];
}

// ---------- soma dos meses ----------
// ref[h]: geometria; cont[h][mes] = {gelo, valido} por pixel (Uint16)
const geo = {};
const acum = {};
let arquivos = 0;
for (const h of ["N", "S"]) {
  const pasta = path.join(SRC, h);
  for (const f of fs.readdirSync(pasta).sort()) {
    const m = /^[NS]_(\d{4})(\d{2})_extent_v4\.0\.tif$/.exec(f);
    if (!m) continue;
    const ano = Number(m[1]), mes = Number(m[2]) - 1;
    if (ano < 1981 || ano > 2010) continue;
    const t = lerTiff(path.join(pasta, f));
    if (!geo[h]) {
      geo[h] = { w: t.w, h: t.h, x0: t.x0, y0: t.y0, d: t.d };
      acum[h] = Array.from({ length: 12 }, () => ({ gelo: new Uint16Array(t.w * t.h), valido: new Uint16Array(t.w * t.h) }));
    }
    const g = geo[h];
    if (t.w !== g.w || t.h !== g.h || t.x0 !== g.x0 || t.y0 !== g.y0) throw new Error("grade mudou em " + f);
    const a = acum[h][mes];
    for (let i = 0; i < t.px.length; i++) {
      const v = t.px[i];
      if (v === 0 || v === 1) { a.valido[i]++; if (v === 1) a.gelo[i]++; }
    }
    arquivos++;
  }
}
console.log("meses lidos:", arquivos);

// ---------- grade global 0,25° ----------
const NX = 1440, NY = 720, PASSO = 0.25;
const grade = new Uint8Array(NX * NY).fill(255);
const mensal = (h, mes, lon, lat) => {
  const g = geo[h];
  const [x, y] = direta(lon, lat, h === "S");
  const c = Math.floor((x - g.x0) / g.d), r = Math.floor((g.y0 - y) / g.d);
  if (c < 0 || r < 0 || c >= g.w || r >= g.h) return null;
  return [c, r];
};
function fracao(h, lon, lat, meses) {
  const cr = mensal(h, 0, lon, lat);
  if (!cr) return null;
  const i = cr[1] * geo[h].w + cr[0];
  let ice = 0, val = 0;
  for (const mes of meses) { ice += acum[h][mes].gelo[i]; val += acum[h][mes].valido[i]; }
  return val ? ice / val : null;
}
const TODOS = Array.from({ length: 12 }, (_, i) => i);
for (let r = 0; r < NY; r++) {
  const lat = 90 - (r + 0.5) * PASSO;
  const h = lat >= 0 ? "N" : "S";
  if (Math.abs(lat) < 30) continue;
  for (let c = 0; c < NX; c++) {
    const lon = -180 + (c + 0.5) * PASSO;
    const f = fracao(h, lon, lat, TODOS);
    if (f !== null) grade[r * NX + c] = Math.round(f * 100);
  }
}
fs.writeFileSync(path.join(OUT, "gelo_ano.bin.gz"), zlib.gzipSync(Buffer.from(grade), { level: 9 }));
console.log("gelo_ano.bin.gz:", fs.statSync(path.join(OUT, "gelo_ano.bin.gz")).size, "bytes");

// ---------- portos da Rússia ----------
// n: nome; mar: mar ou bacia; lon/lat: coordenadas do porto; nota: leitura editorial curta (não vem do NSIDC).
const PORTOS = [
  { n: "Murmansk", mar: "Mar de Barents", lon: 33.07, lat: 68.97, nota: "Aberto o ano todo: a Corrente do Atlântico Norte mantém a baía de Kola sem gelo. É o porto de águas profundas mais ao norte sem bloqueio de gelo." },
  { n: "Arcangel", mar: "Mar Branco", lon: 40.54, lat: 64.54, nota: "Congela no inverno; a navegação depende de quebra-gelos de novembro até maio." },
  { n: "Vitino", mar: "Mar Branco (golfo de Kandalaksha)", lon: 32.4, lat: 67.1, nota: "Terminal de petróleo no Mar Branco; o inverno exige quebra-gelos e navios com casco reforçado." },
  { n: "Sabetta", mar: "Mar de Kara (golfo do Ob)", lon: 72.05, lat: 71.28, nota: "Terminal de GNL de Yamal. Opera o ano todo com navios metaneiros Arc7 e escolta de quebra-gelos nucleares." },
  { n: "Dikson", mar: "Mar de Kara", lon: 80.5, lat: 73.5, nota: "Ponto de apoio da Rota do Mar do Norte; gelo na maior parte do ano." },
  { n: "Tiksi", mar: "Mar de Láptev", lon: 128.87, lat: 71.65, nota: "Navegação só no curto verão, com apoio de quebra-gelos." },
  { n: "Pevek", mar: "Mar da Sibéria Oriental", lon: 170.3, lat: 69.7, nota: "Porto do extremo nordeste; janela livre curta, no fim do verão." },
  { n: "Provideniya", mar: "Estreito de Bering", lon: -173.2, lat: 64.38, nota: "Porta de entrada da Rota do Mar do Norte pelo Pacífico; gelo no inverno." },
  { n: "Petropavlovsk-Kamtchatski", mar: "Pacífico (baía de Avacha)", lon: 158.65, lat: 53.02, nota: "Baía profunda e abrigada, quase sempre livre de gelo." },
  { n: "Magadan", mar: "Mar de Okhotsk", lon: 150.8, lat: 59.57, nota: "Baía de Nagaev com gelo no inverno; depende de quebra-gelos." },
  { n: "De-Kastri", mar: "Estreito dos Tártaros", lon: 140.8, lat: 51.47, nota: "Terminal de petróleo de Sakhalin; gelo flutuante no inverno exige apoio de quebra-gelos." },
  { n: "Vanino", mar: "Estreito dos Tártaros", lon: 140.25, lat: 49.08, nota: "Fim da Ferrovia Baikal-Amur; gelo leve no inverno, com quebra-gelos de apoio." },
  { n: "Korsakov", mar: "Mar de Okhotsk (baía de Aniva)", lon: 142.78, lat: 46.63, nota: "Sul de Sakhalin; gelo no fim do inverno, mais fraco que no norte da ilha." },
  { n: "Vladivostok", mar: "Mar do Japão", lon: 131.9, lat: 43.1, nota: "Gelo na baía no inverno; quebra-gelos mantêm o porto aberto." },
  { n: "Vostochny / Nakhodka", mar: "Mar do Japão", lon: 133.07, lat: 42.73, nota: "Principal saída do Pacífico para carvão e petróleo; o gelo é raro e leve." },
  { n: "Sao Petersburgo", mar: "Mar Báltico (golfo da Finlândia)", lon: 30.2, lat: 59.93, nota: "Gelo de dezembro a abril; quebra-gelos mantêm o porto em operação." },
  { n: "Primorsk", mar: "Mar Báltico (golfo da Finlândia)", lon: 28.6, lat: 60.35, nota: "Terminal de petróleo; gelo no inverno exige quebra-gelos e navios com classe de gelo." },
  { n: "Ust-Luga", mar: "Mar Báltico (golfo da Finlândia)", lon: 28.4, lat: 59.67, nota: "Gelo moderado no inverno; operação o ano todo com quebra-gelos." },
  { n: "Kaliningrado", mar: "Mar Báltico", lon: 19.9, lat: 54.65, nota: "Enclave no Báltico sul; porto de Baltiisk quase sem gelo." },
  { n: "Novorossiisk", mar: "Mar Negro", lon: 37.77, lat: 44.72, nota: "Principal terminal russo no Mar Negro; sem gelo marinho." },
];

// distância aproximada em km entre dois pontos
const rad = Math.PI / 180;
const dist = (lo1, la1, lo2, la2) => {
  const dx = (lo2 - lo1) * Math.cos(((la1 + la2) / 2) * rad) * 111.32, dy = (la2 - la1) * 111.32;
  return Math.hypot(dx, dy);
};
// procura a célula de mar (com dado) mais próxima até 150 km
function mais_proxima(h, lon, lat) {
  let melhor = null;
  for (let dy = -1.4; dy <= 1.4; dy += 0.05) {
    for (let dx = -3; dx <= 3; dx += 0.1) {
      const la = lat + dy, lo = lon + dx;
      const d = dist(lon, lat, lo, la);
      if (d > 150) continue;
      const f = fracao(h, lo, la, TODOS);
      if (f === null) continue;
      if (!melhor || d < melhor.d) melhor = { d, lo, la };
    }
  }
  return melhor;
}
const saida = [];
for (const p of PORTOS) {
  const h = p.lat >= 0 ? "N" : "S";
  const lonN = ((p.lon + 540) % 360) - 180;
  const c = mais_proxima(h, lonN, p.lat);
  if (!c) { saida.push({ ...p, pct: null, m: null, d: null }); continue; }
  saida.push({
    ...p,
    pct: Math.round(fracao(h, c.lo, c.la, TODOS) * 100),
    m: Array.from({ length: 12 }, (_, i) => Math.round(fracao(h, c.lo, c.la, [i]) * 100)),
    d: Math.round(c.d),
  });
}
for (const p of saida) console.log(p.n.padEnd(28), String(p.pct).padStart(4), p.d, JSON.stringify(p.m));

const cab = "/* Gerado por scripts/geografico-build/gelo_ano.mjs — não edite. */\n";
fs.writeFileSync(
  path.join(OUT, "gelo_portos.js"),
  cab + "window.GEO_GELO_PORTOS=" + JSON.stringify({
    fonte: "NSIDC Sea Ice Index (G02135) v4.0, extensão mensal do gelo marinho (concentração ≥ 15%), 1981–2010",
    portos: saida,
  }) + ";\n",
);
