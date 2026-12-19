/* Atlas Geográfico — Clima ao longo do ano (window.GeoClima)
   Normais mensais 1981–2010 (University of Delaware v5.01, grade de 0,5°, só continentes),
   gerado por scripts/geografico-build/clima.mjs em clima_mensal.bin.gz.
   - mapa mês a mês: protocolo de mosaicos clima://<variável>/<mês>/{z}/{x}/{y} para o MapLibre
   - ficha do lugar: amostra do ponto, classificação de Köppen-Geiger e climograma em SVG */
(() => {
  "use strict";

  const ARQ = "clima_mensal.bin.gz?v=1";
  const W = 720, H = 360, N = W * H;
  const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
  const MES_CURTO = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const ANO = 12; // índice de "média do ano"

  let T = null;      // Int16Array(12*N), 0,1 °C
  let P = null;      // Int16Array(12*N), mm
  let valido = null; // Uint8Array(N)
  let viz = null;    // Int32Array(N): célula usada para pintar (ela mesma ou a de terra mais próxima, até 2 células)
  let TA = null, PA = null, KC = null; // média anual (°C), chuva anual (mm), classe de Köppen (índice em KOPPEN)
  let carregando = null;

  // ---------- leitura ----------
  async function descompactar(buf) {
    const u8 = new Uint8Array(buf);
    if (u8[0] !== 0x1f || u8[1] !== 0x8b) return u8; // o servidor já entregou descompactado
    const s = new Blob([u8]).stream().pipeThrough(new DecompressionStream("gzip"));
    return new Uint8Array(await new Response(s).arrayBuffer());
  }

  function decodificar(u8) {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    if (String.fromCharCode(u8[0], u8[1], u8[2], u8[3]) !== "GCL1") throw new Error("clima: formato desconhecido");
    if (dv.getUint16(4, true) !== W || dv.getUint16(6, true) !== H) throw new Error("clima: grade inesperada");
    const L = dv.getUint32(8, true);
    let o = 12;
    const cel = new Int32Array(L);
    valido = new Uint8Array(N);
    let k = 0;
    for (let i = 0; i < N; i++) {
      if (u8[o + (i >> 3)] & (1 << (i & 7))) { valido[i] = 1; cel[k++] = i; }
    }
    o += N / 8;
    T = new Int16Array(12 * N).fill(-32768);
    P = new Int16Array(12 * N).fill(-32768);
    for (const [dest] of [[T], [P]]) {
      let mesAnt = null;
      for (let m = 0; m < 12; m++) {
        const atual = new Int32Array(L);
        let prev = 0;
        for (let j = 0; j < L; j++) {
          const d = (u8[o + j] | (u8[o + L + j] << 8)) << 16 >> 16;
          const t = prev + d;
          prev = t;
          atual[j] = mesAnt ? mesAnt[j] + t : t;
          dest[m * N + cel[j]] = atual[j];
        }
        o += 2 * L;
        mesAnt = atual;
      }
    }
    // anuais e Köppen por célula
    TA = new Float32Array(N).fill(NaN);
    PA = new Float32Array(N).fill(NaN);
    KC = new Uint8Array(N).fill(255);
    const t12 = new Array(12), p12 = new Array(12);
    for (const i of cel) {
      let st = 0, sp = 0;
      for (let m = 0; m < 12; m++) {
        t12[m] = T[m * N + i] / 10;
        p12[m] = P[m * N + i];
        st += t12[m];
        sp += p12[m];
      }
      TA[i] = st / 12;
      PA[i] = sp;
      const lat = 89.75 - Math.floor(i / W) * 0.5;
      KC[i] = KOPPEN_IDX[koppen(t12, p12, lat).code] ?? 255;
    }
    // vizinho de terra mais próximo para pintar até a linha de costa (o mar é repintado por cima)
    viz = new Int32Array(N).fill(-1);
    for (let i = 0; i < N; i++) {
      if (valido[i]) { viz[i] = i; continue; }
      const r = Math.floor(i / W), c = i % W;
      let best = -1, bd = 99;
      for (let dr = -2; dr <= 2; dr++) {
        const rr = r + dr;
        if (rr < 0 || rr >= H) continue;
        for (let dc = -2; dc <= 2; dc++) {
          const j = rr * W + ((c + dc + W) % W);
          const d = dr * dr + dc * dc;
          if (valido[j] && d < bd) { bd = d; best = j; }
        }
      }
      viz[i] = best;
    }
  }

  function carregar() {
    if (T) return Promise.resolve(true);
    carregando ||= fetch(ARQ)
      .then((r) => {
        if (!r.ok) throw new Error(`clima: HTTP ${r.status}`);
        return r.arrayBuffer();
      })
      .then(descompactar)
      .then((u8) => { decodificar(u8); return true; })
      .catch((e) => {
        console.warn(e);
        carregando = null;
        return false;
      });
    return carregando;
  }

  // ---------- amostra de um ponto ----------
  const idx = (lat, lon) => {
    const r = Math.min(H - 1, Math.max(0, Math.floor((90 - lat) / 0.5)));
    const c = ((Math.floor((lon + 180) / 0.5) % W) + W) % W;
    return r * W + c;
  };
  const centro = (i) => [-179.75 + (i % W) * 0.5, 89.75 - Math.floor(i / W) * 0.5];
  function distKm(a, b) {
    const R = 6371, rad = Math.PI / 180;
    const dLat = (b[1] - a[1]) * rad, dLon = (b[0] - a[0]) * rad;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  // Devolve { t:[12] °C, p:[12] mm, aprox, distKm, celula:[lon,lat] } ou null (mar ou sem dado)
  function amostra(lon, lat) {
    if (!T) return null;
    const i0 = idx(lat, lon);
    const i = valido[i0] ? i0 : viz[i0];
    if (i < 0) return null;
    const cel = centro(i);
    return {
      t: Array.from({ length: 12 }, (_, m) => T[m * N + i] / 10),
      p: Array.from({ length: 12 }, (_, m) => P[m * N + i]),
      aprox: i !== i0,
      distKm: i !== i0 ? Math.round(distKm([lon, lat], cel)) : 0,
      celula: cel,
    };
  }

  // Valor da variável no ponto, para a dica ao passar o mouse
  function valorEm(v, m, lon, lat) {
    if (!T) return null;
    const i0 = idx(lat, lon);
    if (!valido[i0]) return null;
    if (v === "koppen") {
      const k = KOPPEN[KC[i0]];
      return k ? `${k.code} · ${k.nome}` : null;
    }
    if (v === "temp") return fmtC(m === ANO ? TA[i0] : T[m * N + i0] / 10);
    return fmtMm(m === ANO ? PA[i0] : P[m * N + i0]);
  }

  // ---------- Köppen-Geiger (critérios de Peel, Finlayson e McMahon, 2007) ----------
  const KOPPEN = [
    ["Af", "Equatorial (floresta tropical úmida)", "#0000ff"],
    ["Am", "Tropical de monção", "#0078ff"],
    ["Aw", "Tropical de savana (com estação seca)", "#46aafa"],
    ["BWh", "Desértico quente", "#ff0000"],
    ["BWk", "Desértico frio", "#ff9696"],
    ["BSh", "Semiárido quente (estepe)", "#f5a500"],
    ["BSk", "Semiárido frio (estepe)", "#ffdc64"],
    ["Csa", "Mediterrâneo de verão quente", "#ffff00"],
    ["Csb", "Mediterrâneo de verão ameno", "#c8c800"],
    ["Csc", "Mediterrâneo de verão frio", "#969600"],
    ["Cwa", "Subtropical de inverno seco e verão quente", "#96ff96"],
    ["Cwb", "Subtropical de altitude, inverno seco", "#64c864"],
    ["Cwc", "Subtropical de altitude, inverno seco e verão frio", "#329632"],
    ["Cfa", "Subtropical úmido", "#c8ff50"],
    ["Cfb", "Oceânico (temperado marítimo)", "#64ff50"],
    ["Cfc", "Oceânico subpolar", "#32c800"],
    ["Dsa", "Continental de verão seco e quente", "#ff00ff"],
    ["Dsb", "Continental de verão seco e ameno", "#c800c8"],
    ["Dsc", "Subártico de verão seco", "#963296"],
    ["Dsd", "Subártico de verão seco e inverno extremo", "#966496"],
    ["Dwa", "Continental de inverno seco e verão quente", "#aaafff"],
    ["Dwb", "Continental de inverno seco e verão ameno", "#5a78dc"],
    ["Dwc", "Subártico de inverno seco", "#4b50b4"],
    ["Dwd", "Subártico de inverno seco e extremo", "#320087"],
    ["Dfa", "Continental úmido de verão quente", "#00ffff"],
    ["Dfb", "Continental úmido de verão ameno", "#37c8ff"],
    ["Dfc", "Subártico (taiga)", "#007d7d"],
    ["Dfd", "Subártico de inverno extremo", "#00465f"],
    ["ET", "Tundra", "#b2b2b2"],
    ["EF", "Gelo permanente", "#686868"],
  ].map(([code, nome, cor]) => ({ code, nome, cor }));
  const KOPPEN_IDX = Object.fromEntries(KOPPEN.map((k, i) => [k.code, i]));
  const GRUPO = {
    A: "Tropical: todos os meses com média de 18 °C ou mais.",
    B: "Seco: a evaporação potencial supera a chuva do ano.",
    C: "Temperado: mês mais frio entre 0 e 18 °C, verão acima de 10 °C.",
    D: "Continental: mês mais frio abaixo de 0 °C, verão acima de 10 °C.",
    E: "Polar: nenhum mês passa de 10 °C de média.",
  };

  function koppen(t, p, lat) {
    const MAT = t.reduce((a, b) => a + b, 0) / 12;
    const MAP = p.reduce((a, b) => a + b, 0);
    const Thot = Math.max(...t), Tcold = Math.min(...t);
    const Tmon10 = t.filter((x) => x > 10).length;
    const Pdry = Math.min(...p);
    // verão: abr–set no hemisfério norte, out–mar no sul
    const verao = (m) => (lat >= 0 ? m >= 3 && m <= 8 : m <= 2 || m >= 9);
    const ps = p.filter((_, m) => verao(m)), pw = p.filter((_, m) => !verao(m));
    const Psdry = Math.min(...ps), Pswet = Math.max(...ps), Pwdry = Math.min(...pw), Pwwet = Math.max(...pw);
    const sumS = ps.reduce((a, b) => a + b, 0);
    const Pth = MAP > 0 && sumS / MAP >= 0.7 ? 2 * MAT + 28 : MAP > 0 && (MAP - sumS) / MAP >= 0.7 ? 2 * MAT : 2 * MAT + 14;

    let code;
    if (Thot < 10) code = Thot > 0 ? "ET" : "EF";
    else if (MAP < 10 * Pth) code = (MAP < 5 * Pth ? "BW" : "BS") + (MAT >= 18 ? "h" : "k");
    else if (Tcold >= 18) code = Pdry >= 60 ? "Af" : Pdry >= 100 - MAP / 25 ? "Am" : "Aw";
    else {
      const g = Tcold > 0 ? "C" : "D";
      let s = "f";
      if (Psdry < Pwdry) { if (Psdry < 40 && Psdry < Pwwet / 3) s = "s"; }
      else if (Pwdry < Pswet / 10) s = "w";
      let c;
      if (Thot >= 22) c = "a";
      else if (Tmon10 >= 4) c = "b";
      else if (g === "D" && Tcold < -38) c = "d";
      else c = "c";
      code = g + s + c;
    }
    const k = KOPPEN[KOPPEN_IDX[code]] || { code, nome: code, cor: "#999999" };
    return { ...k, grupo: GRUPO[code[0]], MAT, MAP, Thot, Tcold };
  }

  // ---------- cores ----------
  const RAMPAS = {
    temp: [[-40, "#2b0f5e"], [-30, "#38479b"], [-20, "#2f76b8"], [-10, "#5aa6d6"], [-0.05, "#b9def0"], [0, "#e7f2cc"], [5, "#f2efb0"],
      [10, "#f8dc7f"], [15, "#f6b653"], [20, "#ee8a3b"], [25, "#dc5a2c"], [30, "#bb2d2a"], [35, "#8e1730"], [40, "#5c0b2a"]],
    chuvaMes: [[0, "#f3e7c9"], [10, "#e6d49a"], [25, "#cfd98c"], [50, "#9fcd84"], [100, "#5bb58a"], [150, "#2f9a9b"],
      [250, "#2b74ad"], [400, "#3550a3"], [700, "#3c2a8a"]],
    chuvaAno: [[0, "#f3e7c9"], [100, "#e6d49a"], [250, "#d8d98f"], [500, "#b2d488"], [750, "#7fc386"], [1000, "#4fae8c"],
      [1500, "#2f8f9e"], [2000, "#2b6fab"], [3000, "#3550a3"], [5000, "#3c2a8a"]],
  };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  function corNa(rampa, v) {
    if (v <= rampa[0][0]) return rgb(rampa[0][1]);
    for (let i = 1; i < rampa.length; i++) {
      if (v <= rampa[i][0]) {
        const [a, ca] = rampa[i - 1], [b, cb] = rampa[i];
        const f = (v - a) / (b - a);
        const x = rgb(ca), y = rgb(cb);
        return x.map((q, j) => Math.round(q + (y[j] - q) * f));
      }
    }
    return rgb(rampa[rampa.length - 1][1]);
  }
  // tabela de cores por faixa de valor, para pintar rápido
  function tabela(rampa, min, max, passo) {
    const n = Math.round((max - min) / passo) + 1;
    const out = new Uint8Array(n * 3);
    for (let i = 0; i < n; i++) out.set(corNa(rampa, min + i * passo), i * 3);
    return { out, min, passo, n };
  }
  const TAB = {
    temp: tabela(RAMPAS.temp, -60, 50, 0.1),
    chuvaMes: tabela(RAMPAS.chuvaMes, 0, 3000, 1),
    chuvaAno: tabela(RAMPAS.chuvaAno, 0, 13000, 5),
  };
  const KCOR = KOPPEN.map((k) => rgb(k.cor));

  // Cor de "terra natural" pelo clima do ano: chuva define a vegetação; o frio apaga o verde
  const VEG = [[0, "#e2c68a"], [60, "#dcbd78"], [200, "#cfb065"], [400, "#c2b95f"], [700, "#9fbb52"],
    [1100, "#72ad48"], [1700, "#4a9540"], [2600, "#2d7a3a"], [4000, "#1f6531"]].map(([v, c]) => [v, rgb(c)]);
  function corNatural(precAno, tempAno) {
    let c = VEG[VEG.length - 1][1];
    for (let i = 1; i < VEG.length; i++) {
      if (precAno <= VEG[i][0]) {
        const [a, ca] = VEG[i - 1], [b, cb] = VEG[i];
        const f = (precAno - a) / (b - a);
        c = ca.map((q, j) => q + (cb[j] - q) * f);
        break;
      }
    }
    // frio: de 6 °C a −4 °C o verde vira tundra e depois gelo
    const tundra = [176, 170, 148], gelo = [232, 236, 238];
    const f1 = Math.max(0, Math.min(1, (6 - tempAno) / 10));
    c = c.map((q, j) => q + (tundra[j] - q) * f1);
    const f2 = Math.max(0, Math.min(1, (-8 - tempAno) / 12));
    return c.map((q, j) => Math.round(q + (gelo[j] - q) * f2));
  }

  // ---------- mosaicos ----------
  function valorCel(v, m, i) {
    if (v === "temp") return m === ANO ? TA[i] : T[m * N + i] / 10;
    return m === ANO ? PA[i] : P[m * N + i];
  }

  function pintarMosaico(v, m, z, x, y) {
    const img = new ImageData(256, 256);
    const d = img.data;
    const n = 256 * 2 ** z;
    const tab = v === "temp" ? TAB.temp : m === ANO ? TAB.chuvaAno : TAB.chuvaMes;
    for (let py = 0; py < 256; py++) {
      const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (y * 256 + py + 0.5)) / n))) * 180) / Math.PI;
      const fy = (89.75 - lat) / 0.5;
      const r0 = Math.floor(fy), wy = fy - r0;
      for (let px = 0; px < 256; px++) {
        const lon = ((x * 256 + px + 0.5) / n) * 360 - 180;
        const fx = (lon + 179.75) / 0.5;
        const c0 = Math.floor(fx), wx = fx - c0;
        const o = (py * 256 + px) * 4;
        if (v === "koppen") {
          const r = Math.min(H - 1, Math.max(0, Math.round(fy))), c = ((Math.round(fx) % W) + W) % W;
          const i = viz[r * W + c];
          const k = i >= 0 ? KC[i] : 255;
          if (k === 255) continue;
          const cc = KCOR[k];
          d[o] = cc[0]; d[o + 1] = cc[1]; d[o + 2] = cc[2]; d[o + 3] = 255;
          continue;
        }
        if (v === "natural") {
          let sT = 0, sP = 0, w0 = 0;
          for (let dy = 0; dy < 2; dy++) {
            const r = Math.min(H - 1, Math.max(0, r0 + dy));
            const wyy = dy ? wy : 1 - wy;
            for (let dx = 0; dx < 2; dx++) {
              const i = viz[r * W + ((((c0 + dx) % W) + W) % W)];
              if (i < 0) continue;
              const w = wyy * (dx ? wx : 1 - wx);
              sT += TA[i] * w; sP += PA[i] * w; w0 += w;
            }
          }
          if (w0 < 1e-6) continue;
          const cn = corNatural(sP / w0, sT / w0);
          d[o] = cn[0]; d[o + 1] = cn[1]; d[o + 2] = cn[2]; d[o + 3] = 255;
          continue;
        }
        let soma = 0, peso = 0;
        for (let dy = 0; dy < 2; dy++) {
          const r = Math.min(H - 1, Math.max(0, r0 + dy));
          const wyy = dy ? wy : 1 - wy;
          for (let dx = 0; dx < 2; dx++) {
            const c = (((c0 + dx) % W) + W) % W;
            const i = viz[r * W + c];
            if (i < 0) continue;
            const w = wyy * (dx ? wx : 1 - wx);
            soma += valorCel(v, m, i) * w;
            peso += w;
          }
        }
        if (peso < 1e-6) continue;
        const val = soma / peso;
        const j = Math.max(0, Math.min(tab.n - 1, Math.round((val - tab.min) / tab.passo))) * 3;
        d[o] = tab.out[j]; d[o + 1] = tab.out[j + 1]; d[o + 2] = tab.out[j + 2]; d[o + 3] = 255;
      }
    }
    return img;
  }

  async function pngDe(img) {
    if (typeof OffscreenCanvas !== "undefined") {
      const cv = new OffscreenCanvas(256, 256);
      cv.getContext("2d").putImageData(img, 0, 0);
      return (await cv.convertToBlob({ type: "image/png" })).arrayBuffer();
    }
    const cv = document.createElement("canvas");
    cv.width = cv.height = 256;
    cv.getContext("2d").putImageData(img, 0, 0);
    const blob = await new Promise((ok) => cv.toBlob(ok, "image/png"));
    return blob.arrayBuffer();
  }

  // mosaicos já pintados (PNG), por URL; ao alternar mês/variável e voltar, não recalcula
  const cacheMosaicos = new Map();
  const MAX_MOSAICOS = 300;
  let protocolo = false;
  function registrarProtocolo(maplibregl) {
    if (protocolo || !maplibregl?.addProtocol) return;
    protocolo = true;
    maplibregl.addProtocol("clima", async (params, abort) => {
      const m = /^clima:\/\/(temp|chuva|koppen|natural)\/(\d+)\/(\d+)\/(\d+)\/(\d+)/.exec(params.url);
      if (!m || !(await carregar())) return { data: await pngDe(new ImageData(256, 256)) };
      const chave = params.url;
      const guardado = cacheMosaicos.get(chave);
      if (guardado) {
        cacheMosaicos.delete(chave); cacheMosaicos.set(chave, guardado); // mais recente
        return { data: guardado.slice(0) };
      }
      // cede a vez ao navegador antes do cálculo pesado; se o pedido já foi cancelado (mapa moveu), nem pinta
      await new Promise((ok) => setTimeout(ok, 0));
      if (abort?.signal?.aborted) throw new DOMException("cancelado", "AbortError");
      const png = await pngDe(pintarMosaico(m[1], Number(m[2]), Number(m[3]), Number(m[4]), Number(m[5])));
      cacheMosaicos.set(chave, png.slice(0));
      if (cacheMosaicos.size > MAX_MOSAICOS) cacheMosaicos.delete(cacheMosaicos.keys().next().value);
      return { data: png };
    });
  }
  const urlMosaicos = (v, m) => `clima://${v || "temp"}/${v === "koppen" || v === "natural" ? 0 : m ?? 0}/{z}/{x}/{y}`;

  // ---------- legenda ----------
  function legenda(v, m) {
    if (v === "koppen") {
      return { titulo: "Tipos de clima (Köppen-Geiger)", unidade: "", categorias: KOPPEN };
    }
    const rampa = v === "temp" ? RAMPAS.temp.filter(([x]) => x !== -0.05) : m === ANO ? RAMPAS.chuvaAno : RAMPAS.chuvaMes;
    const quando = m === ANO ? (v === "temp" ? "média do ano" : "total do ano") : MESES[m].toLowerCase();
    return {
      titulo: v === "temp" ? `Temperatura média · ${quando}` : `Chuva · ${quando}`,
      unidade: v === "temp" ? "°C" : "mm",
      paradas: rampa,
    };
  }

  // ---------- formatação ----------
  const nf1 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const nf0 = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
  const menos = (s) => s.replace("-", "−");
  const fmtC = (v) => menos(`${nf1.format(v)} °C`);
  const fmtMm = (v) => `${nf0.format(v)} mm`;

  // ---------- climograma (diagrama de Walter-Lieth simplificado) ----------
  // Escala flutuante: se ajusta aos dados do lugar (ou de todos os lugares, na comparação). 10 °C ↔ 20 mm;
  // acima de 100 mm a chuva é comprimida 10× (faixa escura). A curva de temperatura usa as cores do mapa de temperatura.
  // Mês seco: chuva menor que o dobro da temperatura (critério de Gaussen).
  let cgSeq = 0;
  function climograma(t, p, opts = {}) {
    const Wd = 320, Ht = 206, ml = 30, mr = 36, mt = 22, mb = 24;
    const w = Wd - ml - mr, h = Ht - mt - mb;
    const pC = (x) => (x <= 100 ? x / 2 : 50 + (x - 100) / 20);
    const esc = opts.escala || escalaComum([{ t, p }]);
    const tMin = esc.tMin, topo = esc.topo;
    const Y = (c) => mt + ((topo - c) / (topo - tMin)) * h;
    const bw = w / 12;
    const X = (m) => ml + bw * m + bw / 2;
    const gid = "cgT" + (++cgSeq);
    const hex = (v) => "#" + corNa(RAMPAS.temp, v).map((q) => q.toString(16).padStart(2, "0")).join("");
    const out = [];
    out.push(`<svg class="climograma" viewBox="0 0 ${Wd} ${Ht}" role="img" aria-label="${opts.rotulo || "Climograma"}">`);
    // gradiente vertical: cada altura da curva tem a cor que o mapa dá àquela temperatura
    const ptsG = [tMin, ...RAMPAS.temp.map(([v]) => v).filter((v) => v > tMin && v < topo && v !== -0.05), topo];
    out.push(`<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${mt}" y2="${mt + h}">${ptsG.map((v) => `<stop offset="${((topo - v) / (topo - tMin)).toFixed(4)}" stop-color="${hex(v)}"/>`).reverse().join("")}</linearGradient></defs>`);
    if (typeof opts.mes === "number" && opts.mes < 12) {
      out.push(`<rect class="cg-hl" x="${(ml + bw * opts.mes).toFixed(1)}" y="${mt}" width="${bw.toFixed(1)}" height="${h}"/>`);
    }
    // grade e eixos (o eixo de °C só é numerado até a maior temperatura dos dados)
    const tNum = esc.tTopo ?? topo;
    for (let c = tMin; c <= topo; c += 10) {
      const y = Y(c).toFixed(1);
      out.push(`<line class="${c === 0 ? "cg-zero" : "cg-grid"}" x1="${ml}" x2="${ml + w}" y1="${y}" y2="${y}"/>`);
      if (c <= tNum) out.push(`<text class="cg-txt cg-t" x="${ml - 4}" y="${y}" dy="3" text-anchor="end">${menos(String(c))}</text>`);
      if (c >= 0) {
        const mm = c <= 50 ? c * 2 : 100 + (c - 50) * 20;
        out.push(`<text class="cg-txt cg-p" x="${ml + w + 4}" y="${y}" dy="3">${mm}</text>`);
      }
    }
    out.push(`<text class="cg-txt cg-t" x="${ml - 4}" y="${mt - 11}" text-anchor="end">°C</text>`);
    out.push(`<text class="cg-txt cg-p" x="${ml + w + 4}" y="${mt - 11}">mm</text>`);
    // barras de chuva
    for (let m = 0; m < 12; m++) {
      const x = (X(m) - bw * 0.34).toFixed(1), bwid = (bw * 0.68).toFixed(1);
      const seco = p[m] < 2 * t[m];
      const y0 = Y(0), y1 = Y(Math.min(p[m], 100) / 2);
      out.push(`<rect class="${seco ? "cg-bar cg-seco" : "cg-bar"}" x="${x}" y="${y1.toFixed(1)}" width="${bwid}" height="${Math.max(0.5, y0 - y1).toFixed(1)}"><title>${MESES[m]}: ${fmtMm(p[m])}, ${fmtC(t[m])}</title></rect>`);
      if (p[m] > 100) {
        const y2 = Y(pC(p[m]));
        out.push(`<rect class="cg-bar cg-muito" x="${x}" y="${y2.toFixed(1)}" width="${bwid}" height="${(y1 - y2).toFixed(1)}"><title>${MESES[m]}: ${fmtMm(p[m])}</title></rect>`);
      }
    }
    // linha de temperatura, colorida pela temperatura
    out.push(`<polyline class="cg-line" style="stroke:url(#${gid})" points="${t.map((v, m) => `${X(m).toFixed(1)},${Y(v).toFixed(1)}`).join(" ")}"/>`);
    t.forEach((v, m) => out.push(`<circle class="cg-pt" style="fill:${hex(v)}" cx="${X(m).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="2.6"><title>${MESES[m]}: ${fmtC(v)}</title></circle>`));
    // meses
    "JFMAMJJASOND".split("").forEach((l, m) => out.push(`<text class="cg-txt cg-mes" x="${X(m).toFixed(1)}" y="${Ht - 8}" text-anchor="middle">${l}</text>`));
    out.push("</svg>");
    return out.join("");
  }

  // Escala comum a vários climogramas (para comparar lugares lado a lado)
  function escalaComum(lista) {
    const pC = (x) => (x <= 100 ? x / 2 : 50 + (x - 100) / 20);
    const ts = lista.flatMap((a) => a.t), ps = lista.flatMap((a) => a.p);
    const tTopo = Math.max(20, Math.ceil(Math.max(...ts) / 10) * 10);
    return {
      tMin: Math.min(0, Math.floor(Math.min(...ts) / 10) * 10),
      topo: Math.max(tTopo, Math.ceil(pC(Math.max(...ps)) / 10) * 10),
      tTopo,
    };
  }

  // Resumo para a ficha: estatísticas, Köppen, meses secos
  function resumo(s, lat) {
    const { t, p } = s;
    const k = koppen(t, p, lat);
    const iQ = t.indexOf(Math.max(...t)), iF = t.indexOf(Math.min(...t)), iC = p.indexOf(Math.max(...p)), iS = p.indexOf(Math.min(...p));
    const secos = p.map((x, m) => (x < 2 * t[m] ? m : -1)).filter((m) => m >= 0);
    const gelo = t.filter((x) => x < 0).length;
    return {
      koppen: k,
      mediaAnual: k.MAT,
      chuvaAnual: k.MAP,
      amplitude: Math.max(...t) - Math.min(...t),
      quente: [iQ, t[iQ]],
      frio: [iF, t[iF]],
      chuvoso: [iC, p[iC]],
      seco: [iS, p[iS]],
      secos,
      mesesAbaixoZero: gelo,
    };
  }

  window.GeoClima = {
    MESES, MES_CURTO, ANO, KOPPEN,
    carregar,
    pronto: () => Boolean(T),
    amostra,
    valorEm,
    koppen,
    resumo,
    climograma,
    escalaComum,
    legenda,
    registrarProtocolo,
    urlMosaicos,
    fmtC,
    fmtMm,
    FONTE: "University of Delaware v5.01 (NOAA PSL), médias de 1981–2010, grade de 0,5° (≈ 55 km)",
  };
})();
