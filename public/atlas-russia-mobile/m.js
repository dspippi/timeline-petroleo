// Atlas móvel da Rússia: modo Explorar (mapa OU gráfico) + capítulos guiados.
// Reusa os dados de /atlas-russia/ (data.js, capitulos.js, fotos.js, quadros.js, hist_hi) e ativos compartilhados de /atlas-shared/ (inclui os mapas-base históricos base_*.json).
(()=>{
const $=s=>document.querySelector(s);
const D=window.D||"/atlas-russia/";
const DS=window.DS||"../atlas-shared/";
const QS=new URLSearchParams(location.search);
const EMBEDDED=window.self!==window.top||QS.get("embed")==="1";
if(QS.get("embed")==="1")document.body.classList.add("embedded");
const {esc,md,flagSrc,trFoto:coreTrFoto,initLightbox,copyLinkBtn,initCopyLink}=window.AtlasMobileCore;
const trFoto=(T,st)=>coreTrFoto(T,st,D);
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
const SVGNS="http://www.w3.org/2000/svg";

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
const zoom=d3.zoom().scaleExtent([0.5,14]).on("zoom",e=>{if(e.sourceEvent)CURQ=null;TR=e.transform;gz.attr("transform",TR);placeMarkers();labels();});
svg.call(zoom).on("dblclick.zoom",null);
function fit(){const r=$("#mapv").getBoundingClientRect();W=r.width;H=r.height;if(!W||!G)return;
proj.fitExtent([[6,56],[W-6,H-56]],G.ru);zoom.extent([[0,0],[W,H]]).translateExtent([[-W*.6,-H*.6],[W*1.6,H*1.6]]);draw(true);if(CURQ)frameQ(0);}
let CURQ=null;
function frameQ(ms){
 if(!CURQ||!G||!W||VIEW!=="map")return;
 const m=$("#mapv").getBoundingClientRect(),el=$("#sheet");let w=W,h=H;
 if(!el.hidden){if(el.offsetWidth<innerWidth*.9)w=Math.min(W,innerWidth-el.offsetWidth-m.left);else h=Math.min(H,innerHeight-el.offsetHeight-m.top);}
 const top=46,bot=8,side=10,a=proj([CURQ[0],CURQ[3]]),b=proj([CURQ[2],CURQ[1]]);
 const dx=Math.max(1,Math.abs(b[0]-a[0])),dy=Math.max(1,Math.abs(b[1]-a[1]));
 const k=Math.max(.5,Math.min(14,Math.min(Math.max(80,w-2*side)/dx,Math.max(80,h-top-bot)/dy)));
 const t=d3.zoomIdentity.translate(w/2-k*(a[0]+b[0])/2,(top+h-bot)/2-k*(a[1]+b[1])/2).scale(k);
 svg.interrupt();(ms?svg.transition().duration(ms):svg).call(zoom.transform,t);}
$("#reset").onclick=()=>(CURQ=null,svg).transition().duration(350).call(zoom.transform,d3.zoomIdentity);

function baseKey(Y){if(Y<1946)return BASEY.filter(b=>b<=Math.min(Y,1945)).pop()||1500;return Y<1992?(Y<1948?1945:1960):null;}
async function loadBase(k){if(BASE[k])return BASE[k];const p=fetch(DS+"base_"+k+".json").then(r=>{if(!r.ok)throw new Error("base_"+k+" HTTP "+r.status);return r.json();}).catch(e=>{delete BASE[k];throw e;});return BASE[k]=p;}
async function initGeo(){
 const fj=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(u+" HTTP "+r.status);return r.json();});
 const [t,h]=await Promise.all([fj(DS+"world_hi.json"),fj(D+"hist_hi.json")]);
 const gs=t.objects.countries.geometries;
 G={t,land:topojson.merge(t,gs),ussr:topojson.merge(t,gs.filter(g=>USSR_IDS.has(g.id))),ru:topojson.merge(t,gs.filter(g=>g.id==="643")),
  mesh:topojson.mesh(t,t.objects.countries,(a,b)=>a!==b),countries:topojson.feature(t,t.objects.countries).features};
 for(const k in h.objects)HIST[k]=topojson.feature(h,h.objects[k]).geometry;
 HK=Object.keys(HIST).map(Number).sort((a,b)=>a-b);
 gLand.datum(G.land);fit();}
let drawTok=0;
function clipBaseOutside(baseLines,gm,is360){
 if(!baseLines||!gm)return baseLines;
 const polys=gm.type==="Polygon"?[gm.coordinates]:gm.coordinates,R=[];
 let X0=1e9,X1=-1e9,Y0=1e9,Y1=-1e9;
 polys.forEach(poly=>poly.forEach(r=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  for(let i=0;i<r.length;i++){const x=r[i][0],y=r[i][1];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  if(x0<X0)X0=x0;if(x1>X1)X1=x1;if(y0<Y0)Y0=y0;if(y1>Y1)Y1=y1;
  R.push({r,x0,x1,y0,y1});}));
 const inP=(x,y)=>{let ins=false;for(let k=0;k<R.length;k++){const o=R[k];if(x<o.x0||x>o.x1||y<o.y0||y>o.y1)continue;
  const r=o.r;for(let i=0,j=r.length-1;i<r.length;j=i++){const xi=r[i][0],yi=r[i][1],xj=r[j][0],yj=r[j][1];
   if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))ins=!ins;}}return ins;};
 const tx=x=>(is360&&x<0)?x+360:x;
 const out=[];
 baseLines.forEach(line=>{if(line.length<2)return;
  let lx0=1e9,lx1=-1e9,ly0=1e9,ly1=-1e9;
  for(let i=0;i<line.length;i++){const x=tx(line[i][0]),y=line[i][1];if(x<lx0)lx0=x;if(x>lx1)lx1=x;if(y<ly0)ly0=y;if(y>ly1)ly1=y;}
  if(lx1<X0||lx0>X1||ly1<Y0||ly0>Y1){out.push(line);return;}
  let cur=[];
  for(let i=0;i<line.length-1;i++){
   const p0=line[i],p1=line[i+1],ax=tx(p0[0]),ay=p0[1],bx=tx(p1[0]),by=p1[1];
   const sx0=Math.min(ax,bx),sx1=Math.max(ax,bx),sy0=Math.min(ay,by),sy1=Math.max(ay,by);
   if(sx1<X0||sx0>X1||sy1<Y0||sy0>Y1){if(!cur.length)cur.push(p0);cur.push(p1);continue;}
   const ts=[0,1],dx=bx-ax,dy=by-ay;
   for(let k=0;k<R.length;k++){const o=R[k];if(sx1<o.x0||sx0>o.x1||sy1<o.y0||sy0>o.y1)continue;
    const r=o.r;for(let m=0;m<r.length-1;m++){const cx=r[m][0],cy=r[m][1],ex=r[m+1][0]-cx,ey=r[m+1][1]-cy;
     const den=dx*ey-dy*ex;if(Math.abs(den)<1e-12)continue;
     const t=((cx-ax)*ey-(cy-ay)*ex)/den,u=((cx-ax)*dy-(cy-ay)*dx)/den;
     if(t>1e-5&&t<1-1e-5&&u>=-1e-6&&u<=1+1e-6)ts.push(t);}}
   ts.sort((a,b)=>a-b);
   for(let k=0;k<ts.length-1;k++){const ta=ts[k],tb=ts[k+1];if(tb-ta<1e-5)continue;
    const tm=(ta+tb)/2;
    if(!inP(ax+dx*tm,ay+dy*tm)){
     const qa=[p0[0]+(p1[0]-p0[0])*ta,p0[1]+(p1[1]-p0[1])*ta],qb=[p0[0]+(p1[0]-p0[0])*tb,p0[1]+(p1[1]-p0[1])*tb];
     if(!cur.length)cur.push(qa);
     else{const lp=cur[cur.length-1];if(Math.hypot(lp[0]-qa[0],lp[1]-qa[1])>1e-4){if(cur.length>1)out.push(cur);cur=[qa];}}
     cur.push(qb);
    }else if(cur.length){if(cur.length>1)out.push(cur);cur=[];}}
  }
  if(cur.length>1)out.push(cur);
 });
 return out;
}
async function draw(force){
 if(!G||!W)return;const Y=YEAR,tok=++drawTok;gLand.attr("d",path);
 const bk=baseKey(Y);let ruShape,lines=null,labs;
 if(Y<1946){let k=HK[0];for(const h of HK)if(h<=Y)k=h;ruShape=HIST[k];}
 else ruShape=Y<1992?G.ussr:G.ru;
 if(bk){let b;try{b=await loadBase(bk);}catch(e){console.warn(e);return;}if(tok!==drawTok)return;lines={type:"MultiLineString",coordinates:Y<1992?clipBaseOutside(b.m,ruShape,Y<1946):b.m};labs=b.l;}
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
 sel.each(function(x){const {d,s}=x;const geo={type:"MultiLineString",coordinates:pL(d,YY)};const f=flowAt(d,Math.min(YY,2026));const mx=d.t==="oil"?2000:300;const w=f?1.4+5*Math.min(1,f.v/mx):1.6;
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
flowAt=(f=>(d,Y)=>GemUI.flow(f(d,Y),Y))(flowAt);
function showPipe(d){const Y=Math.min(YEAR,YMAX),f=flowAt(d,Math.min(Y,2026)),s=pipeStatus(d,Y);
 const st={on:"em operação",dead:"parado ou destruído",plan:"planejado"}[s]||"";
 const ds=(Array.isArray(d.desc)?d.desc:[d.desc]).filter(Boolean);
 openSheet(`<h3>${esc(d.n)}</h3><div class="sub">${d.t==="oil"?"Oleoduto":"Gasoduto"} · desde ${d.y} · ${st}</div>
 ${f?`<div class="big ${d.t==="oil"?"o":"g"}">${f.v<0.5?"sem fluxo":(f.est?"≈ ":"")+nf(f.v)+" "+f.u}</div><div class="sub">fluxo médio em ${Math.min(YEAR,2026)}${GemUI.label(f)}</div>`:""}
 ${GemUI.block(d)}
 ${ds.slice(0,2).map(p=>`<p>${md(p)}</p>`).join("")}${d.ops?`<b style="font-size:13px">Operadores</b>${opList(d.ops,YEAR)}`:""}`);}
function showSea(d){
 openSheet(`<h3>${esc(d.n)}</h3><div class="sub">${d.t==="oil"?"Rota marítima · petróleo":"Rota marítima · GNL"} · ${d.y}${d.y1?"–"+d.y1:"–hoje"}</div><p>${md(d.d||"")}</p>`);}
function showLng(d){const o=d.op&&opAt(d.op,Math.min(YEAR,YMAX));
 openSheet(`<h3>${esc(d.n)}</h3><div class="sub">Terminal de GNL · ${esc(d.k||"")} · desde ${d.y}${d.cap?" · "+esc(d.cap):""}</div>${o?`<div class="sub">${esc(o[2])}</div>`:""}${GemUI.block(d)}<p>${md(d.d||"")}</p>`);}
function showChapters(){
 if(typeof TRAILS==="undefined"){openSheet("<h3>Capítulos</h3><p>Lista de capítulos indisponível.</p>");return;}
 const caps=TRAILS.filter(t=>t.cap),thems=TRAILS.filter(t=>!t.cap);
 const item=(t,idx)=>`<button type="button" class="capitem" data-tid="${esc(t.id)}"><span><b>${t.cap?(idx+1)+" · ":""}${esc(t.t)}</b><small>${esc(t.sub||"")}</small></span><span class="cnum">${t.s.length} passos</span></button>`;
 openSheet(`<h3>Capítulos guiados</h3><div class="sub">Toque em um capítulo para ler passo a passo e acompanhar no mapa.</div><b style="font-size:12px;color:var(--mute);text-transform:uppercase">A história, em ordem</b><div class="caplist">${caps.map(item).join("")}</div><b style="font-size:12px;color:var(--mute);text-transform:uppercase">Temas</b><div class="caplist">${thems.map(item).join("")}</div>`);}
function emitHash(h){
 try{
  if(EMBEDDED&&window.parent)window.parent.postMessage({atlas:"hash",h},window.location.origin);
  else if(location.hash!==h)history.replaceState(null,"",location.pathname+location.search+h);
 }catch(e){}
}
function showChapterStep(id,idx,silent){
 const T=typeof TRAILS!=="undefined"&&TRAILS.find(t=>t.id===id);if(!T)return;
 const i=Math.max(0,Math.min(T.s.length-1,idx)),st=T.s[i];
 TG.net=!!(st.ch&&st.ch.net);
 setYear(st.y);
 const hash="#"+T.id+"-"+(i+1);
 if(!silent)emitHash(hash);
 const body=Array.isArray(st.x)?st.x.map(p=>`<p>${md(p)}</p>`).join(""):(st.b?`<p>${md(st.b)}</p>`:"");
 const obsHtml=(()=>{if(!st.o)return"";const m=/^(no gráfico[^,]*),\s*/i.exec(st.o);const rot=m?"Observe "+m[1]:"Observe no mapa";const txt=m?st.o.slice(m[0].length):st.o;return `<div class="capobs"><b>${esc(rot)}:</b> ${md(txt)}</div>`;})();
 openSheet(`<div class="caphead"><button type="button" data-caplist="1">← Capítulos</button><span>${esc(T.t)} · passo ${i+1} de ${T.s.length}</span>${copyLinkBtn(hash)}</div><h3>${esc(st.t)}</h3><div class="sub">Ano ${st.y}</div>${trFoto(T,st)}${i===0&&T.ideia?`<div class="capobs"><b>Ideia central:</b> ${md(T.ideia)}</div>`:""}${body}${obsHtml}<div class="capnav"><button type="button" data-step="${esc(T.id)}:${i-1}"${i<=0?" disabled":""}>‹ Anterior</button><button type="button" class="pri" data-step="${esc(T.id)}:${i+1}"${i>=T.s.length-1?" disabled":""}>Próximo ›</button></div>`);
 $("#sheet").classList.add("step");CURQ=st.q||null;frameQ(900);}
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
function eraItems(){const e=eraOf(YEAR);const out=[];for(const it of e[3]){const p=it.split("|");const txt=p[1]||"";const m=txt.match(/\*\*(\d{4})/);const y0=m?+m[1]:null;if(y0!=null&&y0>YEAR)continue;out.push([y0,txt]);}return out.reverse();}
function caption(){const ev=EVENTS[YEAR];let t,dim=false;
 if(ev)t=ev;else{const y=[...MARCOS].reverse().find(m=>m<=YEAR&&EVENTS[m]);t=y?`${y}: ${EVENTS[y]}`:"";dim=true;}
 $("#cap").textContent=t;$("#cap").classList.toggle("dim",dim);$("#era").textContent=eraOf(YEAR)[2];
 const l=LEADERS.find(l=>YEAR+0.5>=l[1]&&YEAR+0.5<l[2]);if(l)$("#era").textContent=eraOf(YEAR)[2]+" · "+l[0];}
$("#cap").onclick=()=>{const e=eraOf(YEAR),it=eraItems();openSheet(`<h3>${esc(e[2])}</h3><div class="sub">${e[0]}–${Math.min(e[1],YMAX)} · até ${YEAR}</div><ul>${it.map(x=>`<li>${md(x[1])}</li>`).join("")||"<li>Sem texto para este ano.</li>"}</ul>`);};

// ---------- gráfico ----------
const cs=$("#chart");
const DMIN=1895,DMAX=2026;// world_prod.json já guarda kbpd (barris/dia) e Mm³/d (bcm × 1000/365)
let FROM=1900,TO=2026;
const TG={o:true,g:true,p:false,fx:false,eu:true,jkm:false,net:false};
let WV="p";
const BCMD=1000/365;
// produção mundial por país (Energy Institute via Our World in Data): baixa só ao abrir o modo Mundo
let WPD=null,WPL=null;const wpLoad=()=>WPL||(WPL=fetch(DS+"world_prod.json?v=sh3").then(r=>{if(!r.ok)throw new Error("HTTP "+r.status);return r.json();}).then(d=>{WPD=d;if(VIEW==="chart"&&CM==="w")chart();}).catch(()=>{WPL=null;}));
const wget=(root,c,k,y)=>{const d=WPD&&WPD[root]&&WPD[root][c]&&WPD[root][c][k];if(!d)return null;const i=y-d[0];const v=i>=0&&i<d[1].length?d[1][i]:null;return v==null?null:v;};
const wv=(c,k,y)=>wget("c",c,k,y),bv=(n,k,y)=>wget("b",n,k,y);
const bsh=(n,k,y)=>{const v=bv(n,k,y),w=wv("Mundo",k,y);return v!=null&&w?v/w*100:null;};
const wRu=(k,y)=>{const r=wv("Rússia",k,y),u=wv("URSS",k,y),w=wv("Mundo",k,y);return{r:r!=null&&w?r/w*100:null,u:u!=null&&w?u/w*100:null,w};};
const wBr=(k,y)=>{const b=wv("Brasil",k,y),w=wv("Mundo",k,y);return b!=null&&w?b/w*100:null;};
const WHL=[["Estados Unidos","#2f6fd6"],["Rússia","#d32f2f"],["Arábia Saudita","#1b7f3b"],["Brasil","#e0a100"]];
const WBL=[["OPEP","#7b3fa0"],["OPEP+","#a0522d"],["Oriente Médio","#e07b00"]];
const WMK=typeof WMK_EV!=="undefined"?WMK_EV:[];
// comércio por país
const TPAL=["#4e79a7","#f28e2b","#e15759","#76b7b2","#edc948","#ff9da7","#9c755f","#2f6497","#d37295","#a0cbe8","#8cd17d","#b6992d"];
function tradeAt(y){const T=TRADE;y=Math.min(y,2026);let i=-1;T.forEach((b,j)=>{if(b.y<=y)i=j;});if(i<0)return null;
 let s0=0;for(let j=i;j>=0;j--)if(T[j].brk){s0=j;break;}
 const out={};
 ["oe","ge","oi","gi"].forEach(k=>{let p=-1;for(let j=i;j>=s0;j--)if(T[j][k]){p=j;break;}if(p<0){out[k]=[];return;}
  let q=-1;for(let j=i+1;j<T.length;j++){if(T[j].brk)break;if(T[j][k]){if(T[j].y-T[p].y<=2)q=j;break;}}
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
 if(f==="o"&&y>=1920){const tv=interp(y<=1991?OILT:OIL,y),tot=tv?tv:0,M=new Map();
  if(y<=1992){if(tot)M.set("sov",tot);}else{for(const k in COMPPROD){const v=cpAt(COMPPROD[k],y);if(v>0.5)M.set(k,v);}const sum=d3.sum([...M.values()]);if(tot>sum)M.set("outras",tot-sum);}
  const r={M,tot:Math.max(tot,d3.sum([...M.values()]))};EPC.set(key,r);return r;}
 const r0=eprod0(y,f);const tq=f==="o"&&y<1920?interp(OILT,y):null;
 if(f==="o"&&y<1920&&(r0.tot>0||tq)){const T0=tq?tq:r0.tot,b=Math.min(T0,cpAt(COMPPROD.branobel,y)),M=new Map();if(b>0.05)M.set("branobel",b);if(T0-b>0.05)M.set("outras",T0-b);const r={M,tot:T0};EPC.set(key,r);return r;}
 return r0;}
function eprod0(y,f){const M=new Map();const geo=G?(y>1991?G.ru:y>=1922?G.ussr:null):null;
 FIELDS.forEach(d=>{if(d.t!==(f==="o"?"oil":"gas"))return;const v=fprodAt(d,y);if(!v)return;
  if(geo){const k2=y>1991?"r":"u";d.__in=d.__in||{};if(d.__in[k2]===undefined)d.__in[k2]=d3.geoContains(geo,d.c);if(!d.__in[k2])return;}
  const o=opAt(d.ops,y);let c=o?compOf(o[2]):null;if(c&&c.k==="sov"&&y>1991){c=null;for(const z of COMP)if(z.k!=="sov"&&z.re.test(o[2])){c=z;break;}}const k=c?c.k:"outras";M.set(k,(M.get(k)||0)+v);});
 const tv=f==="o"?interp(y<=1991?OILT:OIL,y):interp(y<=1991?GAST:GAS,y),tot=tv?tv:0,sum=d3.sum([...M.values()]);
 if(tot>sum)M.set("outras",(M.get("outras")||0)+tot-sum);return{M,tot:Math.max(tot,sum)};}
const BCOLS=["#1b9e77","#d9a21a","#7570b3","#a9a5e3","#c96a1a","#76cdb2","#e7298a","#66a61e","#a6761d","#4fa8e8"];
const BC=n=>{const i=BASINS.findIndex(b=>b.n===n);return BCOLS[(i<0?0:i)%BCOLS.length];};
const cname=k=>k==="outras"?"Outras":(COMP.find(c=>c.k===k)||{n:k}).n.replace(/ \(.*\)$/,"").replace(/ \/ .*/,"");
const nice=(lo,hi,n=4)=>d3.scaleLinear([lo,hi],[0,1]).nice(n).domain();
let CHX=null,CHCUR=null,CHW=[0,0],CHL=0,CHR=0;
window.ATLAS_M=()=>({VIEW,CM,CFUEL,TG,FROM,TO,YEAR}); // estado do gráfico, lido pela flag de origem (atlas-shared/fontes_ui.js)
function chart(){if(VIEW!=="chart")return;
 const isSk=CM==="f";
 $("#chart").style.display=isSk?"none":"";
 $("#zc").style.display=isSk?"none":"";
 $("#skBox").hidden=!isSk;
 if(isSk){skRender(true);return;}
 if(skAnim){cancelAnimationFrame(skAnim);skAnim=0;}
 const sv=d3.select(cs);sv.selectAll("*").remove();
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
  const oM=d3.max(vis,y=>Math.max((interp(OIL,y)||0),(interp(OILT,y)||0)))||1,gM=d3.max(vis,y=>(interp(GAS,y)||0))||1;
  const yO=d3.scaleLinear(nice(0,oM*1.06),[yb,m.t]),yG=d3.scaleLinear(nice(0,gM*1.06),[yb,m.t]);yL=yO;
  axisL(yO,"var(--chOil)","kbpd");axisR(yG,"var(--gasTx)","Mm³/d",0);
  if(TG.o){g.append("path").attr("d",line(y=>{const v=interp(OILT,y);return v!=null?v:null},yO)).attr("fill","none").attr("stroke","var(--chOil)").attr("stroke-width",1.8).attr("stroke-dasharray","5 3");
   g.append("path").attr("d",line(y=>{const v=interp(OIL,y);return v!=null?v:null},yO)).attr("fill","none").attr("stroke","var(--chOil)").attr("stroke-width",2.6);}
  if(TG.g)g.append("path").attr("d",line(y=>{const v=interp(GAS,y);return v!=null?v:null},yG)).attr("fill","none").attr("stroke","var(--chGas)").attr("stroke-width",2.6);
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
  if(TG.net){const ln=d3.line().x(d=>x(d.y)).y(d=>yL(d.eTot-d.iTot)).curve(d3.curveMonotoneX)(TR.rows);
   g.append("path").attr("d",ln).attr("fill","none").attr("stroke","var(--bg)").attr("stroke-width",4.2).attr("stroke-opacity",.85).attr("pointer-events","none");
   g.append("path").attr("d",ln).attr("fill","none").attr("stroke","var(--ink)").attr("stroke-width",2).attr("stroke-dasharray","5 3").attr("pointer-events","none");}
  legend=[...TR.topE,...TR.topI.filter(c=>!TR.topE.includes(c))].map(c=>[col(c),tNorm(c)]);
  if(TG.net)legend.unshift(["var(--ink)","Saldo líquido","dash"]);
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
   g.append("path").attr("d",L2(y=>wBr(k,y))).attr("fill","none").attr("stroke","#e0a100").attr("stroke-width",2.4);
   legend=[...WBL,["Rússia","#d32f2f"],["Brasil","#e0a100"]].map(([n,c])=>[c,n]);}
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
 if(hasPx){const dual=!PG&&px.length===2,s0=px[0],mx0=d3.max(vis,y=>s0[1](y)||0)||1,y$=d3.scaleLinear(nice(0,Math.max(mx0,(dual?[s0]:px).some(s=>s[0]==="p")&&window.Brent?Brent.max(FROM,TO):0)*1.06),[yb,m.t]);const off=CM==="s"?38:0;
  const col0=PG?"var(--gEu)":`var(${s0[2]})`,lab0=PG?"US$/MMBtu":s0[0]==="fx"?"₽/US$":"US$/bbl";
  axisR(y$,col0,dual?"US$ · ₽":lab0,off,d=>nf(d));
  const drawPx=(s,sc)=>{const d=(s[0]==="p"&&window.Brent&&Brent.path(x,sc,FROM,TO))||line(s[1],sc);if(!d)return;g.append("path").attr("d",d).attr("fill","none").attr("stroke","var(--bg)").attr("stroke-width",5).attr("stroke-opacity",.8).attr("pointer-events","none");g.append("path").attr("d",d).attr("fill","none").attr("stroke",`var(${s[2]})`).attr("stroke-width",2.2).attr("stroke-dasharray",s[3]).attr("stroke-linecap","round");};
  if(dual){const mx1=d3.max(vis,y=>px[1][1](y)||0)||1,yFx=d3.scaleLinear(nice(0,mx1*1.06),[yb,m.t]);drawPx(px[0],y$);drawPx(px[1],yFx);}
  else px.forEach(s=>drawPx(s,y$));}
 // eixo x e marcos
 g.append("g").attr("transform",`translate(0,${yb})`).call(d3.axisBottom(x).ticks(Math.min(7,TO-FROM)).tickFormat(d3.format("d")).tickSizeOuter(0)).selectAll("text").attr("fill","var(--mute)");
 g.selectAll(".tick line,.domain").attr("stroke","var(--line)");g.selectAll(".tick text").attr("font-size",10.5);
 Object.keys(EVENTS).map(Number).filter(v=>v>=FROM&&v<=TO).forEach(yv=>g.append("line").attr("x1",x(yv)).attr("x2",x(yv)).attr("y1",yb).attr("y2",yb-7).attr("stroke","var(--mute)").attr("stroke-width",2));
 if(FROM<=1991.9&&TO>=1991.9){const ux=x(1991.9),rt=ux>W-m.r-95;
  g.append("line").attr("x1",ux).attr("x2",ux).attr("y1",m.t).attr("y2",yb).attr("stroke","var(--verde)").attr("stroke-opacity",.6).attr("stroke-width",1.2).attr("stroke-dasharray","4 3").style("pointer-events","none");
  g.append("text").attr("x",ux+(rt?-3:3)).attr("y",m.t+10).attr("text-anchor",rt?"end":"start").attr("font-size",9.5).attr("font-weight",700).attr("fill","var(--verde)").attr("paint-order","stroke").attr("stroke","var(--bg)").attr("stroke-width",3).style("pointer-events","none").text("Fim da URSS (1991)");}
 CHCUR=g.append("line").attr("y1",m.t-2).attr("y2",yb).attr("stroke","var(--verde)").attr("stroke-width",1.8).style("pointer-events","none");
 CHX=x;CHW=[FROM,TO];CHL=m.l;CHR=m.r;
 $("#lg").innerHTML=legend.map(([c,n,k])=>`<span class="lg"><i${k==="dash"?' class="dash"':` style="background:${c}"`}></i>${esc(n)}</span>`).join("");
 $("#zr").textContent=FROM+"–"+TO;
 moveCursor();}
const tNorm=n=>{n=n.replace(/\s*\(.*\)\s*$/,"").replace(/^Império (do |da )?/,"").trim();return n==="Alemão"?"Alemanha":n;};
function moveCursor(){if(!CHCUR||!CHX)return;const y=YEAR;const vis=y>=CHW[0]&&y<=CHW[1];CHCUR.style("display",vis?null:"none");if(vis)CHCUR.attr("x1",CHX(y)).attr("x2",CHX(y));readout();}
function readout(){const y=Math.min(DMAX,YEAR);let h=`<b>${YEAR}</b> · `;const el=$("#readout");
 if(YEAR<DMIN){el.innerHTML=`<b>${YEAR}</b>: o gráfico começa em ${DMIN}. Use o mapa para os anos anteriores.`;return;}
 const P=[];
 if(CM==="s"){const o=interp(OIL,y)??interp(OILT,y),gg=interp(GAS,y);
  if(TG.o&&o!=null)P.push(`<span class="o">petróleo <b>${nf(o)}</b> kbpd</span>`);
  if(TG.g&&gg!=null)P.push(`<span class="g">gás <b>${nf(gg)}</b> Mm³/d</span>`);
  if(TG.p&&interp(PRICE,y)!=null)P.push(`<span class="p">Brent <b>US$ ${fmtN(interp(PRICE,y))}</b></span>`);
  if(TG.fx&&interp(FX,y)!=null)P.push(`<span class="x">câmbio <b>₽ ${fmtN(interp(FX,y))}</b>/US$</span>`);}
 else{const k=CFUEL,u=k==="o"?"kbpd":"Mm³/d";
  if(CM==="b"){const rows=BASINS.filter(b=>BPROD[b.n]&&BPROD[b.n][k].length).map(b=>[b.n,bAt(BPROD[b.n][k],y)]).filter(r=>r[1]>0.5).sort((a,b)=>b[1]-a[1]);
   const nac=y>1991?(k==="o"?OIL:GAS)[y]:null,av=nac!=null?` (com bacias de países vizinhos) · Rússia (${y>2025?"projeção":"EI"}) <b>${nf(nac)}</b>`:"";
   P.push(rows.length?`${av?"bacias":"total"} <b>${nf(d3.sum(rows,r=>r[1]))}</b>${av} ${u} · ${rows.slice(0,2).map(r=>esc(r[0].replace(/ \(.*\)$/,""))+" "+nf(r[1])).join(", ")}`:"sem dado neste ano");}
  else if(CM==="e"){const e=eprod(y,k),rows=[...e.M].filter(r=>r[1]>0.5).sort((a,b)=>b[1]-a[1]);
   P.push(rows.length?`total <b>${nf(e.tot)}</b> ${u} · ${rows.slice(0,3).map(r=>cname(r[0])+" "+nf(r[1])).join(", ")}`:"sem dado neste ano");}
  else if(CM==="t"){const t=y>=1900?tradeAt(y):null;if(t){const E=t[k+"e"],I=t[k+"i"],cv=k==="g"?BCMD:1;const se0=d3.sum(E,r=>r[1]),tt=se0>0?interp(TTOT[k],y):null,se=tt!=null?Math.max(se0*cv,tt*cv):se0*cv,si=d3.sum(I,r=>r[1])*cv,net=se-si;
    P.push(se||si?`exporta <b>${nf(se)}</b> ${u}${E.length?" · "+E.slice(0,3).map(r=>tNorm(r[0])+" "+nf(r[1]*cv)).join(", "):""}${si?` · importa <b>${nf(si)}</b>`:""}${TG.net?` · saldo <b>${net>=0?"+":"−"}${nf(Math.abs(net))}</b> ${u}`:""}`:"sem dado neste ano");}else P.push("sem dado neste ano");}
  else if(CM==="w"){const y=Math.min(YEAR,2024);if(!WPD)P.push("carregando…");else if(WV==="b"){const parts=[...WBL.map(([n])=>[n,bsh(n,k,y)]),["Rússia",wRu(k,y).r],["URSS",y<=1991?wRu(k,y).u:null],["Brasil",wBr(k,y)]].filter(r=>r[1]!=null);P.push(parts.length?parts.map(r=>`${r[0]} <b>${fmtN(r[1])}%</b>`).join(" · "):"sem dado neste ano");}
   else{const parts=WHL.map(([c])=>[c==="Rússia"&&y<=1991?"URSS":c,wv(c==="Rússia"&&y<=1991?"URSS":c,k,y)]).filter(r=>r[1]!=null);P.push(parts.length?parts.map(r=>`${r[0]} <b>${nf(r[1])}</b>`).join(" · ")+" "+u:"sem dado neste ano");}}
  if(!P.length)P.push("sem dado neste ano");}
 el.innerHTML=h+P.join(" · ");}
// avisos de quebra de série (atlas-shared/breaks.js)
const brkList=()=>window.CHART_BREAKS?CHART_BREAKS.get({oil:1,gas:1,oilT:1,gasT:1}):[];
const brkHtml=()=>CM==="s"&&brkList().length?"<p><b>Quebras de série</b><br>"+brkList().map(b=>esc(b.t)).join("<br><br>")+"</p>":"";
const SRC={
 s:"<b>Séries.</b> Produção: Energy Institute (Statistical Review 2026), Rosstat e EIA; Império 1895–1913: <i>Народное хозяйство в 1913 году</i> (linha tracejada: Império/URSS). Brent: Energy Institute (até 1986) e EIA (preço mensal, desde 1987). Câmbio: OECD via FRED. Petróleo em kbpd (barris por dia, com condensado e LGN); gás em Mm³/d (1 bcm/ano ≈ 2,74 Mm³/d).",
 b:"<b>Produção por bacia.</b> Toda a bacia, inclusive fora da Rússia depois de 1991: por isso a soma das bacias passa do total da Rússia (Cáspio e Cáucaso, Amu Darya, Dnieper-Donets e Cárpatos estão no todo ou em boa parte em países vizinhos). Estimativas (≈) interpoladas entre anos de referência, a partir de Energy Institute, Rosstat e da literatura (Gustafson, Yergin).",
 e:"<b>Produção por empresa.</b> Soma dos campos do atlas pela operadora do ano no gás; no petróleo, produção total de cada empresa na Rússia desde 1993 (≈), todo o total para o Estado de 1920 a 1992 e a Branobel estimada antes de 1918. “Outras” completa o total nacional.",
 t:"<b>Comércio por país.</b> Exportações (acima do zero) e importações (abaixo). Petróleo bruto de 1995 a 2024: valores por país do BACI 202601 (CEPII), sem ajuste ao total oficial; 2025 sem detalhe por país; antes de 1995, estimativas do atlas; “Outros” = países menores e o que o total oficial tem a mais e não está discriminado por país. Gás em Mm³/d.",
 f:"<b>Fluxos (Sankey).</b> Produção e exportação total: Energy Institute (Statistical Review 2026) e anuários soviéticos; destino por país: dados do atlas; vazão por duto: operadoras quando publicada, senão estimativa do atlas. A divisão entre bacias, rotas e países é estimativa proporcional do atlas (≈). Bandeiras: flag-icons (MIT).",
 w:"<b>Produção mundial.</b> Energy Institute, <i>Statistical Review of World Energy</i> (até 2025; antes de 1965, The Shift Data Portal). Petróleo em kbpd (barris por dia, com condensado e LGN); gás em Mm³/d (bcm × 1000/365). A Rússia aparece desde 1985; até 1991 a linha tracejada é a URSS. Blocos: OPEP com os membros de cada ano; OPEP+ = OPEP mais 10 sócios do acordo de dez/2016."};
$("#csrc").onclick=()=>openSheet(`<h3>Fonte e notas</h3><p>${SRC[CM]}</p>${window.FontesUI?FontesUI.celular(CM):""}${brkHtml()}<p><a href="/atlas-russia/dados.html?from=mobile" style="color:var(--verde);font-weight:700">Abrir tabela completa de dados e fontes →</a></p>`);
// ---------- fluxos (Sankey: bacias → rotas → destinos) ----------
const SK_CL={ru:"#8a8880",ally:"#7b6fe0",partner:"#2e9e5b",west:"#3b82e0",asia:"#d97706",oth:"#9aa0a6"};
const SK_CORDER=["ru","ally","partner","west","asia","oth"];
const SK_WARSAW=new Set(["Tchecoslováquia","Alemanha Oriental","Polônia","Hungria","Bulgária","Romênia","Cuba","Mongólia"]);
const SK_OTSC=new Set(["Belarus","Cazaquistão","Quirguistão","Armênia","Tajiquistão"]);
const SK_ASIA=new Set(["Japão","Coreia do Sul","Taiwan","Filipinas","Austrália"]);
const SK_CEE=new Set(["Polônia","Hungria","Tchéquia","Eslováquia","Bulgária","Romênia","Eslovênia","Croácia"]);
const SK_BALT=new Set(["Lituânia","Letônia","Estônia"]);
const SK_WESTN=new Set(["Alemanha","Alemanha Ocidental","França","Itália","Espanha","Países Baixos","Bélgica","Reino Unido","Áustria","Suécia","Dinamarca","Grécia","Estados Unidos","Suíça","Portugal","Irlanda","Finlândia"]);
function skCls(n,y){
 if(n==="Rússia")return "ru";
 if(n==="Outros (sem detalhe)")return "oth";
 if(SK_OTSC.has(n))return y>=1992?"ally":"partner";
 if(n==="China")return y>=1950&&y<=1960?"ally":"partner";
 if(SK_WARSAW.has(n)){if(y<=1991&&y>=1945)return "ally";if(n==="Mongólia"||n==="Cuba")return "ally";return "west";}
 if(SK_CEE.has(n))return "west";
 if(SK_BALT.has(n))return y>=2004?"west":"partner";
 if(SK_ASIA.has(n))return y>=1945?"asia":"partner";
 if(n==="Alemanha"&&y>=1939&&y<=1941)return "partner";
 if(n==="Finlândia")return y>=1995?"west":"partner";
 if(n==="Ucrânia"||n==="Moldávia")return y>=2014?"west":"partner";
 if(SK_WESTN.has(n))return "west";
 return "partner";}
function skLegend(y,f){
 return {ru:y<=1991?"URSS (consumo interno)":"Rússia (consumo interno)",
  ally:y<=1991?"Aliados (Varsóvia/Comecon)":"Aliados (OTSC/UEE)",
  partner:y>=2022?"Parceiros sem sanções":"Parceiros",
  west:y>=2022?"UE/OTAN que compram":"Ocidente (UE/OTAN)",
  asia:"Ásia (aliados EUA)"+(f==="g"?" (GNL)":""),
  oth:"Sem detalhe"};}
const SK_FLAG={"Rússia":"ru","Belarus":"by","Cazaquistão":"kz","Quirguistão":"kg","Uzbequistão":"uz","Armênia":"am","Geórgia":"ge","Tajiquistão":"tj","Turcomenistão":"tm","Turquia":"tr","Sérvia":"rs","Hungria":"hu","Eslováquia":"sk","Grécia":"gr","Bulgária":"bg","Romênia":"ro","Moldávia":"md","Ucrânia":"ua","Polônia":"pl","Tchéquia":"cz","Alemanha":"de","Alemanha Ocidental":"de","França":"fr","Itália":"it","Espanha":"es","Países Baixos":"nl","Bélgica":"be","Reino Unido":"gb","Áustria":"at","Finlândia":"fi","Suécia":"se","Lituânia":"lt","Letônia":"lv","Estônia":"ee","Estados Unidos":"us","Suíça":"ch","Egito":"eg","Irã":"ir","Afeganistão":"af","Mongólia":"mn","China":"cn","Índia":"in","Japão":"jp","Coreia do Sul":"kr","Taiwan":"tw","Cuba":"cu","Brasil":"br","Emirados Árabes":"ae","Arábia Saudita":"sa","Singapura":"sg","Malásia":"my","Marrocos":"ma","Tunísia":"tn","Dinamarca":"dk"};
const skFlagOf=(n,y)=>n==="Rússia"&&y<=1991?null:(SK_FLAG[n]||null);
function skIp(T,y){if(!T)return null;const ks=Object.keys(T).map(Number).sort((a,b)=>a-b);if(!ks.length||y<ks[0])return null;if(y>=ks[ks.length-1])return T[ks[ks.length-1]];
 for(let i=1;i<ks.length;i++)if(y<=ks[i]){const a=ks[i-1],b=ks[i];return T[a]+(T[b]-T[a])*(y-a)/(b-a);}return null;}
const skFlowOf=(name,y)=>{const f=FLOW[name];if(!f)return null;const v=skIp(f.p,y);return v==null?null:v*(f.u==="Mt"?KO:KG);};
const skSumFlow=(names,y)=>{let s=null;names.forEach(n=>{const v=skFlowOf(n,y);if(v!=null)s=(s||0)+v;});return s;};
function skProd(f,y){if(f==="o"){return skIp(y<=1991?OILT:OIL,y);}return skIp(y<=1991?GAST:GAS,y);}
const SK_B={sw:"Sibéria Ocidental",vu:"Volga-Urais",tp:"Timan-Pechora",lt:"Lena-Tunguska (Sibéria Oriental)",cc:"Cáspio e Cáucaso",sk:"Sacalina Norte",yk:"Yenisei-Khatanga",ad:"Amu Darya",dd:"Dnieper-Donets",ca:"Cárpatos"};
const SK_RUSSIAN=new Set([SK_B.sw,SK_B.vu,SK_B.tp,SK_B.lt,SK_B.sk,SK_B.yk]);
const SK_BORD=[SK_B.sw,SK_B.vu,SK_B.tp,SK_B.lt,SK_B.yk,SK_B.sk,SK_B.cc,SK_B.ad,SK_B.dd,SK_B.ca,"Outras bacias"];
const SK_ROUTES={
 o:[
  {id:"dr",lab:"Druzhba",F:y=>skFlowOf("Druzhba",y),min:8,
   dst:{"Belarus":6,"Polônia":4,"Alemanha":4,"Alemanha Ocidental":2,"Alemanha Oriental":5,"Hungria":4,"Eslováquia":4,"Tchéquia":4,"Tchecoslováquia":5,"Ucrânia":3,"Lituânia":2,"Romênia":1,"Iugoslávia":1,"Áustria":1,"Bulgária":0.5},
   src:{[SK_B.sw]:3,[SK_B.vu]:4,[SK_B.tp]:1}},
  {id:"bl",sea:1,lab:"Báltico (BPS e portos)",desc:"Primorsk e Ust-Luga desde 2001; portos soviéticos do Báltico antes",F:y=>y>=2001?skFlowOf("Baltic Pipeline System (BPS-1 e BPS-2)",y):null,y0:1946,min:8,
   dst:{"Países Baixos":4,"Reino Unido":3,"Alemanha":2,"Suécia":3,"Finlândia":4,"França":2,"Bélgica":2,"Polônia":1,"Estados Unidos":2,"Índia":1.5,"China":1,"Turquia":1,"Coreia do Sul":1,"Singapura":2,"Brasil":2,"Lituânia":1,"Espanha":1,"Cuba":2,"Japão":0.5,"Itália":1,"Egito":0.2,"Emirados Árabes":1,"Malásia":1,"Marrocos":1,"Tunísia":1,"Arábia Saudita":1,"Suíça":2,"Hungria":0.2,"Eslováquia":0.2,"Tchéquia":0.2,"Bulgária":0.5,"Grécia":0.5,"Iugoslávia":1},
   src:{[SK_B.sw]:3,[SK_B.tp]:3,[SK_B.vu]:2,[SK_B.cc]:0.3}},
  {id:"bk",sea:1,lab:"Mar Negro",desc:"Batumi, Novorossiysk e Tuapse",F:null,y0:1900,min:8,
   dst:{"Reino Unido":4,"Império Otomano":6,"Índia":3,"Alemanha":3,"França":4,"Bélgica":3,"Império Qing":2,"Itália":5,"Japão":2,"Países Baixos":2,"Egito":4,"Pérsia":1,"Turquia":4,"Espanha":3,"Grécia":4,"Bulgária":3,"Romênia":1,"Iugoslávia":2,"Cuba":0.5,"China":1,"Marrocos":2,"Tunísia":2,"Brasil":1,"Emirados Árabes":1,"Singapura":1,"Malásia":1,"Arábia Saudita":1,"Áustria":0.5,"Suécia":0.3},
   src:{[SK_B.cc]:6,[SK_B.vu]:2,[SK_B.sw]:1.5,[SK_B.dd]:1,[SK_B.ca]:1}},
  {id:"fe",lab:"Extremo Oriente (ESPO)",desc:"ESPO, Kozmino, De-Kastri e Sacalina",d:1,F:y=>skFlowOf("ESPO (Eastern Siberia–Pacific Ocean)",y),y0:1946,min:8,
   dst:{"China":6,"Japão":4,"Coreia do Sul":3,"Singapura":2,"Índia":1.5,"Malásia":1,"Estados Unidos":0.5,"Brasil":0.3,"Mongólia":0.5,"Taiwan":0.5},
   src:{[SK_B.lt]:6,[SK_B.sk]:5,[SK_B.sw]:1.5}},
  {id:"rl",lab:"Ferrovia e Cáspio",desc:"Transiberiana, ferrovias do oeste e navegação no Cáspio",F:null,y0:1900,min:8,
   dst:{"Pérsia":5,"Irã":4,"Afeganistão":4,"Mongólia":6,"China":2,"Turquia":1,"Polônia":3,"Tchecoslováquia":2,"Alemanha Oriental":1.5,"Hungria":2,"Cuba":0.2,"Bulgária":1,"Romênia":2,"Finlândia":3,"Iugoslávia":1,"Cazaquistão":2,"Uzbequistão":2,"Egito":0.3,"Bélgica":0.3,"França":0.3,"Itália":0.3,"Reino Unido":0.5,"Alemanha":0.3,"Índia":0.5,"Japão":0.3,"Países Baixos":0.3},
   src:{[SK_B.vu]:3,[SK_B.sw]:2,[SK_B.cc]:2,[SK_B.tp]:2,[SK_B.dd]:1}},
  {id:"ar",sea:1,lab:"Ártico",desc:"Murmansk, Varandey e Prirazlomnoye",F:null,y0:1995,min:8,
   dst:{"Países Baixos":3,"Reino Unido":2,"Estados Unidos":3,"Índia":3,"China":2,"Turquia":1,"Suécia":0.5,"Alemanha":0.5,"Singapura":1,"Brasil":1},
   src:{[SK_B.tp]:6,[SK_B.sw]:2}}
 ],
 g:[
  {id:"ua",lab:"Trânsito pela Ucrânia",desc:"Bratstvo, Soyuz e Urengoy–Uzhhorod",F:y=>skSumFlow(["Dashava–Kyiv–Moscow","Soyuz","Urengoy–Pomary–Uzhhorod"],y),min:1.5,
   dst:{"Tchecoslováquia":5,"Tchéquia":4,"Eslováquia":4,"Áustria":4,"Hungria":3,"Itália":4,"França":3,"Alemanha":3,"Alemanha Ocidental":4,"Alemanha Oriental":3,"Polônia":2,"Bulgária":3,"Romênia":3,"Iugoslávia":3,"Sérvia":1.5,"Grécia":2,"Turquia":2.5,"Moldávia":4,"Ucrânia":4,"Suíça":1,"Bélgica":1,"Países Baixos":1,"Espanha":0.5,"Reino Unido":0.3,"Finlândia":0.2,"Cazaquistão":0.1,"Eslovênia":1,"Croácia":1},
   src:{[SK_B.sw]:5,[SK_B.vu]:2,[SK_B.tp]:1,[SK_B.dd]:1.5,[SK_B.ca]:2.5,[SK_B.ad]:2,[SK_B.cc]:0.5}},
  {id:"ye",lab:"Yamal–Europa",F:y=>skFlowOf("Yamal–Europe",y),min:1.5,
   dst:{"Belarus":4,"Polônia":4,"Alemanha":3,"Lituânia":1,"Países Baixos":1,"Bélgica":1,"França":0.7,"Reino Unido":0.7,"Tchéquia":0.5},
   src:{[SK_B.sw]:6,[SK_B.tp]:1}},
  {id:"nl",lab:"Northern Lights",F:y=>skFlowOf("Northern Lights (Siyanie Severa)",y),min:1.5,
   dst:{"Belarus":3,"Lituânia":4,"Letônia":4,"Estônia":3,"Finlândia":5,"Polônia":0.7,"Tchecoslováquia":1,"Alemanha Oriental":1,"Alemanha Ocidental":0.3,"Hungria":0.3},
   src:{[SK_B.sw]:4,[SK_B.tp]:4,[SK_B.vu]:0.5}},
  {id:"n1",lab:"Nord Stream 1",d:1,F:y=>skFlowOf("Nord Stream 1",y),min:1.5,
   dst:{"Alemanha":6,"França":2,"Países Baixos":2,"Bélgica":2,"Reino Unido":2,"Tchéquia":2,"Áustria":1,"Itália":1,"Espanha":0.5,"Dinamarca":0.5},
   src:{[SK_B.sw]:8}},
  {id:"bs",lab:"Blue Stream",F:y=>skFlowOf("Blue Stream",y),min:1.5,dst:{"Turquia":1},src:{[SK_B.sw]:6,[SK_B.vu]:0.5}},
  {id:"ts",lab:"TurkStream",d:1,F:y=>skFlowOf("TurkStream",y),min:1.5,
   dst:{"Turquia":3,"Bulgária":4,"Sérvia":5,"Hungria":4,"Eslováquia":3,"Grécia":4,"Romênia":1,"Áustria":1,"Itália":1,"Moldávia":1,"Bósnia":1,"Macedônia do Norte":1},
   src:{[SK_B.sw]:8}},
  {id:"ps",lab:"Power of Siberia",d:1,F:y=>skFlowOf("Power of Siberia",y),min:1.5,dst:{"China":1},src:{[SK_B.lt]:8,[SK_B.sw]:0.3}},
  {id:"ca",lab:"Ásia Central e Cáucaso",desc:"Dutos de Orenburg, Mozdok e da rede Bukhara–Urais",F:null,y0:1992,min:1.5,
   dst:{"Cazaquistão":4,"Uzbequistão":3,"Quirguistão":2,"Armênia":3,"Geórgia":3,"Tajiquistão":1,"Azerbaijão":2,"Turcomenistão":1,"Mongólia":0.1},
   src:{[SK_B.vu]:3,[SK_B.sw]:2,[SK_B.cc]:1,[SK_B.ad]:0.5}},
  {id:"ls",sea:1,lab:"Sakhalin-2 (GNL)",F:null,y0:2009,min:1.5,
   dst:{"Japão":6,"Coreia do Sul":5,"Taiwan":4,"China":2,"Índia":1},src:{[SK_B.sk]:10}},
  {id:"ly",sea:1,lab:"Yamal LNG e outros (GNL)",desc:"Yamal LNG, Portovaya e Vysotsk",F:null,y0:2017,min:1.5,
   dst:{"Espanha":4,"França":4,"Bélgica":4,"Países Baixos":3,"Reino Unido":2,"Itália":1,"China":3,"Japão":1.5,"Índia":1,"Coreia do Sul":0.7,"Taiwan":0.4,"Grécia":0.5,"Turquia":0.5},
   src:{[SK_B.sw]:10}}
 ]};
const SK_ROUTE_ORDER={o:["int","dr","bl","bk","ar","rl","fe"],g:["int","ua","ye","nl","n1","bs","ts","ca","ps","ls","ly"]};
const SK_ROUTE_LAB={int:{o:"Rede interna (consumo)",g:"Rede interna (consumo)"}};
const skTnorm=n=>n.replace(/\s*\(.*\)\s*$/,"").replace(/^Império (do |da )?/,"").trim();
function skTradeAt(y){
 const T=TRADE;let i=-1;T.forEach((b,j)=>{if(b.y<=y)i=j;});if(i<0)return null;
 let s0=0;for(let j=i;j>=0;j--)if(T[j].brk){s0=j;break;}
 const out={};
 ["oe","ge"].forEach(k=>{let p=-1;for(let j=i;j>=s0;j--)if(T[j][k]){p=j;break;}if(p<0){out[k]=[];return;}
  let q=-1;for(let j=i+1;j<T.length;j++){if(T[j].brk)break;if(T[j][k]){if(T[j].y-T[p].y<=2)q=j;break;}}
  const A=T[p][k],B=q>=0?T[q][k]:null,t=B?(y-T[p].y)/(T[q].y-T[p].y):0;
  const names=new Set([...Object.keys(A),...Object.keys(B||{})]);
  out[k]=[...names].map(n=>{const v0=A[n]||0,v1=B?(B[n]||0):v0;return [n,v0+(v1-v0)*t];}).filter(r=>r[1]>0.05);});
 return out;}
function skBuild(f,y,dom,sea){
 const unit=f==="o"?"kbpd":"Mm³/d",P=skProd(f,y);
 const first=f==="o"?1900:1960;
 if(P==null||y<first)return {empty:true,f,y,unit,msg:f==="o"?"Antes de 1900 o atlas não tem produção nem exportação por país.":"Antes de 1960 o atlas não tem produção de gás."};
 const tr=y>=1900?skTradeAt(y):null;
 let C=(tr?tr[f+"e"]:[]).map(r=>[skTnorm(r[0]),f==="g"?r[1]*KG:r[1]]);
 const merged=new Map();C.forEach(([n,v])=>merged.set(n,(merged.get(n)||0)+v));
 C=[...merged];
 let sumC=C.reduce((s,r)=>s+r[1],0);
 const TT=typeof TTOT!=="undefined"?skIp(TTOT[f],y):null;
 const tot=TT!=null&&sumC>0?TT*(f==="g"?KG:1):sumC;
 let resid=Math.max(0,tot-sumC);if(sumC>P){const k=P/sumC;C=C.map(r=>[r[0],r[1]*k]);sumC=P;resid=0;}
 if(sumC+resid>P)resid=Math.max(0,P-sumC);
 const countries=C.slice();if(resid>0.5)countries.push(["Outros (sem detalhe)",resid]);
 const E=sumC+resid,D=Math.max(0,P-E),Dreal=D;
 if(E<0.5&&!dom)return {empty:true,f,y,unit,msg:"Sem exportação registrada neste ano.",P,E,D:Dreal};
 const routes=[];
 SK_ROUTES[f].forEach(r=>{
  let F=r.F?r.F(y):null,active;
  if(r.F&&F!=null)active=F>=r.min;else active=r.y0!=null&&y>=r.y0&&(!r.y1||y<=r.y1);
  if(r.F&&F==null)active=r.y0!=null&&y>=r.y0;
  if(!active)return;routes.push(Object.assign({},r,{F:F}));});
 const nR=routes.length,nC=countries.length;
 const w=routes.map(r=>countries.map(([n])=>n==="Outros (sem detalhe)"?1:(r.dst[n]||0)));
 countries.forEach(([n],j)=>{if(!routes.some((r,i)=>w[i][j]>0)&&nR)w[0][j]=1;});
 const known=routes.map(r=>r.d&&r.F!=null&&r.F>0);
 const s=routes.map((r,i)=>r.F>0?r.F:(f==="o"?200:40));
 let X=null;
 for(let it=0;it<60;it++){
  X=routes.map(()=>new Array(nC).fill(0));
  countries.forEach(([n,v],j)=>{let d=0;routes.forEach((r,i)=>d+=w[i][j]*s[i]);if(d>0)routes.forEach((r,i)=>X[i][j]=v*w[i][j]*s[i]/d);});
  routes.forEach((r,i)=>{if(!known[i])return;const Ri=X[i].reduce((a,b)=>a+b,0);if(Ri>0)s[i]*=Math.pow(r.F/Ri,0.6);else s[i]*=1.5;});}
 const Rt=X.map(a=>a.reduce((x,y2)=>x+y2,0));
 const mids=[];
 if(D>0.05||!routes.length)mids.push({id:"int",lab:SK_ROUTE_LAB.int[f],v:D,routeIdx:-1});
 routes.forEach((r,i)=>{if(Rt[i]>0.05)mids.push({id:r.id,lab:r.lab,desc:r.desc,v:Rt[i],routeIdx:i,F:r.F,known:known[i]});});
 mids.sort((a,b)=>SK_ROUTE_ORDER[f].indexOf(a.id)-SK_ROUTE_ORDER[f].indexOf(b.id));
 let bas=BASINS.map(b=>b.n).filter(n=>BPROD[n]);
 const raw=n=>bAt(BPROD[n][f],Math.min(y,2026));
 const elig=y>=1992?bas.filter(n=>SK_RUSSIAN.has(n)):bas;
 let bv=elig.map(n=>[n,raw(n)]).filter(r=>r[1]>0.01);
 let sb=bv.reduce((a,r)=>a+r[1],0);
 if(sb>P){bv=bv.map(r=>[r[0],r[1]*P/sb]);sb=P;}
 if(P-sb>0.5)bv.push(["Outras bacias",P-sb]);
 const L=bv.map(([bn])=>mids.map(m=>{const sw=m.routeIdx<0?1:(routes[m.routeIdx].src[bn]||0);return sw+0.04;}));
 for(let it=0;it<80;it++){
  L.forEach((row,b)=>{const t=row.reduce((x,y2)=>x+y2,0);if(t>0)for(let i=0;i<row.length;i++)row[i]*=bv[b][1]/t;});
  mids.forEach((m,i)=>{let t=0;L.forEach(r=>t+=r[i]);if(t>0)L.forEach(r=>r[i]*=m.v/t);});}
 const nodes=[],links=[];
 bv.forEach(([bn],b)=>{const v=L[b].reduce((x,y2)=>x+y2,0);if(v>0.01)nodes.push({id:"b:"+bn,col:0,lab:bn,v,cls:"ru"});});
 mids.forEach(m=>nodes.push({id:"r:"+m.id,col:1,lab:m.lab,desc:m.desc,v:m.v,cls:"ru",F:m.F,known:m.known,dom:m.routeIdx<0}));
 bv.forEach(([bn],b)=>mids.forEach((m,i)=>{const v=L[b][i];if(v>0.01)links.push({s:"b:"+bn,t:"r:"+m.id,v,k:"bm"});}));
 const dest=[];
 if(D>0.05)dest.push({id:"d:Rússia",lab:y<=1991?"URSS (interno)":"Rússia (interno)",cls:"ru",items:[["Rússia",D,-1]],flag:y<=1991?null:"ru"});
 const keepN=10,minShare=0.018;
 const idxs=countries.map((c,j)=>j).sort((a,b)=>countries[b][1]-countries[a][1]);
 const groups={};
 idxs.forEach((j,rank)=>{const [n,v]=countries[j];const c=skCls(n,y);
  if(n!=="Outros (sem detalhe)"&&(rank<keepN||v>=minShare*E)&&v>=0.05)dest.push({id:"d:"+n,lab:n,cls:c,items:[[n,v,j]],flag:skFlagOf(n,y)});
  else if(n==="Outros (sem detalhe)")dest.push({id:"d:oth",lab:"Outros (sem detalhe)",cls:"oth",items:[[n,v,j]],flag:null});
  else{(groups[c]=groups[c]||[]).push([n,v,j]);}});
 const GL={ally:"Outros aliados",partner:"Outros parceiros",west:"Outros Ocidente",asia:"Outros Ásia",ru:"Outros",oth:"Outros"};
 Object.keys(groups).forEach(c=>{const it=groups[c];if(it.length===1){dest.push({id:"d:"+it[0][0],lab:it[0][0],cls:c,items:it,flag:skFlagOf(it[0][0],y)});}else dest.push({id:"d:g"+c,lab:GL[c],cls:c,items:it,flag:null,group:true});});
 dest.forEach(d=>{d.v=d.items.reduce((a,r)=>a+r[1],0);nodes.push({id:d.id,col:2,lab:d.lab,v:d.v,cls:d.cls,flag:d.flag,items:d.items.length>1?d.items.map(r=>[r[0],r[1]]):null});});
 if(D>0.05)links.push({s:"r:int",t:"d:Rússia",v:D,k:"md"});
 mids.forEach(m=>{if(m.routeIdx<0)return;dest.forEach(d=>{let v=0;d.items.forEach(it=>{if(it[2]>=0)v+=X[m.routeIdx][it[2]];});if(v>0.01)links.push({s:"r:"+m.id,t:d.id,v,k:"md",cls:d.cls});});});
 links.forEach(l=>{if(l.k==="md"&&!l.cls)l.cls="ru";});
 const drop=new Set();if(!dom){drop.add("r:int");drop.add("d:Rússia");}
 if(!sea)routes.forEach(r=>{if(r.sea)drop.add("r:"+r.id);});
 if(drop.size){
  const L2=links.filter(l=>!drop.has(l.s)&&!drop.has(l.t));
  const N2=nodes.filter(n=>!drop.has(n.id));
  N2.forEach(n=>{n.v=n.col===2?L2.filter(l=>l.t===n.id).reduce((x,l)=>x+l.v,0):L2.filter(l=>l.s===n.id).reduce((x,l)=>x+l.v,0);});
  const keep=new Set(N2.filter(n=>n.v>0.01).map(n=>n.id));
  const N3=N2.filter(n=>keep.has(n.id)),L3=L2.filter(l=>keep.has(l.s)&&keep.has(l.t));
  const Ex=N3.filter(n=>n.col===2&&n.id!=="d:Rússia").reduce((x,n)=>x+n.v,0),Pn=N3.filter(n=>n.col===2).reduce((x,n)=>x+n.v,0);
  if(Pn<0.5)return {empty:true,f,y,unit,msg:"Sem exportação registrada neste ano.",P,E,D:Dreal};
  return {f,y,unit,P:Pn,Pall:P,E,Ex,D,Dreal,dom,sea,nodes:N3,links:L3};}
 return {f,y,unit,P,Pall:P,E,Ex:E,D,Dreal,dom,sea,nodes,links};}
function skSummarize(M){
 if(!M||M.empty||!M.nodes)return M;
 const byC=[[],[],[]];M.nodes.forEach(n=>byC[n.col].push(n));
 const bKeep=new Set(byC[0].filter(n=>n.id!=="b:Outras bacias").sort((a,b)=>b.v-a.v).slice(0,3).map(n=>n.id));
 const rEx=byC[1].filter(n=>n.id!=="r:int").sort((a,b)=>b.v-a.v);
 const rKeep=new Set([...(byC[1].some(n=>n.id==="r:int")?["r:int"]:[]),...rEx.slice(0,4).map(n=>n.id)]);
 const dKeep=new Set();
 byC[2].forEach(n=>{if(n.id==="d:Rússia")dKeep.add(n.id);});
 byC[2].filter(n=>n.id!=="d:Rússia"&&n.id!=="d:oth"&&!n.id.startsWith("d:g")).sort((a,b)=>b.v-a.v).slice(0,4).forEach(n=>dKeep.add(n.id));
 const mapId=new Map(),nodes=[],bOth=[],rOth=[],dOth=[];
 byC[0].forEach(n=>{if(bKeep.has(n.id)){mapId.set(n.id,n.id);nodes.push(n);}else{mapId.set(n.id,"b:Outras");bOth.push(n);}});
 byC[1].forEach(n=>{if(rKeep.has(n.id)){mapId.set(n.id,n.id);nodes.push(n);}else{mapId.set(n.id,"r:out");rOth.push(n);}});
 byC[2].forEach(n=>{if(dKeep.has(n.id)){mapId.set(n.id,n.id);nodes.push(n);}else{mapId.set(n.id,"d:out");dOth.push(n);}});
 const addGrp=(id,col,lab,cls,arr)=>{if(!arr.length)return;
  if(arr.length===1&&id!=="b:Outras"&&arr[0].id!=="b:Outras bacias"&&!arr[0].id.startsWith("d:g")&&arr[0].id!=="d:oth"){
   mapId.set(arr[0].id,arr[0].id);nodes.push(arr[0]);return;}
  const v=arr.reduce((s,n)=>s+n.v,0),items=[];
  arr.forEach(n=>{if(n.items&&n.items.length)n.items.forEach(it=>items.push(it));else items.push([n.lab,n.v]);});
  nodes.push({id,col,lab,v,cls,group:true,items});};
 addGrp("b:Outras",0,"Outras bacias","ru",bOth);
 addGrp("r:out",1,"Outras rotas","ru",rOth);
 addGrp("d:out",2,"Outros países","oth",dOth);
 const lMap=new Map();
 M.links.forEach(l=>{
  const s=mapId.get(l.s)||l.s,t=mapId.get(l.t)||l.t,k=s+">"+t;
  const curL=lMap.get(k);
  if(curL)curL.v+=l.v;else lMap.set(k,{s,t,v:l.v,k:l.k,cls:t==="d:out"?"oth":l.cls});});
 return Object.assign({},M,{nodes,links:[...lMap.values()],summarized:true});}
function skLayout(M,W,H,fixedMax){
 const cols=[[],[],[]];
 const ordB=n=>{if(n.id==="b:Outras"||n.lab==="Outras bacias")return 999;const i=SK_BORD.indexOf(n.lab);return i<0?99:i;};
 M.nodes.forEach(n=>cols[n.col].push(n));
 cols[0].sort((a,b)=>ordB(a)-ordB(b));
 cols[1].sort((a,b)=>{if(a.id==="r:out")return 1;if(b.id==="r:out")return -1;const o=SK_ROUTE_ORDER[M.f];return o.indexOf(a.id.slice(2))-o.indexOf(b.id.slice(2));});
 cols[2].sort((a,b)=>{
  if(a.id==="d:Rússia")return -1;if(b.id==="d:Rússia")return 1;
  if(a.id==="d:out")return 1;if(b.id==="d:out")return -1;
  if(M.summarized)return b.v-a.v;
  const ca=SK_CORDER.indexOf(a.cls),cb=SK_CORDER.indexOf(b.cls);if(ca!==cb)return ca-cb;return b.v-a.v;});
 const padT=6,padB=6,uH=Math.max(40,H-padT-padB);
 const gap=n=>Math.max(3,Math.min(10,uH/(Math.max(1,n)*4)));
 let ky=Infinity;
 cols.forEach(c=>{if(!c.length)return;const g=gap(c.length);ky=Math.min(ky,(uH-g*(c.length-1))/Math.max(1e-9,c.reduce((a,n)=>a+n.v,0)));});
 if(fixedMax)ky=Math.min(ky,Math.max(40,uH-6*18)/fixedMax);
 const geo={nodes:{},links:{}};
 const NODE_W=W<440?9:12,pad=W<440?4:8;
 const xs=[pad,Math.round(W*(W<440?0.42:0.40)),W-pad-NODE_W];
 cols.forEach((c,ci)=>{const g=gap(c.length);const hh=c.reduce((a,n)=>a+Math.max(1.5,n.v*ky),0)+g*(c.length-1);let y=padT+(uH-hh)/2;
  c.forEach(n=>{const h=Math.max(1.5,n.v*ky);geo.nodes[n.id]={x:xs[ci],w:NODE_W,y,h,v:n.v,col:ci,node:n};y+=h+g;});});
 cols.forEach(c=>{let prev=-1e9;const min=13;c.forEach(n=>{const g=geo.nodes[n.id];let ly=g.y+g.h/2;if(ly<prev+min)ly=prev+min;g.ly=ly;prev=ly;});
  const over=(c.length?geo.nodes[c[c.length-1].id].ly:0)-(H-8);if(over>0){for(let i=c.length-1;i>=0;i--){const g=geo.nodes[c[i].id];const mx=i===c.length-1?H-8:geo.nodes[c[i+1].id].ly-min;if(g.ly>mx)g.ly=mx;}c.forEach((n,i)=>{const g=geo.nodes[n.id];const mn=i===0?10:geo.nodes[c[i-1].id].ly+min;if(g.ly<mn)g.ly=mn;});}});
 const outs={},ins={};
 M.links.forEach(l=>{(outs[l.s]=outs[l.s]||[]).push(l);(ins[l.t]=ins[l.t]||[]).push(l);});
 Object.keys(outs).forEach(id=>outs[id].sort((a,b)=>geo.nodes[a.t].y-geo.nodes[b.t].y));
 Object.keys(ins).forEach(id=>ins[id].sort((a,b)=>geo.nodes[a.s].y-geo.nodes[b.s].y));
 const so={},to={};
 Object.keys(outs).forEach(id=>{const g=geo.nodes[id];let o=0;const k=g.h/Math.max(1e-9,g.v);outs[id].forEach(l=>{so[l.s+">"+l.t]=g.y+o;o+=l.v*k;});});
 Object.keys(ins).forEach(id=>{const g=geo.nodes[id];let o=0;const k=g.h/Math.max(1e-9,g.v);ins[id].forEach(l=>{to[l.s+">"+l.t]=g.y+o;o+=l.v*k;});});
 M.links.forEach(l=>{const k=l.s+">"+l.t,gs=geo.nodes[l.s],gt=geo.nodes[l.t];
  geo.links[k]={s:l.s,t:l.t,y0:so[k],y1:to[k],w:Math.max(0.4,l.v*Math.min(gs.h/Math.max(1e-9,gs.v),gt.h/Math.max(1e-9,gt.v))),v:l.v,x0:gs.x+gs.w,x1:gt.x,cls:l.cls,kind:l.k};});
 return geo;}
let SK_RESUMIDO=true,SK_SEA=true,SK_DOM=true,SK_FIXED=false,SK_CUR=null,skAnim=0,SK_MODEL=null,SK_SIZE={w:0,h:0},SK_SEL=null;
const skNodeEls=new Map(),skLinkEls=new Map();
let skGl=null,skGn=null,skGt=null;
const skSvgEl=$("#skSvg");
if(skSvgEl){skSvgEl.innerHTML='<g id="skL"></g><g id="skN"></g><g id="skT"></g>';skGl=skSvgEl.querySelector("#skL");skGn=skSvgEl.querySelector("#skN");skGt=skSvgEl.querySelector("#skT");
 skSvgEl.addEventListener("click",()=>{if(SK_SEL){SK_SEL=null;skApplyHighlight();skReadout();}});}
const skMk=(tag,attrs,parent)=>{const e=document.createElementNS(SVGNS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;};
const skFmt=v=>(v>=10?Math.round(v):Math.round(v*10)/10).toLocaleString("pt-BR");
const skEase=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function skFixedMax(){if(!SK_FIXED)return null;let m=0;const a=CFUEL==="o"?1900:1960;for(let y=a;y<=2026;y++){const p=skProd(CFUEL,y);if(p&&p>m)m=p;}return m;}
function skOpenNodeSheet(id){
 if(!SK_CUR||!SK_CUR.nodes[id]||!SK_MODEL)return;
 const g=SK_CUR.nodes[id],n=g.node,u=SK_MODEL.unit,yShow=Math.min(YEAR,2026);
 let extra="";
 if(n.desc)extra+=`<p>${esc(n.desc)}</p>`;
 if(n.col===1&&n.known&&n.F!=null)extra+=`<p>Vazão publicada do duto: <b>≈ ${skFmt(n.F)} ${u}</b></p>`;
 if(n.items&&n.items.length>1){
  extra+=`<b style="font-size:13px">Composição</b><ul>`+n.items.slice().sort((a,b)=>b[1]-a[1]).map(r=>`<li>${esc(r[0])}: ≈ <b>${skFmt(r[1])}</b> ${u}</li>`).join("")+`</ul>`;
 }else{
  const inL=Object.values(SK_CUR.links).filter(l=>l.t===id).sort((a,b)=>b.v-a.v);
  const outL=Object.values(SK_CUR.links).filter(l=>l.s===id).sort((a,b)=>b.v-a.v);
  if(inL.length)extra+=`<b style="font-size:13px">Origens</b><ul>`+inL.map(l=>`<li>${esc(SK_CUR.nodes[l.s]?.node.lab||"")}: ≈ <b>${skFmt(l.v)}</b> ${u}</li>`).join("")+`</ul>`;
  if(outL.length)extra+=`<b style="font-size:13px">Destinos</b><ul>`+outL.map(l=>`<li>${esc(SK_CUR.nodes[l.t]?.node.lab||"")}: ≈ <b>${skFmt(l.v)}</b> ${u}</li>`).join("")+`</ul>`;
 }
 openSheet(`<h3>${esc(n.lab)}</h3><div class="sub">${CFUEL==="o"?"Petróleo":"Gás"} · ${yShow}</div><div class="big ${CFUEL==="o"?"o":"g"}">≈ ${skFmt(g.v)} ${u}</div>${extra}`);}
function skReadout(){
 const el=$("#readout");if(!el)return;
 const M=SK_MODEL;if(!M){el.innerHTML="";return;}
 const yShow=Math.min(YEAR,2026);
 if(M.empty){el.innerHTML=`<b>${YEAR}</b> · ${esc(M.msg)}`;return;}
 const u=M.unit;
 if(SK_SEL&&SK_CUR){
  if(SK_SEL.nodeId&&SK_CUR.nodes[SK_SEL.nodeId]){
   const g=SK_CUR.nodes[SK_SEL.nodeId];
   el.innerHTML=`<b>${yShow}</b> · ${esc(g.node.lab)}: <b>≈ ${skFmt(g.v)}</b> ${u} <button type="button" class="sk-det" data-sk-detail="${esc(SK_SEL.nodeId)}">Detalhes</button>`;
   return;}
  if(SK_SEL.linkKey&&SK_CUR.links[SK_SEL.linkKey]){
   const g=SK_CUR.links[SK_SEL.linkKey],a=SK_CUR.nodes[g.s],b=SK_CUR.nodes[g.t];
   el.innerHTML=`<b>${yShow}</b> · ${esc(a?a.node.lab:"")} → ${esc(b?b.node.lab:"")}: <b>≈ ${skFmt(g.v)}</b> ${u}`;
   return;}
  if(SK_SEL.cls){
   const L=skLegend(M.y,CFUEL);
   const tot=Object.values(SK_CUR.nodes).filter(g=>g.node.col===2&&g.node.cls===SK_SEL.cls).reduce((s,g)=>s+g.v,0);
   el.innerHTML=`<b>${yShow}</b> · ${esc(L[SK_SEL.cls]||"")}: <b>≈ ${skFmt(tot)}</b> ${u}`;
   return;}}
 const parts=[`produção <b>≈ ${skFmt(M.Pall)}</b> ${u}`,`exportação <b>≈ ${skFmt(M.E)}</b>`];
 if(M.Dreal>0.5)parts.push(`interno <b>≈ ${skFmt(M.Dreal)}</b>`);
 el.innerHTML=`<b>${yShow}</b> · ${parts.join(" · ")}`;}
function skApplyHighlight(){
 if(!SK_CUR)return;
 if(!SK_SEL){
  skLinkEls.forEach(e=>e.classList.remove("hi","lo"));
  skNodeEls.forEach(e=>e.rect.classList.remove("lo"));
  document.querySelectorAll("#lg .sk-chip").forEach(c=>c.classList.remove("on"));
  return;}
 const on=new Set(),nodes=new Set();
 if(SK_SEL.linkKey){
  const g=SK_CUR.links[SK_SEL.linkKey];if(g){on.add(SK_SEL.linkKey);nodes.add(g.s);nodes.add(g.t);}
 }else if(SK_SEL.cls){
  Object.keys(SK_CUR.links).forEach(k=>{const g=SK_CUR.links[k];if(g.cls===SK_SEL.cls){on.add(k);nodes.add(g.s);nodes.add(g.t);}});
 }else if(SK_SEL.nodeId&&SK_CUR.nodes[SK_SEL.nodeId]){
  const id=SK_SEL.nodeId,stack=[[id,1],[id,-1]],seen=new Set([id]);nodes.add(id);
  const ks=Object.keys(SK_CUR.links);
  while(stack.length){const [n,dir]=stack.pop();ks.forEach(k=>{const g=SK_CUR.links[k];
   if(dir>0&&g.s===n){on.add(k);if(!seen.has(g.t+":"+dir)){seen.add(g.t+":"+dir);nodes.add(g.t);stack.push([g.t,1]);}}
   if(dir<0&&g.t===n){on.add(k);if(!seen.has(g.s+":"+dir)){seen.add(g.s+":"+dir);nodes.add(g.s);stack.push([g.s,-1]);}}});}}
 skLinkEls.forEach((e,k)=>{const h=on.has(k);e.classList.toggle("hi",h);e.classList.toggle("lo",!h);});
 skNodeEls.forEach((e,i)=>e.rect.classList.toggle("lo",!nodes.has(i)));
 document.querySelectorAll("#lg .sk-chip").forEach(c=>c.classList.toggle("on",!!(SK_SEL&&SK_SEL.cls===c.dataset.c)));}
function skTapNode(id){
 if(SK_SEL&&SK_SEL.nodeId===id){skOpenNodeSheet(id);return;}
 SK_SEL={nodeId:id};skApplyHighlight();skReadout();}
function skTapLink(k){
 SK_SEL=(SK_SEL&&SK_SEL.linkKey===k)?null:{linkKey:k};skApplyHighlight();skReadout();}
function skApply(){
 if(!SK_CUR||!skGn||!skGt||!skGl)return;
 const ids=new Set();
 Object.keys(SK_CUR.nodes).forEach(id=>{const g=SK_CUR.nodes[id];ids.add(id);let e=skNodeEls.get(id);
  if(!e){e={rect:skMk("rect",{rx:1},skGn),lab:skMk("text",{class:"sk-l"},skGt),flag:null,id};skNodeEls.set(id,e);
   const onTap=ev=>{ev.stopPropagation();skTapNode(id);};
   e.rect.addEventListener("click",onTap);e.lab.addEventListener("click",onTap);
   e.tspan1=skMk("tspan",{class:"sk-n"},e.lab);e.tspan2=skMk("tspan",{class:"sk-v"},e.lab);}
  const n=g.node,c=n.col===2?SK_CL[n.cls]:(n.col===1?(n.dom?"#8a8880":"#5c5a55"):"#5c5a55");
  e.rect.setAttribute("x",g.x);e.rect.setAttribute("y",g.y);e.rect.setAttribute("width",g.w);e.rect.setAttribute("height",Math.max(0,g.h));e.rect.setAttribute("fill",c);e.rect.setAttribute("opacity",g.op==null?1:g.op);
  let tx,anchor;if(n.col===0||n.col===1){tx=g.x+g.w+5;anchor="start";}else{tx=g.x-(n.flag?22:5);anchor="end";}
  e.lab.setAttribute("x",tx);e.lab.setAttribute("y",g.ly+3.5);e.lab.setAttribute("text-anchor",anchor);e.lab.setAttribute("opacity",g.op==null?1:g.op);
  const maxLen=SK_SIZE.w<380?13:16;const labTxt=n.lab.length>maxLen?n.lab.slice(0,maxLen-1)+"…":n.lab;
  e.tspan1.textContent=labTxt+" ";e.tspan2.textContent=skFmt(g.v);
  if(n.flag&&!e.flag){e.flag=skMk("image",{width:18,height:13,preserveAspectRatio:"xMidYMid slice",href:flagSrc(n.flag)},skGt);}
  else if(!n.flag&&e.flag){e.flag.remove();e.flag=null;}
  if(e.flag){e.flag.setAttribute("x",g.x-20);e.flag.setAttribute("y",g.ly-7);e.flag.setAttribute("opacity",(g.op==null?1:g.op)*.95);}});
 skNodeEls.forEach((e,id)=>{if(!ids.has(id)){e.rect.remove();e.lab.remove();if(e.flag)e.flag.remove();skNodeEls.delete(id);}});
 const lids=new Set();
 Object.keys(SK_CUR.links).forEach(k=>{const g=SK_CUR.links[k];lids.add(k);let e=skLinkEls.get(k);
  if(!e){e=skMk("path",{class:"sk-lk",fill:"none"},skGl);skLinkEls.set(k,e);
   e.addEventListener("click",ev=>{ev.stopPropagation();skTapLink(k);});}
  const xm=(g.x0+g.x1)/2,ya=g.y0+g.w/2,yb=g.y1+g.w/2;
  e.setAttribute("d","M"+g.x0+","+ya+"C"+xm+","+ya+" "+xm+","+yb+" "+g.x1+","+yb);
  e.setAttribute("stroke-width",Math.max(0,g.w));
  e.setAttribute("stroke",g.kind==="bm"?"var(--sk-flow)":SK_CL[g.cls||"ru"]);
  e.setAttribute("stroke-opacity",(g.kind==="bm"?.55:.5)*(g.op==null?1:g.op));});
 skLinkEls.forEach((e,k)=>{if(!lids.has(k)){e.remove();skLinkEls.delete(k);}});
 skApplyHighlight();}
function skTweenTo(tgt,instant){
 const from=SK_CUR?JSON.parse(JSON.stringify(SK_CUR)):{nodes:{},links:{}},to=tgt;
 const A={nodes:{},links:{}},Bt={nodes:{},links:{}};
 Object.keys(to.nodes).forEach(id=>{const t=to.nodes[id],f=from.nodes[id];Bt.nodes[id]=Object.assign({},t,{op:1});A.nodes[id]=f?Object.assign({},f,{node:t.node,op:f.op==null?1:f.op}):Object.assign({},t,{h:0,op:0,v:0});});
 Object.keys(from.nodes).forEach(id=>{if(!to.nodes[id]){const f=from.nodes[id];A.nodes[id]=Object.assign({},f,{op:f.op==null?1:f.op});Bt.nodes[id]=Object.assign({},f,{h:0,op:0,v:0});}});
 Object.keys(to.links).forEach(k=>{const t=to.links[k],f=from.links[k];Bt.links[k]=Object.assign({},t,{op:1});A.links[k]=f?Object.assign({},f,{op:f.op==null?1:f.op}):Object.assign({},t,{w:0,op:0,v:0});});
 Object.keys(from.links).forEach(k=>{if(!to.links[k]){const f=from.links[k];A.links[k]=Object.assign({},f,{op:f.op==null?1:f.op});Bt.links[k]=Object.assign({},f,{w:0,op:0,v:0});}});
 const t0=performance.now(),dur=instant?0:320;
 if(skAnim)cancelAnimationFrame(skAnim);
 const NP=["x","y","h","ly","v","op"],LP=["x0","x1","y0","y1","w","v","op"];
 const step=now=>{const t=dur?Math.min(1,(now-t0)/dur):1,e=skEase(t);
  const out={nodes:{},links:{}};
  Object.keys(Bt.nodes).forEach(id=>{const a=A.nodes[id],b=Bt.nodes[id];const o=Object.assign({},b);NP.forEach(p=>{o[p]=a[p]+(b[p]-a[p])*e;});o.w=b.w;out.nodes[id]=o;});
  Object.keys(Bt.links).forEach(k=>{const a=A.links[k],b=Bt.links[k];const o=Object.assign({},b);LP.forEach(p=>{o[p]=a[p]+(b[p]-a[p])*e;});out.links[k]=o;});
  SK_CUR=out;skApply();
  if(t<1)skAnim=requestAnimationFrame(step);else{skAnim=0;SK_CUR=to;skApply();skReadout();}};
 step(performance.now());}
function skRender(instant){
 if(VIEW!=="chart"||CM!=="f"||!skSvgEl)return;
 let M=SankeyModo.model(skBuild,CFUEL,Math.min(YEAR,2026),SK_DOM,SK_SEA);
 if(SK_RESUMIDO&&!M.empty)M=skSummarize(M);
 SK_MODEL=M;
 if(M.empty){
  if(skAnim)cancelAnimationFrame(skAnim);skAnim=0;
  $("#skMsg").hidden=false;$("#skMsg").textContent=M.msg;
  if(skGl)skGl.innerHTML="";if(skGn)skGn.innerHTML="";if(skGt)skGt.innerHTML="";
  skNodeEls.clear();skLinkEls.clear();SK_CUR=null;SK_SEL=null;$("#lg").innerHTML="";skReadout();return;}
 const r=skSvgEl.getBoundingClientRect();if(r.width<50||r.height<50)return;
 const W=Math.round(r.width),H=Math.round(r.height);SK_SIZE={w:W,h:H};
 skSvgEl.setAttribute("viewBox","0 0 "+W+" "+H);
 $("#skMsg").hidden=true;
 const L=skLegend(M.y,CFUEL),present=new Set(M.nodes.filter(n=>n.col===2).map(n=>n.cls));
 $("#lg").innerHTML=SK_CORDER.filter(c=>present.has(c)).map(c=>`<button type="button" class="sk-chip${SK_SEL&&SK_SEL.cls===c?" on":""}" data-c="${c}"><i style="background:${SK_CL[c]}"></i>${esc(L[c])}</button>`).join("");
 const geo=skLayout(M,W,H,skFixedMax());
 skTweenTo(geo,instant||!SK_CUR);
 skReadout();}
$("#lg").addEventListener("click",e=>{
 if(CM!=="f")return;
 const c=e.target.closest(".sk-chip");if(!c)return;
 const k=c.dataset.c;
 SK_SEL=(SK_SEL&&SK_SEL.cls===k)?null:{cls:k};
 skApplyHighlight();skReadout();});
$("#readout").addEventListener("click",e=>{
 const b=e.target.closest("[data-sk-detail]");if(b)skOpenNodeSheet(b.dataset.skDetail);});
document.addEventListener("click",e=>{
 if($("#sheet").hidden)return;
 if(e.target.closest("#sheet,#csrc,#cap,#capBtn,.mk,.lmk,.pp,.sr,[data-sk-detail],#lg .sk-chip"))return;
 if(VIEW==="chart")closeSheet();});
// ---------- zoom (pinça, botões e duplo toque) ----------
function setRange(a,b){const sp=Math.max(8,Math.min(DMAX-DMIN,b-a));a=Math.max(DMIN,Math.min(a,DMAX-sp));if(Math.round(a)===FROM&&Math.round(a+sp)===TO)return;FROM=Math.round(a);TO=Math.round(a+sp);chart();}
function zoomBy(f){const c=Math.max(FROM,Math.min(TO,YEAR)),sp=TO-FROM,ns=Math.max(8,Math.min(DMAX-DMIN,sp*f)),t=(c-FROM)/sp;setRange(c-t*ns,c-t*ns+ns);}
$("#zc").onclick=e=>{const b=e.target.closest("button");if(!b)return;const z=b.dataset.z;if(z==="in")zoomBy(.6);else if(z==="out")zoomBy(1.6);else{FROM=1900;TO=2026;chart();}};
const PT=new Map();let PIN=null,PINNED=false,LASTTAP=0,DOWN=null;
const zoomed=()=>!(FROM<=1900&&TO>=2026);
const yAtX=cx=>{if(!CHX)return null;const r=cs.getBoundingClientRect();return CHX.invert(cx-r.left);};
function pickAt(e){const y=yAtX(e.clientX);if(y==null)return;stop();setYear(Math.max(CHW[0],Math.min(CHW[1],Math.round(y))));}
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
  const t=Date.now();if(!(d&&d.moved)){if(t-LASTTAP<320){FROM=1900;TO=2026;chart();LASTTAP=0;}else LASTTAP=t;}}
 if(PT.size===0){PINNED=false;DOWN=null;}};
cs.addEventListener("pointerup",pend);cs.addEventListener("pointercancel",pend);
// botões de modo e séries
function buildChips(){const el=$("#chips2");let h="";
 const tg=(k,t,cls="")=>`<button data-s="${k}" class="${cls} ${TG[k]?"on":""}">${t}</button>`;
 if(CM!=="s")h+=`<button data-f="o" class="oil ${CFUEL==="o"?"on":""}">Petróleo</button><button data-f="g" class="gas ${CFUEL==="g"?"on":""}">Gás</button>`;
 if(CM==="s")h+=tg("o","Prod. petróleo","oil")+tg("g","Prod. gás","gas")+tg("p","Brent")+tg("fx","Câmbio");
 else if(CM==="f"){
  h+=`<button data-sk="mode" class="${SK_RESUMIDO?"on":""}">${SK_RESUMIDO?"Resumido":"Detalhado"}</button>`;
  h+=`<button data-sk="of" class="on">${SankeyModo.oficial()?"Oficial":"Esquemático"}</button>`;
  if(!SankeyModo.oficial())h+=`<button data-sk="sea" class="${SK_SEA?"on":""}">Mar ${SK_SEA?"✓":"✕"}</button>`;
  if(!SankeyModo.oficial())h+=`<button data-sk="dom" class="${SK_DOM?"on":""}">Interno ${SK_DOM?"✓":"✕"}</button>`;
  h+=`<button data-sk="scale" class="${SK_FIXED?"on":""}">Escala: ${SK_FIXED?"fixa":"ano"}</button>`;
 }
 else if(CM==="w")h+=`<button data-w="p" class="${WV==="p"?"on":""}">Países</button><button data-w="b" class="${WV==="b"?"on":""}">Blocos</button>`;
 else if(CM==="t")h+=tg("net","Saldo");
 else if(CFUEL==="o")h+=tg("p","Brent")+tg("fx","Câmbio");
 else h+=tg("eu","Gás UE")+tg("jkm","GNL Ásia");
 el.innerHTML=h;if(window.SerMenuM)SerMenuM(el);
 document.querySelectorAll("#chips1 button").forEach(x=>x.classList.toggle("on",x.dataset.m===CM));}
$("#chips1").onclick=e=>{const b=e.target.closest("button");if(!b||!b.dataset.m)return;CM=b.dataset.m;SK_SEL=null;if(CM==="w"&&!WPD)wpLoad();buildChips();chart();};
$("#chips2").onclick=e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.sk){
  const k=b.dataset.sk;
  if(k==="mode")SK_RESUMIDO=!SK_RESUMIDO;
  else if(k==="of")SankeyModo.toggle();
  else if(k==="sea")SK_SEA=!SK_SEA;
  else if(k==="dom")SK_DOM=!SK_DOM;
  else if(k==="scale")SK_FIXED=!SK_FIXED;
  SK_SEL=null;buildChips();skRender(k==="mode");return;}
 if(b.dataset.s)TG[b.dataset.s]=!TG[b.dataset.s];if(b.dataset.f){CFUEL=b.dataset.f;if(CM==="f"){SK_CUR=null;SK_SEL=null;}}if(b.dataset.w)WV=b.dataset.w;buildChips();chart();};
// .lg estilizado em /atlas-shared/mobile.css

// ---------- tema (dia/noite, mesmas cores do desktop; padrão = sistema) ----------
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
function setYear(y,fromSlider){YEAR=Math.max(1480,Math.min(YMAX,Math.round(y)));if(!fromSlider)$("#slider").value=Math.round(y2p(YEAR)*1000);
 $("#yr").textContent=YEAR;store.set("mYear",YEAR);caption();
 cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{if(VIEW==="map")draw();else if(CM==="f")skRender(false);else moveCursor();});}
$("#slider").addEventListener("input",e=>setYear(p2y(e.target.value/1000),true));
$("#prev").onclick=()=>{stop();const y=[...MARCOS].reverse().find(m=>m<YEAR);if(y)setYear(y);};
$("#next").onclick=()=>{stop();const y=MARCOS.find(m=>m>YEAR);if(y)setYear(y);};
let PL=null;function stop(){if(PL){clearInterval(PL);PL=null;$("#play").textContent="▶";}}
$("#play").onclick=()=>{if(PL)return stop();if(YEAR>=YMAX)setYear(1480);$("#play").textContent="❚❚";PL=setInterval(()=>{const step=YEAR<1700?10:YEAR<1900?5:1;if(YEAR>=YMAX)return stop();setYear(Math.min(YMAX,YEAR+step));},VIEW==="chart"?(CM==="f"?340:150):260);};
$("#view").onclick=e=>{const b=e.target.closest("button");if(!b)return;VIEW=b.dataset.v;store.set("mView",VIEW);initLightbox();initCopyLink("/russia");
applyView();};
function applyView(){document.querySelectorAll("#view button").forEach(x=>x.classList.toggle("on",x.dataset.v===VIEW));$("#mapv").hidden=VIEW!=="map";$("#chartv").hidden=VIEW!=="chart";closeSheet();
 if(VIEW==="map"){if(skAnim){cancelAnimationFrame(skAnim);skAnim=0;}requestAnimationFrame(()=>{fit();});}else{buildChips();requestAnimationFrame(chart);}}
$("#mapchips").onclick=e=>{if(e.target.closest("#capBtn")){showChapters();return;}const b=e.target.closest("button[data-k]");if(!b)return;const k=b.dataset.k;ON[k]=!ON[k];b.classList.toggle("on",ON[k]);layers();};
addEventListener("resize",()=>{if(VIEW==="map")fit();else chart();});
addEventListener("orientationchange",()=>setTimeout(()=>VIEW==="map"?fit():chart(),250));

VIEW=store.get("mView")==="chart"?"chart":"map";
$("#slider").value=Math.round(y2p(YEAR)*1000);$("#yr").textContent=YEAR;caption();
initGeo().then(()=>{if(VIEW==="map")fit();if(location.hash)gotoHash(location.hash);}).catch(e=>{$("#mapnote").textContent="Não foi possível carregar o mapa.";console.error(e);});
initLightbox();initCopyLink("/russia");
applyView();
})();
