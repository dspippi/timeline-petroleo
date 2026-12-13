/* foco.js — seletor do país em foco (Região ou um dos 8 do Golfo).
   A troca recarrega a página com ?pais=xx&ano=aaaa: o data.js escolhe as séries, governantes e
   regimes do país antes de o motor montar os painéis, sem caches para invalidar.
   Depende de data.js (PAISES, FOCO). */
(function () {
  "use strict";
  if (typeof PAISES === "undefined") return;
  var st = document.createElement("style");
  st.textContent =
    "#focoBar{flex:none;display:flex;flex-wrap:nowrap;align-items:center;gap:5px;padding:4px 12px;background:var(--surf2,var(--surf,var(--bg)));border-bottom:1px solid var(--bdr,var(--line));overflow-x:auto;scrollbar-width:none;position:relative;z-index:25}" +
    "#focoBar::-webkit-scrollbar{display:none}" +
    "#focoBar b{font-size:calc(10.5px*var(--fz));color:var(--mute);margin-right:3px;text-transform:uppercase;letter-spacing:.07em;flex:none;user-select:none}" +
    "#focoBar button{display:inline-flex;align-items:center;gap:5px;flex:none;min-height:0;height:calc(24px*var(--fz));padding:0 9px;border-radius:999px;border:1px solid var(--bdr,var(--line));background:var(--bg);color:var(--ink);font-size:calc(11.5px*var(--fz));font-weight:500;white-space:nowrap;cursor:pointer;transition:background .14s ease,border-color .14s ease,color .14s ease}" +
    "#focoBar button:hover:not([aria-pressed=true]){background:var(--surf,var(--bg));border-color:var(--verde);color:var(--verde)}" +
    "#focoBar button img{width:14px;height:10px;object-fit:cover;border-radius:2px;flex:none}" +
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
  var mhdr = document.getElementById("mhdr");
  if (mhdr && mhdr.parentNode) {
    mhdr.insertAdjacentElement("afterend", bar);
  } else {
    var top = document.querySelector("header.top");
    if (top && top.parentNode) top.insertAdjacentElement("afterend", bar);
  }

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
