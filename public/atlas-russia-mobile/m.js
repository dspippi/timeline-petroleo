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
let CFUEL="o",SERIES={o:true,g:true,p:false};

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
const gPipe=gz.append("g");
const gLbl=svg.append("g");
const gMk=svg.append("g");
let TR=d3.zoomIdentity,W=0,H=0;
const zoom=d3.zoom().scaleExtent([1,14]).on("zoom",e=>{TR=e.transform;gz.attr("transform",TR);placeMarkers();labels();});
svg.call(zoom).on("dblclick.zoom",null);
function fit(){const r=$("#mapv").getBoundingClientRect();W=r.width;H=r.height;if(!W||!G)return;
proj.fitExtent([[6,56],[W-6,H-56]],G.ru);zoom.extent([[0,0],[W,H]]).translateExtent([[-W*.6,-H*.6],[W*1.6,H*1.6]]);draw(true);}
$("#reset").onclick=()=>svg.transition().duration(350).call(zoom.transform,d3.zoomIdentity);

function baseKey(Y){if(Y<1946)return BASEY.filter(b=>b<=Math.min(Y,1945)).pop()||1500;return Y<1992?(Y<1948?1945:1960):null;}
async function loadBase(k){if(BASE[k])return BASE[k];return BASE[k]=fetch(D+"base_"+k+".json").then(r=>r.json());}
async function initGeo(){
 const [t,h]=await Promise.all([fetch(D+"world_hi.json").then(r=>r.json()),fetch(D+"hist_hi.json").then(r=>r.json())]);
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
 if(bk){const b=await loadBase(bk);if(tok!==drawTok)return;lines={type:"MultiLineString",coordinates:b.m};labs=b.l;}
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
let MK=[];
function layers(){
 const Y=YEAR,YY=Math.min(Y,YMAX);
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
 m.order();placeMarkers();
 const nO=MK.filter(x=>x.d.t==="oil").length,nG=MK.length-nO;
 $("#mapnote").textContent=`${nO} ${nO===1?"campo":"campos"} de petróleo · ${nG} de gás${MK.some(x=>x.v>0)?" · círculo = produção":""}`;}
function placeMarkers(){gMk.selectAll("g.mk").attr("transform",x=>{const p=x.xy&&TR.apply(x.xy);return p?`translate(${p[0]},${p[1]})`:"translate(-99,-99)";});}
svg.on("click",()=>closeSheet());

// ---------- ficha ----------
function opList(ops,Y){const cur=opAt(ops,Math.min(Y,YMAX));return '<ol>'+ops.map(o=>`<li${o===cur?' class="cur"':""}>${o[0]}–${o[1]??"hoje"}: ${esc(o[2])}</li>`).join("")+"</ol>";}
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
function chart(){if(VIEW!=="chart")return;const sv=d3.select(cs);sv.selectAll("*").remove();
 const r=cs.getBoundingClientRect(),W=r.width,H=r.height;if(W<50||H<80)return;
 const FROM=1895,TO=2025,m={t:22,r:CM==="s"&&SERIES.p?40:34,b:20,l:46},x=d3.scaleLinear([FROM,TO],[m.l,W-m.r]);
 const rng=d3.range(FROM,TO+1),g=sv.append("g");
 const ax=g.append("g").attr("transform",`translate(0,${H-m.b})`).call(d3.axisBottom(x).tickValues([1900,1920,1940,1960,1980,2000,2020]).tickFormat(d3.format("d")).tickSizeOuter(0));
 // governantes (faixas)
 LEADERS.forEach((L,i)=>{const a=Math.max(FROM,L[1]),b=Math.min(TO+1,L[2]);if(b<=a)return;g.append("rect").attr("x",x(a)).attr("y",m.t).attr("width",x(b)-x(a)).attr("height",H-m.t-m.b).attr("fill","var(--ink)").attr("opacity",i%2?.04:0);});
 let yO,yG,yP,note="";
 const fo=y=>{const a=interp(OIL,y),b=interp(OILT,y);return a!=null?a*KO:b!=null?b*KO:null;};
 const line=(f,sc)=>d3.line().defined(y=>f(y)!=null).x(y=>x(y)).y(y=>sc(f(y)))(rng);
 $("#lg").innerHTML="";
 if(CM==="s"){
  const oM=d3.max(rng,y=>Math.max(fo(y)||0,(interp(OILT,y)||0)*KO))||1,gM=d3.max(rng,y=>(interp(GAS,y)||0)*KG)||1;
  yO=d3.scaleLinear([0,oM*1.08],[H-m.b,m.t]).nice(4);yG=d3.scaleLinear([0,gM*1.08],[H-m.b,m.t]).nice(4);
  g.append("g").attr("transform",`translate(${m.l},0)`).call(d3.axisLeft(yO).ticks(4).tickSize(-(W-m.l-m.r)).tickFormat(d=>nf(d))).select(".domain").remove();
  if(SERIES.p){const pM=d3.max(rng,y=>interp(PRICE,y)||0);yP=d3.scaleLinear([0,pM*1.08],[H-m.b,m.t]).nice(4);g.append("g").attr("transform",`translate(${W-m.r},0)`).call(d3.axisRight(yP).ticks(4).tickFormat(d=>"$"+d)).selectAll("text").attr("fill","var(--chBrent)");}
  else g.append("g").attr("transform",`translate(${W-m.r},0)`).call(d3.axisRight(yG).ticks(4).tickFormat(d=>nf(d))).selectAll("text").attr("fill","var(--gasTx)");
  g.selectAll(".tick text").filter(function(){return this.parentNode.parentNode.getAttribute("transform")===`translate(${m.l},0)`}).attr("fill","var(--chOil)");
  if(SERIES.o){g.append("path").attr("d",line(y=>{const v=interp(OILT,y);return v!=null?v*KO:null},yO)).attr("fill","none").attr("stroke","var(--chOil)").attr("stroke-width",1.8).attr("stroke-dasharray","5 3");
   g.append("path").attr("d",line(y=>{const v=interp(OIL,y);return v!=null?v*KO:null},yO)).attr("fill","none").attr("stroke","var(--chOil)").attr("stroke-width",2.6);}
  if(SERIES.g)g.append("path").attr("d",line(y=>{const v=interp(GAS,y);return v!=null?v*KG:null},yG)).attr("fill","none").attr("stroke","var(--chGas)").attr("stroke-width",2.6);
  if(SERIES.p)g.append("path").attr("d",line(y=>interp(PRICE,y),yP)).attr("fill","none").attr("stroke","var(--chBrent)").attr("stroke-width",2).attr("stroke-dasharray","2 3");
  g.append("text").attr("x",2).attr("y",m.t-8).attr("font-size",11).attr("font-weight",700).attr("fill","var(--chOil)").text("kbpd");
  g.append("text").attr("x",W-m.r).attr("y",m.t-8).attr("text-anchor","end").attr("font-size",11).attr("font-weight",700).attr("fill",SERIES.p?"var(--chBrent)":"var(--gasTx)").text(SERIES.p?"Brent US$/bbl":"Mm³/d");
 }else{
  const k=CFUEL,BS=BASINS.filter(b=>BPROD[b.n]&&BPROD[b.n][k].length);
  const ord=[...BS].sort((a,b)=>(BPROD[a.n][k][0]||[9999])[0]-(BPROD[b.n][k][0]||[9999])[0]);
  const st=d3.stack().keys(ord.map(b=>b.n)).value((y,n)=>bAt(BPROD[n][k],y))(rng);
  const mx=d3.max(st[st.length-1],d=>d[1])||1;const sc=d3.scaleLinear([0,mx*1.05],[H-m.b,m.t]).nice(4);yO=sc;
  g.append("g").attr("transform",`translate(${m.l},0)`).call(d3.axisLeft(sc).ticks(4).tickSize(-(W-m.l-m.r)).tickFormat(d=>nf(d))).select(".domain").remove();
  const ar=d3.area().x(d=>x(d.data)).y0(d=>sc(d[0])).y1(d=>sc(d[1])).curve(d3.curveMonotoneX);
  g.append("g").selectAll("path").data(st).join("path").attr("d",ar).attr("fill",d=>BC(d.key)).attr("fill-opacity",.9).attr("stroke","var(--bg)").attr("stroke-width",.5);
  g.append("text").attr("x",2).attr("y",m.t-8).attr("font-size",11).attr("font-weight",700).attr("fill",k==="o"?"var(--chOil)":"var(--gasTx)").text(k==="o"?"kbpd":"Mm³/d");
  CH_ST={st,ord};
  $("#lg").innerHTML=ord.filter(b=>st.find(s=>s.key===b.n).some(v=>v[1]-v[0]>0.5)).map(b=>`<span class="lg"><i style="background:${BC(b.n)}"></i>${esc(b.n.replace(/ \(.*\)$/,""))}</span>`).join("");}
 g.selectAll(".tick text").attr("font-size",10.5);g.selectAll(".tick line,.domain").attr("stroke","var(--line)");g.selectAll(".tick text").filter(function(){return !this.getAttribute("fill")}).attr("fill","var(--mute)");
 // marcos do ano e cursor
 Object.keys(EVENTS).map(Number).filter(v=>v>=FROM&&v<=TO).forEach(yv=>g.append("line").attr("x1",x(yv)).attr("x2",x(yv)).attr("y1",H-m.b).attr("y2",H-m.b-7).attr("stroke","var(--mute)").attr("stroke-width",2));
 const cy=Math.max(FROM,Math.min(TO,YEAR));
 g.append("line").attr("x1",x(cy)).attr("x2",x(cy)).attr("y1",m.t-2).attr("y2",H-m.b).attr("stroke","var(--verde)").attr("stroke-width",1.8);
 g.append("rect").attr("x",0).attr("y",0).attr("width",W).attr("height",H).attr("fill","transparent").style("cursor","ew-resize");
 CHX=x;CHW=[FROM,TO];readout();}
let CH_ST=null,CHX=null,CHW=[1895,2025];
const BCOLS=["#1b9e77","#d9a21a","#7570b3","#a9a5e3","#c96a1a","#76cdb2","#e7298a","#66a61e","#a6761d","#4fa8e8"];
const BC=n=>{const i=BASINS.findIndex(b=>b.n===n);return BCOLS[(i<0?0:i)%BCOLS.length];};
function readout(){const y=Math.max(1895,Math.min(2025,YEAR));let h=`<b>${YEAR}</b> · `;
 if(YEAR<1895){$("#readout").innerHTML=`<b>${YEAR}</b>: o gráfico começa em 1895. Use o mapa para os anos anteriores.`;return;}
 if(CM==="s"){const o=interp(OIL,y)??interp(OILT,y),gg=interp(GAS,y),p=interp(PRICE,y);const pts=[];
  if(SERIES.o&&o!=null)pts.push(`<span class="o">petróleo <b>${nf(o*KO)}</b> kbpd</span>`);
  if(SERIES.g&&gg!=null)pts.push(`<span class="g">gás <b>${nf(gg*KG)}</b> Mm³/d</span>`);
  if(SERIES.p&&p!=null)pts.push(`<span class="p">Brent <b>US$ ${fmtN(p)}</b></span>`);
  h+=pts.join(" · ")||"sem dado neste ano";}
 else{const k=CFUEL,u=k==="o"?"kbpd":"Mm³/d";const rows=BASINS.filter(b=>BPROD[b.n]&&BPROD[b.n][k].length).map(b=>[b.n,bAt(BPROD[b.n][k],y)]).filter(r=>r[1]>0.5).sort((a,b)=>b[1]-a[1]);
  h+=rows.length?`total <b>${nf(d3.sum(rows,r=>r[1]))}</b> ${u} · maior: ${esc(rows[0][0].replace(/ \(.*\)$/,""))} (${nf(rows[0][1])})`:"sem dado neste ano";}
 $("#readout").innerHTML=h;}
function chartPick(e){if(!CHX)return;const r=cs.getBoundingClientRect();const y=Math.round(CHX.invert(e.clientX-r.left));setYear(Math.max(CHW[0],Math.min(CHW[1],y)));}
let pick=false;
cs.addEventListener("pointerdown",e=>{pick=true;cs.setPointerCapture(e.pointerId);chartPick(e);});
cs.addEventListener("pointermove",e=>{if(pick)chartPick(e);});
cs.addEventListener("pointerup",()=>pick=false);cs.addEventListener("pointercancel",()=>pick=false);
function chips2(){const el=$("#chips2");
 if(CM==="s"){el.innerHTML=`<button data-s="o" class="oil ${SERIES.o?"on":""}">Petróleo</button><button data-s="g" class="gas ${SERIES.g?"on":""}">Gás</button><button data-s="p" class="${SERIES.p?"on":""}">Brent</button>`;el.className="chips";}
 else{el.className="chips";el.innerHTML=`<button data-f="o" class="oil ${CFUEL==="o"?"on":""}">Petróleo</button><button data-f="g" class="gas ${CFUEL==="g"?"on":""}">Gás</button>`;}}
$("#chips1").onclick=e=>{const b=e.target.closest("button");if(!b)return;CM=b.dataset.m;document.querySelectorAll("#chips1 button").forEach(x=>x.classList.toggle("on",x===b));chips2();chart();};
$("#chips2").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.s)SERIES[b.dataset.s]=!SERIES[b.dataset.s];if(b.dataset.f)CFUEL=b.dataset.f;chips2();chart();};
// legenda das bacias fica abaixo dos botões
const lgStyle=document.createElement("style");lgStyle.textContent=".lg{font-size:11px;color:var(--mute);display:inline-flex;align-items:center;gap:4px;margin-right:6px}.lg i{width:9px;height:9px;border-radius:2px;display:inline-block}";document.head.appendChild(lgStyle);

// ---------- tema (dia/noite, mesmas cores do desktop; padrão = sistema) ----------
const mq=matchMedia("(prefers-color-scheme: dark)");
const isDark=()=>{const t=document.documentElement.getAttribute("data-theme");return t?t==="dark":mq.matches;};
function themeIcon(){$("#theme").textContent=isDark()?"☀":"☾";$("#theme").setAttribute("aria-label",isDark()?"Mudar para o modo dia":"Mudar para o modo noturno");}
$("#theme").onclick=()=>{const t=isDark()?"light":"dark";document.documentElement.setAttribute("data-theme",t);store.set("mTheme",t);themeIcon();};
mq.addEventListener&&mq.addEventListener("change",themeIcon);themeIcon();

// ---------- controles ----------
let raf=0;
function setYear(y,fromSlider){YEAR=Math.max(1480,Math.min(YMAX,Math.round(y)));if(!fromSlider)$("#slider").value=Math.round(y2p(YEAR)*1000);
 $("#yr").textContent=YEAR;store.set("mYear",YEAR);caption();
 cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{if(VIEW==="map")draw();else{if(CM==="s"||!CH_ST)chart();else chart();}});}
$("#slider").addEventListener("input",e=>setYear(p2y(e.target.value/1000),true));
$("#prev").onclick=()=>{stop();const y=[...MARCOS].reverse().find(m=>m<YEAR);if(y)setYear(y);};
$("#next").onclick=()=>{stop();const y=MARCOS.find(m=>m>YEAR);if(y)setYear(y);};
let PL=null;function stop(){if(PL){clearInterval(PL);PL=null;$("#play").textContent="▶";}}
$("#play").onclick=()=>{if(PL)return stop();if(YEAR>=YMAX)setYear(1480);$("#play").textContent="❚❚";PL=setInterval(()=>{const step=YEAR<1700?10:YEAR<1900?5:1;if(YEAR>=YMAX)return stop();setYear(Math.min(YMAX,YEAR+step));},VIEW==="chart"?150:260);};
$("#view").onclick=e=>{const b=e.target.closest("button");if(!b)return;VIEW=b.dataset.v;store.set("mView",VIEW);applyView();};
function applyView(){document.querySelectorAll("#view button").forEach(x=>x.classList.toggle("on",x.dataset.v===VIEW));$("#mapv").hidden=VIEW!=="map";$("#chartv").hidden=VIEW!=="chart";closeSheet();
 if(VIEW==="map"){requestAnimationFrame(()=>{fit();});}else{chips2();requestAnimationFrame(chart);}}
$("#mapchips").onclick=e=>{const b=e.target.closest("button");if(!b)return;const k=b.dataset.k;ON[k]=!ON[k];b.classList.toggle("on",ON[k]);layers();};
addEventListener("resize",()=>{if(VIEW==="map")fit();else chart();});
addEventListener("orientationchange",()=>setTimeout(()=>VIEW==="map"?fit():chart(),250));

VIEW=store.get("mView")==="chart"?"chart":"map";
$("#slider").value=Math.round(y2p(YEAR)*1000);$("#yr").textContent=YEAR;caption();
initGeo().then(()=>applyView()).catch(e=>{$("#mapnote").textContent="Não foi possível carregar o mapa.";console.error(e);});
applyView();
})();
