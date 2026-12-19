/* Janelas flutuantes movimentáveis (clima, perfil, texto do modo Apresentar).
   Arraste pela "alça" no topo ou pelo cabeçalho; duplo toque na alça devolve ao lugar de origem.
   Abaixo de 700 px (folha inferior no celular) o arrasto fica desligado. */
(function () {
  "use strict";
  const IDS = ["climaBar", "perfilCard", "presBar"];
  const ALCA = 18;                       // altura da zona da alça, em px
  const CABECALHOS = ".cb-top, .pf-head"; // áreas de cabeçalho que também arrastam
  const SEM_ARRASTO = "button, a, input, select, textarea, label, .mode-seg, .loc";

  function emTela() { return window.matchMedia("(min-width: 701px)").matches; }

  function prender(el) {
    const wrap = document.getElementById("mapWrap");
    let drag = null;

    function zonaDeArrasto(e) {
      if (e.target.closest(SEM_ARRASTO)) return false;
      const r = el.getBoundingClientRect();
      if (e.clientY - r.top <= ALCA) return true;
      const cab = e.target.closest(CABECALHOS);
      return !!cab && el.contains(cab);
    }

    el.addEventListener("pointerdown", (e) => {
      if (!emTela() || e.button > 0 || !zonaDeArrasto(e)) return;
      const r = el.getBoundingClientRect(), w = wrap.getBoundingClientRect();
      drag = { dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, h: r.height };
      // passa a posicionamento explícito (esquerda/topo) preservando a largura atual
      el.style.transform = "none";
      el.style.right = "auto"; el.style.bottom = "auto";
      el.style.width = r.width + "px";
      el.style.left = r.left - w.left + "px";
      el.style.top = r.top - w.top + "px";
      el.classList.add("dg-on");
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* ponteiro sintético */ }
      e.preventDefault();
    });

    el.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const w = wrap.getBoundingClientRect();
      const x = Math.max(0, Math.min(w.width - drag.w, e.clientX - w.left - drag.dx));
      const y = Math.max(0, Math.min(w.height - 40, e.clientY - w.top - drag.dy));
      el.style.left = x + "px"; el.style.top = y + "px";
    });

    const fim = () => { if (drag) { drag = null; el.classList.remove("dg-on"); el.classList.add("dg-mov"); } };
    el.addEventListener("pointerup", fim);
    el.addEventListener("pointercancel", fim);

    // duplo toque na alça: volta ao lugar de origem
    el.addEventListener("dblclick", (e) => {
      if (e.target.closest(SEM_ARRASTO)) return;
      const r = el.getBoundingClientRect();
      if (e.clientY - r.top > ALCA && !e.target.closest(CABECALHOS)) return;
      ["left", "top", "right", "bottom", "transform", "width"].forEach((p) => el.style.removeProperty(p));
      el.classList.remove("dg-mov");
    });
  }

  // se a janela foi movida e a tela encolheu, mantém dentro do mapa; no celular volta ao encaixe
  function reajustar() {
    const wrap = document.getElementById("mapWrap");
    if (!wrap) return;
    const w = wrap.getBoundingClientRect();
    IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (!el || !el.classList.contains("dg-mov")) return;
      if (!emTela()) {
        ["left", "top", "right", "bottom", "transform", "width"].forEach((p) => el.style.removeProperty(p));
        el.classList.remove("dg-mov");
        return;
      }
      const r = el.getBoundingClientRect();
      el.style.left = Math.max(0, Math.min(w.width - r.width, r.left - w.left)) + "px";
      el.style.top = Math.max(0, Math.min(w.height - 40, r.top - w.top)) + "px";
    });
  }

  function iniciar() {
    IDS.forEach((id) => { const el = document.getElementById(id); if (el) prender(el); });
    window.addEventListener("resize", reajustar);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
