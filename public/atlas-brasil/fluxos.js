/* fluxos.js: modo "Fluxos" do gráfico (Sankey de bacias → rotas → destinos), para petróleo (kbpd) e gás (Mm³/d) no Brasil.
   Usa os dados de data.js: BPROD (bacias), OIL/GAS (produção), TTOT e TRADE (exportações por país), FLOW (vazão dos dutos).
   Acompanha o ano da linha do tempo (aria-valuetext de #year) e anima larguras, posições, cores e números entre anos. */
(function(){
"use strict";
if(typeof BPROD==="undefined"||typeof FLOW==="undefined"||typeof TRADE==="undefined")return;
const $=s=>document.querySelector(s);
const KO=20.08,KG=1000/365;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const SVGNS="http://www.w3.org/2000/svg";

/* ---------- classes de destino ---------- */
const CL={br:"#e0a100",asia:"#d97706",us:"#3b82e0",eu:"#7b6fe0",latam:"#2e9e5b",oth:"#9aa0a6"};
const CORDER=["br","asia","us","eu","latam","oth"];
const ASIA=new Set(["China","Índia","Singapura","Coreia do Sul","Japão"]);
const US_SET=new Set(["Estados Unidos","Canadá","México"]);
const EU_SET=new Set(["Espanha","Países Baixos","Portugal","Reino Unido","França","Itália","Alemanha"]);
const LATAM=new Set(["Chile","Uruguai","Argentina","Bolívia","Peru","Colômbia","Paraguai","Venezuela","Guiana","Suriname","Trinidad e Tobago"]);
function cls(n){
 if(n==="Brasil")return "br";
 if(n==="Outros (sem detalhe)")return "oth";
 if(ASIA.has(n))return "asia";
 if(US_SET.has(n))return "us";
 if(EU_SET.has(n))return "eu";
 if(LATAM.has(n))return "latam";
 return "oth";}
function legend(){
 return {br:"Brasil (consumo e refino internos)",
  asia:"Ásia (China, Índia, Singapura, Coreia)",
  us:"América do Norte (EUA)",
  eu:"Europa (Espanha, Países Baixos, Portugal)",
  latam:"América Latina (Chile, Uruguai, Cone Sul)",
  oth:"Sem detalhe por país"};}

/* ---------- bandeiras ---------- */
const FLAG={"Brasil":"br","Argentina":"ar","Angola":"ao","Bolívia":"bo","Chile":"cl","Colômbia":"co","Guiana":"gy","Nigéria":"ng","Noruega":"no","Peru":"pe","Portugal":"pt","Paraguai":"py","Catar":"qa","Suriname":"sr","Trinidad e Tobago":"tt","Uruguai":"uy","Venezuela":"ve","China":"cn","Estados Unidos":"us","Espanha":"es","Países Baixos":"nl","Índia":"in","Iraque":"iq","Arábia Saudita":"sa","Irã":"ir","Argélia":"dz","Rússia":"ru","Reino Unido":"gb","França":"fr","Itália":"it","Alemanha":"de","Singapura":"sg","Coreia do Sul":"kr","Japão":"jp"};
const flagOf=n=>FLAG[n]||null;
const flagHref=cc=>typeof window.flagSrc==="function"?window.flagSrc(cc):("../atlas-shared/flags/"+cc+".svg");

/* ---------- séries ---------- */
const Y_MAX=2026;
function ip(T,y){
 if(!T)return null;const ks=Object.keys(T).map(Number).sort((a,b)=>a-b);if(!ks.length||y<ks[0])return null;
 if(y>=ks[ks.length-1])return T[ks[ks.length-1]];
 for(let i=1;i<ks.length;i++)if(y<=ks[i]){const a=ks[i-1],b=ks[i];return T[a]+(T[b]-T[a])*(y-a)/(b-a);}return null;}
const flowOf=(name,y)=>{const f=FLOW[name];if(!f)return null;const v=ip(f.p,y);return v==null?null:v*(f.u==="Mt"?KO:KG);};
const sumFlow=(names,y)=>{let s=null;names.forEach(n=>{const v=flowOf(n,y);if(v!=null)s=(s||0)+v;});return s;};
const bAt=(A,y)=>{if(!A||!A.length||y<A[0][0])return 0;for(let i=1;i<A.length;i++)if(y<=A[i][0]){const[a,va]=A[i-1],[b,vb]=A[i];return va+(vb-va)*(y-a)/(b-a);}return A[A.length-1][1];};

function production(f,y){
 if(f==="o"){const v=ip(OIL,y);return v==null?null:v;}
 const v=ip(GAS,y);return v==null?null:v;}

function tradeAt(y){
 const T=TRADE;let i=-1;T.forEach((b,j)=>{if(b.y<=y)i=j;});if(i<0)return null;
 let s0=0;for(let j=i;j>=0;j--)if(T[j].brk){s0=j;break;}
 const out={};
 ["oe","ge"].forEach(k=>{let p=-1;for(let j=i;j>=s0;j--)if(T[j][k]){p=j;break;}if(p<0){out[k]=[];return;}
  let q=-1;for(let j=i+1;j<T.length;j++){if(T[j].brk)break;if(T[j][k]){if(T[j].y-T[p].y<=2)q=j;break;}}
  const A=T[p][k],B=q>=0?T[q][k]:null,t=B?(y-T[p].y)/(T[q].y-T[p].y):0;
  const names=new Set([...Object.keys(A),...Object.keys(B||{})]);
  out[k]=[...names].map(n=>{const v0=A[n]||0,v1=B?(B[n]||0):v0;return [n,v0+(v1-v0)*t];}).filter(r=>r[1]>0.05);});
 return out;}
const tnorm=n=>n.replace(/\s*\(.*\)\s*$/,"").trim();

/* ---------- bacias e rotas brasileiras ---------- */
const B={
 sa:"Santos",ca:"Campos",es:"Espírito Santo",re:"Recôncavo",se:"Sergipe-Alagoas",
 po:"Potiguar",cm:"Camamu-Almada",so:"Solimões",pa:"Parnaíba",me:"Margem Equatorial",pe:"Pelotas"
};
const BORD=[B.sa,B.ca,B.es,B.re,B.se,B.po,B.cm,B.so,B.pa,B.me,B.pe,"Outras bacias"];
const ROUTES={
 o:[
  {id:"ex_se",sea:1,lab:"Exportação Sudeste (FPSOs / Açu)",desc:"Transbordo em mar aberto e terminais do Sudeste (Açu, Angra/TEBIG, TEBAR)",F:null,y0:2001,min:5,
   dst:{"China":8,"Estados Unidos":5,"Espanha":4,"Países Baixos":4,"Portugal":3,"Chile":3,"Índia":3,"Uruguai":2,"Singapura":2,"Coreia do Sul":2},
   src:{[B.sa]:8,[B.ca]:5,[B.es]:2}},
  {id:"ex_ne",sea:1,lab:"Exportação Nordeste (TEMADRE / Suape)",desc:"Embarques históricos e recentes a partir de portos do Nordeste",F:null,y0:1995,min:2,
   dst:{"Estados Unidos":3,"Espanha":2,"Portugal":2,"Chile":2,"Países Baixos":2,"Uruguai":1,"China":1},
   src:{[B.re]:4,[B.se]:4,[B.po]:4}}
 ],
 g:[
  {id:"g_ps",domRoute:1,lab:"Rotas 1/2/3 e Mexilhão (Pré-Sal)",desc:"Gasodutos submarinos de Santos e Campos até Caraguatatuba, Cabiúnas e Itaboraí",
   F:y=>sumFlow(["Rota 1 (Pré-Sal–Caraguatatuba)","Rota 2 (Pré-Sal–Cabiúnas)","Rota 3 (Pré-Sal–Itaboraí)","Gasoduto Mexilhão"],y),y0:2011,min:0.5,
   dst:{"Brasil":10},src:{[B.sa]:8,[B.ca]:3}},
  {id:"g_ne",domRoute:1,lab:"Malha Sudeste–Nordeste (NTS / TAG / GASENE)",desc:"Interligação costeira de gás de Campos, ES, BA, SE, AL e RN",
   F:y=>sumFlow(["GASENE (Cacimbas–Catu)","GASCAV (Cabiúnas–Vitória)","GASEB / GASALP (Sergipe–PE)","Nordestão (Guamaré–Cabo)","GASCAR (Campinas–Rio)"],y),y0:1974,min:0.2,
   dst:{"Brasil":8},src:{[B.ca]:5,[B.es]:6,[B.re]:4,[B.se]:4,[B.po]:4,[B.cm]:6}},
  {id:"g_in",domRoute:1,lab:"Interior (Urucu–Manaus e Parnaíba)",desc:"Produção isolada na Amazônia (GASCOM) e térmica no Maranhão (Eneva)",
   F:y=>sumFlow(["Urucu–Coari–Manaus"],y),y0:1988,min:0.2,
   dst:{"Brasil":6},src:{[B.so]:8,[B.pa]:8}}
 ]
};
const ROUTE_ORDER={o:["int","ex_se","ex_ne"],g:["g_ps","g_ne","g_in","int"]};
const ROUTE_LAB={int:{o:"Refino e consumo interno (Transpetro)",g:"Rede local e consumo offshore"}};
const OIL_BASIN_SPLIT={
 [B.sa]:{int:0.45,ex_se:0.55,ex_ne:0},
 [B.ca]:{int:0.65,ex_se:0.35,ex_ne:0},
 [B.es]:{int:0.70,ex_se:0.30,ex_ne:0},
 [B.re]:{int:0.80,ex_se:0.02,ex_ne:0.18},
 [B.se]:{int:0.82,ex_se:0.02,ex_ne:0.16},
 [B.po]:{int:0.85,ex_se:0.02,ex_ne:0.13},
 [B.cm]:{int:0.85,ex_se:0.02,ex_ne:0.13},
 [B.so]:{int:1.00,ex_se:0,ex_ne:0},
 [B.pa]:{int:1.00,ex_se:0,ex_ne:0},
 [B.me]:{int:0.40,ex_se:0.60,ex_ne:0},
 [B.pe]:{int:0.50,ex_se:0.50,ex_ne:0},
 "Outras bacias":{int:0.90,ex_se:0.06,ex_ne:0.04}
};
const NE_BASINS=new Set([B.re,B.se,B.po,B.cm]);
const SHORT_LAB={
 "Refino e consumo interno (Transpetro)":"Refino interno",
 "Exportação Sudeste (FPSOs / Açu)":"Export. Sudeste",
 "Exportação Nordeste (TEMADRE / Suape)":"Export. Nordeste",
 "Brasil (consumo interno)":"Brasil (interno)",
 "Rotas 1/2/3 e Mexilhão (Pré-Sal)":"Rotas 1/2/3 (Pré-Sal)",
 "Malha Sudeste–Nordeste (NTS / TAG / GASENE)":"Malha SE–NE",
 "Interior (Urucu–Manaus e Parnaíba)":"Interior (AM/MA)",
 "Rede local e consumo offshore":"Rede local / offshore"
};

/* ---------- modelo por ano ---------- */
function build(f,y,dom,sea){
 const unit=f==="o"?"kbpd":"Mm³/d",P=production(f,y);
 const first=f==="o"?1939:1955;
 if(P==null||y<first)return {empty:true,f,y,unit,msg:f==="o"?"Antes de 1939 (Lobato) não há produção comercial de petróleo registrada.":"Antes de 1955 não há produção comercial de gás registrada."};
 const tr=y>=1955?tradeAt(y):null;
 let C=(tr?tr[f+"e"]:[]).map(r=>[tnorm(r[0]),f==="g"?r[1]*KG:r[1]]);
 const merged=new Map();C.forEach(([n,v])=>merged.set(n,(merged.get(n)||0)+v));
 C=[...merged];
 let sumC=C.reduce((s,r)=>s+r[1],0);
 const TT=typeof TTOT!=="undefined"?ip(TTOT[f],y):null;
 const tot=TT!=null&&sumC>0?TT*(f==="g"?KG:1):sumC;
 let resid=Math.max(0,tot-sumC);if(sumC>P){const k=P/sumC;C=C.map(r=>[r[0],r[1]*k]);sumC=P;resid=0;}
 if(sumC+resid>P)resid=Math.max(0,P-sumC);
 const countries=C.slice();if(resid>0.5)countries.push(["Outros (sem detalhe)",resid]);
 const E=sumC+resid,D=Math.max(0,P-E),Dreal=D;
 if(E<0.5&&!dom)return {empty:true,f,y,unit,msg:"Sem exportação registrada neste ano.",P,E,D:Dreal};

 /* bacias */
 const bas=BASINS.map(b=>b.n).filter(n=>BPROD[n]);
 const raw=n=>bAt(BPROD[n][f],Math.min(y,2026));
 let bv=bas.map(n=>[n,raw(n)]).filter(r=>r[1]>0.01);
 let sb=bv.reduce((a,r)=>a+r[1],0);
 if(sb>P){bv=bv.map(r=>[r[0],r[1]*P/sb]);sb=P;}
 if(P-sb>0.5)bv.push(["Outras bacias",P-sb]);

 const routes=[];
 ROUTES[f].forEach(r=>{
  let F=r.F?r.F(y):null,active;
  if(r.F&&F!=null)active=F>=r.min;else active=r.y0!=null&&y>=r.y0&&(!r.y1||y<=r.y1);
  if(r.F&&F==null)active=r.y0!=null&&y>=r.y0;
  if(!active)return;routes.push(Object.assign({},r,{F:F}));});

 let Rt=[],X=[];
 if(f==="o"){
  const nR=routes.length,nC=countries.length;
  const w=routes.map(r=>countries.map(([n])=>n==="Outros (sem detalhe)"?1:(r.dst[n]||0)));
  countries.forEach(([n],j)=>{if(!routes.some((r,i)=>w[i][j]>0)&&nR)w[0][j]=1;});
  const neProd=bv.filter(([bn])=>NE_BASINS.has(bn)).reduce((a,[,v])=>a+v,0);
  const sNe=neProd>0.1?Math.min(neProd*(y>=2010?0.22:0.35),E*(y>=2010?0.04:0.15)):0;
  const sSe=Math.max(1,E-sNe);
  const s=routes.map(r=>r.id==="ex_se"?sSe:(r.id==="ex_ne"?(nR===1?Math.max(1,sNe):sNe):1));
  for(let it=0;it<40;it++){
   X=routes.map(()=>new Array(nC).fill(0));
   countries.forEach(([n,v],j)=>{let d=0;routes.forEach((r,i)=>d+=w[i][j]*s[i]);if(d>0)routes.forEach((r,i)=>X[i][j]=v*w[i][j]*s[i]/d);});
  }
  Rt=X.map(a=>a.reduce((x,y2)=>x+y2,0));
 }else{
  // Gás: toda a produção vai para o Brasil, distribuída entre os corredores de dutos ativos pelo FLOW / produção das bacias
  const weights=routes.map(r=>Math.max(0.5,r.F||2));
  const rem=Math.max(0,P*0.18);
  const corTot=Math.max(0,P-rem);
  const sw=weights.reduce((a,b)=>a+b,0)||1;
  Rt=weights.map(w=>corTot*w/sw);
 }

 const mids=[];
 if(f==="o"){
  if(D>0.05||!routes.length)mids.push({id:"int",lab:ROUTE_LAB.int[f],v:D,routeIdx:-1});
  routes.forEach((r,i)=>{if(Rt[i]>0.05)mids.push({id:r.id,lab:r.lab,desc:r.desc,v:Rt[i],routeIdx:i,F:r.F,known:false});});
 }else{
  routes.forEach((r,i)=>{if(Rt[i]>0.05)mids.push({id:r.id,lab:r.lab,desc:r.desc,v:Rt[i],routeIdx:i,F:r.F,known:r.F!=null,dom:true});});
  const rem=Math.max(0,P-Rt.reduce((a,b)=>a+b,0));
  if(rem>0.05||!mids.length)mids.push({id:"int",lab:ROUTE_LAB.int.g,v:rem||P,routeIdx:-1,dom:true});
 }
 mids.sort((a,b)=>ROUTE_ORDER[f].indexOf(a.id)-ROUTE_ORDER[f].indexOf(b.id));

 /* bacia × rota (IPF) */
 const L=bv.map(([bn,bval])=>mids.map(m=>{
  if(f==="o"){
   const sp=OIL_BASIN_SPLIT[bn]||OIL_BASIN_SPLIT["Outras bacias"];
   const w=sp[m.id]??0;
   return w>0?Math.max(0.001,bval*w):0;
  }
  const sw=m.routeIdx<0?1:(routes[m.routeIdx].src[bn]||0);
  return (sw+0.04)*bval;
 }));
 mids.forEach((m,i)=>{
  let cs=0;L.forEach(r=>cs+=r[i]);
  if(cs<=1e-9)L.forEach((r,b)=>{r[i]=bv[b][1]*0.01+0.001;});
 });
 for(let it=0;it<80;it++){
  L.forEach((row,b)=>{const t=row.reduce((x,y2)=>x+y2,0);if(t>0)for(let i=0;i<row.length;i++)row[i]*=bv[b][1]/t;});
  mids.forEach((m,i)=>{let t=0;L.forEach(r=>t+=r[i]);if(t>0)L.forEach(r=>r[i]*=m.v/t);});}

 const nodes=[],links=[];
 bv.forEach(([bn],b)=>{const v=L[b].reduce((x,y2)=>x+y2,0);if(v>0.01)nodes.push({id:"b:"+bn,col:0,lab:bn,v,cls:"br"});});
 mids.forEach(m=>nodes.push({id:"r:"+m.id,col:1,lab:m.lab,desc:m.desc,v:m.v,cls:"br",F:m.F,known:m.known,dom:m.routeIdx<0||!!m.dom}));
 bv.forEach(([bn],b)=>mids.forEach((m,i)=>{const v=L[b][i];if(v>0.01)links.push({s:"b:"+bn,t:"r:"+m.id,v,k:"bm"});}));

 const dest=[];
 if(D>0.05)dest.push({id:"d:Brasil",lab:"Brasil (consumo interno)",cls:"br",items:[["Brasil",D,-1]],flag:"br"});
 const keepN=12,minShare=0.012;
 const idxs=countries.map((c,j)=>j).sort((a,b)=>countries[b][1]-countries[a][1]);
 const groups={};
 idxs.forEach((j,rank)=>{const [n,v]=countries[j];const c=cls(n);
  if(n!=="Outros (sem detalhe)"&&(rank<keepN||v>=minShare*E)&&v>=0.05)dest.push({id:"d:"+n,lab:n,cls:c,items:[[n,v,j]],flag:flagOf(n)});
  else if(n==="Outros (sem detalhe)")dest.push({id:"d:oth",lab:"Outros (sem detalhe)",cls:"oth",items:[[n,v,j]],flag:null});
  else{(groups[c]=groups[c]||[]).push([n,v,j]);}});
 const GL={asia:"Outros da Ásia",us:"Outros da América do Norte",eu:"Outros da Europa",latam:"Outros da América Latina",br:"Outros",oth:"Outros"};
 Object.keys(groups).forEach(c=>{const it=groups[c];if(it.length===1){dest.push({id:"d:"+it[0][0],lab:it[0][0],cls:c,items:it,flag:flagOf(it[0][0])});}else dest.push({id:"d:g"+c,lab:GL[c]||"Outros",cls:c,items:it,flag:null,group:true});});
 dest.forEach(d=>{d.v=d.items.reduce((a,r)=>a+r[1],0);nodes.push({id:d.id,col:2,lab:d.lab,v:d.v,cls:d.cls,flag:d.flag,items:d.items.length>1?d.items.map(r=>[r[0],r[1]]):null});});

 if(f==="o"){
  if(D>0.05)links.push({s:"r:int",t:"d:Brasil",v:D,k:"md"});
  mids.forEach(m=>{if(m.routeIdx<0)return;dest.forEach(d=>{let v=0;d.items.forEach(it=>{if(it[2]>=0)v+=X[m.routeIdx][it[2]];});if(v>0.01)links.push({s:"r:"+m.id,t:d.id,v,k:"md",cls:d.cls});});});
 }else{
  mids.forEach(m=>{if(m.v>0.01)links.push({s:"r:"+m.id,t:"d:Brasil",v:m.v,k:"md",cls:"br"});});
 }
 links.forEach(l=>{if(l.k==="md"&&!l.cls)l.cls="br";});

 const drop=new Set();
 if(!dom){if(f==="o"){drop.add("r:int");drop.add("d:Brasil");}else{return {empty:true,f,y,unit,msg:"A produção nacional de gás natural é consumida integralmente no mercado interno.",P,E,D:Dreal};}}
 if(!sea)routes.forEach(r=>{if(r.sea)drop.add("r:"+r.id);});
 if(drop.size){
  const L2=links.filter(l=>!drop.has(l.s)&&!drop.has(l.t));
  const N2=nodes.filter(n=>!drop.has(n.id));
  N2.forEach(n=>{n.v=n.col===2?L2.filter(l=>l.t===n.id).reduce((x,l)=>x+l.v,0):L2.filter(l=>l.s===n.id).reduce((x,l)=>x+l.v,0);});
  const keep=new Set(N2.filter(n=>n.v>0.01).map(n=>n.id));
  const N3=N2.filter(n=>keep.has(n.id)),L3=L2.filter(l=>keep.has(l.s)&&keep.has(l.t));
  const Ex=N3.filter(n=>n.col===2&&n.id!=="d:Brasil").reduce((x,n)=>x+n.v,0),Pn=N3.filter(n=>n.col===2).reduce((x,n)=>x+n.v,0);
  if(Pn<0.5)return {empty:true,f,y,unit,msg:"Sem exportação registrada neste ano.",P,E,D:Dreal};
  return {f,y,unit,P:Pn,Pall:P,E,Ex,D,Dreal,dom,sea,nodes:N3,links:L3,ndest:dest.length,est:{}};}
 return {f,y,unit,P,Pall:P,E,Ex:E,D,Dreal,dom,sea,nodes,links,ndest:dest.length,est:{}};}

function summarizeModel(M){
 if(!M||M.empty||!M.nodes)return M;
 const byC=[[],[],[]];M.nodes.forEach(n=>byC[n.col].push(n));
 const bKeep=new Set(byC[0].filter(n=>n.id!=="b:Outras bacias").sort((a,b)=>b.v-a.v).slice(0,4).map(n=>n.id));
 const rEx=byC[1].filter(n=>n.id!=="r:int").sort((a,b)=>b.v-a.v);
 const rKeep=new Set([...(byC[1].some(n=>n.id==="r:int")?["r:int"]:[]),...rEx.slice(0,4).map(n=>n.id)]);
 const dKeep=new Set();
 byC[2].forEach(n=>{if(n.id==="d:Brasil")dKeep.add(n.id);});
 byC[2].filter(n=>n.id!=="d:Brasil"&&n.id!=="d:oth"&&!n.id.startsWith("d:g")).sort((a,b)=>b.v-a.v).slice(0,5).forEach(n=>dKeep.add(n.id));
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
 addGrp("b:Outras",0,"Outras bacias","br",bOth);
 addGrp("r:out",1,"Outras rotas","br",rOth);
 addGrp("d:out",2,"Outros países","oth",dOth);
 const lMap=new Map();
 M.links.forEach(l=>{
  const s=mapId.get(l.s)||l.s,t=mapId.get(l.t)||l.t,k=s+">"+t;
  const curL=lMap.get(k);
  if(curL)curL.v+=l.v;
  else lMap.set(k,{s,t,v:l.v,k:l.k,cls:t==="d:out"?"oth":l.cls});
 });
 return Object.assign({},M,{nodes,links:[...lMap.values()],summarized:true});
}

/* ---------- layout ---------- */
function layout(M,W,H,fixedMax){
 const cols=[[],[],[]];
 const ordB=n=>{if(n.id==="b:Outras"||n.lab==="Outras bacias")return 999;const i=BORD.indexOf(n.lab);return i<0?99:i;};
 M.nodes.forEach(n=>cols[n.col].push(n));
 cols[0].sort((a,b)=>ordB(a)-ordB(b));
 cols[1].sort((a,b)=>{if(a.id==="r:out")return 1;if(b.id==="r:out")return -1;const o=ROUTE_ORDER[M.f];return o.indexOf(a.id.slice(2))-o.indexOf(b.id.slice(2));});
 cols[2].sort((a,b)=>{
  if(a.id==="d:Brasil")return -1;if(b.id==="d:Brasil")return 1;
  if(a.id==="d:out")return 1;if(b.id==="d:out")return -1;
  if(M.summarized)return b.v-a.v;
  const ca=CORDER.indexOf(a.cls),cb=CORDER.indexOf(b.cls);if(ca!==cb)return ca-cb;return b.v-a.v;});
 const gap=n=>Math.max(3,Math.min(10,H/(Math.max(1,n)*4)));
 let ky=Infinity;
 cols.forEach(c=>{if(!c.length)return;const g=gap(c.length);ky=Math.min(ky,(H-g*(c.length-1))/Math.max(1e-9,c.reduce((a,n)=>a+n.v,0)));});
 if(fixedMax)ky=Math.min(ky,Math.max(40,H-6*20)/fixedMax);
 const geo={nodes:{},links:{}};
 const NODE_W=W<440?9:12,pad=W<440?5:8;
 const xs=[pad,Math.round(W*(W<560?0.50:0.46)),W-pad-NODE_W];
 cols.forEach((c,ci)=>{const g=gap(c.length);const hh=c.reduce((a,n)=>a+Math.max(1.5,n.v*ky),0)+g*(c.length-1);let y=(H-hh)/2;
  c.forEach(n=>{const h=Math.max(1.5,n.v*ky);geo.nodes[n.id]={x:xs[ci],w:NODE_W,y,h,v:n.v,col:ci,node:n};y+=h+g;});});
 const twoLineMid=W<560,padTop=10,padBot=8;
 cols.forEach((c,ci)=>{let prev=-1e9;
  const baseMin=ci===1&&twoLineMid?24:(ci===2?15:14);
  const capMin=ci===1&&twoLineMid?28:(ci===2?18:16);
  const avail=Math.floor((H-(ci===1?14:12))/Math.max(1,c.length));
  const min=Math.max(baseMin,Math.min(capMin,avail));
  c.forEach((n,i)=>{const g=geo.nodes[n.id];let ly=g.y+g.h/2;if(i===0&&ly<padTop)ly=padTop;if(ly<prev+min)ly=prev+min;g.ly=ly;prev=ly;});
  const over=(c.length?geo.nodes[c[c.length-1].id].ly:0)-(H-padBot);if(over>0){for(let i=c.length-1;i>=0;i--){const g=geo.nodes[c[i].id];const mx=i===c.length-1?H-padBot:geo.nodes[c[i+1].id].ly-min;if(g.ly>mx)g.ly=mx;}c.forEach((n,i)=>{const g=geo.nodes[n.id];const mn=i===0?padTop:geo.nodes[c[i-1].id].ly+min;if(g.ly<mn)g.ly=mn;});}});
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

/* ---------- interface ---------- */
const box=document.createElement("div");box.id="skBox";box.hidden=true;
box.innerHTML='<div class="sk-head"><b id="skTitle"></b><div class="sk-btns"><button type="button" class="sk-sc" id="skMode" title="Resumido: principais origens, rotas e compradores. Detalhado: todos os fluxos">Resumido</button><button type="button" class="sk-sc" id="skSea" title="Incluir ou ocultar rotas marítimas">Mar ✓</button><button type="button" class="sk-sc" id="skDom" title="Incluir ou ocultar consumo interno do Brasil">Interno ✓</button><button type="button" class="sk-sc" id="skScale" title="Escala por ano ou fixa para comparar o volume entre anos">Escala: ano</button><button type="button" class="sk-sc" id="skTall" title="Alternar altura expandida do diagrama de fluxos">⤢</button><button type="button" class="sk-sc" id="skInfoBtn" aria-expanded="false" aria-controls="skInfoPop" title="Detalhes e fontes do diagrama de fluxos">ⓘ Info</button></div></div><div class="sk-body"><svg id="skSvg" role="img" aria-label="Fluxos de bacias, rotas e destinos do Brasil"></svg><div class="sk-msg" id="skMsg" hidden></div><div id="skInfoPop" role="dialog" aria-label="Informações do gráfico de fluxos" hidden><div class="sk-ih"><b id="skInfoTitle"></b><button type="button" class="sk-ix" aria-label="Fechar">×</button></div><p id="skSub"></p><div class="sk-foot" id="skFoot"></div></div></div><div class="sk-leg" id="skLeg"></div>';
let svg,gl,gn,gt;
function attach(){const fig=$("#fig");if(!fig)return;fig.appendChild(box);svg=box.querySelector("#skSvg");
 svg.innerHTML='<g id="skL"></g><g id="skN"></g><g id="skT"></g>';gl=svg.querySelector("#skL");gn=svg.querySelector("#skN");gt=svg.querySelector("#skT");}
let ON=false,DOM=true,SEA=true,RESUMIDO=true,FUEL="o",YR=2026,FIXED=false,cur=null,anim=null,MODEL=null,SIZE={w:0,h:0};
const ROUTE_FOCUS={
 ex_se:{kind:"h",name:"Porto do Açu (T-OIL, RJ)",fuel:"o"},
 ex_ne:{kind:"h",name:"TEMADRE (Madre de Deus, BA)",fuel:"o"},
 g_ps:{kind:"p",name:"Rota 1 (Pré-Sal–Caraguatatuba)",fuel:"g"},
 g_ne:{kind:"p",name:"GASENE (Cacimbas–Catu)",fuel:"g"},
 g_in:{kind:"p",name:"Urucu–Coari–Manaus",fuel:"g"}
};
function focusNode(n){
 if(!n||n.id==="r:total"||!window.__atlasFocus)return;
 if(n.id==="b:Outras"||n.id==="b:Outras bacias"||n.id==="r:out"||n.id==="d:out"||n.id==="d:oth"||n.id.startsWith("d:g"))return;
 if(n.col===0)window.__atlasFocus({kind:"b",basin:n.lab});
 else if(n.col===1){
  if(n.id==="r:int")window.__atlasFocus({kind:"c",country:"Brasil"});
  else{
   const spec=ROUTE_FOCUS[n.id.slice(2)];
   if(spec)window.__atlasFocus(spec);
   else window.__atlasFocus({kind:"p",route:n.lab,fuel:FUEL});
  }
 }else if(n.col===2){
  window.__atlasFocus({kind:"c",country:n.id.startsWith("d:Brasil")?"Brasil":n.lab});
 }
}
const nodeEls=new Map(),linkEls=new Map();
const el=(tag,attrs,parent)=>{const e=document.createElementNS(SVGNS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;};
const fmt=v=>{const r=v>=10?Math.round(v):Math.round(v*10)/10;return r.toLocaleString("pt-BR");};
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

function fixedMax(){if(!FIXED)return null;let m=0;const a=FUEL==="o"?1939:1955;for(let y=a;y<=Y_MAX;y++){const p=production(FUEL,y);if(p&&p>m)m=p;}return m;}
function snapshot(){return cur?JSON.parse(JSON.stringify(cur)):{nodes:{},links:{}};}

function apply(){
 const ids=new Set();
 Object.keys(cur.nodes).forEach(id=>{const g=cur.nodes[id];ids.add(id);let e=nodeEls.get(id);
  if(!e){e={rect:el("rect",{rx:1},gn),lab:el("text",{class:"sk-l"},gt),val:null,flag:null,id};nodeEls.set(id,e);
   e.rect.addEventListener("mouseenter",()=>hover(id));e.rect.addEventListener("mouseleave",()=>hover(null));
   e.lab.addEventListener("mouseenter",()=>hover(id));e.lab.addEventListener("mouseleave",()=>hover(null));
   const onClick=()=>{const gNow=cur&&cur.nodes[id];if(gNow)focusNode(gNow.node);};
   e.rect.addEventListener("click",onClick);e.lab.addEventListener("click",onClick);
   e.tspan1=el("tspan",{class:"sk-n"},e.lab);e.tspan2=el("tspan",{class:"sk-v"},e.lab);e.tt=el("title",{},e.rect);}
  const n=g.node;const c=n.col===2?CL[n.cls]:(n.col===1?(n.dom?"#8a8880":"#5c5a55"):"#5c5a55");
  const canFocus=!(id==="b:Outras"||id==="b:Outras bacias"||id==="r:out"||id==="d:out"||id==="d:oth"||id.startsWith("d:g"));
  e.rect.classList.toggle("sk-go",canFocus);e.lab.classList.toggle("sk-go",canFocus);
  e.rect.setAttribute("x",g.x);e.rect.setAttribute("y",g.y);e.rect.setAttribute("width",g.w);e.rect.setAttribute("height",Math.max(0,g.h));e.rect.setAttribute("fill",c);e.rect.setAttribute("opacity",g.op==null?1:g.op);
  const col=n.col,compact=SIZE.w<620,twoLineMid=col===1&&SIZE.w<560;
  const fw=SIZE.w<560?16:20,fh=SIZE.w<560?12:15;
  let tx,anchor;
  if(col===0){tx=g.x+g.w+6;anchor="start";}
  else if(col===1){tx=g.x-6;anchor="end";}
  else{tx=g.x-(n.flag?fw+6:6);anchor="end";}
  e.lab.setAttribute("x",tx);e.lab.setAttribute("text-anchor",anchor);e.lab.setAttribute("opacity",g.op==null?1:g.op);
  const rawLab=compact&&SHORT_LAB[n.lab]?SHORT_LAB[n.lab]:n.lab;
  const maxCh=SIZE.w<440?(col===1?18:14):(SIZE.w<560?(col===1?20:17):99);
  const labTxt=rawLab.length>maxCh?rawLab.slice(0,maxCh-1)+"…":rawLab;
  if(twoLineMid){
   e.lab.setAttribute("y",g.ly);
   e.tspan1.setAttribute("x",tx);e.tspan1.setAttribute("dy","-0.25em");
   e.tspan2.setAttribute("x",tx);e.tspan2.setAttribute("dy","1.15em");
   e.tspan1.textContent=labTxt;e.tspan2.textContent=fmt(g.v);
  }else{
   e.lab.setAttribute("y",g.ly+4);
   e.tspan1.removeAttribute("x");e.tspan1.setAttribute("dy","0");
   e.tspan2.removeAttribute("x");e.tspan2.setAttribute("dy","0");
   e.tspan1.textContent=labTxt+" ";e.tspan2.textContent=fmt(g.v);
  }
  e.tt.textContent=tipNode(n,g.v);
  if(n.flag&&!e.flag){e.flag=el("image",{width:fw,height:fh,preserveAspectRatio:"xMidYMid slice",href:flagHref(n.flag)},gt);}
  else if(!n.flag&&e.flag){e.flag.remove();e.flag=null;}
  if(e.flag){e.flag.setAttribute("width",fw);e.flag.setAttribute("height",fh);e.flag.setAttribute("x",g.x-fw-2);e.flag.setAttribute("y",g.ly-fh/2);e.flag.setAttribute("opacity",(g.op==null?1:g.op)*.95);}
 });
 nodeEls.forEach((e,id)=>{if(!ids.has(id)){e.rect.remove();e.lab.remove();if(e.flag)e.flag.remove();nodeEls.delete(id);}});
 const lids=new Set();
 Object.keys(cur.links).forEach(k=>{const g=cur.links[k];lids.add(k);let e=linkEls.get(k);
  if(!e){e=el("path",{class:"sk-lk",fill:"none"},gl);e.tt=el("title",{},e);linkEls.set(k,e);e.dataset.s=g.s;e.dataset.t=g.t;
   e.addEventListener("mouseenter",()=>hover(null,k));e.addEventListener("mouseleave",()=>hover(null));}
  const xm=(g.x0+g.x1)/2,ya=g.y0+g.w/2,yb=g.y1+g.w/2;
  e.setAttribute("d","M"+g.x0+","+ya+"C"+xm+","+ya+" "+xm+","+yb+" "+g.x1+","+yb);
  e.setAttribute("stroke-width",Math.max(0,g.w));
  const colr=g.kind==="bm"?"var(--sk-flow)":CL[g.cls||"br"];e.setAttribute("stroke",colr);
  e.setAttribute("stroke-opacity",(g.kind==="bm"?.55:.5)*(g.op==null?1:g.op));
  e.tt.textContent=tipLink(g);});
 linkEls.forEach((e,k)=>{if(!lids.has(k)){e.remove();linkEls.delete(k);}});}
function tipNode(n,v){const u=MODEL?MODEL.unit:"";let t=n.lab+": ≈ "+fmt(v)+" "+u;
 if(n.desc)t+="\n"+n.desc;
 if(n.col===1&&n.known&&n.F!=null)t+="\nCapacidade/vazão de referência: ≈ "+fmt(n.F)+" "+u;
 if(n.items&&n.items.length>1)t+="\n"+n.items.slice().sort((a,b)=>b[1]-a[1]).map(r=>"· "+r[0]+": "+fmt(r[1])).join("\n");
 return t;}
function tipLink(g){const u=MODEL?MODEL.unit:"";const a=cur.nodes[g.s],b=cur.nodes[g.t];const an=a?a.node.lab:"",bn=b?b.node.lab:"";
 const note=MODEL&&MODEL.f==="o"?"Divisão estimada a partir dos totais ANP/EI/ComexStat e perfis por bacia (Santos ≈ 55% export., Campos ≈ 65% refino interno)":"Divisão estimada a partir das capacidades de escoamento (ANP/Petrobras)";
 return an+" → "+bn+": ≈ "+fmt(g.v)+" "+u+"\n"+(window.SankeyModo?SankeyModo.note(note):note);}
function hover(id,lk){
 if(!id&&!lk){linkEls.forEach(e=>e.classList.remove("hi","lo"));nodeEls.forEach(e=>e.rect.classList.remove("lo"));return;}
 const on=new Set();let nodes=new Set();
 if(lk){const g=cur.links[lk];if(g){on.add(lk);nodes.add(g.s);nodes.add(g.t);}}
 else{
  const stack=[[id,1],[id,-1]];const seenN=new Set([id]);nodes.add(id);
  const ks=Object.keys(cur.links);
  while(stack.length){const [n,dir]=stack.pop();ks.forEach(k=>{const g=cur.links[k];if(dir>0&&g.s===n){on.add(k);if(!seenN.has(g.t+dir)){seenN.add(g.t+dir);nodes.add(g.t);stack.push([g.t,1]);}}
   if(dir<0&&g.t===n){on.add(k);if(!seenN.has(g.s+dir)){seenN.add(g.s+dir);nodes.add(g.s);stack.push([g.s,-1]);}}});}}
 linkEls.forEach((e,k)=>{const h=on.has(k);e.classList.toggle("hi",h);e.classList.toggle("lo",!h);});
 nodeEls.forEach((e,i)=>e.rect.classList.toggle("lo",!nodes.has(i)));}

function lerp(a,b,t){return a+(b-a)*t;}
function tweenTo(tgt,instant){
 const from=snapshot(),to=tgt;
 const A={nodes:{},links:{}},Bt={nodes:{},links:{}};
 Object.keys(to.nodes).forEach(id=>{const t=to.nodes[id],f=from.nodes[id];Bt.nodes[id]=Object.assign({},t,{op:1});A.nodes[id]=f?Object.assign({},f,{node:t.node,op:f.op==null?1:f.op}):Object.assign({},t,{h:0,op:0,v:0});});
 Object.keys(from.nodes).forEach(id=>{if(!to.nodes[id]){const f=from.nodes[id];A.nodes[id]=Object.assign({},f,{op:f.op==null?1:f.op});Bt.nodes[id]=Object.assign({},f,{h:0,op:0,v:0});}});
 Object.keys(to.links).forEach(k=>{const t=to.links[k],f=from.links[k];Bt.links[k]=Object.assign({},t,{op:1});A.links[k]=f?Object.assign({},f,{op:f.op==null?1:f.op}):Object.assign({},t,{w:0,op:0,v:0});});
 Object.keys(from.links).forEach(k=>{if(!to.links[k]){const f=from.links[k];A.links[k]=Object.assign({},f,{op:f.op==null?1:f.op});Bt.links[k]=Object.assign({},f,{w:0,op:0,v:0});}});
 const t0=performance.now(),dur=instant?0:760;
 if(anim)cancelAnimationFrame(anim);
 const NP=["x","y","h","ly","v","op"],LP=["x0","x1","y0","y1","w","v","op"];
 const step=now=>{const t=dur?Math.min(1,(now-t0)/dur):1,e=ease(t);
  const out={nodes:{},links:{}};
  Object.keys(Bt.nodes).forEach(id=>{const a=A.nodes[id],b=Bt.nodes[id];const o=Object.assign({},b);NP.forEach(p=>{o[p]=lerp(a[p],b[p],e);});o.w=b.w;out.nodes[id]=o;});
  Object.keys(Bt.links).forEach(k=>{const a=A.links[k],b=Bt.links[k];const o=Object.assign({},b);LP.forEach(p=>{o[p]=lerp(a[p],b[p],e);});out.links[k]=o;});
  cur=out;apply();
  if(t<1)anim=requestAnimationFrame(step);else{anim=0;cur=to;apply();}};
 step(performance.now());}

function titleOf(){const F=FUEL==="g"?"Gás natural":"Petróleo";return F+" do Brasil: bacias, rotas e destinos";}
function render(instant){
 if(!ON||!svg)return;
 let M=window.SankeyModo?SankeyModo.model(build,FUEL,YR,DOM,SEA):build(FUEL,YR,DOM,SEA);if(RESUMIDO&&!M.empty)M=summarizeModel(M);MODEL=M;
 const yShow=Math.min(YR,2026),fLab=(FUEL==="g"?"Fluxos de gás (Mm³/d)":"Fluxos de petróleo (kbpd)");
 $("#skTitle").textContent=fLab+" · "+yShow;
 const it=$("#skInfoTitle");if(it)it.textContent=titleOf()+" · "+yShow;
 const leg=$("#skLeg");
 if(window.__atlasSetChartEmpty)window.__atlasSetChartEmpty(!!M.empty,M.msg);
 if(M.empty){if(anim)cancelAnimationFrame(anim);anim=0;$("#skMsg").hidden=false;$("#skMsg").textContent=M.msg;gl.innerHTML=gn.innerHTML=gt.innerHTML="";nodeEls.clear();linkEls.clear();cur=null;leg.innerHTML="";$("#skSub").textContent="";$("#skFoot").innerHTML=foot();return;}
 const r=svg.getBoundingClientRect();if(r.width<50||r.height<50)return;
 const W=Math.round(r.width),H=Math.round(r.height);SIZE={w:W,h:H};
 svg.setAttribute("viewBox","0 0 "+W+" "+H);
 $("#skMsg").hidden=true;
 const L=legend(),present=new Set(M.nodes.filter(n=>n.col===2).map(n=>n.cls));
 leg.innerHTML=CORDER.filter(c=>present.has(c)).map(c=>'<span class="sk-chip" data-c="'+c+'"><i style="background:'+CL[c]+'"></i>'+esc(L[c])+'</span>').join("");
 $("#skSub").textContent="Largura proporcional à vazão, em "+(FUEL==="g"?"milhões de m³ por dia (Mm³/d)":"milhares de barris por dia (kbpd)")+". Produção ≈ "+fmt(M.Pall)+" "+M.unit+(M.dom?"":"; exportação ≈ "+fmt(M.E)+", refino interno ≈ "+fmt(M.Dreal)+" (fora do desenho)")+(M.sea?"":"; rotas marítimas ocultas")+".";
 $("#skFoot").innerHTML=foot();
 const geo=layout(M,W,H,fixedMax());
 tweenTo(geo,instant||!cur);}
window.fluxosRender=render;
function foot(){const h=foot0();return window.SankeyModo?SankeyModo.foot(h):h;}
function foot0(){
 const g=FUEL==="g";
 const base=g?"Produção nacional comercializada: Energy Institute (Statistical Review 2026) e ANP; distribuição por corredores internos estimada pelas capacidades de escoamento (Rotas 1/2/3, TAG/NTS, Urucu–Manaus)."
  :"Produção por bacia e exportações totais: ANP, Energy Institute (Statistical Review 2026) e MDIC/ComexStat; divisão interno × exportação por bacia calibrada com perfis estruturais da ANP/Petrobras (ex.: Santos ≈ 55% exportação, Campos ≈ 65% refino interno).";
 return "<b>Fontes e premissas.</b> "+base+" Valores anuais interpolados entre anos de referência. "+(g?"1 bcm/ano = 2,74 Mm³/d. ":"1 Mt/ano ≈ 20,08 kbpd. ")+"Bandeiras: flag-icons (MIT).";}
window.fluxosFonte=()=>"<b>Fluxos.</b> "+foot();

/* ---------- ligação com o resto do atlas ---------- */
function readYear(){const i=$("#year");if(!i)return 2026;const t=i.getAttribute("aria-valuetext")||"";const m=t.match(/\d{4}/);let y=m?+m[0]:(/hoje/i.test(t)?2026:2026);return Math.min(y,2026);}
function readFuel(){const b=document.querySelector("#cfuel button.on");return b&&b.dataset.f==="g"?"g":"o";}
function readMode(){const b=document.querySelector("#cmode button.on");return b?b.dataset.m:"";}
let pend=0,pollTimer=0;
function startPoll(){if(pollTimer)return;pollTimer=setTimeout(function tick(){pollTimer=0;if(!ON)return;const y=readYear();if(y!==YR){YR=y;render(false);}pollTimer=setTimeout(tick,120);},120);}
function stopPoll(){if(pollTimer){clearTimeout(pollTimer);pollTimer=0;}}
function sync(){
 const on=readMode()==="s";const sec=$("#chartSec");
 if(on!==ON){ON=on;box.hidden=!on;if(sec){sec.classList.toggle("sk",on);}
  if(on){FUEL=readFuel();YR=readYear();cur=null;startPoll();requestAnimationFrame(()=>requestAnimationFrame(()=>render(true)));}
  else{stopPoll();if(anim)cancelAnimationFrame(anim);anim=0;
   if(window.__atlasSetChartEmpty)window.__atlasSetChartEmpty(false);
   if(window.__atlasChartDraw)requestAnimationFrame(window.__atlasChartDraw);
   if(typeof window.dispatchEvent==="function")window.dispatchEvent(new Event("resize"));}
  return;}
 if(!on)return;
 const f=readFuel(),y=readYear();
 if(f!==FUEL){FUEL=f;YR=y;cur=null;render(true);return;}
 if(y!==YR){YR=y;render(false);}}
function init(){
 attach();if(!svg)return;
 window.SankeyModo&&SankeyModo.button(box.querySelector(".sk-btns"),()=>render(true),["skSea","skDom"]);
 const mo=new MutationObserver(()=>{if(pend)return;pend=requestAnimationFrame(()=>{pend=0;sync();});});
 const yr=$("#year");if(yr)mo.observe(yr,{attributes:true,attributeFilter:["aria-valuetext","aria-valuenow","value"]});
 const cm=$("#cmode"),cf=$("#cfuel");
 if(cm)mo.observe(cm,{attributes:true,subtree:true,attributeFilter:["class"]});
 if(cf)mo.observe(cf,{attributes:true,subtree:true,attributeFilter:["class"]});
 new ResizeObserver(()=>{if(ON)render(true);}).observe($("#fig"));
 $("#skMode").addEventListener("click",e=>{RESUMIDO=!RESUMIDO;e.target.textContent=RESUMIDO?"Resumido":"Detalhado";render(true);});
 $("#skSea").addEventListener("click",e=>{SEA=!SEA;e.target.textContent="Mar "+(SEA?"✓":"✕");render(false);});
 $("#skDom").addEventListener("click",e=>{DOM=!DOM;e.target.textContent="Interno "+(DOM?"✓":"✕");render(false);});
 $("#skScale").addEventListener("click",e=>{FIXED=!FIXED;e.target.textContent="Escala: "+(FIXED?"fixa":"ano");render(false);});
 $("#skTall").addEventListener("click",e=>{const sec=$("#chartSec");if(!sec)return;const t=sec.classList.toggle("sk-tall");e.target.textContent=t?"⤡":"⤢";if(window.mlEngine&&window.__mlMap)requestAnimationFrame(()=>window.__mlMap.resize());});
 {const ib=$("#skInfoBtn"),ip=$("#skInfoPop");
  const closeIP=()=>{if(!ip||ip.hidden)return;ip.hidden=true;if(ib){ib.classList.remove("on");ib.setAttribute("aria-expanded","false");}};
  if(ib&&ip){
   ib.addEventListener("click",e=>{e.stopPropagation();const open=ip.hidden;ip.hidden=!open;ib.classList.toggle("on",open);ib.setAttribute("aria-expanded",String(open));});
   ip.querySelector(".sk-ix")?.addEventListener("click",closeIP);
   document.addEventListener("click",e=>{if(!ip.hidden&&!e.target.closest("#skInfoPop,#skInfoBtn"))closeIP();});
   document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!ip.hidden)closeIP();});
  }}
 $("#skLeg").addEventListener("mouseover",e=>{const c=e.target.closest(".sk-chip");if(!c||!cur){hover(null);return;}const k=c.dataset.c;
  linkEls.forEach((el2,key)=>{const g=cur.links[key];const hit=g&&g.cls===k;el2.classList.toggle("hi",!!hit);el2.classList.toggle("lo",!hit);});});
 $("#skLeg").addEventListener("mouseleave",()=>hover(null));
 sync();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
