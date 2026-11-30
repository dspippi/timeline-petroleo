/* Atlas — motor MapLibre GL (protótipo): mesmo visual do modo "Atual" (cores do tema, tamanhos em px, brilhos, tracejados, rótulos, dicas).
   Base = costa e fronteiras do Natural Earth (world_hi.json), como no modo Atual. Carregado sob demanda. Usa window.__mlCtx; expõe window.mlEngine. */
(()=>{
"use strict";
const C=window.__mlCtx,VER="5.6.0",BASE=window.ML_BASE||("https://unpkg.com/maplibre-gl@"+VER+"/dist/");
const GLYPHS="mlf://{fontstack}/{range}",FONT=["NotoSans-Regular"],FBOLD=["NotoSans-Bold"];
const $=s=>document.querySelector(s),E=window.mlEngine=window.mlEngine||{on:false};
const g=(id,d)=>{const e=document.getElementById(id);return e?e.checked:d;};
const feat=(geo,p)=>({type:"Feature",geometry:geo,properties:p||{}});
const fc=a=>({type:"FeatureCollection",features:a});
const EMPTY=fc([]),NONE=["==",["get","n"],""];
const HOME=[[6,38],[150,80]],WORLD=[[-170,-50],[180,78]];
let sov=false,fxPrev=null,fxY=null,fxItems=[],fxRaf=0,drawSet=new Set(),drawT=null,PDl=[],pulseRaf=0,colM=new Map(),colV=new Map(),colY=null,colT=0,RELG=null,relLoad=false,baseMode="flat",relAmt=.45,osmOn=false,osmFail=false,map=null,busy=false,wtopo=null,CL=null,curY=null,mode="now",HD={},hovN="",hovRaf=0,STY=[],pickL=[];

/* ---------- cores: resolve as variáveis do tema (inclusive light-dark) ---------- */
const probe=document.createElement("span");probe.style.display="none";
const cc=new Map();
const night=()=>baseMode==="night";
const col=v=>{if(!probe.isConnected)document.body.appendChild(probe);let c=cc.get(v);if(c===undefined){probe.style.colorScheme=night()?"dark":"";probe.style.color="";probe.style.color=v.startsWith("--")?`var(${v})`:v;c=getComputedStyle(probe).color;cc.set(v,c);}return c;};
const oilC=()=>col("--oil"),gasC=()=>col("--gas");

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
  return new Promise((ok,no)=>{const s=document.createElement("script");s.src="ml_fonts.js";s.onload=ok;s.onerror=()=>no(new Error("fontes"));document.head.appendChild(s);});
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
// remove das linhas os trechos sobre o corte em ±180° e os saltos de um lado ao outro do mapa
function lines(gm){const out=[],L=gm.type==="LineString"?[gm.coordinates]:gm.coordinates;
  L.forEach(l=>{let cur=[];for(let i=0;i<l.length;i++){const p=l[i],q=i&&l[i-1];
    if(i&&(Math.abs(p[0]-q[0])>180||(Math.abs(p[0])>=179.999&&Math.abs(q[0])>=179.999))){if(cur.length>1)out.push(cur);cur=[p];}else cur.push(p);}
    if(cur.length>1)out.push(cur);});
  return {type:"MultiLineString",coordinates:out};}
const rings=gm=>({type:"MultiLineString",coordinates:(gm.type==="Polygon"?[gm.coordinates]:gm.coordinates).flat()});

/* ---------- mares e oceanos [nome, lon, lat, nível] ---------- */
const SEAN=[["Oceano Atlântico Norte",-40,32,0],["Oceano Atlântico Sul",-15,-20,0],["Oceano Pacífico Norte",-155,30,0],["Oceano Pacífico Sul",-130,-25,0],["Oceano Índico",80,-22,0],["Oceano Glacial Ártico",60,83,0],["Oceano Austral",100,-62,0],
["Mar do Norte",3,56,1],["Mar Báltico",19.5,58.3,1],["Mar Mediterrâneo",18,34.8,1],["Mar Negro",34,43.3,1],["Mar Cáspio",51,42,1],["Mar de Barents",38,73,1],["Mar de Kara",75,75.5,1],["Mar de Laptev",125,75.5,1],["Mar da Sibéria Oriental",160,72.5,1],["Mar de Chukchi",-171,70.5,1],["Mar de Bering",-175,59,1],["Mar de Okhotsk",147,55,1],["Mar do Japão",134,40,1],["Mar Amarelo",123,36,1],["Mar da China Oriental",125,28,1],["Mar da China Meridional",114,14,1],["Mar Arábico",65,16,1],["Golfo Pérsico",51.5,27.2,1],["Mar Vermelho",38,20,1],["Golfo do México",-90,25,1],["Mar do Caribe",-76,15,1],["Mar da Noruega",3,69,1],["Mar de Beaufort",-140,71,1],["Baía de Hudson",-85,60,1],["Mar de Labrador",-55,57,1],["Mar da Groenlândia",-8,75,1],["Baía de Bengala",88,14,1],["Mar da Tasmânia",160,-38,1],["Mar de Coral",155,-17,1],
["Mar Branco",38,65.5,2],["Mar de Azov",37,46,2],["Mar Adriático",15.5,43,2],["Mar Egeu",25,38.8,2],["Mar Jônico",18.5,38,2],["Mar Tirreno",12,40,2],["Golfo de Áden",47,12.5,2],["Golfo de Omã",58.5,24.5,2],["Mar de Andamão",96,12,2],["Mar de Java",110,-5,2],["Canal da Mancha",-1.5,50,2],["Mar da Irlanda",-5.2,53.7,2],["Golfo da Finlândia",26,60,2],["Golfo de Bótnia",21,63,2],["Golfo da Guiné",2,2,2]];

/* ---------- períodos históricos: Estado russo, base do mundo e nomes de cada ano ---------- */
const BIGN={"GRÃO-PRINCIPADO DE MOSCOU":"Grão-Principado de Moscou","CZARADO DA RÚSSIA":"Czarado da Rússia","IMPÉRIO RUSSO":"Império Russo","RÚSSIA SOVIÉTICA":"Rússia Soviética","URSS":"URSS"};
let curP=null,LABS=[],hjC=null;
function period(Y){const m=C.borderMode(),hk=C.histKey(),base=C.baseKey(m,hk,Math.min(Y,2026));return {m,hk,base,hist:!(m==="ru"&&!base),key:m+"|"+hk+"|"+base};}
const bigName=P=>P.m==="emp"?BIGN[(P.hk===1920&&C.getYear()>=1922)?"URSS":C.HNAME[P.hk]]:"URSS";
async function histData(P){
  if(HD[P.key])return HD[P.key];
  let shape,inner=null;
  if(P.m==="emp"){shape=C.HIST[String(P.hk)];}
  else{const gs=wtopo.objects.countries.geometries;shape=topojson.merge(wtopo,gs.filter(x=>C.USSR_IDS.has(x.id)));
    inner=lines(topojson.mesh(wtopo,wtopo.objects.countries,(a,b)=>a!==b&&C.USSR_IDS.has(a.id)&&C.USSR_IDS.has(b.id)));}
  const b=P.base?await fetch("base_"+P.base+".json").then(r=>r.json()):null;
  let L=b?b.l.map(x=>[x[0],x[1],x[2]]).concat(C.LX[P.base]||[]):C.COUNTRIES.map(x=>[x[0],x[1],x[2]]);
  if(P.m==="emp")L=L.filter(d=>C.KEEPIN.has(d[0])||!d3.geoContains(shape,d[1]));
  const bc=P.m==="emp"&&P.hk<=1600?d3.geoCentroid(shape):[88,61];
  return HD[P.key]={emp:feat(splitAM(shape),{}),empl:feat(lines(rings(shape)),{}),inner:inner?feat(inner,{}):EMPTY,base:b?feat({type:"MultiLineString",coordinates:b.m},{}):null,raw:L,bc};
}
function mkLabs(P,dh,y){const R=P.base?(C.LR[P.base]||{}):{},out=[];
  dh.raw.forEach(d=>{const r=P.base&&C.LBLY[d[0]];let off=!!r&&(y<r[0]||y>r[1]),t=d[0];const Pn=R[d[0]];
    if(Pn){const q=Pn.find(z=>y>=z[0]&&y<=z[1]);if(q){if(q[2]==null)off=true;else t=q[2];}}
    if((P.base==="1920"||P.base==="1930")&&d[0]==="Manchúria"){off=false;t=y>=1932?"Manchukuo (Japão)":"Manchúria";}
    if(!off)out.push(feat({type:"Point",coordinates:d[1]},{n:d[0],t,s:d[2]||1}));});
  return out;}

// as fontes locais (ml_fonts.js) só têm os glifos 0–255: travessão, seta e ≈ somem dos rótulos do mapa
const glyph=t=>String(t).replace(/[\u2013\u2014]/g,"-").replace(/\u2192/g,">").replace(/\u2248\s?/g,"~");
/* ---------- ícones (quadrado dos nós, triângulo do GNL, hachura da Crimeia) ---------- */
function canvas(w,h,fn){const c=document.createElement("canvas");c.width=w*2;c.height=h*2;const x=c.getContext("2d");x.scale(2,2);fn(x);return x.getImageData(0,0,w*2,h*2);}
function setImg(id,img){if(map.hasImage(id))map.updateImage(id,img);else map.addImage(id,img,{pixelRatio:2});}
function icons(){
  const bg=col("--bg"),sea=col("--sea"),ink=col("--ink"),ge=col("--gasEdge"),mute=col("--mute");
  const sq=(stroke)=>canvas(13,13,x=>{x.fillStyle=bg;x.strokeStyle=stroke;x.lineWidth=2.2;x.beginPath();x.rect(2,2,9,9);x.fill();x.stroke();});
  setImg("hub-oil",sq(oilC()));setImg("hub-gas",sq(gasC()));setImg("hub-ink",sq(ink));
  const tri=(fill)=>canvas(16,16,x=>{const s=6;x.translate(8,8.5);x.beginPath();x.moveTo(0,-s*1.15);x.lineTo(s,s*.75);x.lineTo(-s,s*.75);x.closePath();x.fillStyle=fill;x.fill();x.strokeStyle=ge;x.lineWidth=1.6;x.lineJoin="miter";x.stroke();});
  setImg("lng",tri(gasC()));setImg("lng-plan",tri(sea));
  {const o=oilC(),gc=gasC(),ink2=col("--ink");
   setImg("fl-barrel",canvas(12,14,x=>{x.fillStyle=bg;x.strokeStyle=o;x.lineWidth=1.3;x.beginPath();x.moveTo(3,1.5);x.lineTo(9,1.5);x.quadraticCurveTo(11,7,9,12.5);x.lineTo(3,12.5);x.quadraticCurveTo(1,7,3,1.5);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(2.2,5);x.lineTo(9.8,5);x.moveTo(2.2,9);x.lineTo(9.8,9);x.stroke();}));
   [["a",0],["b",1]].forEach(([id,f])=>setImg("fl-flame-"+id,canvas(12,15,x=>{x.translate(6,8);const w=f?-.6:.6;x.beginPath();x.moveTo(0,-6.5);x.bezierCurveTo(3.8+w,-2.5,4.6,0.5,3.2,3.4);x.bezierCurveTo(2.4,5.6,-2.4,5.6,-3.2,3.4);x.bezierCurveTo(-4.6,0.5,-2.6-w,-1.5,-1.2,-3.2);x.bezierCurveTo(-.6,-1.5,0,-2.5,0,-6.5);x.closePath();x.fillStyle="#ff7a00";x.fill();x.strokeStyle=bg;x.lineWidth=1.2;x.stroke();x.beginPath();x.moveTo(0,-1.2);x.bezierCurveTo(1.9,1,2.1,2.6,1.2,3.5);x.bezierCurveTo(.4,4.1,-.9,4.1,-1.3,3.4);x.bezierCurveTo(-2,2.2,-1.2,.6,0,-1.2);x.fillStyle="#ffd54a";x.fill();})));
   const ship=(fill,stk)=>canvas(16,16,x=>{x.translate(8,8);x.beginPath();x.moveTo(0,-7);x.lineTo(3.6,-2.6);x.lineTo(3.2,5.8);x.lineTo(-3.2,5.8);x.lineTo(-3.6,-2.6);x.closePath();x.fillStyle=fill;x.fill();x.strokeStyle=stk;x.lineWidth=1.4;x.lineJoin="round";x.stroke();x.fillStyle=stk;x.fillRect(-1.8,.6,3.6,2.6);});
   setImg("fl-ship-oil",ship(bg,o));setImg("fl-ship-gas",ship(gc,ge));}
  setImg("exp",canvas(16,16,x=>{x.translate(8,8);x.rotate(Math.PI/4);x.beginPath();x.rect(-4.5,-4.5,9,9);x.fillStyle=col("--hist");x.fill();x.strokeStyle="#000";x.lineWidth=1.2;x.stroke();}));
  // aliado e inimigo desenhados em vetor (emoji no canvas falha sem fonte de emoji e vira "J")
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
}

/* ---------- camadas ---------- */
// dyn: propriedades de pintura que dependem do tema (reaplicadas em restyle)
function A(spec,dyn,before){
  if(dyn){spec.paint=spec.paint||{};for(const k in dyn)spec.paint[k]=dyn[k]();STY.push([spec.id,dyn]);}
  map.addLayer(spec,before);
}
function restyle(){
  if(!map)return;cc.clear();icons();
  STY.forEach(([id,dyn])=>{if(!map.getLayer(id))return;for(const k in dyn)map.setPaintProperty(id,k,dyn[k]());});
}
const SZ=()=>12*Math.sqrt(C.FZ());
function addLayers(){
  const lay=(extra)=>({"text-font":FONT,"text-optional":true,...extra});
  ["grat","seamask","ctry","ctryl","hcoast","ru","crimea","emp","empl","hbase","bas","basl","sea","pipes","hubs","lng","fields","cities","clab","ctrlab","seal","ru-l","h-lab","flow","hinner","rel","exp","tv","trp","fxp","fxl","fxc","pdr","ptl"].forEach(n=>map.addSource(n,{type:"geojson",data:EMPTY}));
  A({id:"grat",type:"line",source:"grat",paint:{"line-width":.6}},{"line-color":()=>col("--line")});
  map.addSource("dem",{type:"raster-dem",tiles:["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],encoding:"terrarium",tileSize:256,maxzoom:10,attribution:"Relevo: Mapzen / NASA SRTM"});
  map.addSource("osm",{type:"vector",url:"https://tiles.openfreemap.org/planet",attribution:"© OpenStreetMap contributors · OpenFreeMap"});
  A({id:"osm-bg",type:"background",layout:{visibility:"none"},paint:{}},{"background-color":()=>col("--land")});
  A({id:"ctry-f",type:"fill",source:"ctry",paint:{}},{"fill-color":()=>col("--land")});
  A({id:"relief",type:"hillshade",source:"dem",layout:{visibility:"none"},paint:{"hillshade-exaggeration":relAmt}},{"hillshade-shadow-color":()=>night()?"#000000":"#4a4a4a","hillshade-highlight-color":()=>night()?"#56627a":"#ffffff","hillshade-accent-color":()=>night()?"#161b28":"#777777"});
  A({id:"seamask",type:"fill",source:"seamask",layout:{visibility:"none"},paint:{}},{"fill-color":()=>col("--sea")});
  A({id:"ctry-l",type:"line",source:"ctryl",layout:{"line-join":"round"},paint:{"line-width":.85}},{"line-color":()=>col("--cbord")});
  A({id:"ru-f",type:"fill",source:"ru",paint:{}},{"fill-color":()=>col("--ru")});
  A({id:"osm-water",type:"fill",source:"osm","source-layer":"water",layout:{visibility:"none"},paint:{"fill-opacity":["interpolate",["linear"],["zoom"],4.8,0,5.6,1]}},{"fill-color":()=>col("--sea")});
  const bf=["all",["==",["get","admin_level"],2],["==",["get","maritime"],0]];
  A({id:"osm-bord",type:"line",source:"osm","source-layer":"boundary",filter:bf,layout:{visibility:"none","line-join":"round"},paint:{"line-width":.85,"line-opacity":["interpolate",["linear"],["zoom"],4.8,0,5.6,1]}},{"line-color":()=>col("--cbord")});
  A({id:"osm-bru",type:"line",source:"osm","source-layer":"boundary",filter:["all",bf,["any",["==",["get","adm0_l"],"Russia"],["==",["get","adm0_r"],"Russia"]]],layout:{visibility:"none","line-join":"round"},paint:{"line-width":.8,"line-opacity":["interpolate",["linear"],["zoom"],4.8,0,5.6,.85]}},{"line-color":()=>col("--ruRed")});
  A({id:"crimea",type:"fill",source:"crimea",paint:{"fill-pattern":"hatch"}});
  A({id:"h-emp",type:"fill",source:"emp",layout:{visibility:"none"},paint:{}},{"fill-color":()=>col(sov?"--ussr":"--emp")});
  // costa moderna (Natural Earth) em todos os mapas históricos: as bases base_*.json só trazem fronteiras internas
  A({id:"h-coast",type:"line",source:"hcoast",layout:{visibility:"none","line-join":"round"},paint:{"line-width":.95}},{"line-color":()=>col("--cbord")});
  A({id:"h-base",type:"line",source:"hbase",layout:{visibility:"none","line-join":"round"},paint:{"line-width":.95}},{"line-color":()=>col("--cbord")},"h-emp");
  A({id:"h-empl",type:"line",source:"empl",layout:{visibility:"none","line-join":"round"},paint:{"line-width":.8,"line-opacity":.85,"line-dasharray":[6.25,3.75]}},{"line-color":()=>col(sov?"--suRed":"--empInk")});
  A({id:"h-inner",type:"line",source:"hinner",layout:{visibility:"none","line-join":"round"},paint:{"line-width":.7,"line-dasharray":[2.9,4.3]}},{"line-color":()=>col("--mute")});
  A({id:"ru-l",type:"line",source:"ru-l",layout:{"line-join":"round"},paint:{"line-width":.8,"line-opacity":.85}},{"line-color":()=>col("--ruRed")});
  // aliados e inimigos
  A({id:"rel-a",type:"fill",source:"rel",filter:["==",["get","tp"],"a"],paint:{"fill-opacity":.45}},{"fill-color":()=>col("light-dark(#8fcaff,#3d6f99)")},"h-emp");
  A({id:"rel-e",type:"fill",source:"rel",filter:["!=",["get","tp"],"a"],paint:{"fill-pattern":"relh"}},null,"h-emp");
  // máscara opaca sob o Estado russo histórico: esconde as linhas do mapa-base e a hachura de aliados/inimigos que caem dentro dele
  A({id:"h-mask",type:"fill",source:"emp",layout:{visibility:"none"},paint:{}},{"fill-color":()=>col("--land")},"h-emp");
  // bacias
  A({id:"bas-f",type:"fill",source:"bas",paint:{"fill-color":["get","col"],"fill-opacity":["get","op"]}});
  A({id:"bas-l",type:"line",source:"bas",layout:{"line-join":"round"},paint:{"line-color":["get","col"],"line-width":["get","lw"]}});
  // brilho da seleção (verde) e da empresa em destaque (ciano)
  const glow=(id,src,filter,w,color,op,blur)=>A({id,type:"line",source:src,filter,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":color,"line-width":["+",["get","w"],w],"line-opacity":op,"line-blur":blur}});
  const TG=["==",["get","tg"],1],SEL=["==",["get","sel"],1],HLF=["==",["get","hl"],1];
  [["sea","sea"],["pipe","pipes"]].forEach(([p,src])=>{
    glow(p+"-g3",src,SEL,13,"#ffb300",.6,8);glow(p+"-g2",src,SEL,7,"#ffd36b",.75,3.5);glow(p+"-g1",src,SEL,3.5,"#ffffff",.95,1);
    if(p==="pipe"){glow("pipe-h3",src,HLF,10,"#00f0ff",.55,6);glow("pipe-h1",src,HLF,4,"#00f0ff",.9,1.5);}});
  A({id:"pipe-nl",type:"line",source:"pipes",layout:{visibility:"none","line-cap":"round","line-join":"round"},paint:{"line-color":["get","c"],"line-width":["+",["get","w"],5],"line-opacity":["*",.3,["get","op"]],"line-blur":3}});
  A({id:"sea-tg3",type:"line",source:"sea",filter:TG,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#ffc233","line-width":["+",["get","w"],9],"line-opacity":.4,"line-blur":5}});
  A({id:"pipe-tg3",type:"line",source:"pipes",filter:TG,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#ffc233","line-width":["+",["get","w"],9],"line-opacity":.4,"line-blur":5}});
  A({id:"pipe-tg1",type:"line",source:"pipes",filter:TG,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#ffc233","line-width":["+",["get","w"],3],"line-opacity":.55,"line-blur":1.5}});
  A({id:"sea-l",type:"line",source:"sea",layout:{"line-cap":"round","line-join":"round"},paint:{"line-width":["get","w"],"line-opacity":["get","op"],"line-dasharray":[5.5,1.7,1.1,1.7],"line-color":["get","c"]}});
  const pl=(id,st,dash)=>A({id,type:"line",source:"pipes",filter:["==",["get","s"],st],layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":["get","c"],"line-width":["get","w"],"line-opacity":["get","op"],...(dash?{"line-dasharray":dash}:{})}});
  pl("pipe-dead","dead",[0,1.8]);pl("pipe-plan","plan",[2.7,1.8]);pl("pipe-on","on",null);
  A({id:"pipe-dr",type:"line",source:"pdr",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":["get","c"],"line-width":["get","w"],"line-opacity":["get","op"]}});
  A({id:"pipe-t",type:"symbol",source:"pipes",filter:["!=",["get","nm"],""],layout:lay({"symbol-placement":"line","text-field":["get","nm"],"text-size":11.5,"symbol-spacing":380,"text-max-angle":60}),paint:{"text-halo-width":1.5}},{"text-color":()=>col("--mute"),"text-halo-color":()=>col("--sea")});
  // no modo Estudar o nome do duto vai num ponto do traçado: o rótulo ao longo da linha some quando o duto cruza a borda de um tile
  A({id:"pipe-tp",type:"symbol",source:"ptl",layout:lay({"text-field":["get","nm"],"text-size":12.5,"text-anchor":"bottom","text-offset":[0,-.45],"text-optional":false}),paint:{"text-halo-width":2}},{"text-color":()=>col("--ink"),"text-halo-color":()=>col("--sea")});
  // nós, GNL, campos
  A({id:"flow-i",type:"symbol",source:"flow",layout:{"icon-image":["get","ic"],"icon-rotate":["get","rot"],"icon-rotation-alignment":"map","icon-allow-overlap":true,"icon-ignore-placement":true,"icon-size":["get","sz"]},paint:{"icon-opacity":["get","op"]}});
  A({id:"hub-i",type:"symbol",source:"hubs",layout:{"icon-image":["concat","hub-",["get","k"]],"icon-allow-overlap":true},paint:{"icon-opacity":["coalesce",["get","op"],1]}});
  A({id:"lng-pu",type:"circle",source:"lng",filter:TG,paint:{"circle-radius":9,"circle-color":"#ffc233","circle-opacity":.4,"circle-blur":1}});
  A({id:"lng-i",type:"symbol",source:"lng",layout:{"icon-image":["case",["==",["get","pl"],1],"lng-plan","lng"],"icon-allow-overlap":true},paint:{"icon-opacity":["coalesce",["get","op"],1]}});
  A({id:"exp-i",type:"symbol",source:"exp",layout:{"icon-image":"exp","icon-allow-overlap":true},paint:{"icon-opacity":["get","op"]}});
  A({id:"exp-t",type:"symbol",source:"exp",layout:lay({"text-field":["get","t"],"text-font":FBOLD,"text-size":11.5,"text-anchor":"left","text-offset":[.75,-.5]}),paint:{"text-halo-width":1.5,"text-opacity":["get","op"]}},{"text-color":()=>col("--histInk"),"text-halo-color":()=>col("--sea")});
  A({id:"fld-h",type:"circle",source:"fields",filter:HLF,paint:{"circle-radius":["+",["get","r"],5],"circle-color":"#00f0ff","circle-opacity":.55,"circle-blur":.9}});
  A({id:"fld-nl",type:"circle",source:"fields",layout:{visibility:"none"},paint:{"circle-radius":["+",["get","r"],5],"circle-color":["get","fill"],"circle-opacity":["*",.3,["get","op"]],"circle-blur":1}});
  A({id:"fld-pu",type:"circle",source:"fields",filter:TG,paint:{"circle-radius":["+",["get","r"],4],"circle-color":"#ffc233","circle-opacity":.35,"circle-blur":1}});
  A({id:"fld-c",type:"circle",source:"fields",layout:{"circle-sort-key":["get","z"]},paint:{"circle-radius":["get","r"],"circle-color":["get","fill"],"circle-stroke-color":["get","stk"],"circle-stroke-width":1.5,"circle-opacity":["*",["get","op"],["get","fo"]],"circle-stroke-opacity":["get","op"]}});
  // rótulos
  A({id:"cit-c",type:"circle",source:"cities",paint:{"circle-radius":2}},{"circle-color":()=>col("--ink")});
  A({id:"cit-t",type:"symbol",source:"cities",layout:lay({"text-field":["get","n"],"text-size":11,"text-anchor":"left","text-offset":[.4,-.4]}),paint:{"text-halo-width":1.5}},{"text-color":()=>col("--ink"),"text-halo-color":()=>col("--sea")});
  const NF=(i)=>["format",["image",i],{},"\u2009",{},["coalesce",["get","t"],["get","n"]],{}],
    NAMEF=["coalesce",["get","t"],["get","n"]],
    // ícone de aliado/inimigo acima do nome (imagem dentro do texto virava "J" no MapLibre)
    RELI=["case",["==",["coalesce",["get","rl"],0],1],"rel-a",["==",["coalesce",["get","rl"],0],2],"rel-e",""],
    z0=["coalesce",["get","tc"],0],
    BOLDX=["case",["any",[">",z0,0],[">",["coalesce",["get","rl"],0],0],["==",["coalesce",["get","tr"],0],1]],["literal",FBOLD],["literal",FONT]];
  const tl=()=>lay({"text-field":NAMEF,"text-font":BOLDX,"text-size":["*",["coalesce",["get","tz"],1],SZ()],"text-max-width":6,"symbol-sort-key":["-",0,["get","s"]],"icon-image":RELI,"icon-anchor":"bottom","icon-offset":["case",[">=",["coalesce",["get","tz"],1],1.4],["literal",[0,-11]],["literal",[0,-8]]],"icon-optional":true});
  const tp={"text-halo-width":1.5,"text-opacity":["coalesce",["get","to"],1]},tpd={"text-color":()=>["case",["==",["coalesce",["get","tr"],0],1],"#9b1b30",["==",z0,1],col("light-dark(#1f1f1f,#f0f0f0)"),["==",z0,2],col("light-dark(#8a6200,#fdc82f)"),["==",z0,3],col("light-dark(#4a4a4a,#d0d0d0)"),col("--mute")],"text-halo-color":()=>col("--sea")};
  A({id:"c-lab",type:"symbol",source:"clab",layout:tl(),paint:{...tp}},tpd);
  A({id:"c-hov",type:"symbol",source:"clab",filter:NONE,layout:{...tl(),"text-optional":false,"text-allow-overlap":true},paint:{...tp}},tpd);
  A({id:"h-lab",type:"symbol",source:"h-lab",filter:["!",["has","emp"]],layout:{...tl(),visibility:"none"},paint:{...tp}},tpd);
  A({id:"h-hov",type:"symbol",source:"h-lab",filter:NONE,layout:{...tl(),visibility:"none","text-optional":false,"text-allow-overlap":true},paint:{...tp}},tpd);
  [[0,0,15],[1,2.2,12],[2,3.6,11]].forEach(([t,mz,sz])=>A({id:"sea-n"+t,type:"symbol",source:"seal",minzoom:mz,filter:["==",["get","t"],t],layout:lay({"text-field":["get","n"],"text-size":sz,"text-letter-spacing":.12,"text-max-width":7}),paint:{"text-halo-width":1.4}},{"text-color":()=>col("light-dark(#2f6a9c,#8ab8e0)"),"text-halo-color":()=>col("--sea")}));
  const big=(id,src,vis,flt)=>A({id,type:"symbol",source:src,...(flt?{filter:flt}:{}),layout:{"text-field":["get","n"],"text-font":FBOLD,"text-size":22,"text-allow-overlap":true,...(vis?{visibility:"none"}:{})},paint:{"text-opacity":.45,"text-halo-width":2}},{"text-color":()=>col("--ink"),"text-halo-color":()=>col("--sea")});
  big("c-ru","ctrlab");big("h-emp-t","h-lab",true,["has","emp"]);
  A({id:"bas-t",type:"symbol",source:"basl",layout:{"text-field":["get","n"],"text-font":FBOLD,"text-size":13.5,"text-max-width":7,"text-letter-spacing":.02,"text-optional":true},paint:{"text-color":["get","col"],"text-halo-width":2}},{"text-halo-color":()=>col("--sea")});
  A({id:"fld-t",type:"symbol",source:"fields",layout:{"text-field":["format",["get","n2"],{"text-font":["literal",FBOLD]},["get","ops"],{"text-font":["literal",FONT],"font-scale":.875}],"text-font":FONT,"text-size":12,"text-anchor":"top-left","text-offset":[.67,-.55],"text-optional":true,"symbol-sort-key":["get","z"]},paint:{"text-halo-width":1.5,"text-opacity":["coalesce",["get","to"],1]}},{"text-color":()=>col("--ink"),"text-halo-color":()=>col("--sea")});
  A({id:"lng-t",type:"symbol",source:"lng",layout:lay({"text-field":["get","nm"],"text-font":FBOLD,"text-size":10.5,"text-anchor":"left","text-offset":[1,0]}),paint:{"text-halo-width":1.5,"text-opacity":["coalesce",["get","op"],1]}},{"text-color":()=>col("--ink"),"text-halo-color":()=>col("--sea")});
  A({id:"c-tv",type:"symbol",source:"tv",layout:lay({"text-field":["get","txt"],"text-size":10.5,"text-allow-overlap":true,"text-ignore-placement":true,"text-offset":["case",["==",["get","tz"],1.5],["literal",[0,1.7]],["==",["get","tz"],1.25],["literal",[0,1.45]],["literal",[0,1.15]]]}),paint:{"text-halo-width":1.5}},{"text-color":()=>col("--mute"),"text-halo-color":()=>col("--sea")});
  A({id:"trp-c",type:"circle",source:"trp",filter:["==",["get","k"],"m"],paint:{"circle-radius":4.5,"circle-color":"#c77700","circle-stroke-color":"#fff","circle-stroke-width":1.5}});
  const K_=["get","k"];
  A({id:"trp-t",type:"symbol",source:"trp",layout:{"text-field":["get","t"],"text-font":FBOLD,"text-allow-overlap":true,"text-size":["case",["==",K_,"c"],16,["==",K_,"m"],12.5,11],"text-anchor":["case",["==",K_,"c"],"center",["==",K_,"p"],"top-left","left"],"text-offset":["case",["==",K_,"m"],["literal",[.65,0]],["==",K_,"p"],["literal",[.6,.35]],["==",K_,"h"],["literal",[.6,-.5]],["literal",[0,0]]],"text-letter-spacing":["case",["==",K_,"c"],.1,0]},paint:{"text-halo-width":1.8,"text-color":["case",["==",K_,"c"],"#9b1b30",["==",K_,"m"],"#a85f00",["==",K_,"p"],"#2a6f97","#333333"]}},{"text-halo-color":()=>col("--sea")});
  A({id:"fx-p",type:"fill",source:"fxp",paint:{"fill-color":["get","c"],"fill-opacity":["get","fo"]}});
  A({id:"fx-pl",type:"line",source:"fxp",paint:{"line-color":["get","c"],"line-width":["get","w"],"line-opacity":["get","op"]}});
  A({id:"fx-l",type:"line",source:"fxl",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":["get","c"],"line-width":["get","w"],"line-opacity":["get","op"]}});
  A({id:"fx-c",type:"circle",source:"fxc",paint:{"circle-radius":["get","r"],"circle-color":["get","c"],"circle-opacity":["get","fo"],"circle-stroke-color":["get","c"],"circle-stroke-width":["get","w"],"circle-stroke-opacity":["get","op"]}});
  pickL=[["exp-i","x"],["fld-c","f"],["lng-i","g"],["hub-i","h"],["pipe-on","p"],["pipe-plan","p"],["pipe-dead","p"],["sea-l","s"],["bas-f","b"]];
}
const KIND={x:()=>C.EXP,f:()=>C.FIELDS,g:()=>C.LNG,h:()=>C.HUBS,p:()=>C.PIPES,s:()=>C.SEA,b:()=>C.BASINS};


/* ---------- trilha, comércio, alianças, colunas, animações ---------- */
const pt=c=>({type:"Point",coordinates:c});
function trSets(){const T=C.TRL;if(!T||T.i<0||!T.T.s[T.i])return null;const st=T.T.s[T.i],h=st.hl||{},S=k=>new Set(h[k]||[]);
  return {P:S("p"),F:S("f"),Lg:S("l"),Cc:S("c"),Sr:S("s"),Bs:S("b"),Hs:S("h"),names:!!(T.T.L&&T.T.L.names),st,h};}
function pins(TR){const o=[];if(!TR)return o;const{st,h}=TR;
  (h.m||[]).forEach(z=>o.push(feat(pt([z[0],z[1]]),{t:z[2],k:"m"})));(h.n||[]).forEach(z=>o.push(feat(pt([z[0],z[1]]),{t:z[2],k:"c"})));
  {const fl=(h.f||[]).map(n=>{const f=C.FIELDS.find(x=>x.n===n);return f?{f,v:C.fprodAt(f,Math.min(st.y,2026))}:null;}).filter(Boolean),nome=new Set(fl.filter(z=>!fl.some(w=>w!==z&&(w.v>z.v||(w.v===z.v&&fl.indexOf(w)<fl.indexOf(z)))&&Math.hypot((w.f.c[0]-z.f.c[0])*Math.cos(z.f.c[1]*Math.PI/180),w.f.c[1]-z.f.c[1])<1.2)).map(z=>z.f));
   // campos da trilha: nome + produção; num grupo de campos muito próximos (< 1,2°) só o maior leva rótulo (nome e produção), para não sobrepor
   fl.forEach(({f,v})=>{const nm=f.n.replace(/ \(.*\)$/,""),pr=v>=1?"≈ "+C.fmtN(Math.round(v))+(f.t==="gas"?" Mm³/d":" kbpd"):"";
    o.push(feat(pt(f.c),{t:nome.has(f)?(pr?nm+" · "+pr:nm):(fl.some(w=>nome.has(w.f)&&w.f!==f&&Math.hypot((w.f.c[0]-f.c[0])*Math.cos(f.c[1]*Math.PI/180),w.f.c[1]-f.c[1])<1.2)?"":pr),k:"p"}));});}
  (h.h||[]).forEach(n=>{const b=C.HUBS.find(x=>x.n===n);if(b)o.push(feat(pt(b.c),{t:b.n,k:"h"}));});return o;}
// rótulos: comércio (peso do parceiro), alianças e guerras, destaque da trilha
function labCtx(Yp,TR){
  const nn=C.tNorm,t=g("lTrade",true)&&!C.infoOpen()?C.tradeAt(Yp):null,S=k=>new Set((t&&t[k]||[]).map(r=>nn(r[0])));
  const O=S("oe"),G=S("ge"),I=new Set([...S("oi"),...S("gi")]),W=new Map(),add=(k,f)=>(t&&t[k]||[]).forEach(r=>{const n=nn(r[0]),o=W.get(n)||{s:0,o:0,g:0},v=r[1]*f;o.s+=k[0]==="g"?v*5.9:v;o[k[0]]+=v;W.set(n,o);});
  add("oe",1);add("oi",1);add("ge",C.BCMD);add("gi",C.BCMD);const tot=[...W.values()].reduce((a,o)=>a+o.s,0)||1;
  const top=new Set([...W.entries()].sort((a,b)=>b[1].s-a[1].s).slice(0,5).map(e=>e[0]));
  const rel=new Map();if(g("lRel",true))C.REL.forEach(r=>{if(Yp>=r[2]&&Yp<=r[3])r[0].forEach(n=>rel.set(nn(n),{tp:r[1],n:r[4],t:r[5],a:r[2],b:r[3],names:r[0]}));});
  const fmt=v=>(v>=100?Math.round(v/10)*10:Math.round(v)).toLocaleString("pt-BR");
  return {t,O,G,I,W,tot,top,rel,fmt,tv:[],seen:new Set(),TR,hv:g("lCtry",true)&&g("lCtryHov",false),showTv:g("lCtry",true)&&g("lTrade",true)&&g("lTv",false)};
}
function decor(src,LC){
  const TR=LC.TR,nn=C.tNorm;
  return fc(src.features.map(f=>{const p=f.properties;if(p.emp)return f;const k=nn(p.n),o=LC.W.get(k),sh=o?o.s/LC.tot:0,r=LC.rel.get(k);
    const tc=LC.O.has(k)?1:LC.G.has(k)?2:LC.I.has(k)?3:0,tz=!o?1:sh>=.2?1.5:sh>=.05?1.25:1,td=LC.t&&LC.W.size&&!o,tr=TR&&TR.Cc.has(p.t||p.n)?1:0;
    let to=td?.55:1;if(r)to=1;if(TR)to=tr?1:(TR.names?.9:.3);
    if(LC.showTv&&!LC.hv&&o&&LC.top.has(k)&&!LC.seen.has(k)){LC.seen.add(k);const txt=[o.o>=1?LC.fmt(o.o)+" kbpd":"",o.g>=1?LC.fmt(o.g)+" Mm³/d":""].filter(Boolean).join(" · ");if(txt)LC.tv.push(feat(f.geometry,{txt,tz}));}
    return {type:"Feature",geometry:f.geometry,properties:{...p,tc,tz,to,tr,rl:r?(r.tp==="a"?1:2):0,rt:r?(r.tp==="a"?"🤝 ":"⚔️ ")+r.n+" · clique para ler":""}};}));
}
function relPolys(Y,Yp){
  if(!g("lRel",true))return[];
  if(!RELG&&!relLoad){relLoad=true;fetch("rel.json").then(r=>r.json()).then(j=>{RELG=j;if(E.on)refresh();}).catch(()=>{});}
  const k=curP&&curP.base||"",G=RELG&&RELG[k]||{},seen=new Set(),o=[];
  C.REL.forEach(r=>{if(Yp>=r[2]&&Yp<=r[3])r[0].forEach(n=>{if(G[n]&&!seen.has(n)){seen.add(n);o.push(feat(G[n],{tp:r[1],n}));}});});return o;
}
// colunas de produção (marcadores HTML sobre as bacias)
const COLMAX=16000,COLH=130;
function colSvg(v,sc){
  const ho=v.o/COLMAX*COLH,hg=v.g*5.9/COLMAX*COLH,w=14,dx=7,dy=-4;
  const seg=(y0,y1,f,sd,tp,top)=>{let h=`<rect x="${-w/2}" y="${-y1}" width="${w}" height="${Math.max(0,y1-y0)}" fill="${f}"/><path d="M${w/2},${-y0}l${dx},${dy}v${-(y1-y0)}l${-dx},${-dy}z" fill="${sd}"/>`;if(top)h+=`<path d="M${-w/2},${-y1}l${dx},${dy}h${w}l${-dx},${-dy}z" fill="${tp}"/>`;return h;};
  const H=Math.max(1.5,ho+hg);let h=`<ellipse cx="${dx/2}" cy="${(dy-H)/2}" rx="${w*1.9}" ry="${H/2+16}" fill="url(#mlAura)"/><ellipse cx="${dx/2}" cy="${dy/2}" rx="${w*.85}" ry="${w*.32}" fill="#0003"/>`;
  if(ho>0)h+=seg(0,Math.max(ho,hg>0?ho:1.5),oilC(),"#000","#666",hg<=.01);
  if(hg>.01)h+=seg(ho,ho+hg,gasC(),"#c99400","#ffe580",true);
  h+=`<rect x="${-w/2}" y="${-H}" width="${w}" height="${H}" fill="none" stroke="#fff9" stroke-width=".6"/>`;
  h+=`<text x="${dx/2}" y="${-H+dy-5}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10.5" font-weight="700" paint-order="stroke" stroke="${col("--sea")}" stroke-width="3" fill="${col("--ink")}">≈ ${C.fmtN(v.o)} kbpd${v.g>.5?` · ${C.fmtN(v.g)} Mm³/d`:""}</text>`;
  return `<svg width="1" height="1" style="overflow:visible;display:block"><g transform="scale(${sc})">${h}</g></svg>`;
}
function cols(Yp,TR){
  if(!document.getElementById("mlAuraDefs")){const d=document.createElement("div");d.id="mlAuraDefs";d.style.cssText="position:absolute;width:0;height:0;overflow:hidden";d.innerHTML='<svg width="0" height="0"><defs><radialGradient id="mlAura"><stop offset="0%" stop-color="#fff" stop-opacity=".95"/><stop offset="55%" stop-color="#fff6c8" stop-opacity=".55"/><stop offset="100%" stop-color="#fff6c8" stop-opacity="0"/></radialGradient></defs></svg>';document.body.appendChild(d);}
  const on=g("lBcol",true)&&g("lBas",true),sc=Math.sqrt(C.FZ());
  if(colT){cancelAnimationFrame(colT);colT=0;}
  if(!on){colM.forEach(m=>m.remove());colM.clear();colV.clear();colY=null;return;}
  const Y=curY,D=C.BASINS.map(b=>({b,p:C.bprod(b,Yp)})).filter(d=>C.basOn(d.b,Y)&&(d.p.o+d.p.g)>.05||(colV.get(d.b.n)&&(colV.get(d.b.n).o+colV.get(d.b.n).g)>.05));
  const from=new Map(),to=new Map(),keep=new Set(D.map(d=>d.b.n));
  colM.forEach((m,n)=>{if(!keep.has(n)&&!colV.has(n)){m.remove();colM.delete(n);}});
  D.forEach(d=>{const n=d.b.n;let m=colM.get(n);
    if(!m){const el=document.createElement("div");el.style.cssText="cursor:pointer;width:0;height:0";
      el.addEventListener("click",e=>{e.stopPropagation();C.select({k:"b",d:d.b});});
      el.addEventListener("mousemove",e=>{const q=C.bprod(d.b,Math.min(curY,2026));C.tip(e,`${d.b.n} · ${Math.min(curY,2026)}: ≈ ${C.fmtN(q.o)} kbpd de petróleo · ≈ ${C.fmtN(q.g)} Mm³/d de gás`);});
      el.addEventListener("mouseleave",()=>C.untip());
      m=new maplibregl.Marker({element:el,anchor:"center",offset:[0,-11*sc]}).setLngLat(d.b.l).addTo(map);colM.set(n,m);}
    m.setOffset([0,-11*sc]);m.getElement().style.opacity=TR?.1:1;
    to.set(n,d.b.y<=Y?d.p:{o:0,g:0});from.set(n,colV.get(n)||{o:0,g:0});});
  const paint=f=>colM.forEach((m,n)=>{const a=from.get(n),b=to.get(n);if(!a||!b)return;const v={o:a.o+(b.o-a.o)*f,g:a.g+(b.g-a.g)*f};colV.set(n,v);m.getElement().innerHTML=colSvg(v,sc);});
  const done=()=>colM.forEach((m,n)=>{const t=to.get(n);if(!t||(t.o+t.g)<=.05){m.remove();colM.delete(n);colV.delete(n);}});
  const anim=colY!=null&&colY!==Yp&&!C.FXRM;colY=Yp;
  if(!anim){paint(1);done();return;}
  const t0=performance.now(),dur=650,step=()=>{const f=Math.min(1,(performance.now()-t0)/dur);paint(ease(f));if(f<1)colT=requestAnimationFrame(step);else{colT=0;done();}};paint(0);colT=requestAnimationFrame(step);
}
// entrada de campos, dutos e bacias novos no ano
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
// dutos que entram na parada da trilha: desenho progressivo
function cut(co,f){const len=a=>{let s=0;for(let i=1;i<a.length;i++)s+=Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]);return s;},T=co.reduce((s,a)=>s+len(a),0)*f,out=[];let acc=0;
  for(const a of co){const L=len(a);if(acc+L<=T){out.push(a);acc+=L;continue;}let need=T-acc;const r=[a[0]];for(let i=1;i<a.length;i++){const d=Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]);if(d>=need&&d>0){const u=need/d;r.push([a[i-1][0]+(a[i][0]-a[i-1][0])*u,a[i-1][1]+(a[i][1]-a[i-1][1])*u]);break;}need-=d;r.push(a[i]);}
    if(r.length>1)out.push(r);break;}return out;}
function drawFrame(){
  const src=map&&map.getSource("pdr");if(!src)return;
  if(!PDl.length||drawT==null){src.setData(EMPTY);return;}
  const t=performance.now()-drawT-900,f=t<0?0:ease(cl01(t/1800));
  src.setData(fc(PDl.map(ft=>({type:"Feature",geometry:{type:"MultiLineString",coordinates:cut(ft.geometry.coordinates,f)},properties:ft.properties}))));
  if(t>=1800){drawSet.clear();drawT=null;PDl=[];src.setData(EMPTY);refresh();return;}
  requestAnimationFrame(drawFrame);
}
E.draw=function(P,prevY){
  if(!map||!E.on||C.FXRM)return;
  const L=C.PIPES.filter(d=>d.L&&P.has(d.n)&&(prevY==null||!(d.y<=prevY)));if(!L.length)return;
  drawSet=new Set(L);drawT=performance.now();refresh();
};
// pulso verde dos campos e terminais da trilha
function pulse(TR){
  if(pulseRaf){cancelAnimationFrame(pulseRaf);pulseRaf=0;}
  if(!TR||C.FXRM||!map)return;
  let last=0;const step=now=>{if(!E.on||!C.TRL){pulseRaf=0;return;}
    if(now-last>33){last=now;const s=(1-Math.cos(2*Math.PI*((now%1600)/1600)))/2;
      if(map.getLayer("fld-pu")){map.setPaintProperty("fld-pu","circle-radius",["+",["get","r"],3+s*9]);map.setPaintProperty("fld-pu","circle-opacity",.2+.45*s);map.setPaintProperty("lng-pu","circle-radius",8+s*9);map.setPaintProperty("lng-pu","circle-opacity",.2+.45*s);}}
    pulseRaf=requestAnimationFrame(step);};
  pulseRaf=requestAnimationFrame(step);
}
function fzApply(){
  if(!map)return;const q=Math.sqrt(C.FZ()),T={"fld-t":12,"lng-t":10.5,"cit-t":11,"pipe-t":11,"pipe-tp":12.5,"exp-t":11.5,"c-tv":10.5,"bas-t":13.5,"c-ru":22,"h-emp-t":22,"sea-n0":15,"sea-n1":12,"sea-n2":11};
  for(const id in T)if(map.getLayer(id))map.setLayoutProperty(id,"text-size",T[id]*q);
  ["c-lab","c-hov","h-lab","h-hov"].forEach(id=>map.getLayer(id)&&map.setLayoutProperty(id,"text-size",["*",["coalesce",["get","tz"],1],12*q]));
}
E.fz=()=>{fzApply();refresh();};
E.cam=()=>map?{c:map.getCenter().toArray(),z:map.getZoom(),b:map.getBearing(),p:map.getPitch()}:null;
E.setCam=c=>map&&c&&map.easeTo({center:c.c,zoom:c.z,bearing:c.b,pitch:c.p,duration:900});
E.flyKz=function(ll,kz){const z0=map.cameraForBounds(HOME,{padding:14}).zoom,w=$("#mapbox").clientWidth;
  map.easeTo({center:ll,zoom:Math.max(.6,Math.min(14,z0+Math.log2(kz))),padding:{left:Math.round(w*.24),right:0,top:0,bottom:0},duration:750});};
E.test={fxStart,refresh,get V(){return fxPrev;},get map(){return map;}};
E.trail=()=>{if(map&&E.on)refresh();};
E.flyTrail=function(v,h){
  if(!map)return;const z0=map.cameraForBounds(HOME,{padding:14}).zoom,mob=matchMedia("(max-width:700px)").matches,w=$("#mapbox").clientWidth,ox=mob?0:Math.min(200,w*.14);
  const pad={left:Math.max(0,2*ox),right:Math.max(0,-2*ox),top:0,bottom:0};
  let center=[v[0],v[1]],zoom=Math.max(.6,Math.min(14,z0+Math.log2(mob?v[2]*.8:v[2])));
  // enquadramento: se dutos, campos, terminais ou marcadores da parada ficariam fora da tela, abre o zoom até caber tudo
  const P=trPts(h);if(P.length){let b=new maplibregl.LngLatBounds([center,center]);P.forEach(q=>b.extend(q));
    const cam=map.cameraForBounds(b,{padding:{left:pad.left+40,right:40,top:40,bottom:40}});
    // o centro de cameraForBounds já desconta o painel: sem zerar o padding, o deslocamento seria aplicado duas vezes
    if(cam&&cam.zoom<zoom){zoom=Math.max(.6,cam.zoom);const c=cam.center;center=[c.lng!=null?c.lng:c[0],c.lat!=null?c.lat:c[1]];pad.left=pad.right=0;}}
  map.easeTo({center,zoom,padding:pad,duration:C.FXRM?0:1500,easing:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2});
};
// pontos que a parada precisa mostrar: traçado dos dutos, campos, terminais, GNL e marcadores
function trPts(h){const o=[];if(!h)return o;
  (h.p||[]).forEach(n=>{const p=C.PIPES.find(x=>x.n===n);if(!p)return;const L=p.L||p.c;const walk=a=>{if(!Array.isArray(a))return;if(typeof a[0]==="number"&&a.length>=2)o.push([a[0],a[1]]);else a.forEach(walk);};walk(L);});
  (h.f||[]).forEach(n=>{const f=C.FIELDS.find(x=>x.n===n);if(f)o.push(f.c);});
  (h.h||[]).forEach(n=>{const b=C.HUBS.find(x=>x.n===n);if(b)o.push(b.c);});
  (h.l||[]).forEach(n=>{const b=(C.LNG||[]).find(x=>x.n===n);if(b&&b.c)o.push(b.c);});
  (h.s||[]).forEach(n=>{const r=(C.SEA||[]).find(x=>x.n===n);if(!r)return;const walk=a=>{if(!Array.isArray(a))return;if(typeof a[0]==="number"&&a.length>=2)o.push([a[0],a[1]]);else a.forEach(walk);};walk(r.L);});
  (h.m||[]).forEach(z=>o.push([z[0],z[1]]));
  return o.filter(q=>isFinite(q[0])&&isFinite(q[1]));}
// sombra do globo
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
function mkFlow(Pp,S,TR){
  FL=[];if(!flowOn())return;
  const add=(parts,kind,sp,tn)=>parts.forEach(co=>{if(co.length<2)return;const cum=[0];let minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;
    co.forEach((q,i)=>{if(i)cum.push(cum[i-1]+Math.hypot(q[0]-co[i-1][0],q[1]-co[i-1][1]));minx=Math.min(minx,q[0]);maxx=Math.max(maxx,q[0]);miny=Math.min(miny,q[1]);maxy=Math.max(maxy,q[1]);});
    const tot=cum[cum.length-1];if(tot>0)FL.push({co,cum,tot,kind,sp,bb:[minx,miny,maxx,maxy],ph:(co[0][0]*7.3+co[0][1]*3.1)%1});});
  Pp.forEach(f=>{const p=f.properties;if(p.s!=="on"||p.op<.3)return;add(f.geometry.coordinates,p.c===oilC()?"oil":"gas",16);});
  S.forEach(f=>{const p=f.properties;if(p.op<.3)return;add([f.geometry.coordinates],p.c===oilC()?"ship-oil":"ship-gas",26);});
  if(FL.length&&!flowRaf)flowRaf=requestAnimationFrame(flowFrame);
  if(!FL.length)map.getSource("flow")&&map.getSource("flow").setData(EMPTY);
}
function at(P,d){const c=P.cum;let lo=0,hi=c.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(c[m]<=d)lo=m;else hi=m;}
  const a=P.co[lo],b=P.co[hi],u=(d-c[lo])/((c[hi]-c[lo])||1),la=(a[1]+b[1])/2*Math.PI/180;
  return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,Math.atan2((b[0]-a[0])*Math.cos(la),b[1]-a[1])*180/Math.PI];}
function flowFrame(now){
  flowRaf=0;if(!E.on||!FL.length||!flowOn()){const sr=map&&map.getSource("flow");if(sr)sr.setData(EMPTY);return;}
  flowRaf=requestAnimationFrame(flowFrame);
  if(document.hidden||now-flowLast<45)return;flowLast=now;
  const z=map.getZoom(),dpp=360/(512*Math.pow(2,z)),b=map.getBounds(),w=b.getWest(),e=b.getEast(),so=b.getSouth(),no=b.getNorth(),t=now/1000,out=[],mg=3;
  const wrap=e-w>=360;
  FL.forEach(P=>{const q=P.bb;let sh=0;
    if(!wrap){// o mapa se repete: testa a cópia mais próxima da vista
      const mid=(w+e)/2,cx=(q[0]+q[2])/2;sh=Math.round((mid-cx)/360)*360;if(q[2]+sh<w-mg||q[0]+sh>e+mg||q[3]<so-mg||q[1]>no+mg)return;}
    const sp=Math.max(96*dpp,P.tot/26),v=P.sp*dpp,off=((t*v+P.ph*sp)%sp),fade=22*dpp;
    for(let d=off,i=0;d<P.tot;d+=sp,i++){const f=at(P,d),op=Math.min(1,d/fade,(P.tot-d)/fade)*.95;if(op<=.02)continue;
      const ic=P.kind==="oil"?"fl-barrel":P.kind==="gas"?"fl-flame-"+(((t*3+i)|0)%2?"a":"b"):P.kind==="ship-oil"?"fl-ship-oil":"fl-ship-gas",rot=P.kind[0]==="s"?f[2]:0;
      out.push({type:"Feature",geometry:{type:"Point",coordinates:[f[0]+sh,f[1]]},properties:{ic,rot,op,sz:P.kind[0]==="s"?.9:.82}});}});
  map.getSource("flow").setData({type:"FeatureCollection",features:out});
}

// ponto do meio (por comprimento) do traçado mais longo de um duto
function midPt(co){let best=co[0],bl=-1;co.forEach(l=>{let t=0;for(let k=1;k<l.length;k++)t+=Math.hypot(l[k][0]-l[k-1][0],l[k][1]-l[k-1][1]);if(t>bl){bl=t;best=l;}});
  let h=bl/2;for(let k=1;k<best.length;k++){const a=best[k-1],b=best[k],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d>=h&&d>0)return [a[0]+(b[0]-a[0])*h/d,a[1]+(b[1]-a[1])*h/d];h-=d;}return best[0];}
/* ---------- dados do ano: usa as mesmas regras do modo Atual ---------- */
function refresh(){
  if(!map||!E.on||curY==null||!curP||(mode==="h"&&!HD[curP.key]))return;const Y=curY,Yp=Math.min(Y,2026),sel=C.getSel(),sD=sel&&sel.d,sq=Math.sqrt(C.FZ());
  const oil=oilC(),gas=gasC(),sea=col("--sea"),ge=col("--gasEdge");
  const po=g("lPo",true),pg=g("lPg",true),pl=g("lPlan",true);
  const F=[],Pp=[],PT=[],S=[],L=[],H=[],B=[],BL=[],CT=[],EX=[],V=[],PD=[],TR=trSets();
  const fsz=g("lFsz",false),showOps=g("lOps",true),lreg=g("lReg",false),names=g("lNames",true);
  C.FIELDS.forEach((d,i)=>{if(!d.c||!C.fieldVisible(d,Y))return;
    const ac=C.fieldActive(d),hl=ac&&C.hlOn(),s=sD===d,pr=C.producing(d,Y),b=C.fBoe(d,Yp),o=d.ops&&C.opAt(d.ops,Yp);
    const rg=lreg&&o&&o[3]&&C.REG[o[3]]?col(C.REG[o[3]].c):null,cl=rg||(d.t==="oil"?oil:gas),hollow=!pr;
    const tn=!TR||TR.F.has(d.n)||hl;V.push({d,k:"pt",c:d.c,col:d.t==="oil"?oil:gas,t:d.t});
    const r=(fsz&&pr?((b?2.6+.26*Math.sqrt(b):3)+(s?2:0)):(s?7.5:5))*sq;
    F.push(feat({type:"Point",coordinates:d.c},{i,n:d.n,n2:names?d.n+(d.st==="und"?" (não desenvolvido)":d.st==="dev"?" (previsto)":""):"",ops:names&&showOps&&o?"\n"+o[2].split(" (")[0]:"",
      r,fill:hollow?sea:cl,stk:hollow?cl:(d.t==="gas"?ge:sea),op:(ac?1:.15)*(tn?1:.1),to:tn?1:.1,tg:TR&&tn?1:0,fo:fsz?.82:1,hl:hl?1:0,z:fsz&&pr?-b:0,
      tp:d.n+(d.st==="und"?" · não desenvolvido":d.st==="dev"?` · previsto ≈${d.y}`:` · produção desde ${d.e?"≈":""}${d.y}`)+(pr&&C.fprodTxt(d,Y)?` · ${Yp}: ${C.fprodTxt(d,Y)}`:"")}));});
  C.PIPES.forEach((d,i)=>{if(!d.L)return;const s=C.pipeStatus(d,Y);if(s==="hide"||!(d.t==="oil"?po:pg)||!(s==="on"?g("lPip",true):pl))return;
    const ac=C.activeBy(d.ops),hl=ac&&C.hlOn(),se=sD===d,fw=C.flowWidth(d,Y),tn=!TR||TR.P.has(d.n)||hl,w0=(s==="dead"?Math.max(fw??0,3.4):(fw??2.2))+(se?2.3:0),w=TR&&tn?Math.max(w0,3.5):w0,t=C.flowText(d,Y),co=C.pL(d).map(unw);
    const nm=g("lPname",false)&&tn?glyph(d.n.replace(/ \(.*\)$/,"")):"";if(nm&&TR)PT.push(feat({type:"Point",coordinates:midPt(co)},{nm}));
    const ft=feat({type:"MultiLineString",coordinates:co},{i,n:d.n,nm:TR?"":nm,s,w,c:d.t==="oil"?oil:gas,op:(s==="on"?.9:s==="plan"?.85:.7)*(ac?1:.12)*(tn?1:.1),sel:se?1:0,hl:hl?1:0,tg:TR&&tn?1:0,
      tp:d.n+(t?` · ${Math.min(Y,2025)}: ${t}`:"")});
    V.push({d,k:"ln",co,col:d.t==="oil"?oil:gas});
    (drawSet.has(d)?PD:Pp).push(ft);});
  const on=g("lSea",true),po2=g("lPo",true)||g("lOil",true),pg2=g("lPg",true)||g("lGas",true);
  C.SEA.forEach((d,i)=>{if(!d.L||!on||!(d.t==="oil"?po2:pg2)||!(Y>=d.y&&(d.y1==null||Y<=d.y1)))return;const se=sD===d;
    const tn=!TR||TR.Sr.has(d.n);if(TR&&tn&&TR.Sr.has(d.n))PT.push(feat({type:"Point",coordinates:midPt([unw(d.L)])},{nm:glyph(d.n.replace(/ \(.*\)$/,""))}));S.push(feat({type:"LineString",coordinates:unw(d.L)},{i,n:d.n,w:se?3.4:1.8,op:(se?1:.8)*(tn?1:.1),tg:TR&&tn?1:0,c:d.t==="oil"?oil:gas,sel:se?1:0,tp:d.n+" · clique para detalhes"}));});
  C.LNG.forEach((d,i)=>{if(!d.c||!on||!pg2||!(d.st==="plan"?Y>=2026&&g("lPlan",true):Y>=d.y))return;
    const tn=!TR||TR.Lg.has(d.n);L.push(feat({type:"Point",coordinates:d.c},{i,n:d.n,pl:d.st==="plan"?1:0,nm:names?d.n.replace(/ \(.*\)$/,""):"",op:tn?1:.1,tg:TR&&tn?1:0,tp:d.n+" · "+d.k+(d.y?" · desde "+d.y:" · previsto")}));});
  if(g("lHub",true))C.HUBS.forEach((d,i)=>{if(!d.c||!(d.y<=Y))return;const tn=!TR||TR.Hs.has(d.n);V.push({d,k:"pt",c:d.c,col:d.t==="oil"?oil:d.t==="gas"?gas:col("--verde"),t:d.t});H.push(feat({type:"Point",coordinates:d.c},{i,n:d.n,op:tn?1:.1,k:d.t==="oil"?"oil":d.t==="gas"?"gas":"ink",tp:d.n+" · "+d.k}));});
  if(g("lBas",true)){const o=(+($("#bOp")||{}).value||30)/100,bl=g("bLine",false);
    C.BASINS.forEach((d,i)=>{if(!d.g||!C.basOn(d,Y))return;const s=sD===d,cl=col(C.GRPC[d.grp]);
      const tn=!TR||TR.Bs.has(d.n);V.push({d,k:"pg",g:d.g,col:cl,grp:d.grp});
      B.push(feat(d.g,{i,n:d.n,col:cl,op:TR?(tn?Math.max(.5,o):.07):s?Math.min(.9,o+.15):o,lw:s?2.4:bl?1.5:0,tp:d.n}));
      if(d.l&&tn)BL.push(feat({type:"Point",coordinates:d.l},{n:d.n,col:cl}));});}
  const cm=($("#lCity")||{}).value||"off";
  if(cm!=="off")C.CITIES.forEach(d=>{if(!(d.f<=Y&&(cm==="all"||d.t===1)))return;let n=d.n;for(const [y,nm] of d.h)if(y<=Y)n=nm;else break;if(d.h.length&&Y<d.h[0][0])n=d.h[0][0]===d.f?d.h[0][1]:n;
    CT.push(feat({type:"Point",coordinates:d.c},{n,t:d.t}));});
  const set=(n,d)=>map.getSource(n).setData(d);
  const em=($("#lExp")||{}).value||"imp";
  if(em!=="off")C.EXP.forEach((d,i)=>{if(!d.c||!C.expVisible(d))return;V.push({d,k:"pt",c:d.c,col:col("--verde")});EX.push(feat({type:"Point",coordinates:d.c},{i,n:d.n,t:names?d.n+" · "+d.y:"",op:TR?.1:1,tp:d.n+" · "+d.y}));});
  const LC=labCtx(Yp,TR);
  if(mode==="h"){const dh=curP&&HD[curP.key];if(dh){LABS=mkLabs(curP,dh,Yp);const bn=bigName(curP);map.getSource("h-lab").setData(decor(fc(LABS.concat([feat({type:"Point",coordinates:dh.bc},{n:bn,t:bn,s:3000,emp:1})])),LC));}}
  else{LABS=CL.features;map.getSource("clab").setData(decor(CL,LC));}
  set("tv",fc(LC.tv));set("rel",fc(relPolys(Y,Yp)));set("exp",fc(EX));set("trp",fc(pins(TR)));
  PDl=PD;drawFrame();
  set("fields",fc(F));set("pipes",fc(Pp));set("ptl",fc(PT));set("sea",fc(S));set("lng",fc(L));set("hubs",fc(H));set("bas",fc(B));set("basl",fc(BL));set("cities",fc(CT));
  mkFlow(Pp,S,TR);
  E.apply();cols(Yp,TR);
  if(fxPrev&&fxY!=null&&fxY!==Y&&!C.FXRM){const neu=V.filter(x=>!fxPrev.has(x.d));if(neu.length)fxStart(neu);}
  fxPrev=new Set(V.map(x=>x.d));fxY=Y;
  pulse(TR);
}
/* ---------- base do mapa: plano | relevo | noturno, e OSM em alto detalhe ---------- */
const store={get:k=>{try{return localStorage.getItem(k);}catch(_){return null;}},set:(k,v)=>{try{localStorage.setItem(k,v);}catch(_){}}};
let maskDone=false;
function applyBase(){
  if(!map||!map.getLayer("relief"))return;
  const osm=osmOn&&!osmFail&&mode!=="h";
  if(baseMode==="relief"&&!maskDone){const land=topojson.merge(wtopo,wtopo.objects.countries.geometries),P=land.type==="Polygon"?[land.coordinates]:land.coordinates;
    map.getSource("seamask").setData(feat({type:"Polygon",coordinates:[[[-180,-89.9],[180,-89.9],[180,89.9],[-180,89.9],[-180,-89.9]],...P.map(p=>p[0])]},{}));maskDone=true;}
  vis(["relief","seamask"],baseMode==="relief");vis(["pipe-nl","fld-nl"],night());
  vis(["osm-bg","osm-water","osm-bord","osm-bru"],osm);
  const ramp=(a,b)=>["interpolate",["linear"],["zoom"],4.8,a,5.6,b];
  const set=(l,p,v)=>map.getLayer(l)&&map.setPaintProperty(l,p,v);
  set("ctry-f","fill-opacity",osm?ramp(1,0):1);set("h-mask","fill-opacity",baseMode==="relief"?0:osm?ramp(1,0):1);set("seamask","fill-opacity",osm?ramp(1,0):1);set("ctry-l","line-opacity",osm?ramp(1,0):1);
  set("ru-l","line-opacity",osm?ramp(.85,0):.85);set("osm-bg","background-opacity",ramp(0,1));
  set("relief","hillshade-exaggeration",relAmt);
  const n=$("#mlBaseNote");if(n)n.textContent=osmFail&&osmOn?"OSM indisponível (rede ou bloqueio): usando o Natural Earth.":"";
}
function relRow(){const r=$("#mlRelRow");if(r)r.hidden=baseMode!=="relief";}
function setBase(m){baseMode=m;store.set("atlasMLBase",m);relRow();cc.clear();if(map){restyle();refresh();applyBase();}const s=$("#mlBaseSel");if(s)s.value=m;}
/* ---------- opções do menu "Mapa" (nomes) ---------- */
const ALW=["Rússia","URSS","Império Russo"];
const vis=(ids,on)=>ids.forEach(i=>map.getLayer(i)&&map.setLayoutProperty(i,"visibility",on?"visible":"none"));
E.apply=function(){
  if(!map||curY==null)return;const hist=mode==="h",cl=g("lCtry",true),hv=cl&&g("lCtryHov",false);
  const main=hist?"h-lab":"c-lab",hov=hist?"h-hov":"c-hov",nm=["!",["has","emp"]],alw=["in",["get","n"],["literal",ALW]];
  vis(hist?["c-lab","c-hov"]:["h-lab","h-hov"],false);vis([main],cl);vis([hov],hv);vis(["h-emp-t"],hist&&cl);vis(["c-ru"],!hist&&cl);vis(["sea-n0","sea-n1","sea-n2"],cl);
  map.setFilter(main,hist?(hv?["all",nm,alw]:nm):(hv?alw:null));if(!hv)hovN="";map.setFilter(hov,hovN?["==",["get","n"],hovN]:NONE);
  vis(["cit-c","cit-t"],($("#lCity")||{}).value!=="off");
};
function hoverLab(pt){
  if(hovRaf||!E.on||!(g("lCtry",true)&&g("lCtryHov",false)))return;
  hovRaf=requestAnimationFrame(()=>{hovRaf=0;const Fe=LABS;let best="",bd=90*90;
    Fe.forEach(f=>{if(f.properties.emp||ALW.includes(f.properties.n))return;const q=map.project(f.geometry.coordinates),d=(q.x-pt.x)**2+(q.y-pt.y)**2;if(d<bd){bd=d;best=f.properties.n;}});
    if(best!==hovN){hovN=best;map.setFilter(mode==="h"?"h-hov":"c-hov",best?["==",["get","n"],best]:NONE);}});
}

/* ---------- interação ---------- */
let relCache=null;
function labRel(nm){const Yp=Math.min(curY,2026),k=C.tNorm(nm);let o=null;C.REL.forEach(r=>{if(Yp>=r[2]&&Yp<=r[3]&&r[0].some(n=>C.tNorm(n)===k))o={tp:r[1],n:r[4],t:r[5],a:r[2],b:r[3],names:r[0]};});return o;}
function pick(pt){
  const ls=pickL.map(x=>x[0]).filter(l=>map.getLayer(l)),r=map.queryRenderedFeatures([[pt.x-7,pt.y-7],[pt.x+7,pt.y+7]],{layers:ls});
  for(const [L,k] of pickL){const f=r.find(x=>x.layer.id===L);if(f)return {k,d:KIND[k]()[f.properties.i],f};}
  const ll=["c-lab","h-lab"].filter(l=>map.getLayer(l)&&map.getLayoutProperty(l,"visibility")!=="none"),lr=ll.length?map.queryRenderedFeatures([[pt.x-6,pt.y-6],[pt.x+6,pt.y+6]],{layers:ll}).find(x=>x.properties.rl>0):null;
  if(lr){const rr=C.tNorm?null:null,nm=lr.properties.n,rel=labRel(nm);if(rel)return {k:"r",d:{c:nm,r:rel},f:{properties:{tp:lr.properties.rt}}};}
  return null;
}
function wire(){
  map.on("click",e=>{const p=pick(e.point);if(p&&p.d)C.select({k:p.k,d:p.d});else if(C.getSel())C.closeInfo();});
  map.on("mousemove",e=>{hoverLab(e.point);const p=pick(e.point);map.getCanvas().style.cursor=p?"pointer":"";
    if(p&&p.f.properties.tp)C.tip(e.originalEvent,p.f.properties.tp);else C.untip();});
  map.on("mouseout",()=>{C.untip();if(hovN){hovN="";E.apply();}});
  const mp=$("#mapPanel");if(mp)mp.addEventListener("change",()=>{if(E.on)refresh();});
  const ci=$("#lCity");if(ci)ci.addEventListener("change",()=>{if(E.on)refresh();});
}

/* ---------- modos: atual (2026) e histórico (1914) ---------- */
async function go(y){
  curY=y;const P=period(y),hist=P.hist,chg=!curP||curP.key!==P.key;
  if(chg){
    if(hist){const d=await histData(P);if(curY!==y)return;
      map.getSource("emp").setData(d.emp);map.getSource("empl").setData(d.empl);map.getSource("hinner").setData(d.inner);map.getSource("hbase").setData(d.base||EMPTY);}
    curP=P;mode=hist?"h":"now";fxY=null;
    sov=hist&&(P.m==="ussr"||P.hk>=1918);
    if(hist){map.setPaintProperty("h-empl","line-dasharray",sov?undefined:[6.25,3.75]);restyle();}
  }
  const Yp=Math.min(y,2026);
  vis(["ctry-l"],!hist||!P.base);vis(["ru-f","ru-l"],!hist);vis(["crimea"],!hist&&Yp>=2014);vis(["h-emp","h-empl","h-mask"],hist);vis(["h-base","h-coast"],hist&&!!P.base);vis(["h-inner"],hist&&P.m==="ussr");
  applyBase();
  refresh();
}
E.year=function(y){if(!map||!E.on)return;go(y);};
E.sync=()=>refresh();

function ui(on){
  $("#map").style.visibility=on?"hidden":"";
  const h=$("#hint3d");if(h)h.hidden=true;
  $("#mlmap").hidden=!on;const mb=$("#mlBase");if(mb)mb.hidden=!on;if(!on){const sh=$("#mlshade");if(sh)sh.hidden=true;}
  document.querySelectorAll("#engSeg button").forEach(b=>b.classList.toggle("on",b.dataset.en===(on?"ml":"d3")));
  const ps=$("#proj");if(ps)ps.value=E.globe?"ortho":"mercator";
}
E.start=async function(){
  if(E.on||busy)return;busy=true;
  const box=$("#mapbox");let el=$("#mlmap");
  if(!el){el=document.createElement("div");el.id="mlmap";el.hidden=true;box.insertBefore(el,$("#tip"));
  }
  $("#lod").hidden=false;$("#lod").textContent="Carregando o MapLibre…";
  try{
    await loadLib();await loadFonts();if(!glyphProto.done){glyphProto();glyphProto.done=1;}
    if(!map){
      if(!wtopo)wtopo=C.WT||await fetch("world_hi.json").then(r=>r.json());
      map=window.__mlMap=new maplibregl.Map({container:"mlmap",style:{version:8,glyphs:GLYPHS,sources:{},layers:[{id:"sea",type:"background",paint:{"background-color":col("--sea")}}]},bounds:HOME,fitBoundsOptions:{padding:14},minZoom:.6,maxZoom:14,attributionControl:false,renderWorldCopies:true});
      map.addControl(new maplibregl.AttributionControl({compact:true,customAttribution:"Atlas: dados próprios · Natural Earth"}),"bottom-right");
      map.on("error",e=>{console.warn("[ml]",(e&&e.error&&e.error.message||String(e)).slice(0,220));if(e&&e.sourceId==="osm"&&!osmFail){osmFail=true;applyBase();}});
      await new Promise(ok=>map.once("load",ok));
      STY.push(["sea",{"background-color":()=>col("--sea")}]);
      icons();addLayers();fzApply();
      map.getSource("ctry").setData(topojson.feature(wtopo,wtopo.objects.countries));map.getSource("ctryl").setData(lines(topojson.mesh(wtopo,wtopo.objects.countries)));map.getSource("hcoast").setData(lines(topojson.mesh(wtopo,wtopo.objects.countries,(x,y)=>x===y&&!C.USSR_IDS.has(x.id))));
      map.getSource("grat").setData(d3.geoGraticule().step([10,10])());
      {const rg=topojson.feature(wtopo,{type:"GeometryCollection",geometries:wtopo.objects.countries.geometries.filter(x=>String(x.id)==="643")}).features;
       const ru=fc(rg);map.getSource("ru").setData(ru);map.getSource("ru-l").setData(fc(rg.map(f=>feat(lines(rings(f.geometry)),{}))));}
      if(C.crimea&&C.crimea.coordinates.length)map.getSource("crimea").setData(feat(C.crimea,{}));
      CL=fc(C.COUNTRIES.map(d=>feat({type:"Point",coordinates:d[1]},{n:d[0],s:d[2]||1})));map.getSource("clab").setData(CL);
      map.getSource("ctrlab").setData(feat({type:"Point",coordinates:[126,65]},{n:"Rússia"}));
      map.getSource("seal").setData(fc(SEAN.map(d=>feat({type:"Point",coordinates:[d[1],d[2]]},{n:d[0],t:d[3]}))));
      wire();map.on("render",shade);map.keyboard.disable();midDrag();
      if(store.get("atlasProj")==="ortho"){E.globe=true;try{map.setProjection({type:"globe"});}catch(_){}}
      {const sv=store.get("atlasMLBase");if(["flat","relief","night"].includes(sv))baseMode=sv;const ra=+store.get("atlasMLRel");if(ra>=0&&ra<=100&&store.get("atlasMLRel")!=null)relAmt=ra/100;osmOn=store.get("atlasMLOsm")==="1";
       const bs=$("#mlBaseSel"),rr=$("#mlRelAmt"),oo=$("#mlOsm");bs.value=baseMode;relRow();rr.value=Math.round(relAmt*100);$("#mlRelV").textContent=Math.round(relAmt*100)+"%";oo.checked=osmOn;
       bs.addEventListener("change",()=>setBase(bs.value));
       rr.addEventListener("input",()=>{relAmt=rr.value/100;$("#mlRelV").textContent=rr.value+"%";store.set("atlasMLRel",rr.value);applyBase();});
       oo.addEventListener("change",()=>{osmOn=oo.checked;store.set("atlasMLOsm",osmOn?"1":"0");applyBase();});}
      new MutationObserver(()=>{if(E.on){restyle();refresh();}}).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme","class"]});
      matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{if(E.on){restyle();refresh();}});
    }
    E.on=true;curY=null;curP=null;mode="now";ui(true);map.resize();cc.clear();restyle();E.year(C.getYear());applyBase();
  }catch(err){console.error(err);E.on=false;$("#mlmap")&&($("#mlmap").hidden=true);ui(false);alert("Não foi possível iniciar o MapLibre (precisa de WebGL).");}
  $("#lod").hidden=true;busy=false;
};
E.stop=function(){if(!E.on)return;E.on=false;C.untip();ui(false);const m=$("#map");if(m)m.style.visibility="";};
E.fly=function(b){map.fitBounds(b,{padding:14,duration:1200,essential:false});};

/* ---------- controles: mesma resposta do modo Atual (zoom ×1,6 em 220 ms) ---------- */
const ease=t=>1-Math.pow(1-t,3),STEP=Math.log2(1.6);
const zb=d=>map.easeTo({zoom:map.getZoom()+d,duration:220,easing:ease});
function setProj(v){E.globe=v==="ortho";store.set("atlasProj",v);try{map.setProjection({type:E.globe?"globe":"mercator"});}catch(_){}if(!E.globe)map.easeTo({pitch:0,bearing:0,duration:400});ui(true);}
document.addEventListener("click",e=>{
  if(!E.on)return;const b=e.target.closest("#zReset,#zWorld");if(!b)return;
  e.stopImmediatePropagation();
  if(b.id==="zReset")E.fly(HOME);else E.fly(WORLD);
},true);
{const ps=document.getElementById("proj");if(ps)ps.addEventListener("change",()=>{if(E.on&&map)setProj(ps.value);});}
// botão do meio do mouse: arrastar gira (horizontal) e inclina (vertical) o mapa e o globo
function midDrag(){
  const cv=map.getCanvasContainer();let d=null;
  cv.addEventListener("mousedown",e=>{if(e.button!==1)return;e.preventDefault();d={x:e.clientX,y:e.clientY,b:map.getBearing(),p:map.getPitch()};cv.style.cursor="grabbing";});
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
  else if(k==="r")E.fly(HOME);else if(k==="m")E.fly(WORLD);else h=false;
  if(h){e.preventDefault();e.stopImmediatePropagation();}
},true);

})();
