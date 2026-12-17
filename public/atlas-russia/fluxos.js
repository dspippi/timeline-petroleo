/* fluxos.js: modo "Fluxos" do gráfico (Sankey de bacias → rotas → destinos), para petróleo (kbpd) e gás (Mm³/d).
   Só usa dados do atlas (data.js): BPROD (bacias), OIL/OILT/GAS/GAST (produção), TTOT e TRADE (exportações por país), FLOW (vazão dos dutos).
   Onde o atlas não tem a divisão, o arquivo estima: país × rota e bacia × rota saem de um ajuste proporcional (IPF) que respeita
   os totais por país (dados), a vazão publicada dos dutos (FLOW) e uma tabela de rotas possíveis (geografia). Isso é estimativa (≈) e a tela avisa.
   Acompanha o ano da linha do tempo (aria-valuetext de #year) e anima larguras, posições, cores e números entre anos. */
(function(){
"use strict";
if(typeof BPROD==="undefined"||typeof FLOW==="undefined"||typeof TRADE==="undefined")return;
const $=s=>document.querySelector(s);
const KO=20.08,KG=1000/365;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const SVGNS="http://www.w3.org/2000/svg";

/* ---------- classes de alinhamento (cores como na figura de referência) ---------- */
const CL={ru:"#8a8880",ally:"#7b6fe0",partner:"#2e9e5b",west:"#3b82e0",asia:"#d97706",oth:"#9aa0a6"};
const CORDER=["ru","ally","partner","west","asia","oth"];
const WARSAW=new Set(["Tchecoslováquia","Alemanha Oriental","Polônia","Hungria","Bulgária","Romênia","Cuba","Mongólia"]);
const OTSC=new Set(["Belarus","Cazaquistão","Quirguistão","Armênia","Tajiquistão"]);
const ASIA=new Set(["Japão","Coreia do Sul","Taiwan","Filipinas","Austrália"]);
const CEE=new Set(["Polônia","Hungria","Tchéquia","Eslováquia","Bulgária","Romênia","Eslovênia","Croácia"]);
const BALT=new Set(["Lituânia","Letônia","Estônia"]);
const WESTN=new Set(["Alemanha","Alemanha Ocidental","França","Itália","Espanha","Países Baixos","Bélgica","Reino Unido","Áustria","Suécia","Dinamarca","Grécia","Estados Unidos","Suíça","Portugal","Irlanda","Finlândia"]);
function cls(n,y){
 if(n==="Rússia")return "ru";
 if(n==="Outros (sem detalhe)")return "oth";
 if(OTSC.has(n))return y>=1992?"ally":"partner";
 if(n==="China")return y>=1950&&y<=1960?"ally":"partner";
 if(WARSAW.has(n)){if(y<=1991&&y>=1945)return "ally";if(n==="Mongólia"||n==="Cuba")return "ally";return "west";}
 if(CEE.has(n))return "west";
 if(BALT.has(n))return y>=2004?"west":"partner";
 if(ASIA.has(n))return y>=1945?"asia":"partner";
 if(n==="Alemanha"&&y>=1939&&y<=1941)return "partner";
 if(n==="Finlândia")return y>=1995?"west":"partner";
 if(n==="Ucrânia"||n==="Moldávia")return y>=2014?"west":"partner";
 if(WESTN.has(n))return "west";
 return "partner";}
function legend(y,f){
 return {ru:y<=1991?"URSS (consumo interno)":"Rússia (consumo interno)",
  ally:y<=1991?"Aliados (Pacto de Varsóvia, Comecon)":"Aliados formais (OTSC/UEE)",
  partner:y>=2022?"Parceiros que não sancionam":"Parceiros fora dos blocos",
  west:y>=2022?"UE/OTAN que ainda compram":"Ocidente (UE/OTAN)",
  asia:"Aliados dos EUA na Ásia"+(f==="g"?" (GNL)":""),
  oth:"Sem detalhe por país"};}

/* ---------- bandeiras (flag-icons, MIT; arquivos em vendor/flags) ---------- */
const FLAG={"Rússia":"ru","Belarus":"by","Cazaquistão":"kz","Quirguistão":"kg","Uzbequistão":"uz","Armênia":"am","Geórgia":"ge","Tajiquistão":"tj","Turcomenistão":"tm","Turquia":"tr","Sérvia":"rs","Hungria":"hu","Eslováquia":"sk","Grécia":"gr","Bulgária":"bg","Romênia":"ro","Moldávia":"md","Ucrânia":"ua","Polônia":"pl","Tchéquia":"cz","Alemanha":"de","Alemanha Ocidental":"de","França":"fr","Itália":"it","Espanha":"es","Países Baixos":"nl","Bélgica":"be","Reino Unido":"gb","Áustria":"at","Finlândia":"fi","Suécia":"se","Lituânia":"lt","Letônia":"lv","Estônia":"ee","Estados Unidos":"us","Suíça":"ch","Egito":"eg","Irã":"ir","Afeganistão":"af","Mongólia":"mn","China":"cn","Índia":"in","Japão":"jp","Coreia do Sul":"kr","Taiwan":"tw","Cuba":"cu","Brasil":"br","Emirados Árabes":"ae","Arábia Saudita":"sa","Singapura":"sg","Malásia":"my","Marrocos":"ma","Tunísia":"tn","Dinamarca":"dk"};
const flagOf=(n,y)=>n==="Rússia"&&y<=1991?null:(FLAG[n]||null);

/* ---------- séries ---------- */
const Y_MAX=2026;
function ip(T,y){ // T: objeto ano→valor; interpola, mantém o último valor depois do fim
 if(!T)return null;const ks=Object.keys(T).map(Number).sort((a,b)=>a-b);if(!ks.length||y<ks[0])return null;
 if(y>=ks[ks.length-1])return T[ks[ks.length-1]];
 for(let i=1;i<ks.length;i++)if(y<=ks[i]){const a=ks[i-1],b=ks[i];return T[a]+(T[b]-T[a])*(y-a)/(b-a);}return null;}
const flowOf=(name,y)=>{const f=FLOW[name];if(!f)return null;const v=ip(f.p,y);return v==null?null:v*(f.u==="Mt"?KO:KG);};
const sumFlow=(names,y)=>{let s=null;names.forEach(n=>{const v=flowOf(n,y);if(v!=null)s=(s||0)+v;});return s;};
const bAt=(A,y)=>{if(!A||!A.length||y<A[0][0])return 0;for(let i=1;i<A.length;i++)if(y<=A[i][0]){const[a,va]=A[i-1],[b,vb]=A[i];return va+(vb-va)*(y-a)/(b-a);}return A[A.length-1][1];};

function production(f,y){ // kbpd ou Mm³/d; URSS até 1991, Rússia depois
 if(f==="o"){const T=y<=1991?OILT:OIL;const v=ip(T,y);return v==null?null:v;}
 const T=y<=1991?GAST:GAS;const v=ip(T,y);return v==null?null:v;}

/* comércio por país, no mesmo critério do painel "Comércio exterior" (interpola entre anos de referência) */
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
const tnorm=n=>{n=n.replace(/\s*\(.*\)\s*$/,"").replace(/^Império (do |da )?/,"").trim();return n;};

/* ---------- rotas: geografia (quem pode atender quem) ---------- */
const B={sw:"Sibéria Ocidental",vu:"Volga-Urais",tp:"Timan-Pechora",lt:"Lena-Tunguska (Sibéria Oriental)",cc:"Cáspio e Cáucaso",sk:"Sacalina Norte",yk:"Yenisei-Khatanga",ad:"Amu Darya",dd:"Dnieper-Donets",ca:"Cárpatos"};
const RUSSIAN=new Set([B.sw,B.vu,B.tp,B.lt,B.sk,B.yk]);
const BORD=[B.sw,B.vu,B.tp,B.lt,B.yk,B.sk,B.cc,B.ad,B.dd,B.ca,"Outras bacias"];
const EU_W={"Alemanha":3,"França":3,"Itália":3,"Países Baixos":2,"Bélgica":2,"Reino Unido":2,"Espanha":2,"Áustria":2,"Suécia":1,"Finlândia":1,"Grécia":1,"Dinamarca":1,"Suíça":1};
const ROUTES={
 o:[
  {id:"dr",lab:"Druzhba",F:y=>flowOf("Druzhba",y),min:8,
   dst:{"Belarus":6,"Polônia":4,"Alemanha":4,"Alemanha Ocidental":2,"Alemanha Oriental":5,"Hungria":4,"Eslováquia":4,"Tchéquia":4,"Tchecoslováquia":5,"Ucrânia":3,"Lituânia":2,"Romênia":1,"Iugoslávia":1,"Áustria":1,"Bulgária":0.5},
   src:{[B.sw]:3,[B.vu]:4,[B.tp]:1}},
  {id:"bl",sea:1,lab:"Báltico (BPS e portos)",desc:"Primorsk e Ust-Luga desde 2001; portos soviéticos do Báltico antes",F:y=>y>=2001?flowOf("Baltic Pipeline System (BPS-1 e BPS-2)",y):null,y0:1946,min:8,
   dst:Object.assign({"Países Baixos":4,"Reino Unido":3,"Alemanha":2,"Suécia":3,"Finlândia":4,"França":2,"Bélgica":2,"Polônia":1,"Estados Unidos":2,"Índia":1.5,"China":1,"Turquia":1,"Coreia do Sul":1,"Singapura":2,"Brasil":2,"Lituânia":1,"Espanha":1,"Cuba":2,"Japão":0.5,"Itália":1,"Egito":0.2,"Emirados Árabes":1,"Malásia":1,"Marrocos":1,"Tunísia":1,"Arábia Saudita":1,"Suíça":2,"Hungria":0.2,"Eslováquia":0.2,"Tchéquia":0.2,"Bulgária":0.5,"Grécia":0.5,"Iugoslávia":1}),
   src:{[B.sw]:3,[B.tp]:3,[B.vu]:2,[B.cc]:0.3}},
  {id:"bk",sea:1,lab:"Mar Negro",desc:"Batumi, Novorossiysk e Tuapse",F:null,y0:1900,min:8,
   dst:{"Reino Unido":4,"Império Otomano":6,"Índia":3,"Alemanha":3,"França":4,"Bélgica":3,"Império Qing":2,"Itália":5,"Japão":2,"Países Baixos":2,"Egito":4,"Pérsia":1,"Turquia":4,"Espanha":3,"Grécia":4,"Bulgária":3,"Romênia":1,"Iugoslávia":2,"Cuba":0.5,"China":1,"Marrocos":2,"Tunísia":2,"Brasil":1,"Emirados Árabes":1,"Singapura":1,"Malásia":1,"Arábia Saudita":1,"Áustria":0.5,"Suécia":0.3},
   src:{[B.cc]:6,[B.vu]:2,[B.sw]:1.5,[B.dd]:1,[B.ca]:1}},
  {id:"fe",lab:"Extremo Oriente (ESPO)",desc:"ESPO, Kozmino, De-Kastri e Sacalina",d:1,F:y=>flowOf("ESPO (Eastern Siberia–Pacific Ocean)",y),y0:1946,min:8,
   dst:{"China":6,"Japão":4,"Coreia do Sul":3,"Singapura":2,"Índia":1.5,"Malásia":1,"Estados Unidos":0.5,"Brasil":0.3,"Mongólia":0.5,"Taiwan":0.5},
   src:{[B.lt]:6,[B.sk]:5,[B.sw]:1.5}},
  {id:"rl",lab:"Ferrovia e Cáspio",desc:"Transiberiana, ferrovias do oeste e navegação no Cáspio",F:null,y0:1900,min:8,
   dst:{"Pérsia":5,"Irã":4,"Afeganistão":4,"Mongólia":6,"China":2,"Turquia":1,"Polônia":3,"Tchecoslováquia":2,"Alemanha Oriental":1.5,"Hungria":2,"Cuba":0.2,"Bulgária":1,"Romênia":2,"Finlândia":3,"Iugoslávia":1,"Cazaquistão":2,"Uzbequistão":2,"Egito":0.3,"Bélgica":0.3,"França":0.3,"Itália":0.3,"Reino Unido":0.5,"Alemanha":0.3,"Índia":0.5,"Japão":0.3,"Países Baixos":0.3},
   src:{[B.vu]:3,[B.sw]:2,[B.cc]:2,[B.tp]:2,[B.dd]:1}},
  {id:"ar",sea:1,lab:"Ártico",desc:"Murmansk, Varandey e Prirazlomnoye",F:null,y0:1995,min:8,
   dst:{"Países Baixos":3,"Reino Unido":2,"Estados Unidos":3,"Índia":3,"China":2,"Turquia":1,"Suécia":0.5,"Alemanha":0.5,"Singapura":1,"Brasil":1},
   src:{[B.tp]:6,[B.sw]:2}}
 ],
 g:[
  {id:"ua",lab:"Trânsito pela Ucrânia",desc:"Bratstvo, Soyuz e Urengoy–Uzhhorod",F:y=>sumFlow(["Dashava–Kyiv–Moscow","Soyuz","Urengoy–Pomary–Uzhhorod"],y),min:1.5,
   dst:{"Tchecoslováquia":5,"Tchéquia":4,"Eslováquia":4,"Áustria":4,"Hungria":3,"Itália":4,"França":3,"Alemanha":3,"Alemanha Ocidental":4,"Alemanha Oriental":3,"Polônia":2,"Bulgária":3,"Romênia":3,"Iugoslávia":3,"Sérvia":1.5,"Grécia":2,"Turquia":2.5,"Moldávia":4,"Ucrânia":4,"Suíça":1,"Bélgica":1,"Países Baixos":1,"Espanha":0.5,"Reino Unido":0.3,"Finlândia":0.2,"Cazaquistão":0.1,"Eslovênia":1,"Croácia":1},
   src:{[B.sw]:5,[B.vu]:2,[B.tp]:1,[B.dd]:1.5,[B.ca]:2.5,[B.ad]:2,[B.cc]:0.5}},
  {id:"ye",lab:"Yamal–Europa",F:y=>flowOf("Yamal–Europe",y),min:1.5,
   dst:{"Belarus":4,"Polônia":4,"Alemanha":3,"Lituânia":1,"Países Baixos":1,"Bélgica":1,"França":0.7,"Reino Unido":0.7,"Tchéquia":0.5},
   src:{[B.sw]:6,[B.tp]:1}},
  {id:"nl",lab:"Northern Lights",F:y=>flowOf("Northern Lights (Siyanie Severa)",y),min:1.5,
   dst:{"Belarus":3,"Lituânia":4,"Letônia":4,"Estônia":3,"Finlândia":5,"Polônia":0.7,"Tchecoslováquia":1,"Alemanha Oriental":1,"Alemanha Ocidental":0.3,"Hungria":0.3},
   src:{[B.sw]:4,[B.tp]:4,[B.vu]:0.5}},
  {id:"n1",lab:"Nord Stream 1",d:1,F:y=>flowOf("Nord Stream 1",y),min:1.5,
   dst:{"Alemanha":6,"França":2,"Países Baixos":2,"Bélgica":2,"Reino Unido":2,"Tchéquia":2,"Áustria":1,"Itália":1,"Espanha":0.5,"Dinamarca":0.5},
   src:{[B.sw]:8}},
  {id:"bs",lab:"Blue Stream",F:y=>flowOf("Blue Stream",y),min:1.5,dst:{"Turquia":1},src:{[B.sw]:6,[B.vu]:0.5}},
  {id:"ts",lab:"TurkStream",d:1,F:y=>flowOf("TurkStream",y),min:1.5,
   dst:{"Turquia":3,"Bulgária":4,"Sérvia":5,"Hungria":4,"Eslováquia":3,"Grécia":4,"Romênia":1,"Áustria":1,"Itália":1,"Moldávia":1,"Bósnia":1,"Macedônia do Norte":1},
   src:{[B.sw]:8}},
  {id:"ps",lab:"Power of Siberia",d:1,F:y=>flowOf("Power of Siberia",y),min:1.5,dst:{"China":1},src:{[B.lt]:8,[B.sw]:0.3}},
  {id:"ca",lab:"Ásia Central e Cáucaso",desc:"Dutos de Orenburg, Mozdok e da rede Bukhara–Urais",F:null,y0:1992,min:1.5,
   dst:{"Cazaquistão":4,"Uzbequistão":3,"Quirguistão":2,"Armênia":3,"Geórgia":3,"Tajiquistão":1,"Azerbaijão":2,"Turcomenistão":1,"Mongólia":0.1},
   src:{[B.vu]:3,[B.sw]:2,[B.cc]:1,[B.ad]:0.5}},
  {id:"ls",sea:1,lab:"Sakhalin-2 (GNL)",F:null,y0:2009,min:1.5,
   dst:{"Japão":6,"Coreia do Sul":5,"Taiwan":4,"China":2,"Índia":1},src:{[B.sk]:10}},
  {id:"ly",sea:1,lab:"Yamal LNG e outros (GNL)",desc:"Yamal LNG, Portovaya e Vysotsk",F:null,y0:2017,min:1.5,
   dst:{"Espanha":4,"França":4,"Bélgica":4,"Países Baixos":3,"Reino Unido":2,"Itália":1,"China":3,"Japão":1.5,"Índia":1,"Coreia do Sul":0.7,"Taiwan":0.4,"Grécia":0.5,"Turquia":0.5},
   src:{[B.sw]:10}}
 ]};
const ROUTE_ORDER={o:["int","dr","bl","bk","ar","rl","fe"],g:["int","ua","ye","nl","n1","bs","ts","ca","ps","ls","ly"]};
const ROUTE_LAB={int:{o:"Rede interna (refino e consumo)",g:"Rede interna (consumo)"}};

/* ---------- modelo por ano ---------- */
function build(f,y,dom,sea){
 const unit=f==="o"?"kbpd":"Mm³/d",P=production(f,y);
 const first=f==="o"?1900:1960;
 if(P==null||y<first)return {empty:true,f,y,unit,msg:f==="o"?"Antes de 1900 o atlas não tem produção nem exportação por país.":"Antes de 1960 o atlas não tem produção de gás."};
 const tr=y>=1900?tradeAt(y):null;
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

 /* rotas ativas */
 const routes=[];
 ROUTES[f].forEach(r=>{
  let F=r.F?r.F(y):null,active;
  if(r.F&&F!=null)active=F>=r.min;else active=r.y0!=null&&y>=r.y0&&(!r.y1||y<=r.y1);
  if(r.F&&F==null)active=r.y0!=null&&y>=r.y0;
  if(!active)return;routes.push(Object.assign({},r,{F:F}));});
 /* ajuste país × rota: totais por país exatos; vazão publicada dos dutos como alvo suave */
 const nR=routes.length,nC=countries.length;
 const w=routes.map(r=>countries.map(([n])=>n==="Outros (sem detalhe)"?1:(r.dst[n]||0)));
 // país sem nenhuma rota possível: cai na rota mais "aberta" (primeira ativa com peso>0 para o grupo; senão a primeira)
 countries.forEach(([n],j)=>{if(!routes.some((r,i)=>w[i][j]>0)&&nR)w[0][j]=1;});
 const known=routes.map(r=>r.d&&r.F!=null&&r.F>0);
 const s=routes.map((r,i)=>r.F>0?r.F:(f==="o"?200:40));
 let X=null;
 for(let it=0;it<60;it++){
  X=routes.map(()=>new Array(nC).fill(0));
  countries.forEach(([n,v],j)=>{let d=0;routes.forEach((r,i)=>d+=w[i][j]*s[i]);if(d>0)routes.forEach((r,i)=>X[i][j]=v*w[i][j]*s[i]/d);});
  routes.forEach((r,i)=>{if(!known[i])return;const Ri=X[i].reduce((a,b)=>a+b,0);if(Ri>0)s[i]*=Math.pow(r.F/Ri,0.6);else s[i]*=1.5;});}
 const Rt=X.map(a=>a.reduce((x,y2)=>x+y2,0));

 /* nós do meio: rotas + rede interna */
 const mids=[];
 if(D>0.05||!routes.length)mids.push({id:"int",lab:ROUTE_LAB.int[f],v:D,routeIdx:-1});
 routes.forEach((r,i)=>{if(Rt[i]>0.05)mids.push({id:r.id,lab:r.lab,desc:r.desc,v:Rt[i],routeIdx:i,F:r.F,known:known[i]});});
 mids.sort((a,b)=>ROUTE_ORDER[f].indexOf(a.id)-ROUTE_ORDER[f].indexOf(b.id));

 /* bacias */
 let bas=BASINS.map(b=>b.n).filter(n=>BPROD[n]);
 const raw=n=>{const v=bAt(BPROD[n][f],Math.min(y,2026));return v;};
 const elig=y>=1992?bas.filter(n=>RUSSIAN.has(n)):bas;
 let bv=elig.map(n=>[n,raw(n)]).filter(r=>r[1]>0.01);
 let sb=bv.reduce((a,r)=>a+r[1],0);
 if(sb>P){bv=bv.map(r=>[r[0],r[1]*P/sb]);sb=P;}
 if(P-sb>0.5)bv.push(["Outras bacias",P-sb]);

 /* bacia × rota (IPF): totais das rotas exatos, bacias aproximadas dos valores do atlas */
 const nB=bv.length,L=bv.map(([bn])=>mids.map(m=>{const sw=m.routeIdx<0?1:(routes[m.routeIdx].src[bn]||0);return sw+0.04;}));
 for(let it=0;it<80;it++){
  L.forEach((row,b)=>{const t=row.reduce((x,y2)=>x+y2,0);if(t>0)for(let i=0;i<row.length;i++)row[i]*=bv[b][1]/t;});
  mids.forEach((m,i)=>{let t=0;L.forEach(r=>t+=r[i]);if(t>0)L.forEach(r=>r[i]*=m.v/t);});}
 const nodes=[],links=[];
 bv.forEach(([bn],b)=>{const v=L[b].reduce((x,y2)=>x+y2,0);if(v>0.01)nodes.push({id:"b:"+bn,col:0,lab:bn,v,cls:"ru"});});
 mids.forEach(m=>nodes.push({id:"r:"+m.id,col:1,lab:m.lab,desc:m.desc,v:m.v,cls:"ru",F:m.F,known:m.known,dom:m.routeIdx<0}));
 bv.forEach(([bn],b)=>mids.forEach((m,i)=>{const v=L[b][i];if(v>0.01)links.push({s:"b:"+bn,t:"r:"+m.id,v,k:"bm"});}));
 /* destinos: junta os pequenos por classe de alinhamento */
 const dest=[];
 if(D>0.05)dest.push({id:"d:Rússia",lab:y<=1991?"URSS (consumo interno)":"Rússia (consumo interno)",cls:"ru",items:[["Rússia",D,-1]],flag:y<=1991?null:"ru"});
 const keepN=14,minShare=0.012;
 const idxs=countries.map((c,j)=>j).sort((a,b)=>countries[b][1]-countries[a][1]);
 const groups={};
 idxs.forEach((j,rank)=>{const [n,v]=countries[j];const c=cls(n,y);
  if(n!=="Outros (sem detalhe)"&&(rank<keepN||v>=minShare*E)&&v>=0.02*E*0+0.05)dest.push({id:"d:"+n,lab:n,cls:c,items:[[n,v,j]],flag:flagOf(n,y)});
  else if(n==="Outros (sem detalhe)")dest.push({id:"d:oth",lab:"Outros (sem detalhe)",cls:"oth",items:[[n,v,j]],flag:null});
  else{(groups[c]=groups[c]||[]).push([n,v,j]);}});
 const GL={ally:"Outros aliados",partner:"Outros parceiros",west:"Outros UE/OTAN e Ocidente",asia:"Outros da Ásia",ru:"Outros",oth:"Outros"};
 Object.keys(groups).forEach(c=>{const it=groups[c];if(it.length===1){dest.push({id:"d:"+it[0][0],lab:it[0][0],cls:c,items:it,flag:flagOf(it[0][0],y)});}else dest.push({id:"d:g"+c,lab:GL[c],cls:c,items:it,flag:null,group:true});});
 dest.forEach(d=>{d.v=d.items.reduce((a,r)=>a+r[1],0);nodes.push({id:d.id,col:2,lab:d.lab,v:d.v,cls:d.cls,flag:d.flag,items:d.items.length>1?d.items.map(r=>[r[0],r[1]]):null});});
 // rota interna → Rússia; rotas de exportação → países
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
  return {f,y,unit,P:Pn,Pall:P,E,Ex,D,Dreal,dom,sea,nodes:N3,links:L3,ndest:dest.length,est:{}};}
 return {f,y,unit,P,Pall:P,E,Ex:E,D,Dreal,dom,sea,nodes,links,ndest:dest.length,est:{}};}

function summarizeModel(M){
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
  if(a.id==="d:Rússia")return -1;if(b.id==="d:Rússia")return 1;
  if(a.id==="d:out")return 1;if(b.id==="d:out")return -1;
  if(M.summarized)return b.v-a.v;
  const ca=CORDER.indexOf(a.cls),cb=CORDER.indexOf(b.cls);if(ca!==cb)return ca-cb;return b.v-a.v;});
 const gap=n=>Math.max(3,Math.min(10,H/(Math.max(1,n)*4)));
 const tot=M.P;let ky=Infinity;
 cols.forEach(c=>{if(!c.length)return;const g=gap(c.length);ky=Math.min(ky,(H-g*(c.length-1))/Math.max(1e-9,c.reduce((a,n)=>a+n.v,0)));});
 if(fixedMax)ky=Math.min(ky,Math.max(40,H-6*20)/fixedMax);
 const geo={nodes:{},links:{}};
 const NODE_W=W<440?9:12,pad=W<440?5:8;
 const xs=[pad,Math.round(W*(W<440?0.42:0.40)),W-pad-NODE_W];
 cols.forEach((c,ci)=>{const g=gap(c.length);const hh=c.reduce((a,n)=>a+Math.max(1.5,n.v*ky),0)+g*(c.length-1);let y=(H-hh)/2;
  c.forEach(n=>{const h=Math.max(1.5,n.v*ky);geo.nodes[n.id]={x:xs[ci],w:NODE_W,y,h,v:n.v,col:ci,node:n};y+=h+g;});});
 // posições dos rótulos (sem sobreposição)
 cols.forEach(c=>{let prev=-1e9;const min=13;c.forEach(n=>{const g=geo.nodes[n.id];let ly=g.y+g.h/2;if(ly<prev+min)ly=prev+min;g.ly=ly;prev=ly;});
  const over=(c.length?geo.nodes[c[c.length-1].id].ly:0)-(H-6);if(over>0){for(let i=c.length-1;i>=0;i--){const g=geo.nodes[c[i].id];const mx=i===c.length-1?H-6:geo.nodes[c[i+1].id].ly-min;if(g.ly>mx)g.ly=mx;}c.forEach((n,i)=>{const g=geo.nodes[n.id];const mn=i===0?10:geo.nodes[c[i-1].id].ly+min;if(g.ly<mn)g.ly=mn;});}});
 // ligações: ordem por posição do outro extremo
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
box.innerHTML='<div class="sk-head"><b id="skTitle"></b><div class="sk-btns"><button type="button" class="sk-sc" id="skMode" title="Resumido: principais origens, rotas e compradores. Detalhado: todos os fluxos">Resumido</button><button type="button" class="sk-sc" id="skSea" title="Incluir ou ocultar rotas marítimas e terminais de GNL">Mar ✓</button><button type="button" class="sk-sc" id="skDom" title="Incluir ou ocultar consumo interno da Rússia/URSS">Interno ✓</button><button type="button" class="sk-sc" id="skScale" title="Escala por ano ou fixa para comparar o volume entre anos">Escala: ano</button><button type="button" class="sk-sc" id="skTall" title="Alternar altura expandida do diagrama de fluxos">⤢</button><button type="button" class="sk-sc" id="skInfoBtn" aria-expanded="false" aria-controls="skInfoPop" title="Detalhes e fontes do diagrama de fluxos">ⓘ Info</button></div></div><div class="sk-body"><svg id="skSvg" role="img" aria-label="Fluxos de bacias, rotas e destinos"></svg><div class="sk-msg" id="skMsg" hidden></div><div id="skInfoPop" role="dialog" aria-label="Informações do gráfico de fluxos" hidden><div class="sk-ih"><b id="skInfoTitle"></b><button type="button" class="sk-ix" aria-label="Fechar">×</button></div><p id="skSub"></p><div class="sk-foot" id="skFoot"></div></div></div><div class="sk-leg" id="skLeg"></div>';
let svg,gl,gn,gt,gf;
function attach(){const fig=$("#fig");if(!fig)return;fig.appendChild(box);svg=box.querySelector("#skSvg");
 svg.innerHTML='<g id="skL"></g><g id="skN"></g><g id="skT"></g>';gl=svg.querySelector("#skL");gn=svg.querySelector("#skN");gt=svg.querySelector("#skT");}
let ON=false,DOM=true,SEA=true,RESUMIDO=true,FUEL="o",YR=2026,FIXED=false,cur=null,anim=null,TARGET=null,MODEL=null,SIZE={w:0,h:0};
const ROUTE_FOCUS={
 // Petróleo (o)
 dr:{kind:"p",name:"Druzhba",fuel:"o"},
 bl:{kind:"p",name:"Baltic Pipeline System (BPS-1 e BPS-2)",fuel:"o"},
 bk:{kind:"s",name:"Novorossiysk → Europa, pelo Bósforo (petróleo)",fuel:"o"},
 fe:{kind:"p",name:"ESPO (Eastern Siberia–Pacific Ocean)",fuel:"o"},
 ar:{kind:"f",name:"Prirazlomnoye",fuel:"o"},
 rl:{kind:"ll",ll:[58,52],kz:2.0},
 // Gás (g)
 ua:{kind:"p",name:"Urengoy–Pomary–Uzhhorod",fuel:"g"},
 ye:{kind:"p",name:"Yamal–Europe",fuel:"g"},
 nl:{kind:"p",name:"Northern Lights (Siyanie Severa)",fuel:"g"},
 n1:{kind:"p",name:"Nord Stream 1",fuel:"g"},
 bs:{kind:"p",name:"Blue Stream",fuel:"g"},
 ts:{kind:"p",name:"TurkStream",fuel:"g"},
 ps:{kind:"p",name:"Power of Siberia",fuel:"g"},
 ca:{kind:"p",name:"Bukhara–Urals",fuel:"g"},
 ls:{kind:"g",name:"Sakhalin-2 (Prigorodnoye)",fuel:"g"},
 ly:{kind:"g",name:"Yamal LNG (Sabetta)",fuel:"g"}
};
function focusNode(n){
 if(!n||n.id==="r:total"||!window.__atlasFocus)return;
 if(n.id==="b:Outras"||n.id==="b:Outras bacias"||n.id==="r:out"||n.id==="d:out"||n.id==="d:oth"||n.id.startsWith("d:g"))return;
 if(n.col===0)window.__atlasFocus({kind:"b",basin:n.lab});
 else if(n.col===1){
  if(n.id==="r:int")window.__atlasFocus({kind:"c",country:"Rússia"});
  else{
   const spec=ROUTE_FOCUS[n.id.slice(2)];
   if(spec)window.__atlasFocus(spec);
   else window.__atlasFocus({kind:"p",route:n.lab,fuel:FUEL});
  }
 }else if(n.col===2){
  window.__atlasFocus({kind:"c",country:n.id.startsWith("d:Rússia")?"Rússia":n.lab});
 }
}
const nodeEls=new Map(),linkEls=new Map();
const el=(tag,attrs,parent)=>{const e=document.createElementNS(SVGNS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;};
const fmt=v=>{const r=v>=10?Math.round(v):Math.round(v*10)/10;return r.toLocaleString("pt-BR");};
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

function fixedMax(){if(!FIXED)return null;let m=0;const a=FUEL==="o"?1900:1960;for(let y=a;y<=2026;y++){const p=production(FUEL,y);if(p&&p>m)m=p;}return m;}

function snapshot(){ // estado atual interpolado
 return cur?JSON.parse(JSON.stringify(cur)):{nodes:{},links:{}};}

function apply(){ // desenha o estado `cur` nos elementos SVG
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
  const col=n.col;let tx,anchor;
  if(col===0){tx=g.x+g.w+6;anchor="start";}else if(col===1){tx=g.x+g.w+6;anchor="start";}else{tx=g.x-(n.flag?24:6);anchor="end";}
  e.lab.setAttribute("x",tx);e.lab.setAttribute("y",g.ly+4);e.lab.setAttribute("text-anchor",anchor);e.lab.setAttribute("opacity",g.op==null?1:g.op);
  const narrow=SIZE.w<440;const labTxt=narrow&&n.lab.length>17?n.lab.slice(0,15)+"…":n.lab;
  e.tspan1.textContent=labTxt+" ";e.tspan2.textContent=fmt(g.v);
  e.tt.textContent=tipNode(n,g.v);
  if(n.flag&&!e.flag){e.flag=el("image",{width:20,height:15,preserveAspectRatio:"xMidYMid slice",href:"../atlas-shared/flags/"+n.flag+".svg"},gt);}
  else if(!n.flag&&e.flag){e.flag.remove();e.flag=null;}
  if(e.flag){e.flag.setAttribute("x",g.x-22);e.flag.setAttribute("y",g.ly-8);e.flag.setAttribute("opacity",(g.op==null?1:g.op)*.95);}
 });
 nodeEls.forEach((e,id)=>{if(!ids.has(id)){e.rect.remove();e.lab.remove();if(e.flag)e.flag.remove();nodeEls.delete(id);}});
 const lids=new Set();
 Object.keys(cur.links).forEach(k=>{const g=cur.links[k];lids.add(k);let e=linkEls.get(k);
  if(!e){e=el("path",{class:"sk-lk",fill:"none"},gl);e.tt=el("title",{},e);linkEls.set(k,e);e.dataset.s=g.s;e.dataset.t=g.t;
   e.addEventListener("mouseenter",()=>hover(null,k));e.addEventListener("mouseleave",()=>hover(null));}
  const xm=(g.x0+g.x1)/2,ya=g.y0+g.w/2,yb=g.y1+g.w/2;
  e.setAttribute("d","M"+g.x0+","+ya+"C"+xm+","+ya+" "+xm+","+yb+" "+g.x1+","+yb);
  e.setAttribute("stroke-width",Math.max(0,g.w));
  const colr=g.kind==="bm"?"var(--sk-flow)":CL[g.cls||"ru"];e.setAttribute("stroke",colr);
  e.setAttribute("stroke-opacity",(g.kind==="bm"?.55:.5)*(g.op==null?1:g.op));
  e.tt.textContent=tipLink(g);});
 linkEls.forEach((e,k)=>{if(!lids.has(k)){e.remove();linkEls.delete(k);}});}
function tipNode(n,v){const u=MODEL?MODEL.unit:"";let t=n.lab+": ≈ "+fmt(v)+" "+u;
 if(n.desc)t+="\n"+n.desc;
 if(n.col===1&&n.known&&n.F!=null)t+="\nVazão publicada do duto: ≈ "+fmt(n.F)+" "+u;
 if(n.items&&n.items.length>1)t+="\n"+n.items.slice().sort((a,b)=>b[1]-a[1]).map(r=>"· "+r[0]+": "+fmt(r[1])).join("\n");
 return t;}
function tipLink(g){const u=MODEL?MODEL.unit:"";const a=cur.nodes[g.s],b=cur.nodes[g.t];const an=a?a.node.lab:"",bn=b?b.node.lab:"";
 return an+" → "+bn+": ≈ "+fmt(g.v)+" "+u+"\n"+SankeyModo.note(g.kind==="md"?"Divisão entre rota e país: estimativa do atlas":"Divisão entre bacia e rota: estimativa do atlas");}
function hover(id,lk){
 if(!id&&!lk){linkEls.forEach(e=>e.classList.remove("hi","lo"));nodeEls.forEach(e=>e.rect.classList.remove("lo"));return;}
 const on=new Set();let nodes=new Set();
 if(lk){const g=cur.links[lk];if(g){on.add(lk);nodes.add(g.s);nodes.add(g.t);}}
 else{ // cadeia completa: tudo que passa por este nó, para a esquerda e para a direita
  const stack=[[id,1],[id,-1]];const seenN=new Set([id]);nodes.add(id);
  const ks=Object.keys(cur.links);
  while(stack.length){const [n,dir]=stack.pop();ks.forEach(k=>{const g=cur.links[k];if(dir>0&&g.s===n){on.add(k);if(!seenN.has(g.t+dir)){seenN.add(g.t+dir);nodes.add(g.t);stack.push([g.t,1]);}}
   if(dir<0&&g.t===n){on.add(k);if(!seenN.has(g.s+dir)){seenN.add(g.s+dir);nodes.add(g.s);stack.push([g.s,-1]);}}});}}
 linkEls.forEach((e,k)=>{const h=on.has(k);e.classList.toggle("hi",h);e.classList.toggle("lo",!h);});
 nodeEls.forEach((e,i)=>e.rect.classList.toggle("lo",!nodes.has(i)));}

function lerp(a,b,t){return a+(b-a)*t;}
function tweenTo(tgt,instant){
 // tgt: {nodes,links} no layout alvo; cur começa no estado atual
 const from=snapshot(),to=tgt;
 // estado inicial para elementos novos (altura 0, no lugar alvo, transparentes) e alvo para os que saem
 const A={nodes:{},links:{}},Bt={nodes:{},links:{}};
 Object.keys(to.nodes).forEach(id=>{const t=to.nodes[id],f=from.nodes[id];Bt.nodes[id]=Object.assign({},t,{op:1});A.nodes[id]=f?Object.assign({},f,{node:t.node,op:f.op==null?1:f.op}):Object.assign({},t,{h:0,op:0,v:0});});
 Object.keys(from.nodes).forEach(id=>{if(!to.nodes[id]){const f=from.nodes[id];A.nodes[id]=Object.assign({},f,{op:f.op==null?1:f.op});Bt.nodes[id]=Object.assign({},f,{h:0,op:0,v:0});}});
 Object.keys(to.links).forEach(k=>{const t=to.links[k],f=from.links[k];Bt.links[k]=Object.assign({},t,{op:1});A.links[k]=f?Object.assign({},f,{op:f.op==null?1:f.op}):Object.assign({},t,{w:0,op:0,v:0});});
 Object.keys(from.links).forEach(k=>{if(!to.links[k]){const f=from.links[k];A.links[k]=Object.assign({},f,{op:f.op==null?1:f.op});Bt.links[k]=Object.assign({},f,{w:0,op:0,v:0});}});
 // ligações que saem acompanham os nós vizinhos
 const t0=performance.now(),dur=instant?0:760;
 if(anim)cancelAnimationFrame(anim);
 const NP=["x","y","h","ly","v","op"],LP=["x0","x1","y0","y1","w","v","op"];
 const step=now=>{const t=dur?Math.min(1,(now-t0)/dur):1,e=ease(t);
  const out={nodes:{},links:{}};
  Object.keys(Bt.nodes).forEach(id=>{const a=A.nodes[id],b=Bt.nodes[id];const o=Object.assign({},b);NP.forEach(p=>{o[p]=lerp(a[p],b[p],e);});o.w=b.w;out.nodes[id]=o;});
  Object.keys(Bt.links).forEach(k=>{const a=A.links[k],b=Bt.links[k];const o=Object.assign({},b);LP.forEach(p=>{o[p]=lerp(a[p],b[p],e);});out.links[k]=o;});
  cur=out;apply();
  if(t<1)anim=requestAnimationFrame(step);else{anim=0;cur=to;// estado final limpo (sem nós que saíram)
   apply();}};
 step(performance.now());}

function titleOf(M){const F=FUEL==="g"?"Gás":"Petróleo";return F+" da "+(M.y<=1991?"URSS":"Rússia")+": bacias, rotas e destinos";}
function render(instant){
 if(!ON||!svg)return;
 let M=window.SankeyModo?SankeyModo.model(build,FUEL,YR,DOM,SEA):build(FUEL,YR,DOM,SEA);if(RESUMIDO&&!M.empty)M=summarizeModel(M);MODEL=M;
 const yShow=Math.min(YR,2026),fLab=(FUEL==="g"?"Fluxos de gás (Mm³/d)":"Fluxos de petróleo (kbpd)");
 $("#skTitle").textContent=fLab+" · "+yShow;
 const it=$("#skInfoTitle");if(it)it.textContent=titleOf(M)+" · "+yShow;
 const leg=$("#skLeg");
 if(window.__atlasSetChartEmpty)window.__atlasSetChartEmpty(!!M.empty,M.msg);
 if(M.empty){if(anim)cancelAnimationFrame(anim);anim=0;$("#skMsg").hidden=false;$("#skMsg").textContent=M.msg;gl.innerHTML=gn.innerHTML=gt.innerHTML="";nodeEls.clear();linkEls.clear();cur=null;leg.innerHTML="";$("#skSub").textContent="";$("#skFoot").innerHTML=foot(M);return;}
 const r=svg.getBoundingClientRect();if(r.width<50||r.height<50)return;
 const W=Math.round(r.width),H=Math.round(r.height);SIZE={w:W,h:H};
 svg.setAttribute("viewBox","0 0 "+W+" "+H);
 $("#skMsg").hidden=true;
 const L=legend(M.y,FUEL),present=new Set(M.nodes.filter(n=>n.col===2).map(n=>n.cls));
 leg.innerHTML=CORDER.filter(c=>present.has(c)).map(c=>'<span class="sk-chip" data-c="'+c+'"><i style="background:'+CL[c]+'"></i>'+esc(L[c])+'</span>').join("");
 $("#skSub").textContent="Largura proporcional à vazão, em "+(FUEL==="g"?"milhões de m³ por dia (Mm³/d, GNL incluído)":"milhares de barris por dia (kbpd)")+". Cor do destino = alinhamento geopolítico. Produção ≈ "+fmt(M.Pall)+" "+M.unit+(M.dom?"":"; exportação ≈ "+fmt(M.E)+", consumo interno ≈ "+fmt(M.Dreal)+" (fora do desenho)")+(M.sea?"":"; rotas marítimas retiradas, exportação restante ≈ "+fmt(M.Ex))+".";
 $("#skFoot").innerHTML=foot(M);
 const geo=layout(M,W,H-0,fixedMax());
 tweenTo(geo,instant||!cur);}
window.fluxosRender=render;
function foot(M){const h=foot0(M);return window.SankeyModo?SankeyModo.foot(h):h;}
function foot0(M){
 const g=FUEL==="g";
 const base=g?"Produção e exportação total: Energy Institute (Statistical Review 2026) e anuários soviéticos; país de destino: dados do atlas (relatórios da Gazprom, alfândegas dos importadores, Energy Institute); vazão por duto: operadoras (Nord Stream AG, Gazprom, GTSOU, ENTSOG) quando publicada, senão estimativa do atlas pela capacidade."
  :"Produção e exportação total: Energy Institute (Statistical Review 2026) e anuários soviéticos; país de destino: dados do atlas (estatística aduaneira, alfândegas dos importadores, Energy Institute); vazão por duto: Transneft e CPC quando publicada, senão estimativa do atlas.";
 return "<b>Fontes e premissas.</b> "+base+" A divisão por rota e a ligação das bacias às rotas são estimativas do atlas (≈). Valores anuais interpolados entre anos de referência. "+(g?"1 bcm/ano = 2,74 Mm³/d. ":"1 Mt/ano ≈ 20,08 kbpd. ")+"Bandeiras: flag-icons (MIT).";}
window.fluxosFonte=()=>"<b>Fluxos.</b> "+foot(MODEL||{});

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
