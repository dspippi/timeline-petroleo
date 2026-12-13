// Atlas móvel do Oriente Médio: modo Explorar (mapa OU gráfico) + capítulos guiados.
// Reusa os dados de /atlas-oriente-medio/ (data.js, capitulos.js, fotos.js) e ativos compartilhados de /atlas-shared/.
(()=>{
const $=s=>document.querySelector(s);
const D=window.D||"/atlas-oriente-medio/";
const DS=window.DS||"../atlas-shared/";
const QS=new URLSearchParams(location.search);
const EMBEDDED=window.self!==window.top||QS.get("embed")==="1";
if(QS.get("embed")==="1")document.body.classList.add("embedded");
const {esc,md,flagSrc,trFoto:coreTrFoto,initLightbox,copyLinkBtn,initCopyLink}=window.AtlasMobileCore;
const trFoto=(T,st)=>coreTrFoto(T,st,D);
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const KO=20.08,KG=1000/365,YMIN=1299,YMAX=2026;
const nf=v=>Math.round(v).toLocaleString("pt-BR");
const fmtN=v=>(v>=100?Math.round(v/10)*10:v>=10?Math.round(v):Math.round(v*10)/10).toLocaleString("pt-BR");
const interp=(T,y)=>{if(!T)return null;if(T[y]!=null)return T[y];const ks=Object.keys(T).map(Number);const lo=ks.filter(k=>k<y),hi=ks.filter(k=>k>y);if(!lo.length||!hi.length)return null;const a=Math.max(...lo),b=Math.min(...hi);return T[a]+(T[b]-T[a])*(y-a)/(b-a);};
const opAt=(ops,y)=>{if(!ops||!ops.length)return null;let r=null;for(const o of ops){if(o[0]<=y&&(o[1]==null||y<o[1]))r=o}return r||(ops.some(o=>o[0]>y)?null:ops[ops.length-1])};
const bAt=(A,y)=>{if(!A||!A.length||y<A[0][0])return 0;y=Math.min(y,YMAX);for(let i=1;i<A.length;i++)if(y<=A[i][0]){const [a,va]=A[i-1],[b,vb]=A[i];return va+(vb-va)*(y-a)/(b-a);}return A[A.length-1][1];};
function pipeStatus(d,Y){
 if(d.st==="plan")return Y>=(d.yp||YMAX)?"plan":"hide";
 if(d.yHide&&Y>=d.yHide)return"hide";
 if(d.y>Y)return"hide";
 if(d.st==="destruido"&&Y>=d.yEnd)return"dead";
 if(d.st==="nunca")return"dead";
 if(d.st==="parado"&&Y>=2025)return"dead";
 return"on";}
const pL=(d,Y)=>d.py?d.L.filter((l,i)=>d.py[i]<=Y):d.L;

// ---------- estado ----------
let YEAR=+store.get("mOmYear")||YMAX;if(YEAR<YMIN||YEAR>YMAX)YEAR=YMAX;
let VIEW="map",CM="s";
const ON={oil:true,gas:true,pipe:true};
let CFUEL="o";

// ---------- tempo: eixo não linear (mais espaço para 1900–2026) ----------
const BP=[[1299,0],[1900,.14],[1933,.28],[1950,.42],[1973,.62],[1991,.78],[2026,1]];
function y2p(y){for(let i=1;i<BP.length;i++)if(y<=BP[i][0]){const[a,pa]=BP[i-1],[b,pb]=BP[i];return pa+(pb-pa)*(y-a)/(b-a);}return 1;}
function p2y(p){for(let i=1;i<BP.length;i++)if(p<=BP[i][1]){const[a,pa]=BP[i-1],[b,pb]=BP[i];return Math.round(a+(b-a)*(p-pa)/(pb-pa));}return YMAX;}
const MARCOS=[...new Set([...Object.keys(EVENTS).map(Number),...ERAS.map(e=>e[0])].filter(y=>y>=YMIN&&y<=YMAX))].sort((a,b)=>a-b);
const eraOf=y=>ERAS.find(x=>Math.min(y,YMAX)>=x[0]&&Math.min(y,YMAX)<x[1])||ERAS[ERAS.length-1];
$("#ticks").innerHTML=[1299,1908,1950,1973,2026].map(y=>`<i style="left:${y2p(y)*100}%">${y}</i>`).join("");

// ---------- dados do mapa ----------
let G=null;
const proj=d3.geoMercator();
const path=d3.geoPath(proj);
const svg=d3.select("#map"),gz=svg.append("g");
const gLand=gz.append("path").attr("fill","var(--land)").attr("stroke","none");
const gOm=gz.append("path").attr("fill","var(--om)").attr("stroke","var(--omEdge)").attr("stroke-width",1.2).attr("vector-effect","non-scaling-stroke");
const gBord=gz.append("path").attr("fill","none").attr("stroke","var(--cbord)").attr("stroke-width",.7).attr("vector-effect","non-scaling-stroke");
const gSea=gz.append("g");
const gPipe=gz.append("g");
const gLbl=svg.append("g");
const gMk=svg.append("g");
const gLng=svg.append("g");
let TR=d3.zoomIdentity,W=0,H=0;
const zoom=d3.zoom().scaleExtent([0.2,16]).on("zoom",e=>{if(e.sourceEvent)CURQ=null;TR=e.transform;gz.attr("transform",TR);placeMarkers();labels();});
svg.call(zoom).on("dblclick.zoom",null);
function fit(){
 const r=$("#mapv").getBoundingClientRect();W=r.width;H=r.height;if(!W||!G)return;
 const target=(typeof FOCO!=="undefined"&&FOCO&&G.focus)?G.focus:G.box;
 proj.fitExtent([[14,56],[W-14,H-64]],target);
 const a=proj([-180,80]),b=proj([180,-70]);
 zoom.extent([[0,0],[W,H]]).translateExtent([[Math.min(a[0],-W*.8),Math.min(a[1],-H*.8)],[Math.max(b[0],W*1.8),Math.max(b[1],H*1.8)]]);
 draw();if(CURQ)frameQ(0);
}
let CURQ=null;
function frameQ(ms){
 if(!CURQ||!G||!W||VIEW!=="map")return;
 const m=$("#mapv").getBoundingClientRect(),el=$("#sheet");let w=W,h=H;
 if(!el.hidden){if(el.offsetWidth<innerWidth*.9)w=Math.min(W,innerWidth-el.offsetWidth-m.left);else h=Math.min(H,innerHeight-el.offsetHeight-m.top);}
 const top=46,bot=8,side=10,a=proj([CURQ[0],CURQ[3]]),b=proj([CURQ[2],CURQ[1]]);
 const dx=Math.max(1,Math.abs(b[0]-a[0])),dy=Math.max(1,Math.abs(b[1]-a[1]));
 const k=Math.max(.2,Math.min(16,Math.min(Math.max(80,w-2*side)/dx,Math.max(80,h-top-bot)/dy)));
 const t=d3.zoomIdentity.translate(w/2-k*(a[0]+b[0])/2,(top+h-bot)/2-k*(a[1]+b[1])/2).scale(k);
 svg.interrupt();(ms?svg.transition().duration(ms):svg).call(zoom.transform,t);
}
$("#reset").onclick=()=>(CURQ=null,svg).transition().duration(350).call(zoom.transform,d3.zoomIdentity);

async function initGeo(){
 const r=await fetch(DS+"world_hi.json");
 if(!r.ok)throw new Error("world_hi.json HTTP "+r.status);
 const t=await r.json();
 const gs=t.objects.countries.geometries;
 const focusIds=new Set((typeof FOCO_ISO!=="undefined"?FOCO_ISO:[]).map(x=>String(x).padStart(3,"0")));
 G={
  t,
  land:topojson.merge(t,gs),
  focus:topojson.merge(t,gs.filter(g=>focusIds.has(String(g.id).padStart(3,"0")))),
  box:{type:"MultiPoint",coordinates:[[24,11],[64,42]]},
  mesh:topojson.mesh(t,t.objects.countries,(a,b)=>a!==b)
 };
 gLand.datum(G.land);fit();
}
const FOCUS_NAMES=new Set((typeof PAISES!=="undefined"?PAISES:[]).map(p=>p.n));
const SMALL_FOCUS=new Set(["bh","qa","kw"]);
let LABS=[];
function draw(){
 if(!G||!W)return;
 gLand.attr("d",path);
 gOm.attr("d",path(G.focus));
 gBord.attr("d",path(G.mesh));
 LABS=(typeof COUNTRIES!=="undefined"?COUNTRIES:[]).filter(l=>l[2]>2&&!FOCUS_NAMES.has(l[0])).map(l=>({n:l[0],p:l[1],a:l[2]}));
 layers();labels();
}
function labels(){
 if(!G)return;const k=TR.k,out=[];
 if(typeof PAISES!=="undefined"){
  for(const p of PAISES){
   if(SMALL_FOCUS.has(p.k)&&k<1.35)continue;
   const pt=proj([p.v[0],p.v[1]]);if(!pt)continue;
   const q=TR.apply(pt);if(q[0]<0||q[0]>W||q[1]<0||q[1]>H)continue;
   out.push({x:q[0],y:q[1],t:p.n.toUpperCase(),r:1});
  }
 }
 for(const l of LABS){
  if(l.a*k*k<28)continue;
  const p=proj(l.p);if(!p)continue;
  const q=TR.apply(p);if(q[0]<0||q[0]>W||q[1]<0||q[1]>H)continue;
  out.push({x:q[0],y:q[1],t:l.n});
 }
 gLbl.selectAll("text").data(out).join("text").attr("class",d=>d.r?"rlbl":"lbl").attr("x",d=>d.x).attr("y",d=>d.y).text(d=>d.t);
}

// ---------- campos, dutos, rotas marítimas e GNL ----------
let MK=[],LMK=[];
function layers(){
 const Y=YEAR,YY=Math.min(Y,YMAX);
 // rotas marítimas (SEA)
 const ss=[];if(ON.pipe&&typeof SEA!=="undefined")for(const d of SEA){if(!d.L||Y<d.y||(d.y1!=null&&Y>d.y1))continue;if(d.t==="oil"?!ON.oil:!ON.gas)continue;ss.push(d);}
 const ssel=gSea.selectAll("g.sr").data(ss,d=>d.n).join(e=>{const g=e.append("g").attr("class","sr");g.append("path").attr("class","v").attr("fill","none").attr("stroke-linecap","round").attr("vector-effect","non-scaling-stroke");g.append("path").attr("class","hit").attr("fill","none").attr("stroke","transparent").attr("stroke-width",14).attr("vector-effect","non-scaling-stroke").on("click",(ev,d)=>{ev.stopPropagation();showSea(d);});return g;});
 ssel.each(function(d){const geo={type:"LineString",coordinates:d.L};
  d3.select(this).select(".v").attr("d",path(geo)).attr("stroke",d.t==="oil"?"var(--oil)":"var(--gas)").attr("stroke-width",1.5).attr("stroke-dasharray","6 3 1.5 3").attr("opacity",.75).attr("vector-effect","non-scaling-stroke");
  d3.select(this).select(".hit").attr("d",path(geo));});
 // dutos
 const ps=[];if(ON.pipe)for(const d of PIPES){const s=pipeStatus(d,YY);if(s==="hide")continue;if(d.t==="oil"?!ON.oil:!ON.gas)continue;ps.push({d,s});}
 const sel=gPipe.selectAll("g.pp").data(ps,x=>x.d.n).join(e=>{const g=e.append("g").attr("class","pp");g.append("path").attr("class","v").attr("fill","none").attr("stroke-linecap","round").attr("vector-effect","non-scaling-stroke");g.append("path").attr("class","hit").attr("fill","none").attr("stroke","transparent").attr("stroke-width",16).attr("vector-effect","non-scaling-stroke").on("click",(ev,x)=>{ev.stopPropagation();showPipe(x.d);});return g;});
 sel.each(function(x){const {d,s}=x;const geo={type:"MultiLineString",coordinates:pL(d,YY)};
  d3.select(this).select(".v").attr("d",path(geo)).attr("stroke",d.t==="oil"?"var(--oil)":"var(--gas)").attr("stroke-width",s==="on"?1.9:1.4).attr("stroke-dasharray",s==="on"?null:"4 4").attr("opacity",s==="on"?.9:.55).attr("vector-effect","non-scaling-stroke");
  d3.select(this).select(".hit").attr("d",path(geo));});
 // campos
 MK=[];for(const d of FIELDS){if(d.st==="und"||d.st==="dev"||d.y==null||d.y>Y)continue;if(d.t==="oil"?!ON.oil:!ON.gas)continue;
  MK.push({d,r:4,xy:proj(d.c)});}
 const m=gMk.selectAll("g.mk").data(MK,x=>x.d.n).join(e=>{const g=e.append("g").attr("class","mk");g.append("circle").attr("class","hit").attr("fill","transparent");g.append("circle").attr("class","dot");g.on("click",(ev,x)=>{ev.stopPropagation();showField(x.d);});return g;});
 m.select(".dot").attr("r",x=>x.r).attr("fill",x=>x.d.t==="oil"?"var(--oil)":"var(--gas)").attr("fill-opacity",.88).attr("stroke",x=>x.d.t==="oil"?"var(--bg)":"var(--gasEdge)").attr("stroke-width",1);
 m.select(".hit").attr("r",x=>Math.max(15,x.r+6));
 m.order();
 // terminais de GNL (LNG)
 LMK=[];if(ON.gas&&ON.pipe&&typeof LNG!=="undefined")for(const d of LNG){if(!d.c||d.st==="plan"||d.y==null||d.y>Y)continue;LMK.push({d,xy:proj(d.c)});}
 const lm=gLng.selectAll("g.lmk").data(LMK,x=>x.d.n).join(e=>{const g=e.append("g").attr("class","lmk");g.append("circle").attr("r",15).attr("fill","transparent");g.append("path").attr("d","M0,-6.5L6,5L-6,5Z").attr("fill","var(--gas)").attr("stroke","var(--gasEdge)").attr("stroke-width",1.2);g.on("click",(ev,x)=>{ev.stopPropagation();showLng(x.d);});return g;});
 lm.order();
 placeMarkers();
 const nO=MK.filter(x=>x.d.t==="oil").length,nG=MK.length-nO;
 $("#mapnote").textContent=`${nO} ${nO===1?"campo":"campos"} de petróleo · ${nG} de gás${LMK.length?" · "+LMK.length+" GNL":""}`;
}
function placeMarkers(){
 gMk.selectAll("g.mk").attr("transform",x=>{const p=x.xy&&TR.apply(x.xy);return p?`translate(${p[0]},${p[1]})`:"translate(-99,-99)";});
 gLng.selectAll("g.lmk").attr("transform",x=>{const p=x.xy&&TR.apply(x.xy);return p?`translate(${p[0]},${p[1]})`:"translate(-99,-99)";});
}
svg.on("click",()=>closeSheet());

// ---------- fichas ----------
function opList(ops,Y){if(!ops||!ops.length)return "";const cur=opAt(ops,Math.min(Y,YMAX));return "<ol>"+ops.map(o=>`<li${o===cur?' class="cur"':""}>${o[0]??""}–${o[1]??"hoje"}: ${esc(o[2])}</li>`).join("")+"</ol>";}
function showField(d){
 const notes=(Array.isArray(d.note)?d.note:[d.note]).filter(Boolean).slice(0,2);
 openSheet(`<h3>${esc(d.n)}</h3><div class="sub">${d.t==="oil"?"Petróleo":"Gás"} · ${esc(d.b||"")}${d.dy?` · descoberto em ${d.dy}`:""}${d.y?` · produz desde ${d.y}`:""}</div>
 ${notes.length?notes.map(p=>`<p>${md(p)}</p>`).join(""):(d.d?`<p>${esc(d.d)}</p>`:"")}${d.ops&&d.ops.length?`<b style="font-size:13px">Operadores</b>${opList(d.ops,YEAR)}`:""}`);
}
function showPipe(d){
 const s=pipeStatus(d,Math.min(YEAR,YMAX));
 const st={on:"em operação",dead:"parado ou desativado",plan:"planejado"}[s]||"";
 const ds=(Array.isArray(d.desc)?d.desc:[d.desc]).filter(Boolean);
 openSheet(`<h3>${esc(d.n)}</h3><div class="sub">${d.t==="oil"?"Oleoduto":"Gasoduto"} · desde ${d.y} · ${st}</div>
 ${ds.slice(0,2).map(p=>`<p>${md(p)}</p>`).join("")}${d.ops&&d.ops.length?`<b style="font-size:13px">Operadores</b>${opList(d.ops,YEAR)}`:""}`);
}
function showSea(d){
 openSheet(`<h3>${esc(d.n)}</h3><div class="sub">${d.t==="oil"?"Rota marítima · petróleo":"Rota marítima · GNL"} · ${d.y}${d.y1?"–"+d.y1:"–hoje"}</div><p>${md(d.d||"")}</p>`);
}
function showLng(d){
 const o=d.op&&opAt(d.op,Math.min(YEAR,YMAX));
 openSheet(`<h3>${esc(d.n)}</h3><div class="sub">Terminal de GNL · ${esc(d.k||"")} · desde ${d.y}${d.cap?" · "+esc(d.cap):""}</div>${o?`<div class="sub">${esc(o[2])}</div>`:""}<p>${md(d.d||"")}</p>`);
}

// ---------- capítulos e sincronização de hash ----------
function emitHash(h){
 try{
  if(EMBEDDED&&window.parent)window.parent.postMessage({atlas:"hash",h},window.location.origin);
  else if(location.hash!==h)history.replaceState(null,"",location.pathname+location.search+h);
 }catch(e){}
}
function showChapters(){
 if(typeof TRAILS==="undefined"||!TRAILS.length){openSheet("<h3>Capítulos</h3><p>Lista de capítulos indisponível.</p>");return;}
 const caps=TRAILS.filter(t=>t.cap),thems=TRAILS.filter(t=>!t.cap);
 const item=(t,idx)=>`<button type="button" class="capitem" data-tid="${esc(t.id)}"><span><b>${t.cap?(idx+1)+" · ":""}${esc(t.t)}</b><small>${esc(t.sub||"")}</small></span><span class="cnum">${t.s.length} passos</span></button>`;
 openSheet(`<h3>Capítulos guiados</h3><div class="sub">Toque em um capítulo para ler passo a passo e acompanhar no mapa.</div>${caps.length?`<b style="font-size:12px;color:var(--mute);text-transform:uppercase">A história, em ordem</b><div class="caplist">${caps.map(item).join("")}</div>`:""}${thems.length?`<b style="font-size:12px;color:var(--mute);text-transform:uppercase">Temas</b><div class="caplist">${thems.map(item).join("")}</div>`:""}`);
}
function showChapterStep(id,idx,silent){
 const T=typeof TRAILS!=="undefined"&&TRAILS.find(t=>t.id===id);if(!T)return;
 const i=Math.max(0,Math.min(T.s.length-1,idx)),st=T.s[i];
 setYear(st.y);
 const hash="#"+T.id+"-"+(i+1);
 if(!silent)emitHash(hash);
 const body=Array.isArray(st.x)?st.x.map(p=>`<p>${md(p)}</p>`).join(""):(st.b?`<p>${md(st.b)}</p>`:"");
 const obsHtml=(()=>{if(!st.o)return"";const m=/^(no gráfico[^,]*),\s*/i.exec(st.o);const rot=m?"Observe "+m[1]:"Observe no mapa";const txt=m?st.o.slice(m[0].length):st.o;return `<div class="capobs"><b>${esc(rot)}:</b> ${md(txt)}</div>`;})();
 openSheet(`<div class="caphead"><button type="button" data-caplist="1">← Capítulos</button><span>${esc(T.t)} · passo ${i+1} de ${T.s.length}</span>${copyLinkBtn(hash)}</div><h3>${esc(st.t)}</h3><div class="sub">${st.ant?esc(st.ant):"Ano "+st.y}</div>${trFoto(T,st)}${i===0&&T.ideia?`<div class="capobs"><b>Ideia central:</b> ${md(T.ideia)}</div>`:""}${body}${obsHtml}<div class="capnav"><button type="button" data-step="${esc(T.id)}:${i-1}"${i<=0?" disabled":""}>‹ Anterior</button><button type="button" class="pri" data-step="${esc(T.id)}:${i+1}"${i>=T.s.length-1?" disabled":""}>Próximo ›</button></div>`);
 $("#sheet").classList.add("step");CURQ=st.q||null;frameQ(900);
}
function gotoHash(h){
 const m=/^#([\w-]+)-(\d+)$/.exec(h||"");
 if(!m)return;
 showChapterStep(m[1],Math.max(0,+m[2]-1),true);
}
$("#sbody").addEventListener("click",e=>{
 const it=e.target.closest("[data-tid]");if(it){showChapterStep(it.dataset.tid,0);return;}
 if(e.target.closest("[data-caplist]")){showChapters();return;}
 const st=e.target.closest("[data-step]");if(st&&!st.disabled){const[id,n]=st.dataset.step.split(":");showChapterStep(id,+n);}
});
function openSheet(h){CURQ=null;$("#sheet").classList.remove("step");$("#sbody").innerHTML=h;$("#sheet").hidden=false;$("#sheet").scrollTop=0;}
function closeSheet(){CURQ=null;$("#sheet").hidden=true;}
$("#sx").onclick=closeSheet;

// ---------- legenda do ano ----------
function eraItems(){const e=eraOf(YEAR);const out=[];for(const it of e[3]){const p=it.split("|");const txt=p[1]||"";const m=txt.match(/^(?:\*\*)?(\d{4})|\*\*(\d{4})/);const y0=m?+(m[1]||m[2]):null;if(y0!=null&&y0>YEAR)continue;out.push([y0,txt]);}return out.reverse();}
function caption(){const ev=EVENTS[YEAR];let t,dim=false;
 if(ev)t=ev;else{const y=[...MARCOS].reverse().find(m=>m<=YEAR&&EVENTS[m]);t=y?(/^\*\*\d{4}/.test(EVENTS[y])?EVENTS[y]:`**${y}**: ${EVENTS[y]}`):"";dim=true;}
 $("#cap").innerHTML=md(t);$("#cap").classList.toggle("dim",dim);$("#era").textContent=eraOf(YEAR)[2];
 const l=LEADERS.find(l=>YEAR+0.5>=l[1]&&YEAR+0.5<l[2]);if(l)$("#era").textContent=eraOf(YEAR)[2]+" · "+l[0];}
$("#cap").onclick=()=>{const e=eraOf(YEAR),it=eraItems();openSheet(`<h3>${esc(e[2])}</h3><div class="sub">${e[0]}–${Math.min(e[1],YMAX)} · até ${YEAR}</div><ul>${it.map(x=>`<li>${md(x[1])}</li>`).join("")||"<li>Sem texto para este ano.</li>"}</ul>`);};

// ---------- gráfico ----------
const cs=$("#chart");
const DMIN=1900,DMAX=2025,GKM=3.1863;// 1 Mtep/ano ≈ 3,186 Mm³/d (fator do Energy Institute)
let FROM=1900,TO=2025;
const TG={o:true,g:true,p:false,eu:true,jkm:false};
let WV="p";
// produção mundial (Energy Institute via Our World in Data) + série sintética do Golfo Pérsico a partir de BPROD
let WPD=null,WPL=null;const wpLoad=()=>WPL||(WPL=fetch(DS+"world_prod.json").then(r=>{if(!r.ok)throw new Error("HTTP "+r.status);return r.json();}).then(d=>{WPD=d;if(VIEW==="chart"&&CM==="w")chart();}).catch(()=>{WPL=null;}));
const SYN=(()=>{
 const o={};
 const mk=(nm,ns)=>{
  const r={};
  for(const k of ["o","g"]){
   const m={};
   for(const n of ns)for(const [y,v] of ((BPROD[n]||{})[k]||[]))m[y]=(m[y]||0)+v;
   const ys=Object.keys(m).map(Number).sort((a,b)=>a-b);
   if(!ys.length)continue;
   const y0=ys[0];
   r[k]=[y0,Array.from({length:ys[ys.length-1]-y0+1},(_,i)=>m[y0+i]==null?null:m[y0+i]/(k==="o"?KO:GKM))];
  }
  o[nm]=r;
 };
 PAISES.forEach(p=>mk(p.n,[p.n]));
 mk("Golfo Pérsico",PAISES.map(p=>p.n));
 return o;
})();
const wget=(root,c,k,y)=>{
 const d=(WPD&&WPD[root]&&WPD[root][c]&&WPD[root][c][k])||(root==="c"&&SYN[c]&&SYN[c][k]);
 if(!d)return null;const i=y-d[0];const v=i>=0&&i<d[1].length?d[1][i]:null;return v==null?null:(k==="o"?v*KO:v*GKM);
};
const wv=(c,k,y)=>wget("c",c,k,y),bv=(n,k,y)=>wget("b",n,k,y);
const bsh=(n,k,y)=>{const v=bv(n,k,y),w=wv("Mundo",k,y);return v!=null&&w?v/w*100:null;};
const HIL=FOCO?FOCO_NOME:"Golfo Pérsico";
const HCOL=FOCO?(PAISES.find(p=>p.n===FOCO_NOME)||{}).cor||"#b45309":"#b45309";
const wOm=(k,y)=>{const b=wv(HIL,k,y),w=wv("Mundo",k,y);return{b:b!=null&&w?b/w*100:null,w};};
const WHL=[
 [HIL,HCOL],
 ["Estados Unidos","#2f6fd6"],
 ["Arábia Saudita","#1b7f4b"],
 ["Rússia","#d32f2f"],
 ["Irã","#c0392b"]
].filter((x,i,a)=>a.findIndex(z=>z[0]===x[0])===i);
const WBL=[["OPEP","#7b3fa0"],["OPEP+","#a0522d"],["Oriente Médio","#e07b00"]];
const WMK=typeof WMK_EV!=="undefined"?WMK_EV:[];

const P_COL=new Map((typeof PAISES!=="undefined"?PAISES:[]).map(p=>[p.n,p.cor]));
const BCOLS=["#1b7f4b","#c0392b","#b9770e","#2471a3","#7d3c98","#8e2442","#117a65","#7f8c8d"];
const BC=n=>P_COL.get(n)||BCOLS[Math.max(0,BASINS.findIndex(b=>b.n===n))%BCOLS.length];
const nice=(lo,hi,n=4)=>d3.scaleLinear([lo,hi],[0,1]).nice(n).domain();
let CHX=null,CHCUR=null,CHW=[0,0],CHL=0,CHR=0;
function chart(){if(VIEW!=="chart")return;
 const sv=d3.select(cs);sv.selectAll("*").remove();
 const r=cs.getBoundingClientRect(),W=r.width,H=r.height;if(W<50||H<80)return;
 const fuel=CM==="s"?"":CFUEL,PG=fuel==="g",vis=d3.range(FROM,TO+1),g=sv.append("g");
 const px=CM==="w"?[]:fuel==="o"?[["p",y=>interp(PRICE,y),"--chBrent",null]].filter(s=>TG[s[0]]):fuel==="g"?[["eu",y=>interp(GASP.eu,y),"--gEu",null],["jkm",y=>interp(GASP.jkm,y),"--gJkm","6 3"]].filter(s=>TG[s[0]]):[["p",y=>interp(PRICE,y),"--chBrent",null]].filter(s=>TG[s[0]]);
 const hasPx=px.length>0;
 const m={t:22,b:22,l:46,r:(CM==="s"?40:8)+(hasPx?38:0)};if(CM==="w"&&WV==="b")m.r=10;
 const x=d3.scaleLinear([FROM,TO],[m.l,W-m.r]),yb=H-m.b;
 // faixas de épocas/governantes
 LEADERS.forEach((L,i)=>{const a=Math.max(FROM,L[1]),b=Math.min(TO+1,L[2]);if(b<=a)return;g.append("rect").attr("x",x(a)).attr("y",m.t).attr("width",x(b)-x(a)).attr("height",yb-m.t).attr("fill","var(--ink)").attr("opacity",i%2?.04:0);});
 const line=(f,sc)=>d3.line().defined(y=>f(y)!=null).x(y=>x(y)).y(y=>sc(f(y)))(vis);
 const axisL=(sc,col,lab,ticks=4)=>{const a=g.append("g").attr("transform",`translate(${m.l},0)`).call(d3.axisLeft(sc).ticks(ticks).tickSize(-(W-m.l-m.r)).tickFormat(d=>nf(Math.abs(d))));a.select(".domain").remove();a.selectAll("text").attr("fill",col);g.append("text").attr("x",2).attr("y",m.t-8).attr("font-size",11).attr("font-weight",700).attr("fill",col).text(lab);};
 const axisR=(sc,col,lab,off,fmt)=>{const a=g.append("g").attr("transform",`translate(${W-m.r+off},0)`).call(d3.axisRight(sc).ticks(4).tickFormat(fmt||(d=>nf(d))));a.selectAll("text").attr("fill",col);g.append("text").attr("x",off?W-2:W-m.r).attr("y",m.t-8).attr("text-anchor","end").attr("font-size",11).attr("font-weight",700).attr("fill",col).text(lab);return a;};
 let yL=null,legend=[];
 if(CM==="s"){
  const oM=d3.max(vis,y=>(interp(OIL,y)||0)*KO)||1,gM=d3.max(vis,y=>(interp(GAS,y)||0)*KG)||1;
  const yO=d3.scaleLinear(nice(0,oM*1.06),[yb,m.t]),yG=d3.scaleLinear(nice(0,gM*1.06),[yb,m.t]);yL=yO;
  axisL(yO,"var(--chOil)","kbpd");axisR(yG,"var(--gasTx)","Mm³/d",0);
  if(TG.o)g.append("path").attr("d",line(y=>{const v=interp(OIL,y);return v!=null?v*KO:null},yO)).attr("fill","none").attr("stroke","var(--chOil)").attr("stroke-width",2.6);
  if(TG.g)g.append("path").attr("d",line(y=>{const v=interp(GAS,y);return v!=null?v*KG:null},yG)).attr("fill","none").attr("stroke","var(--chGas)").attr("stroke-width",2.6);
 }else if(CM==="b"){
  const k=CFUEL,BS=BASINS.filter(b=>BPROD[b.n]&&BPROD[b.n][k]&&BPROD[b.n][k].length),ord=[...BS].sort((a,b)=>(BPROD[a.n][k][0]||[9999])[0]-(BPROD[b.n][k][0]||[9999])[0]);
  const st=d3.stack().keys(ord.map(b=>b.n)).value((y,n)=>bAt(BPROD[n][k],y))(vis);const mx=(st.length?d3.max(st[st.length-1],d=>d[1]):0)||1;
  yL=d3.scaleLinear(nice(0,mx*1.05),[yb,m.t]);axisL(yL,k==="o"?"var(--chOil)":"var(--gasTx)",k==="o"?"kbpd":"Mm³/d");
  const ar=d3.area().x(d=>x(d.data)).y0(d=>yL(d[0])).y1(d=>yL(d[1])).curve(d3.curveMonotoneX);
  g.append("g").selectAll("path").data(st).join("path").attr("d",ar).attr("fill",d=>BC(d.key)).attr("fill-opacity",.9).attr("stroke","var(--bg)").attr("stroke-width",.5);
  legend=ord.filter(b=>st.find(s=>s.key===b.n).some(v=>v[1]-v[0]>0.5)).map(b=>[BC(b.n),b.n]);
 }else if(CM==="w"){
  if(!WPD){wpLoad();g.append("text").attr("x",(m.l+W-m.r)/2).attr("y",(m.t+yb)/2).attr("text-anchor","middle").attr("font-size",12).attr("fill","var(--mute)").text("Carregando a produção mundial…");CHX=x;CHW=[FROM,TO];CHL=m.l;CHR=m.r;readout();return;}
  const k=CFUEL,col=k==="o"?"var(--chOil)":"var(--gasTx)",unit=k==="o"?"kbpd":"Mm³/d";
  if(WV==="b"){
   const mx=Math.min(100,d3.max(vis,y=>Math.max(...WBL.map(h=>bsh(h[0],k,y)||0),wOm(k,y).b||0))||50);
   yL=d3.scaleLinear(nice(0,mx*1.06),[yb,m.t]);axisL(yL,"var(--mute)","% da produção mundial");
   const L2=(f,def=()=>true)=>d3.line().defined(y=>def(y)&&f(y)!=null).x(y=>x(y)).y(y=>yL(f(y))).curve(d3.curveMonotoneX)(vis);
   WBL.forEach(([n,c])=>{
    if(n==="OPEP+"){g.append("path").attr("d",L2(y=>bsh(n,k,y),y=>y<=2017)).attr("fill","none").attr("stroke",c).attr("stroke-opacity",.45).attr("stroke-width",2).attr("stroke-dasharray","5 4");g.append("path").attr("d",L2(y=>bsh(n,k,y),y=>y>=2017)).attr("fill","none").attr("stroke",c).attr("stroke-width",2.6);}
    else g.append("path").attr("d",L2(y=>bsh(n,k,y),y=>n!=="OPEP"||y>=1960)).attr("fill","none").attr("stroke",c).attr("stroke-width",2.6);
   });
   g.append("path").attr("d",L2(y=>wOm(k,y).b)).attr("fill","none").attr("stroke",HCOL).attr("stroke-width",3);
   legend=[...WBL,[HIL,HCOL]].map(([n,c])=>[c,n]);
  }else{
   const mx=d3.max(vis,y=>d3.max(["URSS",...WHL.map(h=>h[0])],c=>wv(c,k,y)||0))||1;
   yL=d3.scaleLinear(nice(0,mx*1.06),[yb,m.t]);axisL(yL,col,unit);
   const ln=c=>d3.line().defined(y=>wv(c,k,y)!=null).x(y=>x(y)).y(y=>yL(wv(c,k,y))).curve(d3.curveMonotoneX)(vis);
   g.append("path").attr("d",d3.line().defined(y=>wv("URSS",k,y)!=null&&y<=1991).x(y=>x(y)).y(y=>yL(wv("URSS",k,y))).curve(d3.curveMonotoneX)(vis)).attr("fill","none").attr("stroke","#d32f2f").attr("stroke-width",2.2).attr("stroke-dasharray","6 3");
   WHL.forEach(([c,cl])=>g.append("path").attr("d",ln(c)).attr("fill","none").attr("stroke",cl).attr("stroke-width",c===HIL?3.2:2.4));
   legend=WHL.map(([c,cl])=>[cl,c]);
  }
  WMK.filter(([y])=>y>=FROM&&y<=TO).forEach(([y],i)=>{g.append("line").attr("x1",x(y)).attr("x2",x(y)).attr("y1",m.t).attr("y2",yb).attr("stroke","#7b3fa0").attr("stroke-opacity",.45).attr("stroke-dasharray","2 3");
   g.append("text").attr("x",x(y)+(x(y)>W-m.r-30?-2:2)).attr("text-anchor",x(y)>W-m.r-30?"end":"start").attr("y",m.t+10+(i%3)*11).attr("font-size",9.5).attr("fill","#7b3fa0").attr("paint-order","stroke").attr("stroke","var(--bg)").attr("stroke-width",3).text(y);});
 }
 // preço do petróleo / gás (eixo da direita)
 if(hasPx){const s0=px[0],mx0=d3.max(vis,y=>d3.max(px,s=>s[1](y)||0))||1,y$=d3.scaleLinear(nice(0,mx0*1.06),[yb,m.t]);const off=CM==="s"?38:0;
  const col0=PG?"var(--gEu)":`var(${s0[2]})`,lab0=PG?"US$/MMBtu":"US$/bbl";
  axisR(y$,col0,lab0,off,d=>nf(d));
  const drawPx=(s,sc)=>{const d=line(s[1],sc);if(!d)return;g.append("path").attr("d",d).attr("fill","none").attr("stroke","var(--bg)").attr("stroke-width",5).attr("stroke-opacity",.8).attr("pointer-events","none");g.append("path").attr("d",d).attr("fill","none").attr("stroke",`var(${s[2]})`).attr("stroke-width",2.2).attr("stroke-dasharray",s[3]).attr("stroke-linecap","round");};
  px.forEach(s=>drawPx(s,y$));}
 // eixo x e marcos
 g.append("g").attr("transform",`translate(0,${yb})`).call(d3.axisBottom(x).ticks(Math.min(7,TO-FROM)).tickFormat(d3.format("d")).tickSizeOuter(0)).selectAll("text").attr("fill","var(--mute)");
 g.selectAll(".tick line,.domain").attr("stroke","var(--line)");g.selectAll(".tick text").attr("font-size",10.5);
 Object.keys(EVENTS).map(Number).filter(v=>v>=FROM&&v<=TO).forEach(yv=>g.append("line").attr("x1",x(yv)).attr("x2",x(yv)).attr("y1",yb).attr("y2",yb-7).attr("stroke","var(--mute)").attr("stroke-width",2));
 [[1960,"OPEP (1960)"],[1973,"1º choque (1973)"]].forEach(([yv,lab])=>{
  if(FROM<=yv&&TO>=yv){const ux=x(yv),rt=ux>W-m.r-105;
   g.append("line").attr("x1",ux).attr("x2",ux).attr("y1",m.t).attr("y2",yb).attr("stroke","var(--verde)").attr("stroke-opacity",.55).attr("stroke-width",1.2).attr("stroke-dasharray","4 3").style("pointer-events","none");
   g.append("text").attr("x",ux+(rt?-3:3)).attr("y",m.t+10).attr("text-anchor",rt?"end":"start").attr("font-size",9.5).attr("font-weight",700).attr("fill","var(--verde)").attr("paint-order","stroke").attr("stroke","var(--bg)").attr("stroke-width",3).style("pointer-events","none").text(lab);}
 });
 CHCUR=g.append("line").attr("y1",m.t-2).attr("y2",yb).attr("stroke","var(--verde)").attr("stroke-width",1.8).style("pointer-events","none");
 CHX=x;CHW=[FROM,TO];CHL=m.l;CHR=m.r;
 $("#lg").innerHTML=legend.map(([c,n,k])=>`<span class="lg"><i${k==="dash"?' class="dash"':` style="background:${c}"`}></i>${esc(n)}</span>`).join("");
 $("#zr").textContent=FROM+"–"+TO;
 moveCursor();
}
function moveCursor(){if(!CHCUR||!CHX)return;const y=YEAR;const vis=y>=CHW[0]&&y<=CHW[1];CHCUR.style("display",vis?null:"none");if(vis)CHCUR.attr("x1",CHX(y)).attr("x2",CHX(y));readout();}
function readout(){const y=Math.min(DMAX,YEAR);let h=`<b>${YEAR}</b> · `;const el=$("#readout");
 if(YEAR<DMIN){el.innerHTML=`<b>${YEAR}</b>: o gráfico começa em ${DMIN}. Use o mapa para os anos anteriores.`;return;}
 const P=[];
 if(CM==="s"){const o=interp(OIL,y),gg=interp(GAS,y);
  if(TG.o&&o!=null)P.push(`<span class="o">petróleo <b>${nf(o*KO)}</b> kbpd</span>`);
  if(TG.g&&gg!=null)P.push(`<span class="g">gás <b>${nf(gg*KG)}</b> Mm³/d</span>`);
  if(TG.p&&interp(PRICE,y)!=null)P.push(`<span class="p">Brent <b>US$ ${fmtN(interp(PRICE,y))}</b></span>`);}
 else{const k=CFUEL,u=k==="o"?"kbpd":"Mm³/d";
  if(CM==="b"){const rows=BASINS.filter(b=>BPROD[b.n]&&BPROD[b.n][k]&&BPROD[b.n][k].length).map(b=>[b.n,bAt(BPROD[b.n][k],y)]).filter(r=>r[1]>0.5).sort((a,b)=>b[1]-a[1]);
   P.push(rows.length?`total <b>${nf(d3.sum(rows,r=>r[1]))}</b> ${u} · ${rows.slice(0,2).map(r=>esc(r[0])+" "+nf(r[1])).join(", ")}`:"sem dado neste ano");}
  else if(CM==="w"){const yw=Math.min(YEAR,2024);if(!WPD)P.push("carregando…");else if(WV==="b"){const parts=[[HIL,wOm(k,yw).b],...WBL.map(([n])=>[n,bsh(n,k,yw)])].filter(r=>r[1]!=null);P.push(parts.length?parts.map(r=>`${r[0]} <b>${fmtN(r[1])}%</b>`).join(" · "):"sem dado neste ano");}
   else{const parts=WHL.map(([c])=>[c==="Rússia"&&yw<=1991?"URSS":c,wv(c==="Rússia"&&yw<=1991?"URSS":c,k,yw)]).filter(r=>r[1]!=null);P.push(parts.length?parts.map(r=>`${r[0]} <b>${nf(r[1])}</b>`).join(" · ")+" "+u:"sem dado neste ano");}}
  if(!P.length)P.push("sem dado neste ano");}
 el.innerHTML=h+P.join(" · ");
}
// fonte e notas
const SRC={
 s:`<b>Séries.</b> Produção de petróleo e gás (${esc(FOCO_NOME)}): Energy Institute (Statistical Review) via Our World in Data; Omã e Bahrein incluem estimativas históricas. Brent: Energy Institute. Petróleo em kbpd (1 Mt/ano ≈ 20,08 kbpd); gás em Mm³/d (1 bcm/ano ≈ 2,74 Mm³/d).`,
 b:`<b>Produção por país.</b> Soma empilhada dos oito países do Golfo Pérsico (Arábia Saudita, Irã, Iraque, Kuwait, Emirados Árabes, Catar, Omã e Bahrein), a partir do Energy Institute; Omã e Bahrein incluem estimativas históricas (≈).`,
 w:`<b>Produção mundial.</b> Energy Institute, <i>Statistical Review of World Energy</i>, via Our World in Data (até 2024; antes de 1965, The Shift Data Portal). Petróleo em kbpd (1 Mtep/ano ≈ 20,08 kbpd); gás convertido de Mtep para Mm³/d (1 Mtep/ano ≈ 3,19 Mm³/d). Blocos: OPEP com os membros de cada ano; OPEP+ = OPEP mais 10 sócios do acordo de dez/2016.`
};
$("#csrc").onclick=()=>openSheet(`<h3>Fonte e notas</h3><p>${SRC[CM]}</p>`);
document.addEventListener("click",e=>{
 if($("#sheet").hidden)return;
 if(e.target.closest("#sheet,#csrc,#cap,#capBtn,.mk,.lmk,.pp,.sr"))return;
 if(VIEW==="chart")closeSheet();
});

// ---------- zoom do gráfico (pinça, botões e duplo toque) ----------
function setRange(a,b){const sp=Math.max(8,Math.min(DMAX-DMIN,b-a));a=Math.max(DMIN,Math.min(a,DMAX-sp));if(Math.round(a)===FROM&&Math.round(a+sp)===TO)return;FROM=Math.round(a);TO=Math.round(a+sp);chart();}
function zoomBy(f){const c=Math.max(FROM,Math.min(TO,YEAR)),sp=TO-FROM,ns=Math.max(8,Math.min(DMAX-DMIN,sp*f)),t=(c-FROM)/sp;setRange(c-t*ns,c-t*ns+ns);}
$("#zc").onclick=e=>{const b=e.target.closest("button");if(!b)return;const z=b.dataset.z;if(z==="in")zoomBy(.6);else if(z==="out")zoomBy(1.6);else{FROM=DMIN;TO=DMAX;chart();}};
const PT=new Map();let PIN=null,PINNED=false,LASTTAP=0,DOWN=null;
const zoomed=()=>!(FROM<=DMIN&&TO>=DMAX);
const yAtX=cx=>{if(!CHX)return null;const r=cs.getBoundingClientRect();return CHX.invert(cx-r.left);};
function pickAt(e){const y=yAtX(e.clientX);if(y==null)return;stop();setYear(Math.max(CHW[0],Math.min(CHW[1],Math.round(y))));}
cs.addEventListener("pointerdown",e=>{cs.setPointerCapture(e.pointerId);PT.set(e.pointerId,[e.clientX,e.clientY]);
 if(PT.size===2){const[a,b]=[...PT.values()];PINNED=true;DOWN=null;PIN={d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,c:yAtX((a[0]+b[0])/2),sp:TO-FROM};}
 else if(PT.size===1){PINNED=false;DOWN={x:e.clientX,f:FROM,t:TO,moved:false};if(!zoomed())pickAt(e);}});
cs.addEventListener("pointermove",e=>{if(!PT.has(e.pointerId))return;PT.set(e.pointerId,[e.clientX,e.clientY]);
 if(PT.size===2&&PIN){const[a,b]=[...PT.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1])||1;const mx=(a[0]+b[0])/2,r=cs.getBoundingClientRect();
  const sp=Math.max(8,Math.min(DMAX-DMIN,PIN.sp*PIN.d/d)),f=(mx-r.left-CHL)/Math.max(1,r.width-CHL-CHR);setRange(PIN.c-f*sp,PIN.c-f*sp+sp);}
 else if(PT.size===1&&!PINNED&&DOWN){
  if(zoomed()){const dx=e.clientX-DOWN.x;if(Math.abs(dx)>6)DOWN.moved=true;
   if(DOWN.moved){const ppy=(cs.getBoundingClientRect().width-CHL-CHR)/Math.max(1,DOWN.t-DOWN.f),dy=-dx/ppy;setRange(DOWN.f+dy,DOWN.t+dy);}}
  else pickAt(e);}});
const pend=e=>{const was=PT.size,d=DOWN;PT.delete(e.pointerId);if(PT.size<2)PIN=null;
 if(was===1&&!PINNED&&e.type==="pointerup"){
  if(d&&zoomed()&&!d.moved)pickAt(e);
  const t=Date.now();if(!(d&&d.moved)){if(t-LASTTAP<320){FROM=DMIN;TO=DMAX;chart();LASTTAP=0;}else LASTTAP=t;}}
 if(PT.size===0){PINNED=false;DOWN=null;}};
cs.addEventListener("pointerup",pend);cs.addEventListener("pointercancel",pend);

// botões de modo e séries
function buildChips(){const el=$("#chips2");let h="";
 const tg=(k,t,cls="")=>`<button data-s="${k}" class="${cls} ${TG[k]?"on":""}">${t}</button>`;
 if(CM!=="s")h+=`<button data-f="o" class="oil ${CFUEL==="o"?"on":""}">Petróleo</button><button data-f="g" class="gas ${CFUEL==="g"?"on":""}">Gás</button>`;
 if(CM==="s")h+=tg("o","Prod. petróleo","oil")+tg("g","Prod. gás","gas")+tg("p","Brent");
 else if(CM==="w")h+=`<button data-w="p" class="${WV==="p"?"on":""}">Países</button><button data-w="b" class="${WV==="b"?"on":""}">Blocos</button>`;
 else if(CFUEL==="o")h+=tg("p","Brent");
 else h+=tg("eu","Gás UE")+tg("jkm","GNL Ásia");
 el.innerHTML=h;
 document.querySelectorAll("#chips1 button").forEach(x=>x.classList.toggle("on",x.dataset.m===CM));}
$("#chips1").onclick=e=>{const b=e.target.closest("button");if(!b||!b.dataset.m)return;CM=b.dataset.m;if(CM==="w"&&!WPD)wpLoad();buildChips();chart();};
$("#chips2").onclick=e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.s)TG[b.dataset.s]=!TG[b.dataset.s];if(b.dataset.f)CFUEL=b.dataset.f;if(b.dataset.w)WV=b.dataset.w;buildChips();chart();};

// ---------- tema (dia/noite; padrão = sistema) ----------
const mq=matchMedia("(prefers-color-scheme: dark)");
const isDark=()=>{const t=document.documentElement.getAttribute("data-theme");return t?t==="dark":mq.matches;};
function themeIcon(){$("#theme").textContent=isDark()?"☀":"☾";$("#theme").setAttribute("aria-label",isDark()?"Mudar para o modo dia":"Mudar para o modo noturno");}
$("#theme").onclick=()=>{const t=isDark()?"light":"dark";document.documentElement.setAttribute("data-theme",t);store.set("mTheme",t);store.set("atlasTheme",t);themeIcon();};
mq.addEventListener&&mq.addEventListener("change",themeIcon);themeIcon();
window.addEventListener("message",e=>{
 if(e.origin!==window.location.origin)return;
 const d=e.data;
 if(d&&d.atlas==="theme"&&(d.theme==="light"||d.theme==="dark")){
  document.documentElement.setAttribute("data-theme",d.theme);
  themeIcon();
 }else if(d&&d.atlas==="goto"&&typeof d.h==="string"){
  gotoHash(d.h);
 }
});

// ---------- controles ----------
let raf=0;
function setYear(y,fromSlider){YEAR=Math.max(YMIN,Math.min(YMAX,Math.round(y)));if(!fromSlider)$("#slider").value=Math.round(y2p(YEAR)*1000);
 $("#yr").textContent=YEAR;store.set("mOmYear",YEAR);caption();
 cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{if(VIEW==="map")draw();else moveCursor();});}
$("#slider").addEventListener("input",e=>setYear(p2y(e.target.value/1000),true));
$("#prev").onclick=()=>{stop();const y=[...MARCOS].reverse().find(m=>m<YEAR);if(y)setYear(y);};
$("#next").onclick=()=>{stop();const y=MARCOS.find(m=>m>YEAR);if(y)setYear(y);};
let PL=null;function stop(){if(PL){clearInterval(PL);PL=null;$("#play").textContent="▶";}}
$("#play").onclick=()=>{if(PL)return stop();if(YEAR>=YMAX)setYear(YMIN);$("#play").textContent="❚❚";PL=setInterval(()=>{const step=YEAR<1900?15:1;if(YEAR>=YMAX)return stop();setYear(Math.min(YMAX,YEAR+step));},VIEW==="chart"?150:260);};
$("#view").onclick=e=>{const b=e.target.closest("button");if(!b)return;VIEW=b.dataset.v;store.set("mOmView",VIEW);applyView();};
function applyView(){document.querySelectorAll("#view button").forEach(x=>x.classList.toggle("on",x.dataset.v===VIEW));$("#mapv").hidden=VIEW!=="map";$("#chartv").hidden=VIEW!=="chart";closeSheet();
 if(VIEW==="map")requestAnimationFrame(()=>{fit();});else{buildChips();requestAnimationFrame(chart);}}
$("#mapchips").onclick=e=>{if(e.target.closest("#capBtn")){showChapters();return;}const b=e.target.closest("button[data-k]");if(!b)return;const k=b.dataset.k;ON[k]=!ON[k];b.classList.toggle("on",ON[k]);layers();};
addEventListener("resize",()=>{if(VIEW==="map")fit();else chart();});
addEventListener("orientationchange",()=>setTimeout(()=>VIEW==="map"?fit():chart(),250));

VIEW=store.get("mOmView")==="chart"?"chart":"map";
$("#slider").value=Math.round(y2p(YEAR)*1000);$("#yr").textContent=YEAR;caption();
initGeo().then(()=>{if(VIEW==="map")fit();if(location.hash)gotoHash(location.hash);}).catch(e=>{$("#mapnote").textContent="Não foi possível carregar o mapa.";console.error(e);});
initLightbox();initCopyLink("/oriente-medio");
applyView();
})();
