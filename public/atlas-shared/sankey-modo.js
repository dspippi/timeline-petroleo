/* sankey-modo.js: dois modos para o Sankey dos atlas (desktop e celular).
   - "oficial" (padrão): produção por bacia ou país → produção total → consumo interno e exportação por país.
     Não desenha rotas nem atribui a uma bacia o petróleo ou o gás que foi para um país: nenhuma fonte publica essa ligação.
   - "esquematico": o diagrama por rotas, com divisões por pesos fixos do atlas (estimativa, nível C). */
(function(){
"use strict";
const KEY="atlasSankeyModo:"+((location.pathname.match(/atlas-(brasil|eua|russia|oriente-medio)/)||[])[1]||"x");
let modo="oficial";
try{if(localStorage.getItem(KEY)==="esquematico")modo="esquematico";}catch(e){}
const oficial=()=>modo==="oficial";
function pool(M){
 if(!M||M.empty||!M.nodes)return M;
 const last=M.nodes.reduce((m,n)=>Math.max(m,n.col),0);
 const ori=M.nodes.filter(n=>n.col===0),dst=M.nodes.filter(n=>n.col===last);
 const cls=(ori[0]||{}).cls;
 const v=dst.reduce((s,n)=>s+n.v,0);
 const id="r:total";
 const nodes=ori.concat([{id,col:1,lab:"Produção total",desc:"Soma do ano. A origem por bacia não acompanha o produto até o país de destino.",v,cls,dom:true}],dst);
 const links=ori.map(n=>({s:"b:"+n.id.slice(2),t:id,v:n.v,k:"bm"}))
  .concat(dst.map(n=>({s:id,t:n.id,v:n.v,k:"md",cls:n.cls})));
 return Object.assign({},M,{nodes,links,oficial:true});}
function model(build,f,y,dom,sea){
 /* no modo oficial os filtros de mar e de consumo interno não se aplicam: ambos dependem da divisão por rota */
 return oficial()?pool(build(f,y,true,true)):build(f,y,dom,sea);}
const NOTA_OF="<b>Modo oficial.</b> À esquerda, a produção do ano por origem (os valores por bacia seguem a fonte do atlas e podem incluir estimativas); à direita, o consumo interno (produção menos exportação) e a exportação por país. As duas pontas se encontram só no total. ";
const NOTA_ES="<b>Modo esquemático (estimativa, nível C).</b> As rotas e a ligação entre origem e país de destino são repartidas por pesos fixos do atlas; nenhuma fonte publica essa divisão. ";
function foot(html){return (oficial()?NOTA_OF:NOTA_ES)+html;}
function note(txt){return oficial()?"Totais do ano; sem atribuição de origem a destino":"Esquemático (nível C). "+txt;}
function toggle(){modo=oficial()?"esquematico":"oficial";try{localStorage.setItem(KEY,modo);}catch(e){}}
function sync(btn,hide){
 btn.textContent=oficial()?"Oficial":"Esquemático";
 btn.title=oficial()?"Só totais publicados ou do atlas. Clique para ver o diagrama esquemático por rotas (estimativa)":"Rotas e ligações origem–destino estimadas. Clique para voltar ao modo oficial";
 btn.setAttribute("aria-pressed",String(!oficial()));
 (hide||[]).forEach(e=>{if(e)e.style.display=oficial()?"none":"";});}
function button(host,rerender,hideIds,cls){
 if(!host||host.querySelector("#skOf"))return;
 const b=document.createElement("button");b.type="button";b.id="skOf";b.className=cls||"sk-sc";
 const hide=()=>(hideIds||[]).map(i=>document.getElementById(i));
 b.addEventListener("click",e=>{e.stopPropagation();toggle();sync(b,hide());rerender();});
 host.insertBefore(b,host.firstChild);sync(b,hide());}
window.SankeyModo={model,foot,note,button,oficial,toggle,sync};
})();
