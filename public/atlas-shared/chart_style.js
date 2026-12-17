/* Hierarquia visual do gráfico, compartilhada pelos atlas da Rússia e do Brasil:
   produção (petróleo e gás) em destaque; Brent e câmbio como contexto.
   Para ajustar a aparência, mude apenas CFG. */
// Cor de cada país, igual em todos os gráficos dos dois atlas. Brasil é sempre amarelo.
window.CountryColors=(function(){
 "use strict";
 var MAP={
  "Brasil":"#e0a100","Estados Unidos":"#2f6fd6","Rússia":"#d32f2f","URSS":"#d32f2f","Imp. Russo":"#d32f2f","Arábia Saudita":"#1b7f3b",
  "China":"#c2185b","Canadá":"#00838f","Irã":"#8e24aa","Iraque":"#6d4c41","Emirados Árabes":"#5c6bc0","Emirados Árabes Unidos":"#5c6bc0",
  "Venezuela":"#ef6c00","Kuwait":"#827717","México":"#26a69a","Noruega":"#37474f","Líbia":"#9e9d24","Nigéria":"#7cb342",
  "Catar":"#880e4f","Argélia":"#a1887f"
 };
 return {
  OTHER:"#64748b",
  has:function(n){return Object.prototype.hasOwnProperty.call(MAP,n);},
  get:function(n,fallback){return this.has(n)?MAP[n]:(fallback||this.OTHER);}
 };
})();

window.ChartStyle=(function(){
 "use strict";
 var CFG={
  prod:{oil:3.8,oilTotal:2,gas:3.2,halo:2.5,areaOpacity:.07,dot:5},
  ctx:{cPrice:{color:"--chBrent",width:1.25,dash:null},cFx:{color:"--fx",width:1.2,dash:"1.5 3.5"},
       opacity:.5,hoverWidth:2.4,overAreaScale:.65,dot:2.8,dotOpacity:.7,labelOpacity:.65},
  // rótulos diretos nas pontas das linhas (Petróleo, Gás, Império/URSS, Câmbio, Brent): desligados, a informação vem do hover e do rodapé
  endLabels:false,
  axis:{color:"--mute",opacity:.75}
 };
 var hover="";
 function path(g,d,color,w){return g.append("path").attr("d",d).attr("fill","none").attr("stroke",color).attr("stroke-width",w).attr("stroke-linejoin","round").attr("stroke-linecap","round");}
 return {
  CFG:CFG,
  // preço e câmbio na visão geral (realçam com o mouse sobre a legenda)
  context:function(g,d,id,C){if(!d)return;var s=CFG.ctx[id],hi=hover===id;
   path(g,d,C(s.color),hi?CFG.ctx.hoverWidth:s.width).attr("stroke-opacity",hi?1:CFG.ctx.opacity).attr("stroke-dasharray",s.dash);},
  // largura das linhas de contexto quando passam sobre áreas empilhadas
  overWidth:function(w){return w*CFG.ctx.overAreaScale;},
  // área leve sob a série principal
  area:function(g,rng,def,x,y0,y1,color){g.append("path").attr("d",d3.area().defined(def).x(function(v){return x(v);}).y0(y0).y1(y1)(rng)).attr("fill",color).attr("fill-opacity",CFG.prod.areaOpacity).attr("pointer-events","none");},
  // produção: halo na cor do fundo + linha cheia; kind = "oil" | "gas" | "oilTotal" (tracejada)
  production:function(g,d,kind,C){if(!d)return;var w=CFG.prod[kind],color=C(kind==="gas"?"--chGas":"--chOil");
   if(kind==="oilTotal"){path(g,d,color,w).attr("stroke-dasharray","5 3");return;}
   path(g,d,C("--bg"),w+CFG.prod.halo);path(g,d,color,w);},
  // C2: aviso de mudança de fonte da série (traço tracejado fino + ⚠ com o texto no tooltip). list vem de breaks.js; rng = anos do gráfico
  breaks:function(g,list,x,yTop,yBot,C,rng){if(!list||!list.length||!rng.length)return;var a=rng[0],b=rng[rng.length-1];
   list.forEach(function(k){if(k.y<a||k.y>b)return;var gx=g.append("g").attr("class","brk");
    gx.append("line").attr("x1",x(k.y)).attr("x2",x(k.y)).attr("y1",yTop).attr("y2",yBot).attr("stroke",C("--mute")).attr("stroke-width",1).attr("stroke-dasharray","3 3").attr("stroke-opacity",.75).attr("pointer-events","none");
    gx.append("text").attr("x",x(k.y)).attr("y",yBot-3).attr("text-anchor","middle").attr("font-size",10).attr("fill",C("--mute")).style("cursor","help").text("⚠").append("title").text(k.t);});},
  // I1: o último ponto (2026) é projeção: segmento tracejado e ponto vazado
  proj:function(g,p0,p1,color,w,C,txt){if(!p0||!p1||isNaN(p0[1])||isNaN(p1[1]))return;var d="M"+p0[0]+","+p0[1]+"L"+p1[0]+","+p1[1],gx=g.append("g").attr("class","proj");
   path(gx,d,C("--bg"),w+CFG.prod.halo);path(gx,d,color,w).attr("stroke-dasharray","4 3");
   gx.append("circle").attr("cx",p1[0]).attr("cy",p1[1]).attr("r",CFG.prod.dot-1).attr("fill",C("--bg")).attr("stroke",color).attr("stroke-width",2);
   gx.append("title").text(txt);},
  mutedText:function(sel,C){return sel.attr("fill",C(CFG.axis.color)).attr("fill-opacity",CFG.axis.opacity);},
  endLabel:function(sel,name){if(!CFG.endLabels){sel.remove();return sel;}var ctx=name==="Brent"||name==="Câmbio";return sel.attr("font-weight",ctx?400:700).attr("fill-opacity",ctx?CFG.ctx.labelOpacity:1);},
  // marcadores do ano: cls = classe do círculo (cP e cF são contexto)
  dot:function(sel,cls){var ctx=cls==="cP"||cls==="cF";return sel.attr("r",ctx?CFG.ctx.dot:CFG.prod.dot).attr("fill-opacity",ctx?CFG.ctx.dotOpacity:1);},
  // trechos do rodapé
  readContext:function(text){return '<span style="color:var(--mute)">'+text+"</span>";},
  bindHover:function(redraw){Object.keys(CFG.ctx).forEach(function(id){var i=document.getElementById(id),l=i&&i.closest("label");if(!l)return;
   l.addEventListener("mouseenter",function(){hover=id;redraw();});l.addEventListener("mouseleave",function(){hover="";redraw();});});}
 };
})();
