/* Atlas Geográfico — Regiões administrativas (window.GeoRegioes)
   Estados, províncias e regiões do mundo (Natural Earth 1:10m, Admin 1), lidos de regioes.json.gz (scripts/geografico-build/regioes.mjs).
   em(lon, lat) devolve { nome, tipo, pais } da região sob o ponto, ou null; é uma busca em memória (caixa envolvente + ponto em polígono). */
(() => {
  "use strict";

  const ARQ = "regioes.json.gz?v=1";
  let R = null;        // [{ n, t, c, b:[x0,y0,x1,y1], p:[[Int32Array anel…]…] }]
  let carregando = null;

  async function descompactar(buf) {
    const u8 = new Uint8Array(buf);
    if (u8[0] !== 0x1f || u8[1] !== 0x8b) return u8; // o servidor já entregou descompactado
    const s = new Blob([u8]).stream().pipeThrough(new DecompressionStream("gzip"));
    return new Uint8Array(await new Response(s).arrayBuffer());
  }

  // anel: [x0, y0, dx, dy, …] em centésimos de grau → Int32Array de pares absolutos
  function anel(flat) {
    const n = flat.length / 2;
    const a = new Int32Array(flat.length);
    a[0] = flat[0]; a[1] = flat[1];
    for (let i = 1; i < n; i++) { a[2 * i] = a[2 * i - 2] + flat[2 * i]; a[2 * i + 1] = a[2 * i - 1] + flat[2 * i + 1]; }
    return a;
  }

  function carregar() {
    if (R) return Promise.resolve(true);
    carregando ||= fetch(ARQ)
      .then((r) => {
        if (!r.ok) throw new Error(`regioes: HTTP ${r.status}`);
        return r.arrayBuffer();
      })
      .then(descompactar)
      .then((u8) => {
        const o = JSON.parse(new TextDecoder().decode(u8));
        R = o.r.map(([n, t, c, b, polis]) => ({ n, t, c, b, p: polis.map((poli) => poli.map(anel)) }));
        return true;
      })
      .catch((e) => {
        console.warn(e);
        carregando = null;
        return false;
      });
    return carregando;
  }

  // número de vezes que um raio para a direita cruza o anel (par = fora)
  function dentro(a, x, y) {
    let c = false;
    const n = a.length / 2;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = a[2 * i], yi = a[2 * i + 1], xj = a[2 * j], yj = a[2 * j + 1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  }

  function em(lon, lat) {
    if (!R) return null;
    const x = Math.round((((lon + 180) % 360 + 360) % 360 - 180) * 100), y = Math.round(lat * 100);
    let melhor = null, area = Infinity;
    for (const r of R) {
      const b = r.b;
      if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue;
      for (const poli of r.p) {
        // dentro do anel externo e fora dos buracos
        if (!dentro(poli[0], x, y)) continue;
        let furo = false;
        for (let k = 1; k < poli.length && !furo; k++) furo = dentro(poli[k], x, y);
        if (furo) continue;
        // se mais de uma região cobre o ponto (sobreposição), vale a de menor caixa
        const a = (b[2] - b[0]) * (b[3] - b[1]);
        if (a < area) { area = a; melhor = r; }
        break;
      }
    }
    return melhor ? { nome: melhor.n, tipo: melhor.t, pais: melhor.c } : null;
  }

  window.GeoRegioes = { carregar, pronto: () => Boolean(R), em };
})();
