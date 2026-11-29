/* modo_simples.js — visão "Simples": abre o atlas com menos camadas.
   Arquivo separado do index.html de propósito (a timeline original não é editada aqui).
   Só mexe nos controles que já existem (caixas e listas do painel "Mapa") e dispara o evento "change" deles. */
(function(){
 "use strict";
 var $=function(s){return document.querySelector(s);};
 // O que fica ligado na visão Simples: dutos, bacias (com colunas), rotas marítimas e GNL, campos e fluxo dos dutos.
 var ON=["lFld","lPip","lPlan","lSea","lBas","lBcol","lCtry","lFlow","lMove","lCtryHov"];
 var OFF=["lReg","lHub","lTrade","lTv","lRel","lNames","lOps","lFsz","lPname","bLine"];
 var SEL={bd:"auto",lExp:"off",lCity:"off"};
 function setBox(id,v){var e=$("#"+id);if(e&&e.checked!==v){e.checked=v;e.dispatchEvent(new Event("change",{bubbles:true}));}}
 function setSel(id,v){var e=$("#"+id);if(e&&e.value!==v&&[].some.call(e.options||[],function(o){return o.value===v;})){e.value=v;e.dispatchEvent(new Event("change",{bubbles:true}));}}
 function apply(){
  ON.forEach(function(k){setBox(k,true);});
  OFF.forEach(function(k){setBox(k,false);});
  for(var k in SEL)setSel(k,SEL[k]);
  var p=document.querySelector('#prod button[data-p="a"]');if(p)p.click();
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
})();
