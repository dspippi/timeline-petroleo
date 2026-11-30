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
 // eras: paletas coordenadas para tema claro (--ec-l) e escuro (--ec-d)
 var PAL_D={"moscóvia":"#46403a","império":"#4b4330","urss":"#4f3135","rússia":"#2c3e55"},CIC_D=["#3a3f4b","#3b4a44","#4a3b4a","#3a4552","#4b4636"];
 var PAL_L={"moscóvia":"#e6dfd7","império":"#efe5c8","urss":"#f0d6d8","rússia":"#d5e2f2"},CIC_L=["#e1e5ec","#dbe8e2","#e8dfeb","#dbe5f0","#ebe6d6"];
 var band=$("#eraband");
 function eras(){
  if(!band)return;var n=0;
  band.querySelectorAll(".eseg").forEach(function(s){
   var nm=(s.textContent||"").trim().toLowerCase(),idx=n++;
   var cd=PAL_D[nm]||CIC_D[idx%CIC_D.length],cl=PAL_L[nm]||CIC_L[idx%CIC_L.length];
   if(s.style.getPropertyValue("--ec-d")!==cd)s.style.setProperty("--ec-d",cd);
   if(s.style.getPropertyValue("--ec-l")!==cl)s.style.setProperty("--ec-l",cl);});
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
 document.addEventListener("atlas:trail-step",function(){
  if(body.classList.contains("sidecol"))setCol(false,true);
  tabUpd();
 });
 document.addEventListener("atlas:trail-end",tabUpd);
 addEventListener("keydown",function(e){
  if(e.key==="["&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test((e.target||{}).tagName||"")&&!(e.target&&e.target.isContentEditable)&&!tab.hidden)tab.click();});
 tabUpd();

 // ---------- 3. card contextual ----------
 var card=document.createElement("div");card.className="ctxcard";card.id="ctxStep";card.hidden=true;
 card.setAttribute("aria-live","polite");
 mapbox.appendChild(card);
 var info=$("#info"),evTxt=$("#evTxt"),lastKey="",dismissed="",tm=0;
 function stepKey(){if(trail&&trail.dataset.stepKey)return trail.dataset.stepKey;var h=trail&&trail.querySelector("h3"),t=trail&&trail.querySelector(".trh b");return (t?t.textContent:"")+"|"+(h?h.textContent:"");}
 function render(){
  tm=0;
  var on=body.classList.contains("trailon")&&trail&&!trail.hidden;
  var infoOpen=info&&!info.hidden;
  if(!on){lastKey="";dismissed="";card.dataset.tro="";card.hidden=true;return;}
  if(infoOpen){card.hidden=true;return;}
  var tro=trail.querySelector(".tro");
  var key=stepKey();
  if(key!==lastKey){lastKey=key;dismissed="";}
  card.dataset.tro=tro?tro.outerHTML:"";
  var ev=evTxt&&evTxt.innerHTML.trim(),obs=card.dataset.tro||"";
  if(!ev&&!obs){card.hidden=true;return;}
  if(dismissed===key){card.hidden=true;return;}
  var html='<div class="ctxh"><span>Neste passo</span><button type="button" aria-label="Fechar o card" title="Fechar">×</button></div>';
  if(ev)html+='<p class="ctxb">'+ev+'</p>';
  if(obs)html+='<div class="ctxb">'+obs+'</div>';
  if(card.dataset.h!==html){card.dataset.h=html;card.innerHTML=html;card.style.animation="none";void card.offsetWidth;card.style.animation="";}
  card.hidden=false;
 }
 function sched(){if(!tm)tm=setTimeout(render,20);}
 card.addEventListener("click",function(e){if(e.target.closest(".ctxh button")){dismissed=lastKey;card.hidden=true;}});
 document.addEventListener("atlas:trail-step",render);
 document.addEventListener("atlas:trail-end",render);
 if(evTxt)new MutationObserver(sched).observe(evTxt,{childList:true,characterData:true,subtree:true});
 if(info)new MutationObserver(sched).observe(info,{attributes:true,attributeFilter:["hidden"]});

 // ficha de campo, duto, bacia, marco: resumida; "Ver ficha completa" abre tudo (preferência lembrada)
 if(info){
  var guard=false;
  function hasHidden(el){
   var kids=[].slice.call(el.children);
   for(var i=0;i<kids.length;i++){
    var c=kids[i];
    if(c.classList&&(c.classList.contains("close")||c.classList.contains("cmore")||c.classList.contains("meta")||c.classList.contains("cnow")||c.classList.contains("rgt")||c.classList.contains("bspark")||c.classList.contains("cspark")||c.classList.contains("note")))continue;
    if(c.hasAttribute("data-back")||c.hasAttribute("data-hl")||c.hasAttribute("data-fit")||(c.tagName==="DIV"&&c.querySelector(":scope>.tag"))||c.tagName==="H2")continue;
    return true;
   }
   var note=el.querySelector(":scope>.note");
   if(note){
    if(note.querySelector(":scope>p:nth-child(2),:scope>:not(p)"))return true;
    var p1=note.querySelector(":scope>p:first-child");
    if(p1&&p1.scrollHeight>p1.clientHeight+2)return true;
   }
   return false;
  }
  new MutationObserver(function(){
   if(guard||info.hidden||!info.firstElementChild)return;
   if(info.querySelector(":scope>.cmore"))return;
   guard=true;
   var full=!!LS.get("atlasFicha",false);
   info.classList.toggle("cmp",!full);
   if(full||hasHidden(info)){
    var b=document.createElement("button");b.type="button";b.className="cmore";
    b.textContent=full?"Resumir ▴":"Ver ficha completa ▾";
    b.setAttribute("aria-expanded",String(full));
    b.addEventListener("click",function(ev){ev.stopPropagation();var f=info.classList.contains("cmp");
     LS.set("atlasFicha",f);info.classList.toggle("cmp",!f);
     info.style.height="";info.style.maxHeight="";
     try{var w=JSON.parse(localStorage.getItem("atlasWin:info")||"null");if(w&&w.h){delete w.h;localStorage.setItem("atlasWin:info",JSON.stringify(w));}}catch(e){}
     b.textContent=f?"Resumir ▴":"Ver ficha completa ▾";b.setAttribute("aria-expanded",String(f));});
    info.appendChild(b);
   }else{info.classList.remove("cmp");}
   guard=false;
  }).observe(info,{childList:true});
 }
})();
