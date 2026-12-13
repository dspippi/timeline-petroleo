// Utilitários compartilhados dos atlas móveis (/atlas-shared/mobile-core.js)
(() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));

  const md = s => esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/\*([^*]+?)\*/g, "<i>$1</i>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

  const flagSrc = cc => {
    if (typeof window.flagSrc === "function") return window.flagSrc(cc);
    return cc ? "/atlas-shared/flags/" + cc + ".svg" : "";
  };

  function trFoto(T, st, baseDir) {
    const F = window.FOTOS && window.FOTOS[T.id + ":" + st.t];
    if (!F) return "";
    const dir = baseDir || window.D || "/";
    const src = /^(?:https?:|\/)/.test(F.f) ? F.f : (dir + F.f);
    const sty = (F.fit ? `object-fit:${F.fit};` : "") + (F.pos ? `object-position:${F.pos};` : "");
    const cred = F.src
      ? `${F.a ? esc(F.a) + ", " : ""}${F.u ? `<a href="${esc(F.u)}" target="_blank" rel="noopener">${esc(F.src)}</a>` : esc(F.src)}`
      : `${esc(F.a || "")}, ${F.u ? `<a href="${esc(F.u)}" target="_blank" rel="noopener">${esc(F.l || "")}</a>` : esc(F.l || "")}, via Wikimedia Commons`;
    const cap = F.c ? esc(F.c) + " · " + cred : cred;
    return `<figure class="trf"><div class="trf-w"><img src="${esc(src)}" alt="${esc(F.c || st.t)}" loading="lazy" data-lb="1"${sty ? ` style="${sty}"` : ""} onerror="this.closest('figure').remove()"><span class="trf-z" aria-hidden="true">⤢</span></div><figcaption>${cap}</figcaption></figure>`;
  }

  let lbInited = false;
  function initLightbox() {
    if (lbInited) return;
    lbInited = true;

    let lb = document.getElementById("mlb");
    let prevFocus = null;

    function ensureEl() {
      if (lb) return lb;
      lb = document.createElement("div");
      lb.id = "mlb";
      lb.hidden = true;
      lb.setAttribute("role", "dialog");
      lb.setAttribute("aria-modal", "true");
      lb.setAttribute("aria-label", "Imagem ampliada");
      lb.innerHTML = '<div class="mlb-box"><button type="button" class="mlb-x" aria-label="Fechar">×</button><img src="" alt=""><div class="mlb-cap"></div></div>';
      document.body.appendChild(lb);

      lb.addEventListener("click", e => {
        if (e.target === lb || e.target.closest(".mlb-x")) closeLb();
      });
      return lb;
    }

    function openLb(img) {
      const fig = img.closest("figure.trf");
      const cap = fig ? fig.querySelector("figcaption") : null;
      const el = ensureEl();
      const lbImg = el.querySelector("img");
      const lbCap = el.querySelector(".mlb-cap");
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || "";
      lbCap.innerHTML = cap ? cap.innerHTML : esc(img.alt || "");
      lbCap.hidden = !lbCap.innerHTML;
      prevFocus = document.activeElement;
      el.hidden = false;
      const xBtn = el.querySelector(".mlb-x");
      if (xBtn) xBtn.focus();
    }

    function closeLb() {
      if (!lb || lb.hidden) return;
      lb.hidden = true;
      const lbImg = lb.querySelector("img");
      if (lbImg) lbImg.removeAttribute("src");
      if (prevFocus && prevFocus.focus) {
        try { prevFocus.focus(); } catch (e) {}
      }
      prevFocus = null;
    }

    document.addEventListener("click", e => {
      const img = e.target.closest("figure.trf img");
      if (!img) return;
      e.preventDefault();
      openLb(img);
    });

    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && lb && !lb.hidden) {
        e.preventDefault();
        e.stopPropagation();
        closeLb();
      }
    });
  }

  function copyLinkBtn(hash) {
    return `<button type="button" class="capcopy" data-copy-hash="${esc(hash)}" title="Copiar link desta parada" aria-label="Copiar link desta parada">🔗</button>`;
  }

  let copyInited = false;
  let copyPortalPath = "";
  const copyTimers = new WeakMap();

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  function initCopyLink(portalPath) {
    copyPortalPath = portalPath || "";
    if (copyInited) return;
    copyInited = true;

    document.addEventListener("click", e => {
      const btn = e.target.closest(".capcopy[data-copy-hash]");
      if (!btn) return;
      const hash = btn.getAttribute("data-copy-hash") || "";
      const url = `${location.origin}${copyPortalPath}${hash}`;
      const markDone = () => {
        const prev = copyTimers.get(btn);
        if (prev) clearTimeout(prev);
        btn.textContent = "✓";
        btn.classList.add("ok");
        copyTimers.set(btn, setTimeout(() => {
          btn.textContent = "🔗";
          btn.classList.remove("ok");
          copyTimers.delete(btn);
        }, 1800));
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(markDone).catch(() => {
          if (fallbackCopy(url)) markDone();
        });
      } else if (fallbackCopy(url)) {
        markDone();
      }
    });
  }

  window.AtlasMobileCore = {
    esc,
    md,
    flagSrc,
    trFoto,
    initLightbox,
    copyLinkBtn,
    initCopyLink
  };
})();
