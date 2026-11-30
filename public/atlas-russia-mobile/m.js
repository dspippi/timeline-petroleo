// Atlas móvel: só modo Explorar, mapa OU gráfico. Reusa os dados de /atlas-russia/ (data.js, world_hi, hist_hi, base_*.json).
(()=>{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const md=s=>esc(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>");
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const KO=20.08,KG=1000/365,YMAX=2026;
const nf=v=>Math.round(v).toLocaleString("pt-BR");
const fmtN=v=>(v>=100?Math.round(v/10)*10:v>=10?Math.round(v):Math.round(v*10)/10).toLocaleString("pt-BR");
const interp=(T,y)=>{if(T[y]!=null)return T[y];const ks=Object.keys(T).map(Number);const lo=ks.filter(k=>k<y),hi=ks.filter(k=>k>y);if(!lo.length||!hi.length)return null;const a=Math.max(...lo),b=Math.min(...hi);return T[a]+(T[b]-T[a])*(y-a)/(b-a);};
const opAt=(ops,y)=>{let r=null;for(const o of ops){if(o[0]<=y&&(o[1]==null||y<o[1]))r=o}return r||(ops.some(o=>o[0]>y)?null:ops[ops.length-1])};
function fprodAt(d,y){const A=FPROD[d.n];if(!A||y<A[0][0])return 0;y=Math.min(y,2026);for(let i=1;i<A.length;i++)if(y<=A[i][0]){const [a,va]=A[i-1],[b,vb]=A[i];return va+(vb-va)*(y-a)/(b-a);}return A[A.length-1][1];}
const bAt=(A,y)=>{if(!A||!A.length||y<A[0][0])return 0;y=Math.min(y,2026);for(let i=1;i<A.length;i++)if(y<=A[i][0]){const [a,va]=A[i-1],[b,vb]=A[i];return va+(vb-va)*(y-a)/(b-a);}return A[A.length-1][1];};
const basOn=(d,Y)=>d.y<=Y&&!(d.e&&Y>d.e);
const BE=new Map(BASINS.filter(b=>b.e).map(b=>[b.n,b]));
const fieldBasOn=(d,Y)=>{const b=d.b&&BE.get(d.b.split(",")[0]);return !b||basOn(b,Y);};
function pipeStatus(d,Y){
 if(d.st==="plan")return Y>=(d.yp||2026)?"plan":"hide";
 if(d.yHide&&Y>=d.yHide)return"hide";
 if(d.y>Y)return"hide";
 if(d.st==="destruido"&&Y>=d.yEnd)return"dead";
 if(d.st==="nunca")return"dead";
 if(d.st==="parado"&&Y>=2025)return"dead";
 if(d.n.startsWith("Yamal")&&Y>=2022)return"dead";
 return"on";}
function flowAt(d,Y){const F=FLOW[d.n];if(!F)return null;const ks=Object.keys(F.p).map(Number).sort((a,b)=>a-b);if(Y<ks[0])return null;
 let v;if(Y>=ks[ks.length-1])v=F.p[ks[ks.length-1]];else{const a=ks.filter(k=>k<=Y).pop(),b=ks.find(k=>k>Y);v=F.p[a]+(F.p[b]-F.p[a])*(Y-a)/(b-a);}
 return{v:F.u==="bcm"?v*1000/365:v*KO,u:F.u==="bcm"?"Mm³/d":"kbpd",est:!(F.p[Y]!=null&&F.m==="d")};}
const pL=(d,Y)=>d.py?d.L.filter((l,i)=>d.py[i]<=Y):d.L;

// ---------- estado ----------
let YEAR=+store.get("mYear")||2026;if(YEAR<1480||YEAR>YMAX)YEAR=2026;
let VIEW="map",CM="s";
const ON={oil:true,gas:true,pipe:true};
let CFUEL="o";

// ---------- tempo: eixo não linear (mais espaço para o século XX) ----------
const BP=[[1480,0],[1700,.13],[1871,.27],[1917,.37],[1960,.52],[1991,.72],[2026,1]];
function y2p(y){for(let i=1;i<BP.length;i++)if(y<=BP[i][0]){const[a,pa]=BP[i-1],[b,pb]=BP[i];return pa+(pb-pa)*(y-a)/(b-a);}return 1;}
function p2y(p){for(let i=1;i<BP.length;i++)if(p<=BP[i][1]){const[a,pa]=BP[i-1],[b,pb]=BP[i];return Math.round(a+(b-a)*(p-pa)/(pb-pa));}return YMAX;}
const MARCOS=[...new Set([...Object.keys(EVENTS).map(Number),...ERAS.map(e=>e[0])].filter(y=>y>=1480&&y<=YMAX))].sort((a,b)=>a-b);
const eraOf=y=>ERAS.find(x=>Math.min(y,YMAX)>=x[0]&&Math.min(y,YMAX)<x[1])||ERAS[ERAS.length-1];
$("#ticks").innerHTML=[1500,1700,1871,1960,2026].map(y=>`<i style="left:${y2p(y)*100}%">${y}</i>`).join("");

// ---------- dados do mapa ----------
const BASEY=[1500,1530,1600,1650,1700,1715,1783,1800,1815,1880,1900,1914,1920,1930,1938,1945,1960];
const USSR_IDS=new Set(["643","804","112","498","440","428","233","268","051","031","398","860","795","417","762"]);
let G=null,HIST={},HK=[];const BASE={};
const proj=d3.geoMercator().rotate([-100,0]);
const path=d3.geoPath(proj);
const svg=d3.select("#map"),gz=svg.append("g");
const gLand=gz.append("path").attr("fill","var(--land)").attr("stroke","none");
const gRu=gz.append("path").attr("stroke-width",1.2).attr("vector-effect","non-scaling-stroke");
const gBord=gz.append("path").attr("fill","none").attr("stroke","var(--cbord)").attr("stroke-width",.7).attr("vector-effect","non-scaling-stroke");
const gSea=gz.append("g");
const gPipe=gz.append("g");
const gLbl=svg.append("g");
const gMk=svg.append("g");
const gLng=svg.append("g");
let TR=d3.zoomIdentity,W=0,H=0;
const zoom=d3.zoom().scaleExtent([1,14]).on("zoom",e=>{TR=e.transform;gz.attr("transform",TR);placeMarkers();labels();});
svg.call(zoom).on("dblclick.zoom",null);
function fit(){const r=$("#mapv").getBoundingClientRect();W=r.width;H=r.height;if(!W||!G)return;
proj.fitExtent([[6,56],[W-6,H-56]],G.ru);zoom.extent([[0,0],[W,H]]).translateExtent([[-W*.6,-H*.6],[W*1.6,H*1.6]]);draw(true);}
$("#reset").onclick=()=>svg.transition().duration(350).call(zoom.transform,d3.zoomIdentity);

function baseKey(Y){if(Y<1946)return BASEY.filter(b=>b<=Math.min(Y,1945)).pop()||1500;return Y<1992?(Y<1948?1945:1960):null;}
async function loadBase(k){if(BASE[k])return BASE[k];const p=fetch(D+"base_"+k+".json").then(r=>{if(!r.ok)throw new Error("base_"+k+" HTTP "+r.status);return r.json();}).catch(e=>{delete BASE[k];throw e;});return BASE[k]=p;}
async function initGeo(){
 const fj=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(u+" HTTP "+r.status);return r.json();});
 const [t,h]=await Promise.all([fj(D+"world_hi.json"),fj(D+"hist_hi.json")]);
 const gs=t.objects.countries.geometries;
 G={t,land:topojson.merge(t,gs),ussr:topojson.merge(t,gs.filter(g=>USSR_IDS.has(g.id))),ru:topojson.merge(t,gs.filter(g=>g.id==="643")),
  mesh:topojson.mesh(t,t.objects.countries,(a,b)=>a!==b),countries:topojson.feature(t,t.objects.countries).features};
 for(const k in h.objects)HIST[k]=topojson.feature(h,h.objects[k]).geometry;
 HK=Object.keys(HIST).map(Number).sort((a,b)=>a-b);
 gLand.datum(G.land);fit();}
let drawTok=0;
async function draw(force){
 if(!G||!W)return;const Y=YEAR,tok=++drawTok;gLand.attr("d",path);
 const bk=baseKey(Y);let ruShape,lines=null,labs;
 if(Y<1946){let k=HK[0];for(const h of HK)if(h<=Y)k=h;ruShape=HIST[k];}
 else ruShape=Y<1992?G.ussr:G.ru;
 if(bk){let b;try{b=await loadBase(bk);}catch(e){console.warn(e);return;}if(tok!==drawTok)return;lines={type:"MultiLineString",coordinates:b.m};labs=b.l;}
 else{lines=G.mesh;labs=COUNTRIES;}
 gRu.attr("d",path(ruShape)).attr("fill",Y<1918?"var(--emp)":Y<1992?"var(--ussr)":"var(--ru)").attr("stroke",Y<1918?"var(--empInk)":Y<1992?"var(--suLine)":"var(--ruLine)");gBord.attr("d",path(lines));
 LABS=labs.filter(l=>l[2]>2).map(l=>({n:l[0],p:l[1],a:l[2]}));
 RLBL=Y<1547?"GRÃO-PRINCIPADO DE MOSCOU":Y<1721?"CZARADO DA RÚSSIA":Y<1918?"IMPÉRIO RUSSO":Y<1922?"RÚSSIA SOVIÉTICA":Y<1992?"URSS":"RÚSSIA";
 layers();labels();}
let LABS=[],RLBL="";
function labels(){if(!G)return;const k=TR.k,out=[];
 const rp=TR.apply(proj([Y_LBL[0],Y_LBL[1]]));out.push({x:rp[0],y:rp[1],t:RLBL,r:1});
 for(const l of LABS){if(l.a*k*k<26)continue;const p=proj(l.p);if(!p)continue;const q=TR.apply(p);if(q[0]<0||q[0]>W||q[1]<0||q[1]>H)continue;out.push({x:q[0],y:q[1],t:l.n});}
 gLbl.selectAll("text").data(out).join("text").attr("class",d=>d.r?"rlbl":"lbl").attr("x",d=>d.x).attr("y",d=>d.y).text(d=>d.t);}
const Y_LBL=[75,63];

// ---------- campos e dutos ----------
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
 sel.each(function(x){const {d,s}=x;const geo={type:"MultiLineString",coordinates:pL(d,YY)};const f=flowAt(d,Math.min(YY,2025));const mx=d.t==="oil"?2000:300;const w=f?1.4+5*Math.min(1,f.v/mx):1.6;
  d3.select(this).select(".v").attr("d",path(geo)).attr("stroke",d.t==="oil"?"var(--oil)":"var(--gas)").attr("stroke-width",s==="on"?w:1.4).attr("stroke-dasharray",s==="on"?null:"4 4").attr("opacity",s==="on"?.9:.55).attr("vector-effect","non-scaling-stroke");
  d3.select(this).select(".hit").attr("d",path(geo));});
 // campos
 MK=[];for(const d of FIELDS){if(d.st==="und"||d.st==="dev"||d.y==null||d.y>Y)continue;if(!fieldBasOn(d,YY))continue;if(d.t==="oil"?!ON.oil:!ON.gas)continue;
  const v=fprodAt(d,YY);const r=v>0?Math.min(17,3.5+Math.sqrt(v)*.62):3;MK.push({d,r,v,xy:proj(d.c)});}
 MK.sort((a,b)=>b.r-a.r);
 const m=gMk.selectAll("g.mk").data(MK,x=>x.d.n).join(e=>{const g=e.append("g").attr("class","mk");g.append("circle").attr("class","hit").attr("fill","transparent");g.append("circle").attr("class","dot");g.on("click",(ev,x)=>{ev.stopPropagation();showField(x.d);});return g;});
 m.select(".dot").attr("r",x=>x.r).attr("fill",x=>x.d.t==="oil"?"var(--oil)":"var(--gas)").attr("fill-opacity",x=>x.v>0?.85:.4).attr("stroke",x=>x.d.t==="oil"?"var(--bg)":"var(--gasEdge)").attr("stroke-width",1);
 m.select(".hit").attr("r",x=>Math.max(15,x.r+6));
 m.order();
 // terminais de GNL (LNG)
 LMK=[];if(ON.gas&&ON.pipe&&typeof LNG!=="undefined")for(const d of LNG){if(!d.c||d.st==="plan"||d.y==null||d.y>Y)continue;LMK.push({d,xy:proj(d.c)});}
 const lm=gLng.selectAll("g.lmk").data(LMK,x=>x.d.n).join(e=>{const g=e.append("g").attr("class","lmk");g.append("circle").attr("r",15).attr("fill","transparent");g.append("path").attr("d","M0,-6.5L6,5L-6,5Z").attr("fill","var(--gas)").attr("stroke","var(--gasEdge)").attr("stroke-width",1.2);g.on("click",(ev,x)=>{ev.stopPropagation();showLng(x.d);});return g;});
 lm.order();
 placeMarkers();
 const nO=MK.filter(x=>x.d.t==="oil").length,nG=MK.length-nO;
 $("#mapnote").textContent=`${nO} ${nO===1?"campo":"campos"} de petróleo · ${nG} de gás${LMK.length?" · "+LMK.length+" GNL":""}${MK.some(x=>x.v>0)?" · círculo = produção":""}`;}
function placeMarkers(){
 gMk.selectAll("g.mk").attr("transform",x=>{const p=x.xy&&TR.apply(x.xy);return p?`translate(${p[0]},${p[1]})`:"translate(-99,-99)";});
 gLng.selectAll("g.lmk").attr("transform",x=>{const p=x.xy&&TR.apply(x.xy);return p?`translate(${p[0]},${p[1]})`:"translate(-99,-99)";});
}
svg.on("click",()=>closeSheet());

// ---------- ficha ----------
function opList(ops,Y){const cur=opAt(ops,Math.min(Y,YMAX));return '<ol>'+ops.map(o=>`<li${o===cur?' class="cur"':""}>${o[0]??""}–${o[1]??"hoje"}: ${esc(o[2])}</li>`).join("")+"</ol>";}
function showField(d){const Y=Math.min(YEAR,YMAX),v=fprodAt(d,Y),u=d.t==="oil"?"kbpd":"Mm³/d",cur=opAt(d.ops,Y);
 const notes=(Array.isArray(d.note)?d.note:[d.note]).filter(Boolean).slice(0,2);
 openSheet(`<h3>${esc(d.n)}</h3><div class="sub">${d.t==="oil"?"Petróleo":"Gás"} · ${esc(d.b||"")}${d.dy?` · descoberto em ${d.dy}`:""}${d.y?` · produz desde ${d.y}`:""}</div>
 <div class="big ${d.t==="oil"?"o":"g"}">${v>0?"≈ "+fmtN(v)+" "+u:"sem dado de produção"}</div><div class="sub">em ${YEAR}${cur?" · "+esc(cur[2]):""}</div>
 ${d.d?`<p>${esc(d.d)}</p>`:""}${notes.map(p=>`<p>${md(p)}</p>`).join("")}<b style="font-size:13px">Operadores</b>${opList(d.ops,YEAR)}`);}
function showPipe(d){const Y=Math.min(YEAR,YMAX),f=flowAt(d,Math.min(Y,2025)),s=pipeStatus(d,Y);
 const st={on:"em operação",dead:"parado ou destruído",plan:"planejado"}[s]||"";
 const ds=(Array.isArray(d.desc)?d.desc:[d.desc]).filter(Boolean);
 openSheet(`<h3>${esc(d.n)}</h3><div class="sub">${d.t==="oil"?"Oleoduto":"Gasoduto"} · desde ${d.y} · ${st}</div>
 ${f?`<div class="big ${d.t==="oil"?"o":"g"}">${f.v<0.5?"sem fluxo":(f.est?"≈ ":"")+nf(f.v)+" "+f.u}</div><div class="sub">fluxo médio em ${Math.min(YEAR,2025)}${f.est?" (estimado)":""}</div>`:""}
 ${ds.slice(0,2).map(p=>`<p>${md(p)}</p>`).join("")}${d.ops?`<b style="font-size:13px">Operadores</b>${opList(d.ops,YEAR)}`:""}`);}
function showSea(d){
 openSheet(`<h3>${esc(d.n)}</h3><div class="sub">${d.t==="oil"?"Rota marítima · petróleo":"Rota marítima · GNL"} · ${d.y}${d.y1?"–"+d.y1:"–hoje"}</div><p>${md(d.d||"")}</p>`);}
function showLng(d){const o=d.op&&opAt(d.op,Math.min(YEAR,YMAX));
 openSheet(`<h3>${esc(d.n)}</h3><div class="sub">Terminal de GNL · ${esc(d.k||"")} · desde ${d.y}${d.cap?" · "+esc(d.cap):""}</div>${o?`<div class="sub">${esc(o[2])}</div>`:""}<p>${md(d.d||"")}</p>`);}
function showChapters(){
 if(typeof TRAILS==="undefined"){openSheet("<h3>Capítulos</h3><p>Lista de capítulos indisponível.</p>");return;}
 const caps=TRAILS.filter(t=>t.cap),thems=TRAILS.filter(t=>!t.cap);
 const item=(t,idx)=>`<button type="button" class="capitem" data-tid="${esc(t.id)}"><span><b>${t.cap?(idx+1)+" · ":""}${esc(t.t)}</b><small>${esc(t.sub||"")}</small></span><span class="cnum">${t.s.length} passos</span></button>`;
 openSheet(`<h3>Capítulos guiados</h3><div class="sub">Toque em um capítulo para ler passo a passo e acompanhar no mapa.</div><b style="font-size:12px;color:var(--mute);text-transform:uppercase">A história, em ordem</b><div class="caplist">${caps.map(item).join("")}</div><b style="font-size:12px;color:var(--mute);text-transform:uppercase">Temas</b><div class="caplist">${thems.map(item).join("")}</div>`);}
function showChapterStep(id,idx){
 const T=typeof TRAILS!=="undefined"&&TRAILS.find(t=>t.id===id);if(!T)return;
 const i=Math.max(0,Math.min(T.s.length-1,idx)),st=T.s[i];
 setYear(st.y);
 openSheet(`<div class="caphead"><button type="button" data-caplist="1">← Capítulos</button><span>${esc(T.t)} · passo ${i+1} de ${T.s.length}</span></div><h3>${esc(st.t)}</h3><div class="sub">Ano ${st.y}</div>${i===0&&T.ideia?`<div class="capobs"><b>Ideia central:</b> ${md(T.ideia)}</div>`:""}<p>${md(st.b||"")}</p>${st.o?`<div class="capobs"><b>Observe no mapa:</b> ${md(st.o)}</div>`:""}<div class="capnav"><button type="button" data-step="${esc(T.id)}:${i-1}"${i<=0?" disabled":""}>‹ Anterior</button><button type="button" class="pri" data-step="${esc(T.id)}:${i+1}"${i>=T.s.length-1?" disabled":""}>Próximo ›</button></div>`);}
$("#sbody").addEventListener("click",e=>{
 const it=e.target.closest("[data-tid]");if(it){showChapterStep(it.dataset.tid,0);return;}
 if(e.target.closest("[data-caplist]")){showChapters();return;}
 const st=e.target.closest("[data-step]");if(st&&!st.disabled){const[id,n]=st.dataset.step.split(":");showChapterStep(id,+n);}
});
function openSheet(h){$("#sbody").innerHTML=h;$("#sheet").hidden=false;$("#sheet").scrollTop=0;}
function closeSheet(){$("#sheet").hidden=true;}
$("#sx").onclick=closeSheet;

// ---------- legenda do ano ----------
function eraItems(){const e=eraOf(YEAR);const out=[];for(const it of e[3]){const p=it.split("|");const txt=p[1]||"";const m=txt.match(/\*\*(\d{4})/);const y0=m?+m[1]:null;if(y0!=null&&y0>YEAR)continue;out.push([y0,txt]);}return out.reverse();}
function caption(){const ev=EVENTS[YEAR];let t,dim=false;
 if(ev)t=ev;else{const y=[...MARCOS].reverse().find(m=>m<=YEAR&&EVENTS[m]);t=y?`${y}: ${EVENTS[y]}`:"";dim=true;}
 $("#cap").textContent=t;$("#cap").classList.toggle("dim",dim);$("#era").textContent=eraOf(YEAR)[2];
 const l=LEADERS.find(l=>YEAR+0.5>=l[1]&&YEAR+0.5<l[2]);if(l)$("#era").textContent=eraOf(YEAR)[2]+" · "+l[0];}
$("#cap").onclick=()=>{const e=eraOf(YEAR),it=eraItems();openSheet(`<h3>${esc(e[2])}</h3><div class="sub">${e[0]}–${Math.min(e[1],YMAX)} · até ${YEAR}</div><ul>${it.map(x=>`<li>${md(x[1])}</li>`).join("")||"<li>Sem texto para este ano.</li>"}</ul>`);};

// ---------- gráfico ----------
const cs=$("#chart");
const DMIN=1895,DMAX=2025,GKM=3.1863;// 1 Mtep/ano ≈ 11,63 TWh ÷ 36 TWh/bcm × 1000/365 ≈ 3,186 Mm³/d (fator do Energy Institute)
let FROM=1900,TO=2025;
const TG={o:true,g:true,p:false,fx:false,eu:true,jkm:false};
let WV="p";
const BCMD=1000/365;
// produção mundial por país (Energy Institute via Our World in Data): baixa só ao abrir o modo Mundo
let WPD=null,WPL=null;const wpLoad=()=>WPL||(WPL=fetch(D+"world_prod.json").then(r=>{if(!r.ok)throw new Error("HTTP "+r.status);return r.json();}).then(d=>{WPD=d;if(VIEW==="chart"&&CM==="w")chart();}).catch(()=>{WPL=null;}));
const wget=(root,c,k,y)=>{const d=WPD&&WPD[root]&&WPD[root][c]&&WPD[root][c][k];if(!d)return null;const i=y-d[0];const v=i>=0&&i<d[1].length?d[1][i]:null;return v==null?null:(k==="o"?v*KO:v*GKM);};
const wv=(c,k,y)=>wget("c",c,k,y),bv=(n,k,y)=>wget("b",n,k,y);
const bsh=(n,k,y)=>{const v=bv(n,k,y),w=wv("Mundo",k,y);return v!=null&&w?v/w*100:null;};
const wRu=(k,y)=>{const r=wv("Rússia",k,y),u=wv("URSS",k,y),w=wv("Mundo",k,y);return{r:r!=null&&w?r/w*100:null,u:u!=null&&w?u/w*100:null,w};};
const WHL=[["Estados Unidos","#2f6fd6"],["Rússia","#d32f2f"],["Arábia Saudita","#1b7f3b"],["Brasil","#e0a100"]];
const WBL=[["OPEP","#7b3fa0"],["OPEP+","#a0522d"],["Oriente Médio","#e07b00"]];
const WMK=typeof WMK_EV!=="undefined"?WMK_EV:[];
// comércio por país
const TPAL=["#4e79a7","#f28e2b","#e15759","#76b7b2","#edc948","#ff9da7","#9c755f","#2f6497","#d37295","#a0cbe8","#8cd17d","#b6992d"];
function tradeAt(y){const T=TRADE;y=Math.min(y,2025);let i=-1;T.forEach((b,j)=>{if(b.y<=y)i=j;});if(i<0)return null;
 let s0=0;for(let j=i;j>=0;j--)if(T[j].brk){s0=j;break;}
 const out={};
 ["oe","ge","oi","gi"].forEach(k=>{let p=-1;for(let j=i;j>=s0;j--)if(T[j][k]){p=j;break;}if(p<0){out[k]=[];return;}
  let q=-1;for(let j=i+1;j<T.length;j++){if(T[j].brk)break;if(T[j][k]){q=j;break;}}
  const A=T[p][k],B=q>=0?T[q][k]:null,t=B?(y-T[p].y)/(T[q].y-T[p].y):0;
  const names=new Set([...Object.keys(A),...Object.keys(B||{})]);
  out[k]=[...names].map(n=>{const v0=A[n]||0,v1=B?(B[n]||0):v0;return [n,v0+(v1-v0)*t];}).filter(r=>r[1]>0.05).sort((a,b)=>b[1]-a[1]);});
 return out;}
function tradeSeries(k,years){const cv=k==="g"?BCMD:1;
 const rows=years.map(y=>{const t=y>=1900?tradeAt(y):null;const E=new Map((t?t[k+"e"]:[]).map(r=>[r[0],r[1]*cv])),I=new Map((t?t[k+"i"]:[]).map(r=>[r[0],r[1]*cv]));
  const se=d3.sum([...E.values()]),tt=se>0?interp(TTOT[k],y):null;return{y,E,I,eTot:tt!=null?Math.max(se,tt*cv):se,iTot:d3.sum([...I.values()])};});
 const rank=(f,n)=>{const m=new Map();rows.forEach(r=>r[f].forEach((v,c)=>m.set(c,Math.max(m.get(c)||0,v))));return [...m].sort((a,b)=>b[1]-a[1]).slice(0,n).map(d=>d[0]);};
 const topE=rank("E",8),topI=rank("I",4),TC=new Map();[...topE,...topI].forEach(c=>{if(!TC.has(c))TC.set(c,TPAL[TC.size%TPAL.length]);});
 return{rows,topE,topI,TC,eMax:d3.max(rows,r=>r.eTot)||0,iMax:d3.max(rows,r=>r.iTot)||0};}
// produção por empresa
const CCOL={sov:"#c62828",branobel:"#795548",socar:"#00838f",gazprom:"#1565c0",rosneft:"#ef6c00",lukoil:"#7b1fa2",surgut:"#5d4037",yukos:"#2e7d32",sibneft:"#0288d1",tnk:"#00897b",novatek:"#3949ab",tatneft:"#9e9d24",bashneft:"#ad1457",transneft:"#546e7a",naftogaz:"#4fc3f7",exxon:"#455a64",shell:"#f9a825",cnpc:"#d81b60",chevron:"#0097a7",total:"#e64a19",sidanco:"#6d4c41",russneft:"#827717",estatal:"#ef9a9a",slavneft:"#5c6bc0",onako:"#c0ca33",vnk:"#4db6ac",outras:"#c9cdd1"};
const cpAt=(A,y)=>{if(!A||y<A[0][0])return 0;for(let i=1;i<A.length;i++)if(y<=A[i][0]){const[a,va]=A[i-1],[b,vb]=A[i];return va+(vb-va)*(y-a)/(b-a);}return A[A.length-1][1];};
function compOf(str){const sov=COMP[0];if(sov.re.test(str))return sov;let best=null,bi=1e9;for(const c of COMP){if(c===sov)continue;const m=str.match(c.re);if(m&&m.index<bi){bi=m.index;best=c;}}return best;}
const EPC=new Map();
function eprod(y,f){const key=y+f+(G?1:0);if(EPC.has(key))return EPC.get(key);
 if(f==="o"&&y>=1920){const tv=interp(y<=1991?OILT:OIL,y),tot=tv?tv*KO:0,M=new Map();
  if(y<=1992){if(tot)M.set("sov",tot);}else{for(const k in COMPPROD){const v=cpAt(COMPPROD[k],y)*KO;if(v>0.5)M.set(k,v);}const sum=d3.sum([...M.values()]);if(tot>sum)M.set("outras",tot-sum);}
  const r={M,tot:Math.max(tot,d3.sum([...M.values()]))};EPC.set(key,r);return r;}
 const r0=eprod0(y,f);const tq=f==="o"&&y<1920?interp(OILT,y):null;
 if(f==="o"&&y<1920&&(r0.tot>0||tq)){const T0=tq?tq*KO:r0.tot,b=Math.min(T0,cpAt(COMPPROD.branobel,y)*KO),M=new Map();if(b>0.05)M.set("branobel",b);if(T0-b>0.05)M.set("outras",T0-b);const r={M,tot:T0};EPC.set(key,r);return r;}
 return r0;}
function eprod0(y,f){const M=new Map();const geo=G?(y>1991?G.ru:y>=1922?G.ussr:null):null;
 FIELDS.forEach(d=>{if(d.t!==(f==="o"?"oil":"gas"))return;const v=fprodAt(d,y);if(!v)return;
  if(geo){const k2=y>1991?"r":"u";d.__in=d.__in||{};if(d.__in[k2]===undefined)d.__in[k2]=d3.geoContains(geo,d.c);if(!d.__in[k2])return;}
  const o=opAt(d.ops,y);let c=o?compOf(o[2]):null;if(c&&c.k==="sov"&&y>1991){c=null;for(const z of COMP)if(z.k!=="sov"&&z.re.test(o[2])){c=z;break;}}const k=c?c.k:"outras";M.set(k,(M.get(k)||0)+v);});
 const tv=f==="o"?interp(y<=1991?OILT:OIL,y):interp(y<=1991?GAST:GAS,y),tot=tv?tv*(f==="o"?KO:KG):0,sum=d3.sum([...M.values()]);
 if(tot>sum)M.set("outras",(M.get("outras")||0)+tot-sum);return{M,tot:Math.max(tot,sum)};}
const BCOLS=["#1b9e77","#d9a21a","#7570b3","#a9a5e3","#c96a1a","#76cdb2","#e7298a","#66a61e","#a6761d","#4fa8e8"];
const BC=n=>{const i=BASINS.findIndex(b=>b.n===n);return BCOLS[(i<0?0:i)%BCOLS.length];};
const cname=k=>k==="outras"?"Outras":(COMP.find(c=>c.k===k)||{n:k}).n.replace(/ \(.*\)$/,"").replace(/ \/ .*/,"");
const nice=(lo,hi,n=4)=>d3.scaleLinear([lo,hi],[0,1]).nice(n).domain();
let CHX=null,CHCUR=null,CHW=[0,0],CHL=0,CHR=0;
function chart(){if(VIEW!=="chart")return;const sv=d3.select(cs);sv.selectAll("*").remove();
 const r=cs.getBoundingClientRect(),W=r.width,H=r.height;if(W<50||H<80)return;
 const fuel=CM==="s"?"":CFUEL,PG=fuel==="g",vis=d3.range(FROM,TO+1),g=sv.append("g");
 const px=(CM==="w"||CM==="t")?[]:fuel==="o"?[["p",y=>interp(PRICE,y),"--chBrent",null],["fx",y=>interp(FX,y),"--fx","2 3"]].filter(s=>TG[s[0]]):fuel==="g"?[["eu",y=>interp(GASP.eu,y),"--gEu",null],["jkm",y=>interp(GASP.jkm,y),"--gJkm","6 3"]].filter(s=>TG[s[0]]):[["p",y=>interp(PRICE,y),"--chBrent",null],["fx",y=>interp(FX,y),"--fx","2 3"]].filter(s=>TG[s[0]]);
 const hasPx=px.length>0;
 const m={t:22,b:22,l:46,r:(CM==="s"?40:8)+(hasPx?38:0)};if(CM==="w"&&WV==="b")m.r=10;
 const x=d3.scaleLinear([FROM,TO],[m.l,W-m.r]),yb=H-m.b;
 // faixas dos governantes
 LEADERS.forEach((L,i)=>{const a=Math.max(FROM,L[1]),b=Math.min(TO+1,L[2]);if(b<=a)return;g.append("rect").attr("x",x(a)).attr("y",m.t).attr("width",x(b)-x(a)).attr("height",yb-m.t).attr("fill","var(--ink)").attr("opacity",i%2?.04:0);});
 const line=(f,sc)=>d3.line().defined(y=>f(y)!=null).x(y=>x(y)).y(y=>sc(f(y)))(vis);
 const axisL=(sc,col,lab,ticks=4)=>{const a=g.append("g").attr("transform",`translate(${m.l},0)`).call(d3.axisLeft(sc).ticks(ticks).tickSize(-(W-m.l-m.r)).tickFormat(d=>nf(Math.abs(d))));a.select(".domain").remove();a.selectAll("text").attr("fill",col);g.append("text").attr("x",2).attr("y",m.t-8).attr("font-size",11).attr("font-weight",700).attr("fill",col).text(lab);};
 const axisR=(sc,col,lab,off,fmt)=>{const a=g.append("g").attr("transform",`translate(${W-m.r+off},0)`).call(d3.axisRight(sc).ticks(4).tickFormat(fmt||(d=>nf(d))));a.selectAll("text").attr("fill",col);g.append("text").attr("x",off?W-2:W-m.r).attr("y",m.t-8).attr("text-anchor","end").attr("font-size",11).attr("font-weight",700).attr("fill",col).text(lab);return a;};
 let yL=null,legend=[],extra={};
 if(CM==="s"){
  const oM=d3.max(vis,y=>Math.max((interp(OIL,y)||0),(interp(OILT,y)||0))*KO)||1,gM=d3.max(vis,y=>(interp(GAS,y)||0)*KG)||1;
  const yO=d3.scaleLinear(nice(0,oM*1.06),[yb,m.t]),yG=d3.scaleLinear(nice(0,gM*1.06),[yb,m.t]);yL=yO;
  axisL(yO,"var(--chOil)","kbpd");axisR(yG,"var(--gasTx)","Mm³/d",0);
  if(TG.o){g.append("path").attr("d",line(y=>{const v=interp(OILT,y);return v!=null?v*KO:null},yO)).attr("fill","none").attr("stroke","var(--chOil)").attr("stroke-width",1.8).attr("stroke-dasharray","5 3");
   g.append("path").attr("d",line(y=>{const v=interp(OIL,y);return v!=null?v*KO:null},yO)).attr("fill","none").attr("stroke","var(--chOil)").attr("stroke-width",2.6);}
  if(TG.g)g.append("path").attr("d",line(y=>{const v=interp(GAS,y);return v!=null?v*KG:null},yG)).attr("fill","none").attr("stroke","var(--chGas)").attr("stroke-width",2.6);
 }else if(CM==="b"){
  const k=CFUEL,BS=BASINS.filter(b=>BPROD[b.n]&&BPROD[b.n][k].length),ord=[...BS].sort((a,b)=>(BPROD[a.n][k][0]||[9999])[0]-(BPROD[b.n][k][0]||[9999])[0]);
  const st=d3.stack().keys(ord.map(b=>b.n)).value((y,n)=>bAt(BPROD[n][k],y))(vis);const mx=d3.max(st[st.length-1],d=>d[1])||1;
  yL=d3.scaleLinear(nice(0,mx*1.05),[yb,m.t]);axisL(yL,k==="o"?"var(--chOil)":"var(--gasTx)",k==="o"?"kbpd":"Mm³/d");
  const ar=d3.area().x(d=>x(d.data)).y0(d=>yL(d[0])).y1(d=>yL(d[1])).curve(d3.curveMonotoneX);
  g.append("g").selectAll("path").data(st).join("path").attr("d",ar).attr("fill",d=>BC(d.key)).attr("fill-opacity",.9).attr("stroke","var(--bg)").attr("stroke-width",.5);
  legend=ord.filter(b=>st.find(s=>s.key===b.n).some(v=>v[1]-v[0]>0.5)).map(b=>[BC(b.n),b.n.replace(/ \(.*\)$/,"")]);
 }else if(CM==="e"){
  const k=CFUEL,ks=new Set();vis.forEach(y=>eprod(y,k).M.forEach((v,c)=>{if(v>0.5)ks.add(c);}));
  const first=c=>vis.find(y=>(eprod(y,k).M.get(c)||0)>0.5)??9999;const ord=[...ks].filter(c=>c!=="outras").sort((a,b)=>first(a)-first(b));if(ks.has("outras"))ord.push("outras");
  const st=d3.stack().keys(ord).value((y,c)=>eprod(y,k).M.get(c)||0)(vis);const mx=d3.max(vis,y=>eprod(y,k).tot)||1;
  yL=d3.scaleLinear(nice(0,mx*1.05),[yb,m.t]);axisL(yL,k==="o"?"var(--chOil)":"var(--gasTx)",k==="o"?"kbpd":"Mm³/d");
  const ar=d3.area().x(d=>x(d.data)).y0(d=>yL(d[0])).y1(d=>yL(d[1])).curve(d3.curveMonotoneX);
  g.append("g").selectAll("path").data(st).join("path").attr("d",ar).attr("fill",d=>CCOL[d.key]||"#999").attr("fill-opacity",d=>d.key==="outras"?.6:.9).attr("stroke","var(--bg)").attr("stroke-width",.5);
  legend=ord.map(c=>[CCOL[c]||"#999",cname(c)]);
 }else if(CM==="t"){
  const k=CFUEL,TR=tradeSeries(k,vis);extra.TR=TR;
  const eM=TR.eMax*1.05||1,iM=TR.iMax*1.05;yL=d3.scaleLinear(nice(-iM,eM),[yb,m.t]);axisL(yL,k==="o"?"var(--chOil)":"var(--gasTx)",k==="o"?"kbpd":"Mm³/d");
  const kE=[...TR.topE,"Outros"],kI=[...TR.topI,"Outros "],col=c=>TR.TC.get(c)||"#a3a7ab";
  const vE=(r,c)=>c==="Outros"?Math.max(0,r.eTot-d3.sum(TR.topE,z=>r.E.get(z)||0)):(r.E.get(c)||0),vI=(r,c)=>c==="Outros "?Math.max(0,r.iTot-d3.sum(TR.topI,z=>r.I.get(z)||0)):(r.I.get(c)||0);
  const sE=d3.stack().keys(kE).value(vE)(TR.rows),sI=d3.stack().keys(kI).value(vI)(TR.rows);
  const aE=d3.area().x(d=>x(d.data.y)).y0(d=>yL(d[0])).y1(d=>yL(d[1])).curve(d3.curveMonotoneX),aI=d3.area().x(d=>x(d.data.y)).y0(d=>yL(-d[0])).y1(d=>yL(-d[1])).curve(d3.curveMonotoneX);
  g.selectAll("path.te").data(sE).join("path").attr("class","te").attr("d",aE).attr("fill",d=>col(d.key)).attr("fill-opacity",.9).attr("stroke","var(--bg)").attr("stroke-width",.5);
  g.selectAll("path.ti").data(sI).join("path").attr("class","ti").attr("d",aI).attr("fill",d=>col(d.key.trim()==="Outros"?"":d.key)).attr("fill-opacity",.55).attr("stroke","var(--bg)").attr("stroke-width",.5);
  g.append("line").attr("x1",m.l).attr("x2",W-m.r).attr("y1",yL(0)).attr("y2",yL(0)).attr("stroke","var(--ink)").attr("stroke-width",1.2);
  g.append("text").attr("x",m.l+4).attr("y",yL(0)-5).attr("font-size",10.5).attr("font-weight",700).attr("fill","var(--mute)").attr("paint-order","stroke").attr("stroke","var(--bg)").attr("stroke-width",3).text("▲ exporta para");
  if(TR.iMax>0&&yb-yL(0)>16)g.append("text").attr("x",m.l+4).attr("y",yL(0)+13).attr("font-size",10.5).attr("font-weight",700).attr("fill","var(--mute)").attr("paint-order","stroke").attr("stroke","var(--bg)").attr("stroke-width",3).text("▼ importa de");
  legend=[...TR.topE,...TR.topI.filter(c=>!TR.topE.includes(c))].map(c=>[col(c),tNorm(c)]);
 }else if(CM==="w"){
  if(!WPD){wpLoad();g.append("text").attr("x",(m.l+W-m.r)/2).attr("y",(m.t+yb)/2).attr("text-anchor","middle").attr("font-size",12).attr("fill","var(--mute)").text("Carregando a produção mundial…");CHX=x;CHW=[FROM,TO];CHL=m.l;CHR=m.r;readout();return;}
  const k=CFUEL,col=k==="o"?"var(--chOil)":"var(--gasTx)",unit=k==="o"?"kbpd":"Mm³/d";
  if(WV==="b"){const mx=Math.min(100,d3.max(vis,y=>Math.max(...WBL.map(h=>bsh(h[0],k,y)||0),wRu(k,y).r||0,wRu(k,y).u||0))||50);
   yL=d3.scaleLinear(nice(0,mx*1.06),[yb,m.t]);axisL(yL,"var(--mute)","% da produção mundial");
   const L2=(f,def=()=>true)=>d3.line().defined(y=>def(y)&&f(y)!=null).x(y=>x(y)).y(y=>yL(f(y))).curve(d3.curveMonotoneX)(vis);
   WBL.forEach(([n,c])=>{if(n==="OPEP+"){g.append("path").attr("d",L2(y=>bsh(n,k,y),y=>y<=2017)).attr("fill","none").attr("stroke",c).attr("stroke-opacity",.45).attr("stroke-width",2).attr("stroke-dasharray","5 4");g.append("path").attr("d",L2(y=>bsh(n,k,y),y=>y>=2017)).attr("fill","none").attr("stroke",c).attr("stroke-width",2.6);}
    else g.append("path").attr("d",L2(y=>bsh(n,k,y),y=>n!=="OPEP"||y>=1960)).attr("fill","none").attr("stroke",c).attr("stroke-width",2.6);});
   g.append("path").attr("d",L2(y=>wRu(k,y).u,y=>y<=1991)).attr("fill","none").attr("stroke","#d32f2f").attr("stroke-width",2.2).attr("stroke-dasharray","6 3");
   g.append("path").attr("d",L2(y=>wRu(k,y).r)).attr("fill","none").attr("stroke","#d32f2f").attr("stroke-width",2.6);
   legend=[...WBL,["Rússia","#d32f2f"]].map(([n,c])=>[c,n]);}
  else{const mx=d3.max(vis,y=>d3.max(["URSS",...WHL.map(h=>h[0])],c=>wv(c,k,y)||0))||1;
   yL=d3.scaleLinear(nice(0,mx*1.06),[yb,m.t]);axisL(yL,col,unit);
   const ln=c=>d3.line().defined(y=>wv(c,k,y)!=null).x(y=>x(y)).y(y=>yL(wv(c,k,y))).curve(d3.curveMonotoneX)(vis);
   g.append("path").attr("d",d3.line().defined(y=>wv("URSS",k,y)!=null&&y<=1991).x(y=>x(y)).y(y=>yL(wv("URSS",k,y))).curve(d3.curveMonotoneX)(vis)).attr("fill","none").attr("stroke","#d32f2f").attr("stroke-width",2.2).attr("stroke-dasharray","6 3");
   WHL.forEach(([c,cl])=>g.append("path").attr("d",ln(c)).attr("fill","none").attr("stroke",cl).attr("stroke-width",2.6));
   legend=WHL.map(([c,cl])=>[cl,c]);}
  WMK.filter(([y])=>y>=FROM&&y<=TO).forEach(([y],i)=>{g.append("line").attr("x1",x(y)).attr("x2",x(y)).attr("y1",m.t).attr("y2",yb).attr("stroke","#7b3fa0").attr("stroke-opacity",.45).attr("stroke-dasharray","2 3");
   g.append("text").attr("x",x(y)+(x(y)>W-m.r-30?-2:2)).attr("text-anchor",x(y)>W-m.r-30?"end":"start").attr("y",m.t+10+(i%3)*11).attr("font-size",9.5).attr("fill","#7b3fa0").attr("paint-order","stroke").attr("stroke","var(--bg)").attr("stroke-width",3).text(y);});
 }
 // preço / câmbio / gás na Europa (eixo da direita)
 if(hasPx){const dual=!PG&&px.length===2,s0=px[0],mx0=d3.max(vis,y=>s0[1](y)||0)||1,y$=d3.scaleLinear(nice(0,mx0*1.06),[yb,m.t]);const off=CM==="s"?38:0;
  const col0=PG?"var(--gEu)":`var(${s0[2]})`,lab0=PG?"US$/MMBtu":s0[0]==="fx"?"₽/US$":"US$/bbl";
  axisR(y$,col0,dual?"US$ · ₽":lab0,off,d=>nf(d));
  const drawPx=(s,sc)=>{const d=line(s[1],sc);if(!d)return;g.append("path").attr("d",d).attr("fill","none").attr("stroke","var(--bg)").attr("stroke-width",5).attr("stroke-opacity",.8).attr("pointer-events","none");g.append("path").attr("d",d).attr("fill","none").attr("stroke",`var(${s[2]})`).attr("stroke-width",2.2).attr("stroke-dasharray",s[3]).attr("stroke-linecap","round");};
  if(dual){const mx1=d3.max(vis,y=>px[1][1](y)||0)||1,yFx=d3.scaleLinear(nice(0,mx1*1.06),[yb,m.t]);drawPx(px[0],y$);drawPx(px[1],yFx);}
  else px.forEach(s=>drawPx(s,y$));}
 // eixo x e marcos
 g.append("g").attr("transform",`translate(0,${yb})`).call(d3.axisBottom(x).ticks(Math.min(7,TO-FROM)).tickFormat(d3.format("d")).tickSizeOuter(0)).selectAll("text").attr("fill","var(--mute)");
 g.selectAll(".tick line,.domain").attr("stroke","var(--line)");g.selectAll(".tick text").attr("font-size",10.5);
 Object.keys(EVENTS).map(Number).filter(v=>v>=FROM&&v<=TO).forEach(yv=>g.append("line").attr("x1",x(yv)).attr("x2",x(yv)).attr("y1",yb).attr("y2",yb-7).attr("stroke","var(--mute)").attr("stroke-width",2));
 CHCUR=g.append("line").attr("y1",m.t-2).attr("y2",yb).attr("stroke","var(--verde)").attr("stroke-width",1.8).style("pointer-events","none");
 CHX=x;CHW=[FROM,TO];CHL=m.l;CHR=m.r;
 $("#lg").innerHTML=legend.map(([c,n])=>`<span class="lg"><i style="background:${c}"></i>${esc(n)}</span>`).join("");
 $("#zr").textContent=FROM+"–"+TO;
 moveCursor();}
const tNorm=n=>{n=n.replace(/\s*\(.*\)\s*$/,"").replace(/^Império (do |da )?/,"").trim();return n==="Alemão"?"Alemanha":n;};
function moveCursor(){if(!CHCUR||!CHX)return;const y=YEAR;const vis=y>=CHW[0]&&y<=CHW[1];CHCUR.style("display",vis?null:"none");if(vis)CHCUR.attr("x1",CHX(y)).attr("x2",CHX(y));readout();}
function readout(){const y=Math.min(DMAX,YEAR);let h=`<b>${YEAR}</b> · `;const el=$("#readout");
 if(YEAR<DMIN){el.innerHTML=`<b>${YEAR}</b>: o gráfico começa em ${DMIN}. Use o mapa para os anos anteriores.`;return;}
 const P=[];
 if(CM==="s"){const o=interp(OIL,y)??interp(OILT,y),gg=interp(GAS,y);
  if(TG.o&&o!=null)P.push(`<span class="o">petróleo <b>${nf(o*KO)}</b> kbpd</span>`);
  if(TG.g&&gg!=null)P.push(`<span class="g">gás <b>${nf(gg*KG)}</b> Mm³/d</span>`);
  if(TG.p&&interp(PRICE,y)!=null)P.push(`<span class="p">Brent <b>US$ ${fmtN(interp(PRICE,y))}</b></span>`);
  if(TG.fx&&interp(FX,y)!=null)P.push(`<span class="x">câmbio <b>₽ ${fmtN(interp(FX,y))}</b>/US$</span>`);}
 else{const k=CFUEL,u=k==="o"?"kbpd":"Mm³/d";
  if(CM==="b"){const rows=BASINS.filter(b=>BPROD[b.n]&&BPROD[b.n][k].length).map(b=>[b.n,bAt(BPROD[b.n][k],y)]).filter(r=>r[1]>0.5).sort((a,b)=>b[1]-a[1]);
   P.push(rows.length?`total <b>${nf(d3.sum(rows,r=>r[1]))}</b> ${u} · ${rows.slice(0,2).map(r=>esc(r[0].replace(/ \(.*\)$/,""))+" "+nf(r[1])).join(", ")}`:"sem dado neste ano");}
  else if(CM==="e"){const e=eprod(y,k),rows=[...e.M].filter(r=>r[1]>0.5).sort((a,b)=>b[1]-a[1]);
   P.push(rows.length?`total <b>${nf(e.tot)}</b> ${u} · ${rows.slice(0,3).map(r=>cname(r[0])+" "+nf(r[1])).join(", ")}`:"sem dado neste ano");}
  else if(CM==="t"){const t=y>=1900?tradeAt(y):null;if(t){const E=t[k+"e"],I=t[k+"i"],cv=k==="g"?BCMD:1;const se0=d3.sum(E,r=>r[1]),tt=se0>0?interp(TTOT[k],y):null,se=tt!=null?Math.max(se0*cv,tt*cv):se0*cv,si=d3.sum(I,r=>r[1])*cv;
    P.push(se||si?`exporta <b>${nf(se)}</b> ${u}${E.length?" · "+E.slice(0,3).map(r=>tNorm(r[0])+" "+nf(r[1]*cv)).join(", "):""}${si?` · importa <b>${nf(si)}</b>`:""}`:"sem dado neste ano");}else P.push("sem dado neste ano");}
  else if(CM==="w"){const y=Math.min(YEAR,2024);if(!WPD)P.push("carregando…");else if(WV==="b"){const parts=[...WBL.map(([n])=>[n,bsh(n,k,y)]),["Rússia",wRu(k,y).r],["URSS",y<=1991?wRu(k,y).u:null]].filter(r=>r[1]!=null);P.push(parts.length?parts.map(r=>`${r[0]} <b>${fmtN(r[1])}%</b>`).join(" · "):"sem dado neste ano");}
   else{const parts=WHL.map(([c])=>[c==="Rússia"&&y<=1991?"URSS":c,wv(c==="Rússia"&&y<=1991?"URSS":c,k,y)]).filter(r=>r[1]!=null);P.push(parts.length?parts.map(r=>`${r[0]} <b>${nf(r[1])}</b>`).join(" · ")+" "+u:"sem dado neste ano");}}
  if(!P.length)P.push("sem dado neste ano");}
 el.innerHTML=h+P.join(" · ");}
// fonte e notas
const SRC={s:"<b>Séries.</b> Produção: Energy Institute (Statistical Review 2026), Rosstat e EIA; Império 1895–1913: <i>Народное хозяйство в 1913 году</i> (linha tracejada: Império/URSS). Brent: Energy Institute. Câmbio: OECD via FRED. Petróleo em kbpd (1 Mt/ano ≈ 20,08 kbpd); gás em Mm³/d (1 bcm/ano ≈ 2,74 Mm³/d).",
 b:"<b>Produção por bacia.</b> Toda a bacia, inclusive fora da Rússia depois de 1991. Estimativas (≈) interpoladas entre anos de referência, a partir de Energy Institute, Rosstat e da literatura (Gustafson, Yergin).",
 e:"<b>Produção por empresa.</b> Soma dos campos do atlas pela operadora do ano no gás; no petróleo, produção total de cada empresa na Rússia desde 1993 (≈), todo o total para o Estado de 1920 a 1992 e a Branobel estimada antes de 1918. “Outras” completa o total nacional.",
 t:"<b>Comércio por país.</b> Exportações (acima do zero) e importações (abaixo), séries anuais interpoladas entre anos de referência; “Outros” = total da fonte oficial menos os países listados. Gás em Mm³/d.",
 w:"<b>Produção mundial.</b> Energy Institute, <i>Statistical Review of World Energy</i>, via Our World in Data (até 2024; antes de 1965, The Shift Data Portal). Petróleo em kbpd (1 Mtep/ano ≈ 20,08 kbpd); gás convertido de Mtep para Mm³/d (1 Mtep/ano ≈ 3,19 Mm³/d, fator do Energy Institute). A Rússia aparece desde 1985; até 1991 a linha tracejada é a URSS. Blocos: OPEP com os membros de cada ano; OPEP+ = OPEP mais 10 sócios do acordo de dez/2016."};
$("#csrc").onclick=()=>openSheet(`<h3>Fonte e notas</h3><p>${SRC[CM]}</p><p><a href="/atlas-russia/dados.html?from=mobile" style="color:var(--verde);font-weight:700">Abrir tabela completa de dados e fontes →</a></p>`);
// ---------- zoom (pinça, botões e duplo toque) ----------
function setRange(a,b){const sp=Math.max(8,Math.min(DMAX-DMIN,b-a));a=Math.max(DMIN,Math.min(a,DMAX-sp));if(Math.round(a)===FROM&&Math.round(a+sp)===TO)return;FROM=Math.round(a);TO=Math.round(a+sp);chart();}
function zoomBy(f){const c=Math.max(FROM,Math.min(TO,YEAR)),sp=TO-FROM,ns=Math.max(8,Math.min(DMAX-DMIN,sp*f)),t=(c-FROM)/sp;setRange(c-t*ns,c-t*ns+ns);}
$("#zc").onclick=e=>{const b=e.target.closest("button");if(!b)return;const z=b.dataset.z;if(z==="in")zoomBy(.6);else if(z==="out")zoomBy(1.6);else{FROM=1900;TO=2025;chart();}};
const PT=new Map();let PIN=null,PINNED=false,LASTTAP=0,DOWN=null;
const zoomed=()=>!(FROM<=1900&&TO>=2025);
const yAtX=cx=>{if(!CHX)return null;const r=cs.getBoundingClientRect();return CHX.invert(cx-r.left);};
function pickAt(e){const y=yAtX(e.clientX);if(y==null)return;stopPlay();setYear(Math.max(CHW[0],Math.min(CHW[1],Math.round(y))));}
// um dedo: com zoom, arrastar desloca o período e tocar escolhe o ano; sem zoom, arrastar escolhe o ano. Dois dedos: pinça.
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
  const t=Date.now();if(!(d&&d.moved)){if(t-LASTTAP<320){FROM=1900;TO=2025;chart();LASTTAP=0;}else LASTTAP=t;}}
 if(PT.size===0){PINNED=false;DOWN=null;}};
cs.addEventListener("pointerup",pend);cs.addEventListener("pointercancel",pend);
// botões de modo e séries
function buildChips(){const el=$("#chips2");let h="";
 const tg=(k,t,cls="")=>`<button data-s="${k}" class="${cls} ${TG[k]?"on":""}">${t}</button>`;
 if(CM!=="s")h+=`<button data-f="o" class="oil ${CFUEL==="o"?"on":""}">Petróleo</button><button data-f="g" class="gas ${CFUEL==="g"?"on":""}">Gás</button>`;
 if(CM==="s")h+=tg("o","Petróleo","oil")+tg("g","Gás","gas")+tg("p","Brent")+tg("fx","Câmbio");
 else if(CM==="w")h+=`<button data-w="p" class="${WV==="p"?"on":""}">Países</button><button data-w="b" class="${WV==="b"?"on":""}">Blocos</button>`;
 else if(CM==="t"){}
 else if(CFUEL==="o")h+=tg("p","Brent")+tg("fx","Câmbio");
 else h+=tg("eu","Gás UE")+tg("jkm","GNL Ásia");
 el.innerHTML=h;
 document.querySelectorAll("#chips1 button").forEach(x=>x.classList.toggle("on",x.dataset.m===CM));}
$("#chips1").onclick=e=>{const b=e.target.closest("button");if(!b||!b.dataset.m)return;CM=b.dataset.m;if(CM==="w"&&!WPD)wpLoad();buildChips();chart();};
$("#chips2").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.s)TG[b.dataset.s]=!TG[b.dataset.s];if(b.dataset.f)CFUEL=b.dataset.f;if(b.dataset.w)WV=b.dataset.w;buildChips();chart();};
const lgStyle=document.createElement("style");lgStyle.textContent=".lg{font-size:11px;color:var(--mute);display:inline-flex;align-items:center;gap:4px;margin-right:8px}.lg i{width:9px;height:9px;border-radius:2px;display:inline-block}";document.head.appendChild(lgStyle);

// ---------- tema (dia/noite, mesmas cores do desktop; padrão = sistema) ----------
const mq=matchMedia("(prefers-color-scheme: dark)");
const isDark=()=>{const t=document.documentElement.getAttribute("data-theme");return t?t==="dark":mq.matches;};
function themeIcon(){$("#theme").textContent=isDark()?"☀":"☾";$("#theme").setAttribute("aria-label",isDark()?"Mudar para o modo dia":"Mudar para o modo noturno");}
$("#theme").onclick=()=>{const t=isDark()?"light":"dark";document.documentElement.setAttribute("data-theme",t);store.set("mTheme",t);store.set("atlasTheme",t);themeIcon();};
mq.addEventListener&&mq.addEventListener("change",themeIcon);themeIcon();

// ---------- controles ----------
let raf=0;
function setYear(y,fromSlider){YEAR=Math.max(1480,Math.min(YMAX,Math.round(y)));if(!fromSlider)$("#slider").value=Math.round(y2p(YEAR)*1000);
 $("#yr").textContent=YEAR;store.set("mYear",YEAR);caption();
 cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{if(VIEW==="map")draw();else moveCursor();});}
$("#slider").addEventListener("input",e=>setYear(p2y(e.target.value/1000),true));
$("#prev").onclick=()=>{stop();const y=[...MARCOS].reverse().find(m=>m<YEAR);if(y)setYear(y);};
$("#next").onclick=()=>{stop();const y=MARCOS.find(m=>m>YEAR);if(y)setYear(y);};
let PL=null;function stop(){if(PL){clearInterval(PL);PL=null;$("#play").textContent="▶";}}
$("#play").onclick=()=>{if(PL)return stop();if(YEAR>=YMAX)setYear(1480);$("#play").textContent="❚❚";PL=setInterval(()=>{const step=YEAR<1700?10:YEAR<1900?5:1;if(YEAR>=YMAX)return stop();setYear(Math.min(YMAX,YEAR+step));},VIEW==="chart"?150:260);};
$("#view").onclick=e=>{const b=e.target.closest("button");if(!b)return;VIEW=b.dataset.v;store.set("mView",VIEW);applyView();};
function applyView(){document.querySelectorAll("#view button").forEach(x=>x.classList.toggle("on",x.dataset.v===VIEW));$("#mapv").hidden=VIEW!=="map";$("#chartv").hidden=VIEW!=="chart";closeSheet();
 if(VIEW==="map"){requestAnimationFrame(()=>{fit();});}else{buildChips();requestAnimationFrame(chart);}}
$("#mapchips").onclick=e=>{if(e.target.closest("#capBtn")){showChapters();return;}const b=e.target.closest("button[data-k]");if(!b)return;const k=b.dataset.k;ON[k]=!ON[k];b.classList.toggle("on",ON[k]);layers();};
addEventListener("resize",()=>{if(VIEW==="map")fit();else chart();});
addEventListener("orientationchange",()=>setTimeout(()=>VIEW==="map"?fit():chart(),250));

VIEW=store.get("mView")==="chart"?"chart":"map";
$("#slider").value=Math.round(y2p(YEAR)*1000);$("#yr").textContent=YEAR;caption();
initGeo().then(()=>{if(VIEW==="map")fit();}).catch(e=>{$("#mapnote").textContent="Não foi possível carregar o mapa.";console.error(e);});
applyView();
})();
