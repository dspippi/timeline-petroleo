/* boas_vindas.js — tela de boas-vindas do atlas (desktop e celular).
   Aparece no primeiro acesso; "Não mostrar ao abrir" fica marcado por padrão (localStorage "atlasBoasVindas").
   Reabre pelo botão "Início" do cabeçalho (celular: botão ⓘ) ou com ?boasvindas=1 no endereço. */
(function(){
 "use strict";
 var KEY="atlasBoasVindas",S=document.currentScript,MOB=S&&S.dataset.variant==="mobile";
 var BASE=S&&S.src?S.src.replace(/[^\/]*$/,""):"";
 function lsGet(){try{return localStorage.getItem(KEY);}catch(e){return null;}}
 function lsSet(v){try{localStorage.setItem(KEY,v);}catch(e){}}
 var root=null,prevFocus=null;
 var TXT_D=[["Estudar","Dez capítulos e três temas, em ordem. O mapa vai ao ano e ao lugar certos e mostra só o que importa."],
  ["Explorar","O atlas abre limpo, só com países, bacias, dutos e rotas marítimas. No botão Mapa você liga o resto, troca a projeção (plana ou globo) e vê cada ano com campos e fronteiras."],
  ["Linha do tempo","No alto: de Moscóvia à Rússia de hoje, com eras, anos e marcos. As setas ← e → pulam de marco em marco."],
  ["Gráfico","Botão Gráfico, no mapa: produção (petróleo em kbpd, gás em Mm³/d), preços, bacias, comércio e empresas."],
  ["Janelas","Os painéis se arrastam pela barra de cima e se redimensionam pelo canto. Duplo clique no título restaura."],
  ["Dados e fontes","O botão Fontes e a página de dados mostram de onde vem cada número."]];
 var TXT_M=[["Linha do tempo","Arraste o ano ou use ‹ e › para pular de marco em marco, de 1480 a hoje."],
  ["Mapa ou gráfico","Alterne no alto. Petróleo em kbpd, gás em Mm³/d."],
  ["Toque nas marcas","Campos, dutos e países abrem uma ficha com o texto e as fontes."]];
 function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");}
 function globe(host){
  if(!window.d3||!window.topojson)return;
  fetch(BASE+"world_hi.json").then(function(r){return r.json();}).then(function(t){
   var W=1000,proj=d3.geoOrthographic().scale(470).translate([W/2,W/2]).rotate([-88,-58,0]).clipAngle(90),P=d3.geoPath(proj);
   var cs=topojson.feature(t,t.objects.countries).features,ru=cs.filter(function(f){return f.properties&&f.properties.n==="Russia";});
   var h='<svg class="bv-globe" viewBox="0 0 1000 1000" aria-hidden="true"><circle class="sea" cx="500" cy="500" r="470"/>'+
    '<path class="grat" d="'+P(d3.geoGraticule10())+'"/>'+
    '<path class="land" d="'+cs.map(function(f){return P(f)||"";}).join("")+'"/>'+
    '<path class="ru" d="'+ru.map(function(f){return P(f)||"";}).join("")+'"/>';
   if(typeof PIPES!=="undefined"){
    var o="",g="";PIPES.forEach(function(p){if(!p.L||p.y>2022)return;var d=P({type:"MultiLineString",coordinates:p.L});if(d)(p.t==="gas"?(g+=d):(o+=d));});
    h+='<path class="po" d="'+o+'"/><path class="pg" d="'+g+'"/>';
   }
   host.insertAdjacentHTML("afterbegin",h+"</svg>");
  }).catch(function(){});
 }
 function fechar(){
  if(!root||root.hidden)return;
  var nv=root.querySelector(".bv-nv input");lsSet(nv&&nv.checked?"1":"0");
  root.classList.remove("on");
  setTimeout(function(){root.hidden=true;},300);
  document.removeEventListener("keydown",tecla,true);
  if(prevFocus&&prevFocus.focus)try{prevFocus.focus();}catch(e){}
 }
 function tecla(e){
  if(e.key==="Escape"){e.preventDefault();e.stopPropagation();fechar();return;}
  if(e.key==="Tab"){var f=[].slice.call(root.querySelectorAll("button,input")).filter(function(x){return !x.disabled&&x.offsetParent;});
   if(!f.length)return;var a=document.activeElement,i=f.indexOf(a);
   if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus();}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus();}}
  else if(e.key.indexOf("Arrow")===0||e.key===" "||e.key==="Home"||e.key==="End"){if(!(e.target&&e.target.closest&&e.target.closest("#bv")))e.stopPropagation();}
 }
 function abrir(){
  prevFocus=document.activeElement;
  if(!root){
   root=document.createElement("div");root.id="bv";if(MOB)root.classList.add("mob");
   root.setAttribute("role","dialog");root.setAttribute("aria-modal","true");root.setAttribute("aria-labelledby","bvT");
   var T=MOB?TXT_M:TXT_D;
   root.innerHTML='<div class="bv-card"><p class="bv-eye">GEOPOLÍTICA DA ENERGIA · RÚSSIA</p><h2 id="bvT">Do Império ao Ártico</h2>'+
    '<p class="bv-sub">'+(MOB?"A história do óleo e gás russo, de 1480 a hoje.":"A história do óleo e gás russo no mapa, de 1480 a hoje.")+'</p>'+
    '<div class="bv-g">'+T.map(function(x){return "<div><b>"+esc(x[0])+"</b><span>"+esc(x[1])+"</span></div>";}).join("")+"</div>"+
    '<div class="bv-b"><button type="button" class="bv-go">Entrar no atlas</button>'+
    '<button type="button" class="bv-tour" aria-disabled="true" title="O tour guiado ainda está em preparação">Tour pelo site <em>EM BREVE</em></button></div>'+
    '<label class="bv-nv"><input type="checkbox" checked> Não mostrar ao abrir</label>'+
    '<p class="bv-cr">Mapa: Natural Earth. Dutos e dados: atlas próprio, com fontes na página de dados.</p></div>';
   document.body.appendChild(root);globe(root);
   root.querySelector(".bv-go").addEventListener("click",fechar);
   root.querySelector(".bv-tour").addEventListener("click",function(e){e.preventDefault();});
  }
  root.hidden=false;document.addEventListener("keydown",tecla,true);
  requestAnimationFrame(function(){root.classList.add("on");var b=root.querySelector(".bv-go");if(b)b.focus();});
 }
 window.atlasBoasVindas=abrir;
 // botão que reabre
 function botao(){
  if(MOB){var b=document.createElement("button");b.type="button";b.className="bv-fab";b.textContent="i";b.setAttribute("aria-label","Boas-vindas e ajuda");b.title="Boas-vindas";b.addEventListener("click",abrir);document.body.appendChild(b);return;}
  var q=document.querySelector(".qhelp");if(!q)return;
  var b=document.createElement("button");b.type="button";b.className="tb bv-open";b.textContent="Início";b.title="Tela de boas-vindas";b.addEventListener("click",abrir);
  q.parentNode.insertBefore(b,q);
 }
 function ini(){
  botao();
  var forca=/[?&]boasvindas=1/.test(location.search);
  if(forca||lsGet()!=="1")abrir();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",ini);else ini();
})();
