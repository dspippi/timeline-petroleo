/* boas_vindas.js — tela de boas-vindas do Atlas Geopolítico dos Estados Unidos (desktop e celular).
   Aparece no primeiro acesso; "Não mostrar ao abrir" fica marcado por padrão (localStorage "atlasEuaBoasVindas").
   Desktop oferece dois caminhos: história guiada (Cap. 1) ou mapa livre (Explorar).
   Reabre pelo botão "Início" do cabeçalho (celular: botão ⓘ) ou com ?boasvindas=1 no endereço. */
(function(){
  "use strict";
  var KEY="atlasEuaBoasVindas",S=document.currentScript,MOB=S&&S.dataset.variant==="mobile";
  var BASE=S&&S.src?S.src.replace(/[^\/]*$/,""):"";
  function lsGet(){try{return localStorage.getItem(KEY);}catch(e){return null;}}
  function lsSet(v){try{localStorage.setItem(KEY,v);}catch(e){}}
  var root=null,prevFocus=null;
  var TXT_D=[["Estudar","Oito capítulos cronológicos e quatro trilhas temáticas. Em cada parada, o mapa e o gráfico destacam apenas o essencial."],
   ["Explorar","O painel completo: 12 bacias, formações de shale, campos (como Permian, Marcellus e Prudhoe Bay), dutos, terminais de GNL e comércio."],
   ["Linha do tempo","Na base da tela, de 1859 a hoje: eras, presidentes e regimes regulatórios (da Regra da Captura à Revolução Shale). Use ← e → para avançar."],
   ["Gráfico e fontes","Produção, Brent, preços de gás (Henry Hub, TTF, JKM), bacias, comércio, empresas, fluxos e mundo. O botão Fontes abre as notas e a tabela anual."]];
  var TXT_M=[["Linha do tempo","Arraste o ano ou use ‹ e › para pular de marco em marco, de 1859 a hoje."],
   ["Mapa ou gráfico","Alterne no alto. Petróleo em kbpd, gás em Mm³/d."],
   ["Toque nas marcas","Campos, dutos, terminais de GNL e países abrem uma ficha com o texto e as fontes."]];
  function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");}
  function draw(host,t){
   if(!window.d3||!window.topojson||!t||host.querySelector(".bv-globe"))return;
   var W=1000,proj=d3.geoOrthographic().scale(470).translate([W/2,W/2]).rotate([98,-39,0]).clipAngle(90),P=d3.geoPath(proj);
   var cs=topojson.feature(t,t.objects.countries).features,br=cs.filter(function(f){return String(f.id)==="840"||(f.properties&&f.properties.n==="United States of America");});
   var h='<svg class="bv-globe" viewBox="0 0 1000 1000" aria-hidden="true"><circle class="sea" cx="500" cy="500" r="470"/>'+
    '<path class="grat" d="'+P(d3.geoGraticule10())+'"/>'+
    '<path class="land" d="'+cs.map(function(f){return P(f)||"";}).join("")+'"/>'+
    '<path class="br" d="'+br.map(function(f){return P(f)||"";}).join("")+'"/>';
   if(typeof PIPES!=="undefined"){
    var o="",g="";PIPES.forEach(function(p){if(!p.L||p.y>2026)return;var d=P({type:"MultiLineString",coordinates:p.L});if(d)(p.t==="gas"?(g+=d):(o+=d));});
    h+='<path class="po" d="'+o+'"/><path class="pg" d="'+g+'"/>';
   }
   host.insertAdjacentHTML("afterbegin",h+"</svg>");
  }
  function globe(host){
   var C=window.__mlCtx,t=C&&C.WT;
   if(t){draw(host,t);return;}
   var tries=0,iv=setInterval(function(){
    var c=window.__mlCtx,w=c&&c.WT;
    if(w){clearInterval(iv);draw(host,w);}
    else if(++tries>=8){clearInterval(iv);
     fetch("../atlas-shared/world_hi.json").then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(function(x){draw(host,x);}).catch(function(){});}
   },250);
  }
  function fechar(){
   if(!root||root.hidden)return;
   var nv=root.querySelector(".bv-nv input");lsSet(nv&&nv.checked?"1":"0");
   root.classList.remove("on");
   document.removeEventListener("keydown",tecla,true);
   var r=root;setTimeout(function(){if(!r.classList.contains("on"))r.hidden=true;},300);
   if(prevFocus&&prevFocus.focus)try{prevFocus.focus();}catch(e){}
  }
  function tecla(e){
   if(e.key==="Escape"){e.preventDefault();e.stopPropagation();fechar();return;}
   if(e.key==="Tab"){var f=[].slice.call(root.querySelectorAll("button,input")).filter(function(x){return !x.disabled&&x.offsetParent;});
    if(!f.length)return;var a=document.activeElement,i=f.indexOf(a);
    if(!root.contains(a)){e.preventDefault();f[0].focus();return;}
    if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus();}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus();}}
   else if(e.key.indexOf("Arrow")===0||e.key===" "||e.key==="Home"||e.key==="End"){if(!(e.target&&e.target.closest&&e.target.closest("#bv")))e.stopPropagation();}
  }
  // caminhos de entrada (desktop)
  function irEstudar(){
   fechar();
   var b=document.querySelector('#msMode button[data-m="estudar"]');if(b)b.click();
   setTimeout(function(){var c=document.querySelector("#mcap .mcg .mci[data-cap]");if(c)c.click();},60);
  }
  function irExplorar(){
   fechar();
   var b=document.querySelector('#msMode button[data-m="explorar"]');if(b)b.click();
   setTimeout(function(){
    var sb=document.querySelector('#views button[data-v="simples"]'),gb=document.querySelector('#views button[data-v="geral"]'),any=document.querySelector("#views button.on");
    if(gb&&(!any||(sb&&sb.classList.contains("on"))))gb.click();
    var C=window.__mlCtx,gt=document.getElementById("goToday");
    if(C&&C.getYear&&C.getYear()<1900&&gt)gt.click();
   },40);
  }
  function abrir(){
   prevFocus=document.activeElement;
   if(!root){
    root=document.createElement("div");root.id="bv";if(MOB)root.classList.add("mob");
    root.setAttribute("role","dialog");root.setAttribute("aria-modal","true");root.setAttribute("aria-labelledby","bvT");
    var T=MOB?TXT_M:TXT_D;
    var ctas=MOB?'<button type="button" class="bv-go">Entrar no atlas</button>'
     :'<button type="button" class="bv-go bv-study">▶ Começar a história guiada <small>Cap. 1</small></button><button type="button" class="bv-alt bv-free">🗺 Explorar o mapa livremente</button>';
    root.innerHTML='<div class="bv-card"><p class="bv-eye">GEOPOLÍTICA DA ENERGIA · ESTADOS UNIDOS</p><h2 id="bvT">Atlas Geopolítico dos Estados Unidos</h2>'+
     '<p class="bv-sub">'+(MOB?"A história do petróleo, gás e energia nos Estados Unidos, de 1859 a hoje.":"A história do petróleo e gás nos Estados Unidos no mapa, de 1859 a hoje.")+'</p>'+
     '<div class="bv-g">'+T.map(function(x){return "<div><b>"+esc(x[0])+"</b><span>"+esc(x[1])+"</span></div>";}).join("")+"</div>"+
     '<div class="bv-b">'+ctas+'</div>'+
     '<label class="bv-nv"><input type="checkbox"> Não mostrar ao abrir</label>'+
     '<p class="bv-cr">Mapa: Natural Earth. Bacias, campos e dutos: EIA, Texas RRC, FERC e Energy Institute.</p></div>';
    document.body.appendChild(root);globe(root);
    var st=root.querySelector(".bv-study"),fr=root.querySelector(".bv-free"),go=root.querySelector(".bv-go:not(.bv-study)");
    if(st)st.addEventListener("click",irEstudar);if(fr)fr.addEventListener("click",irExplorar);if(go)go.addEventListener("click",fechar);
   }
   var nv=root.querySelector(".bv-nv input");if(nv)nv.checked=lsGet()!=="0";
   root.hidden=false;document.addEventListener("keydown",tecla,true);
   requestAnimationFrame(function(){root.classList.add("on");var b=root.querySelector(".bv-go");if(b)b.focus();});
  }
  window.atlasBoasVindas=abrir;
  function botao(){
   if(MOB){var b=document.createElement("button");b.type="button";b.className="bv-fab";b.textContent="i";b.setAttribute("aria-label","Boas-vindas e ajuda");b.title="Boas-vindas";b.addEventListener("click",abrir);document.body.appendChild(b);return;}
   var q=document.querySelector(".qhelp");if(!q)return;
   var b=document.createElement("button");b.type="button";b.className="tb bv-open";b.textContent="Guia";b.title="Tela de boas-vindas e guia rápido";b.addEventListener("click",abrir);
   q.parentNode.insertBefore(b,q);
  }
  function ini(){
   botao();
   var forca=/[?&]boasvindas=1/.test(location.search);
   if(forca||lsGet()!=="1")abrir();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",ini);else ini();
})();
