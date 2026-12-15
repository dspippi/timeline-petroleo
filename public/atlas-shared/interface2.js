/* interface2.js — linha do tempo na base (player) + cortinas laterais sobrepostas sobre mapa fixo.
   Cortina direita dividida horizontalmente: Topo (Ficha ou Produção Mundial Top 4 + Brasil) | Base (Gráficos compactos + Comércio)
   com botão ⚙ Filtros que substitui toda a área da cortina direita. */
(function(){
 "use strict";
 var $=function(s){return document.querySelector(s);};
 if(!window.matchMedia("(min-width:701px)").matches)return;
 var body=document.body,stage=$("main.stage"),mapbox=$("#mapbox");
 if(!body.classList.contains("mh")||!stage||!mapbox)return;
 var LS={get:function(k,d){if(!window.PERSIST_UI)return d;try{var v=localStorage.getItem(k);return v===null?d:JSON.parse(v);}catch(e){return d;}},
         set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};

 // ---------- 1. linha do tempo na base ----------
 var dock=document.createElement("div");dock.className="pdock";dock.id="pdock";
 var yw=document.createElement("div");yw.className="dk-yr";
 var yl=$("#yLab");if(yl)yw.appendChild(yl);
 var ctl=document.createElement("div");ctl.className="dk-ctl";
 ["#mcNav",".evb","#play","#trBtn"].forEach(function(s){var e=$(s);if(e)ctl.appendChild(e);});
 yw.appendChild(ctl);
 dock.appendChild(yw);
 var trk=$(".yrtrack");if(trk)dock.appendChild(trk);
 stage.parentNode.insertBefore(dock,stage.nextSibling);
 function syncDockH(){var h=dock.offsetHeight||0;document.documentElement.style.setProperty("--fs-dock-h",h+"px");}
 syncDockH();
 if(window.ResizeObserver)new ResizeObserver(syncDockH).observe(dock);
 window.addEventListener("resize",syncDockH);
 var CFG=window.ATLAS_I2_CFG||{};var PFX=CFG.prefix||(/atlas-brasil/.test(location.pathname)?"atlasBr":(/atlas-eua/.test(location.pathname)?"atlasEua":"atlas"));var PAL_D=Object.assign({"pré-cnp":"#3f4236","cnp":"#4b4330","monopólio":"#214434","abertura":"#253c52","pré-sal":"#4c4226","moscóvia":"#46403a","império":"#4b4330","urss":"#4f3135","rússia":"#2c3e55","impérios":"#444427","sykes–picot":"#423150","concessões":"#253c52","choques":"#4e3922","guerras e opep+":"#214434","standard oil":"#4b4330","motor e guerra":"#3f4236","sete irmãs":"#253c52","choques e spr":"#4e3922","revolução shale":"#214434"},CFG.palD||{}),CIC_D=["#3a3f4b","#3b4a44","#4a3b4a","#3a4552","#4b4636"];
 var PAL_L=Object.assign({"pré-cnp":"#e7e7d8","cnp":"#efe5c8","monopólio":"#d5ebe0","abertura":"#d6e4f2","pré-sal":"#f5ecc8","moscóvia":"#e6dfd7","império":"#efe5c8","urss":"#f0d6d8","rússia":"#d5e2f2","impérios":"#ececd0","sykes–picot":"#e9dff2","concessões":"#d6e6f2","choques":"#f5e4cd","guerras e opep+":"#d5ebe0","standard oil":"#efe5c8","motor e guerra":"#e7e7d8","sete irmãs":"#d6e4f2","choques e spr":"#f5e4cd","revolução shale":"#d5ebe0"},CFG.palL||{}),CIC_L=["#e1e5ec","#dbe8e2","#e8dfeb","#dbe5f0","#ebe6d6"];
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

 // ---------- 2. workspace com mapa fixo atrás e cortinas laterais ----------
 body.classList.add("ws3");
 var clearFloatStyle=function(el){if(!el)return;["left","top","right","bottom","width","height","maxWidth","maxHeight","transform"].forEach(function(k){el.style[k]="";});};

 var wsMid=document.createElement("section");wsMid.id="wsMid";wsMid.setAttribute("aria-label","Mapa interativo");
 var wsLeftWrap=document.createElement("div");wsLeftWrap.id="wsLeftWrap";
 var wsLeft=document.createElement("aside");wsLeft.id="wsLeft";wsLeft.setAttribute("aria-label","Textos e narrativa");
 var splitL=document.createElement("div");splitL.id="splitL";splitL.className="ws-split";splitL.setAttribute("role","separator");splitL.setAttribute("aria-orientation","vertical");splitL.setAttribute("title","Arraste para redimensionar a coluna de textos");

 var wsRightWrap=document.createElement("div");wsRightWrap.id="wsRightWrap";
 var splitR=document.createElement("div");splitR.id="splitR";splitR.className="ws-split";splitR.setAttribute("role","separator");splitR.setAttribute("aria-orientation","vertical");splitR.setAttribute("title","Arraste para redimensionar a coluna direita");
 var wsRight=document.createElement("aside");wsRight.id="wsRight";wsRight.setAttribute("aria-label","Fichas, gráficos e filtros");

 var infohost=$(".infohost"),chartSec=$("#chartSec"),gripChart=$("#gripChart");
 var mcap=$("#mcap"),trail=$("#trail"),rcol=$("#rcol"),era=$("#era"),trade=$("#trade"),info=$("#info"),mapPanel=$("#mapPanel"),ana=$("#ana");

 [mcap,trail,rcol,era].forEach(function(el){if(el){clearFloatStyle(el);wsLeft.appendChild(el);}});
 if(infohost)wsMid.appendChild(infohost);

 wsLeftWrap.appendChild(wsLeft);wsLeftWrap.appendChild(splitL);

 // Barra superior da cortina direita: título contextual + botão ⚙ Filtros (substitui toda a área)
 var rBar=document.createElement("div");rBar.id="rBar";
 rBar.innerHTML='<span id="rBarTitle">Produção mundial</span><button type="button" id="rFilterBtn" aria-expanded="false" title="Abrir filtros e camadas do mapa">⚙ Filtros</button>';
 wsRight.appendChild(rBar);
 var rBarTitle=rBar.querySelector("#rBarTitle"),rFilterBtn=rBar.querySelector("#rFilterBtn");

 // Área dividida (Topo: Produção mundial ou Ficha | Base: Gráficos + Comércio)
 var wsRSplitWrap=document.createElement("div");wsRSplitWrap.id="wsRSplitWrap";
 var wsRTop=document.createElement("div");wsRTop.id="wsRTop";
 var worldColBox=document.createElement("div");worldColBox.id="worldColBox";
 wsRTop.appendChild(worldColBox);
 if(info){clearFloatStyle(info);info.classList.remove("mwin");wsRTop.appendChild(info);}

 var wsRHsplit=document.createElement("div");wsRHsplit.id="wsRHsplit";wsRHsplit.setAttribute("role","separator");wsRHsplit.setAttribute("aria-orientation","horizontal");wsRHsplit.setAttribute("title","Arraste para dividir cima e baixo");

 var wsRBot=document.createElement("div");wsRBot.id="wsRBot";
 if(chartSec){clearFloatStyle(chartSec);chartSec.hidden=false;wsRBot.appendChild(chartSec);}
 var rSplit=document.createElement("div");rSplit.id="rSplit";rSplit.setAttribute("role","separator");rSplit.setAttribute("aria-orientation","horizontal");rSplit.setAttribute("title","Arraste para ajustar a altura entre gráfico e comércio");
 wsRBot.appendChild(rSplit);
 if(trade){clearFloatStyle(trade);wsRBot.appendChild(trade);}

 wsRSplitWrap.appendChild(wsRTop);wsRSplitWrap.appendChild(wsRHsplit);wsRSplitWrap.appendChild(wsRBot);

 // Painel de Filtros unificados (substitui toda a cortina direita quando acionado)
 var rpFilters=document.createElement("div");rpFilters.id="rpFilters";rpFilters.className="ws-rpane";rpFilters.hidden=true;
 if(mapPanel){
  clearFloatStyle(mapPanel);mapPanel.hidden=false;mapPanel.classList.remove("mwin");
  rpFilters.appendChild(mapPanel);
 }
 if(ana){
  clearFloatStyle(ana);ana.classList.remove("open","mwin");
  var fAna=document.createElement("div");fAna.className="ws-fsec";
  fAna.innerHTML='<h4>Assuntos da linha do tempo</h4><p class="ws-fnote">Filtra os textos das eras e os eventos. Não altera o mapa.</p>';
  fAna.appendChild(ana);
  rpFilters.appendChild(fAna);
 }

 wsRight.appendChild(wsRSplitWrap);
 wsRight.appendChild(rpFilters);
 wsRightWrap.appendChild(splitR);wsRightWrap.appendChild(wsRight);

 if(gripChart)gripChart.hidden=true;
 stage.appendChild(wsMid);
 stage.appendChild(wsLeftWrap);
 stage.appendChild(wsRightWrap);

 var MIN_L=210,MIN_R=270;
 function stageW(){return stage.getBoundingClientRect().width||innerWidth;}
 function occLeft(){return body.classList.contains("ws-lcol")?0:Math.round(wsLeftWrap.getBoundingClientRect().width);}
 function occRight(){return body.classList.contains("ws-rcol")?0:Math.round(wsRightWrap.getBoundingClientRect().width);}
 function updOcc(){
  var l=occLeft(),r=occRight(),sw=stageW();
  document.documentElement.style.setProperty("--ws-l-occ",l+"px");
  document.documentElement.style.setProperty("--ws-r-occ",r+"px");
  body.classList.toggle("ws-gap-tight",(sw-l-r)<240);
 }
 function clampCurtains(){
  var sw=stageW(),lOn=!body.classList.contains("ws-lcol"),rOn=!body.classList.contains("ws-rcol");
  if(lOn&&rOn){
   var lw=wsLeft.getBoundingClientRect().width,rw=wsRight.getBoundingClientRect().width,tot=lw+rw+12;
   if(tot>sw){
    var avail=Math.max(MIN_L+MIN_R,sw-12);
    var nl=Math.max(MIN_L,Math.round(lw*(avail/(lw+rw))));
    var nr=Math.max(MIN_R,avail-nl);
    if(nl+nr>avail)nl=Math.max(MIN_L,avail-nr);
    document.documentElement.style.setProperty("--ws-leftW",nl+"px");
    document.documentElement.style.setProperty("--ws-rightW",nr+"px");
   }
  }else if(lOn){
   var ml=Math.max(MIN_L,sw-6);
   if(wsLeft.getBoundingClientRect().width>ml)document.documentElement.style.setProperty("--ws-leftW",ml+"px");
  }else if(rOn){
   var mr=Math.max(MIN_R,sw-6);
   if(wsRight.getBoundingClientRect().width>mr)document.documentElement.style.setProperty("--ws-rightW",mr+"px");
  }
  updOcc();
 }

 var chTm=0,mpTm=0;
 function syncCharts(){
  updOcc();
  if(chTm)cancelAnimationFrame(chTm);
  chTm=requestAnimationFrame(function(){
   chTm=0;
   if(window.__atlasWorldColDraw)window.__atlasWorldColDraw();
   if(window.__atlasChartDraw)window.__atlasChartDraw();
   if(window.fluxosRender)window.fluxosRender(true);
  });
 }
 function syncStage(){
  clampCurtains();
  if(mpTm)cancelAnimationFrame(mpTm);
  mpTm=requestAnimationFrame(function(){
   mpTm=0;
   if(window.__mlMap&&typeof window.__mlMap.resize==="function")window.__mlMap.resize();
   if(window.__atlasWorldColDraw)window.__atlasWorldColDraw();
   if(window.__atlasChartDraw)window.__atlasChartDraw();
   if(window.fluxosRender)window.fluxosRender(true);
  });
 }

 // ---------- 3. recolher / expandir cortinas laterais ----------
 var sideTab=document.createElement("button");sideTab.type="button";sideTab.id="sideTab";
 var rightTab=document.createElement("button");rightTab.type="button";rightTab.id="rightTab";
 stage.appendChild(sideTab);stage.appendChild(rightTab);

 function updTabs(){
  var lc=body.classList.contains("ws-lcol"),rc=body.classList.contains("ws-rcol");
  sideTab.textContent=lc?"› Textos":"‹";sideTab.title=lc?"Mostrar coluna de textos":"Recolher coluna de textos";sideTab.setAttribute("aria-expanded",String(!lc));
  rightTab.textContent=rc?"‹ Painel":"›";rightTab.title=rc?"Mostrar coluna de gráficos e fichas":"Recolher coluna direita";rightTab.setAttribute("aria-expanded",String(!rc));
 }
 function setLeftCol(c,keep){body.classList.toggle("ws-lcol",!!c);if(!keep)LS.set(PFX+"Side",!!c);updTabs();clampCurtains();syncCharts();}
 function setRightCol(c,keep){body.classList.toggle("ws-rcol",!!c);if(!keep)LS.set(PFX+"RightCol",!!c);updTabs();clampCurtains();syncCharts();}
 sideTab.addEventListener("click",function(){setLeftCol(!body.classList.contains("ws-lcol"));});
 rightTab.addEventListener("click",function(){setRightCol(!body.classList.contains("ws-rcol"));});
 setLeftCol(!!LS.get(PFX+"Side",false),true);
 setRightCol(!!LS.get(PFX+"RightCol",false),true);

 document.addEventListener("atlas:trail-step",function(){
  if(body.classList.contains("ws-lcol"))setLeftCol(false,true);
 });
 addEventListener("keydown",function(e){
  if(e.key==="["&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test((e.target||{}).tagName||"")&&!(e.target&&e.target.isContentEditable))sideTab.click();
 });

 // ---------- 4. controle de Filtros e alternância Topo (Produção mundial <-> Ficha) ----------
 var filtersOn=false;
 function updTopView(){
  var hasInfo=!!(info&&!info.hidden);
  worldColBox.hidden=hasInfo;
  if(filtersOn){
   rBarTitle.textContent="Filtros do atlas";
   rFilterBtn.textContent="← Voltar";
   rFilterBtn.title="Voltar para fichas e gráficos";
  }else{
   rBarTitle.textContent=hasInfo?"Ficha":"Produção mundial";
   rFilterBtn.textContent="⚙ Filtros";
   rFilterBtn.title="Abrir filtros e camadas do mapa";
  }
  rFilterBtn.classList.toggle("on",filtersOn);
  rFilterBtn.setAttribute("aria-expanded",String(filtersOn));
  var zl=$("#zLeg");
  if(zl){zl.classList.toggle("on",filtersOn);zl.setAttribute("aria-expanded",String(filtersOn));}
 }
 function setFilters(on){
  filtersOn=!!on;
  if(filtersOn&&body.classList.contains("ws-rcol"))setRightCol(false,true);
  rpFilters.hidden=!filtersOn;
  wsRSplitWrap.hidden=filtersOn;
  if(filtersOn&&mapPanel){
   mapPanel.hidden=false;
  }
  updTopView();
  if(!filtersOn)syncCharts();
 }
 rFilterBtn.addEventListener("click",function(){setFilters(!filtersOn);});
 window.__ws3Tab=function(k){setFilters(k==="filters");};
 window.__ws3ToggleFilters=function(){
  if(body.classList.contains("ws-rcol"))setFilters(true);
  else setFilters(!filtersOn);
 };
 window.__ws3OnSelect=function(){
  if(filtersOn)setFilters(false);
  if(body.classList.contains("ws-rcol"))setRightCol(false,true);
 };

 // ---------- 5. divisores arrastáveis (cortinas verticais + divisórias horizontais direita) ----------
 function wireColDrag(el,prop,minW,invert){
  var on=false,x0=0,w0=0,target=prop==="--ws-leftW"?wsLeft:wsRight;
  el.addEventListener("pointerdown",function(e){
   if(e.button!==0)return;
   on=true;x0=e.clientX;w0=target.getBoundingClientRect().width;
   el.setPointerCapture(e.pointerId);el.classList.add("drag");body.classList.add("ws-curtain-drag");e.preventDefault();
  });
  el.addEventListener("pointermove",function(e){
   if(!on)return;
   var dx=e.clientX-x0;if(invert)dx=-dx;
   var other=prop==="--ws-leftW"?occRight():occLeft();
   var maxW=Math.max(minW,stageW()-other-6);
   var w=Math.round(Math.max(minW,Math.min(maxW,w0+dx)));
   document.documentElement.style.setProperty(prop,w+"px");
   updOcc();
   if(prop==="--ws-rightW")syncCharts();
  });
  var stop=function(){if(!on)return;on=false;el.classList.remove("drag");body.classList.remove("ws-curtain-drag");updOcc();syncCharts();};
  el.addEventListener("pointerup",stop);el.addEventListener("pointercancel",stop);
  el.addEventListener("dblclick",function(){document.documentElement.style.removeProperty(prop);clampCurtains();syncCharts();});
 }
 wireColDrag(splitL,"--ws-leftW",MIN_L,false);
 wireColDrag(splitR,"--ws-rightW",MIN_R,true);

 // divisória horizontal principal no meio da cortina direita (Topo <-> Base)
 (function(){
  var on=false,y0=0,h0=0;
  wsRHsplit.addEventListener("pointerdown",function(e){
   if(e.button!==0)return;
   on=true;y0=e.clientY;h0=wsRTop.getBoundingClientRect().height;
   wsRHsplit.setPointerCapture(e.pointerId);wsRHsplit.classList.add("drag");body.classList.add("ws-curtain-drag");e.preventDefault();
  });
  wsRHsplit.addEventListener("pointermove",function(e){
   if(!on)return;
   var totalH=wsRSplitWrap.getBoundingClientRect().height||400;
   var maxH=Math.max(130,totalH-130);
   var nh=Math.round(Math.max(110,Math.min(maxH,h0+(e.clientY-y0))));
   document.documentElement.style.setProperty("--ws-rTopH",nh+"px");
   syncCharts();
  });
  var stop=function(){if(!on)return;on=false;wsRHsplit.classList.remove("drag");body.classList.remove("ws-curtain-drag");syncCharts();};
  wsRHsplit.addEventListener("pointerup",stop);wsRHsplit.addEventListener("pointercancel",stop);
  wsRHsplit.addEventListener("dblclick",function(){document.documentElement.style.removeProperty("--ws-rTopH");syncCharts();});
 })();

 // divisória horizontal interna entre Gráfico e Comércio dentro de #wsRBot
 (function(){
  var on=false,y0=0,h0=0;
  rSplit.addEventListener("pointerdown",function(e){
   if(e.button!==0)return;
   if(trade&&trade.classList.contains("min")){
    var bt=trade.querySelector("[data-tmin]");if(bt)bt.click();
   }
   on=true;y0=e.clientY;h0=trade?trade.getBoundingClientRect().height:140;
   rSplit.setPointerCapture(e.pointerId);rSplit.classList.add("drag");e.preventDefault();
  });
  rSplit.addEventListener("pointermove",function(e){
   if(!on)return;
   var maxH=Math.max(90,wsRBot.getBoundingClientRect().height-90);
   var nh=Math.round(Math.max(64,Math.min(maxH,h0-(e.clientY-y0))));
   document.documentElement.style.setProperty("--ws-tradeH",nh+"px");
   syncCharts();
  });
  var stop=function(){if(!on)return;on=false;rSplit.classList.remove("drag");syncCharts();};
  rSplit.addEventListener("pointerup",stop);rSplit.addEventListener("pointercancel",stop);
  rSplit.addEventListener("dblclick",function(){document.documentElement.style.removeProperty("--ws-tradeH");syncCharts();});
 })();

 if(window.ResizeObserver){
  new ResizeObserver(syncStage).observe(stage);
  new ResizeObserver(syncCharts).observe(wsRight);
  new ResizeObserver(syncCharts).observe(wsRTop);
 }
 addEventListener("resize",syncStage);

 // ---------- 6. Ficha resumida / completa + alternância automática com gráfico mundial ----------
 var ctx=document.createElement("div");ctx.id="ctxStep";ctx.hidden=true;mapbox.appendChild(ctx);
 if(info){
  var guard=false,prevInfoHidden=info.hidden;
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
   var nowHidden=info.hidden,justOpened=prevInfoHidden&&!nowHidden;
   prevInfoHidden=nowHidden;
   if(justOpened){
    if(filtersOn)setFilters(false);
    if(body.classList.contains("ws-rcol"))setRightCol(false,true);
   }
   updTopView();
   if(info.hidden){
    if(window.__atlasWorldColDraw)requestAnimationFrame(window.__atlasWorldColDraw);
    return;
   }
   if(guard||!info.firstElementChild||info.querySelector(":scope>.cmore"))return;
   guard=true;
   var full=!!LS.get(PFX+"Ficha",false);
   info.classList.toggle("cmp",!full);
   if(full||hasHidden(info)){
    var b=document.createElement("button");b.type="button";b.className="cmore";
    b.textContent=full?"Resumir ▴":"Ver ficha completa ▾";
    b.setAttribute("aria-expanded",String(full));
    b.addEventListener("click",function(ev){ev.stopPropagation();var f=info.classList.contains("cmp");
     LS.set(PFX+"Ficha",f);info.classList.toggle("cmp",!f);
     b.textContent=f?"Resumir ▴":"Ver ficha completa ▾";b.setAttribute("aria-expanded",String(f));});
    info.appendChild(b);
   }else{info.classList.remove("cmp");}
   guard=false;
  }).observe(info,{childList:true,attributes:true,attributeFilter:["hidden"]});
 }

 // navegação global unificada no cabeçalho (botão Início + seletor de atlas na mesma linha dos demais controles)
 (function(){
  var hdr=$(".mhdr");if(!hdr||hdr.querySelector(".mhdr-nav"))return;
  var inIframe=window.parent&&window.parent!==window;
  function goTop(href){
   if(inIframe){
    try{window.parent.postMessage({atlas:"nav",href:href},location.origin);return;}catch(e){}
   }
   window.top.location.href=href;
  }
  var nav=document.createElement("div");
  nav.className="mhdr-nav";
  var a=document.createElement("a");
  a.className="mhdr-home";a.href="/";a.target="_top";
  a.setAttribute("aria-label","Voltar à página inicial");
  a.title="Voltar à página inicial";
  a.textContent="← Início";
  a.addEventListener("click",function(e){if(inIframe){e.preventDefault();goTop("/");}});
  var cur=/atlas-geografico/.test(location.pathname)?"/geografico":/atlas-mundo/.test(location.pathname)?"/mundo":(/atlas-brasil/.test(location.pathname)?"/brasil":(/atlas-russia/.test(location.pathname)?"/russia":(/atlas-oriente-medio/.test(location.pathname)?"/oriente-medio":(/atlas-eua/.test(location.pathname)?"/eua":""))));
  var sel=document.createElement("select");
  sel.className="mhdr-sw";
  sel.setAttribute("aria-label","Trocar de atlas");
  sel.title="Trocar de estudo";
  [["/geografico","Atlas Geográfico"],["/mundo","Mapa Mundial"],["/brasil","Brasil"],["/russia","Rússia"],["/oriente-medio","Oriente Médio"],["/eua","Estados Unidos"],["/timeline","Linha do Tempo"]].forEach(function(it){
   var o=document.createElement("option");o.value=it[0];o.textContent=it[1];
   if(it[0]===cur)o.selected=true;
   sel.appendChild(o);
  });
  sel.addEventListener("change",function(){if(this.value&&this.value!==cur)goTop(this.value);});
  nav.appendChild(a);
  nav.appendChild(sel);
  hdr.insertBefore(nav,hdr.firstChild);
 })();

 // botão "Copiar link desta parada" (🔗) junto ao título no painel #trail
 (function(){
  if(!trail)return;
  var portalPath=/atlas-brasil/.test(location.pathname)?"/brasil":(/atlas-russia/.test(location.pathname)?"/russia":(/atlas-oriente-medio/.test(location.pathname)?"/oriente-medio":(/atlas-eua/.test(location.pathname)?"/eua":"")));
  if(!portalPath)return;
  function stopHash(){
   if(/^#[\w-]+-\d+$/.test(location.hash))return location.hash;
   var m=/^([\w-]+):(\d+)$/.exec(trail.dataset.stepKey||"");
   if(m)return "#"+m[1]+"-"+(+m[2]+1);
   var t=window.__mlCtx&&window.__mlCtx.TRL;
   if(t&&t.T&&t.i>=0)return "#"+t.T.id+"-"+(t.i+1);
   return "";
  }
  function fallbackCopy(txt){
   var ta=document.createElement("textarea");ta.value=txt;ta.setAttribute("readonly","");
   ta.style.cssText="position:fixed;left:-9999px;top:-9999px;opacity:0";
   document.body.appendChild(ta);ta.select();
   try{document.execCommand("copy");}catch(e){}
   ta.remove();
  }
  function copyText(txt,cb){
   if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(txt).then(cb,function(){fallbackCopy(txt);cb();});
   }else{fallbackCopy(txt);cb();}
  }
  var copyTm=0;
  function syncCopy(){
   var h3=trail.querySelector("h3");if(!h3)return;
   var hash=stopHash();
   var ex=h3.querySelector(".tr-copy");
   if(!hash){if(ex)ex.remove();return;}
   if(ex){ex.dataset.hash=hash;return;}
   var btn=document.createElement("button");
   btn.type="button";btn.className="tr-copy";
   btn.title="Copiar link direto desta parada";
   btn.setAttribute("aria-label","Copiar link direto desta parada");
   btn.textContent="🔗";
   btn.dataset.hash=hash;
   btn.addEventListener("click",function(ev){
    ev.stopPropagation();
    var h=btn.dataset.hash||stopHash();if(!h)return;
    var url=location.origin+portalPath+h;
    copyText(url,function(){
     clearTimeout(copyTm);
     btn.textContent="✓ Copiado";btn.classList.add("copied");
     copyTm=setTimeout(function(){btn.textContent="🔗";btn.classList.remove("copied");},1800);
    });
   });
   h3.appendChild(btn);
  }
  syncCopy();
  new MutationObserver(syncCopy).observe(trail,{childList:true});
  document.addEventListener("atlas:trail-step",syncCopy);
  window.addEventListener("hashchange",syncCopy);
 })();

 // oculta o botão de Derivados automaticamente quando o país não tem dados com t==="ref"
 (function(){
  var cb=$("#pRef"),lbl=cb&&cb.closest(".pb-i");if(!lbl)return;
  var hasRef=[typeof PIPES!=="undefined"?PIPES:[],typeof SEA!=="undefined"?SEA:[],typeof HUBS!=="undefined"?HUBS:[],typeof FIELDS!=="undefined"?FIELDS:[]].some(function(L){return Array.isArray(L)&&L.some(function(d){return d&&d.t==="ref";});});
  lbl.hidden=!hasRef;if(!hasRef)cb.checked=false;
 })();

 window.__atlasRenderWorldTop10=function(opts){
  var box=(opts&&opts.box)||document.getElementById("worldColBox");
  if(!box||box.hidden||!document.body.classList.contains("ws3"))return;
  var escHtml=function(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");};
  var wpVal=function(entry,fuel,yr){
   var s=entry&&entry[fuel];
   if(!s||!Array.isArray(s)||s.length<2)return null;
   var idx=yr-s[0];
   return idx>=0&&idx<s[1].length?s[1][idx]:null;
  };
  var fmtNum=function(v,dec){
   if(v===null||v===undefined||!Number.isFinite(v))return "—";
   var d=dec==null?1:dec;
   return v.toLocaleString("pt-BR",{minimumFractionDigits:v<10?d:0,maximumFractionDigits:v<10?d:1});
  };
  var barCol=function(name){
   if(name==="Brasil")return "#e0a101";
   if(name==="Estados Unidos")return "#2563eb";
   if(name==="Rússia"||name==="URSS"||name==="Imp. Russo")return "#d52b1e";
   if(["Arábia Saudita","Irã","Iraque","Kuwait","Emirados Árabes","Catar","Omã","Bahrein"].indexOf(name)>=0)return "#15803d";
   return "#64748b";
  };
  var flagHtml=function(countryName){
   var fm=window.FLAG_MAP||{};
   var clean=String(countryName).replace(/\s*\(.*\)\s*$/,"").trim();
   var code=fm[countryName]||fm[clean];
   if(!code)return "";
   return '<img alt="" src="../atlas-shared/flags/'+escHtml(code)+'.svg">';
  };

  var fuel=opts&&opts.fuel==="g"?"g":"o";
  var yRaw=Math.round(opts&&opts.year!=null?opts.year:2025);
  var yRef=Math.min(yRaw,2026);
  var headerHtml=function(subHtml){
   return '<div class="wp-hdr"><div><h3>Top 10 · '+yRef+'</h3><div class="wp-sub">'+subHtml+'</div></div>'+
    '<div class="seg wc-fuel" role="group" aria-label="Combustível">'+
    '<button type="button" class="'+(fuel==="o"?"on":"")+'" data-wf="o">Petróleo</button>'+
    '<button type="button" class="'+(fuel==="g"?"on":"")+'" data-wf="g">Gás</button>'+
    '</div></div>';
  };
  var bindFuel=function(){
   box.querySelectorAll(".wc-fuel button[data-wf]").forEach(function(b){
    b.addEventListener("click",function(){if(opts&&typeof opts.onFuelChange==="function")opts.onFuelChange(b.dataset.wf);});
   });
  };

  if(yRef<1900){
   box.innerHTML=headerHtml("Unidade: "+(fuel==="g"?"Mm³/d":"kbpd"))+'<p class="wp-empty">'+(opts&&opts.emptyMsg?escHtml(opts.emptyMsg):"Dados mundiais por país disponíveis a partir de 1900.")+'</p>';
   bindFuel();
   return;
  }
  if(!opts||!opts.wpd){
   box.innerHTML=headerHtml("Unidade: "+(fuel==="g"?"Mm³/d":"kbpd"))+'<p class="wp-empty">Carregando série mundial…</p>';
   bindFuel();
   return;
  }

  var rows=[];
  var countries=opts.wpd.c||{};
  Object.keys(countries).forEach(function(name){
   if(name==="Mundo")return;
   if(name==="Rússia"&&yRef<=1991)return;
   if(name==="URSS"&&yRef>=1992)return;
   var v=wpVal(countries[name],fuel,yRef);
   if(v!==null&&v>0)rows.push({name:name,v:v});
  });
  rows.sort(function(a,b){return b.v-a.v;});
  var top=rows.slice(0,10);
  var maxV=(top[0]&&top[0].v)||1;
  var worldTot=wpVal(countries.Mundo,fuel,yRef);
  var UN=fuel==="g"?"Mm³/d":"kbpd",sub="Unidade: "+UN+(worldTot?" · Mundo: "+fmtNum(worldTot,0)+" "+UN:"");

  box.innerHTML=headerHtml(sub)+'<div class="wp-list">'+(top.length?top.map(function(r){
   var pct=Math.max(2,(r.v/maxV)*100).toFixed(1);
   return '<div class="wp-row" data-country="'+escHtml(r.name)+'" title="'+escHtml(r.name)+': '+fmtNum(r.v,0)+' '+UN+' — clique para focar no mapa">'+
    '<div class="wp-name" title="'+escHtml(r.name)+'">'+flagHtml(r.name)+'<span>'+escHtml(r.name)+'</span></div>'+
    '<div class="wp-bar-bg"><div class="wp-bar" style="width:'+pct+'%;background:'+barCol(r.name)+'"></div></div>'+
    '<div class="wp-val">'+fmtNum(r.v,0)+'</div>'+
    '</div>';
  }).join(""):'<p class="wp-empty">Sem série mundial consolidada para '+yRef+' ('+(fuel==="o"?"petróleo":"gás")+').</p>')+'</div>';

  bindFuel();
  box.querySelectorAll(".wp-row[data-country]").forEach(function(row){
   row.addEventListener("click",function(){
    var c=row.dataset.country;
    if(window.__atlasFocus)window.__atlasFocus({kind:"c",country:c==="Imp. Russo"?"Rússia":c});
   });
  });
 };

 updTopView();
 requestAnimationFrame(function(){updOcc();syncCharts();});
})();
