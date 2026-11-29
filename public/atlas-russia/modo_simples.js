/* modo_simples.js — visão "Simples": abre o atlas com menos camadas.
   Arquivo separado do index.html de propósito (a timeline original não é editada aqui).
   Só mexe nos controles que já existem (caixas e listas do painel "Mapa") e dispara o evento "change" deles. */
(function(){
 "use strict";
 var $=function(s){return document.querySelector(s);};
 // O que fica ligado na visão Simples: dutos, bacias, rotas marítimas e GNL e fluxo dos dutos.
 // Campos, colunas de produção e gráfico de séries ficam desligados (voltam pelo painel Mapa e pelo botão do gráfico).
 var ON=["lPip","lPlan","lSea","lBas","lCtry","lFlow","lMove","lCtryHov"];
 var OFF=["lFld","lBcol","lReg","lHub","lTrade","lTv","lRel","lNames","lOps","lFsz","lPname","bLine"];
 var SEL={bd:"auto",lExp:"off",lCity:"off"};
 function setBox(id,v){var e=$("#"+id);if(e&&e.checked!==v){e.checked=v;e.dispatchEvent(new Event("change",{bubbles:true}));}}
 function setSel(id,v){var e=$("#"+id);if(e&&e.value!==v&&[].some.call(e.options||[],function(o){return o.value===v;})){e.value=v;e.dispatchEvent(new Event("change",{bubbles:true}));}}
 function apply(){
  ON.forEach(function(k){setBox(k,true);});
  OFF.forEach(function(k){setBox(k,false);});
  for(var k in SEL)setSel(k,SEL[k]);
  var p=document.querySelector('#prod button[data-p="a"]');if(p)p.click();
  setSel("chartMode","off");
  mark(true);
 }
 function mark(on){var b=$('#views button[data-v="simples"]');if(b)b.classList.toggle("on",on);}
 var views=$("#views");if(!views)return;
 var btn=document.createElement("button");btn.type="button";btn.dataset.v="simples";btn.textContent="Simples";
 btn.title="Só dutos, bacias, rotas marítimas e campos";
 views.insertBefore(btn,views.firstChild);
 btn.addEventListener("click",apply);
 // a visão Simples é a abertura padrão; quem já escolheu camadas antes mantém as suas
 var seen=null;try{seen=localStorage.getItem("atlasUI");}catch(e){}
 if(seen===null)apply();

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
  var ligou=false,corpo=document.body,sel=$("#chartMode");
  // botão para voltar à escala completa (o duplo clique do gráfico faz o mesmo)
  var bar=$("#chartFloatBtn"),full=document.createElement("button");
  full.type="button";full.id="cFull";full.textContent="Escala completa";full.title="Mostrar todo o período no gráfico (duplo clique no gráfico faz o mesmo)";
  if(bar&&bar.parentNode)bar.parentNode.insertBefore(full,bar);
  full.addEventListener("click",function(){var c=$("#chart");if(c)c.dispatchEvent(new MouseEvent("dblclick",{bubbles:true}));});
  new MutationObserver(function(){
   var em=corpo.classList.contains("trailon");
   if(em&&!ligou&&sel&&sel.value==="off"){ligou=true;var z=$("#zChart");if(z)z.click();}
   else if(!em&&ligou){ligou=false;if(sel&&sel.value!=="off"){sel.value="off";sel.dispatchEvent(new Event("change",{bubbles:true}));}}
  }).observe(corpo,{attributes:true,attributeFilter:["class"]});
 })();

 // ---------- gráfico de Comércio: rótulos dos países junto ao ano atual ----------
 // O original escreve os nomes na ponta direita do eixo, que fica esmaecida quando o gráfico é cortado no ano de interesse.
 // Aqui os nomes são redesenhados ao lado do cursor, na parte visível, e acompanham o ano.
 (function(){
  var svg=document.getElementById("chart");if(!svg)return;
  var raf=0,NS="http://www.w3.org/2000/svg";
  function agenda(){if(!raf)raf=requestAnimationFrame(function(){raf=0;rotular();});}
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
  new MutationObserver(function(ms){
   for(var i=0;i<ms.length;i++){var m=ms[i];
    if(m.type==="childList"){var ns=[].slice.call(m.addedNodes).concat([].slice.call(m.removedNodes));if(ns.length&&ns.every(function(n){return n.classList&&n.classList.contains("rotcur");}))continue;}
    if(m.target.classList&&m.target.classList.contains("rotcur"))continue;
    agenda();return;}
  }).observe(svg,{childList:true,subtree:true,attributes:true,attributeFilter:["x1","x2","style"]});
 })();
})();
