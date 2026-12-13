/* foco.js — seletor do país em foco (Região ou um dos 8 do Golfo).
   A troca recarrega a página com ?pais=xx&ano=aaaa: o data.js escolhe as séries, governantes e
   regimes do país antes de o motor montar os painéis, sem caches para invalidar.
   Depende de data.js (PAISES, FOCO). */
(function () {
  "use strict";
  if (typeof PAISES === "undefined") return;
  var st = document.createElement("style");
  st.textContent =
    "header.top,body.mh header.top.mhdr{flex-wrap:wrap!important;row-gap:4px}#focoBar{order:-1;flex:1 1 100%;width:100%;grid-column:1/-1;display:flex;flex-wrap:wrap;gap:4px 5px;align-items:center;padding:0 0 5px;margin-bottom:1px;border-bottom:1px solid var(--line)}" +
    "#focoBar b{font-size:calc(11px*var(--fz));color:var(--mute);margin-right:3px;text-transform:uppercase;letter-spacing:.06em;flex:none}" +
    "#focoBar button{display:inline-flex;align-items:center;gap:5px;min-height:0;padding:2px 9px;border-radius:999px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-size:calc(11.5px*var(--fz));white-space:nowrap;cursor:pointer}" +
    "#focoBar button img{width:15px;height:11px;object-fit:cover;border-radius:2px}" +
    "#focoBar button[aria-pressed=true]{border-color:var(--verde);background:var(--verde);color:#fff;font-weight:700}";
  document.head.appendChild(st);

  var bar = document.createElement("nav");
  bar.id = "focoBar";
  bar.setAttribute("aria-label", "País em foco");
  var itens = [{ k: "", n: "Região (8 países)" }].concat(PAISES);
  bar.innerHTML = "<b>Foco</b>" + itens.map(function (p) {
    var img = p.k ? '<img alt="" src="../atlas-shared/flags/' + p.k + '.svg">' : "";
    return '<button type="button" data-pais="' + p.k + '" aria-pressed="' + (p.k === FOCO) + '">' + img + p.n + "</button>";
  }).join("");
  var top = document.querySelector("header.top");
  if (top) top.appendChild(bar);

  bar.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-pais]");
    if (!b || b.dataset.pais === FOCO) return;
    var q = new URLSearchParams(location.search);
    if (b.dataset.pais) q.set("pais", b.dataset.pais); else q.delete("pais");
    var ano = window.__atlasYear ? window.__atlasYear() : 2026;
    if (ano < 2026) q.set("ano", ano); else q.delete("ano");
    var s = q.toString();
    location.assign(location.pathname + (s ? "?" + s : ""));
  });
})();
