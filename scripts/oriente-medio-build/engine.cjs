// Deriva o motor do Atlas do Oriente Médio a partir do motor do Brasil. Sobrescreve os arquivos gerados.
const fs=require('fs');
process.chdir(require("path").resolve(__dirname,"../.."));
const B='public/atlas-brasil/',O='public/atlas-oriente-medio/';
// o motor do Brasil usa tema amarelo; aqui ele volta ao verde
const VERDE=s=>s.replace(/#e0a101([0-9a-f]{2})\b/g,'#008542$1').replace(/#8a6301/g,'#008542').replace(/%238a6301/g,'%23008542').replace(/#fbbf25/g,'#34d399')
  .replace(/#f5b400/g,'#00a854').replace(/#f5b401/g,'#00a852').replace(/#5c4201/g,'#006b35').replace(/#c98a01/g,'#16a34a').replace(/rgba\(224,161,1,/g,'rgba(0,133,66,')
  .replace(/<link rel="stylesheet" href="tema\.css[^"]*">\n/g,'');
const rd=f=>VERDE(fs.readFileSync(B+f,'utf8').replace(/\r\n/g,'\n'));
const misses=[];
const rep=(s,a,b,all)=>{const hit=a instanceof RegExp?a.test(s):s.includes(a);if(!hit){misses.push(String(a).slice(0,90));return s}
  if(a instanceof RegExp)return s.replace(a,b);return all?s.split(a).join(b):s.replace(a,()=>b)};
const keys=s=>s.split('atlasBr').join('atlasOM');

// ---------------- index.html ----------------
let h=rd('index.html');
h=rep(h,'<title>Atlas Geopolítico do Brasil</title>','<title>Atlas Geopolítico do Oriente Médio</title>');
h=rep(h,'GEOPOLÍTICA DA ENERGIA · BRASIL</p><h1>Atlas Geopolítico do Brasil</h1>','GEOPOLÍTICA DA ENERGIA · ORIENTE MÉDIO</p><h1>Atlas Geopolítico do Oriente Médio</h1>');
h=h.replace(/<meta name="description"[^>]*>/g,'<meta name="description" content="Atlas do petróleo e do gás nos países do Golfo Pérsico, dos impérios otomano e safávida à OPEP+.">');
h=rep(h,'placeholder="Buscar campo, duto, empresa, ano…"','placeholder="Buscar campo, duto, empresa, ano…"');
h=h.replace(/aria-label="Mapa do Brasil[^"]*"/,'aria-label="Mapa do Golfo Pérsico com campos de petróleo e gás, dutos e estreitos"');
// ajuda e fontes
h=h.replace(/(<div class="pop" id="popHelp" hidden>)[\s\S]*?(<div class="pop" id="popSrc" hidden>)/,(m,a,b)=>a+`
   <h2 class="hh">Como usar o atlas</h2>
   <p class="hs">Comece por <b>Estudar</b> (história guiada) ou <b>Explorar</b> (atlas completo). Mapa, textos e gráfico seguem o <b>ano</b> da linha do tempo, na base da tela. A origem dos dados está no botão <b>Fontes</b>. No alto, o <b>Foco</b> escolhe a região inteira ou um dos 8 países.</p>
   <div class="hgrid">
    <section class="hc"><h3>🎓 Estudar</h3><p>Oito capítulos e três temas que atravessam as eras. Cada parada leva o mapa ao ano e ao lugar certos. <kbd>←</kbd> <kbd>→</kbd> avançam, <kbd>Esc</kbd> volta à lista.</p></section>
    <section class="hc"><h3>⏱ Linha do tempo</h3><p>De 1299 a hoje. Arraste o ano; <b>◀ ▶</b> pulam de evento em evento, <b>« »</b> de bloco em bloco, <b>⏭</b> vai para hoje. <b>▶ Narrar</b> avança sozinho.</p></section>
    <section class="hc"><h3>🗺 Mapa e camadas</h3><p><b>+ −</b> aproximam; <b>Mercator</b> ou <b>Globo</b> mudam a projeção. Em <b>⚙ Filtros</b>, escolha uma visão pronta ou ligue camadas, como <b>Povos e religiões</b> e <b>Sykes–Picot (1916)</b>.</p></section>
    <section class="hc"><h3>📈 Gráfico</h3><p>Geral, Países, Comércio, Empresas, Fluxos e Mundo, em petróleo ou gás. Passe o mouse para ver um ano e clique para escolhê-lo. O <b>ⓘ</b> mostra a fonte do que está na tela.</p></section>
    <section class="hc"><h3>🔎 Busca e fichas</h3><p>Clique em um item do mapa ou do gráfico para abrir a ficha. A busca (<kbd>/</kbd>) encontra campos, dutos, empresas, governantes, eventos, países, cidades e anos.</p></section>
    <section class="hc"><h3>⌨ Atalhos e leitura</h3><p><kbd>←</kbd> <kbd>→</kbd> evento (com <kbd>Shift</kbd>, bloco) · <kbd>Home</kbd> <kbd>End</kbd> início e hoje · <kbd>+</kbd> <kbd>−</kbd> zoom · <kbd>W A S D</kbd> mover · <kbd>B</kbd> Golfo · <kbd>M</kbd> mundo. <b>A− A+</b> mudam o texto; <b>☾</b> muda o tema.</p></section>
   </div>
  </div>
  `+b);
h=h.replace(/(<div class="pop" id="popSrc" hidden>)[\s\S]*?(<\/header>)/,(m,a,b)=>a+`
   <h3>Fontes e notas · Golfo Pérsico (1299–hoje)</h3>
   <h4>Dados</h4>
   <ul>
    <li><b>Produção:</b> <i>Statistical Review of World Energy</i> 2026 (Energy Institute, EI), 1965–2024. Antes de 1965, EI via Our World in Data e The Shift Data Portal; gás de 1955–1969 estimado a partir da OPEP. Omã e Bahrein incluem estimativas.</li>
    <li><b>Empresas e campos:</b> Saudi Aramco, NIOC, SOMO, KPC, ADNOC, QatarEnergy, PDO e Bapco; valores aproximados.</li>
    <li><b>Preços e câmbio:</b> Brent, TTF e JKM: EI. Câmbio: FMI e bancos centrais (aproximado).</li>
    <li><b>Comércio:</b> OPEP (<i>Annual Statistical Bulletin</i>), IEA, EI, JODI, Kpler e GIIGNL (GNL); por país, sempre aproximado.</li>
    <li><b>Dutos e fluxos:</b> estimativa pela capacidade dos dutos e pelo balanço regional.</li>
   </ul>
   <h4>Mapas e imagens</h4>
   <ul>
    <li><b>Fronteiras históricas (1299–1991):</b> <a href="https://github.com/Seshat-Global-History-Databank/cliopatria" target="_blank" rel="noopener">Cliopatria</a> (Seshat, CC BY 4.0), no mundo inteiro, com correções do atlas em alguns países e períodos. O traçado é aproximado (um ponto a cada ~40 km). A opção "versão anterior" usa as províncias do <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a> e, fora da região, o <a href="https://github.com/aourednik/historical-basemaps" target="_blank" rel="noopener">historical-basemaps</a>.</li>
    <li><b>Fronteiras atuais:</b> <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a>.</li>
    <li><b>Povos e religiões:</b> manchas esquemáticas de predomínio, não fronteiras; há minorias e sobreposição em toda parte.</li>
    <li><b>Imagens:</b> Wikimedia Commons. Autor e licença aparecem em cada foto do modo Estudar.</li>
   </ul>
   <p class="small"><b>≈</b> marca estimativa. Dados de 2025–2026 são preliminares; posições e traçados são aproximados. Usamos "Golfo Pérsico", tradicional em português; os países árabes dizem "Golfo Arábico".</p>
  </div>
`+b);
// fronteiras pelo ano, como no atlas da Rússia: mesmos mapas-base (atlas-shared/base_*.json) e mesmos ajustes de nomes
const RU=fs.readFileSync('public/atlas-russia/index.html','utf8').replace(/\r\n/g,'\n');
const nomesRU=(RU.match(/const LBLY=[\s\S]*?\nconst LX=[^\n]*\n/)||[])[0];
if(!nomesRU)misses.push('LBLY/LR/LX do atlas da Rússia');
else h=rep(h,/const LBLY=[\s\S]*?\nconst LX=[^\n]*\n/,()=>nomesRU);
h=rep(h,/const BASEY=\[[^\]]*\];/,'const BASEY=[1500,1530,1600,1650,1700,1715,1783,1800,1815,1880,1900,1914,1920,1930,1938,1945,1960];');
h=rep(h,/<option value="auto" selected>[^<]*<\/option><option value="hist">[^<]*<\/option>/,'<option value="auto" selected>Pelo ano (histórica até 1991)</option><option value="atual">Sempre as atuais</option>');
h=rep(h,'return bd==="hist"&&YEAR<1992?"hist":"br";','return bd==="auto"&&YEAR<1992?"hist":"br";');
// mapa
h=rep(h,'const br=topojson.merge(t,gs.filter(g=>String(g.id)==="076"||Number(g.id)===76));','const br=topojson.merge(t,gs.filter(g=>isFoco(g.id)));');
h=rep(h,'let TST=null;let world,','const isFoco=id=>FOCO_ISO.includes(String(id).padStart(3,"0"));\nlet TST=null;let world,');
h=rep(h,'String(d.id)==="076"||Number(d.id)===76?','isFoco(d.id)?',true);
h=rep(h,' fetch("br_states.json").then(r=>r.ok?r.json():null).catch(()=>null)\n',' Promise.resolve(null)\n');
h=rep(h,'.rotate([52,14,0]).clipAngle(90);','.rotate([-49,-27,0]).clipAngle(90);');
h=rep(h,'else proj.center([-52,-14])','else proj.center([49,27])');
// países no lugar das bacias
h=rep(h,/const GRPC=\{[\s\S]*?\n\};/,'const GRPC={"Golfo":"#008542"};');
h=rep(h,'const BASC={"Santos":"light-dark(#1d4ed8,#3b82f6)"};','const BASC={};');
h=rep(h,/const BCOL=\{[\s\S]*?\n\};/,'const BCOL=Object.fromEntries(PAISES.map(p=>[p.n,p.cor]));');
h=rep(h,'$("#basLeg").innerHTML=','$("#basLeg").innerHTML="";void ');
// ano inicial
h=rep(h,'let YEAR=2026;','let YEAR=Math.min(2026,+new URLSearchParams(location.search).get("ano")||2026);\nwindow.__atlasYear=()=>Math.min(YEAR,2026);');
// linha do tempo
h=rep(h,'const Y0=1858,YE=2026,PM=1000,BP=[[1858,0],[1938,65],[1953,195],[1974,360],[1997,590],[2006,715],[2026,1000]];',
  'const Y0=1299,YE=2026,PM=1000,BP=[[1299,0],[1500,50],[1900,140],[1933,250],[1950,330],[1973,470],[1991,650],[2003,760],[2026,1000]];');
h=rep(h,/ const SEG=\[\[1858[^\n]*\n const TK=[^\n]*\n const RS=[^\n]*\n/,
  ' const SEG=[[1299,1913,"Impérios","#9e9d2430"],[1914,1932,"Sykes–Picot","#7b3fa030"],[1933,1971,"Concessões","#00629830"],[1972,1990,"Choques","#d9770630"],[1991,2026,"Guerras e OPEP+","#00854230"]];\n'+
  ' const TK=[[1501,"1501 · Safávidas"],[1916,"1916 · Sykes–Picot"],[1960,"1960 · OPEP"],[1973,"1973 · Choque"],[2003,"2003 · Iraque"]];\n'+
  ' const RS={pre:"Pré-petróleo",conc:"Concessões",meio:"50/50",nac:"Nacionalização",opep:"Cotas",opp:"OPEP+"};\n');
h=rep(h,'const S=new Set([Y0,YE,1938,1953,1974,1997,2006,','const S=new Set([Y0,YE,1501,1916,1932,1960,1973,');
h=rep(h,'const CH_MIN=1858,','const CH_MIN=1900,');
h=rep(h,'FROM=1953,TO=2025','FROM=1933,TO=2025');
h=rep(h,"if(Y<1939){el.hidden=false;el.innerHTML=`<span class=\"kp-mut\"><b>${YEAR}</b> · Era pré-petróleo comercial no Brasil (Lobato jorra em 1939; CNP criado em 1938)</span>`",
  "if(Y<1912){el.hidden=false;el.innerHTML=`<span class=\"kp-mut\"><b>${YEAR}</b> · Antes do petróleo (o primeiro grande poço é Masjed Soleyman, 1908)</span>`");
// legendas
h=rep(h,'style="background:var(--br);border-color:var(--brEdge)"></i>Brasil${m==="hist"&&Y<1992?" (mundo "+Y+")":""}','style="background:var(--br);border-color:var(--brEdge)"></i>${FOCO_NOME}');
h=rep(h,'"<b>Brasil</b>")+','"<b>"+FOCO_NOME+"</b>")+');
h=rep(h,'it(true,sw(C("--brEdge"),null,1.6),"<b>"+FOCO_NOME+"</b>")+','it(true,sw(C("--brEdge"),null,1.6),"<b>"+FOCO_NOME+"</b>"+(m==="hist"?"":""))+');
h=rep(h,'title="Produção de petróleo do Brasil (kbpd)"','title="Produção de petróleo (kbpd)"');
h=rep(h,'title="Produção de gás natural do Brasil (Mm³/d)"','title="Produção de gás natural (Mm³/d)"');
h=rep(h,'Petróleo — Brasil (kbpd)','Petróleo — Golfo (kbpd)');
h=rep(h,'Gás — Brasil (Mm³/d)','Gás — Golfo (Mm³/d)');
h=rep(h,'Taxa de câmbio (R$ por dólar)','Taxa de câmbio (moeda local por dólar)');
h=rep(h,'e Brasil na produção mundial (%)','e destaque na produção mundial (%)');
// modos do gráfico: Geral, Países, Comércio, Empresas, Fluxos, Mundo
h=rep(h,/<button data-m="b" title="Produção empilhada por bacia sedimentar brasileira">Bacias<\/button>.*?<button data-m="w" title="[^"]*">Mundo<\/button>/,
  '<button data-m="b" title="Produção empilhada dos 8 países">Países</button>'+
  '<button data-m="t" title="Exportações por país de destino (acima do zero) e importações por origem (abaixo do zero)">Comércio</button>'+
  '<button data-m="e" title="Produção por empresa operadora. Passe o mouse para ver os ativos no mapa; clique para abrir a ficha">Empresas</button>'+
  '<button data-m="s" title="Fluxos: origens, rotas e destinos no ano selecionado (petróleo em kbpd, gás em Mm³/d)">Fluxos</button>'+
  '<button data-m="w" title="Os países do Golfo diante dos grandes produtores">Mundo</button>');
// filtro "Onde": B vira o Golfo (o escopo mundial segue como W)
h=rep(h,'data-sc value="B"> Brasil</label>','data-sc value="B"> Golfo</label>');
// gráfico mundial: país em destaque
// Omã, Bahrein e o conjunto do Golfo não constam do world_prod.json: séries sintéticas a partir do BPROD (fora do ranking, que lê só WPD.c)
h=rep(h,'const wv=(c,k,y)=>{const d=WPD&&WPD.c[c]&&WPD.c[c][k];',
 'const colOf0=c=>CountryColors.has(c)?CountryColors.get(c):((PAISES.find(p=>p.n===c)||{}).cor||(c==="Golfo Pérsico"?"#0d9488":CountryColors.OTHER));\n'+
 'const SYN=(()=>{const o={};const mk=(nm,ns)=>{const r={};for(const k of ["o","g"]){const m={};for(const n of ns)for(const [y,v] of ((BPROD[n]||{})[k]||[]))m[y]=(m[y]||0)+v;const ys=Object.keys(m).map(Number).sort((a,b)=>a-b);if(!ys.length)continue;const y0=ys[0];r[k]=[y0,Array.from({length:ys[ys.length-1]-y0+1},(_,i)=>m[y0+i]==null?null:m[y0+i]/(k==="o"?20.08:3.1863))];}o[nm]=r;};PAISES.forEach(p=>mk(p.n,[p.n]));mk("Golfo Pérsico",PAISES.map(p=>p.n));return o;})();\n'+
 'const wv=(c,k,y)=>{const d=(WPD&&WPD.c[c]&&WPD.c[c][k])||(SYN[c]&&SYN[c][k]);');
let L=h.split('\n');const i0=L.findIndex(l=>l.startsWith('const WHL=')),i1=L.findIndex(l=>l.startsWith('const cro=new ResizeObserver'));
let mid=L.slice(i0,i1).join('\n');
mid=mid.replace('const WHL=["Estados Unidos","Arábia Saudita","Rússia","Brasil"].map(c=>[c,CountryColors.get(c)]);',
`// país em destaque no gráfico mundial: o do foco (ou o conjunto do Golfo, na visão regional)
const HIL=FOCO?FOCO_NOME:"Golfo Pérsico";
const HCOL=colOf0(HIL);
const WHL=[...new Set(["Estados Unidos","Arábia Saudita","Rússia",HIL,"Brasil"])].map(c=>[c,colOf0(c)]);`);
mid=mid.split('<b>Brasil</b>').join('<b>"+HIL+"</b>').split('>Brasil</span>').join('>"+HIL+"</span>').split('<b>Brasil: ').join('<b>${HIL}: ').split('4 maiores + Brasil').join('4 maiores + "+HIL+"').split('mundiais e Brasil').join('mundiais e destaque').split('"Brasil"').join('HIL');
mid=mid.split('CountryColors.get(HIL)').join('HCOL').split('col:colOf(HIL)').join('col:HCOL').split('const colOf=c=>CountryColors.get(c);').join('const colOf=colOf0;');
// com foco em país fora do top, o destaque entra com o valor real (Omã e Bahrein vêm do BPROD); na visão regional a coluna "O. Médio" já mostra o conjunto
mid=mid.replace('if(!rows.some(r=>r.name===HIL)){\n  const br=list.find(r=>r.name===HIL);\n  rows.push(br||{name:HIL,label:HIL,val:0,pct:0,rank:null,col:HCOL});\n }','if(FOCO&&!rows.some(r=>r.name===HIL)){\n  const br=list.find(r=>r.name===HIL);\n  const vH=wv(HIL,fuel,yRef)||0;\n  rows.push(br||{name:HIL,label:HIL,val:vH,pct:total>0?vH/total*100:0,rank:null,col:HCOL});\n }');
if(!mid.includes('FOCO&&!rows.some'))misses.push('linha de destaque da coluna do mundo');
h=[...L.slice(0,i0),mid,...L.slice(i1)].join('\n');
h=rep(h,/if\(CMODE==="b"\)return "<b>Produção por bacia\.[\s\S]*?return "<b>Geral\.<\/b> Produção de petróleo e gás do Brasil:[^\n]*/,(
  'if(CMODE==="b")return "<b>Produção por país.</b> Soma empilhada dos oito países do Golfo Pérsico (Energy Institute via Our World in Data; Omã e Bahrein incluem estimativas históricas).";\n'+
  ' if(CMODE==="w")return "<b>Produção mundial por país.</b> Energy Institute, <i>Statistical Review of World Energy</i>, via Our World in Data (dados até 2024; antes de 1965, The Shift Data Portal). Petróleo em kbpd (1 Mtep/ano ≈ 20,08 kbpd); gás em Mm³/d (1 Mtep/ano ≈ 3,19 Mm³/d). Destaque para <b>"+HIL+"</b> ao lado de EUA, Arábia Saudita e Rússia (URSS tracejada até 1991).";\n'+
  ' if(CMODE==="e")return "<b>Produção por empresa.</b> Participação estimada por operadora histórica e estatal nacional (Aramco, NIOC, INOC, KPC, ADNOC, QatarEnergy, PDO, Bapco e antigas concessionárias); “Outras” completa o total.";\n'+
  ' return "<b>Geral.</b> Produção de petróleo e gás: Energy Institute (via Our World in Data); Omã e Bahrein são estimativas. Brent: Energy Institute.";}'));
h=rep(h,/aria-label="Gráfico de produção de petróleo e gás do Brasil[^"]*"/,'aria-label="Gráfico de produção de petróleo e gás, preço do Brent, câmbio e governantes"');
// empresas, eprod (óleo + gás por COMPPROD/COMPPRODG), sparkline desde 1912 e textos locais
h=rep(h,/const CCOL=\{[\s\S]*?\n\};/,
  'const CCOL={\n'+
  ' aramco:"#008542",aioc:"#2563eb",ipc:"#8d6e63",nioc:"#c0392b",koc:"#0284c7",inoc:"#d97706",\n'+
  ' adnoc:"#7c3aed",qe:"#8e2442",pdo:"#117a65",aoc:"#e11d48",iop:"#ea580c",dubaip:"#0d9488",\n'+
  ' shell:"#f59e0b",bapco:"#475569",chevron:"#0097a7",north:"#65a30d",cnpc:"#dc2626",eni:"#eab308",oxy:"#0891b2",krg:"#9333ea",outras:"#c9cdd1"\n'+
  '};');
h=rep(h,'if(f==="o"&&typeof COMPPROD!=="undefined"&&Object.keys(COMPPROD).length){\n  const tv=typeof OIL!=="undefined"?interp(OIL,y):null,tot=tv?tv.v*20.08:0,M=new Map();\n  for(const k in COMPPROD){const v=cpAt(COMPPROD[k],y)*20.08;if(v>0.05)M.set(k,v);}',
  'const _cp=f==="o"?(typeof COMPPROD!=="undefined"?COMPPROD:null):(typeof COMPPRODG!=="undefined"?COMPPRODG:null);\n if(_cp&&Object.keys(_cp).length){\n  const _fac=f==="o"?20.08:1000/365,tv=f==="o"?(typeof OIL!=="undefined"?interp(OIL,y):null):(typeof GAS!=="undefined"?interp(GAS,y):null),tot=tv?tv.v*_fac:0,M=new Map();\n  for(const k in _cp){const v=cpAt(_cp[k],y)*_fac;if(v>0.05)M.set(k,v);}');
h=rep(h,'let V=d3.range(1939,2026).map','let V=d3.range(1912,2026).map');
h=rep(h,'const y0=Math.max(1939,','const y0=Math.max(1912,');
h=rep(h,'no Brasil: ${vo?','em ${FOCO_NOME}: ${vo?');
h=rep(h,'Antes de 1953 o consumo brasileiro era suprido por importações de derivados (querosene, gasolina, óleo diesel) sem detalhe anual por país nesta série.','Antes de 1950 não há detalhe anual por país nesta série do Golfo Pérsico.');
h=rep(h,'if(nm==="Brasil"||nm==="Mercado interno"){ll=[-52,-14];kz=1.6;}','if(nm==="Golfo Pérsico"||nm==="Mercado interno"||nm===FOCO_NOME){ll=FOCO?[FCTR[0],FCTR[1]]:[49,27];kz=FOCO?FCTR[2]:3.6;}');
// câmbio (FX_UNIT dinâmico), eixo direito quando só câmbio estiver ativo e rótulos de leitura
h=rep(h,'m={t:unitH,r:(!WM&&(showGasPx||showBrent))?Math.max(30,Math.round(5.2*cw)+10):10,','m={t:unitH,r:(!WM&&(showGasPx||showBrent||showFx))?Math.max(30,Math.round(5.2*cw)+10):10,');
h=rep(h,'if(!WM&&(showGasPx||showBrent))ar.call(d3.axisRight(y$).ticks(rTicks));','if(!WM&&(showGasPx||showBrent||showFx))ar.call(d3.axisRight(showBrent||showGasPx?y$:yFx).ticks(rTicks));');
h=rep(h,'if(!WM&&!PG&&showBrent){','if(!WM&&!PG&&(showBrent||showFx)){');
h=rep(h,'const rLab=WM?"":showGasPx?"Gás US$/MMBtu":showBrent?"Brent US$/barril":"";','const rLab=WM?"":showGasPx?"Gás US$/MMBtu":showBrent&&showFx?("Brent / "+(FX_UNIT||"Câmbio")):showBrent?"Brent US$/barril":showFx?(FX_UNIT||"Câmbio"):"";');
h=rep(h,'+" R$/US$"','+" "+(FX_UNIT||"")',true);
h=rep(h,'R$/US$`))','${FX_UNIT||""}`))');
h=rep(h,'Petróleo, Brasil ${ap(o)}','Petróleo, ${FOCO_NOME} ${ap(o)}');
h=rep(h,'readout(null);eraPanel();','if(!Object.keys(FX).length){document.body.classList.add("no-fx");$("#cFx").checked=false;}else{const fxLb=$("#cFx").closest("label.opt");if(fxLb){fxLb.title="Taxa de câmbio ("+FX_UNIT+")";const lt=fxLb.querySelector(".lt");if(lt)lt.textContent="Câmbio ("+FX_UNIT+")";}}\n{const oLb=$("#cOil").closest("label.opt")?.querySelector(".lt"),gLb=$("#cGas").closest("label.opt")?.querySelector(".lt");if(oLb)oLb.textContent="Petróleo — "+FOCO_NOME+" (kbpd)";if(gLb)gLb.textContent="Gás — "+FOCO_NOME+" (Mm³/d)";}\nreadout(null);eraPanel();');
// filtros: camadas próprias
h=rep(h,/    <div class="ly"><label class="lyh" title="Área delimitada pela Lei 12\.351[^\n]*\n/,
  '    <div class="ly"><label class="lyh" title="Predomínio aproximado de povos e religiões (manchas esquemáticas)"><input type="checkbox" id="lPovos"><span class="lyk"><span class="sw" style="color:#2471a3;border-top-width:6px"></span></span><span class="lyn">Povos e religiões</span></label></div>\n'+
  '    <div class="ly"><label class="lyh" title="Zonas propostas pelo acordo secreto Sykes–Picot (1916–1919)"><input type="checkbox" id="lHist" checked><span class="lyk"><span class="sw" style="color:#8e6b3a;border-top-width:6px"></span></span><span class="lyn">Sykes–Picot (1916)</span></label></div>\n');
h=rep(h,'"lBas","lPresal","lCtry"','"lBas","lPovos","lHist","lCtry"');
h=rep(h,'Países vizinhos e parceiros','Nomes dos países');
h=rep(h,'(Brasil fica sempre)','(países do Golfo ficam sempre)');
h=rep(h,'compravam e vendiam petróleo e gás do Brasil no ano','compravam e vendiam petróleo e gás do Golfo no ano');
h=rep(h,'o:["🛢️","Petróleo no Brasil"],f:["🔥","Gás e biocombustíveis no Brasil"]','o:["🛢️","Petróleo no Golfo"],f:["🔥","Gás no Golfo"]');
// esconde o que não existe aqui (bacias, plataformas; câmbio só some quando FOCO === "")
h=rep(h,'</style>\n<link rel="stylesheet" href="modo_simples.css','body.no-fx #cFx,body.no-fx label.opt:has(#cFx),.ly:has(#lBas),.ly:has(#lPlat),#cfuel[hidden]{display:none!important}\nbody{}\n</style>\n<link rel="stylesheet" href="modo_simples.css');
h=rep(h,'id="cFx" checked>','id="cFx">');
h=rep(h,'title="Voltar ao Brasil (tecla B ou R)">Brasil</button>','title="Voltar ao enquadramento inicial (tecla B ou R)">Golfo</button>');
h=rep(h,'some(b=>basOn(b,Y)))items.push','some(b=>b.g&&basOn(b,Y)))items.push');
// scripts
h=rep(h,/<script src="data\.js[\s\S]*?<script src="\.\.\/atlas-shared\/chart_style\.js\?v=sh\d+"><\/script>\n/,
  '<script src="data.js?v=om6"></script>\n<script src="portraits.js?v=om1"></script>\n<script>window.ATLAS_I2_CFG={prefix:"atlasOM"};</script>\n<script src="../atlas-shared/chart_style.js?v=sh2"></script>\n');
h=rep(h,/<script src="capitulos\.js[\s\S]*<\/body>/,
  '<script src="capitulos.js?v=om2"></script>\n<script src="fotos.js?v=om2"></script>\n<script src="modo_simples.js?v=om1"></script>\n<script src="../atlas-shared/interface2.js?v=sh2"></script>\n<script src="fluxos.js?v=om2"></script>\n<script src="foco.js?v=om1"></script>\n<script src="boas_vindas.js?v=om1"></script>\n</body>');
// coluna do total do Golfo no gráfico mundial (país em destaque + os outros 7)
h=rep(h,' const rows=list.slice(0,4);\n',' const rows=list.slice(0,4);\n const main=FOCO?FOCO_NOME:"Arábia Saudita";\n if(!rows.some(r=>r.name==="Arábia Saudita")){const sa=list.find(r=>r.name==="Arábia Saudita");if(sa)rows.push(sa);}\n');
h=rep(h,' return{yRef,clamped:Y>2024,fuel,',
  ' const gv=n=>{const p=((BPROD[n]||{})[fuel]||[]).find(a=>a[0]===yRef);return p?p[1]:0;};\n'+
  ' const gulf=PAISES.reduce((t,p)=>t+gv(p.n),0);\n'+
  ' rows.unshift({name:"__golfo",label:"O. Médio",val:gulf,pct:total>0?gulf/total*100:0,rank:null,col:colOf(main),seg:{n:main,v:gv(main)}});\n'+
  ' return{yRef,clamped:Y>2024,fuel,');
h=rep(h,'</b> · 4 maiores + "+HIL+"";','</b> · total do Golfo e maiores produtores";');
h=rep(h,' D.rows.forEach((r,idx)=>{\n  const isF=r.name===HIL;\n  const x0=',
` const colSeg=r=>{
  const x0=x(r.name),cx=x0+bw/2,top=y(r.val),mid=y(r.seg.v),gap=r.seg.v>0&&r.val>r.seg.v?2:0;
  const bar=g.append("g").attr("class","wc-bar");
  bar.append("title").text(\`8 países do Golfo: ≈ \${Math.round(r.val).toLocaleString("pt-BR")} \${D.unit} (\${fmtPct(r.pct)} do mundo), dos quais \${r.seg.n}: ≈ \${Math.round(r.seg.v).toLocaleString("pt-BR")}\`);
  const hRest=Math.max(0,mid-top-gap),hMain=Math.max(0,yBase-mid);
  bar.append("rect").attr("x",x0).attr("y",top).attr("width",bw).attr("height",hRest).attr("fill","#a7dbba");
  bar.append("rect").attr("x",x0).attr("y",mid).attr("width",bw).attr("height",hMain).attr("fill",r.col);
  const inside=(words,y0,h,fill)=>{if(h<words.length*fsRank+6)return;words.forEach((w,i)=>bar.append("text").attr("x",cx).attr("y",y0+h/2+(i-(words.length-1)/2)*(fsRank+1)+fsRank*.35).attr("text-anchor","middle").attr("font-size",fsRank).attr("font-weight",700).attr("fill",fill).text(w));};
  inside(r.seg.n.split(" "),mid,hMain,"#fff");
  inside(["outros","7"],top,hRest,"#14432a");
  const yPct=Math.max(fsVal+fsPct+4,top-5);
  bar.append("text").attr("x",cx).attr("y",yPct-fsPct-2).attr("text-anchor","middle").attr("font-size",fsVal).attr("font-weight",800).attr("fill",C("--ink")).text(fmtVal(r.val));
  bar.append("text").attr("x",cx).attr("y",yPct).attr("text-anchor","middle").attr("font-size",fsPct).attr("font-weight",600).attr("fill",C("--mute")).text(fmtPct(r.pct));
  bar.append("text").attr("x",cx).attr("y",yBase+fsName+4).attr("text-anchor","middle").attr("font-size",fsName).attr("font-weight",800).attr("fill",C("--ink")).text(r.label);
  bar.append("text").attr("x",cx).attr("y",yBase+fsName+fsRank+10).attr("text-anchor","middle").attr("font-size",fsRank).attr("font-weight",600).attr("fill",C("--mute")).text("8 países");
  const sx=x0+bw+(x.step()-bw)/2;
  g.append("line").attr("x1",sx).attr("x2",sx).attr("y1",m.t-fsVal).attr("y2",yBase+fsName+fsRank+10).attr("stroke",C("--line")).attr("stroke-width",1.5);
 };
 D.rows.forEach((r,idx)=>{
  if(r.seg){colSeg(r);return;}
  const isF=r.name===HIL;
  const x0=`);
// legenda do mapa: país em destaque e demais do Golfo
h=rep(h,'<i class="mk-sq" style="background:var(--br);border-color:var(--brEdge)"></i>${FOCO_NOME}</span>',
  '<i class="mk-sq" style="background:light-dark(#00854270,#00a85280);border-color:var(--brEdge)"></i>${FOCO?FOCO_NOME:"Arábia Saudita"}</span><span class="mk-i"><i class="mk-sq" style="background:light-dark(#6fd99a40,#34d39924);border-color:var(--brEdge)"></i>Demais do Golfo</span>');
h=rep(h,/ml\.js\?v=[a-z0-9]+/,'ml.js?v=om22');
// o Brasil passou a amarelo; aqui o território segue verde
for(const [a,b] of [['--br:#fdc82f42','--br:#00854224'],['--br:#fdc82f3d','--br:#00854238'],['--brEdge:#b88600','--brEdge:#008542'],['--brEdge:#fbbf24','--brEdge:#34d399']])h=rep(h,a,b,true);
// fronteiras históricas como no atlas da Rússia: protagonistas (Arábia Saudita e Irã) e anos de mudança do mapa na linha do tempo
const FRJ=JSON.parse(fs.readFileSync(O+'fronteiras.json','utf8'));
h=rep(h,/let HK=\[[^\]]*\];/,()=>'let HK='+JSON.stringify(FRJ.hk)+';');
h=rep(h,'const S=new Set([Y0,YE,1501,1916,1932,1960,1973,...EVY,','const S=new Set([Y0,YE,1501,1916,1932,1960,1973,...EVY,...HK,');
h=rep(h,'const W=y=>(evObj[y]?8:0)+(ERA0.has(y)?8:0)+(RUL.has(y)?4:0)+','const HKS=new Set(HK),W=y=>(evObj[y]?8:0)+(ERA0.has(y)?8:0)+(HKS.has(y)?4:0)+(RUL.has(y)?4:0)+');
h=rep(h,'items.push(`<span class="mk-i"><i class="mk-sq" style="background:light-dark(#00854270',
 'if(m==="hist")items.push(`<span class="mk-i"><i class="mk-sq" style="background:light-dark(#0a8a4a3d,#34d39930);border-color:light-dark(#006b35,#4ade80);border-width:2px"></i>Estado saudita</span><span class="mk-i"><i class="mk-sq" style="background:light-dark(#c0392b33,#ff7b6b30);border-color:light-dark(#9b2318,#ff8a7f);border-width:2px"></i>Pérsia / Irã</span>`);\n else items.push(`<span class="mk-i"><i class="mk-sq" style="background:light-dark(#00854270');
h=rep(h,'it(true,sw(C("--brEdge"),null,1.6),"<b>"+FOCO_NOME+"</b>"+(m==="hist"?"":""))+',
 '(m==="hist"?it(true,sw("#15803d",null,2.4),"<b>Estado saudita</b>: Diriyah, Négede, Hejaz e Négede, Arábia Saudita")+it(true,sw("#b8322a",null,2.4),"<b>Pérsia / Irã</b>: safávidas, afsháridas, zand, Qajar, Pahlavi, República Islâmica"):it(true,sw(C("--brEdge"),null,1.6),"<b>"+FOCO_NOME+"</b>"))+');
h=rep(h,'"<b>Outros países</b>"+(m==="hist"?" (base histórica)":"")','(m==="hist"?"<b>Outros Estados</b> da época":"<b>Outros países</b>")');
// aviso do ano sem os asteriscos crus do texto
h=rep(h,"<b>Derivados</b> (diesel e polidutos)","<b>Derivados</b> (diesel, QAV, nafta, GLP e polidutos)");
h=rep(h,"Rota marítima · derivados (diesel)","Rota marítima · derivados (diesel, QAV, nafta e GLP)");
h=rep(h,'title="Derivados (diesel, gasolina e polidutos)"','title="Derivados (diesel, gasolina, QAV, nafta, GLP e polidutos)"');
// "só Cliopatria" é o padrão do menu de fronteiras
h=rep(h,"<option value=\"auto\" selected>Pelo ano (histórica até 1991)</option>","<option value=\"clio\" selected>Pelo ano (histórica até 1991)</option><option value=\"auto\">Pelo ano, versão anterior</option>");
h=rep(h,"return bd===\"auto\"&&YEAR<1992?\"hist\":\"br\";}","return bd!==\"atual\"&&YEAR<1992?\"hist\":\"br\";}");
h=rep(h,'$("#bd").value="auto";setProdMode','$("#bd").value="clio";setProdMode');
// Fonte de cada ano do comércio (UN Comtrade / Energy Institute / estimativa): TSRC agora é por país e por ano
h=rep(h,"function tsrc(y){const ts=typeof TSRC!==\"undefined\"?TSRC:[];return ts.find(r=>y<=r[0])||ts[ts.length-1]||[2026,\"ANP / MDIC\",\"ANP / MDIC\"];}","function tsrc(y){const ts=typeof TSRC!==\"undefined\"?TSRC:[];let r=null;for(const x of ts){if(x[0]<=y)r=x;else break;}return r||ts[0]||[2026,\"—\",\"—\"];}\nfunction srcTag(t){if(!t)return\"\";const a=tsrc(t.ref),b=t.ref2!=null?tsrc(t.ref2):null,tx=[a[1],a[2],b?b[1]:\"\",b?b[2]:\"\"].join(\" \");\n const L=[];if(/UN Comtrade/.test(tx))L.push(\"UN Comtrade\");if(/(^|· )Energy Institute/.test(tx))L.push(\"Energy Institute\");const est=/ESTIMATIVA/.test(tx);if(est)L.push(\"estimativa\");\n return `<span class=\"stag${est?\" est\":\"\"}\" title=\"Origem dos números deste quadro. Clique no ⓘ para a fonte completa.\">${L.join(\" + \")||\"fonte: ⓘ\"}</span>`;}");
h=rep(h,"const sr=tsrc(t.y);","const sr=tsrc(t.ref),sr2=t.ref2!=null?tsrc(t.ref2):null;");
h=rep(h,"<b>Fonte, petróleo:</b> ${esc(sr[1])}.${t.ge.length||t.gi.length?` <b>Gás:</b> ${esc(sr[2])}.`:\"\"}","<b>Fonte, petróleo${sr2?` (${t.ref})`:\"\"}:</b> ${esc(sr[1])}.${sr2?` <b>Petróleo (${t.ref2}):</b> ${esc(sr2[1])}.`:\"\"}${t.ge.length||t.gi.length?` <b>Gás${sr2?` (${t.ref})`:\"\"}:</b> ${esc(sr[2])}.${sr2?` <b>Gás (${t.ref2}):</b> ${esc(sr2[2])}.`:\"\"}`:\"\"}");
h=rep(h,"<span>Comércio exterior em ${Y>=2026?\"2026 (est.)\":Y}</span>","<span>Comércio exterior em ${Y>=2026?\"2026 (est.)\":Y}${srcTag(t)}</span>");
h=rep(h,".srcb{all:unset;",".stag{display:inline-block;margin-left:7px;padding:1px 7px;border:1px solid currentColor;border-radius:9px;font-size:11px;font-weight:600;line-height:1.5;color:var(--verde);vertical-align:middle;white-space:nowrap}.stag.est{color:#b26a00}\n.srcb{all:unset;");
fs.writeFileSync(O+'index.html',keys(h));

// ---------------- ml.js ----------------
let m=rd('ml.js');
m=rep(m,/const HOME=\[\[-75,-35\][^\n]*/,
  'const HOME=[[34,12],[63,40]],MERC_DEF=[[22,5],[76,45]],WORLD=[[-165,-48],[175,76]];\n'+
  'const FCTR=FOCO?PAISES.find(p=>p.k===FOCO).v:[49,27,4];\n'+
  'const BRFIT=(()=>{const s={"":13,sa:12,ir:11,iq:6,kw:1.8,ae:3.6,qa:1.6,om:7.5,bh:.7}[FOCO];const c=FOCO?FCTR:[49.5,27.5];return [[c[0]-s,c[1]-s*.65],[c[0]+s,c[1]+s*.65]];})();\n'+
  'const isFoco=id=>FOCO_ISO.includes(String(id).padStart(3,"0"));');
m=rep(m,/const RIVERS=\{[\s\S]*?\n\};/,'const RIVERS={\n  Shatt:{n:"Shatt al-Arab",c:[[47.44,31.0],[47.55,30.85],[47.72,30.6],[47.82,30.52],[47.98,30.47],[48.17,30.44],[48.22,30.37],[48.25,30.32],[48.35,30.24],[48.45,30.14],[48.47,30.03],[48.53,29.95],[48.65,29.93]]},\n  Tigre:{n:"Rio Tigre",c:[[39.7,38.4],[41.2,37.8],[42.5,37.1],[43.1,36.3],[43.7,34.6],[44.4,33.3],[46.2,32.5],[47.4,31.0]]},\n  Eufrates:{n:"Rio Eufrates",c:[[38.5,38.7],[38.0,37.0],[39.0,35.9],[41.0,34.5],[43.3,33.4],[44.4,32.5],[46.3,31.0],[47.4,31.0],[48.5,29.9]]},\n};');
m=rep(m,'const HOME_IDS=["076"];','const HOME_IDS=FOCO_ISO;');
m=rep(m,'gs.filter(x=>String(x.id)==="076"||Number(x.id)===76)','gs.filter(x=>isFoco(x.id))');
m=rep(m,'geometries:wtopo.objects.countries.geometries.filter(x=>String(x.id)==="076"||Number(x.id)===76)','geometries:wtopo.objects.countries.geometries.filter(x=>isFoco(x.id))');
m=rep(m,'.filter(d=>d[0]!=="Brasil").map(','.filter(d=>d[0]!==FOCO_NOME).map(');
m=rep(m,'map.getSource("ctrlab").setData(feat({type:"Point",coordinates:[-52,-12]},{n:"Brasil"}));','if(FOCO)map.getSource("ctrlab").setData(feat({type:"Point",coordinates:[FCTR[0],FCTR[1]]},{n:FOCO_NOME}));');
m=rep(m,'center:[-52,-14]','center:[FCTR[0],FCTR[1]]',true);
// verde forte no país em destaque, verde claro nos demais do Golfo
m=rep(m,'const bg=topojson.feature(wtopo,{type:"GeometryCollection",geometries:wtopo.objects.countries.geometries.filter(x=>isFoco(x.id))}).features;\n         const br=fc(bg);',
  'const iso=x=>String(x.id).padStart(3,"0"),all=topojson.feature(wtopo,{type:"GeometryCollection",geometries:wtopo.objects.countries.geometries.filter(x=>PAISES.some(p=>p.iso===iso(x)))}).features,main=FOCO?FOCO_ISO[0]:"682";\n         const bg=all.filter(x=>isFoco(x.id));\n         const br=fc(all.map(f=>feat(f.geometry,{m:iso(f)===main?1:0})));');
m=rep(m,'A({id:"br-f",type:"fill",source:"br",paint:{}},{"fill-color":()=>col("--br")});',
  'A({id:"br-f",type:"fill",source:"br",paint:{}},{"fill-color":()=>["case",["==",["get","m"],1],col("light-dark(#00854270,#00a85280)"),col("light-dark(#6fd99a40,#34d39924)")]});');
// camada de povos e histórias
m=rep(m,'"rivers","trb",','"rivers","ovl","ovll","trb",');
m=rep(m,'  A({id:"riv-glow",',
  '  A({id:"ovl-f",type:"fill",source:"ovl",paint:{"fill-color":["get","col"],"fill-opacity":["get","op"]}});\n'+
  '  A({id:"ovl-l",type:"line",source:"ovl",paint:{"line-color":["get","col"],"line-width":1.3,"line-dasharray":[3,2],"line-opacity":.9}});\n'+
  '  A({id:"riv-glow",');
m=rep(m,'  A({id:"presal-t",',
  '  A({id:"ovl-t",type:"symbol",source:"ovll",layout:{"text-field":["get","n"],"text-font":FBOLD,"text-size":12,"text-max-width":8,"text-optional":true},paint:{}},{"text-color":()=>col("--ink"),"text-halo-color":()=>col("--card"),"text-halo-width":()=>1.6});\n'+
  '  A({id:"presal-t",');
m=rep(m,'  setSrc("rivers",RV,',
  '  {const ant=(typeof TRL!=="undefined"&&TRL&&TRL.T.s[TRL.i]||{}).ant||"",vis=(typeof AREAS!=="undefined"?AREAS:[]).filter(a=>a.g==="ant"?a.n===ant:a.g==="povo"?!ant&&g("lPovos",false):g("lHist",true)&&Y>=a.de&&Y<=a.ate);\n'+
  '   const sig=vis.map(a=>a.n).join("|");\n'+
  '   setSrc("ovl",vis.map(a=>feat(a.geo,{col:a.c,op:a.g==="povo"?.3:.2})),sig);\n'+
  '   setSrc("ovll",vis.map(a=>feat(pt(a.l),{n:a.n})),sig);}\n'+
  '  setSrc("rivers",RV,');
m=rep(m,/         else fetchJson\("br_states\.json"\)[^\n]*/,'         }');
// fronteiras históricas: não recorta as linhas antigas dentro dos países em foco (lá é onde elas importam),
// não desenha o contorno atual por cima e não herda o rótulo "Brasil"
m=rep(m,'const bm=b?clipBaseOutside(b.m,shape,false):null;','const bm=b?b.m:null;');
m=rep(m,'empl:feat(lines(rings(shape)),{})','empl:EMPTY');
m=rep(m,/LABS=mkLabs\(curP,dh,Yp\);const bn="Brasil";const dec=decor\(fc\(LABS[^;]*\),LC\);/,'LABS=mkLabs(curP,dh,Yp);const dec=decor(fc(LABS),LC);');
m=rep(m,'vis(["h-emp","h-empl","h-mask"],hist);','vis(["h-emp","h-empl"],hist);vis(["h-mask"],false);if(map.getLayer("h-emp"))map.setPaintProperty("h-emp","fill-opacity",.35);');
m=rep(m,'[1858,1880,1900,1914,1920,1930,1938,1945,1960]','[1500,1530,1600,1650,1700,1715,1783,1800,1815,1880,1900,1914,1920,1930,1938,1945,1960]');
m=rep(m,'const tpFull=baseMode==="topo",main=hist?"h-lab":"c-lab",','const ant=!!(typeof TRL!=="undefined"&&TRL&&(TRL.T.s[TRL.i]||{}).ant),tpFull=baseMode==="topo";if(map.getLayer("ovl-t"))map.setLayoutProperty("ovl-t","text-allow-overlap",ant);\n  const main=hist?"h-lab":"c-lab",');
m=rep(m,'vis([main],cl&&!tpFull);vis([hov],hv&&!tpFull);','vis([main],cl&&!ant&&!tpFull);vis([hov],hv&&!ant&&!tpFull);');
m=rep(m,'vis(["cit-c","cit-t"],($("#lCity")||{}).value!=="off");','vis(["cit-c","cit-t"],!ant&&($("#lCity")||{}).value!=="off");');
// polígonos históricos da região (fronteiras.json, gerado por fronteiras.mjs); os mapas-base só valem fora dela
m=rep(m,'async function histData(P){',
  'let FR=null,frLoad=null;\n'+
  'const loadFR=()=>frLoad||(frLoad=fetchJson("fronteiras.json").then(j=>{\n'+
  // o arquivo guarda só o que muda de um ano para o outro (st[i].d / st[i].r): reconstrói cada estado
  '  if(j.st&&j.st.length>1&&j.st[1].d!==undefined){\n'+
  '    const m=new Map();j.st[0].g.forEach((g,k)=>m.set(g,j.st[0].o[k]));\n'+
  '    for(let i=1;i<j.st.length;i++){const s=j.st[i];if(s.r)for(const g of s.r)m.delete(g);for(const [g,o] of s.d||[])m.set(g,o);s.g=[...m.keys()];s.o=[...m.values()];}\n'+
  '  }\n'+
  '  FR=j;\n'+
  '}).catch(e=>{frLoad=null;throw e;}));\n'+
  'const estado=y=>{let e=FR.st[0];for(const s of FR.st){if(s.y>y)break;e=s;}return e;};\n'+
  'const corte=y=>estado(y).y;\n'+
  'const protag=o=>o>=0&&FR.prot.includes(FR.pol[o].k);\n'+
  'async function histData(P){');
m=rep(m,'key:m+"|"+base};}','y:Math.floor(Math.min(Y,2026)),key:m+"|"+base+"|"+(FR?corte(Math.floor(Y)):"")};}');
m=rep(m,'reqY=y;const P=period(y),','reqY=y;\n  if(C.borderMode()==="hist"&&!FR){try{await loadFR();}catch(err){console.warn("[ml] fronteiras.json:",err);}if(reqY!==y||!map)return;}\n  const P=period(y),');
m=rep(m,/    const gs=wtopo\.objects\.countries\.geometries;\n    const shape=topojson[\s\S]*?bc:\[-52,-12\]\};\n/,
  '    if(!FR)await loadFR();\n'+
  '    const b=P.base?await fetchJson(SHARED+"base_"+P.base+".json"):null;\n'+
  '    const [x0,y0,x1,y1]=FR.box,caixa={type:"Polygon",coordinates:[[[x0,y0],[x0,y1],[x1,y1],[x1,y0],[x0,y0]]]};\n'+
  '    const fora=c=>c[0]<x0||c[0]>x1||c[1]<y0||c[1]>y1;\n'+
  // partilha do ano (fronteiras.json): cada peça é uma província do Natural Earth 1:10m, inteira ou cortada, com o seu Estado
  '    const e=estado(P.y),T=FR.topo,G=T.objects.p.geometries;\n'+
  '    const gs=e.g.map((gi,i)=>({type:G[gi].type,arcs:G[gi].arcs,properties:{o:e.o[i]}})),col={type:"GeometryCollection",geometries:gs};\n'+
  '    const donos=[...new Set(e.o.filter(protag))];\n'+
  // protagonistas (Arábia Saudita e Irã, e os Estados que vieram antes): preenchidos e com contorno próprio, sem o litoral
  '    const emp=fc(donos.map(o=>feat(topojson.merge(T,gs.filter(g=>g.properties.o===o)),{k:FR.pol[o].k})));\n'+
  '    const empl=fc(donos.map(o=>feat(lines(topojson.mesh(T,col,(a,b)=>a!==b&&(a.properties.o===o)!==(b.properties.o===o))),{k:FR.pol[o].k})));\n'+
  // demais Estados: só a linha fina entre eles, como os vizinhos no atlas da Rússia
  '    const viz=lines(topojson.mesh(T,col,(a,b)=>a!==b&&a.properties.o!==b.properties.o&&!protag(a.properties.o)&&!protag(b.properties.o)));\n'+
  '    const bm=(b?clipBaseOutside(b.m,caixa,false):[]).concat(viz.coordinates);\n'+
  '    const L=(b?b.l.concat(C.LX[P.base]||[]):[]).filter(d=>fora(d[1])).map(x=>[x[0],x[1],x[2]]).concat(e.l.map(([o,x,y,s])=>[FR.pol[o].n,[x,y],s,protag(o)?1:0]));\n'+
  '    return HD[P.key]={emp,empl,inner:EMPTY,base:feat({type:"MultiLineString",coordinates:bm},{}),raw:L,bc:[0,0]};\n');
// preenchimento por Estado e contorno acima dele, ambos abaixo da máscara do mar (que os recorta no litoral)
m=rep(m,/  A\(\{id:"h-emp",[^\n]*\n/,
  '  A({id:"h-emp",type:"fill",source:"emp",layout:{visibility:"none"},paint:{}},{"fill-color":()=>["match",["get","k"],"sa",col("light-dark(#0a8a4a3d,#34d39930)"),col("light-dark(#c0392b33,#ff7b6b30)")]});\n'+
  '  A({id:"h-empl",type:"line",source:"empl",layout:{visibility:"none","line-join":"round"},paint:{"line-width":["interpolate",["linear"],["zoom"],3,1.6,6,2.4],"line-opacity":.95}},{"line-color":()=>["match",["get","k"],"sa",col("light-dark(#006b35,#4ade80)"),col("light-dark(#9b2318,#ff8a7f)")]});\n');
m=rep(m,/  A\(\{id:"h-empl",type:"line",source:"empl",layout:\{visibility:"none","line-join":"round"\},paint:\{"line-width":[^\n]*\n/,'');
m=rep(m,'if(map.getLayer("h-emp"))map.setPaintProperty("h-emp","fill-opacity",.35);','');
m=rep(m,/function scheduleHistPreload\(\)\{\n/,'function scheduleHistPreload(){\n  return; // os dados da região são locais: não há o que pré-carregar\n');
m=rep(m,'if(!off)out.push(feat({type:"Point",coordinates:d[1]},{n:d[0],t,s:d[2]||1}));','if(!off)out.push(feat({type:"Point",coordinates:d[1]},d[3]?{n:t,t,s:3000,emp:1}:{n:d[0],t,s:d[2]||1}));');
// enquadramento da parada: o quadro q (derivado de v/k) passa a incluir todos os destaques (hl), com folga
m=rep(m,'let q=st&&st.q;\n','let q=st&&st.q;\n  if(q&&h){const P=trPts(h);if(P.length){const e=.05*Math.max(q[2]-q[0],q[3]-q[1])+.4;q=[Math.min(q[0],...P.map(p=>p[0]-e)),Math.min(q[1],...P.map(p=>p[1]-e)),Math.max(q[2],...P.map(p=>p[0]+e)),Math.max(q[3],...P.map(p=>p[1]+e))];}}\n');
// globo: com um país em foco, o zoom sobe na proporção do enquadramento (antes ficava no zoom do mundo, <=2.6)
m=rep(m,'const z=Math.max(1.2,Math.min(2.6,Math.log2(Math.min(w,h)/195)));','const z=Math.max(1.2,Math.min(2.6,Math.log2(Math.min(w,h)/195)))+(FOCO?Math.log2(13/((BRFIT[1][0]-BRFIT[0][0])/2)):0);');
// os ajustes de nome dos mapas-base não valem para os nomes de fronteiras.json
m=rep(m,'b.k==="Refinaria"?1:0','/^Refin|GTL/i.test(b.k)?1:0',true);
m=rep(m,'d.k==="Refinaria"?1:0','/^Refin|GTL/i.test(d.k)?1:0',true);
m=rep(m,'/^(Tupi|Mero|Búzios)( \\(|$)/','/^(Ghawar|Burgan|North Field|South Pars|Safaniya|Rumaila|Ahvaz|Kirkuk|Zakum)( \\(|$)/');
m=rep(m,'const r=P.base&&C.LBLY[d[0]];','const nb=d[3]===undefined,r=nb&&P.base&&C.LBLY[d[0]];');
m=rep(m,'const Pn=R[d[0]];','const Pn=nb&&R[d[0]];');
m=rep(m,"async function histData(P){","// piloto \"só Cliopatria\": polígonos da própria fonte, escolhidos no menu de fronteiras\nlet CLP=null;\nconst CLIO=()=>{const e=document.getElementById(\"bd\");return !!e&&e.value===\"clio\";};\nconst clEstado=y=>{let e=CLP.st[0];for(const s of CLP.st){if(s.y>y)break;e=s;}return e;};\n// o mesmo nome escrito várias vezes lado a lado polui o mapa: num raio de 15° fica só o do maior pedaço\nconst semRepetir=L=>{const f=[];return [...L].sort((a,b)=>b[2]-a[2]).filter(([n,[x,y]])=>!f.some(([m,u,v])=>m===n&&Math.hypot((x-u)*Math.cos(y*Math.PI/180),y-v)<15)&&f.push([n,x,y]));};\nasync function clioData(P){\n  if(!CLP)CLP=await fetchJson(SHARED+\"fronteiras_clio.json?v=sh3\");\n  if(CLP.topo){const G=CLP.topo.objects.r.geometries;CLP.geo.forEach((g,i)=>{g.g=topojson.feature(CLP.topo,G[i]).geometry.coordinates;});delete CLP.topo;}\n  const gs=clEstado(P.y).i.map(k=>CLP.geo[k]),pr=o=>CLP.prot.includes(CLP.pol[o].k),prot=gs.filter(g=>pr(g.o));\n  const emp=fc(prot.map(g=>feat({type:\"MultiPolygon\",coordinates:g.g},{k:CLP.pol[g.o].k})));\n  const empl=fc(prot.map(g=>feat({type:\"MultiLineString\",coordinates:g.g.flat()},{k:CLP.pol[g.o].k})));\n  const viz=gs.filter(g=>!pr(g.o)).flatMap(g=>g.g.flat());\n  const raw=semRepetir(gs.flatMap(g=>g.l.map(([x,y,s])=>[CLP.pol[g.o].n,[x,y],s,pr(g.o)?1:0])).concat((clEstado(P.y).g||[]).map(([x,y,n])=>[n,[x,y],1,0])));\n  return {emp,empl,tribal:EMPTY,inner:EMPTY,base:feat({type:\"MultiLineString\",coordinates:viz},{}),raw,bc:[0,0]};\n}\nasync function histData(P){");
m=rep(m,"+(FR?corte(Math.floor(Y)):\"\")","+(FR?corte(Math.floor(Y)):\"\")+(CLIO()?\"|clio\"+(CLP?clEstado(Math.floor(Y)).y:Math.floor(Y)):\"\")");
m=rep(m,"  HD_IN[P.key]=(async()=>{\n","  HD_IN[P.key]=(async()=>{\n    if(CLIO())return HD[P.key]=await clioData(P);\n");
// rotas marítimas em faixas paralelas: aplica o deslocamento (off, em px) definido em SEA_OFF no build.mjs
m=rep(m,/(  A\(\{id:"sea-l",[^\n]*\n)/,'$1  ["sea-tg3","sea-tg1","sea-g3","sea-g2","sea-g1","sea-l"].forEach(id=>map.getLayer(id)&&map.setPaintProperty(id,"line-offset",["get","off"])); // faixas paralelas das rotas (SEA_OFF)\n');
fs.writeFileSync(O+'ml.js',keys(m));
// ---------------- modo estudar ----------------


let ms=rd('modo_simples.js');
ms=ms.replace(/var ORDEM_ANTIGA=\{[\s\S]*?\n \};/,'var ORDEM_ANTIGA={};');
ms=rep(ms,'href="dados.html"','href="dados.html\'+(typeof FOCO!=="undefined"&&FOCO?\'?pais=\'+FOCO:\'\')+\'"');
ms=rep(ms,'Oito capítulos e quatro trilhas:','Oito capítulos em ordem:');
fs.writeFileSync(O+'modo_simples.js',keys(ms));
fs.writeFileSync(O+'modo_simples.css',keys(rd('modo_simples.css')));

// ---------------- boas-vindas ----------------
let bv=rd('boas_vindas.js');
bv=rep(bv,'Atlas Geopolítico do Brasil (desktop e celular)','Atlas do Oriente Médio');
bv=rep(bv,/var TXT_D=\[[\s\S]*?\];\n  var TXT_M=\[[\s\S]*?\];\n/,
 `var TXT_D=[["Estudar","Oito capítulos guiados. O primeiro explica impérios, religiões e povos antes do petróleo."],
   ["Explorar","Campos, dutos, terminais, rotas pelos estreitos, povos e partilhas históricas."],
   ["Foco","Veja a região inteira ou um dos 8 países do Golfo, com seus governantes e regimes."],
   ["Linha do tempo","Na base da tela, de 1299 a hoje. Use ← e → para avançar."]];
  var TXT_M=[["Linha do tempo","Arraste o ano ou use ‹ e › para pular de marco em marco, de 1299 a hoje."],
   ["Estudar","Capítulos guiados, a começar por impérios, religiões e povos antes do petróleo. O mapa acompanha a leitura."],
   ["Explorar","Toque em campos, dutos e terminais para abrir a ficha; arraste e use dois dedos para navegar."]];\n`);
bv=rep(bv,'.rotate([52,14,0])','.rotate([-49,-27,0])');
bv=rep(bv,'return String(f.id)==="076"||(f.properties&&f.properties.n==="Brazil");','return FOCO_ISO.indexOf(String(f.id).padStart(3,"0"))>=0;');
bv=rep(bv,'GEOPOLÍTICA DA ENERGIA · BRASIL','GEOPOLÍTICA DA ENERGIA · ORIENTE MÉDIO');
bv=rep(bv,'<h2 id="bvT">Atlas Geopolítico do Brasil</h2>','<h2 id="bvT">Atlas Geopolítico do Oriente Médio</h2>');
bv=rep(bv,/'<p class="bv-sub">'\+\(MOB\?[^\n]*\+'<\/p>'\+/,`'<p class="bv-sub">Impérios, povos, petróleo e gás no Golfo Pérsico, de 1299 a hoje.</p>'+`);
bv=rep(bv,'Mapa: Natural Earth. Bacias, campos e dutos: ANP, EPE, Petrobras e Energy Institute.','Mapa: Natural Earth. Produção: Energy Institute. Posições aproximadas.');
bv=rep(bv,'C.getYear()<1953&&gt','C.getYear()<1933&&gt');
fs.writeFileSync(O+'boas_vindas.js',keys(bv));
console.log('não encontrados:',misses);
