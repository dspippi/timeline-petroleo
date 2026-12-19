/* Atlas Geográfico — camadas da Terra e da sociedade (window.GeoCamadas)
   Placas, terremotos, vulcões, geleiras, portos, cidades, população, luzes noturnas, biomas, gelo marinho,
   zonas econômicas exclusivas e os traçados didáticos de correntes, rotas e monções.
   Os dados vêm de arquivos próprios (camadas_data.js, gelo_marinho.js, zee_data.js, bioma.bin.gz, esquemas.js),
   carregados só quando a camada é ligada. Independente do ml.js: usa o mapa em window.__geoMap e se refaz
   sozinho quando o estilo é recarregado. */
(function () {
  "use strict";
  const FONT = ["NotoSans-Regular"];
  const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
  const ESTADO = { on: {}, magMin: 6.5, mes: new Date().getMonth(), op: {} };
  let map = null;
  let tip = null;
  const arquivos = {};

  const BIOMAS = [
    null,
    ["Florestas tropicais úmidas", "#1b7a3a"],
    ["Florestas tropicais secas", "#8fb83a"],
    ["Florestas tropicais de coníferas", "#5c8f4e"],
    ["Florestas temperadas latifoliadas e mistas", "#4aa564"],
    ["Florestas temperadas de coníferas", "#2f7f6f"],
    ["Florestas boreais (taiga)", "#2f5d62"],
    ["Savanas e campos tropicais", "#e3c04d"],
    ["Campos e savanas temperados", "#d6d98a"],
    ["Campos alagados e savanas alagadas", "#69b7c5"],
    ["Campos de montanha", "#b08f6a"],
    ["Tundra", "#b9c7d3"],
    ["Florestas e matagais mediterrâneos", "#cf8f4b"],
    ["Desertos e matagais áridos", "#eadcb3"],
    ["Manguezais", "#c24f7a"],
    ["Rocha e gelo", "#f1f5f9"],
  ];

  const CATALOGO = [
    { g: "Terra", id: "placas", nome: "Placas tectônicas", nota: "Limites do modelo PB2002; vermelho = subducção" },
    { g: "Terra", id: "terremotos", nome: "Terremotos (M ≥ 6,5, 1900–hoje)", nota: "Tamanho = magnitude; cor = profundidade" },
    { g: "Terra", id: "vulcoes", nome: "Vulcões do Holoceno", nota: "Ativos ou com erupção nos últimos 11.700 anos" },
    { g: "Terra", id: "gelo", nome: "Geleiras e mantos de gelo", nota: "Natural Earth 50m" },
    { g: "Natureza", id: "biomas", nome: "Biomas do mundo", nota: "14 biomas terrestres (RESOLVE Ecoregions 2017)" },
    { g: "Natureza", id: "geloMar", nome: "Gelo marinho (borda mediana do mês)", nota: "NSIDC, mediana 1981–2010, concentração ≥ 15%" },
    { g: "Natureza", id: "geloAno", nome: "Gelo marinho: % do ano congelado", nota: "NSIDC, 1981–2010: parcela dos meses com 15% ou mais de gelo; cada pixel tem ≈ 25 km" },
    { g: "Oceanos", id: "portosRU", nome: "Portos da Rússia e o gelo", nota: "Gelo no mar vizinho (NSIDC, 1981–2010); passe o mouse para ver os 12 meses" },
    { g: "Oceanos", id: "correntes", nome: "Correntes oceânicas (esquema)", nota: "Quentes em laranja, frias em azul; traçado didático" },
    { g: "Oceanos", id: "rotas", nome: "Rotas marítimas (esquema)", nota: "Principais rotas de navegação; traçado didático" },
    { g: "Oceanos", id: "zee", nome: "Zonas econômicas exclusivas", nota: "Limites de 200 milhas; vermelho = disputado (Marine Regions)" },
    { g: "Oceanos", id: "portos", nome: "Portos principais", nota: "Natural Earth 10m" },
    { g: "Clima", id: "mon_v", nome: "Monção de verão (esquema)", nota: "Ventos úmidos de jun a set; traçado didático" },
    { g: "Clima", id: "mon_i", nome: "Monção de inverno (esquema)", nota: "Ventos secos de dez a mar; traçado didático" },
    { g: "Sociedade", id: "cidades", nome: "Cidades com 1 milhão ou mais", nota: "População urbana (Natural Earth)" },
    { g: "Sociedade", id: "populacao", nome: "Densidade populacional urbana", nota: "Localidades com 100 mil ou mais habitantes; escala de uma cor (roxo)" },
    { g: "Sociedade", id: "luzes", nome: "Luzes noturnas (2016)", nota: "NASA Black Marble; cobre o mapa, reduza a opacidade do relevo se quiser" },
    { g: "Energia", id: "petroleo", nome: "Petróleo e gás: campos e terminais", nota: "Seleção editorial de lugares conhecidos; coordenadas aproximadas" },
    { g: "Energia", id: "rotaNorte", nome: "Rota do Mar do Norte (Ártico)", nota: "Traçado esquemático entre Murmansk e o Estreito de Bering" },
    { g: "Energia", id: "minerais", nome: "Minerais críticos: lítio, cobre, terras raras, urânio", nota: "Seleção editorial de minas e salares; coordenadas aproximadas" },
    { g: "Energia", id: "barragens", nome: "Grandes barragens", nota: "Hidrelétricas e reservatórios de peso geopolítico" },
    { g: "Água", id: "transf", nome: "Rios que cruzam fronteiras", nota: "Nilo, Tigre e Eufrates, Indo, Mekong, Ganges, Danúbio, Congo e Níger" },
  ];
  // legendas da pilha única do mapa: [cor, rótulo]
  const LEG = {
    placas: ["Placas tectônicas", [["#d62828", "Subducção"], ["#f77f00", "Outros limites"]]],
    terremotos: ["Terremotos (profundidade)", [["#e63946", "até 70 km"], ["#f4a261", "70 a 300 km"], ["#2a9d8f", "300 a 700 km"], ["#3a0ca3", "mais de 700 km"]]],
    vulcoes: ["Vulcões do Holoceno", [["#ff4d00", "Vulcão"]]],
    gelo: ["Geleiras e mantos de gelo", [["#e8f6ff", "Gelo"]]],
    geloMar: ["Gelo marinho", [["#ffffff", "Borda com 15% ou mais de gelo"]]],
    geloAno: ["Gelo marinho: % do ano congelado", [["#dbeef9", "1 a 10%"], ["#a9d6ef", "10 a 25%"], ["#6bb0e0", "25 a 50%"], ["#3b78c4", "50 a 75%"], ["#3a479f", "75 a 90%"], ["#2b1d6b", "90 a 100% (gelo quase perene)"]]],
    portosRU: ["Portos da Rússia: gelo no mar vizinho", [["#2a9d8f", "até 5% do ano (livre)"], ["#e9c46a", "5 a 25%"], ["#f4a261", "25 a 50%"], ["#e76f51", "50 a 75%"], ["#9d0208", "mais de 75%"], ["#9aa5b1", "sem dado"]]],
    correntes: ["Correntes oceânicas", [["#e4572e", "Quente"], ["#2a6fdb", "Fria"]]],
    rotas: ["Rotas marítimas", [["#0b3d91", "Rota (esquema)"]]],
    zee: ["Zonas econômicas exclusivas", [["#0a6fb0", "Acordada"], ["#d62828", "Disputada"], ["#8e44ad", "Regime conjunto"]]],
    portos: ["Portos", [["#0b3d91", "Porto"]]],
    mon_v: ["Monção de verão", [["#0a8f6a", "Ventos úmidos"]]],
    mon_i: ["Monção de inverno", [["#b5651d", "Ventos secos"]]],
    cidades: ["Cidades de 1 milhão ou mais", [["#ffb703", "Cidade"]]],
    populacao: ["Densidade populacional urbana", [["#cbbeeb", "Baixa"], ["#9e88d6", "Média"], ["#6a51a3", "Alta"], ["#3f007d", "Muito alta"]]],
    luzes: ["Luzes noturnas (2016)", [["#f5d76e", "Luz elétrica"]]],
    petroleo: ["Petróleo e gás", [["#7c2d12", "Campo de petróleo"], ["#0e7490", "Campo de gás"], ["#b45309", "Terminal"], ["#6d28d9", "Polo de refino e comércio"]]],
    rotaNorte: ["Rota do Mar do Norte", [["#0369a1", "Rota (esquema)"]]],
    minerais: ["Minerais críticos", [["#0d9488", "Lítio"], ["#c2410c", "Cobre"], ["#be185d", "Terras raras"], ["#65a30d", "Urânio"], ["#475569", "Níquel e cobalto"], ["#a16207", "Nióbio"]]],
    barragens: ["Grandes barragens", [["#1e3a8a", "Barragem"]]],
    transf: ["Rios que cruzam fronteiras", [["#0e7490", "Cores por rio"]]],
  };
  const IDS = {
    placas: ["cam-placas-l"],
    terremotos: ["cam-quake"],
    vulcoes: ["cam-volc", "cam-volc-t"],
    gelo: ["cam-gelo", "cam-gelo-l"],
    biomas: ["cam-bioma"],
    geloMar: ["cam-gelomar-c", "cam-gelomar-l"],
    geloAno: ["cam-geloano"],
    portosRU: ["cam-pru", "cam-pru-t"],
    correntes: ["cam-corr-l", "cam-corr-p", "cam-corr-t"],
    rotas: ["cam-rota-l", "cam-rota-t"],
    zee: ["cam-zee-l"],
    portos: ["cam-porto", "cam-porto-t"],
    mon_v: ["cam-monv-l", "cam-monv-p"],
    mon_i: ["cam-moni-l", "cam-moni-p"],
    cidades: ["cam-cid", "cam-cid-t"],
    populacao: ["cam-pop"],
    luzes: ["cam-luzes"],
    petroleo: ["cam-pet", "cam-pet-t"],
    rotaNorte: ["cam-rnorte-c", "cam-rnorte-l", "cam-rnorte-t"],
    minerais: ["cam-min", "cam-min-t"],
    barragens: ["cam-bar", "cam-bar-t"],
    transf: ["cam-transf-c", "cam-transf-l", "cam-transf-t"],
  };

  // ---------- carregamento ----------
  function script(src, glob) {
    if (arquivos[src]) return arquivos[src];
    arquivos[src] = new Promise((res, rej) => {
      if (window[glob]) return res(window[glob]);
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => res(window[glob]);
      s.onerror = () => { delete arquivos[src]; rej(new Error(src)); };
      document.head.appendChild(s);
    });
    return arquivos[src];
  }
  const dadosCam = () => script("camadas_data.js?v=2", "GEO_CAMADAS");
  const dadosGelo = () => script("gelo_marinho.js?v=1", "GEO_GELO");
  const dadosPortosRU = () => script("gelo_portos.js?v=1", "GEO_GELO_PORTOS");
  const dadosZee = () => script("zee_data.js?v=1", "GEO_ZEE");
  const dadosEsq = () => script("esquemas.js?v=1", "GEO_ESQUEMAS");
  const dadosEne = () => script("energia_data.js?v=1", "GEO_ENERGIA");

  // grade de biomas 3600 × 1800 (0,1°), linha 0 = 90°N
  let gradeBioma = null;
  let gradePromessa = null;
  function carregarBioma() {
    if (gradeBioma) return Promise.resolve(gradeBioma);
    if (gradePromessa) return gradePromessa;
    gradePromessa = (async () => {
      const r = await fetch("bioma.bin.gz?v=1");
      const ds = new DecompressionStream("gzip");
      const buf = await new Response(r.body.pipeThrough(ds)).arrayBuffer();
      gradeBioma = new Uint8Array(buf);
      return gradeBioma;
    })().catch(() => { gradePromessa = null; return null; });
    return gradePromessa;
  }
  // grade 1440 × 720 (0,25°), linha 0 = 90°N: % dos meses com gelo (0–100), 255 = sem dado
  let gradeGelo = null;
  let gradeGeloPromessa = null;
  function carregarGeloAno() {
    if (gradeGelo) return Promise.resolve(gradeGelo);
    if (gradeGeloPromessa) return gradeGeloPromessa;
    gradeGeloPromessa = (async () => {
      const r = await fetch("gelo_ano.bin.gz?v=1");
      const ds = new DecompressionStream("gzip");
      gradeGelo = new Uint8Array(await new Response(r.body.pipeThrough(ds)).arrayBuffer());
      return gradeGelo;
    })().catch(() => { gradeGeloPromessa = null; return null; });
    return gradeGeloPromessa;
  }
  // classes de cor: [limite superior (%), r, g, b]
  const GELO_CLASSES = [[10, 219, 238, 249], [25, 169, 214, 239], [50, 107, 176, 224], [75, 59, 120, 196], [90, 58, 71, 159], [100, 43, 29, 107]];
  async function mosaicoGeloAno(z, x, y) {
    await carregarGeloAno();
    const img = new ImageData(256, 256);
    const n = Math.pow(2, z);
    const d = img.data;
    for (let py = 0; py < 256; py++) {
      const my = Math.PI * (1 - (2 * (y + (py + 0.5) / 256)) / n);
      const lat = (Math.atan(Math.sinh(my)) * 180) / Math.PI;
      if (Math.abs(lat) < 30) continue;
      const r = Math.min(719, Math.max(0, Math.floor((90 - lat) / 0.25)));
      for (let px = 0; px < 256; px++) {
        const lon = ((x + (px + 0.5) / 256) / n) * 360 - 180;
        const c = Math.min(1439, Math.max(0, Math.floor((lon + 180) / 0.25)));
        const v = gradeGelo ? gradeGelo[r * 1440 + c] : 255;
        if (!v || v > 100) continue;
        const k = GELO_CLASSES.find((q) => v <= q[0]);
        const o = (py * 256 + px) * 4;
        d[o] = k[1]; d[o + 1] = k[2]; d[o + 2] = k[3]; d[o + 3] = 255;
      }
    }
    if (typeof OffscreenCanvas !== "undefined") {
      const cv = new OffscreenCanvas(256, 256);
      cv.getContext("2d").putImageData(img, 0, 0);
      return (await cv.convertToBlob({ type: "image/png" })).arrayBuffer();
    }
    const cv = document.createElement("canvas");
    cv.width = cv.height = 256;
    cv.getContext("2d").putImageData(img, 0, 0);
    const blob = await new Promise((rs) => cv.toBlob(rs, "image/png"));
    return blob.arrayBuffer();
  }

  const biomaIdx = (lon, lat) => {
    const c = Math.min(3599, Math.max(0, Math.floor((lon + 180) / 0.1)));
    const r = Math.min(1799, Math.max(0, Math.floor((90 - lat) / 0.1)));
    return gradeBioma[r * 3600 + c];
  };
  async function biomaEm(lon, lat) {
    try {
      const r = await wkCall({ t: "biomaEm", lon, lat });
      return r.v ? BIOMAS[r.v][0] : null;
    } catch (e) { /* sem Worker: lê a grade aqui */ }
    if (!(await carregarBioma())) return null;
    let b = biomaIdx(lon, lat);
    if (!b) {
      // litoral: procura o bioma mais próximo num raio de ≈ 0,3°
      for (const [dx, dy] of [[0.1, 0], [-0.1, 0], [0, 0.1], [0, -0.1], [0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) {
        b = biomaIdx(lon + dx, lat + dy);
        if (b) break;
      }
    }
    return b ? BIOMAS[b][0] : null;
  }

  // ---------- Worker dos mosaicos (biomas e gelo em % do ano) ----------
  // As grades e a pintura dos mosaicos ficam num Worker; se o navegador não tiver Worker ou
  // OffscreenCanvas (ou o Worker falhar), tudo volta a ser feito aqui, na thread principal.
  let wk = null, wkOk = typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined" && typeof DecompressionStream !== "undefined";
  let wkId = 0;
  const wkPend = new Map();
  const wkBase = (() => { try { return new URL(".", document.currentScript?.src || location.href).href; } catch (e) { return ""; } })();
  function wkFalhou() {
    wkOk = false;
    if (wk) { try { wk.terminate(); } catch (e) {} }
    wk = null;
    for (const [, p] of wkPend) p.rej(new Error("worker"));
    wkPend.clear();
  }
  function wkCall(msg) {
    if (!wkOk) return Promise.reject(new Error("sem worker"));
    if (!wk) {
      try {
        wk = new Worker(wkBase + "mosaicos_worker.js?v=1");
        wk.onmessage = (e) => {
          const p = wkPend.get(e.data.id);
          if (!p) return;
          wkPend.delete(e.data.id);
          if (e.data.erro) p.rej(new Error(e.data.erro)); else p.ok(e.data);
        };
        wk.onerror = wkFalhou;
      } catch (e) { wkFalhou(); return Promise.reject(e); }
    }
    return new Promise((ok, rej) => {
      const id = ++wkId;
      wkPend.set(id, { ok, rej });
      wk.postMessage({ id, base: wkBase, cores: BIO_RGB, ...msg });
    });
  }
  // pré-carrega a grade no Worker; sem Worker, na thread principal
  function preCarregar(qual) {
    wkCall({ t: "pre", qual }).catch(() => (qual === "bioma" ? carregarBioma() : carregarGeloAno()));
  }

  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const BIO_RGB = BIOMAS.map((b) => (b ? hex(b[1]) : null));
  async function mosaicoBioma(z, x, y) {
    await carregarBioma();
    const img = new ImageData(256, 256);
    const n = Math.pow(2, z);
    const d = img.data;
    for (let py = 0; py < 256; py++) {
      const my = Math.PI * (1 - (2 * (y + (py + 0.5) / 256)) / n);
      const lat = (Math.atan(Math.sinh(my)) * 180) / Math.PI;
      for (let px = 0; px < 256; px++) {
        const lon = ((x + (px + 0.5) / 256) / n) * 360 - 180;
        const b = gradeBioma ? biomaIdx(lon, lat) : 0;
        if (!b) continue;
        const c = BIO_RGB[b];
        const o = (py * 256 + px) * 4;
        d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
      }
    }
    if (typeof OffscreenCanvas !== "undefined") {
      const cv = new OffscreenCanvas(256, 256);
      cv.getContext("2d").putImageData(img, 0, 0);
      return (await cv.convertToBlob({ type: "image/png" })).arrayBuffer();
    }
    const cv = document.createElement("canvas");
    cv.width = cv.height = 256;
    cv.getContext("2d").putImageData(img, 0, 0);
    const blob = await new Promise((r) => cv.toBlob(r, "image/png"));
    return blob.arrayBuffer();
  }
  let protocolo = false;
  function registrarProtocolo() {
    const ml = window.maplibregl;
    if (protocolo || !ml?.addProtocol) return;
    protocolo = true;
    const guardados = new Map();
    ml.addProtocol("bioma", async (p, abort) => {
      const m = /^bioma:\/\/(\d+)\/(\d+)\/(\d+)/.exec(p.url);
      const g = guardados.get(p.url);
      if (g) return { data: g.slice(0) };
      let png;
      try {
        png = (await wkCall({ t: "bioma", z: Number(m[1]), x: Number(m[2]), y: Number(m[3]) })).png;
      } catch (e) {
        await carregarBioma();
        await new Promise((ok) => setTimeout(ok, 0)); // cede a vez ao navegador
        if (abort?.signal?.aborted) throw new DOMException("cancelado", "AbortError");
        png = await mosaicoBioma(Number(m[1]), Number(m[2]), Number(m[3]));
      }
      if (abort?.signal?.aborted) throw new DOMException("cancelado", "AbortError");
      guardados.set(p.url, png.slice(0));
      if (guardados.size > 200) guardados.delete(guardados.keys().next().value);
      return { data: png };
    });
    ml.addProtocol("geloano", async (p, abort) => {
      const m = /^geloano:\/\/(\d+)\/(\d+)\/(\d+)/.exec(p.url);
      const g = guardados.get(p.url);
      if (g) return { data: g.slice(0) };
      let png;
      try {
        png = (await wkCall({ t: "gelo", z: Number(m[1]), x: Number(m[2]), y: Number(m[3]) })).png;
      } catch (e) {
        await carregarGeloAno();
        if (abort?.signal?.aborted) throw new DOMException("cancelado", "AbortError");
        png = await mosaicoGeloAno(Number(m[1]), Number(m[2]), Number(m[3]));
      }
      if (abort?.signal?.aborted) throw new DOMException("cancelado", "AbortError");
      guardados.set(p.url, png.slice(0));
      if (guardados.size > 200) guardados.delete(guardados.keys().next().value);
      return { data: png };
    });
  }

  // ---------- ordem fixa da pilha ----------
  // Cada camada entra numa faixa e numa posição fixas, qualquer que seja a ordem em que foi ligada
  // (e igual depois de trocar o tema). De baixo para cima:
  //   área    (rasters, calor e polígonos): abaixo da grade, das fronteiras, dos rios e dos capítulos;
  //   forma   (linhas e depois pontos): acima dos rios e cordilheiras, abaixo das linhas dos capítulos;
  //   texto   (rótulos das camadas): abaixo dos nomes do mapa.
  const BANDAS = {
    area: { ancora: "grat-reg-l", ids: ["cam-bioma", "cam-geloano", "cam-luzes", "cam-pop", "cam-gelo", "cam-gelo-l"] },
    forma: {
      ancora: "chapter-l-halo",
      ids: [
        "cam-placas-l", "cam-zee-l", "cam-gelomar-c", "cam-gelomar-l", "cam-transf-c", "cam-transf-l",
        "cam-corr-l", "cam-rota-c", "cam-rota-l", "cam-rnorte-c", "cam-rnorte-l", "cam-monv-l", "cam-moni-l", "cam-cmp-b", "cam-cmp-a",
        "cam-quake", "cam-cid", "cam-porto", "cam-volc", "cam-pru", "cam-pet", "cam-min", "cam-bar", "cam-corr-p", "cam-monv-p", "cam-moni-p",
      ],
    },
    texto: {
      ancora: "seas-t",
      ids: ["cam-volc-t", "cam-porto-t", "cam-cid-t", "cam-pru-t", "cam-pet-t", "cam-min-t", "cam-bar-t", "cam-corr-t", "cam-rota-t", "cam-rnorte-t", "cam-transf-t", "cam-cmp-t"],
    },
  };
  const AREAS = ["biomas", "geloAno", "luzes", "populacao", "gelo"]; // camadas de área, de baixo para cima
  // camada abaixo da qual entra `id`: a próxima da mesma faixa que já existe ou, se não houver, a âncora da faixa
  function posicao(id) {
    for (const b of Object.values(BANDAS)) {
      const i = b.ids.indexOf(id);
      if (i < 0) continue;
      for (let j = i + 1; j < b.ids.length; j++) if (map.getLayer(b.ids[j])) return b.ids[j];
      return map.getLayer(b.ancora) ? b.ancora : undefined;
    }
    return undefined;
  }
  function addL(def) { map.addLayer(def, posicao(def.id)); }

  // opacidade ajustável: item do catálogo → [[camada, propriedade], padrão]
  const OPAC = {
    placas: [["cam-placas-l", "line-opacity"], 0.92],
    terremotos: [["cam-quake", "circle-opacity"], 0.62],
    vulcoes: [["cam-volc", "circle-opacity"], 0.92],
    gelo: [["cam-gelo", "fill-opacity"], 0.92],
    biomas: [["cam-bioma", "raster-opacity"], 0.78],
    geloAno: [["cam-geloano", "raster-opacity"], 0.82],
    zee: [["cam-zee-l", "line-opacity"], 0.95],
    luzes: [["cam-luzes", "raster-opacity"], 0.92],
    populacao: [["cam-pop", "heatmap-opacity"], 0.85],
  };

  // ---------- fontes e camadas ----------
  const fc = (feats) => ({ type: "FeatureCollection", features: feats });
  const pt = (c, p) => ({ type: "Feature", geometry: { type: "Point", coordinates: c }, properties: p });
  const linha = (c, p) => ({ type: "Feature", geometry: { type: "LineString", coordinates: c }, properties: p });
  function fonte(id, data) {
    const src = map.getSource(id);
    if (src) src.setData(data);
    else map.addSource(id, { type: "geojson", data });
  }
  const texto = (campo, cor, tam, dy) => ({
    layout: { "text-field": ["get", campo], "text-font": FONT, "text-size": tam, "text-offset": [0, dy], "text-anchor": "top", "text-optional": true },
    paint: { "text-color": cor, "text-halo-color": "rgba(255,255,255,0.95)", "text-halo-width": 1.6 },
  });

  function dadosGeloMes() {
    const G = window.GEO_GELO;
    if (!G) return fc([]);
    return fc(G.m[ESTADO.mes].map((l) => linha(l.c, { h: l.h })));
  }

  async function montar(id) {
    if (!map) return;
    if (["placas", "terremotos", "vulcoes", "gelo", "portos", "cidades", "populacao"].includes(id)) await dadosCam();
    if (id === "transf") await window.geoCarregaHidro?.();
    if (id === "geloMar") await dadosGelo();
    if (id === "zee") await dadosZee();
    if (id === "portosRU") await dadosPortosRU();
    if (["correntes", "rotas", "mon_v", "mon_i"].includes(id)) await dadosEsq();
    if (["petroleo", "rotaNorte", "minerais", "barragens", "transf"].includes(id)) await dadosEne();
    const D = window.GEO_CAMADAS;

    if (id === "placas" && !map.getLayer("cam-placas-l")) {
      fonte("cam-placas", fc(D.placas.map((p) => linha(p.c, { n: p.n, t: p.t }))));
      addL({
        id: "cam-placas-l", type: "line", source: "cam-placas",
        paint: {
          "line-color": ["case", ["==", ["get", "t"], 1], "#d62828", "#f77f00"],
          "line-width": ["interpolate", ["linear"], ["zoom"], 1, 1.4, 6, 3],
          "line-opacity": 0.92,
        },
      });
    }
    if (id === "terremotos" && !map.getLayer("cam-quake")) {
      fonte("cam-quake", fc(D.quakes.map((q) => pt([q[0], q[1]], { m: q[2], a: q[3], d: q[4] }))));
      addL({
        id: "cam-quake", type: "circle", source: "cam-quake",
        filter: [">=", ["get", "m"], ESTADO.magMin],
        paint: {
          "circle-radius": ["interpolate", ["exponential", 1.9], ["get", "m"], 6.5, 2.2, 7.5, 5, 9.5, 20],
          "circle-color": ["step", ["get", "d"], "#e63946", 70, "#f4a261", 300, "#2a9d8f", 700, "#3a0ca3"],
          "circle-opacity": 0.62, "circle-stroke-color": "rgba(255,255,255,0.85)", "circle-stroke-width": 0.5,
        },
      });
    }
    if (id === "vulcoes" && !map.getLayer("cam-volc")) {
      fonte("cam-volc", fc(D.volc.map((v) => pt([v[0], v[1]], { n: v[2], p: v[3], t: v[4], u: v[5], e: v[6] }))));
      addL({
        id: "cam-volc", type: "circle", source: "cam-volc",
        paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 1, 2.4, 6, 5], "circle-color": "#ff4d00", "circle-stroke-color": "#fff", "circle-stroke-width": 1, "circle-opacity": 0.92 },
      });
      const t = texto("n", "#8a2300", 10.5, 0.9);
      addL({ id: "cam-volc-t", type: "symbol", source: "cam-volc", minzoom: 5.2, ...t });
    }
    if (id === "gelo" && !map.getLayer("cam-gelo")) {
      fonte("cam-gelo", fc(D.gelo.map((g) => ({ type: "Feature", geometry: g, properties: {} }))));
      addL({ id: "cam-gelo", type: "fill", source: "cam-gelo", paint: { "fill-color": "#e8f6ff", "fill-opacity": 0.92 } });
      addL({ id: "cam-gelo-l", type: "line", source: "cam-gelo", paint: { "line-color": "#5fa8d3", "line-width": 0.8 } });
    }
    if (id === "portos" && !map.getLayer("cam-porto")) {
      fonte("cam-porto", fc(D.portos.map((p) => pt([p[0], p[1]], { n: p[2] }))));
      addL({
        id: "cam-porto", type: "circle", source: "cam-porto",
        paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 1, 1.8, 7, 4.5], "circle-color": "#0b3d91", "circle-stroke-color": "#fff", "circle-stroke-width": 1 },
      });
      addL({ id: "cam-porto-t", type: "symbol", source: "cam-porto", minzoom: 5, ...texto("n", "#0b3d91", 10, 0.8) });
    }
    if (id === "cidades" && !map.getLayer("cam-cid")) {
      fonte("cam-cid", fc(D.cidades.map((c) => pt([c[0], c[1]], { n: c[2], p: c[3], h: c[4] }))));
      addL({
        id: "cam-cid", type: "circle", source: "cam-cid",
        paint: { "circle-radius": ["interpolate", ["linear"], ["get", "h"], 1e6, 2.6, 5e6, 5.5, 3e7, 12], "circle-color": "#ffb703", "circle-opacity": 0.78, "circle-stroke-color": "#7a4b00", "circle-stroke-width": 0.8 },
      });
      addL({ id: "cam-cid-t", type: "symbol", source: "cam-cid", minzoom: 3.4, ...texto("n", "#4a2f00", 10.5, 0.9) });
    }
    if (id === "populacao" && !map.getLayer("cam-pop")) {
      fonte("cam-pop", fc(D.pop.map((p) => pt([p[0], p[1]], { w: Math.max(0.05, Math.log10(p[2]) - 4.7) }))));
      addL({
        id: "cam-pop", type: "heatmap", source: "cam-pop",
        paint: {
          "heatmap-weight": ["interpolate", ["linear"], ["get", "w"], 0.05, 0.05, 1, 0.6, 2.3, 1],
          "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 1, 0.7, 6, 2.2],
          "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 1, 7, 4, 20, 8, 38],
          "heatmap-opacity": 0.85,
          "heatmap-color": ["interpolate", ["linear"], ["heatmap-density"], 0, "rgba(237,233,250,0)", 0.15, "rgba(203,190,235,0.5)", 0.4, "rgba(158,136,214,0.7)", 0.7, "rgba(106,81,163,0.85)", 1, "rgba(63,0,125,0.95)"],
        },
      });
    }
    if (id === "luzes" && !map.getLayer("cam-luzes")) {
      if (!map.getSource("cam-luzes")) {
        map.addSource("cam-luzes", {
          type: "raster", tileSize: 256, maxzoom: 8,
          tiles: ["https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png"],
          attribution: "NASA Earth Observatory / GIBS, VIIRS Black Marble",
        });
      }
      addL({ id: "cam-luzes", type: "raster", source: "cam-luzes", paint: { "raster-opacity": 0.92 } });
    }
    if (id === "biomas" && !map.getLayer("cam-bioma")) {
      registrarProtocolo();
      preCarregar("bioma");
      if (!map.getSource("cam-bioma")) map.addSource("cam-bioma", { type: "raster", tiles: ["bioma://{z}/{x}/{y}"], tileSize: 256, maxzoom: 6 });
      addL({ id: "cam-bioma", type: "raster", source: "cam-bioma", paint: { "raster-opacity": 0.78, "raster-resampling": "nearest" } });
    }
    if (id === "geloMar" && !map.getLayer("cam-gelomar-l")) {
      fonte("cam-gelomar", dadosGeloMes());
      addL({ id: "cam-gelomar-c", type: "line", source: "cam-gelomar", paint: { "line-color": "#1d4f91", "line-width": 4.2, "line-opacity": 0.9 }, layout: { "line-join": "round" } });
      addL({ id: "cam-gelomar-l", type: "line", source: "cam-gelomar", paint: { "line-color": "#ffffff", "line-width": 1.9 }, layout: { "line-join": "round" } });
    }
    if (id === "geloAno" && !map.getLayer("cam-geloano")) {
      registrarProtocolo();
      preCarregar("gelo");
      if (!map.getSource("cam-geloano")) map.addSource("cam-geloano", { type: "raster", tiles: ["geloano://{z}/{x}/{y}"], tileSize: 256, maxzoom: 6 });
      addL({ id: "cam-geloano", type: "raster", source: "cam-geloano", paint: { "raster-opacity": 0.82, "raster-resampling": "nearest" } });
    }
    if (id === "portosRU" && !map.getLayer("cam-pru")) {
      const P = window.GEO_GELO_PORTOS.portos;
      fonte("cam-pru", fc(P.map((p) => pt([p.lon, p.lat], {
        n: p.n, mar: p.mar, pct: p.pct == null ? -1 : p.pct, m: JSON.stringify(p.m), nota: p.nota, d: p.d == null ? -1 : p.d,
        l: p.pct == null ? p.n : p.n + " · " + p.pct + "%",
      }))));
      addL({
        id: "cam-pru", type: "circle", source: "cam-pru",
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 1, 4.6, 6, 8],
          "circle-color": ["step", ["get", "pct"], "#9aa5b1", 0, "#2a9d8f", 5.5, "#e9c46a", 25.5, "#f4a261", 50.5, "#e76f51", 75.5, "#9d0208"],
          "circle-stroke-color": "#fff", "circle-stroke-width": 1.6,
        },
      });
      addL({ id: "cam-pru-t", type: "symbol", source: "cam-pru", minzoom: 1.5, ...texto("l", "#1b1b2f", 11, 0.9) });
    }
    if (id === "zee" && !map.getLayer("cam-zee-l")) {
      fonte("cam-zee", fc(window.GEO_ZEE.linhas.map((l) => ({
        type: "Feature", properties: { k: l.k, n: l.n, t: l.t, a: l.a, b: l.b || "" },
        geometry: { type: "MultiLineString", coordinates: l.c },
      }))));
      addL({
        id: "cam-zee-l", type: "line", source: "cam-zee",
        paint: {
          "line-color": ["match", ["get", "k"], "c", "#d62828", "j", "#8e44ad", "#0a6fb0"],
          "line-width": ["match", ["get", "k"], "c", 2, "j", 1.8, 1.1],
          "line-opacity": 0.95,
        },
      });
    }
    if (id === "correntes" && !map.getLayer("cam-corr-l")) {
      const E = window.GEO_ESQUEMAS;
      fonte("cam-corr", fc(E.correntes.map((c) => linha(c.c, { n: c.n, t: c.t, d: c.d }))));
      fonte("cam-corr-p", fc(E.correntes.map((c) => pt(c.c[c.c.length - 1], { n: c.n, t: c.t, d: c.d }))));
      const cor = ["case", ["==", ["get", "t"], "q"], "#e4572e", "#2a6fdb"];
      addL({ id: "cam-corr-l", type: "line", source: "cam-corr", paint: { "line-color": cor, "line-width": ["interpolate", ["linear"], ["zoom"], 1, 2, 6, 4], "line-opacity": 0.88, "line-dasharray": [3, 1.2] } });
      addL({ id: "cam-corr-p", type: "circle", source: "cam-corr-p", paint: { "circle-radius": 4.2, "circle-color": cor, "circle-stroke-color": "#fff", "circle-stroke-width": 1 } });
      addL({
        id: "cam-corr-t", type: "symbol", source: "cam-corr", minzoom: 2.5,
        layout: { "symbol-placement": "line", "text-field": ["get", "n"], "text-font": FONT, "text-size": 11, "text-letter-spacing": 0.04 },
        paint: { "text-color": cor, "text-halo-color": "rgba(255,255,255,0.95)", "text-halo-width": 1.8 },
      });
    }
    if (id === "rotas" && !map.getLayer("cam-rota-l")) {
      const E = window.GEO_ESQUEMAS;
      fonte("cam-rota", fc(E.rotas.map((c) => linha(c.c, { n: c.n, d: c.d }))));
      addL({ id: "cam-rota-c", type: "line", source: "cam-rota", paint: { "line-color": "#ffffff", "line-width": 4, "line-opacity": 0.7 } });
      addL({ id: "cam-rota-l", type: "line", source: "cam-rota", paint: { "line-color": "#0b3d91", "line-width": 1.8, "line-dasharray": [2, 1.4] } });
      addL({
        id: "cam-rota-t", type: "symbol", source: "cam-rota", minzoom: 2.5,
        layout: { "symbol-placement": "line", "text-field": ["get", "n"], "text-font": FONT, "text-size": 11 },
        paint: { "text-color": "#0b3d91", "text-halo-color": "rgba(255,255,255,0.95)", "text-halo-width": 1.8 },
      });
    }
    if (id === "petroleo" && !map.getLayer("cam-pet")) {
      const E = window.GEO_ENERGIA;
      fonte("cam-pet", fc(E.petroleo.map((p) => pt([p[0], p[1]], { n: p[2], t: p[3], p: p[4], d: p[5] }))));
      addL({
        id: "cam-pet", type: "circle", source: "cam-pet",
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 1, 3.6, 6, 7],
          "circle-color": ["match", ["get", "t"], "p", "#7c2d12", "g", "#0e7490", "t", "#b45309", "#6d28d9"],
          "circle-stroke-color": "#fff", "circle-stroke-width": 1.4,
        },
      });
      addL({ id: "cam-pet-t", type: "symbol", source: "cam-pet", minzoom: 3.6, ...texto("n", "#4a1d0c", 10.5, 0.9) });
    }
    if (id === "minerais" && !map.getLayer("cam-min")) {
      const E = window.GEO_ENERGIA;
      fonte("cam-min", fc(E.minerais.map((p) => pt([p[0], p[1]], { n: p[2], k: p[3], p: p[4], d: p[5] }))));
      addL({
        id: "cam-min", type: "circle", source: "cam-min",
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 1, 3.6, 6, 7],
          "circle-color": ["match", ["get", "k"], "li", "#0d9488", "cu", "#c2410c", "tr", "#be185d", "u", "#65a30d", "ni", "#475569", "#a16207"],
          "circle-stroke-color": "#fff", "circle-stroke-width": 1.4,
        },
      });
      addL({ id: "cam-min-t", type: "symbol", source: "cam-min", minzoom: 3.6, ...texto("n", "#1f2937", 10.5, 0.9) });
    }
    if (id === "barragens" && !map.getLayer("cam-bar")) {
      const E = window.GEO_ENERGIA;
      fonte("cam-bar", fc(E.barragens.map((p) => pt([p[0], p[1]], { n: p[2], p: p[3], d: p[4] }))));
      addL({
        id: "cam-bar", type: "circle", source: "cam-bar",
        paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 1, 3.4, 6, 6.5], "circle-color": "#1e3a8a", "circle-stroke-color": "#bfdbfe", "circle-stroke-width": 1.6 },
      });
      addL({ id: "cam-bar-t", type: "symbol", source: "cam-bar", minzoom: 3.6, ...texto("n", "#1e3a8a", 10.5, 0.9) });
    }
    if (id === "rotaNorte" && !map.getLayer("cam-rnorte-l")) {
      const E = window.GEO_ENERGIA;
      fonte("cam-rnorte", fc(E.rotaNorte.map((c) => linha(c, { n: "Rota do Mar do Norte", d: E.rotaNorteNota }))));
      addL({ id: "cam-rnorte-c", type: "line", source: "cam-rnorte", paint: { "line-color": "#ffffff", "line-width": 5, "line-opacity": 0.75 } });
      addL({ id: "cam-rnorte-l", type: "line", source: "cam-rnorte", paint: { "line-color": "#0369a1", "line-width": 2.4, "line-dasharray": [2, 1.2] } });
      addL({
        id: "cam-rnorte-t", type: "symbol", source: "cam-rnorte", minzoom: 2.2,
        layout: { "symbol-placement": "line", "text-field": ["get", "n"], "text-font": FONT, "text-size": 11 },
        paint: { "text-color": "#0369a1", "text-halo-color": "rgba(255,255,255,0.95)", "text-halo-width": 1.8 },
      });
    }
    if (id === "transf" && !map.getLayer("cam-transf-l")) {
      const E = window.GEO_ENERGIA;
      const H = window.GEO_HIDRO?.rivers || {};
      const feats = E.transf.filter((r) => H[r.id]).map((r) => ({
        type: "Feature", properties: { n: r.n, c: r.c, d: r.d },
        geometry: { type: "MultiLineString", coordinates: H[r.id].l },
      }));
      fonte("cam-transf", fc(feats));
      addL({ id: "cam-transf-c", type: "line", source: "cam-transf", paint: { "line-color": "#ffffff", "line-width": ["interpolate", ["linear"], ["zoom"], 1, 3.6, 6, 7], "line-opacity": 0.8 }, layout: { "line-join": "round" } });
      addL({ id: "cam-transf-l", type: "line", source: "cam-transf", paint: { "line-color": ["get", "c"], "line-width": ["interpolate", ["linear"], ["zoom"], 1, 2, 6, 4.2] }, layout: { "line-join": "round" } });
      addL({
        id: "cam-transf-t", type: "symbol", source: "cam-transf", minzoom: 2.4,
        layout: { "symbol-placement": "line", "text-field": ["get", "n"], "text-font": FONT, "text-size": 11.5 },
        paint: { "text-color": ["get", "c"], "text-halo-color": "rgba(255,255,255,0.95)", "text-halo-width": 1.8 },
      });
    }
    for (const [mid, pre, cor, idx] of [["mon_v", "cam-monv", "#0a8f6a", 0], ["mon_i", "cam-moni", "#b5651d", 1]]) {
      if (id === mid && !map.getLayer(pre + "-l")) {
        const e = window.GEO_ESQUEMAS.monsoes[idx];
        fonte(pre, fc(e.linhas.map((c) => linha(c, { n: e.n, d: e.d }))));
        fonte(pre + "-p", fc(e.linhas.map((c) => pt(c[c.length - 1], { n: e.n, d: e.d }))));
        addL({ id: pre + "-l", type: "line", source: pre, paint: { "line-color": cor, "line-width": 3, "line-opacity": 0.9 } });
        addL({ id: pre + "-p", type: "circle", source: pre + "-p", paint: { "circle-radius": 5, "circle-color": cor, "circle-stroke-color": "#fff", "circle-stroke-width": 1.2 } });
      }
    }
  }

  function aplicarVis() {
    if (!map || !map.getStyle()) return;
    for (const c of CATALOGO) {
      const extra = c.id === "rotas" ? ["cam-rota-c"] : [];
      for (const lid of [...IDS[c.id], ...extra]) {
        if (map.getLayer(lid)) map.setLayoutProperty(lid, "visibility", ESTADO.on[c.id] ? "visible" : "none");
      }
    }
    if (map.getLayer("cam-quake")) map.setFilter("cam-quake", [">=", ["get", "m"], ESTADO.magMin]);
    for (const [id, v] of Object.entries(ESTADO.op)) {
      const o = OPAC[id];
      if (o && typeof v === "number" && map.getLayer(o[0][0])) map.setPaintProperty(o[0][0], o[0][1], v);
    }
    hoverLista = CAMADAS_HOVER.filter((l) => map.getLayer(l) && map.getLayoutProperty(l, "visibility") !== "none");
  }

  // ---------- comparação de rotas (distância e tempo de navegação) ----------
  let cmpAtual = null;
  const RAIO_MN = 6371 / 1.852;
  function distMn(pts) {
    let s = 0;
    const r = Math.PI / 180;
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]];
      const x = Math.sin(((b[1] - a[1]) * r) / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(((b[0] - a[0]) * r) / 2) ** 2;
      s += 2 * RAIO_MN * Math.asin(Math.sqrt(x));
    }
    return s;
  }
  function desenharCmp() {
    if (!map || !map.getStyle()) return;
    for (const l of ["cam-cmp-b", "cam-cmp-a", "cam-cmp-t"]) if (map.getLayer(l)) map.removeLayer(l);
    if (!cmpAtual) { if (map.getSource("cam-cmp")) map.getSource("cam-cmp").setData(fc([])); return; }
    fonte("cam-cmp", fc([linha(cmpAtual.b.pts, { n: cmpAtual.b.n, k: "b" }), linha(cmpAtual.a.pts, { n: cmpAtual.a.n, k: "a" })]));
    addL({ id: "cam-cmp-b", type: "line", source: "cam-cmp", filter: ["==", ["get", "k"], "b"], paint: { "line-color": "#c2410c", "line-width": 3, "line-dasharray": [2, 1.3] } });
    addL({ id: "cam-cmp-a", type: "line", source: "cam-cmp", filter: ["==", ["get", "k"], "a"], paint: { "line-color": "#0f766e", "line-width": 3.4 } });
    addL({
      id: "cam-cmp-t", type: "symbol", source: "cam-cmp", minzoom: 1.5,
      layout: { "symbol-placement": "line", "text-field": ["get", "n"], "text-font": FONT, "text-size": 11.5 },
      paint: { "text-color": ["match", ["get", "k"], "a", "#0f766e", "#c2410c"], "text-halo-color": "rgba(255,255,255,0.95)", "text-halo-width": 1.8 },
    });
  }

  async function refazer() {
    if (!map) return;
    const ligados = CATALOGO.filter((c) => ESTADO.on[c.id]);
    if (!ligados.length) { desenharCmp(); return; }
    for (const c of ligados) { try { await montar(c.id); } catch { /* arquivo indisponível: pula a camada */ } }
    aplicarVis();
    desenharCmp();
  }

  // ---------- dicas ao passar o mouse ----------
  const CAMADAS_HOVER = ["cam-pru", "cam-pet", "cam-min", "cam-bar", "cam-rnorte-l", "cam-transf-l", "cam-quake", "cam-volc", "cam-porto", "cam-cid", "cam-placas-l", "cam-zee-l", "cam-corr-l", "cam-corr-p", "cam-rota-l", "cam-monv-l", "cam-monv-p", "cam-moni-l", "cam-moni-p"];
  let hoverLista = []; // camadas de hover visíveis; refeita em aplicarVis, não a cada movimento do mouse
  // texto (HTML) de uma feição das camadas de dados, usado na dica e no cartão de seleção; null se a camada não tem texto
  function textoDe(f) {
    const p = f.properties;
    const nf = (v) => Number(v).toLocaleString("pt-BR");
    const id = f.layer.id;
    let h = "";
    if (id === "cam-quake") h = `<b>Terremoto M ${String(p.m).replace(".", ",")}</b><br>${p.a} · profundidade ${nf(p.d)} km`;
    else if (id === "cam-volc") {
      const u = p.u === "null" || p.u == null ? "data desconhecida" : Number(p.u) < 0 ? `${nf(-p.u)} a.C.` : String(p.u);
      h = `<b>${p.n}</b><br>${p.p} · ${p.t}${p.e && p.e !== "null" ? ` · ${nf(p.e)} m` : ""}<br>Última erupção: ${u}`;
    } else if (id === "cam-pru") {
      const m = JSON.parse(p.m || "null");
      const pct = Number(p.pct);
      if (pct < 0 || !m) h = `<b>${p.n}</b> · ${p.mar}<br>Sem dado de gelo no NSIDC para este mar.<br>${p.nota}`;
      else {
        const nm = m.filter((v) => v >= 50).length;
        const cel = m.map((v, i) => `<i title="${MESES[i]}: ${v}%" style="display:inline-block;width:14px;height:14px;margin-right:1px;border-radius:2px;background:rgba(40,80,170,${(0.08 + 0.92 * v / 100).toFixed(2)});color:${v > 55 ? "#fff" : "#345"};font:9px/14px sans-serif;text-align:center;font-style:normal">${MESES[i].slice(0, 1)}</i>`).join("");
        h = `<b>${p.n}</b> · ${p.mar}<br>Gelo no mar vizinho: <b>${pct}% do ano</b> (gelo em metade ou mais dos anos em ${nm} ${nm === 1 ? "mês" : "meses"})<br><span style="display:inline-block;margin:3px 0">${cel}</span><br>${p.nota}<br><i>Pixel de 25 km, a ${nf(p.d)} km do porto; em baías estreitas o gelo local pode diferir. Fonte: NSIDC, 1981–2010.</i>`;
      }
    } else if (id === "cam-porto") h = `<b>Porto de ${p.n}</b>`;
    else if (id === "cam-cid") h = `<b>${p.n}</b><br>${p.p} · ${nf(p.h)} hab.`;
    else if (id === "cam-placas-l") h = `<b>Limite de placas ${p.n}</b><br>${Number(p.t) === 1 ? "Subducção" : "Divergente, transformante ou convergente (sem subducção)"}`;
    else if (id === "cam-zee-l") {
      const k = p.k === "c" ? "Disputado ou sem acordo" : p.k === "j" ? "Regime conjunto" : "Limite acordado ou de 200 milhas";
      h = `<b>${p.n}</b><br>${k} · ${p.t}`;
    } else if (id === "cam-pet") h = `<b>${p.n}</b><br>${{ p: "Campo de petróleo", g: "Campo de gás", t: "Terminal", h: "Polo de refino e comércio" }[p.t]} · ${p.p}<br>${p.d}<br><i>${window.GEO_ENERGIA.aviso}</i>`;
    else if (id === "cam-min") h = `<b>${p.n}</b><br>${{ li: "Lítio", cu: "Cobre", tr: "Terras raras", u: "Urânio", ni: "Níquel e cobalto", nb: "Nióbio" }[p.k]} · ${p.p}<br>${p.d}<br><i>${window.GEO_ENERGIA.aviso}</i>`;
    else if (id === "cam-bar") h = `<b>Barragem ${p.n}</b><br>${p.p}<br>${p.d}`;
    else if (id === "cam-rnorte-l") h = `<b>${p.n}</b><br>${p.d}`;
    else if (id === "cam-transf-l") h = `<b>${p.n}</b><br>${p.d}`;
    else if (id === "cam-corr-l" || id === "cam-corr-p") h = `<b>${p.n}</b> · corrente ${p.t === "q" ? "quente" : "fria"}<br>${p.d}`;
    else if (id === "cam-rota-l" || /^cam-mon/.test(id)) h = `<b>${p.n}</b><br>${p.d}`;
    else return null;
    return h + (/(corr|cam-rota|mon)/.test(id) ? `<br><i>${window.GEO_ESQUEMAS.aviso}</i>` : "");
  }
  const MAIS_PRIORIDADE = (e) => e.features && (e.features.find((x) => x.layer.id === "cam-pru") || e.features[0]);
  const TIPO_CAM = [
    [/^cam-quake/, "Terremoto"], [/^cam-volc/, "Vulcão"], [/^cam-pru/, "Porto russo e gelo marinho"], [/^cam-porto/, "Porto"],
    [/^cam-cid/, "Cidade"], [/^cam-placas/, "Limite de placas tectônicas"], [/^cam-zee/, "Zona econômica exclusiva"],
    [/^cam-pet/, "Petróleo e gás"], [/^cam-min/, "Mineral crítico"], [/^cam-bar/, "Grande barragem"],
    [/^cam-rnorte/, "Rota Marítima do Norte"], [/^cam-transf/, "Rio que cruza fronteiras"], [/^cam-corr/, "Corrente oceânica"],
    [/^cam-rota/, "Rota marítima"], [/^cam-mon/, "Monção"],
  ];
  function dica(e) {
    if (!tip) {
      tip = document.createElement("div");
      tip.id = "camTip";
      tip.hidden = true;
      (document.getElementById("mapWrap") || document.body).appendChild(tip);
    }
    const f = MAIS_PRIORIDADE(e);
    if (!f) { tip.hidden = true; map.getCanvas().style.cursor = ""; return; }
    const h = textoDe(f);
    if (h == null) { tip.hidden = true; return; }
    tip.innerHTML = h;
    tip.hidden = false;
    map.getCanvas().style.cursor = "pointer";
    const r = map.getCanvas().getBoundingClientRect();
    const w = (document.getElementById("mapWrap") || document.body).getBoundingClientRect();
    tip.style.left = Math.min(e.point.x + r.left - w.left + 14, w.width - 250) + "px";
    tip.style.top = Math.max(e.point.y + r.top - w.top - 8, 4) + "px";
  }

  window.GeoCamadas = {
    CATALOGO,
    BIOMAS,
    MESES,
    FONTES: () => {
      const D = window.GEO_CAMADAS;
      const f = D ? { ...D.fonte } : {};
      f.biomas = "RESOLVE Ecoregions 2017 (Dinerstein et al., 2017, CC BY 4.0)";
      f.geoMar = "NSIDC Sea Ice Index G02135 v4";
      f.geloMar = f.geoMar;
      f.geloAno = f.portosRU = "NSIDC Sea Ice Index G02135 v4.0, extensão mensal 1981–2010";
      f.zee = "Marine Regions (VLIZ), Maritime Boundaries v12 (CC BY 4.0)";
      f.luzes = "NASA GIBS, VIIRS Black Marble";
      f.populacao = f.pop || "Natural Earth 10m, população urbana";
      f.correntes = f.rotas = f.mon_v = f.mon_i = "traçados esquemáticos do atlas";
      f.petroleo = f.minerais = f.barragens = f.rotaNorte = "seleção editorial do atlas (coordenadas aproximadas)";
      f.transf = "Natural Earth 1:10m (rios)";
      return f;
    },
    estado: () => ESTADO,
    ativas: () => CATALOGO.filter((c) => ESTADO.on[c.id]).map((c) => c.id),
    legenda: (id) => LEG[id] || null,
    distMn,
    comparar(c) { cmpAtual = c; desenharCmp(); },
    async limpar() {
      for (const c of CATALOGO) if (ESTADO.on[c.id]) ESTADO.on[c.id] = false;
      aplicarVis();
    },
    biomaEm,
    // dados para a busca do atlas: cidades, vulcões e portos, mais petróleo, minerais e barragens
    async dadosBusca() {
      const [c, e] = await Promise.all([dadosCam(), dadosEne()]);
      return { cidades: c.cidades, volc: c.volc, portos: c.portos, petroleo: e.petroleo, minerais: e.minerais, barragens: e.barragens };
    },
    init(m, salvo) {
      map = m;
      if (salvo && typeof salvo === "object") {
        // só ids que ainda existem no catálogo (guardados de versões antigas podem ter sobrado)
        for (const c of CATALOGO) if (salvo.on && salvo.on[c.id] === true) ESTADO.on[c.id] = true;
        const mm = Number(salvo.magMin);
        if (Number.isFinite(mm) && mm >= 6.5 && mm <= 9) ESTADO.magMin = mm;
        if (salvo.op && typeof salvo.op === "object") {
          for (const id of Object.keys(OPAC)) {
            const v = Number(salvo.op[id]);
            if (Number.isFinite(v)) ESTADO.op[id] = Math.max(0.05, Math.min(1, v));
          }
        }
      }
      registrarProtocolo();
      map.on("style.load", refazer);
      // a dica é pedida por dicaEm(), chamada pelo ml.js no máximo uma vez por quadro (sem listener próprio de mousemove)
      map.on("mouseout", () => { if (tip) tip.hidden = true; });
      return refazer();
    },
    async set(id, on) {
      ESTADO.on[id] = !!on;
      if (on) await montar(id);
      aplicarVis();
    },
    setMagMin(v) {
      ESTADO.magMin = Number(v);
      aplicarVis();
    },
    setMes(m) {
      ESTADO.mes = Number(m);
      if (map && map.getSource("cam-gelomar")) map.getSource("cam-gelomar").setData(dadosGeloMes());
    },
    legendaBiomas: () => BIOMAS.filter(Boolean),
    exportar: () => ({ on: { ...ESTADO.on }, magMin: ESTADO.magMin, op: { ...ESTADO.op } }),
    // opacidade por camada (só as que têm controle em OPAC); v em 0–1, null volta ao padrão
    temOpacidade: (id) => Boolean(OPAC[id]),
    opacidade: (id) => (typeof ESTADO.op[id] === "number" ? ESTADO.op[id] : OPAC[id] ? OPAC[id][1] : 1),
    setOpacidade(id, v) {
      if (!OPAC[id]) return;
      if (v == null) delete ESTADO.op[id]; else ESTADO.op[id] = Math.max(0.05, Math.min(1, Number(v)));
      const [[lid, prop]] = OPAC[id];
      if (map && map.getLayer(lid)) map.setPaintProperty(lid, prop, this.opacidade(id));
    },
    // camadas de área ligadas, de baixo para cima (se cobrem umas às outras)
    areasAtivas: () => AREAS.filter((id) => ESTADO.on[id]).map((id) => CATALOGO.find((c) => c.id === id).nome),
    // consulta as camadas de dados sob o cursor e mostra a dica; true se há dica visível
    dicaEm(e) {
      if (!map || !hoverLista.length) { if (tip) tip.hidden = true; return false; }
      const box = [[e.point.x - 6, e.point.y - 6], [e.point.x + 6, e.point.y + 6]];
      e.features = map.queryRenderedFeatures(box, { layers: hoverLista });
      dica(e);
      return Boolean(tip) && !tip.hidden;
    },
    // seleção por clique: mesma consulta da dica; devolve o cartão (tipo "dado") ou null
    selecionarEm(e) {
      if (!map || !hoverLista.length) return null;
      const box = [[e.point.x - 6, e.point.y - 6], [e.point.x + 6, e.point.y + 6]];
      const f = MAIS_PRIORIDADE({ features: map.queryRenderedFeatures(box, { layers: hoverLista }) });
      if (!f) return null;
      const html = textoDe(f);
      if (html == null) return null;
      const p = f.properties, id = f.layer.id;
      const nome = id === "cam-quake" ? `Terremoto M ${String(p.m).replace(".", ",")}` : (p.n || p.l || "Elemento do mapa");
      const tipo = TIPO_CAM.find(([re]) => re.test(id));
      return { type: "dado", kicker: tipo ? tipo[1] : "Camada de dados", name: nome, html };
    },
    esconderDica() { if (tip && !tip.hidden) tip.hidden = true; },
  };
})();
