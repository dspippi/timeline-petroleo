/* gem-ui.js: capacidade nominal (Global Energy Monitor, nível A) separada do fluxo médio anual (estimativa, nível C).
   Lê o campo `gem` de PIPES/LNG e gera o bloco da ficha; guarda a opção "mostrar fluxos estimados".
   Os index.html, os m.js e o Mundo chamam window.GemUI (bloco da ficha e filtro de flowAt). */
(function(){
"use strict";
const KEY="atlasFluxosEstimados:"+((location.pathname.match(/atlas-(brasil|eua|russia|oriente-medio|mundo)/)||[])[1]||"x");
let on=true;
try{on=localStorage.getItem(KEY)!=="0";}catch(e){}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nf=v=>Number(v).toLocaleString("pt-BR",{maximumFractionDigits:v<10?1:0});
const ST={operating:"em operação",construction:"em construção",proposed:"proposto",shelved:"engavetado",cancelled:"cancelado",retired:"desativado",mothballed:"parado (conservado)",idled:"parado",idle:"parado"};
const PAIS={"Azerbaijan":"Azerbaijão","Bahrain":"Bahrein","Belarus":"Belarus","Bolivia":"Bolívia","Brazil":"Brasil","Canada":"Canadá","China":"China","Denmark":"Dinamarca","Egypt":"Egito","Finland":"Finlândia","Georgia":"Geórgia","Germany":"Alemanha","Iran":"Irã","Iraq":"Iraque","Israel":"Israel","Jordan":"Jordânia","Kazakhstan":"Cazaquistão","Kuwait":"Kuwait","Lebanon":"Líbano","Lithuania":"Lituânia","Oman":"Omã","Pakistan":"Paquistão","Poland":"Polônia","Qatar":"Catar","Russia":"Rússia","Saudi Arabia":"Arábia Saudita","Sweden":"Suécia","Syria":"Síria","Turkmenistan":"Turcomenistão","Türkiye":"Turquia","Ukraine":"Ucrânia","United Arab Emirates":"Emirados Árabes Unidos","United States":"Estados Unidos","Uzbekistan":"Uzbequistão","Yemen":"Iêmen"};
const paises=s=>s.split(/[,;]\s*/).map(p=>PAIS[p]||p).join(", ");
const link=(u,t)=>/^https:\/\/www\.gem\.wiki\//.test(u||"")?'<a href="'+esc(u)+'" target="_blank" rel="noopener">'+t+"</a>":t;
function css(){if(document.getElementById("gemCss"))return;const s=document.createElement("style");s.id="gemCss";
 s.textContent=".gemcap{margin:8px 0;border:1px solid var(--line,#ddd);border-radius:8px;padding:6px 9px;font-size:12px;line-height:1.4;text-align:left}.gemcap summary{cursor:pointer;font-weight:700}.gemcap ul{margin:6px 0 4px;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px}.gemcap li b{font-weight:600}.gemcap .gm{display:block;opacity:.75;font-size:11px}.gemcap p{margin:5px 0 0;font-size:10.5px;opacity:.75}.gemcap a{color:inherit}.gemest{margin:6px 0;font-size:11.5px;opacity:.8}";
 document.head.appendChild(s);}
function block(d){
 const g=d&&d.gem;if(!g)return "";css();
 let body,src;
 if(g.r){
  body="<ul>"+g.r.map(r=>{
   const nome=esc(r.n)+(r.t?" · "+esc(r.t):"");
   const num=[r.cap!=null?"<b>"+nf(r.cap)+" "+esc(r.u)+"</b>":"capacidade não informada",r.km!=null?nf(r.km)+" km":null,ST[r.s]||r.s].filter(Boolean).join(" · ");
   const meta=[r.c?paises(r.c):null,r.o?"Proprietário: "+esc(r.o):null].filter(Boolean).join(". ");
   return "<li>"+link(r.w,nome)+"<br>"+num+(meta?'<span class="gm">'+meta+"</span>":"")+"</li>";}).join("")+"</ul>";
  src=(g.r.some(r=>r.u==="Mm³/d")?"Global Energy Monitor, Global Gas Infrastructure Tracker (out/2026)":"Global Energy Monitor, Global Oil Infrastructure Tracker (jun/2026)")+", CC BY 4.0. Capacidade de projeto no registro atual; não é o volume transportado. Trechos e linhas paralelas não devem ser somados.";
 }else{
  const rows=Object.entries(g.mtpa||{}).map(([s,v])=>"<li>"+(ST[s]||esc(s))+": <b>"+nf(v)+" Mt/ano</b></li>").join("");
  body="<ul><li>"+link(g.w,esc(g.n))+(g.c?'<span class="gm">'+paises(g.c)+"</span>":"")+(g.op?'<span class="gm">Operador: '+esc(g.op)+"</span>":"")+(g.o?'<span class="gm">Proprietário: '+esc(g.o)+"</span>":"")+"</li>"+rows+"</ul>";
  src="Global Energy Monitor, terminais de GNL (GGIT, out/2026), CC BY 4.0. Capacidade nominal somada por situação das unidades; não é o volume movimentado.";
 }
 return '<details class="gemcap" open><summary>Capacidade nominal · nível A</summary>'+body+"<p>"+src+(g.p?" O registro do GEM cobre só parte do sistema desenhado no atlas.":"")+"</p></details>";}
/* valor publicado só vale como medido no próprio ano da série e em ano fechado */
function flow(f,Y){if(!f)return f;if(Y>=2026)f.est=true;return !on&&f.est?null:f;}
function label(f){return f&&f.est?" (estimativa, nível C)":"";}
function set(v){on=!!v;try{localStorage.setItem(KEY,on?"1":"0");}catch(e){}}
window.GemUI={block,flow,label,set,get on(){return on;}};

function desktop(){
 /* as funções do index.html vivem num bloco: os ganchos ficam lá (flowAt, renderInfo); aqui só entra a opção nos filtros */
 const lf=document.getElementById("lFlow");if(!lf||document.getElementById("lFlowEst"))return;
 const host=lf.closest("label")||lf.parentElement;
 const lab=document.createElement("label");lab.className=host.className;
 lab.innerHTML='<input type="checkbox" id="lFlowEst"> Incluir fluxos estimados (nível C)';
 host.insertAdjacentElement("afterend",lab);
 const cb=lab.querySelector("input");cb.checked=on;
 cb.addEventListener("change",()=>{set(cb.checked);
  lf.dispatchEvent(new Event("change",{bubbles:true}));
  try{const el=document.getElementById("info");if(el&&!el.hidden&&typeof window.renderInfo==="function")window.renderInfo(true);}catch(e){}});
}
if(!/-mobile\//.test(location.pathname)&&!/atlas-mundo/.test(location.pathname)){
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",desktop);else desktop();
}
})();
