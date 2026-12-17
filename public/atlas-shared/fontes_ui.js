/* Transparência de fontes, compartilhada pelos atlas (desktop, celular e dados.html).
   Lê FONTES/SERIES_SRC (fontes.js) e CHART_BREAKS (breaks.js), ambos gerados de data/canonical/registry.json.
   - gráfico de séries: faixa de cobertura (oficial / espelho / estimativa / a registrar) e botão "Só dados oficiais";
   - dados.html: anos e nível de cada série, quebras e a tabela "fonte usada em cada situação";
   - celular: o complemento do ⓘ (fonte por ano, quebras de série, comércio por período). */
window.FontesUI=(function(){
 "use strict";
 var TIPO={
  of:{n:"oficial",c:"#2e8b57",s:""},
  esp:{n:"espelho",c:"#3b78c2",s:""},
  est:{n:"estimativa ≈",c:"#d08a00",s:" ≈"},
  conf:{n:"fonte a registrar",c:"#8a8f98",s:" ?"}
 };
 var NOME={oil:"petróleo",gas:"gás",oilT:"petróleo, Império/URSS",gasT:"gás, URSS"};
 var KEY={oil:"OIL",gas:"GAS",oilT:"OILT",gasT:"GAST"};
 function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
 function srcs(){return typeof SERIES_SRC!=="undefined"?SERIES_SRC:{};}
 function fts(){return typeof FONTES!=="undefined"?FONTES:{};}
 function nomeFonte(k,F){F=F||fts();return F[k]?F[k].n:k;}
 // texto da faixa: o que é o número e, quando não é oficial, como se chegou a ele
 function dica(s,r){
  var T=typeof SERIES_TXT!=="undefined"?SERIES_TXT:{},x=(T[KEY[s]]||{})[r[0]],n=NOME[s],h=n.charAt(0).toUpperCase()+n.slice(1)+" · "+anos(r)+"\n";
  if(r[3]==="est")return h+"Estimativa\n\nComo estimamos: "+(x||nomeFonte(r[2]));
  if(r[3]==="conf")return h+"Número ainda não conferido na fonte\n\n"+(x||nomeFonte(r[2]));
  return h+(r[3]==="of"&&nivel(r)==="A"?"Dado oficial":"Dado oficial, obtido por fonte intermediária")+"\nFonte: "+nomeFonte(r[2])+(x?"\n\n"+x:"");
 }
 function anos(r){return r[0]===r[1]?String(r[0]):r[0]+"–"+r[1];}
 function nivel(r){return r[4]||{of:"A",esp:"B",est:"C",conf:"D"}[r[3]]||"";}
 function store(v){try{if(v===undefined)return localStorage.getItem("atlasSoOficiais")==="1";localStorage.setItem("atlasSoOficiais",v?"1":"0");}catch(e){}return !!v;}
 var so=store();

 /* ---------- gráfico ---------- */
 function cobertura(g,x,yTop,yBot,C,rng){
  if(!rng||!rng.length)return;
  var S=srcs(),a=rng[0],b=rng[rng.length-1],series=[];
  [["oil","cOil"],["oilT","cOilT"],["gas","cGas"]].forEach(function(p){
   var i=document.getElementById(p[1]);
   if(i&&i.checked&&S[KEY[p[0]]])series.push(p[0]);
  });
  if(!series.length)return;
  var gx=g.append("g").attr("class","cob"),h=3;
  function edge(y){return x(Math.min(b,Math.max(a,y)));}
  series.forEach(function(s,i){
   S[KEY[s]].forEach(function(r){
    if(r[1]<a||r[0]>b)return;
    var x0=edge(r[0]-.5),x1=edge(r[1]+.5),t=TIPO[r[3]]||TIPO.conf;
    if(x1-x0<2)x0=x1-2;
    gx.append("rect").attr("x",x0).attr("width",x1-x0).attr("y",yTop+i*(h+1)).attr("height",h).attr("fill",t.c).attr("fill-opacity",.85)
     .append("title").text(dica(s,r));
   });
  });
  if(!so)return;
  // "Só dados oficiais": cobre os anos em que todas as séries visíveis são estimativa
  var y0=null;
  function estimado(y){var tem=false;for(var i=0;i<series.length;i++){var q=srcAt(KEY[series[i]],y);if(!q)continue;if(q.t!=="est")return false;tem=true;}return tem;}
  function cobre(de,ate){
   var x0=edge(de-.5),x1=edge(ate+.5);
   if(x1-x0<6)x0=x1-6;
   gx.append("rect").attr("x",x0).attr("width",x1-x0).attr("y",yTop).attr("height",yBot-yTop).attr("fill",C("--bg")).attr("fill-opacity",.93)
    .append("title").text((de===ate?de:de+"–"+ate)+": só há estimativa. Desmarque “Só dados oficiais” para ver.");
  }
  for(var y=Math.floor(a);y<=Math.ceil(b);y++){
   if(estimado(y)){if(y0===null)y0=y;}
   else if(y0!==null){cobre(y0,y-1);y0=null;}
  }
  if(y0!==null)cobre(y0,Math.ceil(b));
 }
 function botao(){
  var gas=document.getElementById("cGas"),lab=gas&&gas.closest("label");
  if(!lab||document.getElementById("cOfic"))return;
  var l=document.createElement("label");
  l.className="opt ser";
  l.title="Oculta no gráfico os anos em que a produção é só estimativa. A faixa no alto do gráfico mostra a cobertura: verde oficial, azul espelho, âmbar estimativa, cinza fonte a registrar.";
  l.innerHTML='<input type="checkbox" id="cOfic"> <span class="lt">Só dados oficiais</span><span class="ls">Oficiais</span>';
  lab.insertAdjacentElement("afterend",l);
  var c=l.querySelector("input");c.checked=so;
  c.addEventListener("change",function(){so=store(c.checked);gas.dispatchEvent(new Event("change",{bubbles:true}));});
 }
 if(window.ChartStyle&&document.getElementById("cGas")){
  var orig=ChartStyle.breaks;
  ChartStyle.breaks=function(g,list,x,yTop,yBot,C,rng){
   cobertura(g,x,yTop,yBot,C,rng);
   orig.call(this,g,list,x,yTop,yBot,C,rng);
  };
  botao();
 }

 /* ---------- tabelas ---------- */
 function linhasSerie(k,s,F,nome){
  return s.map(function(r){var t=TIPO[r[3]]||TIPO.conf;
   return "<tr><td>"+esc(nome)+"</td><td>"+anos(r)+"</td><td>"+esc(nomeFonte(r[2],F))+"</td><td>"+esc(t.n)+"</td><td>"+esc(nivel(r))+"</td></tr>";}).join("");
 }
 function tabela(cab,corpo){
  return '<div style="overflow-x:auto"><table class="fontes-t" style="border-collapse:collapse;width:100%;min-width:560px;font-size:12px"><thead><tr>'+
   cab.map(function(c){return '<th style="position:static;text-align:left;max-width:none;padding:5px 7px">'+esc(c)+"</th>";}).join("")+
   "</tr></thead><tbody>"+corpo+"</tbody></table></div>"+
   "<style>.fontes-t td{text-align:left!important;white-space:normal!important;vertical-align:top;padding:5px 7px;border-bottom:1px solid var(--line,#8883)}</style>";
 }
 function situacao(){
  var D=window.FONTES_SITUACAO;if(!D)return "";
  return '<div class="note"><b>Fonte usada em cada situação</b><p>Bases congeladas: '+esc(D.bases.join("; "))+". Atualizado em "+esc(D.atualizado.split("-").reverse().join("/"))+".</p>"+
   tabela(["Situação","Fonte","Validação","Estado","Nível"],D.linhas.map(function(l){
    return "<tr>"+[l.situacao,l.fonte,l.validacao,l.estado,l.nivel].map(function(v){return "<td>"+esc(v)+"</td>";}).join("")+"</tr>";}).join(""))+
   "<p>"+esc(D.lacunas)+"</p></div>";
 }
 function dados(){
  var w=document.querySelector(".srcwrap");if(!w)return;
  var S=srcs(),D=window.FONTES_SITUACAO||{},id=(location.pathname.match(/atlas-(brasil|eua|russia|oriente-medio)/)||[])[1];
  var meta=(D.series&&D.series[id])||{},corpo=Object.keys(S).map(function(k){return linhasSerie(k,S[k],null,meta[k]||k);}).join("");
  var q=(window.CHART_BREAKS&&CHART_BREAKS.all[id])||[];
  w.insertAdjacentHTML("afterbegin",situacao()+
   '<div class="note"><b>Fonte de cada série deste atlas, por ano</b><p>Nível A: oficial. B: oficial por via indireta (espelho, compilação ou conversão). C: estimativa do atlas (≈). D: fonte exata a registrar.</p>'+
   tabela(["Série","Anos","Fonte","Tipo","Nível"],corpo)+"</div>"+
   (q.length?'<div class="note"><b>Quebras de série</b><ul class="srcl">'+q.map(function(b){return "<li>"+esc(b.t)+"</li>";}).join("")+"</ul></div>":""));
 }

 /* ---------- celular: complemento do ⓘ ---------- */
 function celular(modo){
  var S=srcs(),h="",id=(location.pathname.match(/atlas-(brasil|eua|russia|oriente-medio)/)||[])[1];
  var link='<p><a href="/atlas-'+id+'/dados.html?from=mobile#fontes" style="color:var(--verde);font-weight:700">Fontes por situação →</a></p>';
  if(modo==="t"||modo==="f"){
   var ts=typeof TSRC!=="undefined"?TSRC:[],om=id==="oriente-medio";
   if(ts.length)h+="<h3>Fonte do comércio, por período</h3>"+ts.map(function(r,i){
    var p=om?(r[0]+(ts[i+1]?(ts[i+1][0]-1>r[0]?"–"+(ts[i+1][0]-1):""):" em diante")):((i?ts[i-1][0]+1:"…")+"–"+r[0]);
    return '<p style="font-size:13px"><b>'+p+"</b> · petróleo: "+esc(r[1])+". Gás: "+esc(r[2])+".</p>";}).join("");
   return link+h;
  }
  var ks=modo==="e"?["COMP"]:modo==="b"?["BAS"]:modo==="w"?["WORLD"]:["OIL","OILT","GAS","GAST","PRICE","FX"];
  var rot={OIL:"Petróleo",OILT:"Petróleo, Império/URSS",GAS:"Gás",GAST:"Gás, URSS",PRICE:"Brent",FX:"Câmbio",COMP:"Empresas",BAS:"Bacias",WORLD:"Mundo"};
  ks.forEach(function(k){if(!S[k])return;
   h+='<p style="font-size:13px"><b>'+rot[k]+"</b><br>"+S[k].map(function(r){var t=TIPO[r[3]]||TIPO.conf;
    return '<span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:'+t.c+'"></span> '+anos(r)+": "+esc(nomeFonte(r[2]))+" ("+t.n+")";}).join("<br>")+"</p>";
  });
  if(h)h="<h3>Fonte por ano</h3>"+h;
  return link+h;
 }
 // acesso direto à tabela: link no botão Fontes do atlas; dados.html#fontes abre na aba Fontes
 var pop=document.querySelector("#popSrc h3");
 if(pop&&!document.getElementById("fontesSit"))pop.insertAdjacentHTML("afterend",'<p><a id="fontesSit" href="dados.html#fontes" style="display:inline-block;font-weight:700;padding:5px 10px;border:1px solid currentColor;border-radius:8px;text-decoration:none;color:var(--verde)">Fontes por situação →</a></p>');
 if(location.hash==="#fontes"&&/dados\.html$/.test(location.pathname))addEventListener("load",function(){if(typeof setTab==="function")setTab("src");});
 return {cobertura:cobertura,dados:dados,situacao:situacao,celular:celular,tabela:tabela,linhasSerie:linhasSerie};
})();
