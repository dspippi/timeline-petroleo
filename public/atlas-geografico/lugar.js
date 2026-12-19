/* Atlas Geográfico — Ficha do lugar (window.GeoLugar)
   Altitude lida do mesmo modelo de relevo do mapa (Terrarium: SRTM, GMTED, ETOPO1),
   horas de luz nos solstícios e o HTML da ficha com o clima (GeoClima). */
(() => {
  "use strict";

  const DEM = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/";
  const MAX_Z = 11;
  const cache = new Map(); // "z/x/y" -> Promise<Uint8ClampedArray|null>

  function lerMosaico(z, x, y) {
    const k = `${z}/${x}/${y}`;
    if (cache.has(k)) return cache.get(k);
    const p = fetch(`${DEM}${k}.png`)
      .then((r) => (r.ok ? r.blob() : null))
      .then((b) => b && createImageBitmap(b, { premultiplyAlpha: "none", colorSpaceConversion: "none" }))
      .then((bmp) => {
        if (!bmp) return null;
        const cv = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(256, 256) : Object.assign(document.createElement("canvas"), { width: 256, height: 256 });
        const ctx = cv.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(bmp, 0, 0);
        return ctx.getImageData(0, 0, 256, 256).data;
      })
      .catch(() => null);
    cache.set(k, p);
    if (cache.size > 120) cache.delete(cache.keys().next().value);
    p.then((d) => { if (!d) cache.delete(k); });
    return p;
  }

  // Altitude (m, negativa no mar) no ponto; z menor = média de uma área maior
  async function altitude(lon, lat, z = MAX_Z) {
    const zz = Math.max(0, Math.min(MAX_Z, Math.round(z)));
    const la = Math.max(-85.05, Math.min(85.05, lat));
    const n = 2 ** zz;
    const fx = ((((lon + 180) / 360) % 1) + 1) % 1 * n;
    const r = (la * Math.PI) / 180;
    const fy = ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n;
    const tx = Math.floor(fx), ty = Math.min(n - 1, Math.floor(fy));
    const d = await lerMosaico(zz, tx, ty);
    if (!d) return null;
    // interpolação bilinear entre os 4 pixels vizinhos (o centro de cada pixel é o ponto de amostra): evita o "degrau" de um pixel
    const gx = Math.max(0, Math.min(255, (fx - tx) * 256 - 0.5)), gy = Math.max(0, Math.min(255, (fy - ty) * 256 - 0.5));
    const x0 = Math.floor(gx), y0 = Math.floor(gy), x1 = Math.min(255, x0 + 1), y1 = Math.min(255, y0 + 1);
    const el = (x, y) => { const i = (y * 256 + x) * 4; return d[i] * 256 + d[i + 1] + d[i + 2] / 256 - 32768; };
    const ax = gx - x0, ay = gy - y0;
    const v = el(x0, y0) * (1 - ax) * (1 - ay) + el(x1, y0) * ax * (1 - ay) + el(x0, y1) * (1 - ax) * ay + el(x1, y1) * ax * ay;
    return Math.round(v);
  }

  // ---------- Perfil topográfico ----------
  const RAD = Math.PI / 180;
  function kmEntre(a, b) {
    const dLat = (b[1] - a[1]) * RAD, dLon = (b[0] - a[0]) * RAD;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * RAD) * Math.cos(b[1] * RAD) * Math.sin(dLon / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(h));
  }
  // ponto a uma fração t (0–1) do arco de círculo máximo entre a e b
  function entre(a, b, t) {
    const la1 = a[1] * RAD, lo1 = a[0] * RAD, la2 = b[1] * RAD, lo2 = b[0] * RAD;
    const d = kmEntre(a, b) / 6371;
    if (d < 1e-9) return a.slice();
    const A = Math.sin((1 - t) * d) / Math.sin(d), B = Math.sin(t * d) / Math.sin(d);
    const x = A * Math.cos(la1) * Math.cos(lo1) + B * Math.cos(la2) * Math.cos(lo2);
    const y = A * Math.cos(la1) * Math.sin(lo1) + B * Math.cos(la2) * Math.sin(lo2);
    const z = A * Math.sin(la1) + B * Math.sin(la2);
    return [Math.atan2(y, x) / RAD, Math.atan2(z, Math.hypot(x, y)) / RAD];
  }

  // pts: [[lon,lat], ...] (2 ou mais). Devolve { d:[km], h:[m], p:[[lon,lat]], total, ... }
  async function perfil(pts, n = 160) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) { const k = kmEntre(pts[i - 1], pts[i]); seg.push(k); total += k; }
    if (total < 0.5) return null;
    const passo = total / (n - 1);
    // zoom do relevo: o pixel do mosaico deve ser menor que a metade do passo
    const z = Math.max(3, Math.min(10, Math.ceil(Math.log2(40075 / (256 * Math.max(0.05, passo / 2))))));
    const d = [], p = [];
    for (let i = 0; i < n; i++) {
      let alvo = i * passo, s = 0;
      while (s < seg.length - 1 && alvo > seg[s]) { alvo -= seg[s]; s++; }
      p.push(entre(pts[s], pts[s + 1], seg[s] ? Math.min(1, alvo / seg[s]) : 0));
      d.push(i * passo);
    }
    const alts = await Promise.all(p.map(([lo, la]) => altitude(lo, la, z)));
    // pontos cujo mosaico de relevo não carregou ficam null: nunca viram 0 m inventado
    const h = alts.map((v) => (typeof v === "number" ? v : null));
    const validos = h.reduce((a, v, i) => (v === null ? a : (a.push(i), a)), []);
    const faltam = 1 - validos.length / n;
    if (!validos.length) return { vazio: true, total, faltam };
    // média móvel de até 3 pontos (só os que têm dado) para somar subida e descida sem ruído
    const sm = h.map((v, i) => {
      if (v === null) return null;
      const w = [h[i - 1], v, h[i + 1]].filter((x) => typeof x === "number");
      return w.reduce((a, x) => a + x, 0) / w.length;
    });
    let subida = 0, descida = 0;
    for (let i = 1; i < n; i++) {
      if (sm[i] === null || sm[i - 1] === null) continue; // trecho sem dado não conta
      const dh = sm[i] - sm[i - 1];
      if (dh > 0) subida += dh; else descida -= dh;
    }
    const vals = validos.map((i) => h[i]);
    const iMax = validos[vals.indexOf(Math.max(...vals))], iMin = validos[vals.indexOf(Math.min(...vals))];
    return { d, h, p, total, z, subida, descida, max: h[iMax], iMax, min: h[iMin], iMin, faltam };
  }

  function perfilSVG(r) {
    const Wd = 560, Ht = 150, ml = 40, mr = 10, mt = 10, mb = 20;
    const w = Wd - ml - mr, h = Ht - mt - mb;
    const hi = Math.max(100, Math.ceil(r.max / 500) * 500), lo = Math.min(0, Math.floor(r.min / 500) * 500);
    const X = (km) => ml + (km / r.total) * w;
    const Y = (m) => mt + ((hi - m) / (hi - lo)) * h;
    const y0 = Y(0);
    // trechos contínuos (a linha é interrompida onde falta dado)
    const trechos = [];
    r.h.forEach((m, i) => {
      if (m === null) { trechos.push(null); return; }
      if (!trechos.length || trechos[trechos.length - 1] === null) trechos.push([]);
      trechos[trechos.length - 1].push([X(r.d[i]), Y(m)]);
    });
    const partes = trechos.filter((t) => t && t.length > 0);
    const pts = (t) => t.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`);
    const areas = partes.map((t) => `${t[0][0].toFixed(1)},${y0.toFixed(1)} ${pts(t).join(" ")} ${t[t.length - 1][0].toFixed(1)},${y0.toFixed(1)}`);
    // trechos de 1 ponto só aparecem como ponto
    const solos = partes.filter((t) => t.length === 1).map((t) => `<circle class="pf-pico" cx="${t[0][0].toFixed(1)}" cy="${t[0][1].toFixed(1)}" r="1.6"/>`);
    const passoH = hi - lo > 4000 ? 2000 : hi - lo > 1500 ? 1000 : 500;
    const grade = [];
    for (let m = Math.ceil(lo / passoH) * passoH; m <= hi; m += passoH) {
      grade.push(`<line class="pf-grid" x1="${ml}" x2="${ml + w}" y1="${Y(m).toFixed(1)}" y2="${Y(m).toFixed(1)}"/><text class="pf-txt" x="${ml - 4}" y="${Y(m).toFixed(1)}" dy="3" text-anchor="end">${nf0.format(m).replace("-", "−")}</text>`);
    }
    const nKm = r.total > 3000 ? 1000 : r.total > 1200 ? 500 : r.total > 400 ? 100 : r.total > 100 ? 50 : 10;
    const kms = [];
    for (let k = 0; k <= r.total; k += nKm) kms.push(`<text class="pf-txt" x="${X(k).toFixed(1)}" y="${Ht - 6}" text-anchor="middle">${nf0.format(k)}</text>`);
    // pico
    const px = X(r.d[r.iMax]), py = Y(r.max);
    const anc = px > Wd - 70 ? "end" : "start";
    return `<svg class="perfil-svg" viewBox="0 0 ${Wd} ${Ht}" role="img" aria-label="Perfil topográfico">
      <clipPath id="pfAcima"><rect x="${ml}" y="${mt}" width="${w}" height="${(y0 - mt).toFixed(1)}"/></clipPath>
      <clipPath id="pfAbaixo"><rect x="${ml}" y="${y0.toFixed(1)}" width="${w}" height="${(Ht - y0).toFixed(1)}"/></clipPath>
      ${grade.join("")}${kms.join("")}
      ${areas.map((a) => `<polygon class="pf-terra" clip-path="url(#pfAcima)" points="${a}"/><polygon class="pf-mar" clip-path="url(#pfAbaixo)" points="${a}"/>`).join("")}
      <line class="pf-zero" x1="${ml}" x2="${ml + w}" y1="${y0.toFixed(1)}" y2="${y0.toFixed(1)}"/>
      ${partes.filter((t) => t.length > 1).map((t) => `<polyline class="pf-linha" points="${pts(t).join(" ")}"/>`).join("")}${solos.join("")}
      <circle class="pf-pico" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3"/>
      <text class="pf-pico-t" x="${(px + (anc === "end" ? -6 : 6)).toFixed(1)}" y="${Math.max(mt + 8, py - 4).toFixed(1)}" text-anchor="${anc}">${nf0.format(r.max)} m</text>
      <line class="pf-cursor" x1="0" x2="0" y1="${mt}" y2="${mt + h}" hidden/>
    </svg>`;
  }

  // exagero vertical aparente do gráfico (escala horizontal ÷ escala vertical)
  function exageroVertical(r) {
    const hi = Math.max(100, Math.ceil(r.max / 500) * 500), lo = Math.min(0, Math.floor(r.min / 500) * 500);
    const kmPorPx = r.total / 510, mPorPx = (hi - lo) / 120;
    return (kmPorPx * 1000) / mPorPx;
  }

  // Duração do dia (h) num dia do ano, sem refração: dia polar = 24, noite polar = 0
  function horasDeLuz(lat, declinacaoGraus) {
    const x = -Math.tan((lat * Math.PI) / 180) * Math.tan((declinacaoGraus * Math.PI) / 180);
    if (x <= -1) return 24;
    if (x >= 1) return 0;
    return (24 / Math.PI) * Math.acos(x);
  }
  const fmtH = (h) => {
    if (h >= 24) return "24 h (sol da meia-noite)";
    if (h <= 0) return "0 h (noite polar)";
    const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
    return mm === 60 ? `${hh + 1} h` : `${hh} h ${String(mm).padStart(2, "0")}`;
  };

  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const nf0 = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
  const nf2 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const coord = (lat, lon) => `${nf2.format(Math.abs(lat))}°${lat >= 0 ? "N" : "S"} · ${nf2.format(Math.abs(lon))}°${lon >= 0 ? "L" : "O"}`;
  const textoEm = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? "#111" : "#fff";
  };

  /* info = { lngLat:[lon,lat], alt: número|null|undefined (undefined = carregando), mar: boolean,
              territorio: {nome, hist, ano}|null, clima: amostra|null|undefined, mes: 0..12|null } */
  function fichaHTML(info) {
    const [lon, lat] = info.lngLat;
    const C = window.GeoClima;
    const linhas = [];
    const alt = info.alt;
    if (alt === undefined) linhas.push(["Altitude", "…", "hl-alt"]);
    else if (alt === null) linhas.push(["Altitude", "indisponível", "hl-alt"]);
    else if (info.mar && alt < 0) linhas.push(["Profundidade do mar", `${nf0.format(-alt)} m`, "hl-alt"]);
    else linhas.push(["Altitude", `${alt < 0 ? "−" : ""}${nf0.format(Math.abs(alt))} m${alt < 0 ? " (abaixo do nível do mar)" : ""}`, "hl-alt"]);
    if (info.territorio?.nome) {
      linhas.push([info.territorio.hist ? `Território em ${info.territorio.ano}` : "País / território", info.territorio.nome]);
    }
    if (info.regiao) linhas.push(["Região", info.regiao.nome + (info.regiao.tipo ? ` (${info.regiao.tipo})` : "")]);
    linhas.push(["Luz do dia", `jun ${fmtH(horasDeLuz(lat, 23.44))} · dez ${fmtH(horasDeLuz(lat, -23.44))}`]);

    if (info.bioma) linhas.push(["Bioma", info.bioma, "hl-bio"]);

    let clima = "";
    if (info.clima === undefined) {
      clima = '<p class="pl-nota">Carregando dados de clima…</p>';
    } else if (info.clima === null) {
      clima = `<p class="pl-nota">${info.mar ? "Mar ou oceano: a fonte de clima usada cobre só os continentes." : "Sem dados de clima para este ponto."}</p>`;
    } else {
      const s = info.clima;
      const r = C.resumo(s, lat);
      const k = r.koppen;
      const M = C.MES_CURTO;
      const secos = r.secos.length
        ? `${r.secos.length} (${r.secos.length === 12 ? "o ano todo" : r.secos.map((m) => M[m]).join(", ")})`
        : "nenhum";
      clima = `
        <div class="pl-k">
          <span class="pl-kc" style="background:${k.cor};color:${textoEm(k.cor)}">${esc(k.code)}</span>
          <div><strong>${esc(k.nome)}</strong><span>${esc(k.grupo)}</span></div>
        </div>
        <div class="pl-stats">
          <div class="hl-temp"><span>Média do ano</span><strong>${C.fmtC(r.mediaAnual)}</strong></div>
          <div><span>Chuva do ano</span><strong>${C.fmtMm(r.chuvaAnual)}</strong></div>
          <div><span>Mês mais quente</span><strong>${M[r.quente[0]]} · ${C.fmtC(r.quente[1])}</strong></div>
          <div><span>Mês mais frio</span><strong>${M[r.frio[0]]} · ${C.fmtC(r.frio[1])}</strong></div>
          <div><span>Mais chuvoso</span><strong>${M[r.chuvoso[0]]} · ${C.fmtMm(r.chuvoso[1])}</strong></div>
          <div><span>Amplitude térmica</span><strong>${C.fmtC(r.amplitude).replace("−", "")}</strong></div>
          <div class="pl-wide"><span>Meses secos</span><strong>${esc(secos)}</strong></div>
          ${r.mesesAbaixoZero ? `<div class="pl-wide"><span>Meses abaixo de 0 °C</span><strong>${r.mesesAbaixoZero}</strong></div>` : ""}
        </div>
        <div class="pl-cg-h"><span>Climograma</span><span class="pl-cg-leg"><i class="lg-t"></i>temperatura <i class="lg-p"></i>chuva <i class="lg-s"></i>mês seco</span></div>
        ${C.climograma(s.t, s.p, { mes: info.mes, rotulo: `Climograma: ${k.nome}` })}
        ${s.aprox ? `<p class="pl-nota">Ponto no litoral: clima da célula de terra mais próxima (${s.distKm} km).</p>` : ""}
      `;
    }

    return `
      <div class="pl-head">
        <div>
          <div class="card-kicker">Ficha do lugar</div>
          <div class="pl-coord">${coord(lat, lon)}</div>
        </div>
        <button type="button" class="pl-x" data-acao="fechar" title="Fechar ficha (Esc)" aria-label="Fechar ficha">×</button>
      </div>
      <dl class="pl-rows">${linhas.map(([a, b, c]) => `<div${c ? ` class="${c}"` : ""}><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>
      ${clima}
      ${info.clima ? `<div class="pl-acoes"><button type="button" class="tb" data-acao="comparar" ${info.nComp >= 4 ? "disabled" : ""}>＋ Comparar${info.nComp ? ` (${info.nComp}/4)` : ""}</button>${info.nComp ? '<button type="button" class="tb on" data-acao="ver-comparacao">Ver comparação</button>' : ""}</div>` : ""}
      <p class="pl-src">Clima: ${esc(C.FONTE)}; tipo de clima calculado pelos critérios de Köppen-Geiger (Peel et al., 2007). Altitude: Terrarium (SRTM, GMTED, ETOPO1), resolução de ≈ 75 m no equador.</p>
    `;
  }

  // Balão do alfinete: altitude (ou profundidade) e temperatura média do ano
  function dicaPonto(info) {
    const C = window.GeoClima;
    const alt = info.alt;
    const l = [];
    if (typeof alt === "number") {
      const mar = info.mar && alt < 0;
      l.push(`<span>${mar ? "Profundidade" : "Altitude"}</span><b>${alt < 0 && !mar ? "−" : ""}${nf0.format(Math.abs(alt))} m</b>`);
    }
    if (info.clima) l.push(`<span>Temperatura média</span><b>${C.fmtC(C.resumo(info.clima, info.lngLat[1]).mediaAnual)}</b>`);
    return l.length ? l.map((x) => `<i>${x}</i>`).join("") : "";
  }

  window.GeoLugar = { dicaPonto, altitude, horasDeLuz, fichaHTML, coord, perfil, perfilSVG, exageroVertical, kmEntre };
})();
