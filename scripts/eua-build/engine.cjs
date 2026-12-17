// Deriva os motores desktop e mobile do Atlas dos Estados Unidos a partir dos arquivos do Brasil.
const fs=require('fs');
const path=require('path');
process.chdir(path.resolve(__dirname,'../..'));

const B='public/atlas-brasil/';
const BM='public/atlas-brasil-mobile/';
const O='public/atlas-eua/';
const OM='public/atlas-eua-mobile/';
fs.mkdirSync(O,{recursive:true});
fs.mkdirSync(OM,{recursive:true});

// Tema azul dos EUA substituindo os tons amarelos do Brasil
const AZUL=s=>s
  .replace(/#fdc82f/gi,'#2f6fd6')
  .replace(/#e0a101/gi,'#2563eb')
  .replace(/#8a6301/gi,'#1d4ed8')
  .replace(/%238a6301/gi,'%231d4ed8')
  .replace(/#b88600/gi,'#1d4ed8')
  .replace(/#fbbf2[45]/gi,'#60a5fa')
  .replace(/#f5b40[01]/gi,'#3b82f6')
  .replace(/#5c4201/gi,'#1e3a8a')
  .replace(/#c98a01/gi,'#2563eb')
  .replace(/rgba\(224,161,1,/g,'rgba(47,111,214,');

const rd=(dir,f)=>AZUL(fs.readFileSync(dir+f,'utf8').replace(/\r\n/g,'\n'));
const misses=[];
const rep=(s,a,b,all)=>{
  const hit=a instanceof RegExp?a.test(s):s.includes(a);
  if(!hit){misses.push(String(a).slice(0,90));return s;}
  if(a instanceof RegExp)return s.replace(a,b);
  return all?s.split(a).join(b):s.replace(a,()=>b);
};
const keys=s=>s.split('atlasBr').join('atlasEua');

// ---------------- 1. public/atlas-eua/tema.css ----------------
const temaCss=`/* Tema azul do Atlas dos Estados Unidos (desktop e celular). */
html body .trailp .trd button.on{background:#2563eb!important;color:#ffffff!important;border-color:#1d4ed8!important}
html body .evb .erab{background:#2563eb!important;color:#ffffff!important;border-color:#1d4ed8!important}
html body button.on:not(.trg){background:#2563eb!important;color:#ffffff!important;border-color:#1d4ed8!important}
html body #zLeg[aria-expanded=true]{background:#2563eb!important;color:#ffffff!important;border-color:#1d4ed8!important}
html body .mseg button.on{background:#2563eb!important;color:#ffffff!important;border-color:#1d4ed8!important}
html body .mhdr .mseg button.on{background:#2563eb!important;color:#ffffff!important;border-color:#1d4ed8!important}
html body .mzoom button.on{background:#2563eb!important;color:#ffffff!important;border-color:#1d4ed8!important}
html body .mcap .mcont{background:#2563eb!important;color:#ffffff!important;border-color:#1d4ed8!important}
html body #trail .mqnext{background:#2563eb!important;color:#ffffff!important;border-color:#1d4ed8!important}
html body #sideTab:hover{background:#2563eb!important;color:#ffffff!important;border-color:#1d4ed8!important}
html body #rightTab:hover{background:#2563eb!important;color:#ffffff!important;border-color:#1d4ed8!important}
html body #rFilterBtn:hover{background:#2563eb!important;color:#ffffff!important;border-color:#1d4ed8!important}
html body #rFilterBtn.on{background:#2563eb!important;color:#ffffff!important;border-color:#1d4ed8!important}
html body .wc-fuel button.on{background:#2563eb!important;color:#ffffff!important;border-color:#1d4ed8!important}
html body .seg button.on{background:#2563eb!important;color:#ffffff!important;border-color:#1d4ed8!important}
html body .sk-sc.on{background:#2563eb!important;color:#ffffff!important;border-color:#1d4ed8!important}
html body .capnav button.pri{background:#2563eb!important;color:#ffffff!important;border-color:#1d4ed8!important}
html #bv .bv-go{background:#2563eb!important;color:#ffffff!important;border-color:#1d4ed8!important}
html body .grip:hover::before{background:#2563eb!important}
html body .ws-split:hover{background:#2563eb!important}
html body .ws-split.drag{background:#2563eb!important}
html body .pdock::before{background:#2563eb!important}
html body .eraband .yrguide{background:#2563eb!important}
html #slider::-webkit-slider-thumb{background:#2563eb!important}
html #slider::-moz-range-thumb{background:#2563eb!important}
html body input[type=range],html body input[type=checkbox],html #bv .bv-nv input{accent-color:#2563eb!important}
html #bv .bv-card{border-top-color:#2f6fd6}
@media (prefers-color-scheme:dark){
 :root:not([data-theme=light]) html body button.on:not(.trg),
 :root:not([data-theme=light]) html body .seg button.on,
 :root:not([data-theme=light]) html body .mseg button.on,
 :root:not([data-theme=light]) html body .mhdr .mseg button.on,
 :root:not([data-theme=light]) html #bv .bv-go{background:#3b82f6!important;border-color:#2563eb!important;color:#ffffff!important}
}
:root[data-theme=dark] body button.on:not(.trg),
:root[data-theme=dark] body .seg button.on,
:root[data-theme=dark] body .mseg button.on,
:root[data-theme=dark] body .mhdr .mseg button.on,
:root[data-theme=dark] #bv .bv-go{background:#3b82f6!important;border-color:#2563eb!important;color:#ffffff!important}
`;
fs.writeFileSync(O+'tema.css',temaCss);

// ---------------- 2. public/atlas-eua/index.html ----------------
let h=rd(B,'index.html');
h=rep(h,'<title>Atlas Geopolítico do Brasil</title>',
  '<title>Atlas Geopolítico dos Estados Unidos</title>\n<meta name="description" content="Atlas geopolítico do petróleo e do gás natural nos Estados Unidos (1859–hoje), do Poço Drake à Revolução Shale e à liderança mundial em GNL.">');
h=rep(h,'IDEA: mapa edge-to-edge centrado no Brasil e Atlântico Sul, linha do tempo sincronizada (1858–hoje)',
  'IDEA: mapa edge-to-edge centrado nos Estados Unidos, linha do tempo sincronizada (1859–hoje)');
h=rep(h,'--br:#2f6fd642;--brEdge:#1d4ed8;--empInk:#111418;--card:#fffffff2;',
  '--br:#2f6fd61e;--brEdge:#1d4ed8;--presal:#0e7490;--presalFill:#0891b224;--empInk:#111418;--card:#fffffff2;');
h=rep(h,'--gEu:#c2185b;--gJkm:#1565c0;--plan:#75787b;--hist:#2f6fd6;--histInk:#111418;--border:#1d4ed8}',
  '--gHh:#0284c7;--gEu:#c2185b;--gJkm:#1565c0;--plan:#75787b;--hist:#2f6fd6;--histInk:#111418;--border:#1d4ed8}');
h=rep(h,'--cbord:#6f7a8f;--br:#2f6fd63d;--brEdge:#60a5fa;\n  --empInk:#ffd700;--card:#141a28f2;--oil:#e2e5ea;--ref:#ff8c42;--gasEdge:#1a1a1a;--gas:#ffd23f;\n  --fx:#be95ff;--chOil:#f1f3f7;--chGas:#ffd23f;--chGasTx:#ffd23f;--chBrent:#6fb1d6;--gEu:#f06292;--gJkm:#64b5f6;--plan:#8d9093;--histInk:#2f6fd6}',
  '--cbord:#6f7a8f;--br:#2f6fd638;--brEdge:#60a5fa;--presal:#38bdf8;--presalFill:#0891b224;--verde:#60a5fa;--border:#3b82f6;\n  --empInk:#ffd700;--card:#141a28f2;--oil:#e2e5ea;--ref:#ff8c42;--gasEdge:#1a1a1a;--gas:#ffd23f;\n  --fx:#be95ff;--chOil:#f1f3f7;--chGas:#ffd23f;--chGasTx:#ffd23f;--chBrent:#6fb1d6;--gHh:#38bdf8;--gEu:#f06292;--gJkm:#64b5f6;--plan:#8d9093;--histInk:#60a5fa}');
h=rep(h,'--br:#2f6fd642;--brEdge:#1d4ed8;\n --empInk:#111418;--card:#fffffff2;--oil:#232629;--ref:#d95f02;--gasEdge:#6b4c00;--gas:#ffbf00;\n --fx:#8a3ffc;--chOil:#111418;--chGas:#f7b500;--chGasTx:#8a6500;--chBrent:#2a6f97;--gEu:#c2185b;--gJkm:#1565c0;--plan:#75787b;--histInk:#111418}',
  '--br:#2f6fd61e;--brEdge:#1d4ed8;--presal:#0e7490;--presalFill:#0891b224;\n --empInk:#111418;--card:#fffffff2;--oil:#232629;--ref:#d95f02;--gasEdge:#6b4c00;--gas:#ffbf00;\n --fx:#8a3ffc;--chOil:#111418;--chGas:#f7b500;--chGasTx:#8a6500;--chBrent:#2a6f97;--gHh:#0284c7;--gEu:#c2185b;--gJkm:#1565c0;--plan:#75787b;--histInk:#111418}');
h=rep(h,'--cbord:#6f7a8f;--br:#2f6fd63d;--brEdge:#60a5fa;\n --empInk:#ffd700;--card:#141a28f2;--oil:#e2e5ea;--ref:#ff8c42;--gasEdge:#1a1a1a;--gas:#ffd23f;\n --fx:#be95ff;--chOil:#f1f3f7;--chGas:#ffd23f;--chGasTx:#ffd23f;--chBrent:#6fb1d6;--gEu:#f06292;--gJkm:#64b5f6;--plan:#8d9093;--histInk:#2f6fd6}',
  '--cbord:#6f7a8f;--br:#2f6fd638;--brEdge:#60a5fa;--presal:#38bdf8;--presalFill:#0891b224;--verde:#60a5fa;--border:#3b82f6;\n --empInk:#ffd700;--card:#141a28f2;--oil:#e2e5ea;--ref:#ff8c42;--gasEdge:#1a1a1a;--gas:#ffd23f;\n --fx:#be95ff;--chOil:#f1f3f7;--chGas:#ffd23f;--chGasTx:#ffd23f;--chBrent:#6fb1d6;--gHh:#38bdf8;--gEu:#f06292;--gJkm:#64b5f6;--plan:#8d9093;--histInk:#60a5fa}');
h=rep(h,'</style>\n<link rel="stylesheet" href="modo_simples.css',
  'body.no-fx #cFx,body.no-fx label.opt:has(#cFx),.ly:has(#lPlat){display:none!important}\n</style>\n<link rel="stylesheet" href="modo_simples.css');
h=rep(h,'modo_simples.css?v=br1','modo_simples.css?v=us1');
h=rep(h,'tema.css?v=am1','tema.css?v=us1');
h=rep(h,'<body>','<body class="no-fx">');
h=rep(h,'GEOPOLÍTICA DA ENERGIA · BRASIL</p><h1>Atlas Geopolítico do Brasil</h1>','GEOPOLÍTICA DA ENERGIA · ESTADOS UNIDOS</p><h1>Atlas Geopolítico dos Estados Unidos</h1>');
h=rep(h,'aria-label="Mapa do Brasil e do Atlântico Sul com bacias sedimentares, Polígono do Pré-Sal, campos de petróleo e gás e dutos"',
  'aria-label="Mapa dos Estados Unidos com bacias sedimentares, formações de shale, campos de petróleo e gás, dutos e terminais de GNL"');

// ajuda e fontes
h=rep(h,/(<div class="pop" id="popHelp" hidden>)[\s\S]*?(<div class="pop" id="popSrc" hidden>)/,(m0,a,b)=>a+`
   <h2 class="hh">Como usar o atlas</h2>
   <p class="hs">Comece por <b>Estudar</b> (história guiada) ou <b>Explorar</b> (atlas completo). Mapa, textos e gráfico seguem o <b>ano</b> da linha do tempo, na base da tela. A origem dos dados está no botão <b>Fontes</b>.</p>
   <div class="hgrid">
    <section class="hc"><h3>🎓 Estudar</h3><p>Oito capítulos e quatro temas que atravessam as eras. Cada parada leva o mapa ao ano e ao lugar certos. <kbd>←</kbd> <kbd>→</kbd> avançam, <kbd>Esc</kbd> volta à lista.</p></section>
    <section class="hc"><h3>⏱ Linha do tempo</h3><p>De 1859 a hoje. Arraste o ano; <b>◀ ▶</b> pulam de evento em evento, <b>« »</b> de bloco em bloco, <b>⏭</b> vai para hoje. <b>▶ Narrar</b> avança sozinho.</p></section>
    <section class="hc"><h3>🗺 Mapa e camadas</h3><p><b>+ −</b> aproximam; <b>Mercator</b> ou <b>Globo</b> mudam a projeção. Em <b>⚙ Filtros</b>, escolha uma visão pronta ou ligue camadas, como as <b>Formações de Shale</b>.</p></section>
    <section class="hc"><h3>📈 Gráfico</h3><p>Geral, Bacias, Comércio, Empresas, Fluxos e Mundo, em petróleo ou gás (com <b>Henry Hub</b>, TTF e JKM). Passe o mouse para ver um ano e clique para escolhê-lo. O <b>ⓘ</b> mostra a fonte.</p></section>
    <section class="hc"><h3>🔎 Busca e fichas</h3><p>Clique em um item do mapa ou do gráfico para abrir a ficha. A busca (<kbd>/</kbd>) encontra campos, dutos, empresas, presidentes, eventos, países, cidades e anos.</p></section>
    <section class="hc"><h3>⌨ Atalhos e leitura</h3><p><kbd>←</kbd> <kbd>→</kbd> evento (com <kbd>Shift</kbd>, bloco) · <kbd>Home</kbd> <kbd>End</kbd> início e hoje · <kbd>+</kbd> <kbd>−</kbd> zoom · <kbd>W A S D</kbd> mover · <kbd>B</kbd> EUA · <kbd>M</kbd> mundo. <b>A− A+</b> mudam o texto; <b>☾</b> muda o tema.</p></section>
   </div>
  </div>
  `+b);

h=rep(h,/(<div class="pop" id="popSrc" hidden>)[\s\S]*?(<\/header>)/,(m0,a,b)=>a+`
   <h3>Fontes e notas · Estados Unidos (1859–hoje)</h3>
   <h4>Dados</h4>
   <ul>
    <li><b>Petróleo e gás:</b> U.S. Energy Information Administration (EIA), <i>Statistical Review of World Energy</i> 2026 (Energy Institute, EI), Texas Railroad Commission (RRC) e registros históricos desde Titusville (1859).</li>
    <li><b>Empresas, bacias e campos:</b> EIA, Texas RRC, BOEM (Golfo do México), Alaska DNR, FERC e relatórios anuais das operadoras; séries intermediárias interpoladas.</li>
    <li><b>Preços:</b> Brent e WTI: EIA / Energy Institute. Gás natural: <b>Henry Hub</b> (EIA / FRED, desde 1990), TTF / fronteira alemã (Europa) e JKM (GNL Ásia).</li>
    <li><b>Comércio e fluxos:</b> EIA (importações e exportações de petróleo bruto, derivados e GNL), FERC (terminais de liquefação) e Departamento de Energia (DOE).</li>
   </ul>
   <h4>Mapas e imagens</h4>
   <ul>
    <li><b>Fronteiras:</b> <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a> (atuais); antes de 1992, <a href="https://github.com/aourednik/historical-basemaps" target="_blank" rel="noopener">historical-basemaps</a> como base mundial opcional.</li>
    <li><b>Geologia e Shale:</b> bacias sedimentares, formações de shale e áreas offshore a partir de bases geoespaciais oficiais da EIA, BOEM (Golfo do México) e Alaska DNR/DGGS (North Slope), além da malha de dutos interestaduais da EIA.</li>
    <li><b>Imagens:</b> fotos do Wikimedia Commons e retratos presidenciais em domínio público / Library of Congress (autor e licença em cada imagem).</li>
   </ul>
   <h4>Bibliografia</h4>
   <ul>
    <li><b>Daniel Yergin:</b> <i>O petróleo</i> (1991), <i>A busca</i> (2011) e <i>O novo mapa</i> (2020).</li>
    <li><b>Ron Chernow:</b> <i>Titan: The Life of John D. Rockefeller, Sr.</i> (1998).</li>
    <li><b>Gregory Zuckerman:</b> <i>The Frackers</i> (2013).</li>
   </ul>
   <p class="small"><b>≈</b> marca estimativa ou interpolação. Dados de 2025–2026 são preliminares. Posições, traçados de dutos e séries por empresa ou campo são aproximações para estudo.</p>
  </div>
`+b);

// controles superiores, filtros e gráfico
h=rep(h,'data-sc value="B"> Brasil</label>','data-sc value="B"> EUA</label>');
h=rep(h,'title="Voltar ao Brasil (tecla B ou R)">Brasil</button>','title="Voltar aos EUA (tecla B ou R)">EUA</button>');
h=rep(h,'<label class="opt"><input type="checkbox" id="lPname" checked> Nomes dos dutos</label>',
  '<label class="opt" title="24 corredores históricos e estruturais principais de petróleo, derivados e gás dos EUA"><input type="checkbox" id="lPipMain" checked> Malha principal</label>\n      <label class="opt" title="Rede interestadual completa de gasodutos, oleodutos e polidutos da EIA (camada de fundo)"><input type="checkbox" id="lPipSec"> Malha secundária <span class="small mut">· EIA</span></label>\n      <label class="opt"><input type="checkbox" id="lPname" checked> Nomes dos dutos</label>');
h=rep(h,'<span class="lyn">Bacias sedimentares <span class="small mut">· ANP</span></span>','<span class="lyn">Bacias sedimentares <span class="small mut">· EIA / BOEM / DGGS</span></span>');
h=rep(h,'<div class="ly"><label class="lyh" title="Área delimitada pela Lei 12.351/2010 para o regime de Partilha de Produção (visível a partir de 2006)"><input type="checkbox" id="lPresal"><span class="lyk"><span class="sw" style="color:#b07a00;border-top-style:dashed;border-top-width:3px"></span></span><span class="lyn">Polígono do Pré-Sal <span class="small mut">· desde 2006</span></span></label></div>',
  '<div class="ly"><label class="lyh" title="Principais formações e bacias de folhelho (shale gas e tight oil: Marcellus, Permian, Bakken, Eagle Ford, Haynesville, Barnett; visível a partir de 2003)"><input type="checkbox" id="lPresal"><span class="lyk"><span class="sw" style="color:var(--presal);border-top-style:dashed;border-top-width:3px"></span></span><span class="lyn">Formações de Shale (gás e óleo) <span class="small mut">· desde 2003</span></span></label></div>');
h=rep(h,'(Brasil fica sempre)','(EUA ficam sempre)');
h=rep(h,'compravam e vendiam petróleo e gás do Brasil no ano','compravam e vendiam petróleo e gás dos EUA no ano');
h=rep(h,'<option value="auto" selected>Atual (Brasil + Pré-Sal)</option>','<option value="auto" selected>Atual (EUA + Shale)</option>');

h=rep(h,'title="Produção de petróleo do Brasil (kbpd)"','title="Produção de petróleo dos EUA (kbpd)"');
h=rep(h,'Petróleo — Brasil (kbpd)','Petróleo — EUA (kbpd)');
h=rep(h,'title="Produção de gás natural do Brasil (Mm³/d)"','title="Produção de gás natural dos EUA (Mm³/d)"');
h=rep(h,'Gás — Brasil (Mm³/d)','Gás — EUA (Mm³/d)');
h=rep(h,'id="cFx" checked>','id="cFx">');
h=rep(h,'<label class="opt gp" hidden title="Preço de importação na fronteira alemã até 2015; TTF (Países Baixos) desde 2016. Fonte: FMI"><input type="checkbox" id="cEu"',
  '<label class="opt gp" hidden title="Henry Hub (Erath, Louisiana): preço de referência do gás natural nos EUA, desde 1990. Fonte: EIA"><input type="checkbox" id="cHh" checked><span class="sw" style="color:var(--gHh)"></span> <span class="lt">Preço gás EUA (<span class="gl" data-g="henry-hub">Henry Hub</span>, US$/MMBtu)</span><span class="ls">Henry Hub (EUA)</span></label>\n    <label class="opt gp" hidden title="Preço de importação na fronteira alemã até 2015; TTF (Países Baixos) desde 2016. Fonte: FMI"><input type="checkbox" id="cEu"');

h=rep(h,/<button data-m="b" title="Produção empilhada por bacia sedimentar brasileira">Bacias<\/button>[\s\S]*?<button data-m="w" title="[^"]*">Mundo<\/button>/,
  '<button data-m="b" title="Produção empilhada das 12 bacias e regiões produtoras dos EUA">Bacias</button>'+
  '<button data-m="t" title="Exportações por país de destino (acima do zero) e importações por país de origem (abaixo do zero)">Comércio</button>'+
  '<button data-m="e" title="Produção por empresa operadora nos EUA. Passe o mouse para ver os ativos no mapa; clique para abrir a ficha">Empresas</button>'+
  '<button data-m="s" title="Fluxos: bacias, rotas e destinos no ano selecionado (petróleo em kbpd, gás em Mm³/d)">Fluxos</button>'+
  '<button data-m="w" title="Produção de cada país no mundo, com os Estados Unidos em destaque ao lado de Arábia Saudita, Rússia e China">Mundo</button>');
h=rep(h,'Participação de OPEP, OPEP+, Oriente Médio e Brasil na produção mundial (%)','Participação de OPEP, OPEP+, Oriente Médio e Estados Unidos na produção mundial (%)');
h=rep(h,'aria-label="Gráfico de produção de petróleo e gás do Brasil, preço do Brent e câmbio em R$/US$, com faixas dos governantes"',
  'aria-label="Gráfico de produção de petróleo e gás dos Estados Unidos, preço do Brent e referências de gás (Henry Hub, TTF, JKM), com faixas dos presidentes"');

// scripts locais
h=rep(h,/<script src="data\.js[\s\S]*?<script src="\.\.\/atlas-shared\/chart_style\.js\?v=sh\d+"><\/script>/,
  '<script src="data.js?v=us3"></script>\n<script src="subbacias.js?v=us1"></script>\n<script src="portraits.js?v=us1"></script>\n<script>window.ATLAS_I2_CFG={prefix:"atlasEua"};</script>\n<script src="../atlas-shared/chart_style.js?v=sh2"></script>');
h=rep(h,/<script src="capitulos\.js[\s\S]*<\/body>/,
  '<script src="capitulos.js?v=us1"></script>\n<script src="quadros.js?v=us1"></script>\n<script src="fotos.js?v=us1"></script>\n<script src="modo_simples.js?v=us1"></script>\n<script src="../atlas-shared/interface2.js?v=sh2"></script>\n<script src="fluxos.js?v=us1"></script>\n<script src="boas_vindas.js?v=us1"></script>\n</body>');

// mapa e bacias
h=rep(h,/const GRPC=\{[\s\S]*?\n\};/,
  'const GRPC={\n'+
  ' "Shale Gás e Apalaches":"light-dark(#0284c7,#38bdf8)",\n'+
  ' "Texas, Meio-Continente e Shale":"light-dark(#2563eb,#60a5fa)",\n'+
  ' "Planícies e Rochosas":"light-dark(#0f766e,#2dd4bf)",\n'+
  ' "Offshore, Alasca e Costa Oeste":"light-dark(#4338ca,#818cf8)"\n'+
  '};');
h=rep(h,'const BASC={"Santos":"light-dark(#1d4ed8,#3b82f6)"};','const BASC={};');
h=rep(h,'const br=topojson.merge(t,gs.filter(g=>String(g.id)==="076"||Number(g.id)===76));',
  'const br=topojson.merge(t,gs.filter(g=>String(g.id)==="840"||Number(g.id)===840));');
h=rep(h,' fetch("br_states.json").then(r=>r.ok?r.json():null).catch(()=>null)\n',' Promise.resolve(null)\n');
h=rep(h,/const BCOL=\{[\s\S]*?\n\};/,
  'const BCOL={\n'+
  ' "Apalaches (Marcellus / Utica)":"#0284c7",\n'+
  ' "Haynesville":"#0ea5e9",\n'+
  ' "Permian (Midland / Delaware)":"#1d4ed8",\n'+
  ' "Eagle Ford":"#2563eb",\n'+
  ' "Fort Worth (Barnett)":"#3b82f6",\n'+
  ' "East Texas / Gulf Coast":"#0369a1",\n'+
  ' "Anadarko / Mid-Continent":"#6366f1",\n'+
  ' "Williston (Bakken)":"#0f766e",\n'+
  ' "Denver–Julesburg / Niobrara":"#14b8a6",\n'+
  ' "Golfo do México (Offshore)":"#4338ca",\n'+
  ' "North Slope (Alasca)":"#4f46e5",\n'+
  ' "Califórnia (San Joaquin / LA)":"#7c3aed"\n'+
  '};');
h=rep(h,'const bColor=n=>BCOL[n]||"#008542";','const bColor=n=>BCOL[n]||"#2563eb";');
h=rep(h,'y0=1939,y1=2026','y0=1859,y1=2026');
h=rep(h,'const ticks=[1950,1980,2010]','const ticks=[1900,1950,2000]');
h=rep(h,'.rotate([52,14,0]).clipAngle(90);','.rotate([98,-39,0]).clipAngle(90);');
h=rep(h,'if(brShape)proj.fitExtent([[W*0.08,H*0.06],[W*0.92,H*0.94]],brShape);\n  else proj.center([-52,-14])',
  'if(brShape)proj.fitExtent([[W*0.08,H*0.06],[W*0.92,H*0.94]],{type:"Polygon",coordinates:[[[-126,23],[-65,23],[-65,50],[-126,50],[-126,23]]]});\n  else proj.center([-98,39])');
h=rep(h,'String(d.id)==="076"||Number(d.id)===76?','String(d.id)==="840"||Number(d.id)===840?',true);
h=rep(h,'if(pg&&Y>=2006&&$("#lPresal")&&$("#lPresal").checked){\n  g.append("path").datum(pg).attr("d",P).attr("fill","none")\n   .attr("stroke","#8a6500").style("stroke","light-dark(#8a6500,#ffffff)").attr("stroke-width",1.8).attr("stroke-linecap","round").attr("stroke-dasharray","0 4.5")\n   .append("title").text("Polígono do Pré-Sal (Lei 12.351/2010)");\n }',
  'if(pg&&Y>=2003&&$("#lPresal")&&$("#lPresal").checked){\n  g.append("path").datum(pg).attr("d",P).attr("fill","var(--presalFill)").attr("stroke","#0e7490").style("stroke","light-dark(#0e7490,#38bdf8)").attr("stroke-width",1.8).attr("stroke-linecap","round").attr("stroke-dasharray","4 3")\n   .append("title").text("Formações de Shale (gás e óleo)");\n }');
h=rep(h,'const psOn=Y>=2006&&$("#lPresal")&&$("#lPresal").checked;','const psOn=Y>=2003&&$("#lPresal")&&$("#lPresal").checked;');
h=rep(h,'it(true,sw(C("--brEdge"),null,1.6),"<b>Brasil</b>")+','it(true,sw(C("--brEdge"),null,1.6),"<b>Estados Unidos</b>")+');
h=rep(h,'it(psOn,`<svg width="34" height="12" aria-hidden="true"><rect x="1" y="1" width="32" height="10" fill="#2f6fd6" fill-opacity=".35" stroke="#8a6500" stroke-width="1.4" stroke-dasharray="4 2"/></svg>`,"<b>Polígono do Pré-Sal</b> (desde 2006)")',
  'it(psOn,`<svg width="34" height="12" aria-hidden="true"><rect x="1" y="1" width="32" height="10" fill="${C("--presalFill")}" stroke="${C("--presal")}" stroke-width="1.4" stroke-dasharray="4 2"/></svg>`,"<b>Formações de Shale</b> (desde 2003)")');
h=rep(h,'Brasil${m==="hist"&&Y<1992?" (mundo "+Y+")":""}','Estados Unidos${m==="hist"&&Y<1992?" (mundo "+Y+")":""}');
h=rep(h,'if(Y>=2006&&$("#lPresal")&&$("#lPresal").checked)items.push(`<span class="mk-i"><i class="mk-sq" style="background:transparent;border-color:light-dark(#8a6500,#ffffff);border-width:1.5px;border-style:dotted"></i>Pré-Sal</span>`);',
  'if(Y>=2003&&$("#lPresal")&&$("#lPresal").checked)items.push(`<span class="mk-i"><i class="mk-sq" style="background:var(--presalFill);border-color:var(--presal);border-width:1.5px;border-style:dashed"></i>Formações de Shale</span>`);');
h=rep(h,'background:#0085421f;border-color:#00854288','background:#2563eb1f;border-color:#2563eb88');
h=rep(h,'if(Y<1939){el.hidden=false;el.innerHTML=`<span class="kp-mut"><b>${YEAR}</b> · Era pré-petróleo comercial no Brasil (Lobato jorra em 1939; CNP criado em 1938)</span>`;schedulePlaceBars();return;}',
  'if(Y<1859){el.hidden=false;el.innerHTML=`<span class="kp-mut"><b>${YEAR}</b> · Antes do Poço Drake (1859, Titusville, Pensilvânia)</span>`;schedulePlaceBars();return;}');
h=rep(h,'<span class="small">Governante em ${yrTxt}</span>','<span class="small">Presidente em ${yrTxt}</span>');
h=rep(h,'if(Y<1939||typeof COMP==="undefined")return"";','if(Y<1859||typeof COMP==="undefined")return"";');

// empresas e eprod (COMPPROD + COMPPRODG)
h=rep(h,/const CCOL=\{[\s\S]*?\n\};/,
  'const CCOL={\n'+
  ' standard:"#1e3a8a",exxon:"#dc2626",chevron:"#0284c7",conocophillips:"#ea580c",\n'+
  ' oxy:"#0f766e",eog:"#2563eb",eqt:"#0891b2",expand:"#7c3aed",\n'+
  ' mitchell:"#059669",cheniere:"#0369a1",devon:"#4f46e5",diamondback:"#b45309",\n'+
  ' shell:"#f59e0b",bp:"#16a34a",texaco:"#b91c1c",venture:"#4338ca",outras:"#c9cdd1"\n'+
  '};');
h=rep(h,'if(f==="o"&&typeof COMPPROD!=="undefined"&&Object.keys(COMPPROD).length){\n  const tv=typeof OIL!=="undefined"?interp(OIL,y):null,tot=tv?tv.v:0,M=new Map();\n  for(const k in COMPPROD){const v=cpAt(COMPPROD[k],y);if(v>0.05)M.set(k,v);}',
  'const _cp=f==="o"?(typeof COMPPROD!=="undefined"?COMPPROD:null):(typeof COMPPRODG!=="undefined"?COMPPRODG:null);\n if(_cp&&Object.keys(_cp).length){\n  const tv=f==="o"?(typeof OIL!=="undefined"?interp(OIL,y):null):(typeof GAS!=="undefined"?interp(GAS,y):null),tot=tv?tv.v:0,M=new Map();\n  for(const k in _cp){const v=cpAt(_cp[k],y);if(v>0.05)M.set(k,v);}');
h=rep(h,'let V=d3.range(1939,2027).map','let V=d3.range(1859,2027).map');
h=rep(h,'const y0=Math.max(1939,','const y0=Math.max(1859,');

// textos locais e trajetórias
h=rep(h,'o:["🛢️","Petróleo no Brasil"],f:["🔥","Gás e biocombustíveis no Brasil"]','o:["🛢️","Petróleo nos EUA"],f:["🔥","Gás nos EUA"]');
h=rep(h,'Bacia ANP/USGS','Bacia EIA/USGS');
h=rep(h,'no Brasil: ${vo?','nos EUA: ${vo?');
h=rep(h,'for(let y=1938;y<=2026;y++)','for(let y=1859;y<=2026;y++)');
h=rep(h,'Antes de 1953 o consumo brasileiro era suprido por importações de derivados (querosene, gasolina, óleo diesel) sem detalhe anual por país nesta série.',
  'Antes de 1913 não há detalhe anual por país nesta série comercial dos Estados Unidos.');
h=rep(h,'if(nm==="Brasil"||nm==="Mercado interno"){ll=[-52,-14];kz=1.6;}','if(nm==="Estados Unidos"||nm==="EUA"||nm==="Mercado interno"){ll=[-98,39];kz=1.6;}');
h=rep(h,'ml.js?v=br23','ml.js?v=us6');
// filtro malha principal / secundária em UIK, VIEWS e fallback SVG
h=rep(h,'const UIK=["pOil","pGas","pRef","lFld","lReg","lPip","lPlan",',
  'const UIK=["pOil","pGas","pRef","lFld","lReg","lPip","lPipMain","lPipSec","lPlan",');
h=rep(h,'"lFld","lPip","lHub"',
  '"lFld","lPip","lPipMain","lHub"',true);
h=rep(h,'"lHubN","lPip","lHub"',
  '"lHubN","lPip","lPipMain","lHub"');
h=rep(h,'return st==="on"?$("#lPip").checked:st!=="hide"&&$("#lPlan").checked;',
  'return st==="on"?($("#lPip").checked&&(!$("#lPipMain")||$("#lPipMain").checked)):st!=="hide"&&$("#lPlan").checked;');

// linha do tempo 1859-2026
h=rep(h,'const Y0=1858,YE=2026,PM=1000,BP=[[1858,0],[1938,65],[1953,195],[1974,360],[1997,590],[2006,715],[2026,1000]];',
  'const Y0=1859,YE=2026,PM=1000,BP=[[1859,0],[1901,115],[1930,245],[1945,345],[1970,515],[1991,670],[2008,805],[2026,1000]];');
h=rep(h,'const ALT={"Partilha / Pré-Sal":["Partilha","Pré-Sal"],"Contratos de risco":["Risco"],"Concessão (ANP)":["Concessão","ANP"],"Mercado aberto":["Aberto"],"Império / Minas":["Império"],"Monopólio":["Monop."],',
  'const ALT={"Regra da Captura":["Captura"],"Pós-Antitruste":["Antitruste"],"Prorationing (RRC)":["Prorationing","RRC"],"Controles e SPR":["Controles","SPR"],"Desregulamentação":["Desregul.","Mercado"],"Revolução Shale":["Shale"],');
h=rep(h,/ const SEG=\[\[1858[^\n]*\n const TK=[^\n]*\n const RS=[^\n]*\n/,
  ' const SEG=[[1859,1911,"Standard Oil","#1e3a8a30"],[1911,1945,"Motor e Guerra","#0284c730"],[1945,1973,"Sete Irmãs","#0f766e30"],[1973,2007,"Choques e SPR","#d9770630"],[2008,2026,"Revolução Shale","#2563eb38"]];\n'+
  ' const TK=[[1901,"1901 · Spindletop"],[1930,"1930 · East Texas"],[1970,"1970 · Pico EUA"],[1990,"1990 · Henry Hub"],[2008,"2008 · Shale"]];\n'+
  ' const RS={capt:"Regra da Captura",anti:"Pós-Antitruste",trrc:"Prorationing (RRC)",ctrl:"Controles e SPR",desr:"Desregulamentação",shale:"Revolução Shale"};\n');
h=rep(h,/ const CURTO=\{[^\n]*\};/,
  ' const CURTO={"James Buchanan":"Buchanan","Abraham Lincoln":"Lincoln","Andrew Johnson":"A. Johnson","Ulysses S. Grant":"Grant","Rutherford B. Hayes":"Hayes","James A. Garfield":"Garfield","Chester A. Arthur":"Arthur","Grover Cleveland":"Cleveland","Benjamin Harrison":"B. Harrison","William McKinley":"McKinley","Theodore Roosevelt":"T. Roosevelt","William Howard Taft":"Taft","Woodrow Wilson":"Wilson","Warren G. Harding":"Harding","Calvin Coolidge":"Coolidge","Herbert Hoover":"Hoover","Franklin D. Roosevelt":"FDR","Harry S. Truman":"Truman","Dwight D. Eisenhower":"Eisenhower","John F. Kennedy":"JFK","Lyndon B. Johnson":"LBJ","Richard Nixon":"Nixon","Gerald Ford":"Ford","Jimmy Carter":"Carter","Ronald Reagan":"Reagan","George H. W. Bush":"Bush Sr.","Bill Clinton":"Clinton","George W. Bush":"G. W. Bush","Barack Obama":"Obama","Donald Trump":"Trump","Joe Biden":"Biden"};');
h=rep(h,'const S=new Set([Y0,YE,1938,1953,1974,1997,2006,','const S=new Set([Y0,YE,1901,1911,1930,1945,1970,1973,1990,2008,');

// desativa câmbio nas trilhas/gráficos
h=rep(h,'const trNoPx=()=>false;const trNoFx=()=>false;','const trNoPx=()=>false;const trNoFx=()=>true;');
h=rep(h,'$("#cFx").checked=!!st.ch.fx;','$("#cFx").checked=false;');

// gráfico: CH_MIN=1859, FROM=1900, Mundo destaca Estados Unidos, Henry Hub (#cHh)
h=rep(h,'const CH_MIN=1858,CH_SPAN=2026-CH_MIN;\nconst ch=d3.select("#chart");let lockYear=null,FROM=1953,TO=2026,',
  'const CH_MIN=1859,CH_SPAN=2026-CH_MIN;\nconst ch=d3.select("#chart");let lockYear=null,FROM=1900,TO=2026,');
h=rep(h,'const WHL=["Estados Unidos","Arábia Saudita","Rússia","Brasil"].map(c=>[c,CountryColors.get(c)]);',
  'const WHL=["Estados Unidos","Arábia Saudita","Rússia","China"].map(c=>[c,CountryColors.get(c)]);');
h=rep(h,'if(!rows.some(r=>r.name==="Brasil")){\n  const br=list.find(r=>r.name==="Brasil");\n  rows.push(br||{name:"Brasil",label:"Brasil",val:0,pct:0,rank:null,col:colOf("Brasil")});\n }',
  'if(!rows.some(r=>r.name==="Estados Unidos")){\n  const us=list.find(r=>r.name==="Estados Unidos");\n  rows.push(us||{name:"Estados Unidos",label:"Estados Unidos",val:0,pct:0,rank:null,col:colOf("Estados Unidos")});\n }');
h=rep(h,'aria-label="Maiores produtores mundiais e Brasil"','aria-label="Maiores produtores mundiais e Estados Unidos"');
h=rep(h,'· 4 maiores + Brasil"','· 4 maiores produtores"');
h=rep(h,'const isF=r.name==="Brasil";','const isF=r.name==="Estados Unidos";',true);
h=rep(h,'const wBr=(k,y)=>{const b=wv("Brasil",k,y),w=wv("Mundo",k,y);return {b:b!=null&&w?b/w*100:null,w};};',
  'const wBr=(k,y)=>{const b=wv("Estados Unidos",k,y),w=wv("Mundo",k,y);return {b:b!=null&&w?b/w*100:null,w};};');
h=rep(h,'if(CMODE==="b")return "<b>Produção por bacia.</b> Bacias sedimentares brasileiras (Santos, Campos, Espírito Santo, Recôncavo, Sergipe-Alagoas, Potiguar, Solimões, Parnaíba e outras), com séries da ANP e estimativas históricas interpoladas (≈).";\n if(CMODE==="w")return "<b>Produção mundial por país.</b> Energy Institute, <i>Statistical Review of World Energy</i>, via Our World in Data (dados até 2025; estimativas 2026 via EIA STEO/ANP/OPEP; antes de 1965, The Shift Data Portal). Petróleo em kbpd (1 Mtep/ano ≈ 20,08 kbpd); gás em Mm³/d (1 Mtep/ano ≈ 3,19 Mm³/d). Destaque em verde para o <b>Brasil</b> ao lado de EUA, Arábia Saudita e Rússia (URSS tracejada até 1991).";\n if(CMODE==="e")return "<b>Produção por empresa no Brasil.</b> Série por empresa operadora no petróleo (ANP / relatórios anuais) e agregação por campos no gás; “Outras” completa o total nacional.";\n return "<b>Geral.</b> Produção de petróleo e gás do Brasil: ANP, EPE, CNP (1939–1953) e Energy Institute (Statistical Review 2026). Brent: Energy Institute. Câmbio (R$/US$): Banco Central do Brasil. Gás na Europa: FMI via FRED (1992–2015) e TTF (2016+); JKM: Energy Institute.";',
  'if(CMODE==="b")return "<b>Produção por bacia.</b> As 12 bacias e regiões produtoras dos Estados Unidos (Apalaches, Haynesville, Permian, Eagle Ford, Barnett, East Texas, Anadarko, Williston, DJ/Niobrara, Golfo do México, Alasca e Califórnia), com dados EIA e estimativas históricas (≈).";\n if(CMODE==="w")return "<b>Produção mundial por país.</b> Energy Institute, <i>Statistical Review of World Energy</i>, via Our World in Data (dados até 2025; estimativas 2026 via EIA STEO/OPEP; antes de 1965, The Shift Data Portal). Petróleo em kbpd (1 Mtep/ano ≈ 20,08 kbpd); gás em Mm³/d (1 Mtep/ano ≈ 3,19 Mm³/d). Destaque para os <b>Estados Unidos</b> ao lado de Arábia Saudita, Rússia (URSS tracejada até 1991) e China.";\n if(CMODE==="e")return "<b>Produção por empresa nos EUA.</b> Participação estimada por operadora histórica e companhias atuais (Standard Oil, ExxonMobil, Chevron, ConocoPhillips, Occidental, EOG, EQT, Expand, Cheniere, Devon, Diamondback, Shell, BP, Texaco, Venture Global); “Outras” completa o total nacional.";\n return "<b>Geral.</b> Produção de petróleo e gás dos Estados Unidos: EIA e Energy Institute (Statistical Review 2026). Brent: Energy Institute. Gás natural: Henry Hub (EIA, desde 1990), Europa (fronteira alemã/TTF) e JKM (Ásia).";');

// Henry Hub (#cHh) em chartDraw, ctip e listeners
h=rep(h,'gpD=typeof GASP!=="undefined"?GASP:{eu:{},jkm:{}};\n const showBrent=!WM&&!PG&&$("#cPrice").checked,showFx=!WM&&!PG&&$("#cFx").checked&&!trNoFx(),showGasPx=!WM&&PG&&!trNoPx()&&($("#cEu").checked||$("#cJkm").checked),dualR=showBrent&&showFx;',
  'gpD=typeof GASP!=="undefined"?GASP:{hh:{},eu:{},jkm:{}};\n const showBrent=!WM&&!PG&&$("#cPrice").checked,showFx=!WM&&!PG&&$("#cFx").checked&&!trNoFx(),showGasPx=!WM&&PG&&!trNoPx()&&($("#cHh").checked||$("#cEu").checked||$("#cJkm").checked),dualR=showBrent&&showFx;');
h=rep(h,'[["#cOil",oilD],["#cGas",gasD],["#cPrice",prD],["#cFx",fxD],["#cEu",gpD.eu],["#cJkm",gpD.jkm]].forEach',
  '[["#cOil",oilD],["#cGas",gasD],["#cPrice",prD],["#cFx",fxD],["#cHh",gpD.hh],["#cEu",gpD.eu],["#cJkm",gpD.jkm]].forEach');
h=rep(h,'const pMax=WM?(d3.max(vis,y=>wBr(WM,y).b||0)||10):PG?Math.max(mx(gpD.eu,1,$("#cEu").checked),mx(gpD.jkm,1,$("#cJkm").checked))||40:(showBrent?brentMax:showFx?fxMax:120);',
  'const pMax=WM?(d3.max(vis,y=>wBr(WM,y).b||0)||10):PG?Math.max(mx(gpD.hh,1,$("#cHh").checked),mx(gpD.eu,1,$("#cEu").checked),mx(gpD.jkm,1,$("#cJkm").checked))||40:(showBrent?brentMax:showFx?fxMax:120);');
h=rep(h,'C(showGasPx?"--gEu":"--mute")','C(showGasPx?"--gHh":"--mute")');
h=rep(h,'else if(PG){if($("#cEu").checked)cas(line(gpD.eu,y$),C("--gEu"),2.4);if($("#cJkm").checked)cas(line(gpD.jkm,y$),C("--gJkm"),2.2,"6 3");}',
  'else if(PG){if($("#cHh").checked)cas(line(gpD.hh,y$),C("--gHh"),2.4);if($("#cEu").checked)cas(line(gpD.eu,y$),C("--gEu"),2.2);if($("#cJkm").checked)cas(line(gpD.jkm,y$),C("--gJkm"),2.2,"6 3");}');

// Mundo no gráfico principal (legHtml, WB, WHL, ctip, readout)
h=rep(h,'legHtml=(WB?[...WBL,["Brasil",CountryColors.get("Brasil")]]:WHL).map(([n,col])=>`<span class="cl-i"><i class="cl-sw" style="background:${col}"></i>${n==="Brasil"?"<b>Brasil</b>":esc(n)}</span>`).join("")',
  'legHtml=(WB?[...WBL,["Estados Unidos",CountryColors.get("Estados Unidos")]]:WHL).map(([n,col])=>`<span class="cl-i"><i class="cl-sw" style="background:${col}"></i>${n==="Estados Unidos"?"<b>Estados Unidos</b>":esc(n)}</span>`).join("")');
h=rep(h,'   gD.append("path").attr("d",L2(y=>wBr(WM,y).b,()=>true)).attr("fill","none").attr("stroke",CountryColors.get("Brasil")).attr("stroke-width",3.2).append("title").text("Brasil");\n   if(canLab){const ye=Math.min(Math.floor(TO),2024),lab=[];[...WBL,["Brasil",CountryColors.get("Brasil")]].forEach(([n,col])=>{const v=n==="Brasil"?wBr(WM,ye).b:bsh(n,WM,ye);',
  '   gD.append("path").attr("d",L2(y=>wBr(WM,y).b,()=>true)).attr("fill","none").attr("stroke",CountryColors.get("Estados Unidos")).attr("stroke-width",3.2).append("title").text("Estados Unidos");\n   if(canLab){const ye=Math.min(Math.floor(TO),2024),lab=[];[...WBL,["Estados Unidos",CountryColors.get("Estados Unidos")]].forEach(([n,col])=>{const v=n==="Estados Unidos"?wBr(WM,ye).b:bsh(n,WM,ye);');
h=rep(h,'c==="Brasil"?3.2:2.4','c==="Estados Unidos"?3.2:2.4');
h=rep(h,'.on("dblclick",()=>setRange(YEAR<1900?CH_MIN:YEAR<1953?1900:1953,2026,true));',
  '.on("dblclick",()=>setRange(YEAR<1900?CH_MIN:1900,2026,true));');

h=rep(h,'const cOil=$("#cOil").checked,cGas=$("#cGas").checked,cPrice=$("#cPrice").checked,cFx=$("#cFx").checked,cEu=$("#cEu").checked,cJkm=$("#cJkm").checked,cNet=!!($("#cNet")&&$("#cNet").checked);\n const key=yv+"|"+(s.EM||"")+"|"+(s.WM||"")+"|"+(s.BM||"")+"|"+(s.TM||"")+"|"+(s.FU||"")+"|"+WV+"|"+(compact?1:0)+"|"+(cOil?1:0)+(cGas?1:0)+(cPrice?1:0)+(cFx?1:0)+(cEu?1:0)+(cJkm?1:0)+(cNet?1:0);',
  'const cOil=$("#cOil").checked,cGas=$("#cGas").checked,cPrice=$("#cPrice").checked,cFx=$("#cFx").checked&&!trNoFx(),cHh=$("#cHh").checked,cEu=$("#cEu").checked,cJkm=$("#cJkm").checked,cNet=!!($("#cNet")&&$("#cNet").checked);\n const key=yv+"|"+(s.EM||"")+"|"+(s.WM||"")+"|"+(s.BM||"")+"|"+(s.TM||"")+"|"+(s.FU||"")+"|"+WV+"|"+(compact?1:0)+"|"+(cOil?1:0)+(cGas?1:0)+(cPrice?1:0)+(cFx?1:0)+(cHh?1:0)+(cEu?1:0)+(cJkm?1:0)+(cNet?1:0);');
h=rep(h,'const gpD=typeof GASP!=="undefined"?GASP:{eu:{},jkm:{}},gpi=typeof GASPI!=="undefined"?GASPI:new Set();\n const pr=()=>{if(s.FU==="g"){const e2=gpD.eu&&gpD.eu[yv],j=gpD.jkm&&gpD.jkm[yv];if(e2!=null&&cEu)row("var(--gEu)",compact?"Gás Europa":"Gás Europa "+(yv<=2015?"(fronteira alemã)":"(TTF)"),"US$ "+df(e2));if(j!=null&&cJkm)row("var(--gJkm)",compact?"GNL Ásia (JKM)":"JKM, GNL Ásia",(gpi.has(yv)?"≈ ":"")+"US$ "+df(j),"dashed");if(e2==null&&!compact)rows.push(\'<div class="cs">Preço do gás: série desde 1992</div>\');}',
  'const gpD=typeof GASP!=="undefined"?GASP:{hh:{},eu:{},jkm:{}},gpi=typeof GASPI!=="undefined"?GASPI:new Set();\n const pr=()=>{if(s.FU==="g"){const h2=gpD.hh&&gpD.hh[yv],e2=gpD.eu&&gpD.eu[yv],j=gpD.jkm&&gpD.jkm[yv];if(h2!=null&&cHh)row("var(--gHh)",compact?"Henry Hub":"Henry Hub (EUA)","US$ "+df(h2));if(e2!=null&&cEu)row("var(--gEu)",compact?"Gás Europa":"Gás Europa "+(yv<=2015?"(fronteira alemã)":"(TTF)"),"US$ "+df(e2));if(j!=null&&cJkm)row("var(--gJkm)",compact?"GNL Ásia (JKM)":"JKM, GNL Ásia",(gpi.has(yv)?"≈ ":"")+"US$ "+df(j),"dashed");if(h2==null&&e2==null&&!compact)rows.push(\'<div class="cs">Preço do gás: série desde 1990</div>\');}');
h=rep(h,'const bv0=wv("Brasil",k,yv);if(bv0!=null)row(CountryColors.get("Brasil"),`<span style="font-weight:700;color:${CountryColors.get("Brasil")}">Brasil</span>`,compact?pc(bv0):f(bv0)+" · "+pc(bv0));',
  'const bv0=wv("Estados Unidos",k,yv);if(bv0!=null)row(CountryColors.get("Estados Unidos"),`<span style="font-weight:700;color:${CountryColors.get("Estados Unidos")}">Estados Unidos</span>`,compact?pc(bv0):f(bv0)+" · "+pc(bv0));');
h=rep(h,'const top=L.slice(0,compact?4:8);if(!top.some(r=>r[0]==="Brasil")){const b=L.find(r=>r[0]==="Brasil");if(b)top.push(b);}',
  'const top=L.slice(0,compact?4:8);if(!top.some(r=>r[0]==="Estados Unidos")){const b=L.find(r=>r[0]==="Estados Unidos");if(b)top.push(b);}');
h=rep(h,'if(z.b!=null)parts.push(`<span style="color:${CountryColors.get("Brasil")}"><b>Brasil: ${pc(z.b)}</b> do ${F} mundial</span>`);',
  'if(z.b!=null)parts.push(`<span style="color:${CountryColors.get("Estados Unidos")}"><b>Estados Unidos: ${pc(z.b)}</b> do ${F} mundial</span>`);');
h=rep(h,'WHL.forEach(([c,col])=>{if(c==="Brasil")return;',
  'WHL.forEach(([c,col])=>{if(c==="Estados Unidos")return;');
h=rep(h,'Petróleo, Brasil ${ap(o)}','Petróleo, EUA ${ap(o)}');
h=rep(h,'["#cOil","#cGas","#cPrice","#cFx","#cEu","#cJkm","#cNet"]','["#cOil","#cGas","#cPrice","#cFx","#cHh","#cEu","#cJkm","#cNet"]');

// Antes de 1900 não há série mundial por país: mostra o dado dos EUA no lugar de um painel vazio
h=rep(h,'if(Y<1900)return{empty:true,msg:"Dados mundiais por país disponíveis a partir de 1900."};',
  'if(Y<1900){const o=typeof OIL!=="undefined"&&OIL[Y]!=null?OIL[Y]:null;return{empty:true,msg:"Dados mundiais por país estão disponíveis a partir de 1900. "+(o==null?"":o>=1?"Nos EUA, em "+Y+", a produção de petróleo era de ≈ "+fmtN(o)+" kbpd.":"Nos EUA, em "+Y+", a produção de petróleo era de poucas dezenas de barris por dia.")};}');
// "Para ler mais": livro e capítulo de Yergin por parada (campos ref e fn de capitulos.js)
h=rep(h,'function trObs(o){','function trRef(st){const r=st.ref||[];if(!r.length&&!st.fn)return"";const li=r.map(z=>`<li><i>${esc(z.b)}</i>, cap. ${esc(z.c)}: ${esc(z.n)}${z.v?"":" (contexto)"}</li>`).join("");\n return `<div class="trref"><b>Para ler mais</b>${li?`<ul>${li}</ul>`:""}${st.fn?`<div class="trfn">Dados e fontes complementares: ${esc(st.fn)}</div>`:""}</div>`;}\nfunction trObs(o){');
h=rep(h,'${st.o?trObs(st.o):""}\n <div class="trn">','${st.o?trObs(st.o):""}${trRef(st)}\n <div class="trn">');
h=rep(h,'.trailp .tro{','.trailp .trref{margin:8px 0;font-size:.86em;opacity:.85}.trailp .trref ul{margin:4px 0 4px 18px;padding:0}.trailp .trfn{margin-top:4px;opacity:.8}\n.trailp .tro{');
fs.writeFileSync(O+'index.html',keys(h));

// ---------------- 3. public/atlas-eua/ml.js ----------------
let m=rd(B,'ml.js');
m=rep(m,'/* Atlas — motor MapLibre GL adaptado para o Atlas Geopolítico do Brasil.','/* Atlas — motor MapLibre GL adaptado para o Atlas Geopolítico dos Estados Unidos.');
m=rep(m,'const HOME=[[-75,-35],[-28,7]],MERC_DEF=[[-82,-38],[-22,12]],BRFIT=[[-74,-33.8],[-34.8,5.3]],WORLD=[[-165,-48],[175,76]];',
  'const HOME=[[-126,23],[-65,50]],MERC_DEF=[[-132,20],[-62,53]],BRFIT=[[-125,24.5],[-66.5,49.5]],WORLD=[[-165,-48],[175,76]];');
m=rep(m,/\/\/ rios brasileiros[^\n]*\nconst RIVERS=\{[\s\S]*?\n\};/,
  '// rios americanos citados nas paradas do modo Estudar (exibidos somente quando hl.r da parada os menciona)\n'+
  'const RIVERS={\n'+
  '  Mississippi:{n:"Rio Mississippi",c:[[-95.2,47.2],[-93.2,45.0],[-91.2,43.8],[-90.6,41.5],[-90.2,38.6],[-89.2,37.0],[-90.1,35.1],[-90.9,32.3],[-91.2,30.4],[-90.1,29.95],[-89.25,29.15]]},\n'+
  '  Ohio:{n:"Rio Ohio",c:[[-80.0,40.44],[-80.7,40.07],[-82.0,38.8],[-84.5,39.1],[-85.76,38.26],[-87.6,37.97],[-89.17,37.0]]},\n'+
  '  RioGrande:{n:"Rio Grande",c:[[-107.6,37.7],[-105.8,36.4],[-106.65,35.08],[-106.48,31.76],[-104.3,29.5],[-102.9,29.2],[-100.5,28.7],[-99.5,27.5],[-97.15,25.95]]},\n'+
  '  Sabine:{n:"Rio Sabine",c:[[-95.9,32.9],[-94.7,32.4],[-93.85,31.4],[-93.74,30.08],[-93.86,29.75]]},\n'+
  '  Yukon:{n:"Rio Yukon",c:[[-135.0,60.7],[-139.4,64.06],[-145.3,66.57],[-151.9,65.17],[-158.9,64.7],[-162.8,61.9],[-164.6,62.6]]}\n'+
  '};');
m=rep(m,'const semAcre=m==="hist"&&!!base&&Y<1903;return {m,hk,base,semAcre,hist:m==="hist"&&!!base,key:m+"|"+base+(semAcre?"|semAcre":"")};',
  'const semAcre=false;return {m,hk,base,semAcre,hist:m==="hist"&&!!base,key:m+"|"+base};');
m=rep(m,'    // antes do Tratado de Petrópolis (1903) o Acre era boliviano\n    const shape=P.semAcre?await fetchJson("br_sem_acre.json"):topojson.merge(wtopo,gs.filter(x=>String(x.id)==="076"||Number(x.id)===76));',
  '    const shape=topojson.merge(wtopo,gs.filter(x=>String(x.id)==="840"||Number(x.id)===840));');
m=rep(m,'L=L.filter(d=>d[0]!=="Brasil");','L=L.filter(d=>d[0]!=="Estados Unidos");');
m=rep(m,'bc:[-52,-12]','bc:[-98,39]');
m=rep(m,'[1858,1880,1900,1914,1920,1930,1938,1945,1960]','[1859,1880,1900,1914,1920,1930,1938,1945,1960]');
m=rep(m,'// bacias e Polígono do Pré-Sal','// bacias e Formações de Shale');
m=rep(m,'  A({id:"presal-f",type:"fill",source:"presal",layout:{visibility:"none"},paint:{"fill-opacity":0}},{"fill-color":()=>col("light-dark(#2f6fd6,#2f6fd6)")});\n  A({id:"presal-l",type:"line",source:"presal",layout:{visibility:"none","line-join":"round","line-cap":"round"},paint:{"line-width":1.8,"line-dasharray":[0,2.4]}},{"line-color":()=>col("light-dark(#8a6500,#ffffff)")});',
  '  A({id:"presal-f",type:"fill",source:"presal",layout:{visibility:"none"},paint:{"fill-opacity":0.14}},{"fill-color":()=>col("--presal")});\n  A({id:"presal-l",type:"line",source:"presal",layout:{visibility:"none","line-join":"round","line-cap":"round"},paint:{"line-width":1.8,"line-dasharray":[2,2]}},{"line-color":()=>col("--presal")});');
m=rep(m,'let fxPrev=null,fxY=null,fxItems=[],fxRaf=0,drawSet=new Set(),drawT=null,PDl=[],pulseRaf=0,RELG=null,relLoad=false,',
  'let fxPrev=null,fxY=null,fxItems=[],fxRaf=0,drawSet=new Set(),drawT=null,PDl=[],pulseRaf=0,RELG=null,relLoad=false,SEC_P=null,secLoad=false,');
m=rep(m,'"trb","sea","pipes","hubs"',
  '"trb","sea","pipes-sec","pipes","hubs"');
m=rep(m,/(  A\(\{id:"sea-l",[^\n]*\n)/,'$1  ["sea-tg3","sea-tg1","sea-g3","sea-g2","sea-g1","sea-l"].forEach(id=>map.getLayer(id)&&map.setPaintProperty(id,"line-offset",["get","off"])); // faixas paralelas das rotas (SEA_OFF)\n  A({id:"pipe-sec",type:"line",source:"pipes-sec",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":["get","c"],"line-width":["interpolate",["linear"],["zoom"],2,0.55,5,1.0,8,1.55],"line-opacity":["get","op"]}});\n');
m=rep(m,'pl("pipe-dead","dead",[0,2.5]);pl("pipe-plan","plan",[2.8,2.1]);pl("pipe-on","on",null);',
  'pl("pipe-dead","dead",[0,2.5]);pl("pipe-plan","plan",[2.8,2.1]);pl("pipe-on","on",null);\n  ["pipe-on","pipe-tg3","pipe-tg1","pipe-g3","pipe-g2","pipe-g1"].forEach(id=>map.getLayer(id)&&map.setPaintProperty(id,"line-offset",["coalesce",["get","off"],0]));');
m=rep(m,'pickL=[["exp-i","x"],["fld-c","f"],["lng-i","g"],["hub-i","h"],["pipe-on","p"],["pipe-plan","p"],["pipe-dead","p"],["sea-l","s"],["bas-f","b"]];',
  'pickL=[["exp-i","x"],["fld-c","f"],["lng-i","g"],["hub-i","h"],["pipe-on","p"],["pipe-plan","p"],["pipe-dead","p"],["sea-l","s"],["pipe-sec","ps"],["bas-f","b"]];');
m=rep(m,'const KIND={x:()=>C.EXP||[],f:()=>C.FIELDS||[],g:()=>C.LNG||[],h:()=>C.HUBS||[],p:()=>C.PIPES||[],s:()=>C.SEA||[],b:()=>C.BASINS||[]};',
  'const KIND={x:()=>C.EXP||[],f:()=>C.FIELDS||[],g:()=>C.LNG||[],h:()=>C.HUBS||[],p:()=>C.PIPES||[],ps:()=>SEC_P||[],s:()=>C.SEA||[],b:()=>C.BASINS||[]};');
m=rep(m,'if(p&&p.d)C.select({k:p.k,d:p.d});',
  'if(p&&p.d&&p.k!=="ps")C.select({k:p.k,d:p.d});');
// mkFlow suporta MultiLineString nas rotas marítimas (navios em todos os ramos)
m=rep(m,'S.forEach(f=>{const p=f.properties;if(p.op<.3)return;add([f.geometry.coordinates],p.c===rfc?"ship-ref":p.c===oilC()?"ship-oil":"ship-gas",26);});',
  'S.forEach(f=>{const p=f.properties;if(p.op<.3)return;const parts=f.geometry.type==="MultiLineString"?f.geometry.coordinates:[f.geometry.coordinates];add(parts,p.c===rfc?"ship-ref":p.c===oilC()?"ship-oil":"ship-gas",26);});');
// filtro Malha Principal vs Malha Secundária (EIA) e offset em dutos
m=rep(m,'    if(s==="on"?!g("lPip",true):!(pl||se||early||(s==="dead"&&hasFlow&&g("lPip",true))))return;',
  '    const pipMain=g("lPipMain",true);\n    if(s==="on"?!(g("lPip",true)&&(pipMain||se||(TR&&TR.P.has(d.n)))):!(pl||se||early||(s==="dead"&&hasFlow&&g("lPip",true)&&pipMain)))return;');
m=rep(m,'    const ft=feat({type:"MultiLineString",coordinates:co},{i,n:d.n,nm:TR?"":nm,s,w,c:pc,op:(s==="on"?.9:s==="plan"?.85:.7)*(ac?1:.12)*(tn?1:.1),sel:se?1:0,hl:hl?1:0,tg:TR&&tn?1:0,',
  '    const ft=feat({type:"MultiLineString",coordinates:co},{i,n:d.n,nm:TR?"":nm,s,w,c:pc,off:d.off||0,op:(s==="on"?.9:s==="plan"?.85:.7)*(ac?1:.12)*(tn?1:.1),sel:se?1:0,hl:hl?1:0,tg:TR&&tn?1:0,');
// rotas marítimas com suporte a MultiLineString, faixas paralelas (off) e destaque ao selecionar
m=rep(m,'  const on=g("lSea",true),po2=g("pOil",true),pg2=g("pGas",true),prS=g("pRef",true);\n  (C.SEA||[]).forEach((d,i)=>{const yEnd=d.y1??d.yEnd;if(!d.L||!on||!(d.t==="ref"?prS:d.t==="oil"?po2:pg2)||!(Y>=d.y&&(yEnd==null||Y<=yEnd)))return;const se=sD===d;\n    const sc=d.t==="ref"?rf:d.t==="oil"?oil:gas;\n    const tn=!TR||TR.Sr.has(d.n);if((TR&&tn&&TR.Sr.has(d.n))||(!TR&&se))PT.push({co:[unw(d.L)],nm:glyph(d.n.replace(/ \\(.*\\)$/,""))});S.push(feat({type:"LineString",coordinates:unw(d.L)},{i,n:d.n,w:se?3.6:(TR&&tn?3.2:1.5),op:(se?.98:(TR&&tn?.9:.56))*(tn?1:.1),tg:TR&&tn?1:0,c:sc,sel:se?1:0,tp:d.n+" · clique para detalhes"}));});',
  '  const secOn=g("lPip",true)&&g("lPipSec",false);\n  const Psec=[];\n  if(secOn){\n    if(!SEC_P&&!secLoad){secLoad=true;fetchJson("dutos_sec.json?v=us2").then(j=>{SEC_P=j;if(E.on)refresh();}).catch(()=>{secLoad=false;});}\n    if(SEC_P){\n      const secOp=TR?.12:.44;\n      SEC_P.forEach((d,i)=>{if(!(d.t==="ref"?pr2:d.t==="oil"?po:pg))return;\n        const pc=d.t==="ref"?rf:d.t==="oil"?oil:gas;\n        Psec.push(feat({type:"MultiLineString",coordinates:d.L},{i,n:d.n,c:pc,op:secOp,tp:d.n+" · malha secundária (EIA)"}));});\n    }\n  }\n  const on=g("lSea",true),po2=g("pOil",true),pg2=g("pGas",true),prS=g("pRef",true),seaSel=!!(sD&&(C.SEA||[]).includes(sD));\n  (C.SEA||[]).forEach((d,i)=>{const yEnd=d.y1??d.yEnd;if(!d.L||!on||!(d.t==="ref"?prS:d.t==="oil"?po2:pg2)||!(Y>=d.y&&(yEnd==null||Y<=yEnd)))return;const se=sD===d;\n    const sc=d.t==="ref"?rf:d.t==="oil"?oil:gas;\n    const multi=Array.isArray(d.L[0]&&d.L[0][0]);const sco=multi?d.L.map(unw):[unw(d.L)];\n    const tn=!TR||TR.Sr.has(d.n);if((TR&&tn&&TR.Sr.has(d.n))||(!TR&&se))PT.push({co:sco,nm:glyph(d.n.replace(/ \\(.*\\)$/,""))});\n    S.push(feat({type:"MultiLineString",coordinates:sco},{i,n:d.n,off:d.off||0,w:se?3.6:(TR&&tn?3.2:1.9),op:(se?.98:(seaSel?.18:(TR&&tn?.92:.74)))*(tn?1:.12),tg:TR&&tn?1:0,c:sc,sel:se?1:0,tp:d.n+" · clique para detalhes"}));});');
m=rep(m,'  setSrc("pipes",Pp,Pp.map(f=>{const p=f.properties;return p.i+","+p.s+","+p.w+","+p.c+","+p.op+","+p.sel+","+p.hl+","+p.tg+","+p.nm+","+p.tp;}).join(";"));',
  '  setSrc("pipes-sec",Psec,secOn&&SEC_P?(po?1:0)+","+(pr2?1:0)+","+(pg?1:0)+","+(TR?1:0)+","+oil+rf+gas:"EMPTY");\n  setSrc("pipes",Pp,Pp.map(f=>{const p=f.properties;return p.i+","+p.s+","+p.w+","+p.c+","+p.op+","+p.sel+","+p.hl+","+p.tg+","+p.nm+","+p.tp;}).join(";"));');
m=rep(m,'A({id:"presal-t",type:"symbol",source:"presallab",layout:{visibility:"none","text-field":["get","n"],"text-font":FBOLD,"text-size":11.5,"text-letter-spacing":.03,"text-optional":true},paint:{"text-halo-width":2.4}},{"text-color":()=>col("light-dark(#8a6500,#ffffff)"),"text-halo-color":()=>col("light-dark(#ffffff,#0f172a)")});',
  'A({id:"presal-t",type:"symbol",source:"presallab",layout:{visibility:"none","text-field":["get","n"],"text-font":FBOLD,"text-size":11.5,"text-letter-spacing":.03,"text-optional":true},paint:{"text-halo-width":2.4}},{"text-color":()=>col("--presal"),"text-halo-color":()=>col("light-dark(#ffffff,#0f172a)")});');
m=rep(m,'  [/brasil/i,["Brasil"]]',
  '  [/canad[áa]|alberta|keystone/i,["Canadá"]],\n  [/m[ée]xic|pemex/i,["México"]],\n  [/brasil/i,["Brasil"]]');
m=rep(m,'tk:/^(Tupi|Mero|Búzios)( \\(|$)/.test(d.n)?-1e7-b:-b,',
  'tk:/^(Permian — Bacia (Delaware|Midland)|Marcellus|Haynesville|Eagle Ford|Bakken|Prudhoe Bay|East Texas|Spindletop|Barnett)/.test(d.n)?-1e7-b:-b,');
m=rep(m,'// Polígono do Pré-Sal (visível a partir de 2006 quando ligado)\n  const presalOn=Yp>=2006&&g("lPresal",false)&&!!C.PRESAL_POLY;',
  '// Formações de Shale (visível a partir de 2003 quando ligado)\n  const presalOn=Yp>=2003&&g("lPresal",false)&&!!C.PRESAL_POLY;');
m=rep(m,'const bn="Brasil";','const bn="Estados Unidos";');
m=rep(m,'const ALW=["Brasil"];','const ALW=["Estados Unidos"];');
m=rep(m,'const HOME_IDS=["076"];','const HOME_IDS=["840"];');
m=rep(m,'geometries:wtopo.objects.countries.geometries.filter(x=>String(x.id)==="076"||Number(x.id)===76)',
  'geometries:wtopo.objects.countries.geometries.filter(x=>String(x.id)==="840"||Number(x.id)===840)');
m=rep(m,'if(C.BR_STATES)setUf(C.BR_STATES);\n         else fetchJson("br_states.json").then(st=>{if(st&&st.objects&&st.objects.BRUF)setUf(topojson.mesh(st,st.objects.BRUF,(a,b)=>a!==b));}).catch(()=>{});}',
  'if(C.BR_STATES)setUf(C.BR_STATES);\n         else fetchJson("us_states.json").then(st=>{if(st&&st.objects&&st.objects.states)setUf(topojson.mesh(st,st.objects.states,(a,b)=>a!==b));}).catch(()=>{});}');
m=rep(m,'map.getSource("presal").setData(feat(C.PRESAL_POLY,{n:"Polígono do Pré-Sal"}));\n          // rótulo no setor sul, abaixo dos campos de Bacalhau e Merluza, para não disputar espaço\n          const c0=[-44.6,-26.3];\n          if(c0&&isFinite(c0[0])&&isFinite(c0[1]))map.getSource("presallab").setData(feat(pt(c0),{n:"Polígono do Pré-Sal"}));',
  'map.getSource("presal").setData(feat(C.PRESAL_POLY,{n:"Formações de Shale"}));\n          const c0=[-99.5,32.5];\n          if(c0&&isFinite(c0[0])&&isFinite(c0[1]))map.getSource("presallab").setData(feat(pt(c0),{n:"Formações de Shale"}));');
m=rep(m,'.filter(d=>d[0]!=="Brasil")','.filter(d=>d[0]!=="Estados Unidos")');
m=rep(m,'map.getSource("ctrlab").setData(feat({type:"Point",coordinates:[-52,-12]},{n:"Brasil"}));',
  'map.getSource("ctrlab").setData(feat({type:"Point",coordinates:[-98,39.5]},{n:"Estados Unidos"}));');
m=rep(m,'center:[-52,-14]','center:[-98,39]');
fs.writeFileSync(O+'ml.js',keys(m));

// ---------------- 4. modo_simples.js, modo_simples.css, boas_vindas.js, dados.html ----------------
let ms=rd(B,'modo_simples.js');
ms=rep(ms,/var ORDEM_ANTIGA=\{[\s\S]*?\n \};/,'var ORDEM_ANTIGA={};');
fs.writeFileSync(O+'modo_simples.js',keys(ms));

let msc=rd(B,'modo_simples.css');
msc=rep(msc,'#C9A227','#2563eb');
fs.writeFileSync(O+'modo_simples.css',keys(msc));

let bv=rd(B,'boas_vindas.js');
bv=rep(bv,'Atlas Geopolítico do Brasil (desktop e celular)','Atlas Geopolítico dos Estados Unidos (desktop e celular)');
bv=rep(bv,/var TXT_D=\[[\s\S]*?\];\n  var TXT_M=\[[\s\S]*?\];\n/,
 `var TXT_D=[["Estudar","Oito capítulos cronológicos e quatro trilhas temáticas. Em cada parada, o mapa e o gráfico destacam apenas o essencial."],
   ["Explorar","O painel completo: 12 bacias, formações de shale, campos (como Permian, Marcellus e Prudhoe Bay), dutos, terminais de GNL e comércio."],
   ["Linha do tempo","Na base da tela, de 1859 a hoje: eras, presidentes e regimes regulatórios (da Regra da Captura à Revolução Shale). Use ← e → para avançar."],
   ["Gráfico e fontes","Produção, Brent, preços de gás (Henry Hub, TTF, JKM), bacias, comércio, empresas, fluxos e mundo. O botão Fontes abre as notas e a tabela anual."]];
  var TXT_M=[["Linha do tempo","Arraste o ano ou use ‹ e › para pular de marco em marco, de 1859 a hoje."],
   ["Mapa ou gráfico","Alterne no alto. Petróleo em kbpd, gás em Mm³/d."],
   ["Toque nas marcas","Campos, dutos, terminais de GNL e países abrem uma ficha com o texto e as fontes."]];\n`);
bv=rep(bv,'.rotate([52,14,0])','.rotate([98,-39,0])');
bv=rep(bv,'return String(f.id)==="076"||(f.properties&&f.properties.n==="Brazil");','return String(f.id)==="840"||(f.properties&&f.properties.n==="United States of America");');
bv=rep(bv,'GEOPOLÍTICA DA ENERGIA · BRASIL','GEOPOLÍTICA DA ENERGIA · ESTADOS UNIDOS');
bv=rep(bv,'<h2 id="bvT">Atlas Geopolítico do Brasil</h2>','<h2 id="bvT">Atlas Geopolítico dos Estados Unidos</h2>');
bv=rep(bv,/'<p class="bv-sub">'\+\(MOB\?[^\n]*\+'<\/p>'\+/,
  `'<p class="bv-sub">'+(MOB?"A história do petróleo, gás e energia nos Estados Unidos, de 1859 a hoje.":"A história do petróleo e gás nos Estados Unidos no mapa, de 1859 a hoje.")+'</p>'+`);
bv=rep(bv,'Mapa: Natural Earth. Bacias, campos e dutos: ANP, EPE, Petrobras e Energy Institute.','Mapa: Natural Earth. Bacias, campos e dutos: EIA, Texas RRC, FERC e Energy Institute.');
bv=rep(bv,'C.getYear()<1953&&gt','C.getYear()<1900&&gt');
fs.writeFileSync(O+'boas_vindas.js',keys(bv));

let dd=rd(B,'dados.html');
dd=rep(dd,'<title>Dados do atlas — Atlas Geopolítico do Brasil</title>','<title>Dados do atlas — Atlas Geopolítico dos Estados Unidos</title>');
dd=rep(dd,'<h1>Dados do atlas, ano a ano · Brasil</h1>','<h1>Dados do atlas, ano a ano · Estados Unidos</h1>');
dd=rep(dd,'<span><sup>ANP</sup> fonte</span>','<span><sup>EIA</sup> fonte</span>');
dd=rep(dd,'TABS.push({id:"nac",t:"Séries nacionais",y0:1858,y1:2026,showSup:true,\n d:"Totais nacionais do Brasil usados nos gráficos de linha e no comércio exterior. Petróleo em kbpd e gás natural em Mm³/d (as séries de produção já são guardadas nessas unidades; exportações e fluxos de gás vêm em bcm/ano e são convertidos × 1000/365). Preços internacionais (Brent, gás Europa/TTF, JKM) em dólares; taxa de câmbio em R$/US$ (Banco Central do Brasil; períodos anteriores a 1994 convertidos/indicados conforme fontes.js).",\n cols:()=>{\n  const oilD=typeof OIL!=="undefined"?OIL:{},gasD=typeof GAS!=="undefined"?GAS:{},toD=typeof TTOT!=="undefined"&&TTOT.o?TTOT.o:{},tgD=typeof TTOT!=="undefined"&&TTOT.g?TTOT.g:{};\n  const prD=typeof PRICE!=="undefined"?PRICE:{},gpD=typeof GASP!=="undefined"?GASP:{eu:{},jkm:{}},fxD=typeof FX!=="undefined"?FX:{};\n  return [\n   dictCol("oil","Petróleo, Brasil","kbpd",oilD,1,"OIL",{raw:"kbpd"}),\n   dictCol("gas","Gás, Brasil","Mm³/d",gasD,1,"GAS",{raw:"Mm³/d"}),\n   dictCol("eo","Exportação de petróleo e derivados","kbpd",toD,1,"TTOTO",{raw:"kbpd"}),\n   dictCol("eg","Exportação de gás","Mm³/d",tgD,KG,"TTOTG",{raw:"bcm/ano"}),\n   {id:"br",label:"Petróleo, preço (Brent emendado)",unit:"US$/barril",src:y=>sAt("PRICE",y),get:y=>prD[y]!=null?{v:prD[y],a:true,raw:prD[y]+" US$/bbl"}:null},\n   {id:"eu",label:"Gás Europa (fronteira alemã até 2015; TTF depois)",unit:"US$/MMBtu",src:y=>sAt("GASEU",y),get:y=>gpD.eu&&gpD.eu[y]!=null?{v:gpD.eu[y],a:true,raw:gpD.eu[y]+" US$/MMBtu"}:null},\n   {id:"jkm",label:"JKM, GNL Ásia",unit:"US$/MMBtu",src:y=>sAt("JKM",y),get:y=>gpD.jkm&&gpD.jkm[y]!=null?{v:gpD.jkm[y],a:true,raw:gpD.jkm[y]+" US$/MMBtu"}:null},\n   {id:"fx",label:"Câmbio",unit:"R$/US$",src:y=>sAt("FX",y),get:y=>fxD[y]!=null?{v:fxD[y],a:true,raw:fxD[y]+" R$/US$"}:null}\n  ];\n }});',
  'TABS.push({id:"nac",t:"Séries nacionais",y0:1859,y1:2026,showSup:true,\n d:"Totais nacionais dos Estados Unidos usados nos gráficos de linha e no comércio exterior. Petróleo em kbpd e gás natural em Mm³/d (as séries de produção já são guardadas nessas unidades; exportações e fluxos de gás vêm em bcm/ano e são convertidos × 1000/365). Preços internacionais (Brent, Henry Hub, gás Europa/TTF e JKM) em dólares.",\n cols:()=>{\n  const oilD=typeof OIL!=="undefined"?OIL:{},gasD=typeof GAS!=="undefined"?GAS:{},toD=typeof TTOT!=="undefined"&&TTOT.o?TTOT.o:{},tgD=typeof TTOT!=="undefined"&&TTOT.g?TTOT.g:{};\n  const prD=typeof PRICE!=="undefined"?PRICE:{},gpD=typeof GASP!=="undefined"?GASP:{hh:{},eu:{},jkm:{}};\n  return [\n   dictCol("oil","Petróleo, EUA","kbpd",oilD,1,"OIL",{raw:"kbpd"}),\n   dictCol("gas","Gás, EUA","Mm³/d",gasD,1,"GAS",{raw:"Mm³/d"}),\n   dictCol("eo","Exportação de petróleo e derivados","kbpd",toD,1,"TTOTO",{raw:"kbpd"}),\n   dictCol("eg","Exportação de gás","Mm³/d",tgD,KG,"TTOTG",{raw:"bcm/ano"}),\n   {id:"br",label:"Petróleo, preço (Brent emendado)",unit:"US$/barril",src:y=>sAt("PRICE",y),get:y=>prD[y]!=null?{v:prD[y],a:true,raw:prD[y]+" US$/bbl"}:null},\n   {id:"hh",label:"Henry Hub (EUA)",unit:"US$/MMBtu",src:y=>sAt("GASHH",y),get:y=>gpD.hh&&gpD.hh[y]!=null?{v:gpD.hh[y],a:true,raw:gpD.hh[y]+" US$/MMBtu"}:null},\n   {id:"eu",label:"Gás Europa (fronteira alemã até 2015; TTF depois)",unit:"US$/MMBtu",src:y=>sAt("GASEU",y),get:y=>gpD.eu&&gpD.eu[y]!=null?{v:gpD.eu[y],a:true,raw:gpD.eu[y]+" US$/MMBtu"}:null},\n   {id:"jkm",label:"JKM, GNL Ásia",unit:"US$/MMBtu",src:y=>sAt("JKM",y),get:y=>gpD.jkm&&gpD.jkm[y]!=null?{v:gpD.jkm[y],a:true,raw:gpD.jkm[y]+" US$/MMBtu"}:null}\n  ];\n }});');
dd=rep(dd,'Produção de cada campo brasileiro como o atlas mostra no mapa e nas fichas (${unit}). Valores interpolados entre anos de referência a partir da ANP, Petrobras e relatórios das operadoras;',
  'Produção de cada campo americano como o atlas mostra no mapa e nas fichas (${unit}). Valores interpolados entre anos de referência a partir da EIA, Texas RRC, BOEM e relatórios das operadoras;');
dd=rep(dd,'src:y=>sAt("FLD",y)||{k:"ANP",t:"est"}','src:y=>sAt("FLD",y)||{k:"EIA",t:"est"}');
dd=rep(dd,'Total do Brasil (série nacional)','Total dos EUA (série nacional)');
dd=rep(dd,'Campos / Brasil','Campos / EUA');
dd=rep(dd,'fieldTab("fo","Campos de petróleo","oil","kbpd",1939);\nfieldTab("fg","Campos de gás","gas","Mm³/d",1941);',
  'fieldTab("fo","Campos de petróleo","oil","kbpd",1859);\nfieldTab("fg","Campos de gás","gas","Mm³/d",1882);');
dd=rep(dd,'Produção por bacia sedimentar brasileira (${unit}), baseada em boletins da ANP e relatórios operacionais.',
  'Produção por bacia sedimentar americana (${unit}). Desde 2007 (antes disso em alguns casos) as bacias principais seguem a EIA: regiões do Drilling Productivity Report, série que termina em jun/2024 (2024 = média jan–jun), e produção por estado ou área até 2025 para Golfo federal, North Slope (petróleo) e Califórnia. Fort Worth, East Texas / Gulf Coast, o gás do North Slope e os anos antigos continuam estimados (≈). Nada é reescalado. ${f==="o"?"Por que a soma fica bem abaixo do total: o total do Energy Institute inclui condensado e líquidos de gás natural (LGN), a EIA por bacia mede petróleo bruto, e há produção fora dos recortes (sobretudo nos de Anadarko e DJ/Niobrara, mais estreitos que as bacias).":"Por que a soma passa do total desde cerca de 2020: a EIA mede o gás bruto na cabeça do poço (antes de reinjeção, queima, perdas e extração de líquidos) e o total do país é o gás comercializado (Energy Institute)."}');
dd=rep(dd,'src:y=>sAt(f==="g"?"BASG":"BAS",y)||{k:"ANP",t:"est"}','src:y=>sAt("BAS:"+f+":"+b,y)||sAt("BAS",y)||{k:"EIA",t:"est"}');
dd=rep(dd,'src:y=>sAt("BAS",y)||{k:"ANP",t:"est"}','src:y=>sAt("BAS",y)||{k:"EIA",t:"est"}');
dd=rep(dd,'Total do Brasil','Total dos EUA',true);
dd=rep(dd,'basTab("bo","Bacias, petróleo","o","kbpd",1939);\nbasTab("bg","Bacias, gás","g","Mm³/d",1941);',
  'basTab("bo","Bacias, petróleo","o","kbpd",1859);\nbasTab("bg","Bacias, gás","g","Mm³/d",1900);');
dd=rep(dd,'TABS.push({id:"emp",t:"Empresas",y0:1939,y1:2026,\n d:"Petróleo e condensado por empresa operadora no Brasil:',
  'TABS.push({id:"emp",t:"Empresas",y0:1859,y1:2026,\n d:"Petróleo e condensado por empresa operadora nos EUA:');
dd=rep(dd,'src:y=>sAt("COMP",y)||{k:"ANP",t:"est"}','src:y=>sAt("COMP",y)||{k:"EIA",t:"est"}');
dd=rep(dd,'Comércio exterior brasileiro por país parceiro','Comércio exterior dos Estados Unidos por país parceiro');
dd=rep(dd,'tradeTab("co","Comércio, petróleo (exp.)","o","e","kbpd",1990);\ntradeTab("coi","Comércio, petróleo (imp.)","o","i","kbpd",1953);\ntradeTab("cg","Comércio, gás (imp.)","g","i","Mm³/d",1999);',
  'tradeTab("co","Comércio, petróleo (exp.)","o","e","kbpd",1913);\ntradeTab("coi","Comércio, petróleo (imp.)","o","i","kbpd",1920);\ntradeTab("cge","Comércio, gás (exp.)","g","e","Mm³/d",1969);\ntradeTab("cgi","Comércio, gás (imp.)","g","i","Mm³/d",1960);');
dd=rep(dd,'TABS.push({id:"dut",t:"Dutos",y0:1960,y1:2026,','TABS.push({id:"dut",t:"Dutos",y0:1942,y1:2026,');
dd=rep(dd,'Comparação do Brasil com os maiores produtores mundiais','Comparação dos Estados Unidos com os maiores produtores mundiais');
dd=rep(dd,'   mk("br_o","Brasil · petróleo","Brasil","o","kbpd"),\n   mk("wd_o","Mundo · petróleo","Mundo","o","kbpd"),\n   {id:"pc_o",label:"Brasil / Mundo (petróleo)",unit:"%",sum:1,get:y=>{const b=wv("Brasil","o",y),w=wv("Mundo","o",y);return b!=null&&w?{v:100*b/w,a:true}:null;}},\n   mk("br_g","Brasil · gás","Brasil","g","Mm³/d"),\n   mk("wd_g","Mundo · gás","Mundo","g","Mm³/d"),\n   {id:"pc_g",label:"Brasil / Mundo (gás)",unit:"%",sum:1,get:y=>{const b=wv("Brasil","g",y),w=wv("Mundo","g",y);return b!=null&&w?{v:100*b/w,a:true}:null;}},\n   mk("us_o","EUA · petróleo","Estados Unidos","o","kbpd"),',
  '   mk("us_o","EUA · petróleo","Estados Unidos","o","kbpd"),\n   mk("wd_o","Mundo · petróleo","Mundo","o","kbpd"),\n   {id:"pc_o",label:"EUA / Mundo (petróleo)",unit:"%",sum:1,get:y=>{const b=wv("Estados Unidos","o",y),w=wv("Mundo","o",y);return b!=null&&w?{v:100*b/w,a:true}:null;}},\n   mk("us_g","EUA · gás","Estados Unidos","g","Mm³/d"),\n   mk("wd_g","Mundo · gás","Mundo","g","Mm³/d"),\n   {id:"pc_g",label:"EUA / Mundo (gás)",unit:"%",sum:1,get:y=>{const b=wv("Estados Unidos","g",y),w=wv("Mundo","g",y);return b!=null&&w?{v:100*b/w,a:true}:null;}},\n   mk("cn_o","China · petróleo","China","o","kbpd"),');
dd=rep(dd,'atlas_brasil_','atlas_eua_');
dd=rep(dd,'atlas-brasil-mobile','atlas-eua-mobile',true);
fs.writeFileSync(O+'dados.html',keys(dd));

// ---------------- 5. Mobile: public/atlas-eua-mobile/m.css ----------------
const mCss=`/* Paleta e detalhes específicos do Atlas Móvel dos Estados Unidos (base estrutural em /atlas-shared/mobile.css) */
:root{color-scheme:light dark;--verde:#1d4ed8;--amarelo:#2f6fd6;--azul:#0284c7;--cinza:#75787b;--acc:#1d4ed8;--bg:#ffffff;--ink:#111418;--mute:#5a6069;--line:#e4e7ec;--sea:#f8fafc;--land:#e5e8ee;--cbord:#6b727a;--br:#2f6fd638;--brEdge:#1d4ed8;--presal:#0e7490;--presalFill:#0891b224;--card:#fffffff2;--oil:#232629;--gas:#ffbf00;--gasEdge:#6b4c00;--gasTx:#8a6500;--chOil:#111418;--chGas:#f7b500;--chBrent:#2a6f97;--fx:#8a3ffc;--gHh:#0284c7;--gEu:#c2185b;--gJkm:#1565c0;--pn:#f4f5f7;--sk-flow:#a9a69f;}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--bg:#0e1320;--ink:#f1f3f7;--mute:#9fa7b4;--line:#2a3346;--sea:#0e1320;--land:#21293a;--cbord:#6f7a8f;--br:#2f6fd638;--brEdge:#60a5fa;--presal:#38bdf8;--presalFill:#0891b224;--card:#141a28f2;--oil:#e2e5ea;--gas:#ffd23f;--gasEdge:#1a1a1a;--gasTx:#ffd23f;--chOil:#f1f3f7;--chGas:#ffd23f;--chBrent:#6fb1d6;--verde:#60a5fa;--acc:#60a5fa;--fx:#be95ff;--gHh:#38bdf8;--gEu:#f06292;--gJkm:#64b5f6;--pn:#141a28;--sk-flow:#6c7388;}}
:root[data-theme=light]{color-scheme:light;--verde:#1d4ed8;--acc:#1d4ed8;--bg:#ffffff;--ink:#111418;--mute:#5a6069;--line:#e4e7ec;--sea:#f8fafc;--land:#e5e8ee;--cbord:#6b727a;--br:#2f6fd638;--brEdge:#1d4ed8;--presal:#0e7490;--presalFill:#0891b224;--card:#fffffff2;--oil:#232629;--gas:#ffbf00;--gasEdge:#6b4c00;--gasTx:#8a6500;--chOil:#111418;--chGas:#f7b500;--chBrent:#2a6f97;--fx:#8a3ffc;--gHh:#0284c7;--gEu:#c2185b;--gJkm:#1565c0;--pn:#f4f5f7;--sk-flow:#a9a69f;}
:root[data-theme=dark]{color-scheme:dark;--bg:#0e1320;--ink:#f1f3f7;--mute:#9fa7b4;--line:#2a3346;--sea:#0e1320;--land:#21293a;--cbord:#6f7a8f;--br:#2f6fd638;--brEdge:#60a5fa;--presal:#38bdf8;--presalFill:#0891b224;--card:#141a28f2;--oil:#e2e5ea;--gas:#ffd23f;--gasEdge:#1a1a1a;--gasTx:#ffd23f;--chOil:#f1f3f7;--chGas:#ffd23f;--chBrent:#6fb1d6;--verde:#60a5fa;--acc:#60a5fa;--fx:#be95ff;--gHh:#38bdf8;--gEu:#f06292;--gJkm:#64b5f6;--pn:#141a28;--sk-flow:#6c7388;}
.mps{display:inline-block;width:10px;height:7px;border:1.5px dashed var(--presal);background:var(--presalFill);border-radius:2px}
html #bv .bv-globe .br{fill:var(--br);stroke:var(--brEdge)}
`;
fs.writeFileSync(OM+'m.css',mCss);

// ---------------- 6. Mobile: public/atlas-eua-mobile/index.html ----------------
let mh=rd(BM,'index.html');
mh=rep(mh,'<title>Atlas Geopolítico do Brasil — celular</title>','<title>Atlas Geopolítico dos Estados Unidos — celular</title>');
mh=rep(mh,'<link rel="stylesheet" href="../atlas-brasil/tema.css?v=am1">','<link rel="stylesheet" href="../atlas-eua/tema.css?v=us1">');
mh=rep(mh,'<div class="ttl"><b>Atlas Geopolítico do Brasil</b><small id="era"></small></div>',
  '<div class="ttl"><b>Atlas Geopolítico dos Estados Unidos</b><small id="era"></small></div>');
mh=rep(mh,'<span id="legPresal"><i class="mps"></i>Pré-Sal</span>','<span id="legPresal"><i class="mps"></i>Shale</span>');
mh=rep(mh,'aria-label="Fluxos de bacias, rotas e destinos do Brasil"','aria-label="Fluxos de bacias, rotas e destinos dos Estados Unidos"');
mh=rep(mh,'<script>window.D="/atlas-brasil/";window.DS="../atlas-shared/";</script>','<script>window.D="/atlas-eua/";window.DS="../atlas-shared/";</script>');
mh=rep(mh,'/atlas-brasil/data.js?v=br20','/atlas-eua/data.js?v=us2');
mh=rep(mh,'/atlas-brasil/capitulos.js?v=br9','/atlas-eua/capitulos.js?v=us1');
mh=rep(mh,'/atlas-brasil/fotos.js?v=br7','/atlas-eua/fotos.js?v=us1');
mh=rep(mh,'/atlas-brasil/quadros.js?v=br2','/atlas-eua/quadros.js?v=us1');
mh=rep(mh,'<script src="m.js?v=sh3"></script>','<script src="m.js?v=us2"></script>');
mh=rep(mh,'/atlas-brasil/boas_vindas.js?v=br2','/atlas-eua/boas_vindas.js?v=us1');
fs.writeFileSync(OM+'index.html',mh);

// ---------------- 7. Mobile: public/atlas-eua-mobile/m.js ----------------
let mj=rd(BM,'m.js');
mj=rep(mj,'// Atlas móvel do Brasil: modo Explorar (mapa OU gráfico) + capítulos guiados.\n// Reusa os dados de /atlas-brasil/ (data.js, capitulos.js, fotos.js, quadros.js) e ativos compartilhados de /atlas-shared/.',
  '// Atlas móvel dos Estados Unidos: modo Explorar (mapa OU gráfico) + capítulos guiados.\n// Reusa os dados de /atlas-eua/ (data.js, capitulos.js, fotos.js, quadros.js) e ativos compartilhados de /atlas-shared/.');
mj=rep(mj,'const D=window.D||"/atlas-brasil/";','const D=window.D||"/atlas-eua/";');
mj=rep(mj,'const KO=20.08,KG=1000/365,YMIN=1858,YMAX=2026;','const KO=20.08,KG=1000/365,YMIN=1859,YMAX=2026;');
mj=rep(mj,'mBrYear','mEuaYear',true);
mj=rep(mj,'mBrView','mEuaView',true);
mj=rep(mj,'"/brasil"','"/eua"',true);
mj=rep(mj,'const BP=[[1858,0],[1938,.10],[1953,.22],[1974,.38],[1997,.60],[2006,.72],[2026,1]];',
  'const BP=[[1859,0],[1901,.12],[1930,.25],[1945,.35],[1970,.52],[1991,.67],[2008,.80],[2026,1]];');
mj=rep(mj,'[1858,1953,1974,1997,2026]','[1859,1911,1970,2008,2026]');
mj=rep(mj,'function fit(){const r=$("#mapv").getBoundingClientRect();W=r.width;H=r.height;if(!W||!G)return;\n proj.fitExtent([[14,56],[W-14,H-64]],G.br);',
  'const US_FIT={type:"Polygon",coordinates:[[[-126,24],[-66,24],[-66,50],[-126,50],[-126,24]]]};\nfunction fit(){const r=$("#mapv").getBoundingClientRect();W=r.width;H=r.height;if(!W||!G)return;\n proj.fitExtent([[14,56],[W-14,H-64]],US_FIT);');
mj=rep(mj,'async function initGeo(){\n const [r,st]=await Promise.all([\n  fetch(DS+"world_hi.json"),\n  fetch(D+"br_states.json").then(x=>x.ok?x.json():null).catch(()=>null)\n ]);\n if(!r.ok)throw new Error("world_hi.json HTTP "+r.status);\n const t=await r.json();\n const gs=t.objects.countries.geometries;\n G={t,land:topojson.merge(t,gs),br:topojson.merge(t,gs.filter(g=>String(g.id)==="076"||Number(g.id)===76)),\n  brStates:st&&st.objects&&st.objects.BRUF?topojson.mesh(st,st.objects.BRUF,(a,b)=>a!==b):null,',
  'async function initGeo(){\n const [r]=await Promise.all([fetch(DS+"world_hi.json")]);\n if(!r.ok)throw new Error("world_hi.json HTTP "+r.status);\n const t=await r.json();\n const gs=t.objects.countries.geometries;\n G={t,land:topojson.merge(t,gs),br:topojson.merge(t,gs.filter(g=>String(g.id)==="840"||Number(g.id)===840)),\n  brStates:null,');
mj=rep(mj,'const BR_LBL=[-53,-12];','const BR_LBL=[-98,39];');
mj=rep(mj,'const ps=YEAR>=2006?presalGeom():null;','const ps=YEAR>=2003?presalGeom():null;');
// rotas marítimas multi-ramo e cor de derivados (ref) no mobile
mj=rep(mj,' const ss=[];if(ON.pipe&&typeof SEA!=="undefined")for(const d of SEA){if(!d.L||Y<d.y||(d.y1!=null&&Y>d.y1))continue;if(d.t==="oil"?!ON.oil:!ON.gas)continue;ss.push(d);}\n const ssel=gSea.selectAll("g.sr").data(ss,d=>d.n).join(e=>{const g=e.append("g").attr("class","sr");g.append("path").attr("class","v").attr("fill","none").attr("stroke-linecap","round").attr("vector-effect","non-scaling-stroke");g.append("path").attr("class","hit").attr("fill","none").attr("stroke","transparent").attr("stroke-width",14).attr("vector-effect","non-scaling-stroke").on("click",(ev,d)=>{ev.stopPropagation();showSea(d);});return g;});\n ssel.each(function(d){const geo={type:"LineString",coordinates:d.L};\n  d3.select(this).select(".v").attr("d",path(geo)).attr("stroke",d.t==="oil"?"var(--oil)":"var(--gas)").attr("stroke-width",1.5).attr("stroke-dasharray","6 3 1.5 3").attr("opacity",.75).attr("vector-effect","non-scaling-stroke");\n  d3.select(this).select(".hit").attr("d",path(geo));});\n // dutos\n const ps=[];if(ON.pipe)for(const d of PIPES){const s=pipeStatus(d,YY);if(s==="hide")continue;if(d.t==="oil"?!ON.oil:!ON.gas)continue;ps.push({d,s});}\n const sel=gPipe.selectAll("g.pp").data(ps,x=>x.d.n).join(e=>{const g=e.append("g").attr("class","pp");g.append("path").attr("class","v").attr("fill","none").attr("stroke-linecap","round").attr("vector-effect","non-scaling-stroke");g.append("path").attr("class","hit").attr("fill","none").attr("stroke","transparent").attr("stroke-width",16).attr("vector-effect","non-scaling-stroke").on("click",(ev,x)=>{ev.stopPropagation();showPipe(x.d);});return g;});\n sel.each(function(x){const {d,s}=x;const geo={type:"MultiLineString",coordinates:pL(d,YY)};const f=flowAt(d,Math.min(YY,2026));const mx=d.t==="oil"?2000:300;const w=f?1.4+5*Math.min(1,f.v/mx):1.6;\n  d3.select(this).select(".v").attr("d",path(geo)).attr("stroke",d.t==="oil"?"var(--oil)":"var(--gas)").attr("stroke-width",s==="on"?w:1.4).attr("stroke-dasharray",s==="on"?null:"4 4").attr("opacity",s==="on"?.9:.55).attr("vector-effect","non-scaling-stroke");',
  ' const ss=[];if(ON.pipe&&typeof SEA!=="undefined")for(const d of SEA){if(!d.L||Y<d.y||(d.y1!=null&&Y>d.y1))continue;if(d.t==="gas"?!ON.gas:!ON.oil)continue;ss.push(d);}\n const ssel=gSea.selectAll("g.sr").data(ss,d=>d.n).join(e=>{const g=e.append("g").attr("class","sr");g.append("path").attr("class","v").attr("fill","none").attr("stroke-linecap","round").attr("vector-effect","non-scaling-stroke");g.append("path").attr("class","hit").attr("fill","none").attr("stroke","transparent").attr("stroke-width",14).attr("vector-effect","non-scaling-stroke").on("click",(ev,d)=>{ev.stopPropagation();showSea(d);});return g;});\n ssel.each(function(d){const multi=Array.isArray(d.L[0]&&d.L[0][0]);const geo=multi?{type:"MultiLineString",coordinates:d.L}:{type:"LineString",coordinates:d.L};\n  d3.select(this).select(".v").attr("d",path(geo)).attr("stroke",d.t==="ref"?"var(--ref)":d.t==="oil"?"var(--oil)":"var(--gas)").attr("stroke-width",1.6).attr("stroke-dasharray","6 3 1.5 3").attr("opacity",.78).attr("vector-effect","non-scaling-stroke");\n  d3.select(this).select(".hit").attr("d",path(geo));});\n // dutos\n const ps=[];if(ON.pipe)for(const d of PIPES){const s=pipeStatus(d,YY);if(s==="hide")continue;if(d.t==="gas"?!ON.gas:!ON.oil)continue;ps.push({d,s});}\n const sel=gPipe.selectAll("g.pp").data(ps,x=>x.d.n).join(e=>{const g=e.append("g").attr("class","pp");g.append("path").attr("class","v").attr("fill","none").attr("stroke-linecap","round").attr("vector-effect","non-scaling-stroke");g.append("path").attr("class","hit").attr("fill","none").attr("stroke","transparent").attr("stroke-width",16).attr("vector-effect","non-scaling-stroke").on("click",(ev,x)=>{ev.stopPropagation();showPipe(x.d);});return g;});\n sel.each(function(x){const {d,s}=x;const geo={type:"MultiLineString",coordinates:pL(d,YY)};const f=flowAt(d,Math.min(YY,2026));const mx=d.t==="oil"?2000:300;const w=f?1.4+5*Math.min(1,f.v/mx):1.6;\n  d3.select(this).select(".v").attr("d",path(geo)).attr("stroke",d.t==="ref"?"var(--ref)":d.t==="oil"?"var(--oil)":"var(--gas)").attr("stroke-width",s==="on"?w:1.4).attr("stroke-dasharray",s==="on"?null:"4 4").attr("opacity",s==="on"?.9:.55).attr("vector-effect","non-scaling-stroke");');
mj=rep(mj,'l[0]!=="Brasil"','l[0]!=="Estados Unidos"');
mj=rep(mj,'t:"BRASIL"','t:"ESTADOS UNIDOS"');
mj=rep(mj,/function showPresal\(\)\{[\s\S]*?\n\}/,
  'function showPresal(){\n openSheet(`<h3>Formações de Shale (Gás e Óleo)</h3><div class="sub">Principais plays não convencionais · EUA (desde 2003)</div><p>A combinação de <b>fraturamento hidráulico</b> (slickwater) e <b>perfuração horizontal</b> destravou formações de folhelho de baixíssima permeabilidade — como <b>Marcellus</b>, <b>Utica</b>, <b>Barnett</b>, <b>Haynesville</b>, <b>Eagle Ford</b>, <b>Bakken</b> e a <b>Bacia Permian</b>.</p><p>Desde meados dos anos 2000, o shale transformou os Estados Unidos no maior produtor mundial de petróleo e gás natural e no maior exportador global de GNL.</p>`);}');

// gráfico mobile
mj=rep(mj,'const DMIN=1939,DMAX=2026;// 1 Mtep/ano ≈ 11,63 TWh ÷ 36 TWh/bcm × 1000/365 ≈ 3,186 Mm³/d (fator do Energy Institute)\nlet FROM=1939,TO=2026;\nconst TG={o:true,g:true,p:false,fx:false,eu:true,jkm:false,net:false};',
  'const DMIN=1859,DMAX=2026;// 1 Mtep/ano ≈ 11,63 TWh ÷ 36 TWh/bcm × 1000/365 ≈ 3,186 Mm³/d (fator do Energy Institute)\nlet FROM=1900,TO=2026;\nconst TG={o:true,g:true,p:false,fx:false,hh:true,eu:true,jkm:false,net:false};');
mj=rep(mj,'const wBr=(k,y)=>{const b=wv("Brasil",k,y),w=wv("Mundo",k,y);return{b:b!=null&&w?b/w*100:null,w};};\nconst WHL=[["Estados Unidos","#2f6fd6"],["Arábia Saudita","#1b7f3b"],["Rússia","#d32f2f"],["Brasil","#e0a100"]];',
  'const wBr=(k,y)=>{const b=wv("Estados Unidos",k,y),w=wv("Mundo",k,y);return{b:b!=null&&w?b/w*100:null,w};};\nconst WHL=[["Estados Unidos","#2f6fd6"],["Arábia Saudita","#1b7f3b"],["Rússia","#d32f2f"],["China","#d97706"]];');
mj=rep(mj,/\/\/ produção por empresa \(Brasil\)\nconst CCOL=\{[\s\S]*?\n\};/,
  '// produção por empresa (Estados Unidos)\nconst CCOL={\n standard:"#1e3a8a",exxon:"#dc2626",chevron:"#0284c7",conocophillips:"#ea580c",\n oxy:"#0f766e",eog:"#2563eb",eqt:"#0891b2",expand:"#7c3aed",\n mitchell:"#059669",cheniere:"#0369a1",devon:"#4f46e5",diamondback:"#b45309",\n shell:"#f59e0b",bp:"#16a34a",texaco:"#b91c1c",venture:"#4338ca",outras:"#c9cdd1"\n};');
mj=rep(mj,' if(f==="o"&&typeof COMPPROD!=="undefined"&&Object.keys(COMPPROD).length){\n  const tv=interp(OIL,y),tot=tv?tv:0,M=new Map();\n  for(const k in COMPPROD){const v=cpAt(COMPPROD[k],y);if(v>0.05)M.set(k,v);}',
  ' const _cp=f==="o"?(typeof COMPPROD!=="undefined"?COMPPROD:null):(typeof COMPPRODG!=="undefined"?COMPPRODG:null);\n if(_cp&&Object.keys(_cp).length){\n  const tv=f==="o"?interp(OIL,y):interp(GAS,y),tot=tv?tv:0,M=new Map();\n  for(const k in _cp){const v=cpAt(_cp[k],y);if(v>0.05)M.set(k,v);}');
mj=rep(mj,'const BCOLS=["#008542","#d9a21a","#006298","#7570b3","#c96a1a","#76cdb2","#e7298a","#66a61e","#a6761d","#4fa8e8","#8d6e63"];\nconst BC=n=>{const i=BASINS.findIndex(b=>b.n===n);return BCOLS[(i<0?0:i)%BCOLS.length];};',
  'const BCOL={"Apalaches (Marcellus / Utica)":"#0284c7","Haynesville":"#0ea5e9","Permian (Midland / Delaware)":"#1d4ed8","Eagle Ford":"#2563eb","Fort Worth (Barnett)":"#3b82f6","East Texas / Gulf Coast":"#0369a1","Anadarko / Mid-Continent":"#6366f1","Williston (Bakken)":"#0f766e","Denver–Julesburg / Niobrara":"#14b8a6","Golfo do México (Offshore)":"#4338ca","North Slope (Alasca)":"#4f46e5","Califórnia (San Joaquin / LA)":"#7c3aed"};\nconst BCOLS=["#0284c7","#0ea5e9","#1d4ed8","#2563eb","#3b82f6","#0369a1","#6366f1","#0f766e","#14b8a6","#4338ca","#4f46e5","#7c3aed"];\nconst BC=n=>BCOL[n]||BCOLS[Math.max(0,BASINS.findIndex(b=>b.n===n))%BCOLS.length];');
mj=rep(mj,'const px=(CM==="w"||CM==="t")?[]:fuel==="o"?[["p",y=>interp(PRICE,y),"--chBrent",null],["fx",y=>interp(FX,y),"--fx","2 3"]].filter(s=>TG[s[0]]):fuel==="g"?[["eu",y=>interp(GASP.eu,y),"--gEu",null],["jkm",y=>interp(GASP.jkm,y),"--gJkm","6 3"]].filter(s=>TG[s[0]]):[["p",y=>interp(PRICE,y),"--chBrent",null],["fx",y=>interp(FX,y),"--fx","2 3"]].filter(s=>TG[s[0]]);',
  'const px=(CM==="w"||CM==="t")?[]:fuel==="g"?[["hh",y=>interp(GASP.hh,y),"--gHh",null],["eu",y=>interp(GASP.eu,y),"--gEu","4 2"],["jkm",y=>interp(GASP.jkm,y),"--gJkm","6 3"]].filter(s=>TG[s[0]]):[["p",y=>interp(PRICE,y),"--chBrent",null]].filter(s=>TG[s[0]]);');
mj=rep(mj,'const col0=PG?"var(--gEu)":`var(${s0[2]})`,lab0=PG?"US$/MMBtu":s0[0]==="fx"?"R$/US$":"US$/bbl";',
  'const col0=PG?"var(--gHh)":`var(${s0[2]})`,lab0=PG?"US$/MMBtu":"US$/bbl";');
mj=rep(mj,'g.append("path").attr("d",L2(y=>wBr(k,y).b)).attr("fill","none").attr("stroke","#e0a100").attr("stroke-width",3);\n   legend=[...WBL,["Brasil","#e0a100"]].map(([n,c])=>[c,n]);',
  'g.append("path").attr("d",L2(y=>wBr(k,y).b)).attr("fill","none").attr("stroke","#2f6fd6").attr("stroke-width",3);\n   legend=[...WBL,["Estados Unidos","#2f6fd6"]].map(([n,c])=>[c,n]);');
mj=rep(mj,'c==="Brasil"?3.2:2.4','c==="Estados Unidos"?3.2:2.4');
mj=rep(mj,'[[1953,"Petrobras (1953)"],[2006,"Pré-Sal (2006)"]]','[[1970,"Pico (1970)"],[2008,"Shale (2008)"]]');
mj=rep(mj,'if(YEAR<DMIN){el.innerHTML=`<b>${YEAR}</b>: o gráfico começa em ${DMIN} (Lobato). Use o mapa para os anos anteriores.`;return;}',
  'if(YEAR<DMIN){el.innerHTML=`<b>${YEAR}</b>: o gráfico começa em ${DMIN} (Poço Drake). Use o mapa para os anos anteriores.`;return;}');
mj=rep(mj,'if(TG.fx&&interp(FX,y)!=null)P.push(`<span class="x">câmbio <b>R$ ${fmtN(interp(FX,y))}</b>/US$</span>`);','');
mj=rep(mj,'[["Brasil",wBr(k,yw).b],...WBL','[["Estados Unidos",wBr(k,yw).b],...WBL');
mj=rep(mj,'const SRC={s:"<b>Séries.</b> Produção nacional: ANP (Anuário Estatístico e Boletim Mensal), Petrobras (relatórios históricos) e Energy Institute (Statistical Review 2026). Brent: Energy Institute. Câmbio (R$/US$ desde 1994): Banco Central do Brasil / FRED. Petróleo em kbpd (1 Mt/ano ≈ 20,08 kbpd); gás em Mm³/d (1 bcm/ano ≈ 2,74 Mm³/d).",\n b:"<b>Produção por bacia.</b> Estimativas (≈) interpoladas entre anos de referência a partir da ANP, relatórios da Petrobras e EPE (Santos, Campos, Espírito Santo, Recôncavo, Sergipe-Alagoas, Potiguar, Solimões, Parnaíba e fronteiras).",\n e:"<b>Produção por empresa.</b> No petróleo, produção operada/participação de referência no Brasil (ANP/Petrobras); no gás, soma dos campos do atlas pela operadora do ano. “Outras” completa o total nacional.",\n t:"<b>Comércio por país.</b> Exportações (acima do zero) e importações (abaixo), séries anuais interpoladas entre anos de referência (Comex Stat / MDIC, ANP e Petrobras); “Outros” = total da fonte oficial menos os países listados. Gás em Mm³/d.",\n f:"<b>Fluxos (Sankey).</b> Produção e exportação total: ANP, Energy Institute e Comex Stat; destino por país: dados do atlas; vazão por corredor: ANP/operadoras quando publicada, senão estimativa proporcional do atlas (≈). Bandeiras: flag-icons (MIT).",\n w:"<b>Produção mundial.</b> Energy Institute, <i>Statistical Review of World Energy</i>, via Our World in Data (até 2024; antes de 1965, The Shift Data Portal). Petróleo em kbpd (1 Mtep/ano ≈ 20,08 kbpd); gás convertido de Mtep para Mm³/d (1 Mtep/ano ≈ 3,19 Mm³/d). Blocos: OPEP com os membros de cada ano; OPEP+ = OPEP mais 10 sócios do acordo de dez/2016."};',
  'const SRC={s:"<b>Séries.</b> Produção nacional: EIA e Energy Institute (Statistical Review 2026). Brent: Energy Institute. Gás natural: Henry Hub (EIA), Europa (fronteira alemã/TTF) e JKM (Ásia). Petróleo em kbpd (1 Mt/ano ≈ 20,08 kbpd); gás em Mm³/d (1 bcm/ano ≈ 2,74 Mm³/d).",\n b:"<b>Produção por bacia.</b> Estimativas (≈) interpoladas para as 12 bacias e regiões produtoras dos Estados Unidos (Apalaches, Haynesville, Permian, Eagle Ford, Barnett, East Texas, Anadarko, Williston, DJ/Niobrara, Golfo do México, Alasca e Califórnia).",\n e:"<b>Produção por empresa.</b> Participação histórica e atual estimada por operadora nos EUA (Standard Oil, ExxonMobil, Chevron, ConocoPhillips, Occidental, EOG, EQT, Expand, Cheniere, Devon, Diamondback, Shell, BP, Texaco, Venture Global); “Outras” completa o total nacional.",\n t:"<b>Comércio por país.</b> Exportações (acima do zero) e importações (abaixo), séries anuais interpoladas a partir da EIA (petróleo bruto, derivados, GNL e gasodutos); “Outros” = total da fonte oficial menos os países listados. Gás em Mm³/d.",\n f:"<b>Fluxos (Sankey).</b> Produção e exportação total: EIA, Energy Institute e FERC; destino por país: dados do atlas; divisão por bacia e rota: estimativa proporcional calibrada (≈). Bandeiras: flag-icons (MIT).",\n w:"<b>Produção mundial.</b> Energy Institute, <i>Statistical Review of World Energy</i>, via Our World in Data (até 2024; antes de 1965, The Shift Data Portal). Petróleo em kbpd (1 Mtep/ano ≈ 20,08 kbpd); gás convertido de Mtep para Mm³/d (1 Mtep/ano ≈ 3,19 Mm³/d). Blocos: OPEP com os membros de cada ano; OPEP+ = OPEP mais 10 sócios do acordo de dez/2016."};');
mj=rep(mj,'/atlas-brasil/dados.html?from=mobile','/atlas-eua/dados.html?from=mobile');

// Sankey mobile (substitui bloco completo de fluxos)
mj=rep(mj,/\/\/ ---------- fluxos \(Sankey: bacias → rotas → destinos do Brasil\) ----------[\s\S]*?(?=\n\/\/ ---------- zoom)/,
`// ---------- fluxos (Sankey: bacias → rotas → destinos dos Estados Unidos) ----------
const SK_CL={us:"#2f6fd6",nam:"#0891b2",eu:"#7b6fe0",asia:"#d97706",latam:"#2e9e5b",oth:"#9aa0a6"};
const SK_CORDER=["us","nam","eu","asia","latam","oth"];
const SK_ASIA=new Set(["China","Índia","Japão","Coreia do Sul","Taiwan","Singapura"]);
const SK_NAM=new Set(["Canadá","México"]);
const SK_EU=new Set(["Países Baixos","Reino Unido","França","Espanha","Alemanha","Itália","Bélgica","Polônia","Turquia","Noruega"]);
const SK_LATAM=new Set(["Brasil","Chile","Argentina","Peru","Colômbia","Trinidad e Tobago","Guiana","Venezuela"]);
function skCls(n){
 if(n==="Estados Unidos")return "us";
 if(n==="Outros (sem detalhe)")return "oth";
 if(SK_NAM.has(n))return "nam";
 if(SK_EU.has(n))return "eu";
 if(SK_ASIA.has(n))return "asia";
 if(SK_LATAM.has(n))return "latam";
 return "oth";}
function skLegend(){
 return {us:"EUA (interno)",
  nam:"Canadá / México",
  eu:"Europa",
  asia:"Ásia",
  latam:"América Latina",
  oth:"Sem detalhe"};}
const SK_FLAG={"Estados Unidos":"us","Canadá":"ca","México":"mx","Arábia Saudita":"sa","Venezuela":"ve","Nigéria":"ng","Iraque":"iq","Kuwait":"kw","Colômbia":"co","Brasil":"br","China":"cn","Japão":"jp","Coreia do Sul":"kr","Índia":"in","Países Baixos":"nl","Reino Unido":"gb","França":"fr","Espanha":"es","Alemanha":"de","Itália":"it","Bélgica":"be","Polônia":"pl","Turquia":"tr","Taiwan":"tw","Singapura":"sg","Catar":"qa","Rússia":"ru","Noruega":"no","Angola":"ao","Argélia":"dz","Trinidad e Tobago":"tt","Guiana":"gy","Chile":"cl","Argentina":"ar","Peru":"pe","Emirados Árabes Unidos":"ae"};
const skFlagOf=n=>SK_FLAG[n]||(typeof FLAG_MAP!=="undefined"&&FLAG_MAP[n])||null;
function skIp(T,y){if(!T)return null;const ks=Object.keys(T).map(Number).sort((a,b)=>a-b);if(!ks.length||y<ks[0])return null;if(y>=ks[ks.length-1])return T[ks[ks.length-1]];
 for(let i=1;i<ks.length;i++)if(y<=ks[i]){const a=ks[i-1],b=ks[i];return T[a]+(T[b]-T[a])*(y-a)/(b-a);}return null;}
const skFlowOf=(name,y)=>{const f=FLOW[name];if(!f)return null;const v=skIp(f.p,y);return v==null?null:v*(f.u==="Mt"?KO:KG);};
const skSumFlow=(names,y)=>{let s=null;names.forEach(n=>{const v=skFlowOf(n,y);if(v!=null)s=(s||0)+v;});return s;};
function skProd(f,y){if(f==="o"){return skIp(OIL,y);}return skIp(GAS,y);}
const SK_B={
 ap:"Apalaches (Marcellus / Utica)",ha:"Haynesville",pe:"Permian (Midland / Delaware)",ef:"Eagle Ford",
 fw:"Fort Worth (Barnett)",et:"East Texas / Gulf Coast",an:"Anadarko / Mid-Continent",wi:"Williston (Bakken)",
 dj:"Denver–Julesburg / Niobrara",gm:"Golfo do México (Offshore)",ak:"North Slope (Alasca)",ca:"Califórnia (San Joaquin / LA)"
};
const SK_BORD=[SK_B.pe,SK_B.ap,SK_B.gm,SK_B.ef,SK_B.ha,SK_B.wi,SK_B.et,SK_B.an,SK_B.fw,SK_B.dj,SK_B.ak,SK_B.ca,"Outras bacias"];
const SK_ROUTES={
 o:[
  {id:"ex_gulf",sea:1,lab:"Exportação Golfo (WTI)",desc:"Terminais da Costa do Golfo (Corpus Christi, Houston, Beaumont, LOOP)",F:null,y0:1913,min:0.5,
   dst:{"Países Baixos":8,"Reino Unido":6,"Coreia do Sul":6,"Índia":5,"China":5,"Japão":4,"Espanha":4,"Alemanha":4,"Canadá":4,"México":3,"Singapura":3,"Taiwan":3,"França":3,"Itália":3,"Brasil":2},
   src:{[SK_B.pe]:9,[SK_B.ef]:6,[SK_B.gm]:4,[SK_B.et]:4,[SK_B.wi]:3,[SK_B.an]:2,[SK_B.dj]:2,[SK_B.ak]:1,[SK_B.ca]:1}}
 ],
 g:[
  {id:"ex_lng",sea:1,lab:"Exportação GNL (Golfo / Cove Point)",desc:"Terminais de GNL (Sabine Pass, Corpus Christi, Cameron, Freeport, Cove Point, Plaquemines)",
   F:y=>skSumFlow(["Henry Hub–Sabine Pass Feeder"],y),y0:1969,min:0.1,
   dst:{"Países Baixos":7,"Reino Unido":7,"França":7,"Espanha":6,"Alemanha":5,"Itália":4,"Polônia":3,"Bélgica":3,"Turquia":3,"Japão":7,"Coreia do Sul":7,"China":5,"Índia":5,"Taiwan":3,"Brasil":4,"Argentina":3,"Chile":3},
   src:{[SK_B.ha]:8,[SK_B.pe]:6,[SK_B.ap]:5,[SK_B.ef]:4,[SK_B.et]:4,[SK_B.fw]:2,[SK_B.an]:2}},
  {id:"ex_pipe",sea:0,lab:"Gasodutos para o México",desc:"Gasodutos transfronteiriços do Texas para o México e Canadá",
   F:y=>skSumFlow(["NET Mexico / Valley Crossing"],y),y0:1950,min:0.1,
   dst:{"México":10,"Canadá":6},
   src:{[SK_B.pe]:7,[SK_B.ef]:6,[SK_B.ha]:4,[SK_B.an]:3,[SK_B.ap]:2,[SK_B.dj]:2}}
 ]
};
const SK_ROUTE_ORDER={o:["int","ex_gulf"],g:["int","ex_lng","ex_pipe"]};
const SK_ROUTE_LAB={int:{o:"Refino e consumo interno",g:"Rede doméstica de gás / Henry Hub"}};
const SK_OIL_BASIN_SPLIT={
 [SK_B.pe]:{int:0.52,ex_gulf:0.48},[SK_B.ef]:{int:0.58,ex_gulf:0.42},[SK_B.gm]:{int:0.78,ex_gulf:0.22},
 [SK_B.et]:{int:0.80,ex_gulf:0.20},[SK_B.wi]:{int:0.82,ex_gulf:0.18},[SK_B.an]:{int:0.86,ex_gulf:0.14},
 [SK_B.dj]:{int:0.88,ex_gulf:0.12},[SK_B.ak]:{int:0.96,ex_gulf:0.04},[SK_B.ca]:{int:0.98,ex_gulf:0.02},
 [SK_B.ap]:{int:0.92,ex_gulf:0.08},[SK_B.fw]:{int:0.92,ex_gulf:0.08},[SK_B.ha]:{int:0.92,ex_gulf:0.08},
 "Outras bacias":{int:0.90,ex_gulf:0.10}
};
const SK_GAS_BASIN_SPLIT={
 [SK_B.ap]:{int:0.82,ex_lng:0.14,ex_pipe:0.04},[SK_B.ha]:{int:0.46,ex_lng:0.44,ex_pipe:0.10},
 [SK_B.pe]:{int:0.56,ex_lng:0.20,ex_pipe:0.24},[SK_B.ef]:{int:0.54,ex_lng:0.22,ex_pipe:0.24},
 [SK_B.fw]:{int:0.82,ex_lng:0.12,ex_pipe:0.06},[SK_B.et]:{int:0.70,ex_lng:0.22,ex_pipe:0.08},
 [SK_B.an]:{int:0.84,ex_lng:0.08,ex_pipe:0.08},[SK_B.wi]:{int:0.92,ex_lng:0.05,ex_pipe:0.03},
 [SK_B.dj]:{int:0.90,ex_lng:0.05,ex_pipe:0.05},[SK_B.gm]:{int:0.84,ex_lng:0.14,ex_pipe:0.02},
 [SK_B.ak]:{int:0.95,ex_lng:0.05,ex_pipe:0.00},[SK_B.ca]:{int:0.98,ex_lng:0.01,ex_pipe:0.01},
 "Outras bacias":{int:0.88,ex_lng:0.08,ex_pipe:0.04}
};
const SK_SHORT_LAB={
 "Refino e consumo interno":"Refino interno",
 "Exportação Golfo (WTI)":"Export. WTI",
 "Rede doméstica de gás / Henry Hub":"Rede / Henry Hub",
 "Exportação GNL (Golfo / Cove Point)":"Export. GNL",
 "Gasodutos para o México":"Dutos México/CA",
 "Estados Unidos (consumo interno)":"EUA (interno)"
};
const skTnorm=n=>n.replace(/\\s*\\(.*\\)\\s*$/,"").trim();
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
 const first=f==="o"?1859:1900;
 if(P==null||P<=0.01||y<first)return {empty:true,f,y,unit,msg:f==="o"?"Sem produção comercial registrada neste ano.":"Antes de 1900 não há produção comercial de gás registrada nesta série."};
 const tr=y>=1913?skTradeAt(y):null;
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

 const bas=BASINS.map(b=>b.n).filter(n=>BPROD[n]);
 const raw=n=>bAt(BPROD[n][f],Math.min(y,2026));
 let bv=bas.map(n=>[n,raw(n)]).filter(r=>r[1]>0.01);
 let sb=bv.reduce((a,r)=>a+r[1],0);
 if(sb>P){bv=bv.map(r=>[r[0],r[1]*P/sb]);sb=P;}
 if(P-sb>0.5)bv.push(["Outras bacias",P-sb]);
 if(!bv.length)bv=[["Outras bacias",P]];

 const routes=[];
 SK_ROUTES[f].forEach(r=>{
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
    const pipeSum=countries.filter(([n])=>SK_NAM.has(n)).reduce((a,[,v])=>a+v,0);
    return Math.max(1,pipeSum);
   }
   if(f==="g"&&r.id==="ex_lng"){
    const seaSum=countries.filter(([n])=>!SK_NAM.has(n)).reduce((a,[,v])=>a+v,0);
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
 if(D>0.05||!routes.length)mids.push({id:"int",lab:SK_ROUTE_LAB.int[f],v:D||P,routeIdx:-1,dom:true});
 routes.forEach((r,i)=>{if(Rt[i]>0.05)mids.push({id:r.id,lab:r.lab,desc:r.desc,v:Rt[i],routeIdx:i,F:r.F,known:r.F!=null&&f==="g"});});
 mids.sort((a,b)=>SK_ROUTE_ORDER[f].indexOf(a.id)-SK_ROUTE_ORDER[f].indexOf(b.id));

 const SP=f==="o"?SK_OIL_BASIN_SPLIT:SK_GAS_BASIN_SPLIT;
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
 const keepN=10,minShare=0.018;
 const idxs=countries.map((c,j)=>j).sort((a,b)=>countries[b][1]-countries[a][1]);
 const groups={};
 idxs.forEach((j,rank)=>{const [n,v]=countries[j];const c=skCls(n);
  if(n!=="Outros (sem detalhe)"&&(rank<keepN||v>=minShare*E)&&v>=0.05)dest.push({id:"d:"+n,lab:n,cls:c,items:[[n,v,j]],flag:skFlagOf(n)});
  else if(n==="Outros (sem detalhe)")dest.push({id:"d:oth",lab:"Outros (sem detalhe)",cls:"oth",items:[[n,v,j]],flag:null});
  else{(groups[c]=groups[c]||[]).push([n,v,j]);}});
 const GL={asia:"Outros da Ásia",nam:"Canadá / México",eu:"Outros da Europa",latam:"Outros da América Latina",us:"Outros",oth:"Outros"};
 Object.keys(groups).forEach(c=>{const it=groups[c];if(it.length===1){dest.push({id:"d:"+it[0][0],lab:it[0][0],cls:c,items:it,flag:skFlagOf(it[0][0])});}else dest.push({id:"d:g"+c,lab:GL[c]||"Outros",cls:c,items:it,flag:null,group:true});});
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
  return {f,y,unit,P:Pn,Pall:P,E,Ex,D,Dreal,dom,sea,nodes:N3,links:L3};}
 return {f,y,unit,P,Pall:P,E,Ex:E,D,Dreal,dom,sea,nodes,links};}
function skSummarize(M){
 if(!M||M.empty||!M.nodes)return M;
 const byC=[[],[],[]];M.nodes.forEach(n=>byC[n.col].push(n));
 const bKeep=new Set(byC[0].filter(n=>n.id!=="b:Outras bacias").sort((a,b)=>b.v-a.v).slice(0,4).map(n=>n.id));
 const rEx=byC[1].filter(n=>n.id!=="r:int").sort((a,b)=>b.v-a.v);
 const rKeep=new Set([...(byC[1].some(n=>n.id==="r:int")?["r:int"]:[]),...rEx.slice(0,4).map(n=>n.id)]);
 const dKeep=new Set();
 byC[2].forEach(n=>{if(n.id==="d:Estados Unidos")dKeep.add(n.id);});
 byC[2].filter(n=>n.id!=="d:Estados Unidos"&&n.id!=="d:oth"&&!n.id.startsWith("d:g")).sort((a,b)=>b.v-a.v).slice(0,4).forEach(n=>dKeep.add(n.id));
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
  if(curL)curL.v+=l.v;else lMap.set(k,{s,t,v:l.v,k:l.k,cls:t==="d:out"?"oth":l.cls});});
 return Object.assign({},M,{nodes,links:[...lMap.values()],summarized:true});}
function skLayout(M,W,H,fixedMax){
 const cols=[[],[],[]];
 const ordB=n=>{if(n.id==="b:Outras"||n.lab==="Outras bacias")return 999;const i=SK_BORD.indexOf(n.lab);return i<0?99:i;};
 M.nodes.forEach(n=>cols[n.col].push(n));
 cols[0].sort((a,b)=>ordB(a)-ordB(b));
 cols[1].sort((a,b)=>{if(a.id==="r:out")return 1;if(b.id==="r:out")return -1;const o=SK_ROUTE_ORDER[M.f];return o.indexOf(a.id.slice(2))-o.indexOf(b.id.slice(2));});
 cols[2].sort((a,b)=>{
  if(a.id==="d:Estados Unidos")return -1;if(b.id==="d:Estados Unidos")return 1;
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
 const xs=[pad,Math.round(W*(W<440?0.48:0.44)),W-pad-NODE_W];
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
function skFixedMax(){if(!SK_FIXED)return null;let m=0;const a=CFUEL==="o"?1859:1900;for(let y=a;y<=2026;y++){const p=skProd(CFUEL,y);if(p&&p>m)m=p;}return m;}
function skOpenNodeSheet(id){
 if(!SK_CUR||!SK_CUR.nodes[id]||!SK_MODEL)return;
 const g=SK_CUR.nodes[id],n=g.node,u=SK_MODEL.unit,yShow=Math.min(YEAR,2026);
 let extra="";
 if(n.desc)extra+=\`<p>\${esc(n.desc)}</p>\`;
 if(n.col===1&&n.known&&n.F!=null)extra+=\`<p>Capacidade/vazão de referência: <b>≈ \${skFmt(n.F)} \${u}</b></p>\`;
 if(n.items&&n.items.length>1){
  extra+=\`<b style="font-size:13px">Composição</b><ul>\`+n.items.slice().sort((a,b)=>b[1]-a[1]).map(r=>\`<li>\${esc(r[0])}: ≈ <b>\${skFmt(r[1])}</b> \${u}</li>\`).join("")+\`</ul>\`;
 }else{
  const inL=Object.values(SK_CUR.links).filter(l=>l.t===id).sort((a,b)=>b.v-a.v);
  const outL=Object.values(SK_CUR.links).filter(l=>l.s===id).sort((a,b)=>b.v-a.v);
  if(inL.length)extra+=\`<b style="font-size:13px">Origens</b><ul>\`+inL.map(l=>\`<li>\${esc(SK_CUR.nodes[l.s]?.node.lab||"")}: ≈ <b>\${skFmt(l.v)}</b> \${u}</li>\`).join("")+\`</ul>\`;
  if(outL.length)extra+=\`<b style="font-size:13px">Destinos</b><ul>\`+outL.map(l=>\`<li>\${esc(SK_CUR.nodes[l.t]?.node.lab||"")}: ≈ <b>\${skFmt(l.v)}</b> \${u}</li>\`).join("")+\`</ul>\`;
 }
 openSheet(\`<h3>\${esc(n.lab)}</h3><div class="sub">\${CFUEL==="o"?"Petróleo":"Gás"} · \${yShow}</div><div class="big \${CFUEL==="o"?"o":"g"}">≈ \${skFmt(g.v)} \${u}</div>\${extra}\`);}
function skReadout(){
 const el=$("#readout");if(!el)return;
 const M=SK_MODEL;if(!M){el.innerHTML="";return;}
 const yShow=Math.min(YEAR,2026);
 if(M.empty){el.innerHTML=\`<b>\${YEAR}</b> · \${esc(M.msg)}\`;return;}
 const u=M.unit;
 if(SK_SEL&&SK_CUR){
  if(SK_SEL.nodeId&&SK_CUR.nodes[SK_SEL.nodeId]){
   const g=SK_CUR.nodes[SK_SEL.nodeId];
   el.innerHTML=\`<b>\${yShow}</b> · \${esc(g.node.lab)}: <b>≈ \${skFmt(g.v)}</b> \${u} <button type="button" class="sk-det" data-sk-detail="\${esc(SK_SEL.nodeId)}">Detalhes</button>\`;
   return;}
  if(SK_SEL.linkKey&&SK_CUR.links[SK_SEL.linkKey]){
   const g=SK_CUR.links[SK_SEL.linkKey],a=SK_CUR.nodes[g.s],b=SK_CUR.nodes[g.t];
   el.innerHTML=\`<b>\${yShow}</b> · \${esc(a?a.node.lab:"")} → \${esc(b?b.node.lab:"")}: <b>≈ \${skFmt(g.v)}</b> \${u}\`;
   return;}
  if(SK_SEL.cls){
   const L=skLegend();
   const tot=Object.values(SK_CUR.nodes).filter(g=>g.node.col===2&&g.node.cls===SK_SEL.cls).reduce((s,g)=>s+g.v,0);
   el.innerHTML=\`<b>\${yShow}</b> · \${esc(L[SK_SEL.cls]||"")}: <b>≈ \${skFmt(tot)}</b> \${u}\`;
   return;}}
 const parts=[\`produção <b>≈ \${skFmt(M.Pall)}</b> \${u}\`];
 if(M.E>0.5)parts.push(\`exportação <b>≈ \${skFmt(M.E)}</b>\`);
 if(M.Dreal>0.5)parts.push(\`interno <b>≈ \${skFmt(M.Dreal)}</b>\`);
 el.innerHTML=\`<b>\${yShow}</b> · \${parts.join(" · ")}\`;}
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
  let tx,anchor;if(n.col===0){tx=g.x+g.w+5;anchor="start";}else if(n.col===1){tx=g.x-5;anchor="end";}else{tx=g.x-(n.flag?22:5);anchor="end";}
  e.lab.setAttribute("x",tx);e.lab.setAttribute("y",g.ly+3.5);e.lab.setAttribute("text-anchor",anchor);e.lab.setAttribute("opacity",g.op==null?1:g.op);
  const rawLab=SK_SHORT_LAB[n.lab]||n.lab;
  const maxLen=SK_SIZE.w<420?(n.col===1?13:12):16;const labTxt=rawLab.length>maxLen?rawLab.slice(0,maxLen-1)+"…":rawLab;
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
  e.setAttribute("stroke",g.kind==="bm"?"var(--sk-flow)":SK_CL[g.cls||"us"]);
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
 let M=skBuild(CFUEL,Math.min(YEAR,2026),SK_DOM,SK_SEA);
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
 const L=skLegend(),present=new Set(M.nodes.filter(n=>n.col===2).map(n=>n.cls));
 $("#lg").innerHTML=SK_CORDER.filter(c=>present.has(c)).map(c=>\`<button type="button" class="sk-chip\${SK_SEL&&SK_SEL.cls===c?" on":""}" data-c="\${c}"><i style="background:\${SK_CL[c]}"></i>\${esc(L[c])}</button>\`).join("");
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
 if(VIEW==="chart")closeSheet();});`);

mj=rep(mj,'if(CM==="s")h+=tg("o","Prod. petróleo","oil")+tg("g","Prod. gás","gas")+tg("p","Brent")+tg("fx","Câmbio");',
  'if(CM==="s")h+=tg("o","Prod. petróleo","oil")+tg("g","Prod. gás","gas")+tg("p","Brent");');
mj=rep(mj,'else if(CFUEL==="o")h+=tg("p","Brent")+tg("fx","Câmbio");\n else h+=tg("eu","Gás UE")+tg("jkm","GNL Ásia");',
  'else if(CFUEL==="o")h+=tg("p","Brent");\n else h+=tg("hh","Henry Hub")+tg("eu","Gás UE")+tg("jkm","GNL Ásia");');
mj=rep(mj,'const step=YEAR<1938?5:1;','const step=YEAR<1900?5:1;');
mj=rep(mj,'return `<div class="capobs"><b>${esc(rot)}:</b> ${md(txt)}</div>`;})();',
  'return `<div class="capobs"><b>${esc(rot)}:</b> ${md(txt)}</div>`;})()+(()=>{const r=st.ref||[];if(!r.length&&!st.fn)return"";return `<div class="capobs"><b>Para ler mais</b>${r.map(z=>`<div><i>${esc(z.b)}</i>, cap. ${esc(z.c)}: ${esc(z.n)}${z.v?"":" (contexto)"}</div>`).join("")}${st.fn?`<div style="opacity:.8;margin-top:4px">Fontes complementares: ${esc(st.fn)}</div>`:""}</div>`;})();');
fs.writeFileSync(OM+'m.js',mj);

console.log('não encontrados:',misses);
if(misses.length){
 console.error('ERRO: substituições não encontradas:',misses);
 process.exit(1);
}
