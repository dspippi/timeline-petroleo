/* modo_simples.js — visão "Simples": abre o atlas com menos camadas.
   Arquivo separado do index.html de propósito.
   Só mexe nos controles que já existem (caixas e listas do painel "Mapa") e dispara o evento "change" deles. */
(function(){
 "use strict";
 var $=function(s){return document.querySelector(s);};
 var ON=["lPip","lCtry","lFlow","lMove","lCtryHov","lBas","lSea"];
 var OFF=["lFld","lReg","lHub","lHubN","lTrade","lTv","lRel","lNames","lOps","lFsz","lPname","bLine","lPlan","lPresal"];
 var SEL={bd:"auto",lCity:"off"};
 function setBox(id,v){var e=$("#"+id);if(e&&e.checked!==v){e.checked=v;e.dispatchEvent(new Event("change",{bubbles:true}));}}
 function setSel(id,v){var e=$("#"+id);if(e&&e.value!==v&&[].some.call(e.options||[],function(o){return o.value===v;})){e.value=v;e.dispatchEvent(new Event("change",{bubbles:true}));}}
 function apply(){
  ON.forEach(function(k){var e=$("#"+k);if(e)e.checked=true;});
  OFF.forEach(function(k){var e=$("#"+k);if(e)e.checked=false;});
  for(var k in SEL){var e=$("#"+k);if(e&&[].some.call(e.options||[],function(o){return o.value===SEL[k];}))e.value=SEL[k];}
  if(window.__atlasSetProd)window.__atlasSetProd("a");
  if(!document.body.classList.contains("ws3"))setSel("chartMode","off");
  setFimp(true);
  mark(true);
 }
 function mark(on){var b=$('#views button[data-v="simples"]');if(b)b.classList.toggle("on",on);}

 // ---------- filtro de importância dos campos ----------
 var KFI="atlasBrCamposPrinc",fimp=null;
 function setFimp(on){if(!fimp)return;fimp.checked=on;try{localStorage.setItem(KFI,on?"1":"0");}catch(e){}
  var f=$("#lFld");if(f)f.dispatchEvent(new Event("change",{bubbles:true}));}
 (function(){
  var fld=$("#lFld"),row=fld&&fld.closest("label");if(!row)return;
  var lab=document.createElement("label");lab.className="opt";
  lab.title="Esconde do mapa os campos de importância média e baixa. A produção deles continua nos gráficos e totais.";
  lab.innerHTML='<input type="checkbox" id="lFimp"> <span>Só campos principais <span class="small mut">· os demais seguem somados na produção</span></span>';
  row.insertAdjacentElement("afterend",lab);fimp=lab.querySelector("input");
  var v=null;try{if(window.PERSIST_UI)v=localStorage.getItem(KFI);}catch(e){}
  fimp.checked=v!=="0";
  fimp.addEventListener("change",function(){setFimp(fimp.checked);});
  function hook(){var C=window.__mlCtx;if(!C||!C.fieldVisible)return false;if(C.__fimp)return true;var orig=C.fieldVisible;
   C.fieldVisible=function(d,Y){if(fimp.checked&&d.imp>=2){var s=C.getSel&&C.getSel();if(!(s&&s.k==="f"&&s.d===d))return false;}return orig(d,Y);};
   C.__fimp=1;return true;}
  if(!hook()){var n=0,t=setInterval(function(){if(hook()){clearInterval(t);var C=window.__mlCtx;if(C.setYear&&C.getYear)C.setYear(C.getYear());}else if(++n>100)clearInterval(t);},100);}
 })();

 var views=$("#views");if(!views)return;
 var btn=document.createElement("button");btn.type="button";btn.dataset.v="simples";btn.textContent="Simples";
 btn.title="Países, bacias, dutos e rotas marítimas: visão enxuta";
 views.insertBefore(btn,views.firstChild);
 btn.addEventListener("click",apply);

 // ---------- painel de eventos como janela: arrasta pelo título, redimensiona pelo canto ----------
 var era=$("#era"),KEY="atlasBrEraBox",desk=function(){return window.matchMedia("(min-width:701px)").matches&&!document.body.classList.contains("ws3");};
 if(!era)return;
 function lerBox(){if(!window.PERSIST_UI)return null;try{return JSON.parse(localStorage.getItem(KEY)||"null");}catch(e){return null;}}
 function gravar(){
  if(!desk())return;var o={};
  if(era.style.left){o.l=parseFloat(era.style.left);o.t=parseFloat(era.style.top);}
  if(era.style.width){o.w=parseFloat(era.style.width);}
  if(era.style.height){o.h=parseFloat(era.style.height);}
  try{if(Object.keys(o).length)localStorage.setItem(KEY,JSON.stringify(o));}catch(e){}
 }
 function limitar(){
  var pa=era.offsetParent;if(!pa||!era.style.left)return;
  var l=Math.min(Math.max(0,parseFloat(era.style.left)),Math.max(0,pa.clientWidth-era.offsetWidth));
  var t=Math.min(Math.max(0,parseFloat(era.style.top)),Math.max(0,pa.clientHeight-era.offsetHeight));
  era.style.left=l+"px";era.style.top=t+"px";
 }
 function restaurar(){
  var o=lerBox();if(!o||!desk())return;
  if(o.w)era.style.width=o.w+"px";if(o.h)era.style.height=o.h+"px";
  if(o.l!=null){era.style.left=o.l+"px";era.style.top=o.t+"px";limitar();}
 }
 function padrao(){["left","top","width","height"].forEach(function(k){era.style[k]="";});try{localStorage.removeItem(KEY);}catch(e){}}
 var dr=null;
 era.addEventListener("pointerdown",function(e){
  if(!desk()||e.button!==0||!e.target.closest("#era>b"))return;
  var pa=era.offsetParent;if(!pa)return;
  dr={x:e.clientX,y:e.clientY,l:era.offsetLeft,t:era.offsetTop};
  era.setPointerCapture(e.pointerId);era.classList.add("arrastando");e.preventDefault();
 });
 era.addEventListener("pointermove",function(e){
  if(!dr)return;var pa=era.offsetParent;
  era.style.left=Math.min(Math.max(0,dr.l+e.clientX-dr.x),Math.max(0,pa.clientWidth-era.offsetWidth))+"px";
  era.style.top=Math.min(Math.max(0,dr.t+e.clientY-dr.y),Math.max(0,pa.clientHeight-era.offsetHeight))+"px";
 });
 function solta(){if(!dr)return;dr=null;era.classList.remove("arrastando");gravar();}
 era.addEventListener("pointerup",solta);era.addEventListener("pointercancel",solta);
 era.addEventListener("dblclick",function(e){
  var t=era.querySelector(":scope>b");if(!t)return;var r=t.getBoundingClientRect();
  if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)padrao();
 });
 if(window.ResizeObserver){var t0;new ResizeObserver(function(){clearTimeout(t0);t0=setTimeout(function(){if(!dr){limitar();gravar();}},250);}).observe(era);}
 window.addEventListener("resize",function(){limitar();});
 restaurar();

 // ---------- trilhas: camadas relevantes e gráfico no período de interesse ----------
 if(typeof TRAILS!=="undefined"&&Array.isArray(TRAILS)){
  TRAILS.forEach(function(t){
   var L=t.L=t.L||{},on=L.on=(L.on||[]).slice(),usa={};
   (t.s||[]).forEach(function(st){Object.keys(st.hl||{}).forEach(function(k){usa[k]=true;});});
   function liga(k){if(on.indexOf(k)<0)on.push(k);}
   liga("lMove");liga("lNames");
   if(usa.p){liga("lPip");liga("lPname");}
   if(usa.h)liga("lHub");
   if(usa.s)liga("lSea");
   if(usa.l)liga("lSea");
   if(usa.f)liga("lFld");
   if(usa.presal)liga("lPresal");
   if(!L.city)L.city="all";
  });
 }
 (function(){
  var ligou=false,sel=$("#chartMode");
  var bar=$("#chartFloatBtn"),full=document.createElement("button");
  full.type="button";full.id="cFull";full.textContent="Escala completa";full.title="Mostrar todo o período no gráfico (duplo clique no gráfico faz o mesmo)";
  if(bar&&bar.parentNode)bar.parentNode.insertBefore(full,bar);
  full.addEventListener("click",function(){if(window.ATLAS_CH&&window.ATLAS_CH.setRange)window.ATLAS_CH.setRange(1900,2025);else{var c=$("#chart");if(c)c.dispatchEvent(new MouseEvent("dblclick",{bubbles:true}));}});
  document.addEventListener("atlas:trail-step",function(e){
   var T=e.detail&&e.detail.T;if(!T||T.cap)return;
   if(!ligou&&sel&&sel.value==="off"){ligou=true;var z=$("#zChart");if(z)z.click();}
  });
  document.addEventListener("atlas:trail-end",function(){
   if(!ligou)return;ligou=false;
   if(sel&&sel.value!=="off"){sel.value="off";sel.dispatchEvent(new Event("change",{bubbles:true}));}
  });
 })();

 // ---------- gráfico de Comércio: rótulos dos países junto ao ano atual ----------
 (function(){
  var svg=document.getElementById("chart");if(!svg)return;
  var raf=0,NS="http://www.w3.org/2000/svg";
  var obsCfg={childList:true,subtree:true,attributes:true,attributeFilter:["x1","x2","style"]};
  var obs=new MutationObserver(function(ms){
   for(var i=0;i<ms.length;i++){var m=ms[i];
    if(m.type==="childList"){var ns=[].slice.call(m.addedNodes).concat([].slice.call(m.removedNodes));if(ns.length&&ns.every(function(n){return n.classList&&n.classList.contains("rotcur");}))continue;}
    if(m.target.classList&&m.target.classList.contains("rotcur"))continue;
    agenda();return;}
  });
  function agenda(){if(!raf)raf=requestAnimationFrame(function(){raf=0;obs.disconnect();try{rotular();}finally{obs.observe(svg,obsCfg);}});}
  function rotular(){
   svg.querySelectorAll("text.rotcur").forEach(function(n){n.remove();});
   var orig=svg.querySelectorAll('text[stroke="#0007"]:not(.rotcur)');
   var S=svg.__s,cur=svg.querySelector("line.cur");
   orig.forEach(function(n){n.style.display="";});
   if(!S||!S.TR||!S.TM||!cur||cur.style.display==="none"||!orig.length)return;
   var cx=parseFloat(cur.getAttribute("x1"));if(!isFinite(cx))return;
   var yv=Math.round(S.x.invert(cx)),R=S.TR.rows,row=null,best=1e9;
   R.forEach(function(r){var d=Math.abs(r.y-yv);if(d<best){best=d;row=r;}});
   if(!row)return;
   var sc=S.TM==="o"?S.yO:S.yG,fs=parseFloat(orig[0].getAttribute("font-size"))/0.92,host=orig[0].parentNode;
   var kE=S.TR.topE.concat(["Outros"]),kI=S.TR.topI.concat(["Outros "]);
   function vE(c){return c==="Outros"?Math.max(0,row.eTot-S.TR.topE.reduce(function(a,z){return a+(row.E.get(z)||0);},0)):(row.E.get(c)||0);}
   function vI(c){return c==="Outros "?Math.max(0,row.iTot-S.TR.topI.reduce(function(a,z){return a+(row.I.get(z)||0);},0)):(row.I.get(c)||0);}
   var esq=S.x(S.x.domain()[0]),feitos=0;
   function pinta(keys,val,neg){
    var acc=0;
    keys.forEach(function(k){
     var v=val(k),a=sc(neg?-acc:acc),b=sc(neg?-(acc+v):acc+v);acc+=v;
     if(Math.abs(a-b)<=fs+2)return;
     var t=document.createElementNS(NS,"text");t.setAttribute("class","rotcur");
     t.setAttribute("y",(a+b)/2+fs*0.35);t.setAttribute("font-size",fs*0.92);t.setAttribute("font-weight",700);t.setAttribute("fill","#fff");
     t.setAttribute("paint-order","stroke");t.setAttribute("stroke","#0007");t.setAttribute("stroke-width",2);t.setAttribute("pointer-events","none");
     t.setAttribute("text-anchor","end");t.setAttribute("x",cx-4);t.textContent=k.trim().replace(/ \(.*\)$/,"");
     host.appendChild(t);
     if(cx-4-t.getComputedTextLength()<esq+2){t.setAttribute("text-anchor","start");t.setAttribute("x",cx+4);}
     feitos++;
    });
   }
   pinta(kE,vE,false);pinta(kI,vI,true);
   if(feitos)orig.forEach(function(n){n.style.display="none";});
  }
  obs.observe(svg,obsCfg);
 })();
})();

/* ===================================================================================
   Modo Estudar / Explorar e cabeçalho em uma barra (só telas ≥ 701 px de largura).
   - Estudar: lista de capítulos (8 capítulos c1..c8 e 4 trilhas temáticas, ver capitulos.js).
   - Explorar: o atlas completo.
   =================================================================================== */
(function(){
 "use strict";
 var $=function(s){return document.querySelector(s);};
 if(!window.matchMedia("(min-width:701px)").matches)return;
 var top=$("header.top"),bar=$("#bar"),mapbox=$("#mapbox");
 if(!top||!bar||!mapbox||typeof trStart!=="function")return;
 var LS={get:function(k,d){try{var v=localStorage.getItem(k);return v===null?d:JSON.parse(v);}catch(e){return d;}},
         set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
 function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
 function md(s){return esc(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>");}

 // ---------- 1. cabeçalho numa faixa ----------
 var hdr=document.createElement("div");hdr.className="mhdr";hdr.id="mhdr";
 top.parentNode.insertBefore(hdr,top);hdr.appendChild(top);hdr.appendChild(bar);
 document.body.classList.add("mh");
 var h1=top.querySelector("h1");
 if(h1&&/:/.test(h1.textContent)){var i=h1.textContent.indexOf(":");h1.innerHTML=esc(h1.textContent.slice(0,i))+'<span class="h1s">'+esc(h1.textContent.slice(i))+"</span>";h1.title=h1.textContent;}
 var cred=top.querySelector(".cred"),src=$("#popSrc");
 if(cred&&src){var p=document.createElement("p");p.className="mcred";p.appendChild(cred);src.insertBefore(p,src.firstChild);}
 var zoom=$(".zoom");if(zoom){zoom.classList.add("mzoom");mapbox.appendChild(zoom);}
 var ev=$("#evTxt");if(ev){ev.classList.add("mev");mapbox.appendChild(ev);}
 var evN=$("#evNext");if(evN){evN.textContent="▶";evN.setAttribute("aria-label","Próximo evento");}
 var play=$("#play");if(play){play.title="Narrar: a linha do tempo avança sozinha até hoje";}
 var anaBtn=$("#anaBtn"),ana=$("#ana");
 if(anaBtn&&ana){hdr.appendChild(ana);
  document.addEventListener("click",function(e){if(ana.classList.contains("open")&&!e.target.closest("#ana,#anaBtn")){anaBtn.click();}});}

 // ---------- 2. modo Estudar / Explorar ----------
 var seg=document.createElement("div");seg.className="mseg";seg.id="msMode";seg.setAttribute("role","group");seg.setAttribute("aria-label","Modo");
 seg.innerHTML='<button type="button" data-m="estudar" title="Capítulos guiados, passo a passo">Estudar</button><button type="button" data-m="explorar" title="O atlas completo: todas as camadas, gráficos e eventos">Explorar</button>';
 bar.appendChild(seg);
 var nav=document.createElement("div");nav.className="mcnav";nav.id="mcNav";nav.hidden=true;
 bar.appendChild(nav);
 var panel=document.createElement("div");panel.className="panel mcap";panel.id="mcap";panel.hidden=true;
 mapbox.appendChild(panel);

 var ALL_TR=(typeof TRAILS!=="undefined"&&Array.isArray(TRAILS))?TRAILS:[];
 var CAPS=(typeof CAPITULOS!=="undefined"&&Array.isArray(CAPITULOS))?CAPITULOS:ALL_TR.filter(function(t){return t.cap;});
 var LIST=CAPS.concat(ALL_TR.filter(function(t){return !t.cap;}));
 var modo=window.PERSIST_UI?LS.get("atlasBrModo","estudar"):"estudar";
 var ORDEM_ANTIGA={
  c1:["Primeiras concessões na Bahia","Primeira perfuração profunda em SP","Subsolo da União e Monteiro Lobato","CNP assume pesquisa e refino","Primeiro petróleo na Bahia","Nasce a Petrobras e o monopólio"],
  c2:["Parque estatal de refino","Formação técnica e Missão Link","Limites em terra e criação da OPEP","Carmópolis: maior campo terrestre","Guaricema: primeiro petróleo no mar"],
  c3:["Choque de 1973 e dependência externa","Garoupa abre a Bacia de Campos","Proálcool e contratos de risco","Braspetro descobre Majnoon no Iraque","Segundo choque e carro a álcool","Campos supera a produção baiana"],
  c4:["Albacora abre as águas profundas","Marlim e engenharia submarina própria","Urucu: óleo e gás na Amazônia","Gás em Santos e quebra do monopólio","Roncador chega às águas ultraprofundas"],
  c5:["Lei do Petróleo, ANP e concessões","GASBOL traz o gás da Bolívia","Naufrágio da P-36 muda a segurança","Espírito Santo, privadas e carro flex","Crise na Bolívia e aposta no GNL","P-50: autossuficiência em óleo bruto"],
  c6:["Tupi revela o Pré-Sal em Santos","Primeiros terminais de GNL e malha unificada","Cessão Onerosa, Búzios e capitalização","Regime de partilha e Fundo Social","Rota 1 e reinjeção do gás","Leilão de Mero e gás no Maranhão"],
  c7:["Lava Jato e queda do barril","Fim da operação única e paridade de preços","Venda dos gasodutos e Rota 2","Megaleilão de Búzios e avanço estrangeiro","Nova Lei do Gás e venda de refinarias","Independentes revitalizam campos maduros"],
  c8:["Óleo para a China e diesel da Rússia","Leilão de Pelotas no extremo sul","Rota 3 amplia escoamento do gás","Búzios lidera produção acima de 1 milhão bpd","Novos projetos de gás e conexão argentina","Poço Morpho abre a Foz do Amazonas"]
 };
 function trilha(id){return ALL_TR.find(function(t){return t.id===id;})||CAPS.find(function(t){return t.id===id;});}
 function chavePasso(t,i){var s=t&&t.s[i];return s?s.y+"|"+s.t:null;}
 function achaIdx(t,k,titulo){
  for(var j=0;j<t.s.length;j++){if(k?chavePasso(t,j)===k:t.s[j].t===titulo)return j;}
  return -1;
 }
 function prog(){
  var P=LS.get("atlasBrCap",{});
  Object.keys(P).forEach(function(id){
   var o=P[id],t=trilha(id);if(!o||!t)return;
   var j=-1;
   if(o.k)j=achaIdx(t,o.k);
   else if(o.i!=null&&ORDEM_ANTIGA[id]&&ORDEM_ANTIGA[id][o.i])j=achaIdx(t,null,ORDEM_ANTIGA[id][o.i]);
   if(j>=0)o.i=j;
  });
  return P;
 }
 function salva(id,i,ok){var P=prog(),o=P[id]||{},t=trilha(id);o.i=Math.max(o.i||0,i);o.k=chavePasso(t,o.i);o.n=(t||{s:[]}).s.length;if(ok)o.ok=1;o.u=Date.now();P[id]=o;LS.set("atlasBrCap",P);}
 function rotulo(t){var k=CAPS.indexOf(t);return k>=0?"Cap. "+(k+1):"Tema";}
 function irmaos(t){return LIST.filter(function(x){return !!x.cap===!!t.cap;});}

 function setModo(m,silencioso){
  modo=m;LS.set("atlasBrModo",m);
  document.body.classList.toggle("estudar",m==="estudar");document.body.classList.toggle("explorar",m==="explorar");
  seg.querySelectorAll("button").forEach(function(b){var on=b.dataset.m===m;b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on));});
  if(m==="explorar"){
   if(TRL){var st=TRL.T.s[Math.max(0,TRL.i)];trEnd();if(st)setYear(st.y);}
    panel.hidden=true;
    var sb=$('#views button[data-v="simples"]'),gb=$('#views button[data-v="geral"]');
    if(sb&&gb&&sb.classList.contains("on"))gb.click();
    if(typeof applyChartMode==="function"&&$("#chartMode").value==="off")applyChartMode("below");
  }else if(!TRL){desenha();panel.hidden=false;if(!silencioso&&!document.body.classList.contains("ws3")&&typeof applyChartMode==="function"&&$("#chartMode").value!=="off")applyChartMode("off");}
  syncStudyArrows();
 }
 seg.addEventListener("click",function(e){var b=e.target.closest("button[data-m]");if(b)setModo(b.dataset.m);});

 function item(t){
  var P=prog()[t.id]||{},n=t.s.length,st=P.ok?'<span class="mok" title="Concluído">✓</span>':(P.i!=null?'<span class="mpr">'+(P.i+1)+"/"+n+"</span>":'<span class="mpr">'+n+" passos</span>");
  return '<button type="button" class="mci'+(P.ok?" ok":"")+'" data-cap="'+t.id+'"><span class="mct"><b>'+(t.cap?(CAPS.indexOf(t)+1)+" · ":"")+esc(t.t)+"</b><small>"+esc(t.sub)+"</small></span>"+st+"</button>";
 }
 function desenha(){
  var P=prog(),ult=null;
  Object.keys(P).forEach(function(k){var o=P[k];if(!o.ok&&(!ult||o.u>P[ult].u))ult=k;});
  var tu=ult&&trilha(ult);
  var feitos=CAPS.filter(function(c){return (P[c.id]||{}).ok;}).length;
  var temas=ALL_TR.filter(function(t){return !t.cap;});
  panel.innerHTML='<div class="mch"><h3>Estudar</h3><span class="small">'+feitos+" de "+CAPS.length+" capítulos concluídos</span></div>"+
   '<p class="mcl">Oito capítulos e quatro trilhas: em cada passo o mapa vai ao ano e ao lugar certos e mostra só o que importa.</p>'+
   (tu?'<button type="button" class="mcont" data-cap="'+tu.id+'" data-go="'+Math.min(P[ult].i,tu.s.length-1)+'">Continuar: <b>'+esc(rotulo(tu))+" · "+esc(tu.t)+"</b> <small>passo "+(Math.min(P[ult].i,tu.s.length-1)+1)+" de "+tu.s.length+"</small></button>":"")+
   '<h4>A história, em ordem</h4><div class="mcg">'+CAPS.map(item).join("")+"</div>"+
   (temas.length?'<h4>Temas que atravessam as eras</h4><div class="mcg">'+temas.map(item).join("")+"</div>":"")+
   '<p class="mcl small">Para ver todas as camadas, gráficos e eventos de cada ano, use <button type="button" class="mlink" data-m="explorar">Explorar</button>.</p>';
 }
 panel.addEventListener("click",function(e){
  var b=e.target.closest("[data-cap]");
  if(b){abre(b.dataset.cap,b.dataset.go?+b.dataset.go:0);return;}
  var m=e.target.closest("[data-m]");if(m)setModo(m.dataset.m);
 });
 function abre(id,i){
  var T=trilha(id);if(!T)return;
  if(modo!=="estudar")setModo("estudar",true);
  panel.hidden=true;trStart(id,i||0);
 }

 function syncStudyArrows(){
  var on=document.body.classList.contains("estudar")&&typeof TRL!=="undefined"&&!!TRL;
  nav.hidden=true;
  var ep=$("#eraPrev"),evp=$("#evPrev"),evn=$("#evNext"),en=$("#eraNext"),gt=$("#goToday");
  if(!ep||!evp||!evn||!en)return;
  if(!on){
   if(gt)gt.hidden=false;
   evp.disabled=false;evp.title="Evento anterior (tecla ←)";evp.setAttribute("aria-label","Evento anterior");
   evn.title="Próximo evento (tecla →)";evn.setAttribute("aria-label","Próximo evento");
   if(typeof eraBtns==="function")eraBtns();
   return;
  }
  var T=TRL.T,L=irmaos(T),k=L.indexOf(T),n=T.s.length,ehCap=!!T.cap;
  if(gt)gt.hidden=true;
  ep.disabled=k<=0;
  ep.title=k>0?(ehCap?"Capítulo anterior: ":"Tema anterior: ")+L[k-1].t+" (Shift + ←)":(ehCap?"Já no primeiro capítulo":"Já no primeiro tema");
  ep.setAttribute("aria-label",ehCap?"Capítulo anterior":"Tema anterior");
  evp.disabled=TRL.i<=0;
  evp.title=TRL.i>0?"Parada anterior (tecla ←)":"Já na primeira parada";
  evp.setAttribute("aria-label","Parada anterior");
  evn.disabled=TRL.i>=n-1;
  evn.title=TRL.i<n-1?"Próxima parada (tecla →)":"Já na última parada";
  evn.setAttribute("aria-label","Próxima parada");
  en.disabled=k>=L.length-1;
  en.title=k<L.length-1?(ehCap?"Próximo capítulo: ":"Próximo tema: ")+L[k+1].t+" (Shift + →)":(ehCap?"Já no último capítulo":"Já no último tema");
  en.setAttribute("aria-label",ehCap?"Próximo capítulo":"Próximo tema");
 }
 window.__atlasStudyNav={
  active:function(){return document.body.classList.contains("estudar")&&typeof TRL!=="undefined"&&!!TRL;},
  step:function(d){if(!TRL)return;trGo(TRL.i+d);},
  chap:function(d){if(!TRL)return;var L=irmaos(TRL.T),k=L.indexOf(TRL.T)+d;if(L[k])abre(L[k].id,0);},
  sync:syncStudyArrows
 };
 function navega(){syncStudyArrows();}

 // ---------- 3. ganchos no motor das trilhas ----------
 var trail=$("#trail"),visto=null;
 function aposPasso(){
  if(!TRL||TRL.i<0)return;var T=TRL.T,i=TRL.i,n=T.s.length,st=T.s[i],key=T.id+":"+i;
  if(trail.dataset.stepKey===key&&visto&&visto.id===T.id&&visto.i===i)return;
  trail.dataset.stepKey=key;
  visto={id:T.id,i:i,n:n};salva(T.id,i,false);
  var h3=trail.querySelector("h3");
  if(i===0&&T.ideia&&h3&&!trail.querySelector(".mideia")){var d=document.createElement("div");d.className="mideia";d.innerHTML="<b>Ideia central</b>"+md(T.ideia);h3.parentNode.insertBefore(d,h3);}
  if(i===n-1&&!trail.querySelector(".mqnext")){
   var trn=trail.querySelector(".trn"),L=irmaos(T),k=L.indexOf(T);
   if(trn&&L[k+1]){var nx=document.createElement("button");nx.type="button";nx.className="mqnext";nx.dataset.next=L[k+1].id;nx.textContent=(T.cap?"Próximo capítulo: ":"Próximo tema: ")+L[k+1].t+" ▶";trn.appendChild(nx);}
  }
  var sx=trail.querySelector("[data-tx]");if(sx){sx.textContent="Capítulos";sx.title="Voltar à lista de capítulos (Esc)";}
  if(T.cap&&!document.body.classList.contains("ws3")&&typeof applyChartMode==="function"){
   var off=$("#chartMode").value==="off";
   if(st.ch&&off)applyChartMode("below");else if(!st.ch&&!off)applyChartMode("off");
  }
  navega();emiteHash("#"+T.id+"-"+(i+1));
 }
 document.addEventListener("atlas:trail-step",aposPasso);
 document.addEventListener("atlas:trail-end",function(){
  trail.dataset.stepKey="";
  if(visto&&visto.i===visto.n-1)salva(visto.id,visto.i,true);
  var estava=!!visto;visto=null;nav.hidden=true;if(estava)emiteHash("");
  if(modo==="estudar"){desenha();panel.hidden=false;}
  syncStudyArrows();
 });
 $("#trail").addEventListener("click",function(e){
  var nx=e.target.closest(".mqnext");
  if(nx&&TRL){salva(TRL.T.id,TRL.i,true);abre(nx.dataset.next,0);}
 });

 function emiteHash(h){
  if(ignoraHash)return;
  try{var u=h||(location.pathname+location.search);if(h!==location.hash)history.replaceState(null,"",u);}catch(e){}
  try{if(window.parent!==window)window.parent.postMessage({atlas:"hash",h:h},location.origin);}catch(e){}
 }
 var ignoraHash=false;
 function irHash(h){
  var m=/^#([\w-]+)-(\d+)$/.exec(h||"");
  var T=m&&trilha(m[1]);
  if(T){var i=Math.max(0,Math.min(T.s.length-1,+m[2]-1));if(TRL&&TRL.T===T&&TRL.i===i)return;ignoraHash=true;try{abre(T.id,i);}finally{ignoraHash=false;}}
  else if(TRL&&!h){ignoraHash=true;try{trEnd();}finally{ignoraHash=false;}}
 }
 window.addEventListener("message",function(e){
  if(e.origin!==location.origin||!e.data||e.data.atlas!=="goto")return;
  irHash(e.data.h||"");
 });
 window.addEventListener("hashchange",function(){irHash(location.hash||"");});
 if(/^#[\w-]+-\d+$/.test(location.hash)){
  var h0=location.hash,tent=0;
  (function tenta(){if(typeof trStart==="function"&&typeof TRL!=="undefined"){irHash(h0);}else if(tent++<40)setTimeout(tenta,250);})();
 }

 setModo(modo,true);
})();

/* ===================================================================================
   Todas as janelas suspensas: arrastar pela barra de cima, redimensionar pelo canto inferior direito.
   =================================================================================== */
(function(){
 "use strict";
 if(!window.matchMedia("(min-width:701px)").matches)return;
 var IDS=["trade","rcol","info","mapPanel","lineLeg","trail","mcap","ana","popHelp","popSrc"];
 var BARRA=28;
 var INTER="button,a,input,select,textarea,label,summary,[contenteditable],.srcb,[data-c],[data-cap]";
 function chave(el){return "atlasBrWin:"+el.id;}
 function dockedWs3(el){return document.body.classList.contains("ws3")&&el&&el.id!=="popHelp"&&el.id!=="popSrc";}
 function ler(el){if(!window.PERSIST_UI||dockedWs3(el))return null;try{return JSON.parse(localStorage.getItem(chave(el))||"null");}catch(e){return null;}}
 function gravar(el){
  if(dockedWs3(el))return;
  var o={};["left","top","width","height"].forEach(function(k){if(el.style[k])o[k[0]]=parseFloat(el.style[k]);});
  try{if(Object.keys(o).length)localStorage.setItem(chave(el),JSON.stringify(o));}catch(e){}
 }
 function solto(el){el.style.right="auto";el.style.bottom="auto";el.style.transform="none";}
 function limitar(el){
  if(dockedWs3(el)||!el.style.left||el.hidden||!el.offsetWidth)return;
  var r=el.getBoundingClientRect(),dx=0,dy=0,X0=0,Y0=0,W=innerWidth,H=innerHeight,pa=el.offsetParent;
  if(pa&&pa!==document.body&&pa.offsetHeight>200){var q=pa.getBoundingClientRect();X0=Math.max(0,q.left);Y0=Math.max(0,q.top);W=Math.min(W,q.right);H=Math.min(H,q.bottom);}
  if(r.right>W)dx=W-r.right;if(r.left+dx<X0)dx=X0-r.left;
  if(r.bottom>H)dy=H-r.bottom;if(r.top+dy<Y0)dy=Y0-r.top;
  if(dx||dy){el.style.left=(parseFloat(el.style.left)+dx)+"px";el.style.top=(parseFloat(el.style.top)+dy)+"px";}
 }
 function padrao(el){try{localStorage.removeItem(chave(el));}catch(e){}["left","top","right","bottom","width","height","transform","maxHeight","maxWidth"].forEach(function(k){el.style[k]="";});if(el.id==="trade"&&typeof placeTrade==="function")requestAnimationFrame(placeTrade);}
 function naBarra(el,e){
  if(e.target.closest(INTER))return false;
  var r=el.getBoundingClientRect();return e.clientY-r.top<=BARRA;
 }
 function prepara(el){
  if(!el||el.dataset.mwin)return;el.dataset.mwin="1";el.classList.add("mwin");
  var o=ler(el);
  if(o){if(o.w){el.style.width=o.w+"px";el.style.maxWidth="none";}if(o.h){el.style.height=o.h+"px";el.style.maxHeight="none";}
   if(o.l!=null){el.style.left=o.l+"px";el.style.top=o.t+"px";solto(el);}}
  var dr=null;
  el.addEventListener("pointermove",function(e){if(!dr)el.classList.toggle("mwin-alca",!dockedWs3(el)&&naBarra(el,e));});
  el.addEventListener("pointerleave",function(){if(!dr)el.classList.remove("mwin-alca");});
  el.addEventListener("pointerdown",function(e){
   if(dockedWs3(el))return;
   var rr=el.getBoundingClientRect();
   if(e.button===0&&rr.right-e.clientX<20&&rr.bottom-e.clientY<20){
    el.style.width=rr.width+"px";el.style.height=rr.height+"px";el.style.maxWidth=el.style.maxHeight="none";return;}
   if(e.button!==0||!naBarra(el,e))return;
   var r=el.getBoundingClientRect(),pa=el.offsetParent||document.body,pr=pa.getBoundingClientRect();
   var l=r.left-pr.left+pa.scrollLeft-(parseFloat(getComputedStyle(el).marginLeft)||0),t=r.top-pr.top+pa.scrollTop-(parseFloat(getComputedStyle(el).marginTop)||0);
   el.style.left=l+"px";el.style.top=t+"px";solto(el);
   dr={x:e.clientX,y:e.clientY,l:l,t:t};
   el.setPointerCapture(e.pointerId);el.classList.add("arrastando");e.preventDefault();
  });
  el.addEventListener("pointermove",function(e){
   if(!dr)return;
   el.style.left=(dr.l+e.clientX-dr.x)+"px";el.style.top=(dr.t+e.clientY-dr.y)+"px";limitar(el);
  });
  function solta(){if(!dr)return;dr=null;el.classList.remove("arrastando");gravar(el);}
  el.addEventListener("pointerup",solta);el.addEventListener("pointercancel",solta);
  el.addEventListener("dblclick",function(e){if(naBarra(el,e)){padrao(el);e.preventDefault();}});
  var reap=false;new MutationObserver(function(){
   if(reap||dr)return;var o=ler(el);if(!o)return;reap=true;
   if(o.l!=null&&(el.style.left!==o.l+"px"||el.style.top!==o.t+"px"||el.style.right!=="auto"||el.style.bottom!=="auto")){el.style.left=o.l+"px";el.style.top=o.t+"px";solto(el);}
   if(o.w&&el.style.width!==o.w+"px")el.style.width=o.w+"px";
   if(o.h&&el.style.height!==o.h+"px")el.style.height=o.h+"px";
   if((o.h||o.l!=null)&&el.style.maxHeight&&el.style.maxHeight!=="none")el.style.maxHeight="none";
   reap=false;}).observe(el,{attributes:true,attributeFilter:["style"]});
  if(window.ResizeObserver){var t0;new ResizeObserver(function(){
   clearTimeout(t0);t0=setTimeout(function(){if(!dr&&el.style.width){limitar(el);gravar(el);}},300);}).observe(el);}
 }
 IDS.forEach(function(id){prepara(document.getElementById(id));});
 new MutationObserver(function(){IDS.forEach(function(id){var el=document.getElementById(id);if(el&&!el.dataset.mwin)prepara(el);});})
  .observe(document.body,{childList:true,subtree:true});
 addEventListener("resize",function(){IDS.forEach(function(id){var el=document.getElementById(id);if(el)limitar(el);});});
})();

/* ===================================================================================
   Gráfico flutuante (#chartSec com body.chart-float)
   =================================================================================== */
(function(){
 "use strict";
 if(!window.matchMedia("(min-width:701px)").matches)return;
 var el=document.getElementById("chartSec");if(!el)return;
 var K="atlasBrWin:chartSec",PROPS=["left","top","right","bottom","width","height"];
 var INTER="button,a,input,select,textarea,label,summary,[contenteditable],.srcb,.gl,.seg";
 function flutua(){return !document.body.classList.contains("ws3")&&document.body.classList.contains("chart-float")&&!el.hidden;}
 function ler(){if(!window.PERSIST_UI)return null;try{return JSON.parse(localStorage.getItem(K)||"null");}catch(e){return null;}}
 function gravar(){var o={};["left","top","width","height"].forEach(function(k){if(el.style[k])o[k[0]]=parseFloat(el.style[k]);});
  try{if(Object.keys(o).length)localStorage.setItem(K,JSON.stringify(o));}catch(e){}}
 function limpa(){PROPS.forEach(function(k){el.style[k]="";});}
 function limitar(){
  if(!flutua()||!el.style.left)return;var r=el.getBoundingClientRect(),dx=0,dy=0;
  if(r.right>innerWidth)dx=innerWidth-r.right;if(r.left+dx<0)dx=-r.left;
  if(r.bottom>innerHeight)dy=innerHeight-r.bottom;if(r.top+dy<0)dy=-r.top;
  if(dx||dy){el.style.left=(parseFloat(el.style.left)+dx)+"px";el.style.top=(parseFloat(el.style.top)+dy)+"px";}}
 function aplica(){
  if(!flutua()){limpa();return;}
  var o=ler();if(!o)return;
  if(o.w)el.style.width=o.w+"px";if(o.h)el.style.height=o.h+"px";
  if(o.l!=null){el.style.left=o.l+"px";el.style.top=o.t+"px";el.style.right="auto";el.style.bottom="auto";}
  requestAnimationFrame(limitar);}
 function naBarra(e){
  if(!flutua()||e.target.closest(INTER))return false;
  var h=el.querySelector(".chead"),r=el.getBoundingClientRect(),hb=h?h.getBoundingClientRect().bottom:r.top+28;
  return e.clientY<=Math.max(hb,r.top+14);}
 var dr=null;
 el.addEventListener("pointermove",function(e){if(!dr)el.classList.toggle("cf-alca",naBarra(e));});
 el.addEventListener("pointerleave",function(){if(!dr)el.classList.remove("cf-alca");});
 el.addEventListener("pointerdown",function(e){
  if(e.button!==0||!naBarra(e))return;
  var r=el.getBoundingClientRect();
  el.style.left=r.left+"px";el.style.top=r.top+"px";el.style.right="auto";el.style.bottom="auto";
  dr={x:e.clientX,y:e.clientY,l:r.left,t:r.top};
  el.setPointerCapture(e.pointerId);el.classList.add("arrastando");e.preventDefault();});
 el.addEventListener("pointermove",function(e){if(!dr)return;
  el.style.left=(dr.l+e.clientX-dr.x)+"px";el.style.top=(dr.t+e.clientY-dr.y)+"px";limitar();});
 function solta(){if(!dr)return;dr=null;el.classList.remove("arrastando");gravar();}
 el.addEventListener("pointerup",solta);el.addEventListener("pointercancel",solta);
 el.addEventListener("dblclick",function(e){if(naBarra(e)){try{localStorage.removeItem(K);}catch(x){}limpa();e.preventDefault();}});
 if(window.ResizeObserver){var t0;new ResizeObserver(function(){clearTimeout(t0);
  t0=setTimeout(function(){if(!dr&&flutua()&&el.style.width){limitar();gravar();}},300);}).observe(el);}
 var ant=null;new MutationObserver(function(){var f=flutua();if(f!==ant){ant=f;aplica();}})
  .observe(document.body,{attributes:true,attributeFilter:["class"]});
 new MutationObserver(function(){var f=flutua();if(f!==ant){ant=f;aplica();}}).observe(el,{attributes:true,attributeFilter:["hidden"]});
 ant=flutua();aplica();
 addEventListener("resize",limitar);
})();

/* Link para a página de auditoria dos dados (dados.html), no topo do painel Fontes */
(function(){var p=document.getElementById("popSrc");if(!p||p.querySelector(".lnkDados"))return;
 var d=document.createElement("p");d.className="lnkDados";
 d.innerHTML='<b>Todos os números, ano a ano:</b> <a href="dados.html" target="_blank" rel="noopener">abrir a tabela de dados com as fontes</a> (mesmos dados do atlas, com o que é valor lançado, interpolado ou estimado).';
 var h=p.firstElementChild;if(h&&/^H\d$/.test(h.tagName))h.insertAdjacentElement("afterend",d);else p.insertBefore(d,p.firstChild);})();
