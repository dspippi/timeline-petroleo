/* fluxos.js: modo "Fluxos" do gráfico (Sankey de bacias → rotas → destinos), para petróleo (kbpd) e gás (Mm³/d) nos Estados Unidos.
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
const CL={us:"#2f6fd6",nam:"#0891b2",eu:"#7b6fe0",asia:"#d97706",latam:"#2e9e5b",oth:"#9aa0a6"};
const CORDER=["us","nam","eu","asia","latam","oth"];
const ASIA=new Set(["China","Índia","Japão","Coreia do Sul","Taiwan","Singapura"]);
const NAM=new Set(["Canadá","México"]);
const EU_SET=new Set(["Países Baixos","Reino Unido","França","Espanha","Alemanha","Itália","Bélgica","Polônia","Turquia","Noruega"]);
const LATAM=new Set(["Brasil","Chile","Argentina","Peru","Colômbia","Trinidad e Tobago","Guiana","Venezuela"]);
function cls(n){
 if(n==="Estados Unidos")return "us";
 if(n==="Outros (sem detalhe)")return "oth";
 if(NAM.has(n))return "nam";
 if(EU_SET.has(n))return "eu";
 if(ASIA.has(n))return "asia";
 if(LATAM.has(n))return "latam";
 return "oth";}
function legend(){
 return {us:"Estados Unidos (refino e consumo internos)",
  nam:"Canadá / México",
  eu:"Europa (Países Baixos, Reino Unido, França, Espanha…)",
  asia:"Ásia (Japão, Coreia do Sul, Índia, China…)",
  latam:"América Latina (Brasil, Chile, Colômbia…)",
  oth:"Sem detalhe por país"};}

/* ---------- bandeiras ---------- */
const FLAG={"Estados Unidos":"us","Canadá":"ca","México":"mx","Arábia Saudita":"sa","Venezuela":"ve","Nigéria":"ng","Iraque":"iq","Kuwait":"kw","Colômbia":"co","Brasil":"br","China":"cn","Japão":"jp","Coreia do Sul":"kr","Índia":"in","Países Baixos":"nl","Reino Unido":"gb","França":"fr","Espanha":"es","Alemanha":"de","Itália":"it","Bélgica":"be","Polônia":"pl","Turquia":"tr","Taiwan":"tw","Singapura":"sg","Catar":"qa","Rússia":"ru","Noruega":"no","Angola":"ao","Argélia":"dz","Trinidad e Tobago":"tt","Guiana":"gy","Chile":"cl","Argentina":"ar","Peru":"pe","Emirados Árabes Unidos":"ae"};
const flagOf=n=>FLAG[n]||(typeof FLAG_MAP!=="undefined"&&FLAG_MAP[n])||null;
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

/* ---------- 12 bacias e rotas dos EUA ---------- */
const B={
 ap:"Apalaches (Marcellus / Utica)",
 ha:"Haynesville",
 pe:"Permian (Midland / Delaware)",
 ef:"Eagle Ford",
 fw:"Fort Worth (Barnett)",
 et:"East Texas / Gulf Coast",
 an:"Anadarko / Mid-Continent",
 wi:"Williston (Bakken)",
 dj:"Denver–Julesburg / Niobrara",
 gm:"Golfo do México (Offshore)",
 ak:"North Slope (Alasca)",
 ca:"Califórnia (San Joaquin / LA)"
};
const BORD=[B.pe,B.ap,B.gm,B.ef,B.ha,B.wi,B.et,B.an,B.fw,B.dj,B.ak,B.ca,"Outras bacias"];
const ROUTES={
 o:[
  {id:"ex_gulf",sea:1,lab:"Exportação Golfo (WTI)",desc:"Terminais da Costa do Golfo (Corpus Christi, Houston, Beaumont, LOOP) e embarques externos de WTI",F:null,y0:1913,min:0.5,
   dst:{"Países Baixos":8,"Reino Unido":6,"Coreia do Sul":6,"Índia":5,"China":5,"Japão":4,"Espanha":4,"Alemanha":4,"Canadá":4,"México":3,"Singapura":3,"Taiwan":3,"França":3,"Itália":3,"Brasil":2},
   src:{[B.pe]:9,[B.ef]:6,[B.gm]:4,[B.et]:4,[B.wi]:3,[B.an]:2,[B.dj]:2,[B.ak]:1,[B.ca]:1}}
 ],
 g:[
  {id:"ex_lng",sea:1,lab:"Exportação GNL (Golfo / Cove Point)",desc:"Terminais de liquefação na Louisiana, Texas e Maryland (Sabine Pass, Corpus Christi, Cameron, Freeport, Cove Point, Plaquemines)",
   F:y=>sumFlow(["Henry Hub–Sabine Pass Feeder"],y),y0:1969,min:0.1,
   dst:{"Países Baixos":7,"Reino Unido":7,"França":7,"Espanha":6,"Alemanha":5,"Itália":4,"Polônia":3,"Bélgica":3,"Turquia":3,"Japão":7,"Coreia do Sul":7,"China":5,"Índia":5,"Taiwan":3,"Brasil":4,"Argentina":3,"Chile":3},
   src:{[B.ha]:8,[B.pe]:6,[B.ap]:5,[B.ef]:4,[B.et]:4,[B.fw]:2,[B.an]:2}},
  {id:"ex_pipe",sea:0,lab:"Gasodutos para o México",desc:"Corredores transfronteiriços do Texas para o México (NET Mexico / Valley Crossing, Waha–Presidio) e interconexões com o Canadá",
   F:y=>sumFlow(["NET Mexico / Valley Crossing"],y),y0:1950,min:0.1,
   dst:{"México":10,"Canadá":6},
   src:{[B.pe]:7,[B.ef]:6,[B.ha]:4,[B.an]:3,[B.ap]:2,[B.dj]:2}}
 ]
};
const ROUTE_ORDER={o:["int","ex_gulf"],g:["int","ex_lng","ex_pipe"]};
const ROUTE_LAB={int:{o:"Refino e consumo interno",g:"Rede doméstica de gás / Henry Hub"}};
const OIL_BASIN_SPLIT={
 [B.pe]:{int:0.52,ex_gulf:0.48},
 [B.ef]:{int:0.58,ex_gulf:0.42},
 [B.gm]:{int:0.78,ex_gulf:0.22},
 [B.et]:{int:0.80,ex_gulf:0.20},
 [B.wi]:{int:0.82,ex_gulf:0.18},
 [B.an]:{int:0.86,ex_gulf:0.14},
 [B.dj]:{int:0.88,ex_gulf:0.12},
 [B.ak]:{int:0.96,ex_gulf:0.04},
 [B.ca]:{int:0.98,ex_gulf:0.02},
 [B.ap]:{int:0.92,ex_gulf:0.08},
 [B.fw]:{int:0.92,ex_gulf:0.08},
 [B.ha]:{int:0.92,ex_gulf:0.08},
 "Outras bacias":{int:0.90,ex_gulf:0.10}
};
const GAS_BASIN_SPLIT={
 [B.ap]:{int:0.82,ex_lng:0.14,ex_pipe:0.04},
 [B.ha]:{int:0.46,ex_lng:0.44,ex_pipe:0.10},
 [B.pe]:{int:0.56,ex_lng:0.20,ex_pipe:0.24},
 [B.ef]:{int:0.54,ex_lng:0.22,ex_pipe:0.24},
 [B.fw]:{int:0.82,ex_lng:0.12,ex_pipe:0.06},
 [B.et]:{int:0.70,ex_lng:0.22,ex_pipe:0.08},
 [B.an]:{int:0.84,ex_lng:0.08,ex_pipe:0.08},
 [B.wi]:{int:0.92,ex_lng:0.05,ex_pipe:0.03},
 [B.dj]:{int:0.90,ex_lng:0.05,ex_pipe:0.05},
 [B.gm]:{int:0.84,ex_lng:0.14,ex_pipe:0.02},
 [B.ak]:{int:0.95,ex_lng:0.05,ex_pipe:0.00},
 [B.ca]:{int:0.98,ex_lng:0.01,ex_pipe:0.01},
 "Outras bacias":{int:0.88,ex_lng:0.08,ex_pipe:0.04}
};
const SHORT_LAB={
 "Refino e consumo interno":"Refino interno",
 "Exportação Golfo (WTI)":"Export. Golfo (WTI)",
 "Rede doméstica de gás / Henry Hub":"Rede / Henry Hub",
 "Exportação GNL (Golfo / Cove Point)":"Export. GNL",
 "Gasodutos para o México":"Dutos México/CA",
 "Estados Unidos (consumo interno)":"EUA (interno)",
 "Estados Unidos (refino e consumo internos)":"EUA (interno)"
};

/* ---------- modelo por ano ---------- */
function build(f,y,dom,sea){
 const unit=f==="o"?"kbpd":"Mm³/d",P=production(f,y);
 const first=f==="o"?1859:1900;
 if(P==null||P<=0.01||y<first)return {empty:true,f,y,unit,msg:f==="o"?"Sem produção comercial registrada neste ano.":"Antes de 1900 não há produção comercial de gás registrada nesta série."};
 const tr=y>=1913?tradeAt(y):null;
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
 if(!bv.length)bv=[["Outras bacias",P]];

 const routes=[];
 ROUTES[f].forEach(r=>{
  let F=r.F?r.F(y):null,active;
  if(r.F&&F!=null)active=F>=r.min||E>0.5;else active=r.y0!=null&&y>=r.y0&&(!r.y1||y<=r.y1);
  if(r.F&&F==null)active=r.y0!=null&&y>=r.y0;
  if(!active&&E>0.5&&r.id==="ex_gulf")active=true;
  if(!active)return;routes.push(Object.assign({},r,{F:F}));});

 let Rt=[],X=[];
 const nR=routes.length,nC=countries.length;
 if(nR&&nC){
  const w=routes.map(r=>countries.map(([n])=>n==="Outros (sem detalhe)"?1:(r.dst[n]||0)));
  countries.forEach(([n],j)=>{if(!routes.some((r,i)=>w[i][j]>0))w[0][j]=1;});
  const s=routes.map(r=>{
   if(f==="g"&&r.id==="ex_pipe"){
    const pipeSum=countries.filter(([n])=>NAM.has(n)).reduce((a,[,v])=>a+v,0);
    return Math.max(1,pipeSum);
   }
   if(f==="g"&&r.id==="ex_lng"){
    const seaSum=countries.filter(([n])=>!NAM.has(n)).reduce((a,[,v])=>a+v,0);
    return Math.max(1,seaSum);
   }
   return Math.max(1,E);
  });
  for(let it=0;it<40;it++){
   X=routes.map(()=>new Array(nC).fill(0));
   countries.forEach(([n,v],j)=>{let d=0;routes.forEach((r,i)=>d+=w[i][j]*s[i]);if(d>0)routes.forEach((r,i)=>X[i][j]=v*w[i][j]*s[i]/d);});
  }
  Rt=X.map(a=>a.reduce((x,y2)=>x+y2,0));
 }else{
  Rt=routes.map(()=>0);
 }

 const mids=[];
 if(D>0.05||!routes.length)mids.push({id:"int",lab:ROUTE_LAB.int[f],v:D||P,routeIdx:-1,dom:true});
 routes.forEach((r,i)=>{if(Rt[i]>0.05)mids.push({id:r.id,lab:r.lab,desc:r.desc,v:Rt[i],routeIdx:i,F:r.F,known:r.F!=null&&f==="g"});});
 mids.sort((a,b)=>ROUTE_ORDER[f].indexOf(a.id)-ROUTE_ORDER[f].indexOf(b.id));

 /* bacia × rota (IPF) */
 const SP=f==="o"?OIL_BASIN_SPLIT:GAS_BASIN_SPLIT;
 const L=bv.map(([bn,bval])=>mids.map(m=>{
  const sp=SP[bn]||SP["Outras bacias"];
  const w=sp[m.id]??0.05;
  return w>0?Math.max(0.001,bval*w):0.001;
 }));
 mids.forEach((m,i)=>{
  let cs=0;L.forEach(r=>cs+=r[i]);
  if(cs<=1e-9)L.forEach((r,b)=>{r[i]=bv[b][1]*0.01+0.001;});
 });
 for(let it=0;it<80;it++){
  L.forEach((row,b)=>{const t=row.reduce((x,y2)=>x+y2,0);if(t>0)for(let i=0;i<row.length;i++)row[i]*=bv[b][1]/t;});
  mids.forEach((m,i)=>{let t=0;L.forEach(r=>t+=r[i]);if(t>0)L.forEach(r=>r[i]*=m.v/t);});}

 const nodes=[],links=[];
 bv.forEach(([bn],b)=>{const v=L[b].reduce((x,y2)=>x+y2,0);if(v>0.01)nodes.push({id:"b:"+bn,col:0,lab:bn,v,cls:"us"});});
 mids.forEach(m=>nodes.push({id:"r:"+m.id,col:1,lab:m.lab,desc:m.desc,v:m.v,cls:"us",F:m.F,known:m.known,dom:m.routeIdx<0||!!m.dom}));
 bv.forEach(([bn],b)=>mids.forEach((m,i)=>{const v=L[b][i];if(v>0.01)links.push({s:"b:"+bn,t:"r:"+m.id,v,k:"bm"});}));

 const dest=[];
 if(D>0.05)dest.push({id:"d:Estados Unidos",lab:"Estados Unidos (consumo interno)",cls:"us",items:[["Estados Unidos",D,-1]],flag:"us"});
 const keepN=12,minShare=0.012;
 const idxs=countries.map((c,j)=>j).sort((a,b)=>countries[b][1]-countries[a][1]);
 const groups={};
 idxs.forEach((j,rank)=>{const [n,v]=countries[j];const c=cls(n);
  if(n!=="Outros (sem detalhe)"&&(rank<keepN||v>=minShare*E)&&v>=0.05)dest.push({id:"d:"+n,lab:n,cls:c,items:[[n,v,j]],flag:flagOf(n)});
  else if(n==="Outros (sem detalhe)")dest.push({id:"d:oth",lab:"Outros (sem detalhe)",cls:"oth",items:[[n,v,j]],flag:null});
  else{(groups[c]=groups[c]||[]).push([n,v,j]);}});
 const GL={asia:"Outros da Ásia",nam:"Canadá / México",eu:"Outros da Europa",latam:"Outros da América Latina",us:"Outros",oth:"Outros"};
 Object.keys(groups).forEach(c=>{const it=groups[c];if(it.length===1){dest.push({id:"d:"+it[0][0],lab:it[0][0],cls:c,items:it,flag:flagOf(it[0][0])});}else dest.push({id:"d:g"+c,lab:GL[c]||"Outros",cls:c,items:it,flag:null,group:true});});
 dest.forEach(d=>{d.v=d.items.reduce((a,r)=>a+r[1],0);nodes.push({id:d.id,col:2,lab:d.lab,v:d.v,cls:d.cls,flag:d.flag,items:d.items.length>1?d.items.map(r=>[r[0],r[1]]):null});});

 if(D>0.05)links.push({s:"r:int",t:"d:Estados Unidos",v:D,k:"md",cls:"us"});
 mids.forEach(m=>{if(m.routeIdx<0)return;dest.forEach(d=>{let v=0;d.items.forEach(it=>{if(it[2]>=0)v+=X[m.routeIdx][it[2]];});if(v>0.01)links.push({s:"r:"+m.id,t:d.id,v,k:"md",cls:d.cls});});});
 links.forEach(l=>{if(l.k==="md"&&!l.cls)l.cls="us";});

 const drop=new Set();
 if(!dom){drop.add("r:int");drop.add("d:Estados Unidos");}
 if(!sea)routes.forEach(r=>{if(r.sea)drop.add("r:"+r.id);});
 if(drop.size){
  const L2=links.filter(l=>!drop.has(l.s)&&!drop.has(l.t));
  const N2=nodes.filter(n=>!drop.has(n.id));
  N2.forEach(n=>{n.v=n.col===2?L2.filter(l=>l.t===n.id).reduce((x,l)=>x+l.v,0):L2.filter(l=>l.s===n.id).reduce((x,l)=>x+l.v,0);});
  const keep=new Set(N2.filter(n=>n.v>0.01).map(n=>n.id));
  const N3=N2.filter(n=>keep.has(n.id)),L3=L2.filter(l=>keep.has(l.s)&&keep.has(l.t));
  const Ex=N3.filter(n=>n.col===2&&n.id!=="d:Estados Unidos").reduce((x,n)=>x+n.v,0),Pn=N3.filter(n=>n.col===2).reduce((x,n)=>x+n.v,0);
  if(Pn<0.5)return {empty:true,f,y,unit,msg:f==="g"&&!sea&&!dom?"Sem exportações por gasoduto neste ano.":"Sem exportação registrada neste ano.",P,E,D:Dreal};
  return {f,y,unit,P:Pn,Pall:P,E,Ex,D,Dreal,dom,sea,nodes:N3,links:L3,ndest:dest.length,est:{}};}
 return {f,y,unit,P,Pall:P,E,Ex:E,D,Dreal,dom,sea,nodes,links,ndest:dest.length,est:{}};}

function summarizeModel(M){
 if(!M||M.empty||!M.nodes)return M;
 const byC=[[],[],[]];M.nodes.forEach(n=>byC[n.col].push(n));
 const bKeep=new Set(byC[0].filter(n=>n.id!=="b:Outras bacias").sort((a,b)=>b.v-a.v).slice(0,5).map(n=>n.id));
 const rEx=byC[1].filter(n=>n.id!=="r:int").sort((a,b)=>b.v-a.v);
 const rKeep=new Set([...(byC[1].some(n=>n.id==="r:int")?["r:int"]:[]),...rEx.slice(0,4).map(n=>n.id)]);
 const dKeep=new Set();
 byC[2].forEach(n=>{if(n.id==="d:Estados Unidos")dKeep.add(n.id);});
 byC[2].filter(n=>n.id!=="d:Estados Unidos"&&n.id!=="d:oth"&&!n.id.startsWith("d:g")).sort((a,b)=>b.v-a.v).slice(0,6).forEach(n=>dKeep.add(n.id));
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
 addGrp("b:Outras",0,"Outras bacias","us",bOth);
 addGrp("r:out",1,"Outras rotas","us",rOth);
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
  if(a.id==="d:Estados Unidos")return -1;if(b.id==="d:Estados Unidos")return 1;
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
box.innerHTML='<div class="sk-head"><b id="skTitle"></b><div class="sk-btns"><button type="button" class="sk-sc" id="skMode" title="Resumido: principais origens, rotas e compradores. Detalhado: todos os fluxos">Resumido</button><button type="button" class="sk-sc" id="skSea" title="Incluir ou ocultar rotas marítimas">Mar ✓</button><button type="button" class="sk-sc" id="skDom" title="Incluir ou ocultar consumo interno dos Estados Unidos">Interno ✓</button><button type="button" class="sk-sc" id="skScale" title="Escala por ano ou fixa para comparar o volume entre anos">Escala: ano</button><button type="button" class="sk-sc" id="skTall" title="Alternar altura expandida do diagrama de fluxos">⤢</button><button type="button" class="sk-sc" id="skInfoBtn" aria-expanded="false" aria-controls="skInfoPop" title="Detalhes e fontes do diagrama de fluxos">ⓘ Info</button></div></div><div class="sk-body"><svg id="skSvg" role="img" aria-label="Fluxos de bacias, rotas e destinos dos Estados Unidos"></svg><div class="sk-msg" id="skMsg" hidden></div><div id="skInfoPop" role="dialog" aria-label="Informações do gráfico de fluxos" hidden><div class="sk-ih"><b id="skInfoTitle"></b><button type="button" class="sk-ix" aria-label="Fechar">×</button></div><p id="skSub"></p><div class="sk-foot" id="skFoot"></div></div></div><div class="sk-leg" id="skLeg"></div>';
let svg,gl,gn,gt;
function attach(){const fig=$("#fig");if(!fig)return;fig.appendChild(box);svg=box.querySelector("#skSvg");
 svg.innerHTML='<g id="skL"></g><g id="skN"></g><g id="skT"></g>';gl=svg.querySelector("#skL");gn=svg.querySelector("#skN");gt=svg.querySelector("#skT");}
let ON=false,DOM=true,SEA=true,RESUMIDO=true,FUEL="o",YR=2026,FIXED=false,cur=null,anim=null,MODEL=null,SIZE={w:0,h:0};
const ROUTE_FOCUS={
 ex_gulf:{kind:"h",name:"Houston Ship Channel (TX)",fuel:"o"},
 ex_lng:{kind:"g",name:"Sabine Pass LNG (LA)",fuel:"g"},
 ex_pipe:{kind:"p",name:"NET Mexico / Valley Crossing",fuel:"g"}
};
function focusNode(n){
 if(!n||n.id==="r:total"||!window.__atlasFocus)return;
 if(n.id==="b:Outras"||n.id==="b:Outras bacias"||n.id==="r:out"||n.id==="d:out"||n.id==="d:oth"||n.id.startsWith("d:g"))return;
 if(n.col===0)window.__atlasFocus({kind:"b",basin:n.lab});
 else if(n.col===1){
  if(n.id==="r:int")window.__atlasFocus({kind:"c",country:"Estados Unidos"});
  else{
   const spec=ROUTE_FOCUS[n.id.slice(2)];
   if(spec)window.__atlasFocus(spec);
   else window.__atlasFocus({kind:"p",route:n.lab,fuel:FUEL});
  }
 }else if(n.col===2){
  window.__atlasFocus({kind:"c",country:n.id.startsWith("d:Estados Unidos")?"Estados Unidos":n.lab});
 }
}
const nodeEls=new Map(),linkEls=new Map();
const el=(tag,attrs,parent)=>{const e=document.createElementNS(SVGNS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;};
const fmt=v=>{const r=v>=10?Math.round(v):Math.round(v*10)/10;return r.toLocaleString("pt-BR");};
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

function fixedMax(){if(!FIXED)return null;let m=0;const a=FUEL==="o"?1859:1900;for(let y=a;y<=Y_MAX;y++){const p=production(FUEL,y);if(p&&p>m)m=p;}return m;}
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
  const colr=g.kind==="bm"?"var(--sk-flow)":CL[g.cls||"us"];e.setAttribute("stroke",colr);
  e.setAttribute("stroke-opacity",(g.kind==="bm"?.55:.5)*(g.op==null?1:g.op));
  e.tt.textContent=tipLink(g);});
 linkEls.forEach((e,k)=>{if(!lids.has(k)){e.remove();linkEls.delete(k);}});}
function tipNode(n,v){const u=MODEL?MODEL.unit:"";let t=n.lab+": ≈ "+fmt(v)+" "+u;
 if(n.desc)t+="\n"+n.desc;
 if(n.col===1&&n.known&&n.F!=null)t+="\nCapacidade/vazão de referência: ≈ "+fmt(n.F)+" "+u;
 if(n.items&&n.items.length>1)t+="\n"+n.items.slice().sort((a,b)=>b[1]-a[1]).map(r=>"· "+r[0]+": "+fmt(r[1])).join("\n");
 return t;}
function tipLink(g){const u=MODEL?MODEL.unit:"";const a=cur.nodes[g.s],b=cur.nodes[g.t];const an=a?a.node.lab:"",bn=b?b.node.lab:"";
 const note=MODEL&&MODEL.f==="o"?"Divisão estimada a partir dos totais EIA/EI e perfis por bacia (Permian/Eagle Ford com maior parcela exportada via Costa do Golfo)":"Divisão estimada a partir dos dados EIA/FERC (rede Henry Hub, gasodutos ao México/Canadá e terminais de GNL)";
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

function titleOf(){const F=FUEL==="g"?"Gás natural":"Petróleo";return F+" dos Estados Unidos: bacias, rotas e destinos";}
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
 $("#skSub").textContent="Largura proporcional à vazão, em "+(FUEL==="g"?"milhões de m³ por dia (Mm³/d)":"milhares de barris por dia (kbpd)")+". Produção ≈ "+fmt(M.Pall)+" "+M.unit+(M.dom?"":"; exportação ≈ "+fmt(M.E)+", uso interno ≈ "+fmt(M.Dreal)+" (fora do desenho)")+(M.sea?"":"; rotas marítimas ocultas")+".";
 $("#skFoot").innerHTML=foot();
 const geo=layout(M,W,H,fixedMax());
 tweenTo(geo,instant||!cur);}
window.fluxosRender=render;
function foot(){const h=foot0();return window.SankeyModo?SankeyModo.foot(h):h;}
function foot0(){
 const g=FUEL==="g";
 const base=g?"Produção comercializada e exportações (GNL e gasodutos): EIA, Energy Institute (Statistical Review 2026) e FERC; divisão por bacia calibrada com Apalaches (Marcellus/Utica), Haynesville, Permian e Eagle Ford."
  :"Produção por bacia e exportações totais de petróleo bruto: EIA, Energy Institute (Statistical Review 2026) e Texas RRC; divisão interno × exportação calibrada por bacia (maior peso exportador no Permian e Eagle Ford via Costa do Golfo).";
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
