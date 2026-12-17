/* Transparência de fontes, compartilhada pelos atlas (desktop, celular e dados.html).
   Lê FONTES/SERIES_SRC (fontes.js) e CHART_BREAKS (breaks.js), ambos gerados de data/canonical/registry.json.
   - gráfico de séries: faixa de cobertura (oficial / espelho / estimativa / a registrar) e botão "Só dados oficiais";
   - gráficos de série (computador e celular): flag de origem no canto, com o detalhe por série e período visível;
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
 function ultimo(){var S=srcs(),m=0;Object.keys(S).forEach(function(k){S[k].forEach(function(r){if(r[1]>m)m=r[1];});});return m;}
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
 // "Mudança de fonte em 1970: OPEP → EI" (+ o aviso do registro, se houver)
 function quebraTxt(s,p,r){
  var F=fts(),id=atlasId(),n=function(c){return (F[c]&&F[c].s)||nomeFonte(c);},t="Mudança de fonte em "+r[0]+" ("+NOME[s]+"): "+n(p[2])+" → "+n(r[2])+".";
  var q=((window.CHART_BREAKS&&CHART_BREAKS.all[id])||[]).filter(function(b){return b.s===s&&b.y===r[0];})[0];
  return q?t+"\n"+q.t:t;
 }
 function anos(r){return r[0]===r[1]?String(r[0]):r[0]+"–"+r[1];}
 function nivel(r){return r[4]||{of:"A",esp:"B",est:"C",conf:"D"}[r[3]]||"";}
 function store(v){try{if(v===undefined)return localStorage.getItem("atlasSoOficiais")==="1";localStorage.setItem("atlasSoOficiais",v?"1":"0");}catch(e){}return !!v;}
 var so=store();

 /* ---------- gráfico ---------- */
 function linhasCob(){
  var S=srcs(),n=0;
  [["oil","cOil"],["oilT","cOilT"],["gas","cGas"]].forEach(function(p){var i=document.getElementById(p[1]);if(i&&i.checked&&S[KEY[p[0]]])n++;});
  return n;
 }
 // altura que o gráfico reserva acima da área de plotagem para a faixa (0 se não houver)
 window.CobH=function(){var n=linhasCob();return n?n*4+1:0;};
 function cobertura(g,x,yTop,yBot,C,rng){
  if(!rng||!rng.length)return;
  var S=srcs(),a=rng[0],b=rng[rng.length-1],series=[];
  [["oil","cOil"],["oilT","cOilT"],["gas","cGas"]].forEach(function(p){
   var i=document.getElementById(p[1]);
   if(i&&i.checked&&S[KEY[p[0]]])series.push(p[0]);
  });
  if(!series.length)return;
  var gx=g.append("g").attr("class","cob"),h=3;
  // a faixa fica acima da plotagem: precisa de um grupo FORA do recorte (clip-path) da área do gráfico
  var gb=d3.select(g.node().ownerSVGElement).append("g").attr("class","cob-bar");
  function edge(y){return x(Math.min(b,Math.max(a,y)));}
  series.forEach(function(s,i){
   var vistos=0,ant=null;
   S[KEY[s]].forEach(function(r){
    var prev=ant;ant=r;
    if(r[1]<a||r[0]>b)return;
    var x0=edge(r[0]-.5),x1=edge(r[1]+.5),t=TIPO[r[3]]||TIPO.conf;
    if(x1-x0<2)x0=x1-2;
    // tons alternados: dois trechos vizinhos nunca têm a mesma cara, mesmo sendo os dois oficiais
    gb.append("rect").attr("x",x0).attr("width",x1-x0).attr("y",yTop-series.length*(h+1)-1+i*(h+1)).attr("height",h).attr("fill",t.c).attr("fill-opacity",vistos++%2?.6:.95)
     .append("title").text(dica(s,r));
    // traço de quebra onde a fonte muda
    if(prev&&prev[1]+1===r[0]&&prev[2]!==r[2]&&r[0]>a){
     var xb=edge(r[0]-.5),y0=yTop-series.length*(h+1)-1+i*(h+1);
     gb.append("rect").attr("x",xb-1).attr("width",2).attr("y",y0-2).attr("height",h+4).attr("fill",C("--bg")).attr("pointer-events","none");
     gb.append("rect").attr("x",xb-4).attr("width",8).attr("y",y0-3).attr("height",h+6).attr("fill","transparent").attr("class","cob-q")
      .append("title").text(quebraTxt(s,prev,r));
    }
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

 /* ---------- flag de origem: etiqueta no canto dos gráficos de série ---------- */
 var ROT={of:["Dado oficial","#2e8b57"],esp:["Espelho (outro país reporta)","#3b78c2"],est:["Estimativa","#d08a00"],conf:["Fonte a registrar","#8a8f98"]};
 function atlasId(){return (location.pathname.match(/atlas-(brasil|eua|russia|oriente-medio)/)||[])[1];}
 // o que o gráfico está mostrando agora: aba, combustível, período e séries ligadas
 function vista(){
  var cel=!!document.getElementById("chartv"),o={cel:cel,on:{}};
  function ck(id){var e=document.getElementById(id);return !!(e&&e.checked);}
  if(cel){
   var M=window.ATLAS_M&&ATLAS_M();if(!M||M.VIEW!=="chart")return null;
   o.m=M.CM==="s"?"":M.CM==="f"?"fluxos":M.CM;o.f=M.CFUEL;o.a=M.FROM;o.b=M.TO;o.y=M.YEAR;
   o.on={OIL:!!M.TG.o,OILT:!!M.TG.o,GAS:!!M.TG.g,PRICE:!!M.TG.p,FX:!!M.TG.fx};
  }else{
   var A=window.ATLAS_CH;if(!A)return null;
   var fb=document.querySelector("#cfuel button.on"),ft=A.fromTo();
   o.m=A.modo()==="s"?"fluxos":A.modo();o.f=(fb&&fb.dataset.f)||"o";o.a=ft[0];o.b=ft[1];o.y=A.hover&&A.hover()!=null?A.hover():A.year&&A.year();
   o.on={OIL:ck("cOil"),OILT:ck("cOilT"),GAS:ck("cGas"),PRICE:ck("cPrice"),FX:ck("cFx")};
  }
  if(o.m==="fluxos")return null;
  o.a=Math.floor(o.a);o.b=Math.min(ultimo(),Math.ceil(o.b));
  o.y=Math.round(Math.max(o.a,Math.min(o.b,o.y==null?o.b:o.y)));
  return o;
 }
 function series(v){
  var S=srcs(),id=atlasId(),g=v.f==="g",F=g?"Gás":"Petróleo";
  function um(k,n,sec){return S[k]?[{k:k,n:n,sec:sec}]:[];}
  if(v.m==="b"){
   if(id==="oriente-medio")return um(g?"GAS":"OIL",F+" por país");
   if(id==="brasil")return um(g?"BASG":"BAS",F+" por bacia");
   var p="BAS:"+v.f+":",r=Object.keys(S).filter(function(k){return k.indexOf(p)===0;}).map(function(k){return {k:k,n:k.slice(p.length).replace(/ \(.*\)$/,"")};});
   return r.concat(um("BAS",r.length?"Demais bacias e anos":F+" por bacia"));
  }
  if(v.m==="e")return um(g&&S.FLDG?"FLDG":g&&id==="russia"?"FLD":"COMP",F+" por empresa");
  if(v.m==="t")return um(g?"TTOTG":"TTOTO","Exportação total de "+F.toLowerCase()).concat(um("TPAIS","Divisão por país"));
  if(v.m==="w")return um("WORLD","Produção por país");
  var out=[];
  [["OIL","Petróleo"],["OILT","Petróleo, Império/URSS"],["GAS","Gás"],["PRICE","Brent",1],["FX","Câmbio",1]].forEach(function(q){if(v.on[q[0]])out=out.concat(um(q[0],q[1],q[2]));});
  return out;
 }
 function trechos(v){
  var S=srcs(),T=typeof SERIES_TXT!=="undefined"?SERIES_TXT:{},out=[],idx={};
  series(v).forEach(function(s){
   S[s.k].forEach(function(r){
    var a=Math.max(r[0],v.a),b=Math.min(r[1],v.b);if(a>b)return;
    var x=(T[s.k]||{})[r[0]]||"",key=[a,b,r[2],r[3],x].join("|");
    var aqui=v.y>=r[0]&&v.y<=r[1];
    // bacias com o mesmo trecho e a mesma fonte viram uma linha só
    if(/^BAS:/.test(s.k)&&idx[key]){idx[key].nomes.push(s.n);return;}
    var t={nomes:[s.n],a:a,b:b,c:r[2],t:r[3],x:x,sec:s.sec,aqui:aqui,de:r[0],ate:r[1]};
    if(/^BAS:/.test(s.k))idx[key]=t;
    out.push(t);
   });
  });
  return out;
 }
 // texto da flag: a origem do ano selecionado, olhando só as séries que têm valor nesse ano
 function rotuloFlag(ts,y){
  var aq=ts.filter(function(t){return t.aqui;}),base=aq.filter(function(t){return !t.sec;});if(!base.length)base=aq;
  var of=[],est=false,reg=false,F=fts();
  base.forEach(function(t){
   if(t.t==="est")est=true;else if(t.t==="conf")reg=true;
   else{var s=(F[t.c]&&F[t.c].s)||t.c;if(of.indexOf(s)<0)of.push(s);}
  });
  var p=y+" · ";
  if(!of.length)return [p+(est?"Estimativa ≈":"Fonte a registrar"),est?"est":"reg"];
  if(est)return [p+of[0]+" + estimativa","mix"];
  if(reg)return [p+of[0]+" + a registrar","mix"];
  return [p+of[0]+(of.length>1?" +"+(of.length-1):""),"ok"];
 }
 function linha(t,F,pt){
  var n=t.nomes.length>3?t.nomes.slice(0,3).join(", ")+" e mais "+(t.nomes.length-3):t.nomes.join(", "),f=F[t.c],R=ROT[t.t]||ROT.conf,m;
  if(t.t==="est")m="<b>Como estimamos:</b> "+esc(t.x||(f?f.d:""));
  else if(t.t==="conf")m=esc(t.x||(f?f.d:""));
  else m="Fonte: <b>"+esc(f?f.n:t.c)+"</b>."+(f&&f.d?' <span class="sf-d">'+esc(f.d)+"</span>":"");
  if(pt&&t.de!=null&&t.de!==t.ate&&t.c)m+='<div class="sf-q">Mesma fonte de '+anos([t.de,t.ate])+".</div>";
  return '<div class="sf-r'+(pt?" sf-a":"")+'"><div class="sf-t"><span>'+esc(n)+" · "+(pt?"em "+pt:anos([t.a,t.b]))+'</span><span class="sf-n" style="background:'+R[1]+'">'+R[0]+'</span></div><div class="sf-m">'+m+"</div></div>";
 }
 function detalhe(ts,v){
  var F=fts(),aq=ts.filter(function(t){return t.aqui;}),h='<h4>Origem do dado em '+v.y+'</h4>';
  aq.forEach(function(t){h+=linha(t,F,v.y);});
  if(!aq.length)h+='<div class="sf-r"><div class="sf-m">Sem dado neste ano nas séries mostradas.</div></div>';
  h+='<details class="sf-todos"><summary>Todos os períodos do gráfico</summary>';
  ts.forEach(function(t){h+=linha(t,F,0);});
  h+="</details>";
  if(!v.cel&&v.m==="")h+='<div class="sf-r sf-q">Faixa no alto do gráfico: verde = oficial, azul = espelho, âmbar = estimativa, cinza = fonte a registrar. Um traço vertical marca a mudança de fonte, mesmo entre duas fontes oficiais.</div>';
  h+='<div class="sf-r sf-l"><a href="/atlas-'+atlasId()+"/dados.html"+(v.cel?"?from=mobile":"")+'#fontes">Fontes por situação →</a>'+(v.cel?'<button type="button" class="sf-notas">Notas do gráfico</button>':"")+"</div>";
  return h;
 }
 function flag(){
  var cel=!!document.getElementById("chartv"),svg=document.getElementById("chart");
  var casa=cel?document.getElementById("chartv"):document.getElementById("fig");
  if(!svg||!casa)return;
  var st=document.createElement("style");
  st.textContent=".src-row{display:flex;justify-content:flex-end;padding:1px 2px 3px;min-height:0}.src-row .src-flag,.chead .src-flag{position:static!important;max-width:100%;flex:0 1 auto;white-space:nowrap}.chead .src-flag{margin:0 8px 0 auto;order:3}.src-flag{position:absolute;z-index:6;display:flex;align-items:center;gap:5px;max-width:62%;background:var(--bg,#fff);border:1px solid var(--line,#8884);color:var(--mute,#667);border-radius:999px;padding:2px 9px 2px 7px;font:500 11px/1.5 system-ui,sans-serif;cursor:pointer;opacity:.9;transition:opacity .15s,color .15s}"+
   ".src-flag[hidden],.src-pop[hidden]{display:none}.src-flag:hover,.src-flag.open{opacity:1;color:var(--ink,#222)}"+
   ".src-flag span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.src-flag i{width:7px;height:7px;border-radius:50%;flex:none;background:#2e8b57}"+
   ".src-flag.mix i{background:linear-gradient(90deg,#2e8b57 50%,#d08a00 50%)}.src-flag.est i{background:#d08a00}.src-flag.reg i{background:#8a8f98}"+
   "#zc .src-flag{width:auto!important;height:28px!important;min-height:0!important;min-width:0!important;border-radius:999px!important;font-size:11px!important;padding:0 9px 0 7px!important;margin:0 6px;flex:0 1 auto}#zc .src-flag[hidden]{display:none!important}"+
   "@media(pointer:coarse){.src-flag::after{content:'';position:absolute;inset:-10px}}"+
   ".src-pop{position:fixed;z-index:10050;box-sizing:border-box;width:330px;max-width:calc(100vw - 16px);overflow-y:auto;overscroll-behavior:contain;background:var(--bg,#fff);color:var(--ink,#222);border:1px solid var(--line,#8884);border-radius:10px;padding:10px 12px;font:400 12px/1.45 system-ui,sans-serif;box-shadow:0 8px 28px #0003;text-align:left}"+
   ".src-pop h4{margin:0 0 4px;font-size:11px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--mute,#667)}"+
   ".sf-r{padding:7px 0;border-top:1px solid var(--line,#8883)}.sf-r:first-of-type{border-top:0}"+
   ".sf-t{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-weight:600}.sf-n{flex:none;max-width:52%;font-size:10px;font-weight:700;padding:1px 6px;border-radius:4px;color:#fff}"+
   ".sf-m{margin-top:3px;color:var(--mute,#667)}.sf-m b{color:var(--ink,#222);font-weight:600}.sf-d{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}"+
   ".sf-a{border-left:3px solid var(--line,#8886);padding-left:8px;margin-left:-2px}.sf-q{margin-top:3px;color:var(--mute,#667);font-size:11px}.sf-todos{border-top:1px solid var(--line,#8883);padding-top:6px;margin-top:2px}.sf-todos>summary{cursor:pointer;color:var(--mute,#667);font-weight:600}"+
   ".sf-l{display:flex;justify-content:space-between;align-items:center;gap:8px}.sf-l a{color:inherit;font-weight:600}.sf-notas{font:inherit;color:inherit;background:none;border:1px solid var(--line,#8884);border-radius:8px;padding:6px 10px;cursor:pointer}";
  document.head.appendChild(st);
  var b=document.createElement("button");b.type="button";b.className="src-flag";b.hidden=true;b.setAttribute("aria-expanded","false");
  var p=document.createElement("div");p.className="src-pop";p.hidden=true;p.setAttribute("role","dialog");p.setAttribute("aria-label","Origem dos dados do gráfico");
  if(getComputedStyle(casa).position==="static")casa.style.position="relative";
  var zr=cel&&document.getElementById("zr");
  if(zr){b.style.position="relative";b.style.maxWidth="none";b.style.minWidth="0";b.style.flex="0 1 auto";zr.insertAdjacentElement("afterend",b);}
  else{
   var cs=document.getElementById("chartFsBtn")||document.getElementById("chartSrc");
   if(cs)cs.insertAdjacentElement(cs.id==="chartFsBtn"?"beforebegin":"afterend",b);
   else{var lin=document.createElement("div");lin.className="src-row";casa.parentElement.insertBefore(lin,casa);lin.appendChild(b);}
  }
  document.body.appendChild(p);
  var fixo=false,t0=null,ult="";
  function posiciona(){
   var r=b.getBoundingClientRect();
   p.style.maxHeight="";
   var w=p.offsetWidth,acima=r.top-12,abaixo=innerHeight-r.bottom-12,desce=abaixo>=Math.min(p.scrollHeight,260)||abaixo>=acima;
   p.style.maxHeight=Math.max(140,desce?abaixo:acima)+"px";
   p.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+"px";
   p.style.top=(desce?r.bottom+6:Math.max(6,r.top-p.offsetHeight-6))+"px";
  }
  function abre(){clearTimeout(t0);p.hidden=false;b.classList.add("open");b.setAttribute("aria-expanded","true");posiciona();}
  function fecha(){clearTimeout(t0);fixo=false;p.hidden=true;b.classList.remove("open");b.setAttribute("aria-expanded","false");}
  function atualiza(){
   var v=vista(),ts=v?trechos(v):[],info=document.getElementById("csrc");
   var vazio=!ts.length||svg.style.display==="none"||svg.hasAttribute("hidden")||!svg.getClientRects().length;
   b.hidden=vazio;
   if(cel&&info)info.style.display=vazio?"":"none";
   if(vazio){fecha();return;}
   var q=rotuloFlag(ts,v.y),h=detalhe(ts,v),k=q.join("|")+h;
   if(k!==ult){ult=k;b.className="src-flag "+q[1]+(p.hidden?"":" open");b.innerHTML="<i></i><span>"+esc(q[0])+"</span>";b.setAttribute("aria-label","Origem do dado: "+q[0]);p.innerHTML=h;if(!p.hidden)posiciona();}
  }
  var ag=null;function agenda(){if(ag)return;ag=setTimeout(function(){ag=null;atualiza();},80);}
  new MutationObserver(agenda).observe(svg,{childList:true,attributes:true,subtree:true});
  svg.addEventListener("pointermove",agenda,{passive:true});svg.addEventListener("pointerleave",agenda,{passive:true});
  document.addEventListener("input",agenda,true);document.addEventListener("keyup",agenda,true);
  setInterval(function(){if(!document.hidden)agenda();},300);
  document.addEventListener("click",agenda,true);document.addEventListener("change",agenda,true);addEventListener("resize",agenda);
  if(!cel){
   function sai(){if(!fixo){clearTimeout(t0);t0=setTimeout(fecha,250);}}
   b.addEventListener("mouseenter",abre);b.addEventListener("mouseleave",sai);
   p.addEventListener("mouseenter",function(){clearTimeout(t0);});p.addEventListener("mouseleave",sai);
  }
  ["pointerdown","mousedown","touchstart","pointermove","mousemove","wheel"].forEach(function(e){b.addEventListener(e,function(ev){ev.stopPropagation();},{passive:true});});
  b.addEventListener("click",function(e){e.stopPropagation();
   if(cel){if(p.hidden){abre();}else fecha();return;}
   if(fixo)fecha();else{fixo=true;abre();}
  });
  p.addEventListener("click",function(e){e.stopPropagation();
   if(e.target.closest(".sf-notas")){fecha();var i=document.getElementById("csrc");if(i)i.click();}
  });
  document.addEventListener("click",function(e){if(!p.hidden&&!e.target.closest(".src-pop,.src-flag"))fecha();},true);
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!p.hidden)fecha();});
  agenda();addEventListener("load",agenda);
 }
 if(document.getElementById("chart")&&atlasId()){if(document.readyState==="complete")flag();else addEventListener("load",flag);}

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
