/* interface2.js — linha do tempo na base (player), barra lateral de vidro retrátil, card contextual.
   Só telas ≥ 701 px e depois do modo_simples.js (body.mh). Não altera data.js nem a lógica do atlas:
   move controles existentes para a base e observa o DOM. */
(function(){
 "use strict";
 var $=function(s){return document.querySelector(s);};
 if(!window.matchMedia("(min-width:701px)").matches)return;
 var body=document.body,stage=$("main.stage"),mapbox=$("#mapbox");
 if(!body.classList.contains("mh")||!stage||!mapbox)return;
 var LS={get:function(k,d){try{var v=localStorage.getItem(k);return v===null?d:JSON.parse(v);}catch(e){return d;}},
         set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};

 // ---------- 1. linha do tempo na base ----------
 var dock=document.createElement("div");dock.className="pdock";dock.id="pdock";
 var ctl=document.createElement("div");ctl.className="dk-ctl";
 ["#mcNav",".evb","#play","#trBtn"].forEach(function(s){var e=$(s);if(e)ctl.appendChild(e);});
 dock.appendChild(ctl);
 ["#yLab",".yrtrack"].forEach(function(s){var e=$(s);if(e)dock.appendChild(e);});
 stage.parentNode.insertBefore(dock,stage.nextSibling);
 // eras: tons escuros dessaturados, por nome; as demais alternam numa paleta neutra
 var PAL={"moscóvia":"#46403a","império":"#4b4330","urss":"#4b3033","rússia":"#2f3f52"},CIC=["#3a3f4b","#3b4a44","#4a3b4a","#3a4552","#4b4636"];
 var band=$("#eraband");
 function eras(){
  if(!band)return;var n=0;
  band.querySelectorAll(".eseg").forEach(function(s){
   var nm=(s.textContent||"").trim().toLowerCase(),c=PAL[nm]||CIC[n++%CIC.length];
   if(s.style.getPropertyValue("--ec")!==c)s.style.setProperty("--ec",c);});
 }
 if(band){eras();new MutationObserver(eras).observe(band,{childList:true});}

 // ---------- 2. barra lateral retrátil ----------
 var mcap=$("#mcap"),trail=$("#trail");
 var tab=document.createElement("button");tab.type="button";tab.id="sideTab";tab.hidden=true;
 mapbox.appendChild(tab);
 function col(){return !!LS.get("atlasSide",false);}
 function tabUpd(){
  var vis=(mcap&&!mcap.hidden)||(trail&&!trail.hidden);
  tab.hidden=!vis;
  var c=body.classList.contains("sidecol");
  tab.textContent=c?"› Capítulos":"‹";
  tab.setAttribute("aria-expanded",String(!c));
  tab.title=c?"Mostrar o painel lateral":"Recolher o painel e liberar o mapa";
  tab.setAttribute("aria-label",tab.title);
 }
 function setCol(v,keep){body.classList.toggle("sidecol",v);if(!keep)LS.set("atlasSide",v);tabUpd();}
 tab.addEventListener("click",function(){setCol(!body.classList.contains("sidecol"));});
 setCol(col(),true);
 [mcap,trail].forEach(function(e){if(e)new MutationObserver(tabUpd).observe(e,{attributes:true,attributeFilter:["hidden"]});});
 // ao iniciar uma trilha, o painel reabre (o passo é o conteúdo principal)
 var wasTrail=body.classList.contains("trailon");
 new MutationObserver(function(){
  var t=body.classList.contains("trailon");
  if(t&&!wasTrail&&body.classList.contains("sidecol"))setCol(false,true);
  wasTrail=t;tabUpd();}).observe(body,{attributes:true,attributeFilter:["class"]});
 addEventListener("keydown",function(e){
  if(e.key==="["&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test((e.target||{}).tagName||"")&&!tab.hidden)tab.click();});
 tabUpd();

 // ---------- 3. card contextual ----------
 var card=document.createElement("div");card.className="ctxcard";card.id="ctxStep";card.hidden=true;
 card.setAttribute("aria-live","polite");
 mapbox.appendChild(card);
 var info=$("#info"),evTxt=$("#evTxt"),lastKey="",dismissed="",tm=0;
 function stepKey(){var h=trail&&trail.querySelector("h3"),t=trail&&trail.querySelector(".trh");return (t?t.textContent:"")+"|"+(h?h.textContent:"");}
 function render(){
  tm=0;
  var on=body.classList.contains("trailon")&&trail&&!trail.hidden;
  var infoOpen=info&&!info.hidden;
  if(!on||infoOpen){card.hidden=true;return;}
  var tro=trail.querySelector(".tro");
  if(tro){card.dataset.tro=tro.outerHTML;tro.parentNode.removeChild(tro);}
  var key=stepKey();
  if(key!==lastKey){lastKey=key;dismissed="";card.dataset.tro=tro?tro.outerHTML:"";}
  var ev=evTxt&&evTxt.innerHTML.trim(),obs=card.dataset.tro||"";
  if(!ev&&!obs){card.hidden=true;return;}
  if(dismissed===key){card.hidden=true;return;}
  var html='<div class="ctxh"><span>Neste passo</span><button type="button" aria-label="Fechar o card" title="Fechar">×</button></div>';
  if(ev)html+='<p class="ctxb">'+ev+'</p>';
  if(obs)html+='<div class="ctxb">'+obs+'</div>';
  if(card.dataset.h!==html){card.dataset.h=html;card.innerHTML=html;card.style.animation="none";void card.offsetWidth;card.style.animation="";}
  card.hidden=false;
 }
 function sched(){if(!tm)tm=setTimeout(render,60);}
 card.addEventListener("click",function(e){if(e.target.closest(".ctxh button")){dismissed=lastKey;card.hidden=true;}});
 if(trail)new MutationObserver(sched).observe(trail,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
 if(evTxt)new MutationObserver(sched).observe(evTxt,{childList:true,characterData:true,subtree:true});
 if(info)new MutationObserver(sched).observe(info,{attributes:true,attributeFilter:["hidden"]});
 new MutationObserver(sched).observe(body,{attributes:true,attributeFilter:["class"]});

 // ficha de campo, duto, bacia, marco: resumida; "Ver ficha completa" abre tudo (preferência lembrada)
 if(info){
  var guard=false;
  new MutationObserver(function(){
   if(guard||info.hidden||!info.firstElementChild)return;
   if(info.querySelector(":scope>.cmore"))return;
   guard=true;
   var full=!!LS.get("atlasFicha",false);
   info.classList.toggle("cmp",!full);
   var b=document.createElement("button");b.type="button";b.className="cmore";
   b.textContent=full?"Resumir ▴":"Ver ficha completa ▾";
   b.setAttribute("aria-expanded",String(full));
   b.addEventListener("click",function(ev){ev.stopPropagation();var f=info.classList.contains("cmp");
    LS.set("atlasFicha",f);info.classList.toggle("cmp",!f);b.textContent=f?"Resumir ▴":"Ver ficha completa ▾";b.setAttribute("aria-expanded",String(f));});
   info.appendChild(b);guard=false;
  }).observe(info,{childList:true});
 }
})();
