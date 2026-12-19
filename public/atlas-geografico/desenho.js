/* Desenho sobre o mapa: caneta, seta, texto e borracha.
   Os traços ficam presos a coordenadas (lng/lat), então acompanham zoom e deslocamento.
   Camada de canvas por cima do mapa; é pintada também na exportação de imagem. */
(function () {
  "use strict";
  const KEY = "atlasGeo_desenho";
  const CORES = ["#dc2626", "#4338ca", "#d97706", "#059669", "#111827"];
  let map = null, wrap = null, cv = null, ctx = null, bar = null;
  let tracos = [];
  let apagados = null; // cópia para desfazer "Limpar"
  let ativo = false, ferramenta = "pen", cor = CORES[0];
  let atual = null, input = null;
  const dedos = new Map(); // ponteiros ativos (id -> [x, y]); com 2 dedos o traço é cancelado e o mapa se move
  let gesto = null; // { cx, cy, d } do gesto de 2 dedos
  let arrasto = null; // posição anterior ao mover o mapa com a ferramenta "Mover"

  const $ = (s, r = document) => r.querySelector(s);

  function carregar() {
    try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); if (Array.isArray(v)) tracos = v; } catch (e) { tracos = []; }
  }
  function salvar() {
    try { localStorage.setItem(KEY, JSON.stringify(tracos)); } catch (e) { /* cheio ou bloqueado */ }
    document.dispatchEvent(new CustomEvent("geo-desenho", { detail: { total: tracos.length } }));
  }

  function proj(p) { const q = map.project(p); return [q.x, q.y]; }

  function pintar(g, esc, lista) {
    g.save();
    g.lineCap = "round"; g.lineJoin = "round";
    for (const t of lista) {
      g.strokeStyle = t.c; g.fillStyle = t.c;
      if (t.t === "pen" && t.pts.length > 1) {
        g.lineWidth = 3.5 * esc;
        g.beginPath();
        t.pts.forEach((p, i) => { const [x, y] = proj(p); i ? g.lineTo(x * esc, y * esc) : g.moveTo(x * esc, y * esc); });
        g.stroke();
      } else if (t.t === "arrow" && t.pts.length === 2) {
        const [x1, y1] = proj(t.pts[0]).map((v) => v * esc);
        const [x2, y2] = proj(t.pts[1]).map((v) => v * esc);
        const a = Math.atan2(y2 - y1, x2 - x1), h = 14 * esc;
        g.lineWidth = 3.5 * esc;
        g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
        g.beginPath();
        g.moveTo(x2, y2);
        g.lineTo(x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45));
        g.lineTo(x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45));
        g.closePath(); g.fill();
      } else if (t.t === "text") {
        const [x, y] = proj(t.pts[0]).map((v) => v * esc);
        g.font = `700 ${Math.round(17 * esc)}px ${getComputedStyle(document.body).fontFamily}`;
        g.textBaseline = "middle";
        g.lineWidth = 4 * esc; g.strokeStyle = "rgba(255,255,255,.92)";
        g.strokeText(t.txt, x, y);
        g.fillText(t.txt, x, y);
      }
    }
    g.restore();
  }

  // Sem traço nenhum, o canvas já está limpo: não precisa limpar de novo a cada quadro do mapa.
  let limpo = false;
  function redesenhar() {
    if (!ctx) return;
    const lista = atual ? tracos.concat([atual]) : tracos;
    if (!lista.length && limpo) return;
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    limpo = !lista.length;
    if (lista.length) pintar(ctx, dpr, lista);
  }

  function ajustar() {
    const r = map.getCanvas();
    const dpr = window.devicePixelRatio || 1;
    cv.style.width = r.clientWidth + "px"; cv.style.height = r.clientHeight + "px";
    cv.width = Math.round(r.clientWidth * dpr); cv.height = Math.round(r.clientHeight * dpr);
    limpo = false; // redimensionar apaga o canvas: força uma passada
    redesenhar();
  }

  function pos(e) { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
  function geo(xy) { const l = map.unproject(xy); return [+l.lng.toFixed(5), +l.lat.toFixed(5)]; }

  function distSeg(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
    let t = l2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2 : 0;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
  }
  function distTraco(t, p) {
    if (t.t === "text") {
      const [x, y] = proj(t.pts[0]);
      const w = (t.txt.length * 9.5);
      return p[0] >= x - 4 && p[0] <= x + w && Math.abs(p[1] - y) <= 12 ? 0 : 999;
    }
    let m = 999;
    const q = t.pts.map(proj);
    for (let i = 0; i < q.length - 1; i++) m = Math.min(m, distSeg(p, q[i], q[i + 1]));
    return m;
  }

  function fecharInput(confirmar) {
    if (!input) return;
    const v = input.value.trim(), pt = input._pt;
    input.remove(); input = null;
    if (confirmar && v) { tracos.push({ t: "text", c: cor, pts: [pt], txt: v.slice(0, 80) }); salvar(); }
    redesenhar(); atualizarBarra();
  }

  function abrirInput(xy) {
    fecharInput(true);
    input = document.createElement("input");
    input.type = "text"; input.className = "dw-input"; input.maxLength = 80;
    input.placeholder = "Escreva e tecle Enter";
    input.style.left = xy[0] + "px"; input.style.top = xy[1] + "px"; input.style.color = cor;
    input._pt = geo(xy);
    input.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") fecharInput(true);
      else if (e.key === "Escape") fecharInput(false);
    });
    input.addEventListener("blur", () => fecharInput(true));
    wrap.appendChild(input);
    setTimeout(() => input && input.focus(), 0);
  }

  function centroDedos() {
    const p = [...dedos.values()];
    return { cx: (p[0][0] + p[1][0]) / 2, cy: (p[0][1] + p[1][1]) / 2, d: Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) || 1 };
  }
  function aoPressionar(e) {
    if (!ativo || e.button > 0) return;
    const xy = pos(e);
    dedos.set(e.pointerId, xy);
    if (dedos.size >= 2) {
      // segundo dedo: descarta o traço em andamento e passa a mover/dar zoom no mapa
      atual = null; arrasto = null; fecharInput(false);
      gesto = centroDedos();
      redesenhar();
      return;
    }
    if (ferramenta === "pan") {
      e.preventDefault();
      cv.setPointerCapture(e.pointerId);
      arrasto = xy;
      return;
    }
    if (ferramenta === "text") { e.preventDefault(); abrirInput(xy); return; }
    if (ferramenta === "erase") {
      e.preventDefault();
      let ix = -1, melhor = 12;
      tracos.forEach((t, i) => { const d = distTraco(t, xy); if (d < melhor) { melhor = d; ix = i; } });
      if (ix >= 0) { tracos.splice(ix, 1); salvar(); redesenhar(); atualizarBarra(); }
      return;
    }
    cv.setPointerCapture(e.pointerId);
    const p = geo(xy);
    atual = { t: ferramenta, c: cor, pts: ferramenta === "arrow" ? [p, p] : [p], _xy: xy };
    redesenhar();
  }
  function aoMover(e) {
    if (dedos.has(e.pointerId)) dedos.set(e.pointerId, pos(e));
    if (dedos.size >= 2 && gesto) {
      const g = centroDedos();
      map.panBy([gesto.cx - g.cx, gesto.cy - g.cy], { duration: 0 });
      const dz = Math.log2(g.d / gesto.d);
      if (Math.abs(dz) > 0.01) map.easeTo({ zoom: map.getZoom() + dz, around: map.unproject([g.cx, g.cy]), duration: 0 });
      gesto = g;
      return;
    }
    if (arrasto) {
      const xy = pos(e);
      map.panBy([arrasto[0] - xy[0], arrasto[1] - xy[1]], { duration: 0 });
      arrasto = xy;
      return;
    }
    if (!atual) return;
    const xy = pos(e);
    if (atual.t === "arrow") atual.pts[1] = geo(xy);
    else {
      const u = atual._xy;
      if (Math.hypot(xy[0] - u[0], xy[1] - u[1]) < 3) return;
      atual._xy = xy; atual.pts.push(geo(xy));
    }
    redesenhar();
  }
  function aoSoltar(e) {
    if (e && e.pointerId !== undefined) dedos.delete(e.pointerId);
    if (dedos.size < 2) gesto = null;
    arrasto = null;
    if (!atual) return;
    const t = atual; atual = null; delete t._xy;
    const ok = t.t === "arrow" ? (t.pts[0][0] !== t.pts[1][0] || t.pts[0][1] !== t.pts[1][1]) : t.pts.length > 1;
    if (ok) { tracos.push(t); salvar(); }
    redesenhar(); atualizarBarra();
  }

  function atualizarBarra() {
    if (!bar) return;
    bar.hidden = !ativo;
    $("#btnDraw")?.classList.toggle("on", ativo);
    $("#btnDraw")?.setAttribute("aria-pressed", String(ativo));
    bar.querySelectorAll("[data-dw]").forEach((b) => { const on = b.dataset.dw === ferramenta; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
    bar.querySelectorAll("[data-dwc]").forEach((b) => { const on = b.dataset.dwc === cor; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
    const und = $("#dwUndo", bar), clr = $("#dwClear", bar);
    if (und) und.disabled = !tracos.length && !apagados;
    if (clr) clr.disabled = !tracos.length;
    document.body.classList.toggle("drawing", ativo);
    cv.style.pointerEvents = ativo ? "auto" : "none";
    cv.dataset.tool = ferramenta;
  }

  function ligar(on) {
    if (!map) return;
    ativo = on !== undefined ? on : !ativo;
    if (ativo && window.geoMap && document.getElementById("btnMeasure")?.classList.contains("on")) document.getElementById("btnMeasure").click();
    if (!ativo) { fecharInput(true); atual = null; }
    // em tela estreita a gaveta cobre o mapa: fecha ao começar a desenhar
    if (ativo && window.matchMedia('(max-width: 900px)').matches && !document.body.classList.contains('panel-closed')) document.getElementById('drClose')?.click();
    atualizarBarra(); redesenhar();
  }

  function desfazer() {
    if (tracos.length) tracos.pop();
    else if (apagados) { tracos = apagados; apagados = null; }
    salvar(); redesenhar(); atualizarBarra();
  }
  function limpar() {
    if (!tracos.length) return;
    apagados = tracos; tracos = []; salvar(); redesenhar(); atualizarBarra();
  }

  function montar() {
    cv = document.createElement("canvas");
    cv.id = "drawCv";
    $("#map", wrap).after(cv);
    ctx = cv.getContext("2d");
    cv.addEventListener("pointerdown", aoPressionar);
    cv.addEventListener("pointermove", aoMover);
    cv.addEventListener("pointerup", aoSoltar);
    cv.addEventListener("pointercancel", aoSoltar);
    // roda do mouse continua dando zoom no mapa durante o desenho
    cv.addEventListener("wheel", (e) => {
      e.preventDefault();
      const xy = pos(e);
      map.easeTo({ zoom: map.getZoom() - Math.sign(e.deltaY) * 0.6, around: map.unproject(xy), duration: 120 });
    }, { passive: false });

    bar = $("#drawBar");
    bar.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.dw) { fecharInput(true); ferramenta = b.dataset.dw; }
      else if (b.dataset.dwc) cor = b.dataset.dwc;
      else if (b.id === "dwUndo") desfazer();
      else if (b.id === "dwClear") limpar();
      else if (b.id === "dwDone") ligar(false);
      atualizarBarra();
    });
    $("#btnDraw")?.addEventListener("click", () => ligar());

    map.on("render", redesenhar);
    new ResizeObserver(ajustar).observe(map.getCanvas());
    ajustar(); atualizarBarra();

    document.addEventListener("keydown", (e) => {
      const alvo = e.target, digitando = alvo && (alvo.tagName === "INPUT" || alvo.tagName === "TEXTAREA" || alvo.isContentEditable);
      if (digitando) return;
      if (ativo && e.key === "Escape") { e.stopImmediatePropagation(); ligar(false); return; }
      if (ativo && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); desfazer(); return; }
      if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === "d") { e.preventDefault(); ligar(); }
    }, true);
  }

  function iniciar() {
    wrap = document.getElementById("mapWrap");
    carregar();
    const t = setInterval(() => {
      if (window.__geoMap && wrap) { clearInterval(t); map = window.__geoMap; montar(); }
    }, 250);
  }

  window.GeoDesenho = {
    /** Pinta os desenhos em outro canvas (exportação). esc = pixels por px CSS. */
    paint(g, esc) { if (map && tracos.length) pintar(g, esc, tracos); },
    toggle: ligar,
    get ativo() { return ativo; },
    get total() { return tracos.length; },
    limpar,
    desfazer,
    get podeDesfazer() { return !!apagados && !tracos.length; },
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
