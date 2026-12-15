/* fluxos.js: modo "Fluxos" do gráfico (Sankey em 4 colunas: origens → saída do Golfo/dutos → corredor marítimo → destinos),
   para petróleo (kbpd) e gás (Mm³/d) no Atlas do Oriente Médio.
   Usa os dados de data.js: BPROD/FPROD, OIL/GAS, TTOT/TRADE, FLOW.
   Acompanha o ano da linha do tempo (aria-valuetext de #year) e anima larguras, posições e números entre anos. */
(function(){
"use strict";
if(typeof BPROD==="undefined"||typeof FLOW==="undefined"||typeof TRADE==="undefined")return;
const $=s=>document.querySelector(s);
const KO=20.08,KG=1000/365;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const SVGNS="http://www.w3.org/2000/svg";

/* ---------- classes de destino ---------- */
const CL={om:"#008542",asia:"#d97706",eu:"#3b82e0",us:"#7b6fe0",mena:"#14b8a6",oth:"#9aa0a6"};
const CORDER=["om","asia","eu","us","mena","oth"];
const ASIA=new Set(["China","Índia","Japão","Coreia do Sul","Taiwan","Singapura","Malásia"]);
const US_SET=new Set(["Estados Unidos","Canadá","Brasil"]);
const EU_SET=new Set(["Reino Unido","França","Alemanha","Itália","Espanha","Países Baixos","Bélgica","Grécia","Polônia","Turquia","Rússia"]);
const MENA_SET=new Set(["Arábia Saudita","Irã","Iraque","Kuwait","Emirados Árabes","Catar","Omã","Bahrein","Egito","Marrocos"]);
function cls(n){
 if(n==="Interno")return "om";
 if(n==="Outros (sem detalhe)")return "oth";
 if(ASIA.has(n))return "asia";
 if(EU_SET.has(n))return "eu";
 if(US_SET.has(n))return "us";
 if(MENA_SET.has(n))return "mena";
 return "oth";
}
function legend(){
 return {
  om:(FOCO?FOCO_NOME:"Golfo Pérsico")+" (consumo e refino internos)",
  asia:"Ásia (China, Índia, Japão, Coreia, Taiwan, Singapura)",
  eu:"Europa e Turquia",
  us:"Américas (EUA, Brasil)",
  mena:"Oriente Médio e África",
  oth:"Sem detalhe por país"
 };
}

/* ---------- bandeiras ---------- */
const tnorm=n=>String(n||"").replace(/\s*\(.*\)\s*$/,"").trim();
const flagOf=n=>{
 const fm=window.FLAG_MAP||{};
 return fm[tnorm(n)]||null;
};
const flagHref=cc=>typeof window.flagSrc==="function"?window.flagSrc(cc):("../atlas-shared/flags/"+cc+".svg");

/* ---------- séries ---------- */
const Y_MAX=2026;
function ip(T,y){
 if(!T)return null;const ks=Object.keys(T).map(Number).sort((a,b)=>a-b);if(!ks.length||y<ks[0])return null;
 if(y>=ks[ks.length-1])return T[ks[ks.length-1]];
 for(let i=1;i<ks.length;i++)if(y<=ks[i]){const a=ks[i-1],b=ks[i];return T[a]+(T[b]-T[a])*(y-a)/(b-a);}return null;
}
const flowOf=(name,y)=>{const f=FLOW[name];if(!f)return null;const v=ip(f.p,y);return v==null?null:v*(f.u==="Mt"?KO:KG);};
const sumFlow=(names,y)=>{let s=null;names.forEach(n=>{const v=flowOf(n,y);if(v!=null)s=(s||0)+v;});return s;};
const bAt=(A,y)=>{if(!A||!A.length||y<A[0][0])return 0;for(let i=1;i<A.length;i++)if(y<=A[i][0]){const[a,va]=A[i-1],[b,vb]=A[i];return va+(vb-va)*(y-a)/(b-a);}return A[A.length-1][1];};

function production(f,y){
 if(f==="o"){const v=ip(OIL,y);return v==null?null:v;}
 const v=ip(GAS,y);return v==null?null:v;
}

function tradeAt(y){
 const T=TRADE;let i=-1;T.forEach((b,j)=>{if(b.y<=y)i=j;});if(i<0)return null;
 let s0=0;for(let j=i;j>=0;j--)if(T[j].brk){s0=j;break;}
 const out={};
 ["oe","ge"].forEach(k=>{let p=-1;for(let j=i;j>=s0;j--)if(T[j][k]){p=j;break;}if(p<0){out[k]=[];return;}
  let q=-1;for(let j=i+1;j<T.length;j++){if(T[j].brk)break;if(T[j][k]){if(T[j].y-T[p].y<=2)q=j;break;}}
  const A=T[p][k],B=q>=0?T[q][k]:null,t=B?(y-T[p].y)/(T[q].y-T[p].y):0;
  const names=new Set([...Object.keys(A),...Object.keys(B||{})]);
  out[k]=[...names].map(n=>{const v0=A[n]||0,v1=B?(B[n]||0):v0;return [n,v0+(v1-v0)*t];}).filter(r=>r[1]>0.05);});
 return out;
}

/* ---------- origens, saídas do Golfo (col 1) e corredores marítimos (col 2) ---------- */
const PORD=PAISES.map(p=>p.n);
const ROUTES={
 o:[
  {id:"ormuz",sea:1,key:"ormuz",lab:"Estreito de Ormuz",desc:"Principal gargalo energético do mundo: volume total de petróleo que cruza Ormuz rumo à Ásia, a Bab al-Mandeb/Suez e ao Cabo da Boa Esperança",
   F:null,y0:1912,min:5,foco:["sa","ir","iq","kw","ae","qa","bh"],
   dst:{"China":9,"Índia":9,"Japão":9,"Coreia do Sul":9,"Taiwan":9,"Singapura":9,"Malásia":8,"Estados Unidos":8,"Brasil":8,"Canadá":8,"Reino Unido":8,"Países Baixos":9,"França":8,"Alemanha":8,"Bélgica":8,"Espanha":7,"Itália":7,"Grécia":6,"Polônia":8,"Egito":6,"Marrocos":7,"Turquia":4},
   src:{"Arábia Saudita":8,"Irã":8,"Iraque":7,"Kuwait":9,"Emirados Árabes":7,"Catar":9,"Bahrein":6}},
  {id:"petroline",lab:"Petroline / Yanbu (Mar Vermelho)",desc:"Oleoduto Leste–Oeste (1.200 km) de Abqaiq até Yanbu, contornando Ormuz para alcançar o Mar Vermelho e Suez",
   F:y=>flowOf("Petroline (Leste–Oeste)",y),y0:1981,min:20,foco:["sa"],
   dst:{"Egito":10,"Estados Unidos":7,"Países Baixos":8,"França":8,"Itália":8,"Espanha":8,"Polônia":8,"Grécia":8,"Brasil":5,"China":0.4,"Índia":0.4},
   src:{"Arábia Saudita":10}},
  {id:"fujairah",sea:1,lab:"Golfo de Omã e Mar Arábico (Fujairah / Omã)",desc:"Oleoduto Habshan–Fujairah (EAU) e troncos de Omã (Mina al-Fahal e Duqm/Ras Markaz) com embarque direto fora de Ormuz",
   F:y=>sumFlow(["Habshan – Fujairah","Omã: Linha Principal (Marmul–Fahud–Mina al-Fahal)","Omã: Tronco Central – Ras Markaz e Duqm"],y),y0:1967,min:10,foco:["ae","om"],
   dst:{"China":8,"Japão":7,"Índia":7,"Coreia do Sul":6,"Singapura":6,"Taiwan":6,"Estados Unidos":2,"Países Baixos":2,"Itália":2},
   src:{"Emirados Árabes":6,"Omã":10}},
  {id:"med_pipe",lab:"Oleodutos ao Mediterrâneo (IPC / Tapline / Ceyhan)",desc:"Dutos históricos pelo Levante (Haifa, Trípoli, Sidon, Baniyas) e rota atual Kirkuk–Ceyhan (Turquia), contornando Ormuz e Suez",
   F:y=>sumFlow(["Kirkuk – Haifa (IPC)","Kirkuk – Trípoli (IPC)","Tapline (Trans-Arabian)","Kirkuk – Baniyas","Kirkuk – Ceyhan","Curdistão Iraquiano – Fishkhabur (KRI)"],y),y0:1934,min:10,foco:["sa","iq"],
   dst:{"Turquia":10,"Itália":8,"Grécia":8,"França":7,"Espanha":7,"Reino Unido":6,"Alemanha":6,"Estados Unidos":5,"Brasil":4},
   src:{"Iraque":9,"Arábia Saudita":4}},
  {id:"jask",sea:1,lab:"Goreh–Jask (Golfo de Omã)",desc:"Oleoduto iraniano de 1.100 km até Jask, evitando o Estreito de Ormuz",
   F:y=>flowOf("Goreh – Jask",y),y0:2021,min:5,foco:["ir"],
   dst:{"China":10,"Malásia":6,"Emirados Árabes":2},
   src:{"Irã":10}},
  {id:"ab_pipe",lab:"Oleoduto Arábia Saudita–Bahrein (AB)",desc:"Linha submarina de Abqaiq para a refinaria de Sitra, no Bahrein",
   F:y=>flowOf("Arábia Saudita – Bahrein (AB)",y),y0:1945,min:10,foco:["sa"],
   dst:{"Bahrein":10},
   src:{"Arábia Saudita":10}}
 ],
 g:[
  {id:"gnl_ormuz",sea:1,key:"ormuz",lab:"Estreito de Ormuz (GNL)",desc:"Volume total de GNL de Ras Laffan (Catar) e Das Island (EAU) que cruza o Estreito de Ormuz rumo à Ásia, a Suez e ao Cabo",
   F:null,y0:1977,min:0.5,foco:["qa","ae"],
   dst:{"China":9,"Índia":9,"Japão":9,"Coreia do Sul":9,"Taiwan":9,"Reino Unido":9,"Itália":9,"Espanha":9,"Bélgica":9,"Polônia":9,"Kuwait":8,"Turquia":4,"Egito":6},
   src:{"Catar":10,"Emirados Árabes":6}},
  {id:"gnl_om",sea:1,lab:"GNL de Qalhat (Omã, fora de Ormuz)",desc:"Liquefação em Sur (Omã), com saída direta para o Mar Arábico fora de Ormuz",
   F:null,y0:2000,min:0.5,foco:["om"],
   dst:{"Coreia do Sul":8,"Japão":8,"China":5,"Índia":4,"Taiwan":4,"Itália":2},
   src:{"Omã":10}},
  {id:"dolphin",lab:"Gasoduto Dolphin (Catar → EAU/Omã)",desc:"Gasoduto submarino de Ras Laffan para Taweelah (EAU) e Sohar (Omã)",
   F:y=>flowOf("Dolphin (Catar–Emirados–Omã)",y),y0:2007,min:1,foco:["qa"],
   dst:{"Emirados Árabes":10,"Omã":10},
   src:{"Catar":10}},
  {id:"ir_pipe",lab:"Gasodutos do Irã (Turquia, Iraque, Cáspio)",desc:"Exportação iraniana por dutos terrestres: IGAT-1 (Cáspio), Tabriz–Ancara e ramais para o Iraque",
   F:y=>sumFlow(["IGAT-1 (Irã–Azerbaijão / URSS)","Tabriz – Ancara (Irã–Turquia)","Irã – Iraque (Bagdá e Basra)"],y),y0:1970,min:1,foco:["ir"],
   dst:{"Turquia":10,"Iraque":10,"Rússia":10},
   src:{"Irã":10}}
 ]
};
const CORRIDORS={
 o:[
  {id:"indico",sea:1,lab:"Oceano Índico / Malaca (Ásia)",desc:"Rota marítima pelo Oceano Índico e Estreito de Malaca rumo aos mercados asiáticos",
   from:["ormuz","fujairah","jask","petroline"],oth:6,
   dst:{"China":10,"Índia":10,"Japão":10,"Coreia do Sul":10,"Taiwan":10,"Singapura":10,"Malásia":10}},
  {id:"suez",sea:1,key:"suez",lab:"Bab al-Mandeb · Mar Vermelho · Suez",desc:"Corredor marítimo Bab al-Mandeb, Mar Vermelho, Canal de Suez e oleoduto SUMED — recebe navios vindos de Ormuz, Fujairah e da Petroline (Yanbu)",
   from:["ormuz","petroline","fujairah"],oth:2,
   dst:{"Egito":10,"Itália":9,"Grécia":9,"Espanha":8,"França":7,"Reino Unido":6,"Países Baixos":6,"Alemanha":6,"Bélgica":6,"Polônia":7,"Marrocos":7,"Turquia":7,"Estados Unidos":3,"Brasil":2}},
  {id:"cabo",sea:1,lab:"Cabo da Boa Esperança (Atlântico)",desc:"Rota oceânica de superpetroleiros (VLCCs) contornando a África rumo às Américas e à Europa Atlântica",
   from:["ormuz","fujairah"],oth:2,
   dst:{"Estados Unidos":7,"Brasil":8,"Canadá":8,"Reino Unido":4,"Países Baixos":4,"França":3,"Alemanha":3,"Bélgica":3,"Espanha":2,"Itália":1,"Marrocos":3}},
  {id:"med_term",sea:0,lab:"Mediterrâneo / Dutos regionais",desc:"Saída direta por dutos ao Mediterrâneo (Ceyhan/Levante) e entregas regionais no Golfo sem cruzar Suez ou Malaca",
   from:["med_pipe","ab_pipe","ormuz","jask"],oth:0,
   dst:{"Bahrein":10,"Emirados Árabes":10,"Kuwait":10,"Omã":10,"Arábia Saudita":10,"Irã":10,"Iraque":10,"Catar":10}}
 ],
 g:[
  {id:"indico",sea:1,lab:"Oceano Índico / Malaca (Ásia)",desc:"Navios metaneiros pelo Oceano Índico rumo a China, Índia, Japão, Coreia do Sul e Taiwan",
   from:["gnl_ormuz","gnl_om"],oth:6,
   dst:{"China":10,"Índia":10,"Japão":10,"Coreia do Sul":10,"Taiwan":10}},
  {id:"suez",sea:1,key:"suez",lab:"Bab al-Mandeb · Mar Vermelho · Suez",desc:"Corredor Bab al-Mandeb, Mar Vermelho e Canal de Suez para metaneiros rumo à Europa e ao Mediterrâneo",
   from:["gnl_ormuz","gnl_om"],oth:2,
   dst:{"Itália":9,"Reino Unido":7,"Bélgica":7,"Polônia":7,"Espanha":8,"Turquia":7,"Egito":10}},
  {id:"cabo",sea:1,lab:"Cabo da Boa Esperança (Atlântico)",desc:"Metaneiros contornando a África rumo à Europa Atlântica",
   from:["gnl_ormuz","gnl_om"],oth:1,
   dst:{"Reino Unido":3,"Bélgica":3,"Polônia":3,"Espanha":2,"Itália":1}},
  {id:"med_term",sea:0,lab:"Dutos regionais / Golfo",desc:"Entregas por gasodutos terrestres/submarinos (Dolphin, Irã) e comércio intra-Golfo",
   from:["dolphin","ir_pipe","gnl_ormuz"],oth:0,
   dst:{"Kuwait":10,"Emirados Árabes":10,"Omã":10,"Turquia":10,"Iraque":10,"Rússia":10}}
 ]
};
const COR_ORDER=["indico","suez","cabo","med_term"];
const ROUTE_ORDER={
 o:["int","ormuz","petroline","fujairah","med_pipe","jask","ab_pipe"],
 g:["int","gnl_ormuz","gnl_om","dolphin","ir_pipe"]
};
const ROUTE_LAB={int:{o:"Refino e consumo interno",g:"Consumo interno e geração elétrica"}};
const SHORT_LAB={
 "Refino e consumo interno":"Consumo interno",
 "Consumo interno e geração elétrica":"Consumo interno",
 "Estreito de Ormuz":"Estreito de Ormuz",
 "Bab al-Mandeb · Mar Vermelho · Suez":"Bab al-Mandeb / Suez",
 "Oceano Índico / Malaca (Ásia)":"Índico / Ásia",
 "Cabo da Boa Esperança (Atlântico)":"Cabo / Atlântico",
 "Mediterrâneo / Dutos regionais":"Medit. / Regional",
 "Dutos regionais / Golfo":"Dutos / Regional",
 "Petroline / Yanbu (Mar Vermelho)":"Petroline (Yanbu)",
 "Golfo de Omã e Mar Arábico (Fujairah / Omã)":"Golfo de Omã",
 "Oleodutos ao Mediterrâneo (IPC / Tapline / Ceyhan)":"Dutos Mediterrâneo",
 "Goreh–Jask (Golfo de Omã)":"Goreh–Jask",
 "Oleoduto Arábia Saudita–Bahrein (AB)":"Duto SA–BH",
 "Estreito de Ormuz (GNL)":"Ormuz (GNL)",
 "GNL de Qalhat (Omã, fora de Ormuz)":"GNL de Qalhat",
 "Gasoduto Dolphin (Catar → EAU/Omã)":"Gasoduto Dolphin",
 "Gasodutos do Irã (Turquia, Iraque, Cáspio)":"Dutos do Irã"
};

/* ---------- modelo por ano ---------- */
function origins(f,y,P){
 const yRef=Math.min(y,2026);
 if(!FOCO){
  let bv=PAISES.map(p=>[p.n,bAt((BPROD[p.n]||{})[f],yRef)]).filter(r=>r[1]>0.05);
  let sb=bv.reduce((a,r)=>a+r[1],0);
  if(sb>0&&Math.abs(sb-P)>0.5){const k=P/sb;bv=bv.map(r=>[r[0],r[1]*k]);}
  return bv;
 }
 const kind=f==="o"?"oil":"gas";
 const fp=typeof FPROD!=="undefined"?FPROD:{};
 let fv=FIELDS.filter(d=>d.k===FOCO&&d.t===kind&&fp[d.n]).map(d=>[d.n,bAt(fp[d.n],yRef)]).filter(r=>r[1]>0.05);
 let sf=fv.reduce((a,r)=>a+r[1],0);
 if(sf>P&&sf>0){fv=fv.map(r=>[r[0],r[1]*P/sf]);sf=P;}
 if(P-sf>0.5)fv.push([fv.length?"Outros campos":FOCO_NOME,P-sf]);
 if(!fv.length)fv=[[FOCO_NOME,P]];
 return fv;
}

function build(f,y,dom,sea){
 const unit=f==="o"?"kbpd":"Mm³/d",P=production(f,y);
 const first=f==="o"?1912:1955;
 if(P==null||y<first||P<0.2)return {empty:true,f,y,unit,msg:f==="o"?"Sem produção comercial de petróleo registrada neste recorte/ano.":"Sem produção comercial de gás registrada neste recorte/ano."};
 const tr=y>=1950?tradeAt(y):null;
 let C=(tr?tr[f+"e"]:[]).map(r=>[tnorm(r[0]),f==="g"?r[1]*KG:r[1]]);
 const merged=new Map();C.forEach(([n,v])=>merged.set(n,(merged.get(n)||0)+v));
 C=[...merged];
 let sumC=C.reduce((s,r)=>s+r[1],0);
 const TT=typeof TTOT!=="undefined"?ip(TTOT[f],y):null;
 const tot=TT!=null&&sumC>0?TT*(f==="g"?KG:1):sumC;
 let resid=Math.max(0,tot-sumC);
 if(sumC>P){const k=P/sumC;C=C.map(r=>[r[0],r[1]*k]);sumC=P;resid=0;}
 if(sumC+resid>P)resid=Math.max(0,P-sumC);
 const countries=C.slice();if(resid>0.5)countries.push(["Outros (sem detalhe)",resid]);
 const E=sumC+resid,D=Math.max(0,P-E),Dreal=D;
 if(E<0.5&&!dom)return {empty:true,f,y,unit,msg:"Sem exportação registrada neste ano.",P,E,D:Dreal};

 const bv=origins(f,y,P);
 const routes=[];
 ROUTES[f].forEach(r=>{
  if(FOCO&&r.foco&&!r.foco.includes(FOCO))return;
  let F=r.F?r.F(y):null,active;
  if(r.F&&F!=null)active=F>=r.min;else active=r.y0!=null&&y>=r.y0&&(!r.y1||y<=r.y1);
  if(r.F&&F==null)active=r.y0!=null&&y>=r.y0;
  if(!active)return;routes.push(Object.assign({},r,{F}));
 });

 const nR=routes.length,nC=countries.length;
 let Rt=[],X=[];
 if(nR&&nC){
  const w=routes.map(r=>countries.map(([n])=>n==="Outros (sem detalhe)"?1:(r.dst[n]||0)));
  countries.forEach(([n],j)=>{if(!routes.some((r,i)=>w[i][j]>0))w[0][j]=1;});
  const s=routes.map(r=>r.F!=null?Math.max(1,r.F):Math.max(1,E/nR));
  X=routes.map(()=>new Array(nC).fill(0));
  for(let it=0;it<45;it++){
   countries.forEach(([n,v],j)=>{let d=0;routes.forEach((r,i)=>d+=w[i][j]*s[i]);if(d>0)routes.forEach((r,i)=>X[i][j]=v*w[i][j]*s[i]/d);});
   routes.forEach((r,i)=>{
    if(r.F==null)return;
    const curS=X[i].reduce((a,b)=>a+b,0);
    if(curS>r.F*1.05)s[i]*=r.F/curS;
   });
  }
  Rt=X.map(a=>a.reduce((x,y2)=>x+y2,0));
 }

 const mids=[];
 if(D>0.05||!routes.length)mids.push({id:"int",lab:ROUTE_LAB.int[f],v:D||P,routeIdx:-1,dom:true});
 routes.forEach((r,i)=>{if(Rt[i]>0.05)mids.push({id:r.id,lab:r.lab,desc:r.desc,v:Rt[i],routeIdx:i,F:r.F,known:r.F!=null,key:r.key||null});});
 mids.sort((a,b)=>ROUTE_ORDER[f].indexOf(a.id)-ROUTE_ORDER[f].indexOf(b.id));

 /* origem × rota (IPF) */
 const L=bv.map(([bn,bval])=>mids.map(m=>{
  if(m.routeIdx<0)return bval*(D/Math.max(1e-9,P));
  if(FOCO)return bval;
  const sw=routes[m.routeIdx].src[bn]||0;
  return (sw+0.02)*bval;
 }));
 mids.forEach((m,i)=>{
  let cs=0;L.forEach(r=>cs+=r[i]);
  if(cs<=1e-9)L.forEach((r,b)=>{r[i]=bv[b][1]*0.01+0.001;});
 });
 for(let it=0;it<80;it++){
  L.forEach((row,b)=>{const t=row.reduce((x,y2)=>x+y2,0);if(t>0)for(let i=0;i<row.length;i++)row[i]*=bv[b][1]/t;});
  mids.forEach((m,i)=>{let t=0;L.forEach(r=>t+=r[i]);if(t>0)L.forEach(r=>r[i]*=m.v/t);});
 }

 const nodes=[],links=[];
 bv.forEach(([bn],b)=>{const v=L[b].reduce((x,y2)=>x+y2,0);if(v>0.01)nodes.push({id:"b:"+bn,col:0,lab:bn,v,cls:"om"});});
 mids.forEach(m=>nodes.push({id:"r:"+m.id,col:1,lab:m.lab,desc:m.desc,v:m.v,cls:"om",F:m.F,known:m.known,dom:!!m.dom,key:m.key||null}));
 bv.forEach(([bn],b)=>mids.forEach((m,i)=>{const v=L[b][i];if(v>0.01)links.push({s:"b:"+bn,t:"r:"+m.id,v,k:"bm"});}));

 const dest=[];
 const intLab=(FOCO?FOCO_NOME:"Golfo Pérsico")+" (consumo interno)";
 if(D>0.05)dest.push({id:"d:Interno",lab:intLab,cls:"om",items:[["Interno",D,-1]],flag:FOCO||null});
 const keepN=12,minShare=0.012;
 const idxs=countries.map((c,j)=>j).sort((a,b)=>countries[b][1]-countries[a][1]);
 const groups={};
 idxs.forEach((j,rank)=>{const [n,v]=countries[j];const c=cls(n);
  if(n!=="Outros (sem detalhe)"&&(rank<keepN||v>=minShare*E)&&v>=0.05)dest.push({id:"d:"+n,lab:n,cls:c,items:[[n,v,j]],flag:flagOf(n)});
  else if(n==="Outros (sem detalhe)")dest.push({id:"d:oth",lab:"Outros (sem detalhe)",cls:"oth",items:[[n,v,j]],flag:null});
  else{(groups[c]=groups[c]||[]).push([n,v,j]);}
 });
 const GL={asia:"Outros da Ásia",eu:"Outros da Europa",us:"Outros das Américas",mena:"Outros do O. Médio/África",om:"Outros",oth:"Outros"};
 Object.keys(groups).forEach(c=>{const it=groups[c];if(it.length===1)dest.push({id:"d:"+it[0][0],lab:it[0][0],cls:c,items:it,flag:flagOf(it[0][0])});else dest.push({id:"d:g"+c,lab:GL[c]||"Outros",cls:c,items:it,flag:null,group:true});});
 dest.forEach(d=>{d.v=d.items.reduce((a,r)=>a+r[1],0);nodes.push({id:d.id,col:3,lab:d.lab,v:d.v,cls:d.cls,flag:d.flag,items:d.items.length>1?d.items.map(r=>[r[0],r[1]]):null});});

 /* corredores marítimos / acesso ao mercado (col 2) */
 const cors=CORRIDORS[f]||[];
 const corV=new Map(),l12=new Map(),l23=new Map();
 const addMap=(m,k,v,meta)=>{const curM=m.get(k);if(curM)curM.v+=v;else m.set(k,Object.assign({v},meta));};
 if(D>0.05)links.push({s:"r:int",t:"d:Interno",v:D,k:"md",cls:"om"});
 mids.forEach(m=>{
  if(m.routeIdx<0)return;
  const elig=cors.filter(c=>c.from.includes(m.id));
  dest.forEach(d=>{
   d.items.forEach(it=>{
    if(it[2]<0)return;
    const v=X[m.routeIdx][it[2]];
    if(v<=0.01)return;
    const cn=it[0];
    let ws=elig.map(c=>cn==="Outros (sem detalhe)"?(c.oth||0):(c.dst[cn]||0));
    let sw=ws.reduce((a,b)=>a+b,0);
    if(sw<=0){
     const fb=elig.findIndex(c=>c.id==="med_term"&&!m.sea)||0;
     ws=elig.map((_,k)=>k===fb?1:0);sw=1;
    }
    elig.forEach((c,ci)=>{
     if(ws[ci]<=0)return;
     const vc=v*ws[ci]/sw;
     if(vc<=0.01)return;
     corV.set(c.id,(corV.get(c.id)||0)+vc);
     addMap(l12,"r:"+m.id+">c:"+c.id,vc,{s:"r:"+m.id,t:"c:"+c.id,k:"mc",cls:"om"});
     addMap(l23,"c:"+c.id+">"+d.id,vc,{s:"c:"+c.id,t:d.id,k:"md",cls:d.cls});
    });
   });
  });
 });
 cors.forEach(c=>{const v=corV.get(c.id)||0;if(v>0.4)nodes.push({id:"c:"+c.id,col:2,lab:c.lab,desc:c.desc,v,cls:"om",sea:!!c.sea,key:c.key||null});});
 const corKeep=new Set(nodes.filter(n=>n.col===2).map(n=>n.id));
 l12.forEach(l=>{if(corKeep.has(l.t))links.push(l);});
 l23.forEach(l=>{if(corKeep.has(l.s))links.push(l);});
 links.forEach(l=>{if(l.k==="md"&&!l.cls)l.cls="om";});

 const drop=new Set();
 if(!dom){drop.add("r:int");drop.add("d:Interno");}
 if(!sea){routes.forEach(r=>{if(r.sea)drop.add("r:"+r.id);});cors.forEach(c=>{if(c.sea)drop.add("c:"+c.id);});}
 if(drop.size){
  let L2=links.filter(l=>!drop.has(l.s)&&!drop.has(l.t));
  let N2=nodes.filter(n=>!drop.has(n.id));
  for(let pass=0;pass<3;pass++){
   const keep=new Set();
   N2.forEach(n=>{
    const vIn=L2.filter(l=>l.t===n.id).reduce((x,l)=>x+l.v,0);
    const vOut=L2.filter(l=>l.s===n.id).reduce((x,l)=>x+l.v,0);
    if(n.col===0)n.v=vOut;
    else if(n.col===3)n.v=vIn;
    else n.v=Math.min(vIn,vOut);
    if(n.v>0.01)keep.add(n.id);
   });
   N2=N2.filter(n=>keep.has(n.id));
   L2=L2.filter(l=>keep.has(l.s)&&keep.has(l.t));
  }
  const Ex=N2.filter(n=>n.col===3&&n.id!=="d:Interno").reduce((x,n)=>x+n.v,0),Pn=N2.filter(n=>n.col===3).reduce((x,n)=>x+n.v,0);
  if(Pn<0.5)return {empty:true,f,y,unit,msg:"Sem fluxos ativos para este filtro neste ano.",P,E,D:Dreal};
  return {f,y,unit,P:Pn,Pall:P,E,Ex,D,Dreal,dom,sea,nodes:N2,links:L2,ndest:dest.length};
 }
 return {f,y,unit,P,Pall:P,E,Ex:E,D,Dreal,dom,sea,nodes,links,ndest:dest.length};
}

function summarizeModel(M){
 if(!M||M.empty||!M.nodes)return M;
 const byC=[[],[],[],[]];M.nodes.forEach(n=>byC[n.col].push(n));
 const bKeep=new Set(byC[0].filter(n=>n.id!=="b:Outros campos").sort((a,b)=>b.v-a.v).slice(0,5).map(n=>n.id));
 const rKey=byC[1].filter(n=>n.key).map(n=>n.id);
 const rEx=byC[1].filter(n=>n.id!=="r:int"&&!n.key).sort((a,b)=>b.v-a.v);
 const rKeep=new Set([...(byC[1].some(n=>n.id==="r:int")?["r:int"]:[]),...rKey,...rEx.slice(0,Math.max(0,4-rKey.length)).map(n=>n.id)]);
 const dKeep=new Set();
 byC[3].forEach(n=>{if(n.id==="d:Interno")dKeep.add(n.id);});
 byC[3].filter(n=>n.id!=="d:Interno"&&n.id!=="d:oth"&&!n.id.startsWith("d:g")).sort((a,b)=>b.v-a.v).slice(0,6).forEach(n=>dKeep.add(n.id));
 const mapId=new Map(),nodes=[],bOth=[],rOth=[],dOth=[];
 byC[0].forEach(n=>{if(bKeep.has(n.id)){mapId.set(n.id,n.id);nodes.push(n);}else{mapId.set(n.id,"b:Outros");bOth.push(n);}});
 byC[1].forEach(n=>{if(rKeep.has(n.id)){mapId.set(n.id,n.id);nodes.push(n);}else{mapId.set(n.id,"r:out");rOth.push(n);}});
 byC[2].forEach(n=>{mapId.set(n.id,n.id);nodes.push(n);});
 byC[3].forEach(n=>{if(dKeep.has(n.id)){mapId.set(n.id,n.id);nodes.push(n);}else{mapId.set(n.id,"d:out");dOth.push(n);}});
 const addGrp=(id,col,lab,cls,arr)=>{if(!arr.length)return;
  if(arr.length===1&&id!=="b:Outros"&&arr[0].id!=="b:Outros campos"&&!arr[0].id.startsWith("d:g")&&arr[0].id!=="d:oth"){
   mapId.set(arr[0].id,arr[0].id);nodes.push(arr[0]);return;}
  const v=arr.reduce((s,n)=>s+n.v,0),items=[];
  arr.forEach(n=>{if(n.items&&n.items.length)n.items.forEach(it=>items.push(it));else items.push([n.lab,n.v]);});
  nodes.push({id,col,lab,v,cls,group:true,items});
 };
 addGrp("b:Outros",0,FOCO?"Outros campos":"Outros países","om",bOth);
 addGrp("r:out",1,"Outras rotas","om",rOth);
 addGrp("d:out",3,"Outros países","oth",dOth);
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
 const cols=[[],[],[],[]];
 const ordB=n=>{if(n.id==="b:Outros"||n.id==="b:Outros campos")return 999;const i=PORD.indexOf(n.lab);return i<0?99:i;};
 M.nodes.forEach(n=>cols[n.col].push(n));
 cols[0].sort((a,b)=>(!FOCO?ordB(a)-ordB(b):b.v-a.v));
 cols[1].sort((a,b)=>{if(a.id==="r:out")return 1;if(b.id==="r:out")return -1;const o=ROUTE_ORDER[M.f];return o.indexOf(a.id.slice(2))-o.indexOf(b.id.slice(2));});
 cols[2].sort((a,b)=>COR_ORDER.indexOf(a.id.slice(2))-COR_ORDER.indexOf(b.id.slice(2)));
 cols[3].sort((a,b)=>{
  if(a.id==="d:Interno")return -1;if(b.id==="d:Interno")return 1;
  if(a.id==="d:out")return 1;if(b.id==="d:out")return -1;
  if(M.summarized)return b.v-a.v;
  const ca=CORDER.indexOf(a.cls),cb=CORDER.indexOf(b.cls);if(ca!==cb)return ca-cb;return b.v-a.v;
 });
 const gap=n=>Math.max(3,Math.min(10,H/(Math.max(1,n)*4)));
 const hasInt=cols[1].some(n=>n.id==="r:int");
 const intV=hasInt?cols[1].find(n=>n.id==="r:int").v:0;
 let ky=Infinity;
 cols.forEach((c,ci)=>{if(!c.length)return;const extra=ci===2&&hasInt?1:0;const g=gap(c.length+extra);const totV=c.reduce((a,n)=>a+n.v,0)+(ci===2&&hasInt?intV:0);ky=Math.min(ky,(H-g*(c.length+extra-1))/Math.max(1e-9,totV));});
 if(fixedMax)ky=Math.min(ky,Math.max(40,H-6*20)/fixedMax);
 const geo={nodes:{},links:{}};
 const NODE_W=W<440?8:11,pad=W<440?4:8;
 const xs=[pad,Math.round(W*0.36),Math.round(W*0.67),W-pad-NODE_W];
 cols.forEach((c,ci)=>{
  const g=gap(c.length);
  const hh=c.reduce((a,n)=>a+Math.max(1.5,n.v*ky),0)+g*(c.length-1);
  let y=(H-hh)/2;
  if(ci===2&&geo.nodes["r:int"]){
   const topY=geo.nodes["r:int"].y+geo.nodes["r:int"].h+gap(cols[1].length);
   y=topY+Math.max(0,(H-topY-hh)/2);
  }
  c.forEach(n=>{const h=Math.max(1.5,n.v*ky);geo.nodes[n.id]={x:xs[ci],w:NODE_W,y,h,v:n.v,col:ci,node:n};y+=h+g;});
 });
 const twoLineMid=W<560,padTop=10,padBot=8;
 cols.forEach((c,ci)=>{let prev=-1e9;
  const isMid=ci===1||ci===2;
  const baseMin=isMid&&twoLineMid?24:(ci===3?15:14);
  const capMin=isMid&&twoLineMid?28:(ci===3?18:16);
  const avail=Math.floor((H-(isMid?14:12))/Math.max(1,c.length));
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
 return geo;
}

/* ---------- interface ---------- */
const box=document.createElement("div");box.id="skBox";box.hidden=true;
box.innerHTML='<div class="sk-head"><b id="skTitle"></b><div class="sk-btns"><button type="button" class="sk-sc" id="skMode" title="Resumido: principais origens, rotas e compradores. Detalhado: todos os fluxos">Resumido</button><button type="button" class="sk-sc" id="skSea" title="Incluir ou ocultar rotas marítimas">Mar ✓</button><button type="button" class="sk-sc" id="skDom" title="Incluir ou ocultar consumo interno">Interno ✓</button><button type="button" class="sk-sc" id="skScale" title="Escala por ano ou fixa para comparar o volume entre anos">Escala: ano</button><button type="button" class="sk-sc" id="skTall" title="Alternar altura expandida do diagrama de fluxos">⤢</button><button type="button" class="sk-sc" id="skInfoBtn" aria-expanded="false" aria-controls="skInfoPop" title="Detalhes e fontes do diagrama de fluxos">ⓘ Info</button></div></div><div class="sk-body"><svg id="skSvg" role="img" aria-label="Fluxos de países, rotas e destinos do Golfo Pérsico"></svg><div class="sk-msg" id="skMsg" hidden></div><div id="skInfoPop" role="dialog" aria-label="Informações do gráfico de fluxos" hidden><div class="sk-ih"><b id="skInfoTitle"></b><button type="button" class="sk-ix" aria-label="Fechar">×</button></div><p id="skSub"></p><div class="sk-foot" id="skFoot"></div></div></div><div class="sk-leg" id="skLeg"></div>';
let svg,gl,gn,gt;
function attach(){const fig=$("#fig");if(!fig)return;fig.appendChild(box);svg=box.querySelector("#skSvg");
 svg.innerHTML='<g id="skL"></g><g id="skN"></g><g id="skT"></g>';gl=svg.querySelector("#skL");gn=svg.querySelector("#skN");gt=svg.querySelector("#skT");}
let ON=false,DOM=true,SEA=true,RESUMIDO=true,FUEL="o",YR=2026,FIXED=false,cur=null,anim=null,MODEL=null,SIZE={w:0,h:0};
const ROUTE_FOCUS={
 ormuz:{kind:"s",name:"Golfo → Ásia por Ormuz (petróleo)",fuel:"o"},
 suez:{kind:"s",name:"Golfo → Europa por Suez (petróleo)",fuel:"o"},
 indico:{kind:"s",name:"Golfo → Ásia por Ormuz (petróleo)",fuel:"o"},
 cabo:{kind:"s",name:"Golfo → Europa pelo Cabo da Boa Esperança (petróleo)",fuel:"o"},
 petroline:{kind:"p",name:"Petroline (Leste–Oeste)",fuel:"o"},
 fujairah:{kind:"p",name:FOCO==="om"?"Omã: Linha Principal (Marmul–Fahud–Mina al-Fahal)":"Habshan – Fujairah",fuel:"o"},
 med_pipe:{kind:"p",name:FOCO==="sa"?"Tapline (Trans-Arabian)":"Kirkuk – Ceyhan",fuel:"o"},
 jask:{kind:"p",name:"Goreh – Jask",fuel:"o"},
 ab_pipe:{kind:"p",name:"Arábia Saudita – Bahrein (AB)",fuel:"o"},
 gnl_ormuz:{kind:"g",name:FOCO==="ae"?"GNL de Das Island":"GNL de Ras Laffan",fuel:"g"},
 gnl_om:{kind:"g",name:"GNL de Qalhat (Sur)",fuel:"g"},
 dolphin:{kind:"p",name:"Dolphin (Catar–Emirados–Omã)",fuel:"g"},
 ir_pipe:{kind:"p",name:"Tabriz – Ancara (Irã–Turquia)",fuel:"g"}
};
function focusNode(n){
 if(!n||n.id==="r:total"||!window.__atlasFocus)return;
 if(n.id==="b:Outros"||n.id==="b:Outros campos"||n.id==="r:out"||n.id==="c:med_term"||n.id==="d:out"||n.id==="d:oth"||n.id.startsWith("d:g"))return;
 if(n.col===0){
  if(FOCO)window.__atlasFocus({kind:"f",name:n.lab,fuel:FUEL});
  else window.__atlasFocus({kind:"c",country:n.lab});
 }else if(n.col===1){
  if(n.id==="r:int")window.__atlasFocus({kind:"c",country:FOCO?FOCO_NOME:"Golfo Pérsico"});
  else{
   const spec=ROUTE_FOCUS[n.id.slice(2)];
   if(spec)window.__atlasFocus(spec);
   else window.__atlasFocus({kind:"p",route:n.lab,fuel:FUEL});
  }
 }else if(n.col===2){
  const k=n.id.slice(2);
  if(FUEL==="g"){
   if(k==="suez")window.__atlasFocus({kind:"s",name:"Catar → Europa por Suez (GNL)",fuel:"g"});else if(k==="cabo")window.__atlasFocus({kind:"s",name:"Catar e Omã → Europa pelo Cabo da Boa Esperança (GNL)",fuel:"g"});
   else if(k==="indico")window.__atlasFocus({kind:"s",name:"Catar → Ásia (GNL)",fuel:"g"});
  }else{
   const spec=ROUTE_FOCUS[k];
   if(spec)window.__atlasFocus(spec);
  }
 }else if(n.col===3){
  window.__atlasFocus({kind:"c",country:n.id==="d:Interno"?(FOCO?FOCO_NOME:"Golfo Pérsico"):n.lab});
 }
}
const nodeEls=new Map(),linkEls=new Map();
const el=(tag,attrs,parent)=>{const e=document.createElementNS(SVGNS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;};
const fmt=v=>{const r=v>=10?Math.round(v):Math.round(v*10)/10;return r.toLocaleString("pt-BR");};
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

function fixedMax(){if(!FIXED)return null;let m=0;const a=FUEL==="o"?1912:1955;for(let y=a;y<=Y_MAX;y++){const p=production(FUEL,y);if(p&&p>m)m=p;}return m;}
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
  const n=g.node;const c=n.col===3?CL[n.cls]:((n.col===1||n.col===2)?(n.key==="ormuz"?"var(--sk-ormuz)":(n.key==="suez"?"var(--sk-suez)":(n.dom?"#8a8880":"#5c5a55"))):"#5c5a55");
  const canFocus=!(id==="b:Outros"||id==="b:Outros campos"||id==="r:out"||id==="c:med_term"||id==="d:out"||id==="d:oth"||id.startsWith("d:g"));
  e.rect.classList.toggle("sk-go",canFocus);e.lab.classList.toggle("sk-go",canFocus);
  e.lab.classList.toggle("sk-key-ormuz",n.key==="ormuz");e.lab.classList.toggle("sk-key-suez",n.key==="suez");
  e.rect.setAttribute("x",g.x);e.rect.setAttribute("y",g.y);e.rect.setAttribute("width",g.w);e.rect.setAttribute("height",Math.max(0,g.h));e.rect.setAttribute("fill",c);e.rect.setAttribute("opacity",g.op==null?1:g.op);
  const col=n.col,compact=SIZE.w<760,twoLineMid=(col===1||col===2)&&SIZE.w<560;
  const fw=SIZE.w<560?15:19,fh=SIZE.w<560?11:14;
  let tx,anchor;
  if(col===0){tx=g.x+g.w+5;anchor="start";}
  else if(col===1||col===2){tx=g.x-5;anchor="end";}
  else{tx=g.x-(n.flag?fw+5:5);anchor="end";}
  e.lab.setAttribute("x",tx);e.lab.setAttribute("text-anchor",anchor);e.lab.setAttribute("opacity",g.op==null?1:g.op);
  const rawLab=compact&&SHORT_LAB[n.lab]?SHORT_LAB[n.lab]:n.lab;
  const maxCh=SIZE.w<440?((col===1||col===2)?15:12):(SIZE.w<620?((col===1||col===2)?19:16):99);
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
  const colr=(g.kind==="bm"||g.kind==="mc")?"var(--sk-flow)":CL[g.cls||"om"];e.setAttribute("stroke",colr);
  e.setAttribute("stroke-opacity",(g.kind==="bm"?.55:(g.kind==="mc"?.48:.5))*(g.op==null?1:g.op));
  e.tt.textContent=tipLink(g);
 });
 linkEls.forEach((e,k)=>{if(!lids.has(k)){e.remove();linkEls.delete(k);}});
}
function tipNode(n,v){const u=MODEL?MODEL.unit:"";let t=n.lab+": ≈ "+fmt(v)+" "+u;
 if(n.desc)t+="\n"+n.desc;
 if(n.col===1&&n.known&&n.F!=null)t+="\nCapacidade/vazão de referência: ≈ "+fmt(n.F)+" "+u;
 if(n.items&&n.items.length>1)t+="\n"+n.items.slice().sort((a,b)=>b[1]-a[1]).map(r=>"· "+r[0]+": "+fmt(r[1])).join("\n");
 return t;
}
function tipLink(g){const u=MODEL?MODEL.unit:"";const a=cur.nodes[g.s],b=cur.nodes[g.t];const an=a?a.node.lab:"",bn=b?b.node.lab:"";
 return an+" → "+bn+": ≈ "+fmt(g.v)+" "+u+"\n"+SankeyModo.note("Divisão estimada a partir das séries EI/OPEP/GIIGNL e capacidade dos corredores");
}
function hover(id,lk){
 if(!id&&!lk){linkEls.forEach(e=>e.classList.remove("hi","lo"));nodeEls.forEach(e=>e.rect.classList.remove("lo"));return;}
 const on=new Set();let nodes=new Set();
 if(lk){const g=cur.links[lk];if(g){on.add(lk);nodes.add(g.s);nodes.add(g.t);}}
 else{
  const stack=[[id,1],[id,-1]];const seenN=new Set([id]);nodes.add(id);
  const ks=Object.keys(cur.links);
  while(stack.length){const [n,dir]=stack.pop();ks.forEach(k=>{const g=cur.links[k];if(dir>0&&g.s===n){on.add(k);if(!seenN.has(g.t+dir)){seenN.add(g.t+dir);nodes.add(g.t);stack.push([g.t,1]);}}
   if(dir<0&&g.t===n){on.add(k);if(!seenN.has(g.s+dir)){seenN.add(g.s+dir);nodes.add(g.s);stack.push([g.s,-1]);}}});}
 }
 linkEls.forEach((e,k)=>{const h=on.has(k);e.classList.toggle("hi",h);e.classList.toggle("lo",!h);});
 nodeEls.forEach((e,i)=>e.rect.classList.toggle("lo",!nodes.has(i)));
}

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
  if(t<1)anim=requestAnimationFrame(step);else{anim=0;cur=to;apply();}
 };
 step(performance.now());
}

function titleOf(){const F=FUEL==="g"?"Gás natural":"Petróleo";return F+" ("+FOCO_NOME+"): origens, rotas e destinos";}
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
 const L=legend(),present=new Set(M.nodes.filter(n=>n.col===3).map(n=>n.cls));
 leg.innerHTML=CORDER.filter(c=>present.has(c)).map(c=>'<span class="sk-chip" data-c="'+c+'"><i style="background:'+CL[c]+'"></i>'+esc(L[c])+'</span>').join("");
 $("#skSub").textContent="Largura proporcional à vazão, em "+(FUEL==="g"?"milhões de m³ por dia (Mm³/d)":"milhares de barris por dia (kbpd)")+". Produção ≈ "+fmt(M.Pall)+" "+M.unit+(M.dom?"":"; exportação ≈ "+fmt(M.E)+", interno ≈ "+fmt(M.Dreal)+" (fora do desenho)")+(M.sea?"":"; rotas marítimas ocultas")+".";
 $("#skFoot").innerHTML=foot();
 const geo=layout(M,W,H,fixedMax());
 tweenTo(geo,instant||!cur);
}
window.fluxosRender=render;
function foot(){const h=foot0();return window.SankeyModo?SankeyModo.foot(h):h;}
function foot0(){
 const g=FUEL==="g";
 const regra=g
  ?"<b>Regra das 4 colunas (sem dupla contagem).</b> <b>(1) Origens</b> → <b>(2) Saída do Golfo e gasodutos</b> (volume total real de GNL que cruza o <b>Estreito de Ormuz</b>, além de Qalhat/Omã, Dolphin e dutos do Irã) → <b>(3) Corredor marítimo / acesso</b> (divide o transporte marítimo entre <b>Bab al-Mandeb · Mar Vermelho · Suez</b> rumo à Europa/Mediterrâneo, <b>Oceano Índico / Malaca</b> rumo à Ásia, <b>Cabo da Boa Esperança</b> e entregas regionais) → <b>(4) Destinos</b>. Um metaneiro do Catar para a Europa aparece em Ormuz e em seguida em Bab al-Mandeb/Suez sem duplicar o volume total."
  :"<b>Regra das 4 colunas (sem dupla contagem).</b> <b>(1) Origens</b> → <b>(2) Saída do Golfo e dutos</b> (mostra o volume total real que cruza o <b>Estreito de Ormuz</b>, além dos desvios: Petroline/Yanbu, Golfo de Omã/Fujairah, oleodutos ao Mediterrâneo e Goreh–Jask, limitados às capacidades reais em <code>FLOW</code>) → <b>(3) Corredor marítimo / acesso</b> (divide o fluxo marítimo entre <b>Bab al-Mandeb · Mar Vermelho · Suez</b>, <b>Oceano Índico / Malaca</b> rumo à Ásia, <b>Cabo da Boa Esperança</b> rumo ao Atlântico e <b>Mediterrâneo / dutos regionais</b>) → <b>(4) Destinos</b>. Assim, um petroleiro do Golfo para a Europa cruza primeiro Ormuz e depois Bab al-Mandeb/Suez — e o petróleo da Petroline (Yanbu) também alimenta Suez — sem contar o mesmo barril duas vezes.";
 const base=g?"Produção comercializada: Energy Institute (Statistical Review 2026); distribuição por rotas de GNL (GIIGNL) e gasodutos regionais (Dolphin, Tabriz–Ancara, Irã–Iraque) estimada por afinidade de destino e balanceamento iterativo (IPF)."
  :"Produção por país/campo e exportações: Energy Institute (Statistical Review 2026), OPEP e JODI; divisão entre saídas do Golfo e corredores marítimos estimada a partir das capacidades dos dutos, afinidade geográfica por destino e balanceamento iterativo (IPF).";
 return regra+"<br><br><b>Fontes e premissas.</b> "+base+" Valores anuais interpolados entre anos de referência. "+(g?"1 bcm/ano ≈ 2,74 Mm³/d. ":"1 Mt/ano ≈ 20,08 kbpd. ")+"Bandeiras: flag-icons (MIT).";
}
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
  return;
 }
 if(!on)return;
 const f=readFuel(),y=readYear();
 if(f!==FUEL){FUEL=f;YR=y;cur=null;render(true);return;}
 if(y!==YR){YR=y;render(false);}
}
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
 sync();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
