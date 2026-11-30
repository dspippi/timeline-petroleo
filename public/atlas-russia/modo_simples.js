/* modo_simples.js — visão "Simples": abre o atlas com menos camadas.
   Arquivo separado do index.html de propósito (a timeline original não é editada aqui).
   Só mexe nos controles que já existem (caixas e listas do painel "Mapa") e dispara o evento "change" deles. */
(function(){
 "use strict";
 var $=function(s){return document.querySelector(s);};
 // O que fica ligado na visão Simples (também a abertura do primeiro acesso): países, bacias, dutos (gás e petróleo) e rotas marítimas, com os nomes dos países ao passar o mouse.
 // Campos e gráfico de séries ficam desligados (voltam pelo painel Mapa e pelo botão do gráfico).
 var ON=["lPip","lCtry","lFlow","lMove","lCtryHov","lBas","lSea"];
 var OFF=["lFld","lReg","lHub","lTrade","lTv","lRel","lNames","lOps","lFsz","lPname","bLine","lPlan"];
 var SEL={bd:"auto",lExp:"off",lCity:"off"};
 function setBox(id,v){var e=$("#"+id);if(e&&e.checked!==v){e.checked=v;e.dispatchEvent(new Event("change",{bubbles:true}));}}
 function setSel(id,v){var e=$("#"+id);if(e&&e.value!==v&&[].some.call(e.options||[],function(o){return o.value===v;})){e.value=v;e.dispatchEvent(new Event("change",{bubbles:true}));}}
 function apply(){
  ON.forEach(function(k){setBox(k,true);});
  OFF.forEach(function(k){setBox(k,false);});
  for(var k in SEL)setSel(k,SEL[k]);
  var p=document.querySelector('#prod button[data-p="a"]');if(p)p.click();
  setSel("chartMode","off");
  setFimp(true);
  mark(true);
 }
 function mark(on){var b=$('#views button[data-v="simples"]');if(b)b.classList.toggle("on",on);}

 // ---------- filtro de importância dos campos ----------
 // Campos com imp 2 (média) ou 3 (baixa) em data.js somem do MAPA quando o filtro está ligado.
 // A produção deles continua somada em todos os gráficos e totais (o filtro só mexe no desenho).
 var KFI="atlasCamposPrinc",fimp=null;
 function setFimp(on){if(!fimp)return;fimp.checked=on;try{localStorage.setItem(KFI,on?"1":"0");}catch(e){}
  var f=$("#lFld");if(f)f.dispatchEvent(new Event("change",{bubbles:true}));}
 (function(){
  var fld=$("#lFld"),row=fld&&fld.closest("label");if(!row)return;
  var lab=document.createElement("label");lab.className="opt";
  lab.title="Esconde do mapa os campos de importância média e baixa. A produção deles continua nos gráficos e totais.";
  lab.innerHTML='<input type="checkbox" id="lFimp"> <span>Só campos principais <span class="small mut">· os demais seguem somados na produção</span></span>';
  row.insertAdjacentElement("afterend",lab);fimp=lab.querySelector("input");
  var v=null;try{v=localStorage.getItem(KFI);}catch(e){}
  fimp.checked=v!=="0";// ligado por padrão
  fimp.addEventListener("change",function(){setFimp(fimp.checked);});
  function hook(){var C=window.__mlCtx;if(!C||!C.fieldVisible)return false;if(C.__fimp)return true;var orig=C.fieldVisible;
   C.fieldVisible=function(d,Y){if(fimp.checked&&d.imp>=2){var s=C.getSel&&C.getSel();if(!(s&&s.k==="f"&&s.d===d))return false;}return orig(d,Y);};
   C.__fimp=1;return true;}
  if(!hook()){var n=0,t=setInterval(function(){if(hook()){clearInterval(t);var C=window.__mlCtx;if(C.setYear&&C.getYear)C.setYear(C.getYear());}else if(++n>100)clearInterval(t);},100);}
 })();

 var views=$("#views");if(!views)return;
 var btn=document.createElement("button");btn.type="button";btn.dataset.v="simples";btn.textContent="Simples";
 btn.title="Países, bacias, dutos e rotas marítimas: a abertura enxuta";
 views.insertBefore(btn,views.firstChild);
 btn.addEventListener("click",apply);
 // a visão Simples é sempre a abertura: as camadas salvas na visita anterior são ignoradas
 apply();

 // ---------- painel de eventos como janela: arrasta pelo título, redimensiona pelo canto ----------
 var era=$("#era"),KEY="atlasEraBox",desk=function(){return window.matchMedia("(min-width:701px)").matches;};
 if(!era)return;
 function lerBox(){try{return JSON.parse(localStorage.getItem(KEY)||"null");}catch(e){return null;}}
 function gravar(){
  if(!desk())return;var o={};
  if(era.style.left){o.l=parseFloat(era.style.left);o.t=parseFloat(era.style.top);}
  if(era.style.width){o.w=parseFloat(era.style.width);}
  if(era.style.height){o.h=parseFloat(era.style.height);}
  try{if(Object.keys(o).length)localStorage.setItem(KEY,JSON.stringify(o));}catch(e){}
 }
 function limitar(){ // mantém a janela dentro do mapa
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
 era.addEventListener("dblclick",function(e){ // duplo clique no título: volta ao tamanho e à posição originais
  var t=era.querySelector(":scope>b");if(!t)return;var r=t.getBoundingClientRect();
  if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)padrao();
 });
 if(window.ResizeObserver){var t0;new ResizeObserver(function(){clearTimeout(t0);t0=setTimeout(function(){if(!dr){limitar();gravar();}},250);}).observe(era);}
 window.addEventListener("resize",function(){limitar();});
 restaurar();

 // ---------- trilhas: camadas relevantes e gráfico no período de interesse ----------
 // Ao iniciar uma trilha o atlas liga só as camadas listadas em TRAILS[i].L.on. Aqui a lista é completada
 // (movimento nos dutos, nomes de campos, dutos, nós e rotas usados pela trilha; cidades "todas")
 // e a janela do gráfico é fechada em torno do período de interesse de cada parada.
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
   if(!L.city&&t.id!=="opep")L.city="all";
   (t.s||[]).forEach(function(st){
    var c=st.ch;if(!c||!c.r||c.r[1]-c.r[0]<=45)return;
    var lo=st.y,hi=st.y;
    if(c.b){lo=Math.min(lo,c.b[0]);hi=Math.max(hi,c.b[1]);}
    (c.a||[]).forEach(function(a){lo=Math.min(lo,a[0]);hi=Math.max(hi,a[0]);});
    var pad=Math.max(8,Math.round((hi-lo)*0.25));lo-=pad;hi+=pad;
    lo=Math.max(lo,c.r[0]);hi=Math.min(hi,c.r[1]);
    if(hi-lo<30){var m=(hi+lo)/2;lo=Math.round(m-15);hi=Math.round(m+15);if(lo<c.r[0]){lo=c.r[0];hi=lo+30;}if(hi>c.r[1]){hi=c.r[1];lo=hi-30;}}
    c.r=[Math.round(lo),Math.round(hi)];
   });
  });
 }
  // o gráfico precisa estar visível durante a trilha (a visão Simples o esconde); ao sair, volta como estava
  (function(){
   var ligou=false,sel=$("#chartMode");
   // botão para voltar à escala completa (o duplo clique do gráfico faz o mesmo)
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
  // O original escreve os nomes na ponta direita do eixo, que fica esmaecida quando o gráfico é cortado no ano de interesse.
  // Aqui os nomes são redesenhados ao lado do cursor, na parte visível, e acompanham o ano.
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
      if(cx-4-t.getComputedTextLength()<esq+2){t.setAttribute("text-anchor","start");t.setAttribute("x",cx+4);} // sem espaço à esquerda: escreve à direita do cursor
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
   - Cabeçalho: título, ano, navegação, linha do tempo (com eras, anos e marcos), modo, filtros, busca e Fontes
     numa só faixa; filtros viram um botão; os botões do mapa vão para uma coluna no canto do mapa.
   - Estudar: lista de capítulos (as 10 eras e as 5 trilhas, ver capitulos.js), tocados pelo motor das trilhas,
     com "Ideia central" no primeiro passo e botão para o próximo capítulo no último. Progresso guardado no navegador.
   - Explorar: o atlas completo, como antes.
   =================================================================================== */
(function(){
 "use strict";
 var $=function(s){return document.querySelector(s);};
 if(!window.matchMedia("(min-width:701px)").matches)return; // celular: layout original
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
 // crédito do autor vai para o topo da janela Fontes
 var cred=top.querySelector(".cred"),src=$("#popSrc");
 if(cred&&src){var p=document.createElement("p");p.className="mcred";p.appendChild(cred);src.insertBefore(p,src.firstChild);}
 // botões do mapa: coluna no canto do mapa
 var zoom=$(".zoom");if(zoom){zoom.classList.add("mzoom");mapbox.appendChild(zoom);}
 // eventos do ano: legenda discreta no alto do mapa
 var ev=$("#evTxt");if(ev){ev.classList.add("mev");mapbox.appendChild(ev);}
 var evN=$("#evNext");if(evN){evN.textContent="▶";evN.setAttribute("aria-label","Próximo evento");}
 var play=$("#play");if(play){play.title="Narrar: a linha do tempo avança sozinha até hoje";}
 // filtros num botão com janela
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

 var LIST=TRAILS.filter(function(t){return t.cap;}).concat(TRAILS.filter(function(t){return !t.cap;}));
 var modo=LS.get("atlasModo","estudar");
 /* Progresso por passo, com chave estável (ano|título): reordenar passos não perde o que o leitor já viu.
    {id:{i:passo máximo visto, k:chave desse passo, n:total, ok:concluído}} */
 var ORDEM_ANTIGA={ // ordem dos passos antes de 30/11/2026, para migrar o progresso salvo só com o índice
  c5:["Hitler mira o Cáucaso","Começa o gás encanado","Reparações e Comecon","O Volga-Urais assume","O mundo se enche de óleo barato"],
  c6:["A maior bacia do país","Druzhba","O gás da Ásia Central","Gás por tubos","Petrodólares","O gás da Sibéria chega à Europa","O preço desaba"],
  c8:["A regra do Kremlin","A recuperação","Rotas novas, sem trânsito","O caso Yukos","O gás como arma","Campeões nacionais e a Geórgia"],
  c9:["O ESPO e a China","Sacalina: o primeiro GNL","Nord Stream: sem passar pela Ucrânia","Crimeia e sanções","OPEP+","Ártico e Power of Siberia"]};
 function trilha(id){return TRAILS.find(function(t){return t.id===id;});}
 function chavePasso(t,i){var s=t&&t.s[i];return s?s.y+"|"+s.t:null;}
 function achaIdx(t,k,titulo){
  for(var j=0;j<t.s.length;j++){if(k?chavePasso(t,j)===k:t.s[j].t===titulo)return j;}
  return -1;
 }
 function prog(){
  var P=LS.get("atlasCap",{});
  Object.keys(P).forEach(function(id){
   var o=P[id],t=trilha(id);if(!o||!t)return;
   var j=-1;
   if(o.k)j=achaIdx(t,o.k);
   else if(o.i!=null&&ORDEM_ANTIGA[id])j=achaIdx(t,null,ORDEM_ANTIGA[id][o.i]);
   if(j>=0)o.i=j;
  });
  return P;
 }
 function salva(id,i,ok){var P=prog(),o=P[id]||{},t=trilha(id);o.i=Math.max(o.i||0,i);o.k=chavePasso(t,o.i);o.n=(t||{s:[]}).s.length;if(ok)o.ok=1;o.u=Date.now();P[id]=o;LS.set("atlasCap",P);}
 function rotulo(t){var k=CAPITULOS.indexOf(t);return k>=0?"Cap. "+(k+1):"Tema";}
 function irmaos(t){return LIST.filter(function(x){return !!x.cap===!!t.cap;});}

 function setModo(m,silencioso){
  modo=m;LS.set("atlasModo",m);
  document.body.classList.toggle("estudar",m==="estudar");document.body.classList.toggle("explorar",m==="explorar");
  seg.querySelectorAll("button").forEach(function(b){var on=b.dataset.m===m;b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on));});
  if(m==="explorar"){
   if(TRL){var st=TRL.T.s[Math.max(0,TRL.i)];trEnd();if(st)setYear(st.y);}
    panel.hidden=true;
    var sb=$('#views button[data-v="simples"]'),gb=$('#views button[data-v="geral"]');
    if(sb&&gb&&sb.classList.contains("on"))gb.click();
    if(typeof applyChartMode==="function"&&$("#chartMode").value==="off")applyChartMode("below");
  }else if(!TRL){desenha();panel.hidden=false;if(!silencioso&&typeof applyChartMode==="function"&&$("#chartMode").value!=="off")applyChartMode("off");}
 }
 seg.addEventListener("click",function(e){var b=e.target.closest("button[data-m]");if(b)setModo(b.dataset.m);});

 function item(t){
  var P=prog()[t.id]||{},n=t.s.length,st=P.ok?'<span class="mok" title="Concluído">✓</span>':(P.i!=null?'<span class="mpr">'+(P.i+1)+"/"+n+"</span>":'<span class="mpr">'+n+" passos</span>");
  return '<button type="button" class="mci'+(P.ok?" ok":"")+'" data-cap="'+t.id+'"><span class="mct"><b>'+(t.cap?(CAPITULOS.indexOf(t)+1)+" · ":"")+esc(t.t)+"</b><small>"+esc(t.sub)+"</small></span>"+st+"</button>";
 }
 function desenha(){
  var P=prog(),ult=null;
  Object.keys(P).forEach(function(k){var o=P[k];if(!o.ok&&(!ult||o.u>P[ult].u))ult=k;});
  var tu=ult&&TRAILS.find(function(t){return t.id===ult;});
  var feitos=CAPITULOS.filter(function(c){return (P[c.id]||{}).ok;}).length;
  panel.innerHTML='<div class="mch"><h3>Estudar</h3><span class="small">'+feitos+" de "+CAPITULOS.length+" capítulos concluídos</span></div>"+
   '<p class="mcl">Cada capítulo tem de 5 a 7 passos: o mapa vai ao ano e ao lugar certos e mostra só o que importa.</p>'+
   (tu?'<button type="button" class="mcont" data-cap="'+tu.id+'" data-go="'+Math.min(P[ult].i,tu.s.length-1)+'">Continuar: <b>'+esc(rotulo(tu))+" · "+esc(tu.t)+"</b> <small>passo "+(Math.min(P[ult].i,tu.s.length-1)+1)+" de "+tu.s.length+"</small></button>":"")+
   '<h4>A história, em ordem</h4><div class="mcg">'+CAPITULOS.map(item).join("")+"</div>"+
   '<h4>Temas que atravessam as eras</h4><div class="mcg">'+TRAILS.filter(function(t){return !t.cap;}).map(item).join("")+"</div>"+
   '<p class="mcl small">Para ver todas as camadas, gráficos e eventos de cada ano, use <button type="button" class="mlink" data-m="explorar">Explorar</button>.</p>';
 }
 panel.addEventListener("click",function(e){
  var b=e.target.closest("[data-cap]");
  if(b){abre(b.dataset.cap,b.dataset.go?+b.dataset.go:0);return;}
  var m=e.target.closest("[data-m]");if(m)setModo(m.dataset.m);
 });
 function abre(id,i){
  var T=TRAILS.find(function(t){return t.id===id;});if(!T)return;
  if(modo!=="estudar")setModo("estudar",true);
  panel.hidden=true;trStart(id,i||0);
 }

 // navegação entre capítulos no cabeçalho, durante um capítulo
 function navega(){
  if(!TRL){nav.hidden=true;return;}
  var T=TRL.T,L=irmaos(T),k=L.indexOf(T);
  nav.hidden=false;
  nav.innerHTML='<button type="button" data-d="-1" '+(k>0?"":"disabled")+' aria-label="Capítulo anterior" title="Capítulo anterior">‹</button>'+
   '<button type="button" class="mcn" data-d="0" title="Voltar à lista de capítulos"><span>'+esc(rotulo(T))+" · </span><b>"+esc(T.t)+"</b></button>"+
   '<button type="button" data-d="1" '+(k<L.length-1?"":"disabled")+' aria-label="Próximo capítulo" title="Próximo capítulo">›</button>';
 }
 nav.addEventListener("click",function(e){
  var b=e.target.closest("button[data-d]");if(!b||!TRL)return;var d=+b.dataset.d;
  if(!d){trEnd();return;}
  var L=irmaos(TRL.T),k=L.indexOf(TRL.T)+d;if(L[k])abre(L[k].id,0);
 });

 // ---------- 3. ganchos no motor das trilhas ----------
 var trail=$("#trail"),visto=null; // visto = {id, i, n} do último passo mostrado
 function aposPasso(){
  if(!TRL||TRL.i<0)return;var T=TRL.T,i=TRL.i,n=T.s.length,st=T.s[i],key=T.id+":"+i;
  if(trail.dataset.stepKey===key&&visto&&visto.id===T.id&&visto.i===i)return; // já ajustado
  trail.dataset.stepKey=key;
  visto={id:T.id,i:i,n:n};salva(T.id,i,false);
  var h3=trail.querySelector("h3");
  if(i===0&&T.ideia&&h3&&!trail.querySelector(".mideia")){var d=document.createElement("div");d.className="mideia";d.innerHTML="<b>Ideia central</b>"+md(T.ideia);h3.parentNode.insertBefore(d,h3);}
  if(i===n-1&&!trail.querySelector(".mqnext")){ // último passo: botão para o próximo capítulo
   var trn=trail.querySelector(".trn"),L=irmaos(T),k=L.indexOf(T);
   if(trn&&L[k+1]){var nx=document.createElement("button");nx.type="button";nx.className="mqnext";nx.dataset.next=L[k+1].id;nx.textContent=(T.cap?"Próximo capítulo: ":"Próximo tema: ")+L[k+1].t+" ▶";trn.appendChild(nx);}
  }
  var sx=trail.querySelector("[data-tx]");if(sx){sx.textContent="Capítulos";sx.title="Voltar à lista de capítulos (Esc)";}
  if(T.cap&&typeof applyChartMode==="function"){ // capítulo: o gráfico só aparece nos passos que o usam
   var off=$("#chartMode").value==="off";
   if(st.ch&&off)applyChartMode("below");else if(!st.ch&&!off)applyChartMode("off");
  }
  navega();emiteHash("#"+T.id+"-"+(i+1));
 }
 document.addEventListener("atlas:trail-step",aposPasso);
 document.addEventListener("atlas:trail-end",function(){
  trail.dataset.stepKey="";
  if(visto&&visto.i===visto.n-1)salva(visto.id,visto.i,true); // saiu no último passo: capítulo concluído
  var estava=!!visto;visto=null;nav.hidden=true;if(estava)emiteHash("");
  if(modo==="estudar"){desenha();panel.hidden=false;}
 });
 $("#trail").addEventListener("click",function(e){
  var nx=e.target.closest(".mqnext");
  if(nx&&TRL){salva(TRL.T.id,TRL.i,true);abre(nx.dataset.next,0);}
 });

 /* Links diretos (#c3-2 = capítulo 3, passo 2; temas: #id-passo). O atlas atualiza o próprio endereço e avisa a página
    que o contém (postMessage); a página repassa o endereço de volta ao abrir e ao usar o botão Voltar. */
 function emiteHash(h){
  if(ignoraHash)return;
  try{var u=h||(location.pathname+location.search);if(h!==location.hash)history.replaceState(null,"",u);}catch(e){}
  try{if(window.parent!==window)window.parent.postMessage({atlas:"hash",h:h},location.origin);}catch(e){}
 }
 var ignoraHash=false;
 function irHash(h){
  var m=/^#([\w-]+)-(\d+)$/.exec(h||"");
  var T=m&&TRAILS.find(function(t){return t.id===m[1];});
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
   Posição e tamanho ficam no navegador (localStorage "atlasWin:<id>"); duplo clique na barra de cima restaura.
   A janela de eventos (#era) já tem esse comportamento no bloco acima. Só telas ≥ 701 px.
   =================================================================================== */
(function(){
 "use strict";
 if(!window.matchMedia("(min-width:701px)").matches)return;
 var IDS=["trade","rcol","info","mapPanel","lineLeg","trail","mcap","ana","popHelp","popSrc"];
 var BARRA=28; // altura da faixa de cima que serve de alça
 var INTER="button,a,input,select,textarea,label,summary,[contenteditable],.srcb,[data-c],[data-cap]";
 function chave(el){return "atlasWin:"+el.id;}
 function ler(el){try{return JSON.parse(localStorage.getItem(chave(el))||"null");}catch(e){return null;}}
 function gravar(el){
  var o={};["left","top","width","height"].forEach(function(k){if(el.style[k])o[k[0]]=parseFloat(el.style[k]);});
  try{if(Object.keys(o).length)localStorage.setItem(chave(el),JSON.stringify(o));}catch(e){}
 }
 function solto(el){el.style.right="auto";el.style.bottom="auto";el.style.transform="none";}
 function limitar(el){ // mantém a janela dentro da tela
  if(!el.style.left||el.hidden||!el.offsetWidth)return;
  // dentro do mapa, fica no mapa (não cobre o cabeçalho); nos menus do cabeçalho, fica na tela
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
  el.addEventListener("pointermove",function(e){if(!dr)el.classList.toggle("mwin-alca",naBarra(el,e));});
  el.addEventListener("pointerleave",function(){if(!dr)el.classList.remove("mwin-alca");});
  el.addEventListener("pointerdown",function(e){
   // canto de redimensionar: libera os limites de tamanho do CSS para a janela poder crescer
   var rr=el.getBoundingClientRect();
   if(e.button===0&&rr.right-e.clientX<20&&rr.bottom-e.clientY<20){
    el.style.width=rr.width+"px";el.style.height=rr.height+"px";el.style.maxWidth=el.style.maxHeight="none";return;}
   if(e.button!==0||!naBarra(el,e))return;
   var r=el.getBoundingClientRect(),pa=el.offsetParent||document.body,pr=pa.getBoundingClientRect();
   // posição atual em coordenadas do pai, para trocar right/bottom por left/top sem pular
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
  // outro código do atlas (ex.: placeTrade do comércio exterior) reposiciona alguns quadros sozinho;
  // se o usuário já escolheu lugar ou tamanho, a escolha dele prevalece
  var reap=false;new MutationObserver(function(){
   if(reap||dr)return;var o=ler(el);if(!o)return;reap=true;
   if(o.l!=null&&(el.style.left!==o.l+"px"||el.style.top!==o.t+"px"||el.style.right!=="auto"||el.style.bottom!=="auto")){el.style.left=o.l+"px";el.style.top=o.t+"px";solto(el);}
   if(o.w&&el.style.width!==o.w+"px")el.style.width=o.w+"px";
   if(o.h&&el.style.height!==o.h+"px")el.style.height=o.h+"px";
   if((o.h||o.l!=null)&&el.style.maxHeight&&el.style.maxHeight!=="none")el.style.maxHeight="none";
   reap=false;}).observe(el,{attributes:true,attributeFilter:["style"]});
  if(window.ResizeObserver){var t0,w0=null;new ResizeObserver(function(){
   // só grava quando o tamanho veio do usuário (a alça de redimensionar escreve width/height inline)
   clearTimeout(t0);t0=setTimeout(function(){if(!dr&&el.style.width){limitar(el);gravar(el);}},300);}).observe(el);}
 }
 IDS.forEach(function(id){prepara(document.getElementById(id));});
 // janelas criadas depois (lista de capítulos, painel da trilha) entram quando aparecem
 new MutationObserver(function(){IDS.forEach(function(id){var el=document.getElementById(id);if(el&&!el.dataset.mwin)prepara(el);});})
  .observe(document.body,{childList:true,subtree:true});
 addEventListener("resize",function(){IDS.forEach(function(id){var el=document.getElementById(id);if(el)limitar(el);});});
})();

/* ===================================================================================
   Gráfico flutuante (#chartSec com body.chart-float): mesmo comportamento das outras janelas.
   Arrastar pela faixa de cima (a barra de botões, fora dos controles), redimensionar pelo canto
   inferior direito, posição e tamanho em localStorage "atlasWin:chartSec", duplo clique na faixa restaura.
   Só vale enquanto flutua: ao encaixar abaixo do mapa, o estilo inline é limpo. Só telas ≥ 701 px.
   =================================================================================== */
(function(){
 "use strict";
 if(!window.matchMedia("(min-width:701px)").matches)return;
 var el=document.getElementById("chartSec");if(!el)return;
 var K="atlasWin:chartSec",PROPS=["left","top","right","bottom","width","height"];
 var INTER="button,a,input,select,textarea,label,summary,[contenteditable],.srcb,.gl,.seg";
 function flutua(){return document.body.classList.contains("chart-float")&&!el.hidden;}
 function ler(){try{return JSON.parse(localStorage.getItem(K)||"null");}catch(e){return null;}}
 function gravar(){var o={};["left","top","width","height"].forEach(function(k){if(el.style[k])o[k[0]]=parseFloat(el.style[k]);});
  try{if(Object.keys(o).length)localStorage.setItem(K,JSON.stringify(o));}catch(e){}}
 function limpa(){PROPS.forEach(function(k){el.style[k]="";});}
 function limitar(){ // não deixa o gráfico sair da tela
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
 // o canto nativo (resize:both) escreve width/height inline; grava quando o usuário redimensiona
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

/* Gráfico em tabela (acessibilidade): botão "Tabela" na barra do gráfico; mostra os valores do modo Séries
   (petróleo em kbpd, gás em Mm³/d, Brent e câmbio) do período visível. Nos outros modos, remete aos dados completos. */
(function(){
 var bar=document.getElementById("chartFloatBtn");if(!bar||document.getElementById("chartTabBtn"))return;
 var btn=document.createElement("button");btn.id="chartTabBtn";btn.className="tb";btn.type="button";btn.textContent="Tabela";
 btn.title="Ver os dados do gráfico em tabela";btn.setAttribute("aria-haspopup","dialog");
 bar.parentNode.insertBefore(btn,bar);
 var box=document.createElement("div");box.id="chartTab";box.hidden=true;box.setAttribute("role","dialog");box.setAttribute("aria-label","Dados do gráfico em tabela");
 document.body.appendChild(box);
 function fmt(v,d){return v==null?"–":v.toLocaleString("pt-BR",{maximumFractionDigits:d});}
 function monta(){
  var h='<div class="ctb"><b>Dados do gráfico</b><button type="button" class="ctx" aria-label="Fechar a tabela">✕</button></div>';
  var A=window.ATLAS_CH;
  if(!A){return;}
  if(A.modo()!==""){
   h+='<p class="small">A tabela cobre o modo Séries. Para os outros modos, veja <a href="dados.html" target="_blank" rel="noopener">todos os números, ano a ano</a>.</p>';
  }else{
   var ft=A.fromTo(),a=Math.round(ft[0]),b=Math.round(ft[1]),passo=(b-a)>40?5:(b-a)>15?2:1,anos=[];
   for(var y=a;y<=b;y+=passo)anos.push(y);if(anos[anos.length-1]!==b)anos.push(b);
   var cols=[["Petróleo (kbpd)",OIL,A.KO,0],["Gás (Mm³/d)",GAS,A.KG,0],["Brent (US$/barril)",PRICE,1,1],["Câmbio (₽/US$)",FX,1,2]];
   h+='<table><caption class="sr-only">Valores a cada '+passo+(passo>1?" anos":" ano")+', de '+a+' a '+b+'</caption><thead><tr><th scope="col">Ano</th>'+cols.map(function(c){return '<th scope="col">'+c[0]+"</th>";}).join("")+"</tr></thead><tbody>";
   anos.forEach(function(y){h+='<tr><th scope="row">'+y+"</th>"+cols.map(function(c){var r=null;try{r=A.interp(c[1],y);}catch(e){}return "<td>"+fmt(r?r.v*c[2]:null,c[3])+"</td>";}).join("")+"</tr>";});
   h+="</tbody></table>";
  }
  box.innerHTML=h;
 }
 function abre(){monta();box.hidden=false;btn.setAttribute("aria-expanded","true");var x=box.querySelector(".ctx");if(x)x.focus();}
 function fecha(){box.hidden=true;btn.setAttribute("aria-expanded","false");btn.focus();}
 btn.addEventListener("click",function(){box.hidden?abre():fecha();});
 box.addEventListener("click",function(e){if(e.target.closest(".ctx"))fecha();});
 document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!box.hidden)fecha();});
})();
