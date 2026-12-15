/* Atlas — motor MapLibre GL adaptado para o Atlas Geopolítico do Brasil.
   Base = costa e fronteiras do Natural Earth (/atlas-shared/world_hi.json). Usa window.__mlCtx; expõe window.mlEngine. */
(()=>{
"use strict";
const C=window.__mlCtx,VER="5.6.0",BASE=window.ML_BASE||"../atlas-shared/vendor/";
const SHARED=window.ATLAS_SHARED||"../atlas-shared/";
const GLYPHS="mlf://{fontstack}/{range}",FONT=["NotoSans-Regular"],FBOLD=["NotoSans-Bold"];
const $=s=>document.querySelector(s),E=window.mlEngine=window.mlEngine||{on:false};
const g=(id,d)=>{const e=document.getElementById(id);return e?e.checked:d;};
const feat=(geo,p)=>({type:"Feature",geometry:geo,properties:p||{}});
const fc=a=>({type:"FeatureCollection",features:a});
const EMPTY=fc([]),NONE=["==",["get","n"],""];
const HOME=[[34,12],[63,40]],MERC_DEF=[[22,5],[76,45]],WORLD=[[-165,-48],[175,76]];
const FCTR=FOCO?PAISES.find(p=>p.k===FOCO).v:[49,27,4];
const BRFIT=(()=>{const s={"":13,sa:12,ir:11,iq:6,kw:1.8,ae:3.6,qa:1.6,om:7.5,bh:.7}[FOCO];const c=FOCO?FCTR:[49.5,27.5];return [[c[0]-s,c[1]-s*.65],[c[0]+s,c[1]+s*.65]];})();
const isFoco=id=>FOCO_ISO.includes(String(id).padStart(3,"0"));
// rios brasileiros citados nas paradas do modo Estudar (exibidos somente quando hl.r da parada os menciona)
const RIVERS={
  Shatt:{n:"Shatt al-Arab",c:[[47.44,31.0],[47.55,30.85],[47.72,30.6],[47.82,30.52],[47.98,30.47],[48.17,30.44],[48.22,30.37],[48.25,30.32],[48.35,30.24],[48.45,30.14],[48.47,30.03],[48.53,29.95],[48.65,29.93]]},
  Tigre:{n:"Rio Tigre",c:[[39.7,38.4],[41.2,37.8],[42.5,37.1],[43.1,36.3],[43.7,34.6],[44.4,33.3],[46.2,32.5],[47.4,31.0]]},
  Eufrates:{n:"Rio Eufrates",c:[[38.5,38.7],[38.0,37.0],[39.0,35.9],[41.0,34.5],[43.3,33.4],[44.4,32.5],[46.3,31.0],[47.4,31.0],[48.5,29.9]]},
};
const BORDERS={};
const PERSIST_UI=false;
let fxPrev=null,fxY=null,fxItems=[],fxRaf=0,drawSet=new Set(),drawT=null,PDl=[],pulseRaf=0,RELG=null,relLoad=false,baseMode="flat",relAmt=0.4,topoAmt=0.85,map=null,busy=false,wtopo=null,CL=null,curY=null,reqY=null,mode="now",HD={},HD_IN={},hovN="",hovRaf=0,STY=[],pickL=[];
const srcSig=new Map();
let scrubbing=false,lastV=[],lastPp=[],lastS=[],lastPulse=false;
let pulseFlags={trp:false,fld:false,lng:false,hub:false,exp:false,pipe:false,sea:false,bas:false,boom:false};
let histPreloadStarted=false;
const fetchJson=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(u+" HTTP "+r.status);return r.json();});

/* ---------- cores: resolve as variáveis do tema (inclusive light-dark) ---------- */
const probe=document.createElement("span");probe.style.display="none";
const cc=new Map();
const isDarkPage=()=>{const t=document.documentElement.getAttribute("data-theme");return t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);};
const night=()=>baseMode==="night"||isDarkPage();
const col=v=>{if(!probe.isConnected)document.body.appendChild(probe);let c=cc.get(v);if(c===undefined){probe.style.colorScheme=night()?"dark":"light";probe.style.color="";probe.style.color=v.startsWith("--")?`var(${v})`:v;c=getComputedStyle(probe).color;cc.set(v,c);}return c;};
const oilC=()=>col("--oil"),refC=()=>col("--ref"),gasC=()=>col("--gas");

/* ---------- carga: biblioteca, fontes locais, protocolo de glifos ---------- */
function loadLib(){
  if(window.maplibregl)return Promise.resolve();
  return new Promise((ok,no)=>{
    const l=document.createElement("link");l.rel="stylesheet";l.href=BASE+"maplibre-gl.css";document.head.appendChild(l);
    const s=document.createElement("script");s.src=BASE+"maplibre-gl.js";s.onload=ok;s.onerror=()=>no(new Error("Não foi possível carregar o MapLibre."));document.head.appendChild(s);
  });
}
function loadFonts(){
  if(window.MLF)return Promise.resolve();
  return new Promise((ok,no)=>{const s=document.createElement("script");s.src=SHARED+"ml_fonts.js";s.onload=ok;s.onerror=()=>no(new Error("fontes"));document.head.appendChild(s);});
}
function loadTopo(){
  if(window.AtlasTopo)return Promise.resolve();
  return new Promise(ok=>{const s=document.createElement("script");s.src=SHARED+"topo_map.js?v=sh2";s.onload=ok;s.onerror=ok;document.head.appendChild(s);});
}
function glyphProto(){
  const b64=x=>{const t=atob(x),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u.buffer;};
  maplibregl.addProtocol("mlf",async p=>{const m=/^mlf:\/\/([^/]+)\/([^/]+)$/.exec(p.url),f=m&&decodeURIComponent(m[1]).replace(/^NotoSans-/,"");
    return {data:m&&m[2]==="0-255"&&window.MLF[f]?b64(window.MLF[f]):new ArrayBuffer(0)};});
}

/* ---------- geometria: longitude contínua e corte em 180° ---------- */
const unw=l=>{const r=[];l.forEach((p,i)=>{let x=p[0];if(i){const q=r[i-1][0];while(x-q>180)x-=360;while(q-x>180)x+=360;}r.push([x,p[1]]);});return r;};
function clipR(r,side){const out=[],inn=p=>side>0?p[0]<=180:p[0]>=180;
  for(let i=0;i<r.length-1;i++){const a=r[i],b=r[i+1],ia=inn(a),ib=inn(b);if(ia)out.push(a);if(ia!==ib){const t=(180-a[0])/(b[0]-a[0]);out.push([180,a[1]+t*(b[1]-a[1])]);}}
  if(out.length)out.push(out[0]);return out.length>3?out:null;}
function splitAM(gm){const P=gm.type==="Polygon"?[gm.coordinates]:gm.coordinates,out=[];
  P.forEach(poly=>{const mx=Math.max(...poly[0].map(p=>p[0]));if(mx<=180){out.push(poly);return;}
    const A=poly.map(r=>clipR(r,1)).filter(Boolean),B=poly.map(r=>clipR(r,-1)).filter(Boolean).map(r=>r.map(p=>[p[0]-360,p[1]]));
    if(A.length)out.push(A);if(B.length)out.push(B);});
  return {type:"MultiPolygon",coordinates:out};}
function lines(gm){const out=[],L=gm.type==="LineString"?[gm.coordinates]:gm.coordinates;
  L.forEach(l=>{let cur=[];for(let i=0;i<l.length;i++){const p=l[i],q=i&&l[i-1];
    if(i&&(Math.abs(p[0]-q[0])>180||(Math.abs(p[0])>=179.999&&Math.abs(q[0])>=179.999))){if(cur.length>1)out.push(cur);cur=[p];}else cur.push(p);}
    if(cur.length>1)out.push(cur);});
  return {type:"MultiLineString",coordinates:out};}
const rings=gm=>({type:"MultiLineString",coordinates:(gm.type==="Polygon"?[gm.coordinates]:gm.coordinates).flat()});

/* ---------- mares e oceanos [nome, lon, lat, nível] ---------- */
const SEAN=[["Oceano Atlântico Norte",-40,32,0],["Oceano Atlântico Sul",-22,-22,0],["Oceano Pacífico Norte",-155,30,0],["Oceano Pacífico Sul",-130,-25,0],["Oceano Índico",80,-22,0],["Oceano Glacial Ártico",60,83,0],["Oceano Austral",100,-62,0],
["Mar do Norte",3,56,1],["Mar Báltico",19.5,58.3,1],["Mar Mediterrâneo",18,34.8,1],["Mar Negro",34,43.3,1],["Mar Cáspio",51,42,1],["Mar Arábico",65,16,1],["Golfo Pérsico",51.5,27.2,1],["Mar Vermelho",38,20,1],["Golfo do México",-90,25,1],["Mar do Caribe",-76,15,1],["Mar da China Meridional",114,14,1],["Mar da China Oriental",125,28,1],["Mar do Japão",134,40,1],["Baía de Bengala",88,14,1],["Mar da Noruega",3,69,1],["Mar de Labrador",-55,57,1],
["Golfo da Guiné",2,2,2],["Foz do Amazonas",-48.5,2.2,2],["Canal da Mancha",-1.5,50,2]];

/* ---------- base histórica opcional ---------- */
let curP=null,LABS=[];
function period(Y){const m=C.borderMode(),hk=C.histKey(),base=C.baseKey(m,hk,Math.min(Y,2026));return {m,hk,base,hist:m==="hist"&&!!base,y:Math.floor(Math.min(Y,2026)),key:m+"|"+base+"|"+(FR?corte(Math.floor(Y)):"")+(CLIO()?"|clio"+(CLP?clEstado(Math.floor(Y)).y:Math.floor(Y)):"")};}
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
let FR=null,frLoad=null;
const loadFR=()=>frLoad||(frLoad=fetchJson("fronteiras.json").then(j=>{
  if(j.st&&j.st.length>1&&j.st[1].d!==undefined){
    const m=new Map();j.st[0].g.forEach((g,k)=>m.set(g,j.st[0].o[k]));
    for(let i=1;i<j.st.length;i++){const s=j.st[i];if(s.r)for(const g of s.r)m.delete(g);for(const [g,o] of s.d||[])m.set(g,o);s.g=[...m.keys()];s.o=[...m.values()];}
  }
  FR=j;
}).catch(e=>{frLoad=null;throw e;}));
const estado=y=>{let e=FR.st[0];for(const s of FR.st){if(s.y>y)break;e=s;}return e;};
const corte=y=>estado(y).y;
const protag=o=>o>=0&&FR.prot.includes(FR.pol[o].k);
// piloto "só Cliopatria": polígonos da própria fonte, escolhidos no menu de fronteiras
let CLP=null;
const CLIO=()=>{const e=document.getElementById("bd");return !!e&&e.value==="clio";};
const clEstado=y=>{let e=CLP.st[0];for(const s of CLP.st){if(s.y>y)break;e=s;}return e;};
// o mesmo nome escrito várias vezes lado a lado polui o mapa: num raio de 15° fica só o do maior pedaço
const semRepetir=L=>{const f=[];return [...L].sort((a,b)=>b[2]-a[2]).filter(([n,[x,y]])=>!f.some(([m,u,v])=>m===n&&Math.hypot((x-u)*Math.cos(y*Math.PI/180),y-v)<15)&&f.push([n,x,y]));};
async function clioData(P){
  if(!CLP)CLP=await fetchJson(SHARED+"fronteiras_clio.json?v=sh3");
  // cada linha vem uma vez só (TopoJSON); aqui volta a ser um MultiPolygon por Estado e período
  if(CLP.topo){const G=CLP.topo.objects.r.geometries;CLP.geo.forEach((g,i)=>{g.g=topojson.feature(CLP.topo,G[i]).geometry.coordinates;});delete CLP.topo;}
  const gs=clEstado(P.y).i.map(k=>CLP.geo[k]),pr=o=>CLP.prot.includes(CLP.pol[o].k),prot=gs.filter(g=>pr(g.o));
  const emp=fc(prot.map(g=>feat({type:"MultiPolygon",coordinates:g.g},{k:CLP.pol[g.o].k})));
  const empl=fc(prot.map(g=>feat({type:"MultiLineString",coordinates:g.g.flat()},{k:CLP.pol[g.o].k})));
  const viz=gs.filter(g=>!pr(g.o)).flatMap(g=>g.g.flat());
  const raw=semRepetir(gs.flatMap(g=>g.l.map(([x,y,s])=>[CLP.pol[g.o].n,[x,y],s,pr(g.o)?1:0])).concat((clEstado(P.y).g||[]).map(([x,y,n])=>[n,[x,y],1,0])));
  return {emp,empl,tribal:EMPTY,inner:EMPTY,base:feat({type:"MultiLineString",coordinates:viz},{}),raw,bc:[0,0]};
}
async function histData(P){
  if(HD[P.key])return HD[P.key];
  if(HD_IN[P.key])return HD_IN[P.key];
  HD_IN[P.key]=(async()=>{
    if(CLIO())return HD[P.key]=await clioData(P);
    if(!FR)await loadFR();
    const b=P.base?await fetchJson(SHARED+"base_"+P.base+".json"):null;
    const [x0,y0,x1,y1]=FR.box,caixa={type:"Polygon",coordinates:[[[x0,y0],[x0,y1],[x1,y1],[x1,y0],[x0,y0]]]};
    const fora=c=>c[0]<x0||c[0]>x1||c[1]<y0||c[1]>y1;
    const e=estado(P.y),T=FR.topo,G=T.objects.p.geometries;
    const gs=e.g.map((gi,i)=>({type:G[gi].type,arcs:G[gi].arcs,properties:{o:e.o[i]}})),col={type:"GeometryCollection",geometries:gs};
    const donos=[...new Set(e.o.filter(protag))];
    const emp=fc(donos.map(o=>feat(topojson.merge(T,gs.filter(g=>g.properties.o===o)),{k:FR.pol[o].k})));
    const empl=fc(donos.map(o=>feat(lines(topojson.mesh(T,col,(a,b)=>a!==b&&(a.properties.o===o)!==(b.properties.o===o))),{k:FR.pol[o].k})));
    const semDono=gs.filter(g=>g.properties.o<0);
    const tribal=semDono.length?fc([feat(topojson.merge(T,semDono),{})]):EMPTY;
    const viz=lines(topojson.mesh(T,col,(a,b)=>a!==b&&a.properties.o!==b.properties.o&&!protag(a.properties.o)&&!protag(b.properties.o)));
    const bm=(b?clipBaseOutside(b.m,caixa,false):[]).concat(viz.coordinates);
    const L=(b?b.l.concat(C.LX[P.base]||[]):[]).filter(d=>fora(d[1])).map(x=>[x[0],x[1],x[2]]).concat(e.l.map(([o,x,y,s])=>[FR.pol[o].n,[x,y],s,protag(o)?1:0]));
    return HD[P.key]={emp,empl,tribal,inner:EMPTY,base:feat({type:"MultiLineString",coordinates:bm},{}),raw:L,bc:[0,0]};
  })();
  try{return await HD_IN[P.key];}finally{delete HD_IN[P.key];}
}
function scheduleHistPreload(){
  return; // os dados da região são locais: não há o que pré-carregar
  if(histPreloadStarted||!wtopo||C.borderMode()!=="hist")return;
  histPreloadStarted=true;
  const seen=new Set(),queue=[];
  [1500,1530,1600,1650,1700,1715,1783,1800,1815,1880,1900,1914,1920,1930,1938,1945,1960].forEach(y=>{
    const P=period(y);
    if(P.hist&&P.base&&!HD[P.key]&&!seen.has(P.key)){seen.add(P.key);queue.push(P);}
  });
  if(!queue.length)return;
  const ric=window.requestIdleCallback||(fn=>setTimeout(fn,1500));
  const next=()=>{
    if(!E.on||!map||C.borderMode()!=="hist"){histPreloadStarted=false;return;}
    while(queue.length&&HD[queue[0].key])queue.shift();
    if(!queue.length)return;
    if(scrubbing){ric(next,{timeout:2000});return;}
    const P=queue.shift();
    histData(P).catch(()=>{}).finally(()=>{if(queue.length)ric(next,{timeout:2000});});
  };
  setTimeout(()=>ric(next,{timeout:2000}),1500);
}
function setSrc(name,feats,sig){
  const s=feats.length?sig:"EMPTY";
  if(srcSig.get(name)===s)return;
  srcSig.set(name,s);
  const src=map.getSource(name);
  if(src)src.setData(feats.length?fc(feats):EMPTY);
}
function setSrcFC(name,data,sig){
  const s=data.features.length?sig:"EMPTY";
  if(srcSig.get(name)===s)return;
  srcSig.set(name,s);
  const src=map.getSource(name);
  if(src)src.setData(data.features.length?data:EMPTY);
}
const trpSig=a=>a.map(f=>{const c=f.geometry.coordinates,p=f.properties;return p.k+","+p.t+","+c[0].toFixed(4)+","+c[1].toFixed(4)+","+(p.anc||"")+","+(p.off||"");}).join(";");
const ptlSig=a=>a.map(f=>{const c=f.geometry.coordinates,p=f.properties;return p.nm+","+c[0].toFixed(4)+","+c[1].toFixed(4)+","+p.anc+","+p.off;}).join(";");
const labSig=(dec,extra)=>extra+"|"+dec.features.map(f=>{const p=f.properties;return (p.t||p.n)+","+(p.tc||0)+","+(p.tz||1)+","+(p.to??1)+","+(p.tr||0)+","+(p.rl||0)+","+(p.emp||0)+","+(p.rt||"");}).join(";");
function mkLabs(P,dh,y){const R=P.base?(C.LR[P.base]||{}):{},out=[];
  dh.raw.forEach(d=>{const nb=d[3]===undefined,r=nb&&P.base&&C.LBLY[d[0]];let off=!!r&&(y<r[0]||y>r[1]),t=d[0];const Pn=nb&&R[d[0]];
    if(Pn){const q=Pn.find(z=>y>=z[0]&&y<=z[1]);if(q){if(q[2]==null)off=true;else t=q[2];}}
    if(!off)out.push(feat({type:"Point",coordinates:d[1]},d[3]?{n:t,t,s:3000,emp:1}:{n:d[0],t,s:d[2]||1}));});
  return out;}

const glyph=t=>String(t).replace(/[\u2013\u2014]/g,"-").replace(/\u2192/g,">").replace(/\u2248\s?/g,"~");
/* ---------- ícones ---------- */
function canvas(w,h,fn){const c=document.createElement("canvas");c.width=w*2;c.height=h*2;const x=c.getContext("2d");x.scale(2,2);fn(x);return x.getImageData(0,0,w*2,h*2);}
function setImg(id,img,opts){if(map.hasImage(id))map.updateImage(id,img);else map.addImage(id,img,{pixelRatio:2,...(opts||{})});}
function icons(){
  const bg=col("--bg"),sea=col("--sea"),ink=col("--ink"),ge=col("--gasEdge"),mute=col("--mute");
  const sq=(stroke)=>canvas(13,13,x=>{x.fillStyle=bg;x.strokeStyle=stroke;x.lineWidth=2.2;x.beginPath();x.rect(2,2,9,9);x.fill();x.stroke();});
  setImg("hub-oil",sq(oilC()));setImg("hub-gas",sq(gasC()));setImg("hub-ink",sq(ink));
  // refinaria: selo próprio (chaminés e galpão), maior que os demais nós
  setImg("hub-ref-plant",canvas(30,30,x=>{x.beginPath();x.moveTo(8,1.5);x.arcTo(28.5,1.5,28.5,28.5,7);x.arcTo(28.5,28.5,1.5,28.5,7);x.arcTo(1.5,28.5,1.5,1.5,7);x.arcTo(1.5,1.5,28.5,1.5,7);x.closePath();x.fillStyle="#8a2d12";x.fill();x.lineWidth=2;x.strokeStyle="#fff";x.stroke();
    x.fillStyle="#fff";x.beginPath();[[5,24],[5,15],[10,18],[10,15],[15,18],[15,8],[18,8],[18,24]].forEach((p,i)=>x[i?"lineTo":"moveTo"](p[0],p[1]));x.closePath();x.fill();x.fillRect(20,5,3,19);}));
  const tri=(fill)=>canvas(16,16,x=>{const s=6;x.translate(8,8.5);x.beginPath();x.moveTo(0,-s*1.15);x.lineTo(s,s*.75);x.lineTo(-s,s*.75);x.closePath();x.fillStyle=fill;x.fill();x.strokeStyle=ge;x.lineWidth=1.6;x.lineJoin="miter";x.stroke();});
  setImg("lng",tri(gasC()));setImg("lng-plan",tri(sea));
  {const o=oilC(),rf=refC(),gc=gasC(),dk=night();
   setImg("fl-barrel",canvas(12,14,x=>{x.fillStyle=bg;x.strokeStyle=o;x.lineWidth=1.3;x.beginPath();x.moveTo(3,1.5);x.lineTo(9,1.5);x.quadraticCurveTo(11,7,9,12.5);x.lineTo(3,12.5);x.quadraticCurveTo(1,7,3,1.5);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(2.2,5);x.lineTo(9.8,5);x.moveTo(2.2,9);x.lineTo(9.8,9);x.stroke();}));
   setImg("fl-ref",canvas(12,14,x=>{x.fillStyle=bg;x.strokeStyle=rf;x.lineWidth=1.4;x.beginPath();x.moveTo(3,1.5);x.lineTo(9,1.5);x.quadraticCurveTo(11,7,9,12.5);x.lineTo(3,12.5);x.quadraticCurveTo(1,7,3,1.5);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(2.2,5);x.lineTo(9.8,5);x.moveTo(2.2,9);x.lineTo(9.8,9);x.stroke();}));
   [["a",0],["b",1]].forEach(([id,f])=>setImg("fl-flame-"+id,canvas(12,15,x=>{x.translate(6,8);const w=f?-.6:.6;x.beginPath();x.moveTo(0,-6.5);x.bezierCurveTo(3.8+w,-2.5,4.6,0.5,3.2,3.4);x.bezierCurveTo(2.4,5.6,-2.4,5.6,-3.2,3.4);x.bezierCurveTo(-4.6,0.5,-2.6-w,-1.5,-1.2,-3.2);x.bezierCurveTo(-.6,-1.5,0,-2.5,0,-6.5);x.closePath();x.fillStyle="#ff7a00";x.fill();x.strokeStyle=bg;x.lineWidth=1.2;x.stroke();x.beginPath();x.moveTo(0,-1.2);x.bezierCurveTo(1.9,1,2.1,2.6,1.2,3.5);x.bezierCurveTo(.4,4.1,-.9,4.1,-1.3,3.4);x.bezierCurveTo(-2,2.2,-1.2,.6,0,-1.2);x.fillStyle="#ffd54a";x.fill();})));
   const drawShip=(kind,flip,fill,halo)=>canvas(34,18,x=>{
     if(flip){x.translate(34,0);x.scale(-1,1);}
     const shape=()=>{
       x.beginPath();
       x.moveTo(2.2,10.3);x.lineTo(6.7,10.3);x.lineTo(8.5,12.0);x.lineTo(25.2,12.0);
       x.lineTo(26.9,10.3);x.lineTo(31.4,10.3);x.lineTo(29.8,15.3);x.lineTo(5.4,15.3);x.closePath();
       if(kind==="gas"){
         [10.8,16.0,21.2].forEach(cx=>{
           x.moveTo(cx-2.1,11.35);x.arc(cx,11.35,2.1,Math.PI,0,false);x.closePath();
           x.rect(cx-1.1,9.0,2.2,0.55);
         });
         x.moveTo(25.3,11.35);x.lineTo(26.1,7.3);x.lineTo(25.2,7.3);x.lineTo(25.2,5.6);
         x.lineTo(27.3,5.6);x.lineTo(27.3,3.1);x.lineTo(28.0,3.1);x.lineTo(28.0,5.6);
         x.lineTo(28.5,5.6);x.lineTo(28.5,4.1);x.lineTo(29.1,4.1);x.lineTo(29.1,5.6);
         x.lineTo(29.6,5.6);x.lineTo(29.6,10.0);x.lineTo(26.6,10.0);x.lineTo(25.7,11.35);x.closePath();
       }else{
         x.rect(8.7,11.0,16.3,0.45);
         x.rect(13.2,8.4,0.85,2.7);
         x.rect(19.5,8.4,0.85,2.7);
         x.moveTo(25.3,11.35);x.lineTo(26.1,7.3);x.lineTo(25.2,7.3);x.lineTo(25.2,5.6);
         x.lineTo(27.2,5.6);x.lineTo(27.2,4.0);x.lineTo(27.8,4.0);x.lineTo(27.8,5.6);
         x.lineTo(28.3,5.6);x.lineTo(28.3,3.0);x.lineTo(29.0,3.0);x.lineTo(29.0,5.6);
         x.lineTo(29.6,5.6);x.lineTo(29.6,10.0);x.lineTo(26.6,10.0);x.lineTo(25.7,11.35);x.closePath();
       }
     };
     shape();x.lineJoin="round";x.lineWidth=1.6;x.strokeStyle=halo;x.stroke();
     shape();x.fillStyle=fill;x.fill();
     x.save();x.globalCompositeOperation="destination-out";x.fillStyle="#000";
     if(kind==="gas"){
       x.beginPath();x.moveTo(25.8,6.2);x.lineTo(28.0,6.2);x.lineTo(28.0,7.2);x.lineTo(26.2,7.2);x.closePath();x.fill();
       x.fillRect(28.4,6.2,0.75,1.0);
       x.fillRect(26.7,8.3,0.75,0.65);x.fillRect(27.9,8.3,0.75,0.65);
     }else{
       x.beginPath();x.moveTo(25.8,6.2);x.lineTo(28.0,6.2);x.lineTo(28.0,7.2);x.lineTo(26.2,7.2);x.closePath();x.fill();
       x.fillRect(28.4,6.2,0.75,1.0);
       x.fillRect(26.3,8.3,0.65,0.65);x.fillRect(27.3,8.3,0.65,0.65);x.fillRect(28.3,8.3,0.65,0.65);
     }
     x.restore();
   });
   const gasHalo=dk?"#0e1320":"#6b4c00",oilHalo=dk?"rgba(241,243,247,0.85)":"rgba(255,255,255,0.9)",refHalo=dk?"#0e1320":"rgba(255,255,255,0.92)";
   setImg("fl-ship-oil-l",drawShip("oil",false,"#111418",oilHalo));
   setImg("fl-ship-oil-r",drawShip("oil",true,"#111418",oilHalo));
   setImg("fl-ship-ref-l",drawShip("oil",false,rf,refHalo));
   setImg("fl-ship-ref-r",drawShip("oil",true,rf,refHalo));
   setImg("fl-ship-gas-l",drawShip("gas",false,"#ffbf00",gasHalo));
   setImg("fl-ship-gas-r",drawShip("gas",true,"#ffbf00",gasHalo));}
  setImg("exp",canvas(16,16,x=>{x.translate(8,8);x.rotate(Math.PI/4);x.beginPath();x.rect(-4.5,-4.5,9,9);x.fillStyle=col("--hist");x.fill();x.strokeStyle="#000";x.lineWidth=1.2;x.stroke();}));
  setImg("rel-a",canvas(16,16,x=>{x.lineWidth=2;x.strokeStyle=bg;x.lineCap="round";
    [[5.6,"#2f7fd0"],[10.4,"#1b5fa8"]].forEach(([cx,c])=>{x.beginPath();x.arc(cx,8.5,4,0,Math.PI*2);x.lineWidth=3.6;x.strokeStyle=bg;x.stroke();x.lineWidth=2;x.strokeStyle=c;x.stroke();});
    x.beginPath();x.arc(5.6,8.5,4,-.5,.5);x.lineWidth=2;x.strokeStyle="#2f7fd0";x.stroke();}));
  setImg("rel-e",canvas(16,16,x=>{x.lineCap="round";
    const sw=(a)=>{x.save();x.translate(8,8);x.rotate(a);
      x.lineWidth=3.4;x.strokeStyle=bg;x.beginPath();x.moveTo(0,-6.5);x.lineTo(0,5.5);x.moveTo(-2.8,3);x.lineTo(2.8,3);x.stroke();
      x.lineWidth=1.7;x.strokeStyle="#d32f2f";x.beginPath();x.moveTo(0,-6.5);x.lineTo(0,3);x.stroke();
      x.strokeStyle="#5a2a00";x.beginPath();x.moveTo(-2.8,3);x.lineTo(2.8,3);x.moveTo(0,3);x.lineTo(0,5.5);x.stroke();x.restore();};
    sw(Math.PI/4);sw(-Math.PI/4);}));
  setImg("relh",canvas(10,10,x=>{x.strokeStyle="rgba(211,47,47,.75)";x.lineWidth=2.2;x.beginPath();x.moveTo(0,0);x.lineTo(10,10);x.moveTo(-5,5);x.lineTo(5,15);x.moveTo(5,-5);x.lineTo(15,5);x.stroke();}));
  setImg("hatch",canvas(8,8,x=>{x.strokeStyle=mute;x.lineWidth=1;x.beginPath();x.moveTo(0,8);x.lineTo(8,0);x.moveTo(-1,1);x.lineTo(1,-1);x.moveTo(7,9);x.lineTo(9,7);x.stroke();}));
  setImg("tribal",canvas(10,10,x=>{x.strokeStyle=night()?"rgba(180,190,210,0.22)":"rgba(110,100,85,0.24)";x.lineWidth=1;x.beginPath();x.moveTo(0,10);x.lineTo(10,0);x.moveTo(-2,2);x.lineTo(2,-2);x.moveTo(8,12);x.lineTo(12,8);x.stroke();}));
  const pill=(fill,stk)=>canvas(24,22,x=>{const px=2.5,py=2.5,pw=19,ph=17,r=6;
    x.save();x.shadowColor="rgba(0,0,0,0.32)";x.shadowBlur=3;x.shadowOffsetY=1;
    x.beginPath();x.moveTo(px+r,py);x.lineTo(px+pw-r,py);x.quadraticCurveTo(px+pw,py,px+pw,py+r);x.lineTo(px+pw,py+ph-r);x.quadraticCurveTo(px+pw,py+ph,px+pw-r,py+ph);x.lineTo(px+r,py+ph);x.quadraticCurveTo(px,py+ph,px,py+ph-r);x.lineTo(px,py+r);x.quadraticCurveTo(px,py,px+r,py);x.closePath();
    x.fillStyle=fill;x.fill();x.restore();x.lineWidth=1.6;x.strokeStyle=stk;x.stroke();});
  const pillOpts={stretchX:[[16,32]],stretchY:[[16,28]],content:[12,8,36,36]};
  setImg("pill-acc",pill(night()?"#00a854":"#008542","#ffffff"),pillOpts);
  setImg("pill-light",pill(night()?"#182233":"#ffffff",night()?"#34d399":"#008542"),pillOpts);
  setImg("boom-star",canvas(32,32,x=>{
    const cx=16,cy=16,spikes=10;
    x.beginPath();
    for(let i=0;i<spikes*2;i++){const r=i%2?6.2:14,a=i*Math.PI/spikes-Math.PI/2;x[i?"lineTo":"moveTo"](cx+Math.cos(a)*r,cy+Math.sin(a)*r);}
    x.closePath();
    const gr=x.createRadialGradient(cx,cy,1,cx,cy,14);
    gr.addColorStop(0,"#fff9c4");gr.addColorStop(0.45,"#ff9800");gr.addColorStop(1,"#d50000");
    x.fillStyle=gr;x.fill();x.lineWidth=1.2;x.strokeStyle="#fff3e0";x.stroke();
  }));
}

/* ---------- camadas ---------- */
function A(spec,dyn,before){
  if(dyn){spec.paint=spec.paint||{};for(const k in dyn)spec.paint[k]=dyn[k]();STY.push([spec.id,dyn]);}
  map.addLayer(spec,before);
}
function restyle(){
  if(!map)return;cc.clear();srcSig.clear();icons();
  STY.forEach(([id,dyn])=>{if(!map.getLayer(id))return;for(const k in dyn)map.setPaintProperty(id,k,dyn[k]());});
}
const SZ=()=>13.2*Math.sqrt(C.FZ());
function addLayers(){
  const lay=(extra)=>({"text-font":FONT,"text-optional":true,...extra});
  ["grat","seamask","ctry","ctryl","hcoast","br","emp","empl","htribal","hbase","bas","basl","presal","presallab","rivers","ovl","ovll","trb","sea","pipes","hubs","lng","fields","cities","clab","ctrlab","seal","br-uf","br-l","h-lab","flow","hinner","rel","subbas","subbasl","exp","tv","trp","fxp","fxl","fxc","pdr","ptl","boom","esc","plat"].forEach(n=>map.addSource(n,{type:"geojson",data:EMPTY}));
  map.addSource("dem",{type:"raster-dem",tiles:["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],encoding:"terrarium",tileSize:256,maxzoom:10,attribution:"Relevo: Mapzen / NASA SRTM"});
  A({id:"ctry-f",type:"fill",source:"ctry",paint:{}},{"fill-color":()=>col("--land")});
  if(window.AtlasTopo)window.AtlasTopo.addLayers(map,topoAmt);
  A({id:"h-tribal",type:"fill",source:"htribal",layout:{visibility:"none"},paint:{"fill-pattern":"tribal","fill-opacity":0.85}});
  A({id:"h-base",type:"line",source:"hbase",layout:{visibility:"none","line-join":"round"},paint:{}},{"line-color":()=>col("--cbord"),"line-width":()=>night()?.95:1.15});
  A({id:"rel-a",type:"fill",source:"rel",filter:["==",["get","tp"],"a"],paint:{"fill-opacity":.45}},{"fill-color":()=>col("light-dark(#8fcaff,#3d6f99)")});
  A({id:"rel-e",type:"fill",source:"rel",filter:["!=",["get","tp"],"a"],paint:{"fill-pattern":"relh"}});
  A({id:"h-mask",type:"fill",source:"emp",layout:{visibility:"none"},paint:{}},{"fill-color":()=>col("--land")});
  A({id:"h-emp",type:"fill",source:"emp",layout:{visibility:"none"},paint:{}},{"fill-color":()=>["match",["get","k"],"sa",col("light-dark(#0a8a4a3d,#34d39930)"),col("light-dark(#c0392b33,#ff7b6b30)")]});
  A({id:"br-f",type:"fill",source:"br",paint:{}},{"fill-color":()=>["case",["==",["get","m"],1],col("light-dark(#00854270,#00a85280)"),col("light-dark(#6fd99a40,#34d39924)")]});
  A({id:"relief",type:"hillshade",source:"dem",layout:{visibility:"none"},paint:{"hillshade-exaggeration":relAmt}},{"hillshade-shadow-color":()=>night()?"#000000":"#4a4a4a","hillshade-highlight-color":()=>night()?"#56627a":"#ffffff","hillshade-accent-color":()=>night()?"#161b28":"#777777"});
  A({id:"seamask",type:"fill",source:"seamask",layout:{visibility:"none"},paint:{}},{"fill-color":()=>col("--sea")});
  A({id:"grat",type:"line",source:"grat",paint:{"line-width":.6}},{"line-color":()=>col("--line")});
  A({id:"ctry-l",type:"line",source:"ctryl",layout:{"line-join":"round"},paint:{}},{"line-color":()=>col("--cbord"),"line-width":()=>night()?.85:1.1});
  A({id:"h-empl",type:"line",source:"empl",layout:{visibility:"none","line-join":"round"},paint:{"line-width":1.4,"line-opacity":.9}},{"line-color":()=>col("--brEdge")});
  A({id:"h-inner",type:"line",source:"hinner",layout:{visibility:"none","line-join":"round"},paint:{"line-width":.7,"line-dasharray":[2.9,4.3]}},{"line-color":()=>col("--mute")});
  A({id:"br-uf",type:"line",source:"br-uf",layout:{"line-join":"round","line-cap":"round"},paint:{"line-width":["interpolate",["linear"],["zoom"],2,0.55,5,0.9,8,1.2],"line-opacity":0.55}},{"line-color":()=>col("--brEdge")});
  A({id:"br-l",type:"line",source:"br-l",layout:{"line-join":"round"},paint:{"line-width":1.1,"line-opacity":.9}},{"line-color":()=>col("--brEdge")});
  // bacias e Polígono do Pré-Sal
  A({id:"bas-f",type:"fill",source:"bas",paint:{"fill-color":["get","col"],"fill-opacity":["get","op"]}});
  A({id:"bas-l",type:"line",source:"bas",layout:{"line-join":"round"},paint:{"line-color":["get","col"],"line-width":["get","lw"],"line-opacity":["get","lo"]}});
  A({id:"presal-f",type:"fill",source:"presal",layout:{visibility:"none"},paint:{"fill-opacity":0}},{"fill-color":()=>col("light-dark(#fdc82f,#fdc82f)")});
  A({id:"presal-l",type:"line",source:"presal",layout:{visibility:"none","line-join":"round","line-cap":"round"},paint:{"line-width":1.8,"line-dasharray":[0,2.4]}},{"line-color":()=>col("light-dark(#8a6500,#ffffff)")});
  A({id:"h-coast",type:"line",source:"hcoast",layout:{visibility:"none","line-join":"round"},paint:{}},{"line-color":()=>col("--cbord"),"line-width":()=>night()?.95:1.15});
  // rios destacados nas paradas do modo Estudar
  A({id:"ovl-f",type:"fill",source:"ovl",paint:{"fill-color":["get","col"],"fill-opacity":["get","op"]}});
  A({id:"ovl-l",type:"line",source:"ovl",layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":["get","col"],"line-width":1.3,"line-dasharray":[3,2],"line-opacity":.9}});
  A({id:"riv-glow",type:"line",source:"rivers",layout:{"line-cap":"round","line-join":"round"},paint:{"line-width":7.5,"line-opacity":.28,"line-blur":3}},{"line-color":()=>col("light-dark(#2563eb,#60a5fa)")});
  A({id:"riv-case",type:"line",source:"rivers",layout:{"line-cap":"round","line-join":"round"},paint:{"line-width":4.4,"line-opacity":.85}},{"line-color":()=>col("light-dark(#ffffff,#0f172a)")});
  A({id:"riv-line",type:"line",source:"rivers",layout:{"line-cap":"round","line-join":"round"},paint:{"line-width":2.6,"line-opacity":.95}},{"line-color":()=>col("light-dark(#1d6fd8,#56b4ff)")});
  A({id:"trb-glow",type:"line",source:"trb",layout:{"line-cap":"round","line-join":"round"},paint:{"line-width":11,"line-opacity":.32,"line-blur":4}},{"line-color":()=>col("light-dark(#008542,#34d399)")});
  A({id:"trb-case",type:"line",source:"trb",layout:{"line-cap":"round","line-join":"round"},paint:{"line-width":5.5,"line-opacity":.92}},{"line-color":()=>col("light-dark(#ffffff,#0f172a)")});
  A({id:"trb-line",type:"line",source:"trb",layout:{"line-cap":"round","line-join":"round"},paint:{"line-width":3.2,"line-opacity":.98,"line-dasharray":[3,1.8]}},{"line-color":()=>col("light-dark(#008542,#34d399)")});
  const glow=(id,src,filter,w,color,op,blur)=>A({id,type:"line",source:src,filter,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":color,"line-width":["+",["get","w"],w],"line-opacity":op,"line-blur":blur}});
  const TG=["==",["get","tg"],1],SEL=["==",["get","sel"],1],HLF=["==",["get","hl"],1],HI=["any",TG,SEL];
  A({id:"bas-hi-glow",type:"line",source:"bas",filter:HI,layout:{"line-join":"round"},paint:{"line-color":"#008542","line-width":11,"line-opacity":.42,"line-blur":5}});
  A({id:"bas-hi-case",type:"line",source:"bas",filter:HI,layout:{"line-join":"round"},paint:{"line-color":"#ffffff","line-width":5,"line-opacity":.92}});
  A({id:"bas-hi-line",type:"line",source:"bas",filter:HI,layout:{"line-join":"round"},paint:{"line-color":"#008542","line-width":2.6,"line-opacity":.98}});
  [["sea","sea"],["pipe","pipes"]].forEach(([p,src])=>{
    glow(p+"-g3",src,SEL,14,"#008542",.58,6);glow(p+"-g2",src,SEL,8,"#34d399",.72,2.5);glow(p+"-g1",src,SEL,4.5,"#ffffff",.98,.5);
    if(p==="pipe"){glow("pipe-h3",src,HLF,10,"#00f0ff",.55,6);glow("pipe-h1",src,HLF,4,"#00f0ff",.9,1.5);}});
  A({id:"pipe-nl",type:"line",source:"pipes",layout:{visibility:"none","line-cap":"round","line-join":"round"},paint:{"line-color":["get","c"],"line-width":["+",["get","w"],5],"line-opacity":["*",.3,["get","op"]],"line-blur":3}});
  A({id:"sea-tg3",type:"line",source:"sea",filter:TG,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#008542","line-width":["+",["get","w"],12],"line-opacity":.52,"line-blur":5.5}});
  A({id:"sea-tg1",type:"line",source:"sea",filter:TG,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#ffffff","line-width":["+",["get","w"],4],"line-opacity":.95,"line-blur":.5}});
  const TG_ON=["all",TG,["==",["get","s"],"on"]],TG_DEAD=["all",TG,["==",["get","s"],"dead"]],TG_PLAN=["all",TG,["==",["get","s"],"plan"]];
  A({id:"pipe-tg3",type:"line",source:"pipes",filter:TG_ON,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#008542","line-width":["+",["get","w"],12],"line-opacity":.52,"line-blur":5.5}});
  A({id:"pipe-tg1",type:"line",source:"pipes",filter:TG_ON,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#ffffff","line-width":["+",["get","w"],4],"line-opacity":.95,"line-blur":.5}});
  A({id:"pipe-tgd",type:"line",source:"pipes",filter:TG_DEAD,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#d52b1e","line-width":["+",["get","w"],11],"line-opacity":.5,"line-blur":5}});
  A({id:"pipe-tgd1",type:"line",source:"pipes",filter:TG_DEAD,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#ffffff","line-width":["+",["get","w"],3.5],"line-opacity":.85,"line-blur":.5}});
  A({id:"pipe-tgp",type:"line",source:"pipes",filter:TG_PLAN,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#006298","line-width":["+",["get","w"],11],"line-opacity":.48,"line-blur":5}});
  A({id:"pipe-tgp1",type:"line",source:"pipes",filter:TG_PLAN,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#ffffff","line-width":["+",["get","w"],3.5],"line-opacity":.88,"line-blur":.5}});
  A({id:"sea-l",type:"line",source:"sea",layout:{"line-cap":"round","line-join":"round"},paint:{"line-width":["get","w"],"line-opacity":["get","op"],"line-dasharray":[4.2,3.0],"line-color":["get","c"]}});
  ["sea-tg3","sea-tg1","sea-g3","sea-g2","sea-g1","sea-l"].forEach(id=>map.getLayer(id)&&map.setPaintProperty(id,"line-offset",["get","off"])); // faixas paralelas das rotas (SEA_OFF)
  const pl=(id,st,dash)=>A({id,type:"line",source:"pipes",filter:["==",["get","s"],st],layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":["get","c"],"line-width":["interpolate",["linear"],["zoom"],2.5,["*",.55,["get","w"]],4.2,["*",.75,["get","w"]],5.8,["get","w"]],"line-opacity":["get","op"],...(dash?{"line-dasharray":dash}:{})}});
  A({id:"pipe-dead-bg",type:"line",source:"pipes",filter:["==",["get","s"],"dead"],layout:{"line-cap":"round","line-join":"round"},paint:{"line-width":["+",["get","w"],1.6],"line-opacity":["*",.32,["get","op"]],"line-dasharray":[0,2.5]}},{"line-color":()=>col("light-dark(#7a1c1c,#ff6b6b)")});
  A({id:"esc-l",type:"line",source:"esc",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":["get","c"],"line-width":["interpolate",["linear"],["zoom"],4,.9,9,2.2],"line-opacity":.85,"line-dasharray":[3,1.5]}});
  pl("pipe-dead","dead",[0,2.5]);pl("pipe-plan","plan",[2.8,2.1]);pl("pipe-on","on",null);
  A({id:"pipe-dr",type:"line",source:"pdr",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":["get","c"],"line-width":["get","w"],"line-opacity":["get","op"]}});
  A({id:"pipe-t",type:"symbol",source:"pipes",filter:["!=",["get","nm"],""],layout:lay({"symbol-placement":"line","text-field":["get","nm"],"text-size":11.5,"symbol-spacing":380,"text-max-angle":60}),paint:{"text-halo-width":1.5}},{"text-color":()=>col("--mute"),"text-halo-color":()=>col("--sea")});
  // nós, GNL, campos
  A({id:"flow-i",type:"symbol",source:"flow",layout:{"icon-image":["get","ic"],"icon-rotate":["get","rot"],"icon-rotation-alignment":"map","icon-allow-overlap":true,"icon-ignore-placement":true,"icon-size":["get","sz"]},paint:{"icon-opacity":["get","op"]}});
  A({id:"plat-i",type:"symbol",source:"plat",layout:{"icon-image":"hub-ink","icon-size":["interpolate",["linear"],["zoom"],4,.45,8,.9],"icon-allow-overlap":true,"icon-ignore-placement":true}});
  A({id:"plat-t",type:"symbol",source:"plat",minzoom:7.5,layout:lay({"text-field":["get","n"],"text-size":10.5,"text-anchor":"top","text-offset":[0,.7]}),paint:{"text-halo-width":1.4}},{"text-color":()=>col("--ink"),"text-halo-color":()=>col("--sea")});
  {const pop=new maplibregl.Popup({closeButton:false,closeOnClick:true,offset:8});
   map.on("mousemove","plat-i",e=>{map.getCanvas().style.cursor="pointer";pop.setLngLat(e.features[0].geometry.coordinates).setText(e.features[0].properties.tp).addTo(map);});
   map.on("mouseleave","plat-i",()=>{map.getCanvas().style.cursor="";pop.remove();});}
  A({id:"hub-pu",type:"circle",source:"hubs",filter:HI,paint:{"circle-radius":14,"circle-color":"#008542","circle-opacity":.34,"circle-blur":.55}});
  A({id:"hub-ring",type:"circle",source:"hubs",filter:HI,paint:{"circle-radius":12,"circle-color":"rgba(0,133,66,0)","circle-stroke-color":"#008542","circle-stroke-width":2.4,"circle-stroke-opacity":.85}});
  A({id:"hub-case",type:"circle",source:"hubs",filter:HI,paint:{"circle-radius":["case",["==",["get","rf"],1],17,9.5],"circle-color":"#ffffff","circle-stroke-color":"#008542","circle-stroke-width":2.2}});
  A({id:"hub-i",type:"symbol",source:"hubs",layout:{"icon-image":["case",["==",["get","rf"],1],"hub-ref-plant",["concat","hub-",["get","k"]]],"icon-allow-overlap":true,"symbol-sort-key":["get","rf"],"icon-size":["interpolate",["linear"],["zoom"],2,["case",["==",["get","rf"],1],.5,.8],5,["case",["==",["get","rf"],1],1,1],8,["case",["==",["get","rf"],1],1.2,1.1]]},paint:{"icon-opacity":["coalesce",["get","op"],1]}});
  A({id:"lng-pu",type:"circle",source:"lng",filter:HI,paint:{"circle-radius":15,"circle-color":"#008542","circle-opacity":.34,"circle-blur":.55}});
  A({id:"lng-ring",type:"circle",source:"lng",filter:HI,paint:{"circle-radius":13,"circle-color":"rgba(0,133,66,0)","circle-stroke-color":"#008542","circle-stroke-width":2.4,"circle-stroke-opacity":.85}});
  A({id:"lng-case",type:"circle",source:"lng",filter:HI,paint:{"circle-radius":10.5,"circle-color":"#ffffff","circle-stroke-color":"#008542","circle-stroke-width":2.2}});
  A({id:"lng-i",type:"symbol",source:"lng",layout:{"icon-image":["case",["==",["get","pl"],1],"lng-plan","lng"],"icon-allow-overlap":true},paint:{"icon-opacity":["coalesce",["get","op"],1]}});
  A({id:"exp-pu",type:"circle",source:"exp",filter:SEL,paint:{"circle-radius":14,"circle-color":"#008542","circle-opacity":.34,"circle-blur":.55}});
  A({id:"exp-ring",type:"circle",source:"exp",filter:SEL,paint:{"circle-radius":12,"circle-color":"rgba(0,133,66,0)","circle-stroke-color":"#008542","circle-stroke-width":2.4,"circle-stroke-opacity":.85}});
  A({id:"exp-i",type:"symbol",source:"exp",layout:{"icon-image":"exp","icon-allow-overlap":true},paint:{"icon-opacity":["get","op"]}});
  A({id:"exp-t",type:"symbol",source:"exp",layout:lay({"text-field":["get","t"],"text-font":FBOLD,"text-size":11.5,"text-anchor":"left","text-offset":[.75,-.5]}),paint:{"text-halo-width":1.5,"text-opacity":["get","op"]}},{"text-color":()=>col("--histInk"),"text-halo-color":()=>col("--sea")});
  A({id:"fld-h",type:"circle",source:"fields",filter:HLF,paint:{"circle-radius":["+",["get","r"],5],"circle-color":"#00f0ff","circle-opacity":.55,"circle-blur":.9}});
  A({id:"fld-nl",type:"circle",source:"fields",layout:{visibility:"none"},paint:{"circle-radius":["+",["get","r"],5],"circle-color":["get","fill"],"circle-opacity":["*",.3,["get","op"]],"circle-blur":1}});
  A({id:"fld-pu",type:"circle",source:"fields",filter:HI,paint:{"circle-radius":["+",["get","r"],8],"circle-color":"#008542","circle-opacity":.34,"circle-blur":.55}});
  A({id:"fld-ring",type:"circle",source:"fields",filter:HI,paint:{"circle-radius":["+",["get","r"],8],"circle-color":"rgba(0,133,66,0)","circle-stroke-color":"#008542","circle-stroke-width":2.4,"circle-stroke-opacity":.85}});
  A({id:"fld-case",type:"circle",source:"fields",filter:HI,paint:{"circle-radius":["+",["get","r"],3.2],"circle-color":"#ffffff","circle-stroke-color":"#008542","circle-stroke-width":2.2}});
  A({id:"fld-c",type:"circle",source:"fields",layout:{"circle-sort-key":["get","z"]},paint:{"circle-radius":["get","r"],"circle-color":["get","fill"],"circle-stroke-color":["get","stk"],"circle-stroke-width":1.5,"circle-opacity":["*",["get","op"],["get","fo"]],"circle-stroke-opacity":["get","op"]}});
  // rótulos
  A({id:"cit-c",type:"circle",source:"cities",paint:{"circle-radius":2}},{"circle-color":()=>col("--ink")});
  A({id:"cit-t",type:"symbol",source:"cities",layout:lay({"text-field":["get","n"],"text-size":11,"text-anchor":"left","text-offset":[.4,-.4]}),paint:{"text-halo-width":1.5}},{"text-color":()=>col("--ink"),"text-halo-color":()=>col("--sea")});
  const NAMEF=["coalesce",["get","t"],["get","n"]],
    RELI=["case",["==",["coalesce",["get","rl"],0],1],"rel-a",["==",["coalesce",["get","rl"],0],2],"rel-e",""],
    z0=["coalesce",["get","tc"],0],
    BOLDX=["case",["any",[">",z0,0],[">",["coalesce",["get","rl"],0],0],["==",["coalesce",["get","tr"],0],1],[">=",["coalesce",["get","s"],0],20]],["literal",FBOLD],["literal",FONT]];
  const tl=()=>lay({"text-field":NAMEF,"text-font":BOLDX,"text-size":["*",["coalesce",["get","tz"],1],SZ()],"text-max-width":7,"text-letter-spacing":.04,"symbol-sort-key":["case",["==",["coalesce",["get","tr"],0],1],-99999,["-",0,["get","s"]]],"icon-image":RELI,"icon-anchor":"bottom","icon-offset":["case",[">=",["coalesce",["get","tz"],1],1.4],["literal",[0,-11]],["literal",[0,-8]]],"icon-optional":true});
  const tp={"text-halo-width":2.8,"text-halo-blur":.4,"text-opacity":["coalesce",["get","to"],1]},tpd={"text-color":()=>["case",["==",["coalesce",["get","tr"],0],1],col("light-dark(#008542,#34d399)"),["==",z0,1],col("light-dark(#15191f,#ffffff)"),["==",z0,2],col("light-dark(#785300,#ffd23f)"),["==",z0,3],col("light-dark(#3b434f,#d8dee9)"),col("light-dark(#243040,#cfd8e6)")],"text-halo-color":()=>["case",["==",["coalesce",["get","tr"],0],1],col("light-dark(#ffffff,#0f172a)"),col("--sea")]};
  A({id:"c-lab",type:"symbol",source:"clab",layout:tl(),paint:{...tp}},tpd);
  A({id:"c-hov",type:"symbol",source:"clab",filter:NONE,layout:{...tl(),"text-optional":false,"text-allow-overlap":true},paint:{...tp}},tpd);
  A({id:"h-lab",type:"symbol",source:"h-lab",filter:["!",["has","emp"]],layout:{...tl(),visibility:"none"},paint:{...tp}},tpd);
  A({id:"h-hov",type:"symbol",source:"h-lab",filter:NONE,layout:{...tl(),visibility:"none","text-optional":false,"text-allow-overlap":true},paint:{...tp}},tpd);
  [[0,0,15],[1,2.2,12],[2,3.6,11]].forEach(([t,mz,sz])=>A({id:"sea-n"+t,type:"symbol",source:"seal",minzoom:mz,filter:["==",["get","t"],t],layout:lay({"text-field":["get","n"],"text-size":sz,"text-letter-spacing":.12,"text-max-width":7}),paint:{"text-halo-width":1.4}},{"text-color":()=>col("light-dark(#2f6a9c,#8ab8e0)"),"text-halo-color":()=>col("--sea")}));
  const big=(id,src,vis,flt)=>A({id,type:"symbol",source:src,...(flt?{filter:flt}:{}),layout:{"text-field":["get","n"],"text-font":FBOLD,"text-size":22,"text-allow-overlap":true,...(vis?{visibility:"none"}:{})},paint:{"text-opacity":.45,"text-halo-width":2}},{"text-color":()=>col("--ink"),"text-halo-color":()=>col("--sea")});
  big("c-br","ctrlab");big("h-emp-t","h-lab",true,["has","emp"]);
  A({id:"bas-t",type:"symbol",source:"basl",layout:{"text-field":["get","n"],"text-font":FBOLD,"text-size":13.5,"text-max-width":7,"text-letter-spacing":.02,"text-optional":true},paint:{"text-color":["get","col"],"text-halo-width":2.6}},{"text-halo-color":()=>col("light-dark(#ffffff,#0f172a)")});
  // sub-bacias das bacias fundidas (divisas internas e nomes): só aparecem com zoom
  A({id:"subbas-l",type:"line",source:"subbas",minzoom:4.4,layout:{"line-join":"round"},paint:{"line-color":["get","col"],"line-width":1,"line-dasharray":[3,2],"line-opacity":["interpolate",["linear"],["zoom"],4.4,0,5.4,.75]}});
  A({id:"subbas-t",type:"symbol",source:"subbasl",minzoom:5.2,layout:lay({"text-field":["get","n"],"text-size":11.5,"text-max-width":6,"text-letter-spacing":.02}),paint:{"text-color":["get","col"],"text-halo-width":2,"text-opacity":["interpolate",["linear"],["zoom"],5.2,0,5.8,1]}},{"text-halo-color":()=>col("light-dark(#ffffff,#0f172a)")});
  A({id:"ovl-t",type:"symbol",source:"ovll",layout:{"text-field":["get","n"],"text-font":FBOLD,"text-size":12,"text-max-width":8,"text-optional":true},paint:{}},{"text-color":()=>col("--ink"),"text-halo-color":()=>col("--card"),"text-halo-width":()=>1.6});
  A({id:"presal-t",type:"symbol",source:"presallab",layout:{visibility:"none","text-field":["get","n"],"text-font":FBOLD,"text-size":11.5,"text-letter-spacing":.03,"text-optional":true},paint:{"text-halo-width":2.4}},{"text-color":()=>col("light-dark(#8a6500,#ffffff)"),"text-halo-color":()=>col("light-dark(#ffffff,#0f172a)")});
  A({id:"fld-t",type:"symbol",source:"fields",layout:{"text-field":["step",["zoom"],["format",["get","n2"],{"text-font":["literal",FBOLD]}],4.8,["format",["get","n2"],{"text-font":["literal",FBOLD]},["get","ops"],{"text-font":["literal",FONT],"font-scale":.875}]],"text-font":FONT,"text-size":12,"text-variable-anchor-offset":["top-left",[.67,-.55],"top-right",[-.67,-.55],"bottom",[0,-.8],"top",[0,.8]],"text-justify":"auto","text-optional":true,"symbol-sort-key":["get","tk"]},paint:{"text-halo-width":1.5,"text-opacity":["coalesce",["get","to"],1]}},{"text-color":()=>col("--ink"),"text-halo-color":()=>col("--sea")});
  A({id:"lng-t",type:"symbol",source:"lng",layout:lay({"text-field":["step",["zoom"],["case",["any",["==",["get","pri"],1],["==",["get","sel"],1],["==",["get","tg"],1],["==",["get","lm"],"all"]],["get","nm"],""],4.5,["case",["==",["get","lm"],"min"],["case",["any",["==",["get","pri"],1],["==",["get","sel"],1],["==",["get","tg"],1]],["get","nm"],""],["get","nm"]]], "text-font":FBOLD,"text-size":10.5,"text-anchor":"left","text-offset":[1,0]}),paint:{"text-halo-width":1.5,"text-opacity":["coalesce",["get","op"],1]}},{"text-color":()=>col("--ink"),"text-halo-color":()=>col("--sea")});
  A({id:"hub-t",type:"symbol",source:"hubs",minzoom:2.2,layout:lay({"text-field":["step",["zoom"],["case",["any",["==",["get","pri"],1],["==",["get","sel"],1],["==",["get","tg"],1],["==",["get","lm"],"all"]],["get","nm"],""],4.5,["case",["==",["get","lm"],"min"],["case",["any",["==",["get","pri"],1],["==",["get","sel"],1],["==",["get","tg"],1]],["get","nm"],""],["get","nm"]]], "text-font":FBOLD,"text-size":["case",["==",["get","rf"],1],13,10.5],"text-variable-anchor":["left","right","top","bottom"],"text-radial-offset":["case",["==",["get","rf"],1],1.4,.8],"text-justify":"auto","text-max-width":9,"symbol-sort-key":["case",["==",["get","pri"],1],-10,["-",1,["get","rf"]]]}),paint:{"text-halo-width":1.8,"text-opacity":["coalesce",["get","op"],1]}},{"text-color":()=>col("--ink"),"text-halo-color":()=>col("--sea")});
  A({id:"c-tv",type:"symbol",source:"tv",layout:lay({"text-field":["get","txt"],"text-size":10.5,"text-allow-overlap":true,"text-ignore-placement":true,"text-offset":["case",["==",["get","tz"],1.5],["literal",[0,1.7]],["==",["get","tz"],1.25],["literal",[0,1.45]],["literal",[0,1.15]]]}),paint:{"text-halo-width":1.5}},{"text-color":()=>col("--mute"),"text-halo-color":()=>col("--sea")});
  A({id:"pipe-tp",type:"symbol",source:"ptl",layout:{"icon-image":"pill-light","icon-text-fit":"both","icon-text-fit-padding":[2,6,2,6],"icon-allow-overlap":true,"text-field":["get","nm"],"text-font":FBOLD,"text-size":12.5,"text-anchor":["coalesce",["get","anc"],"bottom"],"text-offset":["coalesce",["get","off"],["literal",[0,-.65]]],"text-allow-overlap":true,"text-optional":false}},{"text-color":()=>col("--ink")});
  const K_=["get","k"],PIN_K=["in",K_,["literal",["m","pin"]]];
  A({id:"trp-glow",type:"circle",source:"trp",filter:PIN_K,paint:{"circle-radius":19,"circle-color":"#008542","circle-opacity":.28,"circle-blur":.65}});
  A({id:"trp-ring",type:"circle",source:"trp",filter:PIN_K,paint:{"circle-radius":14,"circle-color":"rgba(0,133,66,0)","circle-stroke-color":"#008542","circle-stroke-width":2.6,"circle-stroke-opacity":.85}});
  A({id:"trp-case",type:"circle",source:"trp",filter:PIN_K,paint:{"circle-radius":9.5,"circle-color":"#ffffff","circle-stroke-color":"rgba(0,0,0,0.45)","circle-stroke-width":1.2}});
  A({id:"trp-c",type:"circle",source:"trp",filter:PIN_K,paint:{"circle-radius":6.5,"circle-color":"#008542","circle-stroke-color":"#ffffff","circle-stroke-width":2}});
  A({id:"trp-t-pin",type:"symbol",source:"trp",filter:["all",PIN_K,["!=",["get","t"],""]],layout:{"icon-image":"pill-acc","icon-text-fit":"both","icon-text-fit-padding":[3,8,3,8],"icon-allow-overlap":true,"text-field":["get","t"],"text-font":FBOLD,"text-size":13.5,"text-anchor":["coalesce",["get","anc"],"left"],"text-offset":["coalesce",["get","off"],["literal",[1.35,0]]],"text-allow-overlap":true},paint:{"text-color":"#ffffff"}});
  A({id:"trp-t-sub",type:"symbol",source:"trp",filter:["all",["in",K_,["literal",["p","h"]]],["!=",["get","t"],""]],layout:{"icon-image":"pill-light","icon-text-fit":"both","icon-text-fit-padding":[2,6,2,6],"icon-allow-overlap":true,"text-field":["get","t"],"text-font":FBOLD,"text-size":12,"text-anchor":["coalesce",["get","anc"],["case",["==",K_,"p"],"top-left","left"]],"text-offset":["coalesce",["get","off"],["case",["==",K_,"p"],["literal",[1.15,.55]],["literal",[1.45,0]]]],"text-allow-overlap":true}},{"text-color":()=>col("--ink")});
  A({id:"trp-t-riv",type:"symbol",source:"trp",filter:["all",["==",K_,"riv"],["!=",["get","t"],""]],layout:{"icon-image":"pill-light","icon-text-fit":"both","icon-text-fit-padding":[2,6,2,6],"icon-allow-overlap":true,"text-field":["get","t"],"text-font":FBOLD,"text-size":12,"text-anchor":["coalesce",["get","anc"],"bottom"],"text-offset":["coalesce",["get","off"],["literal",[0,-.75]]],"text-allow-overlap":true}},{"text-color":()=>col("light-dark(#1552a3,#60a5fa)")});
  A({id:"trp-t-br",type:"symbol",source:"trp",filter:["all",["==",K_,"br"],["!=",["get","t"],""]],layout:{"icon-image":"pill-light","icon-text-fit":"both","icon-text-fit-padding":[2,6,2,6],"icon-allow-overlap":true,"text-field":["get","t"],"text-font":FBOLD,"text-size":11.5,"text-anchor":["coalesce",["get","anc"],"bottom"],"text-offset":["coalesce",["get","off"],["literal",[0,-.75]]],"text-allow-overlap":true}},{"text-color":()=>col("light-dark(#008542,#34d399)")});
  A({id:"trp-t-c",type:"symbol",source:"trp",filter:["all",["==",K_,"c"],["!=",["get","t"],""]],layout:{"text-field":["get","t"],"text-font":FBOLD,"text-size":17.5,"text-anchor":"center","text-letter-spacing":.08,"text-allow-overlap":true},paint:{"text-halo-width":3.2}},{"text-color":()=>col("light-dark(#008542,#34d399)"),"text-halo-color":()=>col("light-dark(#ffffff,#0f172a)")});
  A({id:"trp-t-subreg",type:"symbol",source:"trp",filter:["all",["==",K_,"sub"],["!=",["get","t"],""]],layout:{"text-field":["get","t"],"text-font":FBOLD,"text-size":11.5,"text-anchor":["coalesce",["get","anc"],"center"],"text-offset":["coalesce",["get","off"],["literal",[0,0]]],"text-letter-spacing":.05,"text-optional":true},paint:{"text-opacity":.82,"text-halo-width":2.4}},{"text-color":()=>col("light-dark(#475569,#cbd5e1)"),"text-halo-color":()=>col("light-dark(#ffffff,#0f172a)")});
  A({id:"fx-p",type:"fill",source:"fxp",paint:{"fill-color":["get","c"],"fill-opacity":["get","fo"]}});
  A({id:"fx-pl",type:"line",source:"fxp",paint:{"line-color":["get","c"],"line-width":["get","w"],"line-opacity":["get","op"]}});
  A({id:"fx-l",type:"line",source:"fxl",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":["get","c"],"line-width":["get","w"],"line-opacity":["get","op"]}});
  A({id:"fx-c",type:"circle",source:"fxc",paint:{"circle-radius":["get","r"],"circle-color":["get","c"],"circle-opacity":["get","fo"],"circle-stroke-color":["get","c"],"circle-stroke-width":["get","w"],"circle-stroke-opacity":["get","op"]}});
  A({id:"boom-wave2",type:"circle",source:"boom",paint:{"circle-radius":28,"circle-color":"rgba(255,85,0,0)","circle-stroke-color":"#ff5500","circle-stroke-width":2.6,"circle-stroke-opacity":.5}});
  A({id:"boom-wave1",type:"circle",source:"boom",paint:{"circle-radius":18,"circle-color":"rgba(255,190,11,0)","circle-stroke-color":"#ffbe0b","circle-stroke-width":2.8,"circle-stroke-opacity":.8}});
  A({id:"boom-glow",type:"circle",source:"boom",paint:{"circle-radius":22,"circle-color":"#ff3b00","circle-opacity":.52,"circle-blur":.78}});
  A({id:"boom-core",type:"circle",source:"boom",paint:{"circle-radius":7,"circle-color":"#fff3a1","circle-opacity":.95,"circle-blur":.25}});
  A({id:"boom-ic",type:"symbol",source:"boom",layout:{"icon-image":"boom-star","icon-size":.95,"icon-allow-overlap":true,"icon-ignore-placement":true}});
  A({id:"boom-t",type:"symbol",source:"boom",filter:["!=",["get","t"],""],layout:{"icon-image":"pill-acc","icon-text-fit":"both","icon-text-fit-padding":[3,8,3,8],"icon-allow-overlap":true,"icon-ignore-placement":true,"text-field":["get","t"],"text-font":FBOLD,"text-size":12.5,"text-anchor":"bottom","text-offset":[0,-1.55],"text-allow-overlap":true,"text-ignore-placement":true},paint:{"text-color":"#ffffff"}});
  pickL=[["exp-i","x"],["fld-c","f"],["lng-i","g"],["hub-i","h"],["pipe-on","p"],["pipe-plan","p"],["pipe-dead","p"],["sea-l","s"],["bas-f","b"]];
}
const KIND={x:()=>C.EXP||[],f:()=>C.FIELDS||[],g:()=>C.LNG||[],h:()=>C.HUBS||[],p:()=>C.PIPES||[],s:()=>C.SEA||[],b:()=>C.BASINS||[]};
const SHORT_MAP={
  "Complexo de Abqaiq":"Abqaiq",
  "Terminal de Kharg":"Ilha de Kharg",
  "Refinaria de Abadan":"Abadan",
  "Refinaria de Sitra":"Sitra",
  "Refinaria de Al-Zour":"Al-Zour",
  "Refinaria de Mina Abdullah":"Mina Abdullah",
  "Refinaria de Jazan":"Jazan",
  "Refinaria de Riad":"Riad",
  "Terminal de Ju'aymah":"Ju'aymah",
  "Complexo de Shedgum":"Shedgum",
  "Bandar Abbas e Persian Gulf Star":"Bandar Abbas",
  "Refinaria de Isfahan":"Isfahan",
  "Refinaria de Teerã (Rey)":"Teerã (Rey)",
  "Terminais de Lavan e Sirri":"Lavan / Sirri",
  "Refinaria de Baiji":"Baiji",
  "Refinaria de Karbala":"Karbala",
  "Refinaria de Basra (Shuaiba)":"Basra (Shuaiba)",
  "Refinaria de Duqm e Ras Markaz":"Duqm / Ras Markaz",
  "Refinaria de Jebel Ali (Dubai)":"Jebel Ali",
  "Jebel Dhanna e Ilha de Zirku":"Jebel Dhanna",
  "Complexo de Habshan":"Habshan",
  "Houston (Costa do Golfo, EUA)":"Houston",
  "GNL de Ras Laffan":"Ras Laffan GNL",
  "GNL de Das Island":"Das Island GNL",
  "GNL de Qalhat (Sur)":"Qalhat GNL",
  "GNL de Idku e Damietta":"Idku / Damietta GNL",
  "GNL de Balhaf":"Balhaf GNL",
  "GNL de Jebel Ali (Dubai)":"Jebel Ali GNL",
  "GNL de Aqaba":"Aqaba GNL",
  "GNL do Bahrein (Hidd)":"Bahrein GNL",
  "GNL de Al-Zour (Kuwait)":"Al-Zour GNL",
  "GNL de Ruwais":"Ruwais GNL"
};
const shortMapName=n=>glyph(SHORT_MAP[n]||String(n||"").replace(/\s*\([^)]*\)\s*$/,"").trim());
const PRI_HUBS=new Set([
  "Ras Tanura","Complexo de Abqaiq","Yanbu","Terminal de Kharg","Ceyhan","Fujairah",
  "Refinaria de Abadan","Al Faw / Basra","Mina al-Ahmadi","Ras Laffan","Assaluyeh",
  "Ruwais","Jask","Ain Sokhna","Sidi Kerir (Alexandria)","Bazargan (Irã–Turquia)"
]);
const PRI_LNG=new Set(["GNL de Ras Laffan","GNL de Qalhat (Sur)"]);

/* ---------- trilha, comércio, alianças, colunas, animações ---------- */
const pt=c=>({type:"Point",coordinates:c});
const CITED_RULES=[
  [/argentin|buenos aires/i,["Argentina"]],
  [/bolív|boliv|santa cruz|yacimientos|\bypfb\b/i,["Bolívia"]],
  [/urugua|montevid/i,["Uruguai"]],
  [/paragua|itaipu/i,["Paraguai"]],
  [/chile|santiago/i,["Chile"]],
  [/colômb|colomb/i,["Colômbia"]],
  [/venezuel|pdvsa|orinoco/i,["Venezuela"]],
  [/guiana|stabroek/i,["Guiana"]],
  [/suriname/i,["Suriname"]],
  [/peru\b|lima/i,["Peru"]],
  [/equador/i,["Equador"]],
  [/trinidad|tobago/i,["Trinidad e Tobago"]],
  [/catar|qatar/i,["Catar"]],
  [/nigér|niger/i,["Nigéria"]],
  [/angol|luanda/i,["Angola"]],
  [/argél|argel/i,["Argélia"]],
  [/norueg|equinor|statoil/i,["Noruega"]],
  [/portug|galp|lisboa/i,["Portugal"]],
  [/espanh|repsol|madri/i,["Espanha"]],
  [/franç|franc|paris|totalenergies/i,["França"]],
  [/itáli|itali/i,["Itália"]],
  [/grã-bretanha|reino unido|britân|londres|shell|bp\b/i,["Reino Unido","Grã-Bretanha"]],
  [/países baixos|holand|roterdã/i,["Países Baixos"]],
  [/aleman|berlim/i,["Alemanha"]],
  [/estados unidos|\beua\b|american|nova york|houston|texas|pensilvânia/i,["Estados Unidos"]],
  [/china|pequim|cnooc|cnpc|sinopec/i,["China"]],
  [/índia|indian/i,["Índia"]],
  [/coreia/i,["Coreia do Sul"]],
  [/japão|japon/i,["Japão"]],
  [/singapur/i,["Singapura"]],
  [/arábia saudita|saudit|aramco/i,["Arábia Saudita"]],
  [/iraqu/i,["Iraque"]],
  [/\birã\b|persi/i,["Irã"]],
  [/rússia|moscou/i,["Rússia"]],
  [/brasil/i,["Brasil"]]
];
function trSets(){const T=C.TRL;if(!T||T.i<0||!T.T.s[T.i])return null;const st=T.T.s[T.i],h=st.hl||{},S=k=>new Set(h[k]||[]);
  const Cc=S("c");
  const txt=[st.t||"",...(st.x||[]),st.o||""].join(" ");
  CITED_RULES.forEach(([re,ns])=>{if(re.test(txt))ns.forEach(n=>Cc.add(n));});
  return {P:S("p"),F:S("f"),Lg:S("l"),Cc,Sr:S("s"),Bs:S("b"),Hs:S("h"),names:!!(T.T.L&&T.T.L.names),st,h};}
function pins(TR,sel,pin,Y){const o=[];
  if(TR){const{st,h}=TR;
    (h.m||[]).forEach(z=>o.push(feat(pt([z[0],z[1]]),{t:glyph(z[2]),k:"m"})));(h.n||[]).forEach(z=>o.push(feat(pt([z[0],z[1]]),{t:glyph(z[2]),k:"c"})));(h.sub||[]).forEach(z=>o.push(feat(pt([z[0],z[1]]),{t:glyph(z[2]),k:"sub"})));
    (h.f||[]).forEach(n=>{const f=C.FIELDS.find(x=>x.n===n);if(!f)return;const v=C.fprodAt(f,Math.min(st.y,2026)),nm=f.n.replace(/ \(.*\)$/,""),pr=v>=1?"≈ "+C.fmtN(Math.round(v))+(f.t==="gas"?" Mm³/d":" kbpd"):"";
      o.push(feat(pt(f.c),{t:glyph(pr?nm+" · "+pr:nm),k:"p"}));});
    (h.h||[]).forEach(n=>{const b=C.HUBS.find(x=>x.n===n);if(b)o.push(feat(pt(b.c),{t:glyph(b.n),k:"h",rf:/^Refin|GTL/i.test(b.k)?1:0}));});
    (h.l||[]).forEach(n=>{const b=(C.LNG||[]).find(x=>x.n===n);if(b&&b.c)o.push(feat(pt(b.c),{t:glyph(b.n.replace(/ \(.*\)$/,"")),k:"h"}));});
    return o;}
  if(pin&&pin.c)o.push(feat(pt(pin.c),{t:glyph(pin.t||""),k:"pin"}));
  if(sel&&sel.d){const d=sel.d;
    if(sel.k==="f"&&d.c){const v=C.fprodAt(d,Math.min(Y,2026)),nm=d.n.replace(/ \(.*\)$/,""),pr=v>=1?"≈ "+C.fmtN(Math.round(v))+(d.t==="gas"?" Mm³/d":" kbpd"):"";o.push(feat(pt(d.c),{t:glyph(pr?nm+" · "+pr:nm),k:"p"}));}
    else if((sel.k==="h"||sel.k==="g")&&d.c){o.push(feat(pt(d.c),{t:glyph(d.n.replace(/ \(.*\)$/,"")),k:"h",rf:/^Refin|GTL/i.test(d.k)?1:0}));}
    else if(sel.k==="x"&&d.c){o.push(feat(pt(d.c),{t:glyph(d.n+" · "+d.y),k:"pin"}));}}
  return o;}
/* ---------- filtro "só países relacionados" (vizinhos, comércio, aliados e conflitos) ---------- */
const HOME_IDS=FOCO_ISO;
let RO={all:null,geoms:null,idx:null,nb:null,byName:null,sig:""};
function roInit(){
  if(RO.geoms||!wtopo)return;
  const gs=wtopo.objects.countries.geometries;RO.geoms=gs;RO.nb=topojson.neighbors(gs);
  RO.home=new Set();gs.forEach((x,i)=>{if(HOME_IDS.includes(String(x.id).padStart(3,"0")))RO.home.add(i);});
  const fs=topojson.feature(wtopo,wtopo.objects.countries).features,bb=fs.map(f=>d3.geoBounds(f));
  RO.byName=new Map();
  (C.COUNTRIES||[]).forEach(d=>{const p=d[1];for(let i=0;i<fs.length;i++){const b=bb[i];if(p[1]<b[0][1]||p[1]>b[1][1])continue;if(b[0][0]<=b[1][0]&&(p[0]<b[0][0]||p[0]>b[1][0]))continue;if(d3.geoContains(fs[i],p)){RO.byName.set(C.tNorm(d[0]),i);break;}}});
}
// índices (em wtopo) dos países com alguma relação com o país de estudo no ano
function roSet(Yp){
  roInit();if(!RO.geoms)return null;
  const S=new Set(RO.home);RO.home.forEach(h=>(RO.nb[h]||[]).forEach(j=>S.add(j)));
  const add=n=>{const i=RO.byName.get(C.tNorm(n));if(i!=null)S.add(i);};
  const t=C.tradeAt(Yp);if(t)["oe","oi","ge","gi"].forEach(k=>(t[k]||[]).forEach(r=>add(r[0])));
  (C.REL||[]).forEach(r=>{if(Yp>=r[2]&&Yp<=r[3])r[0].forEach(add);});
  return S;
}
function roApply(Yp,S){
  if(!map||!map.getSource("ctry"))return;
  const sig=S?[...S].sort((a,b)=>a-b).join(","):"";if(sig===RO.sig)return;RO.sig=sig;
  if(!RO.all)RO.all=topojson.feature(wtopo,wtopo.objects.countries);
  const gs=RO.geoms||wtopo.objects.countries.geometries;
  if(!S){map.getSource("ctry").setData(RO.all);map.getSource("ctryl").setData(lines(topojson.mesh(wtopo,wtopo.objects.countries)));return;}
  map.getSource("ctry").setData(fc(RO.all.features.filter((f,i)=>S.has(i))));
  map.getSource("ctryl").setData(lines(topojson.mesh(wtopo,wtopo.objects.countries,(a,b)=>S.has(gs.indexOf(a))||S.has(gs.indexOf(b)))));
}
function labCtx(Yp,TR){
  const nn=C.tNorm,t=g("lTrade",true)&&!C.infoOpen()?C.tradeAt(Yp):null,S=k=>new Set((t&&t[k]||[]).map(r=>nn(r[0])));
  const O=S("oe"),G=S("ge"),I=new Set([...S("oi"),...S("gi")]),W=new Map(),add=(k,f)=>(t&&t[k]||[]).forEach(r=>{const n=nn(r[0]),o=W.get(n)||{s:0,o:0,g:0},v=r[1]*f;o.s+=k[0]==="g"?v*5.9:v;o[k[0]]+=v;W.set(n,o);});
  add("oe",1);add("oi",1);add("ge",C.BCMD);add("gi",C.BCMD);const tot=[...W.values()].reduce((a,o)=>a+o.s,0)||1;
  const top=new Set([...W.entries()].sort((a,b)=>b[1].s-a[1].s).slice(0,5).map(e=>e[0]));
  const rel=new Map();if(g("lRel",true))(C.REL||[]).forEach(r=>{if(Yp>=r[2]&&Yp<=r[3])r[0].forEach(n=>rel.set(nn(n),{tp:r[1],n:r[4],t:r[5],a:r[2],b:r[3],names:r[0]}));});
  const fmt=v=>(v>=100?Math.round(v/10)*10:Math.round(v)).toLocaleString("pt-BR");
  return {only:null,t,O,G,I,W,tot,top,rel,fmt,tv:[],seen:new Set(),TR,hv:g("lCtry",true)&&g("lCtryHov",false),showTv:g("lCtry",true)&&g("lTrade",true)&&g("lTv",false)};
}
function decor(src,LC){
  const TR=LC.TR,nn=C.tNorm;
  return fc(src.features.filter(f=>!LC.only||f.properties.emp||LC.only.has(nn(f.properties.n))).map(f=>{const p=f.properties;if(p.emp)return f;const k=nn(p.n),o=LC.W.get(k),sh=o?o.s/LC.tot:0,r=LC.rel.get(k);
    const lbl=p.t||p.n;
    const tc=LC.O.has(k)?1:LC.G.has(k)?2:LC.I.has(k)?3:0,tr=TR&&(TR.Cc.has(lbl)||TR.Cc.has(p.n)||TR.Cc.has(k))?1:0,tz=Math.max(tr?1.45:(TR?(TR.names?1.12:1.05):1),!o?1:sh>=.2?1.5:sh>=.05?1.25:1),td=LC.t&&LC.W.size&&!o;
    let to=td?.8:1;if(r)to=1;if(TR)to=tr?1:(TR.names?1:.88);
    if(LC.showTv&&!LC.hv&&o&&LC.top.has(k)&&!LC.seen.has(k)){LC.seen.add(k);const txt=[o.o>=1?LC.fmt(o.o)+" kbpd":"",o.g>=1?LC.fmt(o.g)+" Mm³/d":""].filter(Boolean).join(" · ");if(txt)LC.tv.push(feat(f.geometry,{txt,tz}));}
    return {type:"Feature",geometry:f.geometry,properties:{...p,tc,tz,to,tr,rl:r?(r.tp==="a"?1:2):0,rt:r?(r.tp==="a"?"🤝 ":"⚔️ ")+r.n+" · clique para ler":""}};}));
}
function relPolys(Y,Yp){
  if(!g("lRel",true))return[];
  const act=(C.REL||[]).filter(r=>Yp>=r[2]&&Yp<=r[3]);
  if(!act.length)return[];
  if(!RELG&&!relLoad){relLoad=true;fetchJson("rel.json").then(j=>{RELG=j;if(E.on)refresh();}).catch(()=>{relLoad=false;});}
  const k=curP&&curP.base||"",G=RELG&&(RELG[k]||RELG[""])||{},seen=new Set(),o=[];
  act.forEach(r=>{r[0].forEach(n=>{if(G[n]&&!seen.has(n)){seen.add(n);o.push(feat(G[n],{tp:r[1],n}));}});});return o;
}
function fxStart(neu){const t0=performance.now();fxItems=neu.slice(0,30).map((it,i)=>({...it,dl:Math.min(i,12)*60,t0}));if(!fxRaf)fxRaf=requestAnimationFrame(fxFrame);}
const eIO=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,cl01=t=>Math.max(0,Math.min(1,t));
function fxFrame(){
  const now=performance.now(),P=[],Ln=[],Ci=[];let live=false;
  fxItems.forEach(it=>{const t=now-it.t0-it.dl;if(t<0){live=true;return;}
    if(it.k==="ln"){if(t>1220)return;live=true;const f=t<120?0:ease(cl01((t-120)/1100));Ln.push(feat({type:"MultiLineString",coordinates:it.co},{c:it.col,w:14-12*f,op:t<120?.55*t/120:.55*(1-f)}));}
    else if(it.k==="pg"){if(t>1450)return;live=true;const f=t<150?0:ease(cl01((t-150)/1300)),o=t<150?t/150:1-f;P.push(feat(it.g,{c:it.col,fo:.25*o,w:6-5*f,op:o}));}
    else{const R=it.t?30:22;let any=false;
      [0,180].forEach(off=>{const u=t-off;if(u<0||u>1080){if(u<0)any=true;return;}any=true;const f=u<80?0:ease(cl01((u-80)/1000));Ci.push(feat(pt(it.c),{c:it.col,r:3+(R-3)*f,w:3-2.4*f,op:u<80?.9*u/80:.9*(1-f),fo:0}));});
      if(t<820){any=true;const f=t<120?0:eIO(cl01((t-120)/700));Ci.push(feat(pt(it.c),{c:it.col,r:9-7*f,w:0,op:0,fo:t<120?.35*t/120:.35*(1-f)}));}
      if(any)live=true;}});
  const sp=map.getSource("fxp"),sl=map.getSource("fxl"),sc=map.getSource("fxc");
  if(sp){sp.setData(fc(P));sl.setData(fc(Ln));sc.setData(fc(Ci));}
  if(live&&E.on)fxRaf=requestAnimationFrame(fxFrame);else{fxRaf=0;fxItems=[];if(sp){sp.setData(EMPTY);sl.setData(EMPTY);sc.setData(EMPTY);}}
}
function cut(co,f){const len=a=>{let s=0;for(let i=1;i<a.length;i++)s+=Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]);return s;},T=co.reduce((s,a)=>s+len(a),0)*f,out=[];let acc=0;
  for(const a of co){const L=len(a);if(acc+L<=T){out.push(a);acc+=L;continue;}let need=T-acc;const r=[a[0]];for(let i=1;i<a.length;i++){const d=Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]);if(d>=need&&d>0){const u=need/d;r.push([a[i-1][0]+(a[i][0]-a[i-1][0])*u,a[i-1][1]+(a[i][1]-a[i-1][1])*u]);break;}need-=d;r.push(a[i]);}
    if(r.length>1)out.push(r);break;}return out;}
function drawFrame(){
  const src=map&&map.getSource("pdr");if(!src)return;
  if(scrubbing)return;
  if(!PDl.length||drawT==null){if(srcSig.get("pdr")!=="EMPTY"){srcSig.set("pdr","EMPTY");src.setData(EMPTY);}return;}
  const t=performance.now()-drawT-900,f=t<0?0:ease(cl01(t/1800));
  srcSig.delete("pdr");
  src.setData(fc(PDl.map(ft=>({type:"Feature",geometry:{type:"MultiLineString",coordinates:cut(ft.geometry.coordinates,f)},properties:ft.properties}))));
  if(t>=1800){drawSet.clear();drawT=null;PDl=[];srcSig.set("pdr","EMPTY");src.setData(EMPTY);refresh();return;}
  requestAnimationFrame(drawFrame);
}
E.draw=function(P,prevY){
  if(!map||!E.on||C.FXRM||scrubbing)return;
  const L=(C.PIPES||[]).filter(d=>d.L&&P.has(d.n)&&(prevY==null||!(d.y<=prevY)));if(!L.length)return;
  drawSet=new Set(L);drawT=performance.now();refresh();
};
function pulse(active){
  if(pulseRaf){cancelAnimationFrame(pulseRaf);pulseRaf=0;}
  const pf0=pulseFlags,anyFlag=pf0.trp||pf0.fld||pf0.lng||pf0.hub||pf0.exp||pf0.pipe||pf0.sea||pf0.bas||pf0.boom;
  if(!active||!anyFlag||scrubbing||C.FXRM||!map)return;
  let last=0;const step=now=>{const onPin=C.getPin&&C.getPin();
    if(scrubbing||!E.on||(!C.TRL&&!C.getSel()&&!onPin&&!pulseFlags.boom)){pulseRaf=0;return;}
    if(now-last>33){last=now;const u=(now%1800)/1800,eu=ease(u),ro=.9*(1-u),s=(1-Math.cos(2*Math.PI*u))/2;
      const sp=(id,prop,val)=>map.getLayer(id)&&map.setPaintProperty(id,prop,val);
      const pf=pulseFlags;
      if(pf.trp){
        sp("trp-ring","circle-radius",9+eu*22);sp("trp-ring","circle-stroke-opacity",ro);
        sp("trp-glow","circle-radius",16+s*7);sp("trp-glow","circle-opacity",.2+.2*s);
      }
      if(pf.fld){
        sp("fld-ring","circle-radius",["+",["get","r"],3+eu*19]);sp("fld-ring","circle-stroke-opacity",ro);
        sp("fld-pu","circle-radius",["+",["get","r"],6+s*6]);sp("fld-pu","circle-opacity",.22+.22*s);
      }
      if(pf.lng){
        sp("lng-ring","circle-radius",10+eu*18);sp("lng-ring","circle-stroke-opacity",ro);
        sp("lng-pu","circle-radius",13+s*6);sp("lng-pu","circle-opacity",.22+.22*s);
      }
      if(pf.hub){
        sp("hub-ring","circle-radius",9+eu*18);sp("hub-ring","circle-stroke-opacity",ro);
        sp("hub-pu","circle-radius",12+s*6);sp("hub-pu","circle-opacity",.22+.22*s);
      }
      if(pf.exp){
        sp("exp-ring","circle-radius",9+eu*18);sp("exp-ring","circle-stroke-opacity",ro);
      }
      if(pf.pipe){
        sp("pipe-tg3","line-opacity",.4+.25*s);sp("pipe-g3","line-opacity",.4+.25*s);
      }
      if(pf.sea){
        sp("sea-tg3","line-opacity",.4+.25*s);sp("sea-g3","line-opacity",.4+.25*s);
      }
      if(pf.bas){
        sp("bas-hi-glow","line-opacity",.3+.25*s);
      }
      if(pf.boom){
        const bu1=(now%1350)/1350,bu2=((now+675)%1350)/1350,be1=ease(bu1),be2=ease(bu2),fl=.55+.45*Math.abs(Math.sin(now*.013));
        sp("boom-wave1","circle-radius",6+be1*34);sp("boom-wave1","circle-stroke-opacity",.95*(1-bu1));sp("boom-wave1","circle-stroke-width",3.4*(1-bu1*.55));
        sp("boom-wave2","circle-radius",6+be2*44);sp("boom-wave2","circle-stroke-opacity",.82*(1-bu2));sp("boom-wave2","circle-stroke-width",3.0*(1-bu2*.6));
        sp("boom-glow","circle-radius",14+fl*14);sp("boom-glow","circle-opacity",.36+.34*fl);
        sp("boom-core","circle-radius",5+fl*4.5);sp("boom-core","circle-opacity",.78+.22*fl);
        if(map.getLayer("boom-ic"))map.setLayoutProperty("boom-ic","icon-size",.78+.34*fl);
      }
    }
    pulseRaf=requestAnimationFrame(step);};
  pulseRaf=requestAnimationFrame(step);
}
function fzApply(){
  if(!map)return;const q=Math.sqrt(C.FZ()),T={"fld-t":12,"lng-t":10.5,"cit-t":11,"pipe-t":11,"pipe-tp":12.5,"exp-t":11.5,"c-tv":10.5,"bas-t":13.5,"subbas-t":11.5,"presal-t":11.5,"c-br":22,"h-emp-t":22,"sea-n0":15,"sea-n1":12,"sea-n2":11,"trp-t-pin":13.5,"trp-t-sub":12,"trp-t-c":17.5};
  for(const id in T)if(map.getLayer(id))map.setLayoutProperty(id,"text-size",T[id]*q);
  const zs=f=>["interpolate",["linear"],["zoom"],1.5,f(.68),3.6,f(1)];
  ["c-lab","c-hov","h-lab","h-hov"].forEach(id=>map.getLayer(id)&&map.setLayoutProperty(id,"text-size",zs(k=>["*",["coalesce",["get","tz"],1],13.2*q*k])));
  ["c-br","h-emp-t"].forEach(id=>map.getLayer(id)&&map.setLayoutProperty(id,"text-size",zs(k=>T[id]*q*k)));
}
/* fitBounds soma o padding que já ficou no mapa (flyKz, globo); pede só a diferença */
function fitPad(p){const c=map.getPadding(),o={};for(const k of ["top","bottom","left","right"])o[k]=Math.max(0,(p[k]||0)-(c[k]||0));return o;}
function ws3Pad(){
  if(!document.body.classList.contains("ws3"))return{left:0,right:0};
  const cs=getComputedStyle(document.documentElement);
  return{left:Math.round(parseFloat(cs.getPropertyValue("--ws-l-occ"))||0),right:Math.round(parseFloat(cs.getPropertyValue("--ws-r-occ"))||0)};
}
E.fz=()=>{fzApply();refresh();};
E.cam=()=>map?{c:map.getCenter().toArray(),z:map.getZoom(),b:map.getBearing(),p:map.getPitch()}:null;
E.setCam=c=>map&&c&&(E.free&&E.free(),1)&&map.easeTo({center:c.c,zoom:c.z,bearing:c.b,pitch:c.p,duration:900});
E.flyKz=function(ll,kz){if(!map)return;E.free&&E.free();const z0=map.cameraForBounds(HOME,{padding:14}).zoom,w=$("#mapbox").clientWidth;
  const wp=ws3Pad(),padL=document.body.classList.contains("ws3")?wp.left:Math.round(w*.24),padR=document.body.classList.contains("ws3")?wp.right:0;
  map.easeTo({center:ll,zoom:Math.max(.6,Math.min(14,z0+Math.log2(kz))),padding:{left:padL,right:padR,top:0,bottom:0},duration:750});};
E.test={fxStart,refresh,get V(){return fxPrev;},get map(){return map;}};
E.trail=()=>{if(map&&E.on)refresh();};
/* Enquadra a parada do modo Estudar: o quadro geográfico st.q=[oeste,sul,leste,norte] (capitulos.js) é ajustado
   à área do mapa que sobra entre os painéis. O cálculo não depende da câmera nem do padding anteriores, e a
   câmera é entregue com padding zero para não acumular margens de uma parada para outra. */
E.flyTrail=function(v,h){
  E.free&&E.free();
  if(!map)return;
  const mob=matchMedia("(max-width:700px)").matches,box=$("#mapbox"),W=box.clientWidth,H=box.clientHeight;
  let padL=0,padR=0;
  if(!mob&&document.body.classList.contains("ws3")){
    const wp=ws3Pad();padL=wp.left;padR=wp.right;
  }else if(!mob){
    const sc=document.body.classList.contains("sidecol"),tr=$("#trail");
    padL=sc?24:Math.min(Math.round(W*.36),(tr&&!tr.hidden&&tr.offsetWidth?tr.offsetWidth+32:412));
    const st=C.TRL&&C.TRL.T&&C.TRL.T.s[C.TRL.i];
    padR=st&&st.o?Math.min(Math.round(W*.26),316):20;
  }
  const st=C.TRL&&C.TRL.T&&C.TRL.T.s[C.TRL.i];
  let q=st&&st.q;
  if(q&&h){const P=trPts(h);if(P.length){const e=.05*Math.max(q[2]-q[0],q[3]-q[1])+.4;q=[Math.min(q[0],...P.map(p=>p[0]-e)),Math.min(q[1],...P.map(p=>p[1]-e)),Math.max(q[2],...P.map(p=>p[0]+e)),Math.max(q[3],...P.map(p=>p[1]+e))];}}
  if(!q){const P=trPts(h).concat([[v[0]-4,v[1]-3],[v[0]+4,v[1]+3]]),xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);q=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];}
  // coordenadas Mercator normalizadas (0–1)
  const mx=lon=>(lon+180)/360,my=lat=>(1-Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))/Math.PI)/2;
  const x0=mx(q[0]),x1=mx(q[2]),y0=my(q[3]),y1=my(q[1]);
  const mT=20,mB=36,mS=16;// folga para controles e legenda
  const aw=Math.max(160,W-padL-padR-2*mS),ah=Math.max(160,H-mT-mB);
  const zoom=Math.max(.6,Math.min(14,Math.log2(Math.min(aw/((x1-x0)*512),ah/((y1-y0)*512))))),ws=512*Math.pow(2,zoom);
  const cx=(x0+x1)/2+(padR-padL)/2/ws,cy=(y0+y1)/2+(mB-mT)/2/ws;
  const center=[cx*360-180,Math.atan(Math.sinh(Math.PI*(1-2*cy)))*180/Math.PI];
  map.easeTo({center,zoom,bearing:0,pitch:0,padding:{left:0,right:0,top:0,bottom:0},duration:C.FXRM?0:1500,easing:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2});
};
function trPts(h){const o=[];if(!h)return o;
  (h.p||[]).forEach(n=>{const p=(C.PIPES||[]).find(x=>x.n===n);if(!p)return;const L=p.L||p.c;const walk=a=>{if(!Array.isArray(a))return;if(typeof a[0]==="number"&&a.length>=2)o.push([a[0],a[1]]);else a.forEach(walk);};walk(L);});
  (h.f||[]).forEach(n=>{const f=(C.FIELDS||[]).find(x=>x.n===n);if(f)o.push(f.c);});
  (h.h||[]).forEach(n=>{const b=(C.HUBS||[]).find(x=>x.n===n);if(b)o.push(b.c);});
  (h.l||[]).forEach(n=>{const b=(C.LNG||[]).find(x=>x.n===n);if(b&&b.c)o.push(b.c);});
  (h.s||[]).forEach(n=>{const r=(C.SEA||[]).find(x=>x.n===n);if(!r)return;const walk=a=>{if(!Array.isArray(a))return;if(typeof a[0]==="number"&&a.length>=2)o.push([a[0],a[1]]);else a.forEach(walk);};walk(r.L);});
  (h.m||[]).forEach(z=>o.push([z[0],z[1]]));
  return o.filter(q=>isFinite(q[0])&&isFinite(q[1]));}
function shade(){
  let el=$("#mlshade");if(!el){el=document.createElement("div");el.id="mlshade";el.style.cssText="position:absolute;pointer-events:none;border-radius:50%;z-index:3";$("#mapbox").appendChild(el);}
  const on=E.on&&E.globe&&map;el.hidden=!on;if(!on)return;
  const c=map.getCenter(),p0=map.project(c),p1=map.project([c.lng,c.lat>0?c.lat-30:c.lat+30]),R=Math.hypot(p1.x-p0.x,p1.y-p0.y)/Math.sin(Math.PI/6)*(window.ML_SHK||1),r=map.getContainer().getBoundingClientRect(),m=$("#mapbox").getBoundingClientRect();
  el.style.left=(p0.x+r.left-m.left-R)+"px";el.style.top=(p0.y+r.top-m.top-R)+"px";el.style.width=el.style.height=2*R+"px";
  el.style.background=`radial-gradient(circle ${1.44*R}px at 38% 32%,rgba(255,255,255,.32) 0px,rgba(255,255,255,0) ${.792*R}px,rgba(0,0,0,.10) ${1.224*R}px,rgba(0,0,0,.28) ${1.44*R}px)`;
}

/* ---------- movimento nos dutos e rotas: barris, chamas e navios ---------- */
let FL=[],flowRaf=0,flowLast=0;
const flowOn=()=>g("lMove",true)&&!C.FXRM;
function mkFlow(Pp,S){
  FL=[];if(!flowOn())return;
  const add=(parts,kind,sp)=>parts.forEach(co=>{if(co.length<2)return;const cum=[0];let minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;
    co.forEach((q,i)=>{if(i)cum.push(cum[i-1]+Math.hypot(q[0]-co[i-1][0],q[1]-co[i-1][1]));minx=Math.min(minx,q[0]);maxx=Math.max(maxx,q[0]);miny=Math.min(miny,q[1]);maxy=Math.max(maxy,q[1]);});
    const tot=cum[cum.length-1];if(tot>0)FL.push({co,cum,tot,kind,sp,bb:[minx,miny,maxx,maxy],ph:(co[0][0]*7.3+co[0][1]*3.1)%1});});
  const rfc=refC();
  Pp.forEach(f=>{const p=f.properties;if(p.s!=="on"||p.op<.3)return;add(f.geometry.coordinates,p.c===rfc?"ref":p.c===oilC()?"oil":"gas",16);});
  S.forEach(f=>{const p=f.properties;if(p.op<.3)return;add([f.geometry.coordinates],p.c===rfc?"ship-ref":p.c===oilC()?"ship-oil":"ship-gas",26);});
  if(FL.length&&!flowRaf)flowRaf=requestAnimationFrame(flowFrame);
  if(!FL.length)map.getSource("flow")&&map.getSource("flow").setData(EMPTY);
}
function at(P,d){const c=P.cum;let lo=0,hi=c.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(c[m]<=d)lo=m;else hi=m;}
  const a=P.co[lo],b=P.co[hi],u=(d-c[lo])/((c[hi]-c[lo])||1),la=(a[1]+b[1])/2*Math.PI/180;
  return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,Math.atan2((b[0]-a[0])*Math.cos(la),b[1]-a[1])*180/Math.PI];}
function flowFrame(now){
  flowRaf=0;if(scrubbing)return;
  if(!E.on||!FL.length||!flowOn()){const sr=map&&map.getSource("flow");if(sr)sr.setData(EMPTY);return;}
  flowRaf=requestAnimationFrame(flowFrame);
  if(document.hidden||now-flowLast<45)return;flowLast=now;
  const z=map.getZoom(),dpp=360/(512*Math.pow(2,z)),shipSz=Math.min(0.92,Math.max(0.42,0.42+(z-1.5)*0.11)),b=map.getBounds(),w=b.getWest(),e=b.getEast(),so=b.getSouth(),no=b.getNorth(),t=now/1000,out=[],mg=3;
  const wrap=e-w>=360;
  FL.forEach(P=>{const q=P.bb;let sh=0;
    if(!wrap){
      const mid=(w+e)/2,cx=(q[0]+q[2])/2;sh=Math.round((mid-cx)/360)*360;if(q[2]+sh<w-mg||q[0]+sh>e+mg||q[3]<so-mg||q[1]>no-mg)return;}
    const sp=Math.max(96*dpp,P.tot/26),v=P.sp*dpp,off=((t*v+P.ph*sp)%sp),fade=22*dpp;
    for(let d=off,i=0;d<P.tot;d+=sp,i++){const f=at(P,d),op=Math.min(1,d/fade,(P.tot-d)/fade)*.95;if(op<=.02)continue;
      const dir=f[2]>=0?"r":"l",ic=P.kind==="oil"?"fl-barrel":P.kind==="ref"?"fl-ref":P.kind==="gas"?"fl-flame-"+(((t*3+i)|0)%2?"a":"b"):P.kind==="ship-oil"?"fl-ship-oil-"+dir:P.kind==="ship-ref"?"fl-ship-ref-"+dir:"fl-ship-gas-"+dir,rot=0;
      out.push({type:"Feature",geometry:{type:"Point",coordinates:[f[0]+sh,f[1]]},properties:{ic,rot,op,sz:P.kind[0]==="s"?shipSz:1.08}});}});
  map.getSource("flow").setData({type:"FeatureCollection",features:out});
}

function ptAtFrac(co,frac){let best=co[0],bl=-1;co.forEach(l=>{let t=0;for(let k=1;k<l.length;k++)t+=Math.hypot(l[k][0]-l[k-1][0],l[k][1]-l[k-1][1]);if(t>bl){bl=t;best=l;}});
  let h=bl*frac;for(let k=1;k<best.length;k++){const a=best[k-1],b=best[k],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d>=h&&d>0)return [a[0]+(b[0]-a[0])*h/d,a[1]+(b[1]-a[1])*h/d];h-=d;}return best[0];}
function placePipeLabels(items,seedPlaced){
  const placed=seedPlaced?seedPlaced.slice():[],out=[];
  const OPTS=[["bottom",[0,-.85],0,-17],["top",[0,.85],0,17],["top",[0,1.7],0,30],["bottom",[0,-1.7],0,-30],["left",[.9,0],48,0],["right",[-.9,0],-48,0]];
  const FRACS=[0.5,0.34,0.66,0.22,0.78,0.14,0.86];
  const overlapArea=(cx,cy,hw,hh)=>{let a=0;for(const b of placed){const dx=Math.min(cx+hw,b.cx+b.hw)-Math.max(cx-hw,b.cx-b.hw),dy=Math.min(cy+hh,b.cy+b.hh)-Math.max(cy-hh,b.cy-b.hh);if(dx>0&&dy>0)a+=dx*dy;}return a;};
  items.forEach(it=>{
    const hw=Math.max(36,it.nm.length*3.7+14),hh=13;
    let pick=null,bestA=Infinity;
    for(let oi=0;oi<OPTS.length;oi++){
      for(let fi=0;fi<FRACS.length;fi++){
        const c=ptAtFrac(it.co,FRACS[fi]);
        const pr=map?map.project(c):{x:c[0]*8,y:-c[1]*8};
        const cx=pr.x+OPTS[oi][2],cy=pr.y+OPTS[oi][3],ov=overlapArea(cx,cy,hw,hh);
        if(ov===0){pick={c,anc:OPTS[oi][0],off:OPTS[oi][1],cx,cy,hw,hh};bestA=0;break;}
        if(ov<bestA){bestA=ov;pick={c,anc:OPTS[oi][0],off:OPTS[oi][1],cx,cy,hw,hh};}
      }
      if(bestA===0)break;
    }
    if(pick){
      placed.push(pick);
      out.push(feat({type:"Point",coordinates:pick.c},{nm:it.nm,anc:pick.anc,off:pick.off}));
    }
  });
  return out;
}
let lastStudy=null;
function layoutStudyLabels(pinFeats,rivList,brList,basLabs){
  const placed=[],out=[];
  const prj=c=>map?map.project(c):{x:c[0]*8,y:-c[1]*8};
  const overlapArea=(cx,cy,hw,hh)=>{let a=0;for(const b of placed){const dx=Math.min(cx+hw,b.cx+b.hw)-Math.max(cx-hw,b.cx-b.hw),dy=Math.min(cy+hh,b.cy+b.hh)-Math.max(cy-hh,b.cy-b.hh);if(dx>0&&dy>0)a+=dx*dy;}return a;};
  (basLabs||[]).forEach(f=>{const p=prj(f.geometry.coordinates),n=f.properties.n||"";if(n)placed.push({cx:p.x,cy:p.y,hw:Math.max(30,n.length*4.2+8),hh:11});});
  pinFeats.forEach(f=>{
    const p=prj(f.geometry.coordinates),k=f.properties.k,t=f.properties.t||"";
    if(k==="m"||k==="pin"||k==="p"||k==="h"){const rad=f.properties.rf?22:14;placed.push({cx:p.x,cy:p.y,hw:rad,hh:rad});}
    else if(k==="c"&&t)placed.push({cx:p.x,cy:p.y,hw:Math.max(46,t.length*5.2),hh:16});
  });
  const PIN_OPTS=[
    ["left",[1.15,0],(hw,hh,r)=>[r+hw,0]],
    ["right",[-1.15,0],(hw,hh,r)=>[-r-hw,0]],
    ["bottom",[0,-1.15],(hw,hh,r)=>[0,-r-hh]],
    ["top",[0,1.15],(hw,hh,r)=>[0,r+hh]],
    ["bottom-left",[0.95,-0.95],(hw,hh,r)=>[r*0.85+hw,-r*0.85-hh]],
    ["top-left",[0.95,0.95],(hw,hh,r)=>[r*0.85+hw,r*0.85+hh]],
    ["bottom-right",[-0.95,-0.95],(hw,hh,r)=>[-r*0.85-hw,-r*0.85-hh]],
    ["top-right",[-0.95,0.95],(hw,hh,r)=>[-r*0.85-hw,r*0.85+hh]],
    ["bottom",[0,-2.35],(hw,hh,r)=>[0,-r*2-hh]],
    ["top",[0,2.35],(hw,hh,r)=>[0,r*2+hh]]
  ];
  pinFeats.forEach(f=>{
    const k=f.properties.k,t=f.properties.t||"";
    if(!t||k==="c"){out.push(f);return;}
    const isRef=!!f.properties.rf,mul=isRef?1.95:1.25,rad=isRef?24:16;
    const p=prj(f.geometry.coordinates),hw=Math.max(28,t.length*(k==="m"||k==="pin"?4.1:3.7)+14),hh=k==="m"||k==="pin"?13.5:12;
    let best=null,bestA=Infinity;
    for(const [anc,off0,fn] of PIN_OPTS){
      const off=[+(off0[0]*mul).toFixed(2),+(off0[1]*mul).toFixed(2)];
      const [dx,dy]=fn(hw,hh,rad),cx=p.x+dx,cy=p.y+dy,ov=overlapArea(cx,cy,hw,hh);
      if(ov===0){best={anc,off,cx,cy,hw,hh};break;}
      if(ov<bestA){bestA=ov;best={anc,off,cx,cy,hw,hh};}
    }
    placed.push({cx:best.cx,cy:best.cy,hw:best.hw,hh:best.hh});
    out.push(feat(f.geometry,{...f.properties,anc:best.anc,off:best.off}));
  });
  const LINE_OPTS=[["bottom",[0,-.75],0,-15],["top",[0,.75],0,15],["left",[.85,0],44,0],["right",[-.85,0],-44,0]];
  const FRACS=[0.5,0.34,0.66,0.22,0.78,0.14,0.86];
  const placeLine=(list,kind)=>{
    list.forEach(it=>{
      const t=glyph(it.n),hw=Math.max(32,t.length*3.8+14),hh=12.5;
      let best=null,bestA=Infinity;
      for(const fr of FRACS){
        const c=ptAtFrac([it.c],fr),p=prj(c);
        for(const [anc,off,dx,dy] of LINE_OPTS){
          const cx=p.x+dx,cy=p.y+dy,ov=overlapArea(cx,cy,hw,hh);
          if(ov===0){best={c,anc,off,cx,cy,hw,hh};break;}
          if(ov<bestA){bestA=ov;best={c,anc,off,cx,cy,hw,hh};}
        }
        if(bestA===0)break;
      }
      if(best){
        placed.push({cx:best.cx,cy:best.cy,hw:best.hw,hh:best.hh});
        out.push(feat(pt(best.c),{t,k:kind,anc:best.anc,off:best.off}));
      }
    });
  };
  placeLine(rivList,"riv");
  placeLine(brList,"br");
  return {feats:out,placed};
}
function relayoutStudy(){
  if(!map||!E.on||!lastStudy||!map.getSource("trp"))return;
  const lay=layoutStudyLabels(lastStudy.pins,lastStudy.rivs,lastStudy.brs,lastStudy.bl);
  setSrc("trp",lay.feats,trpSig(lay.feats));
  const ptlFeats=placePipeLabels(lastStudy.pt||[],lay.placed);
  setSrc("ptl",ptlFeats,ptlSig(ptlFeats));
}
/* ---------- dados do ano ---------- */
function refresh(){
  if(!map||!E.on||curY==null||!curP||(mode==="h"&&!HD[curP.key]))return;const Y=curY,Yp=Math.min(Y,2026),sel=C.getSel(),sD=sel&&sel.d,pin=C.getPin?C.getPin():null,sq=Math.sqrt(C.FZ());
  const oil=oilC(),rf=refC(),gas=gasC(),sea=col("--sea"),ge=col("--gasEdge");
  const po=g("lPo",true),pr2=g("lPr",true),pg=g("lPg",true),pl=g("lPlan",true);
  const F=[],Pp=[],PT=[],S=[],L=[],H=[],B=[],BL=[],CT=[],EX=[],V=[],PD=[],TR=trSets();
  const fsz=g("lFsz",false),showOps=g("lOps",true),lreg=g("lReg",false),names=g("lNames",true),lm=window.__atlasLabelMode||"auto";if(map.getLayer("grat"))map.setLayoutProperty("grat","visibility",g("lGrat",false)?"visible":"none");
  if(map.getLayer("fld-t")){
    const tfAll=["format",["get","n2"],{"text-font":["literal",FBOLD]},["get","ops"],{"text-font":["literal",FONT],"font-scale":.875}];
    const tfAuto=["step",["zoom"],["format",["get","n2"],{"text-font":["literal",FBOLD]}],4.8,tfAll];
    map.setLayoutProperty("fld-t","text-field",lm==="all"?tfAll:tfAuto);
  }
  (C.FIELDS||[]).forEach((d,i)=>{if(!d.c)return;const vis0=C.fieldVisible(d,Y),early=!vis0&&!!TR&&TR.F.has(d.n);if(!vis0&&!early)return;
    const ac=C.fieldActive(d),hl=ac&&C.hlOn(),s=sD===d,pr=C.producing(d,Y),b=C.fBoe(d,Yp),o=d.ops&&C.opAt(d.ops,Yp);
    const rg=lreg&&o&&o[3]&&C.REG[o[3]]?col(C.REG[o[3]].c):null,cl=rg||(d.t==="oil"?oil:gas),hollow=!pr;
    const tn=!TR||TR.F.has(d.n)||hl;V.push({d,k:"pt",c:d.c,col:d.t==="oil"?oil:gas,t:d.t});
    const r=(fsz&&pr?((b?2.6+.26*Math.sqrt(b):3)+(s||(TR&&tn)?2:0)):(s||(TR&&tn)?7.5:5))*sq;
    const showName=names&&lm!=="off"||(s||!!(TR&&tn&&TR.F.has(d.n)));
    const opsTxt=showName&&showOps&&lm!=="min"&&lm!=="off"&&o?"\n"+o[2].split(" (")[0]:"";
    F.push(feat({type:"Point",coordinates:d.c},{i,n:d.n,n2:showName?shortMapName(d.n)+(d.st==="und"?" (não desenvolvido)":d.st==="dev"?" (previsto)":""):"",ops:opsTxt,
      r,fill:hollow?sea:cl,stk:hollow?cl:(d.t==="gas"?ge:sea),op:(ac?1:.15)*(tn?1:.1),to:tn?1:.1,tg:TR&&tn?1:0,sel:s?1:0,fo:fsz?.82:1,hl:hl?1:0,z:fsz&&pr?-b:0,
      // prioridade do nome quando há sobreposição: maior produção no ano (supergigantes do Golfo sempre à frente)
      tk:/^(Ghawar|Burgan|North Field|South Pars|Safaniya|Rumaila|Ahvaz|Kirkuk|Zakum)( \(|$)/.test(d.n)?-1e7-b:-b,
      tp:d.n+(d.st==="und"?" · não desenvolvido":d.st==="dev"?` · previsto ≈${d.y}`:(early&&!(d.y<=Y)?` · ainda sem produção (início ≈${d.y||"indefinido"})`:` · produção desde ${d.e?"≈":""}${d.y}`))+(pr&&C.fprodTxt(d,Y)?` · ${Yp}: ${C.fprodTxt(d,Y)}`:"")}));});
  const visPipes=new Set(),visSea=new Set();
  (C.PIPES||[]).forEach((d,i)=>{if(!d.L)return;let s=C.pipeStatus(d,Y);const early=s==="hide"&&!!TR&&TR.P.has(d.n)&&!(d.yHide&&Y>=d.yHide);if(early)s="plan";if(s==="hide"||!(d.t==="ref"?pr2:d.t==="oil"?po:pg))return;
    const se=sD===d,fl=C.flowAt&&C.flowAt(d,Math.min(Y,2026)),hasFlow=!!(fl&&fl.v>=0.5);
    if(s==="on"?!g("lPip",true):!(pl||se||early||(s==="dead"&&hasFlow&&g("lPip",true))))return;
    visPipes.add(d.n);
    const ac=C.activeBy(d.ops),hl=ac&&C.hlOn(),fw=C.flowWidth(d,Y),tn=!TR||TR.P.has(d.n)||hl,w0=(s==="dead"?Math.max(fw??0,3.4):(fw??2.2))+(se?2.3:0),w=TR&&tn?Math.max(w0,4.0):w0,t=C.flowText(d,Y),co=C.pL(d).map(unw);
    const nm=g("lPname",false)&&tn?glyph(d.n.replace(/ \(.*\)$/,"")):"";if((nm&&TR)||(!TR&&se))PT.push({co,nm:glyph(d.n.replace(/ \(.*\)$/,""))});
    const pc=d.t==="ref"?rf:d.t==="oil"?oil:gas;
    const opBase=(s==="on"?((se||(TR&&tn))?.94:.74):s==="plan"?.85:.7);
    const ft=feat({type:"MultiLineString",coordinates:co},{i,n:d.n,nm:TR?"":nm,s,w,c:pc,off:d.off||0,op:opBase*(ac?1:.12)*(tn?1:.1),sel:se?1:0,hl:hl?1:0,tg:TR&&tn?1:0,
      tp:d.n+(early?` · ainda não em operação (desde ${d.y||d.yp||"data indefinida"})`:"")+(t?` · ${Math.min(Y,2026)}: ${t}`:"")});
    V.push({d,k:"ln",co,col:pc});
    (drawSet.has(d)?PD:Pp).push(ft);});
  const on=g("lSea",true),po2=g("pOil",true),pg2=g("pGas",true),prS=g("pRef",true),seaSel=!!(sD&&(C.SEA||[]).includes(sD));
  (C.SEA||[]).forEach((d,i)=>{const yEnd=d.y1??d.yEnd;if(!d.L||!on||!(d.t==="ref"?prS:d.t==="oil"?po2:pg2)||!(Y>=d.y&&(yEnd==null||Y<=yEnd)))return;const se=sD===d;
    visSea.add(d.n);
    const sc=d.t==="ref"?rf:d.t==="oil"?oil:gas;
    const tn=!TR||TR.Sr.has(d.n);if((TR&&tn&&TR.Sr.has(d.n))||(!TR&&se))PT.push({co:[unw(d.L)],nm:glyph(d.n.replace(/ \(.*\)$/,""))});S.push(feat({type:"LineString",coordinates:unw(d.L)},{i,n:d.n,t:d.t||"oil",off:d.off||0,w:se?3.6:(TR&&tn?3.2:1.9),op:(se?.98:(seaSel?.18:(TR&&tn?.92:.72)))*(tn?1:.12),tg:TR&&tn?1:0,c:sc,sel:se?1:0,tp:d.n+" · clique para detalhes"}));});
  (C.LNG||[]).forEach((d,i)=>{if(!d.c||!on||!pg2)return;const lEarly=!(d.st==="plan"?Y>=2026&&g("lPlan",true):Y>=d.y);if(lEarly&&!(TR&&TR.Lg.has(d.n)))return;
    const tn=!TR||TR.Lg.has(d.n),se=sD===d,showN=(g("lHubN",true)&&lm!=="off")||se||!!(TR&&TR.Lg.has(d.n));L.push(feat({type:"Point",coordinates:d.c},{i,n:d.n,pl:d.st==="plan"||lEarly?1:0,pri:PRI_LNG.has(d.n)?1:0,lm,nm:showN?shortMapName(d.n):"",op:tn?1:.1,tg:TR&&tn?1:0,sel:se?1:0,tp:d.n+" · "+d.k+(lEarly?" · ainda não em operação":"")+(d.y?" · desde "+d.y:" · previsto")}));});
  if(g("lHub",true))(C.HUBS||[]).forEach((d,i)=>{const inTr=!!(TR&&TR.Hs.has(d.n)),isSel=sD===d;const hEarly=!(d.y<=Y);if(!d.c||(hEarly&&!inTr))return;if(d.yEnd!=null&&Y>d.yEnd&&!inTr&&!isSel)return;if((d.pipes||d.sea)&&!inTr&&!isSel){const okP=d.pipes&&d.pipes.some(n=>visPipes.has(n));const okS=d.sea&&d.sea.some(n=>visSea.has(n));if(!okP&&!okS)return;}const hubOn=d.t==="oil"?po2:d.t==="gas"?pg2:d.t==="ref"?prS:(po2||pg2);if(!hubOn)return;const tn=!TR||TR.Hs.has(d.n),showN=(g("lHubN",true)&&lm!=="off")||isSel||inTr;V.push({d,k:"pt",c:d.c,col:d.t==="oil"?oil:d.t==="gas"?gas:col("--verde"),t:d.t});H.push(feat({type:"Point",coordinates:d.c},{i,n:d.n,rf:/^Refin|GTL/i.test(d.k)?1:0,pri:PRI_HUBS.has(d.n)?1:0,lm,nm:showN?shortMapName(d.n):"",op:tn?1:.1,tg:TR&&TR.Hs.has(d.n)?1:0,sel:isSel?1:0,k:d.t==="oil"?"oil":d.t==="gas"?"gas":"ink",tp:d.n+" · "+d.k}));});
  if(g("lBas",true)){const o=(+($("#bOp")||{}).value||45)*.4/100,bl=false;
    const hasBs=!!(TR&&TR.Bs&&TR.Bs.size>0);
    (C.BASINS||[]).forEach((d,i)=>{if(!d.g||!C.basOn(d,Y))return;const s=sD===d,cl=col(C.basCol(d));
      const hlB=!!(TR&&TR.Bs.has(d.n));
      const op=TR?(hlB?Math.max(.4,o):hasBs?.08:Math.max(.16,o*.8)):s?Math.min(.6,o+.14):o;
      const lw=s?2.4:hlB?1.8:TR?(hasBs?.8:1.25):bl?1.5:.8;
      const lo=s||hlB||bl?1:.5;
      V.push({d,k:"pg",g:d.g,col:cl,grp:d.grp});
      B.push(feat(d.g,{i,n:d.n,col:cl,op,lw,lo,tg:hlB?1:0,sel:s?1:0,tp:d.n}));
      if(d.l&&(!TR||hlB||!hasBs))BL.push(feat({type:"Point",coordinates:d.l},{n:d.n,col:cl}));});}
  // Polígono do Pré-Sal (visível a partir de 2006 quando ligado)
  const presalOn=Yp>=2006&&g("lPresal",false)&&!!C.PRESAL_POLY;
  vis(["presal-f","presal-l","presal-t"],presalOn);
  const cm=($("#lCity")||{}).value||"off";
  if(cm!=="off")(C.CITIES||[]).forEach(d=>{if(!(d.f<=Y&&(cm==="all"||d.t===1)))return;let n=d.n;for(const [y,nm] of (d.h||[]))if(y<=Y)n=nm;else break;if(d.h&&d.h.length&&Y<d.h[0][0])n=d.h[0][0]===d.f?d.h[0][1]:n;
    CT.push(feat({type:"Point",coordinates:d.c},{n,t:d.t}));});
  (C.EXP||[]).forEach((d,i)=>{if(!d.c||!C.expVisible||!C.expVisible(d))return;V.push({d,k:"pt",c:d.c,col:col("--verde")});EX.push(feat({type:"Point",coordinates:d.c},{i,n:d.n,t:(names&&lm!=="off")?glyph(d.n+" · "+d.y):"",op:TR?.1:1,sel:sD===d?1:0,tp:d.n+" · "+d.y}));});
  const LC=labCtx(Yp,TR);
  {const ro=g("lRelOnly",false)&&mode!=="h"?roSet(Yp):null;
   if(ro){LC.only=new Set();RO.byName.forEach((i,n)=>{if(ro.has(i))LC.only.add(n);});}
   roApply(Yp,ro);}
  if(mode==="h"){const dh=curP&&HD[curP.key];if(dh){LABS=mkLabs(curP,dh,Yp);const dec=decor(fc(LABS),LC);setSrcFC("h-lab",dec,labSig(dec,curP.key));}}
  else{LABS=CL.features;const dec=decor(CL,LC);setSrcFC("clab",dec,labSig(dec,"now"));}
  const rivList=((TR&&TR.h&&TR.h.r)||[]).map(k=>RIVERS[k]).filter(Boolean);
  const brList=((TR&&TR.h&&TR.h.br)||[]).map(k=>BORDERS[k]).filter(Boolean);
  const pinFeats=pins(TR,sel,pin,Y);
  lastStudy=(TR||pinFeats.length||rivList.length||brList.length||PT.length)?{pins:pinFeats,rivs:rivList,brs:brList,pt:PT,bl:BL}:null;
  const lay=layoutStudyLabels(pinFeats,rivList,brList,BL);
  const relFeats=relPolys(Y,Yp);
  setSrc("tv",LC.tv,LC.tv.map(f=>f.geometry.coordinates[0]+","+f.geometry.coordinates[1]+","+f.properties.txt+","+f.properties.tz).join(";"));
  setSrc("rel",relFeats,(curP&&curP.base||"")+"|"+relFeats.map(f=>f.properties.tp+":"+f.properties.n).join(";"));
  setSrc("exp",EX,EX.map(f=>{const p=f.properties;return p.i+","+p.t+","+p.op+","+p.sel;}).join(";"));
  setSrc("trp",lay.feats,trpSig(lay.feats));
  PDl=PD;drawFrame();
  const BM=((TR&&TR.h&&TR.h.boom)||[]).map(z=>feat(pt([z[0],z[1]]),{t:glyph(z[2]||"")}));
  const RV=rivList.map(rv=>feat({type:"LineString",coordinates:rv.c},{n:glyph(rv.n)}));
  const BR=brList.map(br=>feat({type:"LineString",coordinates:br.c},{n:glyph(br.n)}));
  const ptlFeats=placePipeLabels(PT,lay.placed);
  setSrc("fields",F,F.map(f=>{const p=f.properties;return p.i+","+p.r.toFixed(2)+","+p.fill+","+p.stk+","+p.op+","+p.to+","+p.tg+","+p.sel+","+p.fo+","+p.hl+","+p.z+","+p.n2+","+p.ops+","+p.tp;}).join(";"));
  setSrc("pipes",Pp,Pp.map(f=>{const p=f.properties;return p.i+","+p.s+","+p.w+","+p.c+","+p.op+","+p.sel+","+p.hl+","+p.tg+","+p.nm+","+p.tp;}).join(";"));
  setSrc("ptl",ptlFeats,ptlSig(ptlFeats));

  {const on=g("lPlat",false),o2=g("pOil",true),g2=g("pGas",true),dim=TR?.25:1;
   const PF=!on?[]:(C.PLATS||[]).filter(p=>Y>=p.y).map(p=>feat(pt(p.c),{n:p.n,tp:`${p.n} · ${p.tp} · ${p.f} · ${p.op} · desde ${p.y} · lâmina d'água ${p.la} m`}));
   const EF=!on||TR?[]:(C.ESC||[]).filter(e=>(e.t==="oil"?o2:g2)&&Y>=(e.y??2025)).map(e=>feat({type:"LineString",coordinates:e.L},{c:e.t==="oil"?oil:gas}));
   setSrc("plat",PF,"p"+PF.length+"|"+dim);setSrc("esc",EF,"e"+EF.length+"|"+oil+gas+o2+g2);}
  setSrc("sea",S,S.map(f=>{const p=f.properties;return p.i+","+p.w+","+p.op+","+p.tg+","+p.c+","+p.sel;}).join(";"));
  setSrc("lng",L,L.map(f=>{const p=f.properties;return p.i+","+p.pl+","+p.op+","+p.tg+","+p.sel+","+p.pri+","+p.lm+","+p.nm;}).join(";"));
  setSrc("hubs",H,H.map(f=>{const p=f.properties;return p.i+","+p.rf+","+p.op+","+p.tg+","+p.sel+","+p.k+","+p.pri+","+p.lm+","+p.nm;}).join(";"));
  setSrc("bas",B,B.map(f=>{const p=f.properties;return p.i+","+p.col+","+p.op+","+p.lw+","+p.lo+","+p.tg+","+p.sel;}).join(";"));
  setSrc("basl",BL,BL.map(f=>f.properties.n+","+f.properties.col).join(";"));
  {const SB=typeof SUBBAS!=="undefined"?SUBBAS:{},SL=[],SN=[];
   if(g("lBas",true))(C.BASINS||[]).forEach(d=>{const sb=SB[d.n];if(!sb||!d.g||!C.basOn(d,Y))return;const cl=col(C.basCol(d));
    sb.L.forEach(l=>SL.push(feat({type:"LineString",coordinates:l},{col:cl})));sb.n.forEach(x=>SN.push(feat({type:"Point",coordinates:x.l},{n:x.n,col:cl})));});
   setSrc("subbas",SL,SL.length+","+(SL[0]?SL[0].properties.col:""));setSrc("subbasl",SN,SN.map(f=>f.properties.n+","+f.properties.col).join(";"));}
  {const ant=(typeof TRL!=="undefined"&&TRL&&TRL.T.s[TRL.i]||{}).ant||"",vis=(typeof AREAS!=="undefined"?AREAS:[]).filter(a=>a.g==="ant"?a.n===ant:a.g==="povo"?!ant&&g("lPovos",false):g("lHist",true)&&Y>=a.de&&Y<=a.ate);
   const sig=vis.map(a=>a.n).join("|");
   setSrc("ovl",vis.map(a=>feat(a.geo,{col:a.c,op:a.g==="povo"?.3:.2})),sig);
   setSrc("ovll",vis.map(a=>feat(pt(a.l),{n:a.n})),sig);}
  setSrc("rivers",RV,RV.map(f=>f.properties.n).join(";"));
  setSrc("trb",BR,BR.map(f=>f.properties.n).join(";"));
  setSrc("cities",CT,CT.map(f=>f.properties.n+","+f.properties.t).join(";"));
  setSrc("boom",BM,BM.map(f=>f.geometry.coordinates[0]+","+f.geometry.coordinates[1]+","+f.properties.t).join(";"));
  pulseFlags={
    trp:lay.feats.some(f=>f.properties.k==="m"||f.properties.k==="pin"),
    fld:F.some(f=>f.properties.tg===1||f.properties.sel===1),
    lng:L.some(f=>f.properties.tg===1||f.properties.sel===1),
    hub:H.some(f=>f.properties.tg===1||f.properties.sel===1),
    exp:EX.some(f=>f.properties.sel===1),
    pipe:Pp.some(f=>(f.properties.tg===1&&f.properties.s==="on")||f.properties.sel===1),
    sea:S.some(f=>f.properties.tg===1||f.properties.sel===1),
    bas:B.some(f=>f.properties.tg===1||f.properties.sel===1),
    boom:BM.length>0
  };
  lastV=V;lastPp=Pp;lastS=S;lastPulse=!!(TR||sD||pin||BM.length);
  E.apply();
  if(scrubbing){
    if(flowRaf){cancelAnimationFrame(flowRaf);flowRaf=0;}
    if(pulseRaf){cancelAnimationFrame(pulseRaf);pulseRaf=0;}
    return;
  }
  mkFlow(Pp,S);
  if(fxPrev&&fxY!=null&&fxY!==Y&&!C.FXRM){const neu=V.filter(x=>!fxPrev.has(x.d));if(neu.length)fxStart(neu);}
  fxPrev=new Set(V.map(x=>x.d));fxY=Y;
  pulse(lastPulse);
}
E.setScrubbing=function(on){
  const next=!!on;
  if(next===scrubbing)return;
  scrubbing=next;
  if(scrubbing){
    if(flowRaf){cancelAnimationFrame(flowRaf);flowRaf=0;}
    if(pulseRaf){cancelAnimationFrame(pulseRaf);pulseRaf=0;}
    return;
  }
  if(map&&E.on&&curY!=null){
    if(fxPrev&&fxY!=null&&fxY!==curY&&!C.FXRM){const neu=lastV.filter(x=>!fxPrev.has(x.d));if(neu.length)fxStart(neu);}
    fxPrev=new Set(lastV.map(x=>x.d));fxY=curY;
    mkFlow(lastPp,lastS);
    pulse(lastPulse);
  }
};
/* ---------- base do mapa: plano | relevo | noturno ---------- */
const store={get:k=>{try{return localStorage.getItem(k);}catch(_){return null;}},set:(k,v)=>{try{localStorage.setItem(k,v);}catch(_){}}};
let maskDone=false,prevThemeBeforeNight=null,inBase=false;
function applyBase(){
  if(!map||!map.getLayer("relief"))return;
  const AT=window.AtlasTopo,needMask=baseMode==="relief"||mode==="h";
  if(needMask&&!maskDone){maskDone=true;fetchJson(SHARED+"sea_mask.json").then(g=>{if(map&&map.getSource("seamask"))map.getSource("seamask").setData(feat(g,{}));}).catch(()=>{maskDone=false;});}
  const tp=AT?AT.apply(map,{baseMode,mode,topoAmt,dark:isDarkPage(),on:E.on,focusLayer:"br-f"}):{tp:false,anyT:false};
  vis(["relief"],baseMode==="relief");vis(["seamask"],needMask&&!tp.tp);vis(["pipe-nl","fld-nl"],night());
  const set=(l,p,v)=>map.getLayer(l)&&map.setPaintProperty(l,p,v);
  if(!AT){set("ctry-f","fill-opacity",1);set("h-mask","fill-opacity",1);set("ctry-l","line-opacity",1);}
  set("seamask","fill-opacity",1);set("br-l","line-opacity",.9);
  set("relief","hillshade-exaggeration",relAmt);
}
function relRow(){if(window.AtlasTopo)window.AtlasTopo.syncSlider(baseMode,relAmt,topoAmt);else{const r=$("#mlRelRow");if(r)r.hidden=baseMode!=="relief";}}
function setBase(m){
  const prev=baseMode;baseMode=m;store.set("atlasOMMLBase",m);relRow();
  inBase=true;
  try{
    if(m==="night"){
      if(!isDarkPage()){prevThemeBeforeNight=document.documentElement.getAttribute("data-theme")||"light";if(typeof window.__setAtlasTheme==="function")window.__setAtlasTheme("dark",true);}
    }else if(prev==="night"&&prevThemeBeforeNight){
      const pt0=prevThemeBeforeNight;prevThemeBeforeNight=null;
      if(typeof window.__setAtlasTheme==="function")window.__setAtlasTheme(pt0,true);
    }
    cc.clear();if(map){restyle();refresh();applyBase();map.triggerRepaint();}
  }finally{inBase=false;}
  const s=$("#mlBaseSel");if(s)s.value=m;
}
E.clearNight=function(){if(baseMode==="night"){prevThemeBeforeNight=null;baseMode="flat";store.set("atlasOMMLBase","flat");const s=$("#mlBaseSel");if(s)s.value="flat";relRow();cc.clear();if(map){restyle();refresh();applyBase();map.triggerRepaint();}}};
/* ---------- opções do menu "Mapa" (nomes) ---------- */
const ALW=["Brasil"];
const vis=(ids,on)=>ids.forEach(i=>map.getLayer(i)&&map.setLayoutProperty(i,"visibility",on?"visible":"none"));
E.apply=function(){
  if(!map||curY==null)return;const hist=mode==="h",cl=g("lCtry",true),hv=cl&&g("lCtryHov",false);
  const ant=!!(typeof TRL!=="undefined"&&TRL&&(TRL.T.s[TRL.i]||{}).ant),tpFull=baseMode==="topo";if(map.getLayer("ovl-t"))map.setLayoutProperty("ovl-t","text-allow-overlap",ant);
  const main=hist?"h-lab":"c-lab",hov=hist?"h-hov":"c-hov",nm=["!",["has","emp"]],alw=["any",["in",["get","n"],["literal",ALW]],["==",["get","tr"],1]];
  vis(hist?["c-lab","c-hov"]:["h-lab","h-hov"],false);vis([main],cl&&!ant&&!tpFull);vis([hov],hv&&!ant&&!tpFull);vis(["h-emp-t"],hist&&cl&&!tpFull);vis(["c-br"],!hist&&cl&&!tpFull);vis(["c-tv"],!tpFull);vis(["sea-n0","sea-n1","sea-n2"],cl);
  map.setFilter(main,hist?(hv?["all",nm,alw]:nm):(hv?alw:null));if(!hv)hovN="";map.setFilter(hov,hovN?["==",["get","n"],hovN]:NONE);
  vis(["cit-c","cit-t"],!ant&&($("#lCity")||{}).value!=="off");
};
function hoverLab(pt0){
  if(hovRaf||!E.on||!(g("lCtry",true)&&g("lCtryHov",false)))return;
  hovRaf=requestAnimationFrame(()=>{hovRaf=0;const Fe=LABS;let best="",bd=90*90;
    Fe.forEach(f=>{if(f.properties.emp||ALW.includes(f.properties.n))return;const q=map.project(f.geometry.coordinates),d=(q.x-pt0.x)**2+(q.y-pt0.y)**2;if(d<bd){bd=d;best=f.properties.n;}});
    if(best!==hovN){hovN=best;map.setFilter(mode==="h"?"h-hov":"c-hov",best?["==",["get","n"],best]:NONE);}});
}

/* ---------- interação ---------- */
function labRel(nm){const Yp=Math.min(curY,2026),k=C.tNorm(nm);let o=null;(C.REL||[]).forEach(r=>{if(Yp>=r[2]&&Yp<=r[3]&&r[0].some(n=>C.tNorm(n)===k))o={tp:r[1],n:r[4],t:r[5],a:r[2],b:r[3],names:r[0]};});return o;}
function pick(pt0){
  const ls=pickL.map(x=>x[0]).filter(l=>map.getLayer(l)),r=map.queryRenderedFeatures([[pt0.x-7,pt0.y-7],[pt0.x+7,pt0.y+7]],{layers:ls});
  for(const [L,k] of pickL){const f=r.find(x=>x.layer.id===L);if(f)return {k,d:KIND[k]()[f.properties.i],f};}
  const ll=["c-lab","h-lab"].filter(l=>map.getLayer(l)&&map.getLayoutProperty(l,"visibility")!=="none"),lr=ll.length?map.queryRenderedFeatures([[pt0.x-6,pt0.y-6],[pt0.x+6,pt0.y+6]],{layers:ll}).find(x=>x.properties.rl>0):null;
  if(lr){const nm=lr.properties.n,rel=labRel(nm);if(rel)return {k:"r",d:{c:nm,r:rel},f:{properties:{tp:lr.properties.rt}}};}
  return null;
}
function wire(){
  map.on("click",e=>{const p=pick(e.point);if(p&&p.d)C.select({k:p.k,d:p.d});else if(C.getSel())C.closeInfo();});
  map.on("mousemove",e=>{hoverLab(e.point);const p=pick(e.point);map.getCanvas().style.cursor=p?"pointer":"";
    if(p&&p.f.properties.tp)C.tip(e.originalEvent,p.f.properties.tp);else C.untip();});
  map.on("mouseout",()=>{C.untip();if(hovN){hovN="";E.apply();}});
  const mp=$("#mapPanel");if(mp)mp.addEventListener("change",e=>{if(!E.on)return;const id=e.target&&e.target.id;if(id==="mlBaseSel"||id==="mlRelAmt"||id==="proj"||id==="bd")return;refresh();});
  const ci=$("#lCity");if(ci)ci.addEventListener("change",()=>{if(E.on)refresh();});
}

/* ---------- modos: atual e histórico (base mundial) ---------- */
async function go(y){
  reqY=y;
  if(C.borderMode()==="hist"&&!FR){try{await loadFR();}catch(err){console.warn("[ml] fronteiras.json:",err);}if(reqY!==y||!map)return;}
  const P=period(y),hist=P.hist,chg=!curP||curP.key!==P.key,init=curY==null;
  try{
    if(chg){
      if(hist){const d=await histData(P);if(reqY!==y||!map)return;
        map.getSource("emp").setData(d.emp);map.getSource("empl").setData(d.empl);map.getSource("htribal").setData(d.tribal||EMPTY);map.getSource("hinner").setData(d.inner);map.getSource("hbase").setData(d.base||EMPTY);}
      curP=P;mode=hist?"h":"now";fxY=null;
    }
    if(reqY!==y||!map)return;
    curY=y;
    if(chg||init){
      vis(["ctry-l"],!hist||!P.base);vis(["br-f","br-l"],!hist);vis(["h-emp","h-empl","h-tribal"],hist);vis(["h-mask"],false);vis(["h-base","h-coast"],hist&&!!P.base);vis(["h-inner"],false);
      applyBase();
      if(hist)scheduleHistPreload();
    }
    refresh();
  }catch(err){console.warn("[ml] go("+y+"):",err);}
}
E.year=function(y){if(!map||!E.on)return;go(y);};
E.sync=()=>refresh();

function ui(on){
  $("#map").style.visibility=on?"hidden":"";
  const h=$("#hint3d");if(h)h.hidden=true;
  $("#mlmap").hidden=!on;const mb=$("#mlBase");if(mb)mb.hidden=!on;if(!on){const sh=$("#mlshade");if(sh)sh.hidden=true;if(window.AtlasTopo)window.AtlasTopo.hideUI();}
  document.querySelectorAll("#engSeg button").forEach(b=>b.classList.toggle("on",b.dataset.en===(on?"ml":"d3")));
  const ps=$("#proj");if(ps)ps.value=E.globe?"ortho":"mercator";
  const pq=$("#projQ");if(pq){pq.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.pj===(E.globe?"ortho":"mercator")));}
}
E.start=async function(){
  if(E.on||busy)return;busy=true;
  const box=$("#mapbox");let el=$("#mlmap");
  if(!el){el=document.createElement("div");el.id="mlmap";el.hidden=true;box.insertBefore(el,$("#tip"));}
  const errEl=$("#mlErr");if(errEl)errEl.remove();
  $("#lod").hidden=false;$("#lod").textContent="Carregando o MapLibre…";
  try{
    await loadLib();await loadFonts();await loadTopo();if(window.AtlasTopo)window.AtlasTopo.ensureUI();if(!glyphProto.done){glyphProto();glyphProto.done=1;}
    if(!map){
      if(!wtopo)wtopo=C.WT||await fetchJson(SHARED+"world_hi.json");
      const m=new maplibregl.Map({container:"mlmap",style:{version:8,glyphs:GLYPHS,sources:{},layers:[{id:"sea",type:"background",paint:{"background-color":col("--sea")}}]},bounds:MERC_DEF,fitBoundsOptions:{padding:8},minZoom:.6,maxZoom:14,attributionControl:false,renderWorldCopies:true});
      try{
        m.on("error",e=>{console.warn("[ml]",(e&&e.error&&e.error.message||String(e)).slice(0,220));});
        await new Promise((ok,no)=>{let done=false;const t=setTimeout(()=>{if(!done){done=true;no(new Error("Tempo esgotado ao iniciar o mapa WebGL."));}},12000);
          m.once("load",()=>{if(!done){done=true;clearTimeout(t);ok();}});
          m.once("webglcontextlost",()=>{if(!done){done=true;clearTimeout(t);no(new Error("Contexto WebGL perdido."));}});
        });
        map=window.__mlMap=m;
        STY.push(["sea",{"background-color":()=>col("--sea")}]);
        icons();addLayers();fzApply();
        map.getSource("ctry").setData(topojson.feature(wtopo,wtopo.objects.countries));map.getSource("ctryl").setData(lines(topojson.mesh(wtopo,wtopo.objects.countries)));map.getSource("hcoast").setData(lines(topojson.mesh(wtopo,wtopo.objects.countries,(x,y)=>x===y)));
        map.getSource("grat").setData(d3.geoGraticule().step([10,10])());
        {const iso=x=>String(x.id).padStart(3,"0"),all=topojson.feature(wtopo,{type:"GeometryCollection",geometries:wtopo.objects.countries.geometries.filter(x=>PAISES.some(p=>p.iso===iso(x)))}).features,main=FOCO?FOCO_ISO[0]:"682";
         const bg=all.filter(x=>isFoco(x.id));
         const br=fc(all.map(f=>feat(f.geometry,{m:iso(f)===main?1:0})));map.getSource("br").setData(br);map.getSource("br-l").setData(fc(bg.map(f=>feat(lines(rings(f.geometry)),{}))));}
        {const setUf=uf=>{if(uf&&map&&map.getSource("br-uf"))map.getSource("br-uf").setData(feat(lines(uf),{}));};
         if(C.BR_STATES)setUf(C.BR_STATES);
         }
        if(C.PRESAL_POLY){
          map.getSource("presal").setData(feat(C.PRESAL_POLY,{n:"Polígono do Pré-Sal"}));
          // rótulo no setor sul, abaixo dos campos de Bacalhau e Merluza, para não disputar espaço
          const c0=[-44.6,-26.3];
          if(c0&&isFinite(c0[0])&&isFinite(c0[1]))map.getSource("presallab").setData(feat(pt(c0),{n:"Polígono do Pré-Sal"}));
        }
        CL=fc((C.COUNTRIES||[]).filter(d=>d[0]!==FOCO_NOME).map(d=>feat({type:"Point",coordinates:d[1]},{n:d[0],s:d[2]||1})));map.getSource("clab").setData(CL);
        if(FOCO)map.getSource("ctrlab").setData(feat({type:"Point",coordinates:[FCTR[0],FCTR[1]]},{n:FOCO_NOME}));
        map.getSource("seal").setData(fc(SEAN.map(d=>feat({type:"Point",coordinates:[d[1],d[2]]},{n:d[0],t:d[3]}))));
        wire();map.on("render",shade);map.on("moveend",relayoutStudy);map.keyboard.disable();midDrag();
        if(PERSIST_UI&&store.get("atlasOMProj")==="ortho"){try{map.setProjection({type:"globe"});E.globe=true;}catch(_){E.globe=false;}}
        {const sv=PERSIST_UI?store.get("atlasOMMLBase"):null;if(["flat","relief","topo-relief","topo","night"].includes(sv))baseMode=sv;const ra=PERSIST_UI?+store.get("atlasOMMLRel"):null;if(PERSIST_UI&&ra>=0&&ra<=100&&store.get("atlasOMMLRel")!=null)relAmt=ra/100;
         const bs=$("#mlBaseSel"),rr=$("#mlRelAmt"),rv=$("#mlRelV");
         if(bs){bs.value=baseMode;bs.addEventListener("change",()=>setBase(bs.value));}
         relRow();
         if(rr){rr.value=Math.round(relAmt*100);if(rv)rv.textContent=Math.round(relAmt*100)+"%";
          rr.addEventListener("input",()=>{if(window.AtlasTopo&&window.AtlasTopo.isTopo(baseMode)){topoAmt=rr.value/100;store.set("atlasOMMLTopo",rr.value);}else{relAmt=rr.value/100;store.set("atlasOMMLRel",rr.value);}if(rv)rv.textContent=rr.value+"%";applyBase();});}
}
        new MutationObserver(()=>{if(E.on&&!inBase){cc.clear();restyle();refresh();applyBase();}}).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme","class"]});
        matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{if(E.on){cc.clear();restyle();refresh();applyBase();}});
      }catch(initErr){try{m.remove();}catch(_){}map=window.__mlMap=null;STY=[];srcSig.clear();throw initErr;}
    }
    const first=!E.shown;E.on=true;curY=null;reqY=null;curP=null;mode="now";srcSig.clear();ui(true);map.resize();if(first){E.shown=true;holdBrazil();}cc.clear();restyle();E.year(C.getYear());applyBase();
  }catch(err){console.error(err);E.on=false;$("#mlmap")&&($("#mlmap").hidden=true);ui(false);
    const p=document.createElement("div");p.id="mlErr";p.className="panel";p.style.cssText="left:12px;bottom:14px;top:auto;right:auto;transform:none;max-width:340px;padding:8px 28px 8px 12px;font-size:12px;z-index:10";
    p.innerHTML='<button type="button" aria-label="Fechar aviso" style="position:absolute;top:4px;right:6px;border:0;background:none;color:var(--mute);font-size:16px;line-height:1;cursor:pointer;padding:2px 4px" onclick="this.parentNode.remove()">×</button><b>Mapa vetorial simplificado</b><p style="margin:3px 0 0;color:var(--mute)">WebGL indisponível neste navegador.</p>';
    box.appendChild(p);}
  $("#lod").hidden=true;busy=false;
};
E.stop=function(){if(!E.on)return;E.on=false;C.untip();ui(false);const m=$("#map");if(m)m.style.visibility="";};
function safePad(p){
  const el=$("#mapbox"),cw=(el&&el.clientWidth)||window.innerWidth||800,ch=(el&&el.clientHeight)||window.innerHeight||600;
  let {top=0,bottom=0,left=0,right=0}=p||{};
  const maxX=Math.max(0,cw-120),maxY=Math.max(0,ch-120);
  if(left+right>maxX&&left+right>0){const s=maxX/(left+right);left=Math.floor(left*s);right=Math.floor(right*s);}
  if(top+bottom>maxY&&top+bottom>0){const s=maxY/(top+bottom);top=Math.floor(top*s);bottom=Math.floor(bottom*s);}
  return {top,bottom,left,right};
}
E.fly=function(b){if(!map)return;E.free&&E.free();const wp=ws3Pad();map.fitBounds(b,{padding:fitPad(safePad({top:14,bottom:14,left:wp.left+14,right:wp.right+14})),duration:1200,essential:false});};

/* ---------- controles ---------- */
const ease=t=>1-Math.pow(1-t,3),STEP=Math.log2(1.6);
const zb=d=>map.easeTo({zoom:map.getZoom()+d,duration:220,easing:ease});
function centerBrazil(dur){
  if(!map)return;
  const wp=ws3Pad(),pad=safePad({top:44,bottom:44,left:wp.left+14,right:wp.right+14});
  if(E.globe){
    const w=Math.max(220,$("#mapbox").clientWidth-wp.left-wp.right),h=Math.max(220,$("#mapbox").clientHeight);
    const z=Math.max(1.2,Math.min(2.6,Math.log2(Math.min(w,h)/195)))+(FOCO?Math.log2(13/((BRFIT[1][0]-BRFIT[0][0])/2)):0);
    map.easeTo({center:[FCTR[0],FCTR[1]],zoom:z,pitch:0,bearing:0,padding:pad,duration:dur??750});
  }else{
    map.fitBounds(BRFIT,{padding:fitPad(pad),pitch:0,bearing:0,duration:dur??750,essential:false});
  }
}
/* Mantém o Brasil enquadrado enquanto o layout se ajusta na abertura; solta na primeira interação ou voo. */
function holdBrazil(){
  const box=$("#mapbox"),ro=new ResizeObserver(()=>{if(!E.on||!box.clientHeight)return;map.resize();centerBrazil(0);});
  const free=()=>{ro.disconnect();EVS.forEach(v=>document.removeEventListener(v,user,true));E.free=null;};
  const EVS=["pointerdown","wheel","keydown"],user=e=>{if(box.contains(e.target)||e.type==="keydown")free();};
  EVS.forEach(v=>document.addEventListener(v,user,true));E.free=free;ro.observe(box);centerBrazil(0);
}
function setProj(v){E.globe=v==="ortho";store.set("atlasOMProj",v);try{map.setProjection({type:E.globe?"globe":"mercator"});}catch(_){}ui(true);if(map){applyBase();centerBrazil(750);map.triggerRepaint();}}
document.addEventListener("click",e=>{
  if(!E.on||!map)return;const b=e.target.closest("#zReset,#zWorld,#zIn,#zOut");if(!b)return;
  e.stopImmediatePropagation();
  if(b.id==="zReset")centerBrazil(1200);else if(b.id==="zWorld")E.fly(WORLD);else if(b.id==="zIn")zb(STEP);else if(b.id==="zOut")zb(-STEP);
},true);
{const ps=document.getElementById("proj");if(ps)ps.addEventListener("change",()=>{if(E.on&&map)setProj(ps.value);});}
{const pq=document.getElementById("projQ");if(pq)pq.addEventListener("click",e=>{const b=e.target.closest("[data-pj]");if(b&&E.on&&map)setProj(b.dataset.pj);});}
function midDrag(){
  const cv=map.getCanvasContainer();let d=null;
  cv.addEventListener("mousedown",e=>{if(e.button!==1||E.globe)return;e.preventDefault();d={x:e.clientX,y:e.clientY,b:map.getBearing(),p:map.getPitch()};cv.style.cursor="grabbing";});
  window.addEventListener("mousemove",e=>{if(!d)return;
    if(!(e.buttons&4)){d=null;cv.style.cursor="";return;}
    map.jumpTo({bearing:d.b-(e.clientX-d.x)*.4,pitch:Math.max(0,Math.min(map.getMaxPitch(),d.p-(e.clientY-d.y)*.3))});});
  window.addEventListener("mouseup",e=>{if(e.button===1&&d){d=null;cv.style.cursor="";}});
  cv.addEventListener("auxclick",e=>{if(e.button===1)e.preventDefault();});
}
document.addEventListener("keydown",e=>{
  if(!E.on||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))return;
  const k=e.key.toLowerCase(),st=e.shiftKey?360:120;let h=true;
  if(k==="+"||k==="=")zb(STEP);else if(k==="-")zb(-STEP);
  else if(k==="w")map.panBy([0,-st],{duration:160});else if(k==="s")map.panBy([0,st],{duration:160});
  else if(k==="a")map.panBy([-st,0],{duration:160});else if(k==="d")map.panBy([st,0],{duration:160});
  else if(k==="b"||k==="r")centerBrazil(1200);else if(k==="m")E.fly(WORLD);else h=false;
  if(h){e.preventDefault();e.stopImmediatePropagation();}
},true);

})();
