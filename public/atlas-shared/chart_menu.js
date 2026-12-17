/* Menu "Séries ▾" do gráfico de séries (desktop).
   Leva a fileira de caixas de seleção (.chartbar) para uma lista suspensa, sem mudar ids nem estados:
   os mesmos <input> continuam sendo lidos pelo atlas. Fecha ao clicar fora ou com Esc; teclado completo. */
/* Celular: as chips de séries (#chips2 button[data-s]) viram um menu "Séries (n) ▾" quando há 3 ou mais.
   O m.js chama SerMenuM(el) logo depois de montar as chips; os botões originais são movidos, não recriados. */
(function(){
  "use strict";
  var aberto=false,stM=null;
  window.SerMenuM=function(el){
    var bs=[].slice.call(el.querySelectorAll("button[data-s]"));
    if(bs.length<3)return;
    if(!stM){
      stM=document.createElement("style");
      stM.textContent=
       ".serm-pop{position:fixed;z-index:10000;min-width:200px;max-width:calc(100vw - 16px);max-height:60vh;overflow:auto;background:var(--bg,#fff);color:var(--ink,#222);border:1px solid var(--line,#8886);border-radius:10px;box-shadow:0 6px 22px #0003;padding:6px;display:flex;flex-direction:column;gap:4px}"+
       ".serm-pop[hidden]{display:none}.serm-pop button{width:100%;text-align:left;justify-content:flex-start;min-height:40px;margin:0!important}";
      document.head.appendChild(stM);
    }
    var n=bs.filter(function(b){return b.classList.contains("on");}).length;
    var b=document.createElement("button");b.type="button";b.className="serm";b.textContent="Séries ("+n+") ▾";
    b.setAttribute("aria-haspopup","true");b.setAttribute("aria-expanded",String(aberto));
    var p=document.createElement("div");p.className="serm-pop";p.hidden=!aberto;p.setAttribute("role","group");p.setAttribute("aria-label","Séries do gráfico");
    bs.forEach(function(x){p.appendChild(x);});
    el.innerHTML="";el.appendChild(b);el.appendChild(p);
    function pos(){var r=b.getBoundingClientRect(),w=p.offsetWidth;p.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left))+"px";p.style.top=(r.bottom+4)+"px";}
    function fecha(){aberto=false;p.hidden=true;b.setAttribute("aria-expanded","false");}
    b.addEventListener("click",function(e){e.stopPropagation();aberto=!aberto;p.hidden=!aberto;b.setAttribute("aria-expanded",String(aberto));if(aberto)pos();});
    if(aberto)pos();
    if(!window.__sermBound){
      window.__sermBound=true;
      document.addEventListener("click",function(e){var q=document.querySelector(".serm-pop");if(aberto&&q&&!q.contains(e.target)&&!e.target.closest(".serm")){aberto=false;q.hidden=true;var s=document.querySelector(".serm");if(s)s.setAttribute("aria-expanded","false");}},true);
      document.addEventListener("keydown",function(e){if(e.key==="Escape"&&aberto){aberto=false;var q=document.querySelector(".serm-pop");if(q)q.hidden=true;var s=document.querySelector(".serm");if(s){s.setAttribute("aria-expanded","false");s.focus();}}},true);
    }
  };
})();

/* Desktop: leva a fileira de caixas (.chartbar) para o menu. */
(function(){
  "use strict";
  var bar=document.querySelector(".chartbar"),head=bar&&bar.parentElement,fs=document.getElementById("chartFsBtn");
  if(!bar||!head||head.classList.contains("sermenu-on"))return;
  head.classList.add("sermenu-on");

  var st=document.createElement("style");
  st.textContent=
   ".serb{order:2;white-space:nowrap}.serb[hidden]{display:none!important}"+
   ".ser-pop{position:fixed;z-index:10000;min-width:230px;max-width:min(380px,calc(100vw - 16px));max-height:70vh;overflow:auto;background:var(--bg,#fff);color:var(--ink,#222);border:1px solid var(--line,#8886);border-radius:8px;box-shadow:0 6px 22px #0003;padding:6px 8px}"+
   ".ser-pop[hidden]{display:none}"+
   ".ser-pop .chartbar{display:flex!important;flex-direction:column;flex-wrap:nowrap!important;gap:1px!important;margin:0!important;flex:none!important;align-items:stretch!important;justify-content:flex-start!important}"+
   ".ser-pop .chartbar label.opt{display:flex;align-items:center;gap:6px;white-space:normal;min-height:28px;font-size:calc(12.5px*var(--fz,1));padding:2px 2px;border-radius:5px;cursor:pointer}"+
   ".ser-pop .chartbar label.opt:hover{background:var(--hover,#8881)}"+
   ".ser-pop .chartbar label.opt[hidden]{display:none!important}"+
   ".ser-pop .chartbar .lt{display:inline!important}.ser-pop .chartbar .ls{display:none!important}"+
   ".ser-pop .chartbar .sw{width:22px!important;flex:none}";
  document.head.appendChild(st);

  var btn=document.createElement("button");
  btn.type="button";btn.className="tb serb";btn.id="serBtn";
  btn.setAttribute("aria-haspopup","true");btn.setAttribute("aria-expanded","false");btn.setAttribute("aria-controls","serPop");
  btn.title="Escolher as séries mostradas no gráfico";

  var pop=document.createElement("div");
  pop.className="ser-pop";pop.id="serPop";pop.hidden=true;pop.setAttribute("role","group");pop.setAttribute("aria-label","Séries do gráfico");

  var ref=document.getElementById("chartSrc");
  if(ref)ref.insertAdjacentElement("afterend",btn);else head.insertBefore(btn,fs||null);
  pop.appendChild(bar);document.body.appendChild(pop);

  function opts(){return [].slice.call(bar.querySelectorAll("label.opt")).filter(function(l){return !l.hidden;});}
  function conta(){
    var o=opts(),n=o.filter(function(l){var i=l.querySelector("input");return i&&i.checked;}).length;
    btn.hidden=!o.length;
    btn.textContent="Séries ("+n+") ▾";
    if(!o.length)fecha(false);
  }
  function posiciona(){
    var r=btn.getBoundingClientRect(),w=pop.offsetWidth;
    pop.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left))+"px";
    var abaixo=innerHeight-r.bottom-12;
    pop.style.top=(r.bottom+4)+"px";pop.style.maxHeight=Math.max(160,abaixo)+"px";
  }
  function abre(){pop.hidden=false;btn.setAttribute("aria-expanded","true");posiciona();var i=pop.querySelector("label.opt:not([hidden]) input");if(i)i.focus({preventScroll:true});}
  function fecha(volta){if(pop.hidden)return;pop.hidden=true;btn.setAttribute("aria-expanded","false");if(volta)btn.focus({preventScroll:true});}
  btn.addEventListener("click",function(e){e.stopPropagation();pop.hidden?abre():fecha(false);});
  document.addEventListener("click",function(e){if(!pop.hidden&&!pop.contains(e.target)&&e.target!==btn)fecha(false);},true);
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!pop.hidden){e.stopPropagation();fecha(true);}},true);
  addEventListener("resize",function(){if(!pop.hidden)posiciona();});
  addEventListener("scroll",function(){if(!pop.hidden)posiciona();},true);
  pop.addEventListener("change",conta);
  new MutationObserver(conta).observe(bar,{subtree:true,attributes:true,attributeFilter:["hidden","checked"]});
  setInterval(function(){if(!document.hidden)conta();},400);
  conta();
})();
