#!/usr/bin/env node
// Consulta a API do Wikimedia Commons (action=query&list=search + prop=imageinfo)
// para todas as 72 paradas de scripts/eua-build/contract.json e gera public/atlas-eua/fotos.js.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const CONTRACT_PATH = path.join(ROOT, "scripts/eua-build/contract.json");
const OUT_PATH = path.join(ROOT, "public/atlas-eua/fotos.js");
const UA = "AtlasGeopoliticoEnergia/1.0 (https://www.timelinedopetroleo.com.br; contact@timelinedopetroleo.com.br)";

const contract = JSON.parse(fs.readFileSync(CONTRACT_PATH, "utf8"));

// Todas as 72 chaves com consultas curadas no Wikimedia Commons e legenda em português
const SPECS = {
  // Capítulo 1
  "c1:Poço Drake inaugura a indústria na Pensilvânia": {
    queries: ["Drake Well Titusville", "Edwin Drake oil well Pennsylvania"],
    c: "O Poço Drake em Titusville (Pensilvânia), perfurado por Edwin Drake em 1859, marco inaugural da indústria petrolífera moderna",
  },
  "c1:Rockefeller e o império da Standard Oil": {
    queries: ["John D. Rockefeller 1885", "John D. Rockefeller portrait", "Standard Oil refinery Cleveland"],
    c: "John D. Rockefeller, fundador da Standard Oil, que consolidou o refino, o transporte ferroviário e os oleodutos nos EUA",
    fit: "cover",
    pos: "50% 20%",
  },
  "c1:Spindletop desloca o centro para o Texas": {
    queries: ["Spindletop Lucas gusher", "Spindletop Beaumont Texas oil"],
    c: "O jorro de Lucas em Spindletop (Beaumont, Texas, 1901), que inaugurou o ciclo texano e a era do combustível em larga escala",
  },
  "c1:Glenn Pool e o petróleo de Oklahoma": {
    queries: ["Glenn Pool oil Oklahoma", "Oklahoma oil derricks 1900s", "Tulsa oil derrick"],
    c: "Torre de perfuração no campo de Glenn Pool, em Oklahoma, que transformou Tulsa na 'capital mundial do petróleo' no início do século XX",
  },
  "c1:A Califórnia entra na era do combustível": {
    queries: ["Signal Hill oil derricks California", "Kern River oil field", "Los Angeles oil field 1900"],
    c: "Campos petrolíferos na Califórnia no início do século XX, base do abastecimento do Pacífico e da costa oeste americana",
  },
  "c1:Suprema Corte dissolve a Standard Oil": {
    queries: ["Standard Oil octopus Puck", "Standard Oil stock certificate", "Ida Tarbell Standard Oil"],
    c: "Charge política de 1904 retratando o poder monopolista da Standard Oil antes da decisão antitruste da Suprema Corte em 1911",
  },

  // Capítulo 2
  "c2:Automóveis, Sete Irmãs e o Permian nascente": {
    queries: ["Ford Model T assembly line", "Big Lake oil field Texas", "Permian Basin oil well 1920s"],
    c: "Linha de montagem do Ford Modelo T, cuja popularização multiplicou a demanda por gasolina e impulsionou novas bacias como o Permian",
  },
  "c2:East Texas e o colapso dos preços em 1930": {
    queries: ["Kilgore Texas oil derricks", "East Texas oil field", "Joinerville Texas oil"],
    c: "Floresta de torres de perfuração em Kilgore, no campo gigante de East Texas (1930), cujo excesso de oferta derrubou o preço do barril",
  },
  "c2:Texas Railroad Commission impõe cotas": {
    queries: ["Texas State Capitol Austin", "Texas oil field 1930s pumpjack", "Railroad Commission of Texas"],
    c: "Campo petrolífero no Texas na década de 1930; sob cotas da Texas Railroad Commission, o estado passou a regular o preço mundial do óleo",
  },
  "c2:Gasodutos pioneiros e o gás de Hugoton": {
    queries: ['"Natural gas pipeline" Texas', '"gas pipeline" construction Oklahoma', "Natural gas well Kansas"],
    c: "Construção de gasoduto de longa distância nos EUA, viabilizada pelos tubos soldados sem costura que ligaram o Meio-Continente às cidades",
  },
  "c2:Big Inch vence os submarinos na Guerra": {
    queries: ["Big Inch pipeline", "War Emergency Pipelines", "World War II oil pipeline construction"],
    c: "Construção dos oleodutos de emergência Big Inch e Little Big Inch na Segunda Guerra Mundial para levar petróleo do Texas ao Atlântico",
  },
  "c2:Pacto com Ibn Saud e o pós-guerra": {
    queries: ["Franklin D. Roosevelt Ibn Saud USS Quincy", "Roosevelt King Abdulaziz Quincy"],
    c: "Encontro entre o presidente Franklin D. Roosevelt e o rei Ibn Saud a bordo do USS Quincy (1945), marco da aliança energética EUA–Arábia Saudita",
  },

  // Capítulo 3
  "c3:Ship Shoal 32 abre a fronteira marítima": {
    queries: ["Offshore oil platform Gulf of Mexico", "Kerr-McGee offshore", "Ship Shoal Gulf of Mexico"],
    c: "Plataforma de petróleo no Golfo do México; a descoberta de Ship Shoal 32 (1947) inaugurou a produção offshore fora da vista da costa",
  },
  "c3:Malha transcontinental leva gás ao Nordeste": {
    queries: ["Natural gas compressor station", "El Paso Natural Gas", "Natural gas pipeline Texas"],
    c: "Infraestrutura de gasodutos interestaduais que levou gás natural do Golfo do México aos centros industriais e residenciais do Nordeste",
  },
  "c3:Prudhoe Bay revela gigante no Ártico": {
    queries: ["Prudhoe Bay oil field", "Prudhoe Bay Alaska pipeline"],
    c: "Instalações petrolíferas em Prudhoe Bay, no North Slope do Alasca, maior campo convencional descoberto nos Estados Unidos (1968)",
  },
  "c3:O pico histórico de 1970 e a aposta de Hubbert": {
    queries: ["Pumpjack West Texas", "Oil pumpjack Texas", "West Texas oil well"],
    c: "Bomba de extração (cavalo-mecânico) no Texas: em 1970, a produção convencional dos EUA atingiu o pico previsto por M. King Hubbert",
  },
  "c3:Fim do excesso ocioso e dependência externa": {
    queries: ['"oil tanker" Texas', '"oil tanker" Louisiana', '"Louisiana Offshore Oil Port"'],
    c: "Navio petroleiro em terminal de importação: sem capacidade ociosa no Texas, os EUA passaram a depender de óleo importado no início dos anos 1970",
  },
  "c3:Embargo de 1973 e choque nos postos": {
    queries: ["Gas station 1973 oil crisis", "Out of gas sign Portland NARA", "1973 oil embargo gasoline line"],
    c: "Posto de combustível nos Estados Unidos durante o embargo de 1973, quando filas e racionamento expuseram a vulnerabilidade energética",
  },

  // Capítulo 4
  "c4:Reserva Estratégica e veto às exportações": {
    queries: ["Strategic Petroleum Reserve", "Bryan Mound Strategic Petroleum Reserve", "Bayou Choctaw SPR"],
    c: "Instalações da Reserva Estratégica de Petróleo (SPR), criada em 1975 em cavernas de sal no Texas e Louisiana junto ao veto de exportações",
  },
  "c4:Oleoduto Trans-Alaska chega a Valdez": {
    queries: ["Trans-Alaska Pipeline System", "Trans Alaska Pipeline caribou", "Valdez Marine Terminal"],
    c: "O Oleoduto Trans-Alaska (TAPS), concluído em 1977 para escoar o petróleo de Prudhoe Bay até o porto livre de gelo de Valdez",
  },
  "c4:Desregulamentação e criação do WTI em Cushing": {
    queries: ['"Cushing" oil', '"oil storage" tank farm Texas', '"oil tanks" Oklahoma'],
    c: "Parques de tanques em Cushing (Oklahoma), ponto de entrega física do contrato futuro de petróleo West Texas Intermediate (WTI) criado em 1983",
  },
  "c4:Contracorrente de 1986 e fusões das majors": {
    queries: ["ExxonMobil Baytown refinery", "Chevron refinery California", "Oil refinery Texas night"],
    c: "Grande complexo petroquímico e de refino no Golfo do México: a queda dos preços em 1986 desencadeou cortes e megafusões entre as majors",
  },
  "c4:Henry Hub unifica o preço do gás": {
    queries: ['"natural gas" compressor station', '"Henry Hub"', "Natural gas pipeline valve"],
    c: "Estação de interconexão de gasodutos na Louisiana; o Henry Hub consolidou-se como referência de preço do gás natural na América do Norte",
  },
  "c4:Águas profundas renascem com Mars no Golfo": {
    queries: ["Mars tension leg platform", "Thunder Horse platform Gulf of Mexico", "Shell offshore platform Gulf of Mexico"],
    c: "Plataforma de águas profundas no Golfo do México (como Mars e Thunder Horse), que reergueram a produção marítima americana nos anos 1990",
  },

  // Capítulo 5
  "c5:Barnett Shale: a teimosia de George Mitchell": {
    queries: ['"drilling rig" Texas gas', '"natural gas" drilling rig', "Fort Worth oil gas drilling"],
    c: "Sonda de perfuração na região do Barnett Shale, no norte do Texas, onde George Mitchell insistiu por quase duas décadas no gás de folhelho",
  },
  "c5:Slickwater e perfuração horizontal destravam a rocha": {
    queries: ['"hydraulic fracturing" site', '"fracking" well pad', '"hydraulic fracturing" drilling'],
    c: "Operação de fraturamento hidráulico (fracking) combinada à perfuração horizontal, técnica que liberou o gás retido em folhelhos impermeáveis",
  },
  "c5:Marcellus transforma os Apalaches em potência": {
    queries: ["Marcellus Shale drilling rig Pennsylvania", "Marcellus Shale gas well", "Appalachian gas pipeline Pennsylvania"],
    c: "Poço e sonda na Formação Marcellus (Pensilvânia), que transformou os Apalaches na maior província produtora de gás natural dos EUA",
  },
  "c5:Haynesville e Fayetteville aceleram o gás": {
    queries: ["Haynesville Shale Louisiana", "Natural gas drilling rig Louisiana", "Arkansas Fayetteville gas well"],
    c: "Perfuração de gás de folhelho no sul dos EUA; bacias como Haynesville e Fayetteville multiplicaram rapidamente a oferta doméstica",
  },
  "c5:Henry Hub despenca e descola da Europa e Ásia": {
    queries: ['"compressor station" natural gas', '"gas pipeline" metering station', '"natural gas" storage facility'],
    c: "Estação de medição e compressão na malha gasífera americana: com a abundância do shale, o preço do Henry Hub despencou frente à Europa e Ásia",
  },
  "c5:Térmicas a gás substituem o carvão": {
    queries: ['"combined cycle" power plant United States', '"gas-fired power plant" USA', '"natural gas" power station Texas'],
    c: "Usina termelétrica de ciclo combinado a gás natural nos EUA; o gás barato acelerou a substituição do carvão na matriz elétrica",
  },

  // Capítulo 6
  "c6:Bakken leva um novo boom à Dakota do Norte": {
    queries: ["Bakken oil North Dakota", "Williston North Dakota pumpjack", "North Dakota oil well"],
    c: "Extração de tight oil na Formação Bakken (Dakota do Norte), primeiro grande polo não convencional voltado prioritariamente a petróleo líquido",
  },
  "c6:Eagle Ford une óleo, condensado e gás": {
    queries: ["Pumpjack Texas oil", "South Texas oil well", "Eagle Ford drilling"],
    c: "Unidade de bombeio no sul do Texas (Eagle Ford), cuja proximidade com as refinarias da costa do Golfo barateou o escoamento",
  },
  "c6:Permian ressuscita em Midland e Delaware": {
    queries: ["Permian Basin pumpjack Midland", "West Texas oil field Midland", "Delaware Basin oil well Texas"],
    c: "Cavalo-mecânico na Bacia Permian (Oeste do Texas), onde múltiplos horizontes empilhados ressuscitaram a maior bacia petrolífera americana",
  },
  "c6:Gargalos em Cushing e veto a Keystone XL": {
    queries: ["Keystone pipeline", "Keystone XL pipeline protest", "Oil pipeline construction North America"],
    c: "Obras e debate em torno do sistema Keystone; gargalos de dutos isolaram Cushing e o interior da América do Norte nos primeiros anos do shale",
  },
  "c6:OPEP tenta conter o shale na guerra de preços": {
    queries: ["Oil well drilling rig Texas", "Pumpjack Odessa Texas", "Drilling rig West Texas"],
    c: "Sonda no Oeste do Texas: após a decisão da OPEP de 2014 de manter a oferta elevada, o shale cortou custos e resistiu à queda de preços",
  },
  "c6:Congresso derruba o veto de 40 anos": {
    queries: ["United States Capitol dome", "Crude oil tanker Corpus Christi", "Oil export terminal Texas"],
    c: "Capitólio dos Estados Unidos em Washington: em dezembro de 2015, o Congresso revogou a proibição de exportar petróleo bruto vigente desde 1975",
  },

  // Capítulo 7
  "c7:Sabine Pass embarca o primeiro GNL do Lower 48": {
    queries: ["Sabine Pass LNG", "Sabine Pass terminal Louisiana", "LNG terminal Cheniere"],
    c: "Terminal de Sabine Pass (Louisiana), originalmente projetado para importar GNL e convertido na primeira planta exportadora do Lower 48 em 2016",
  },
  "c7:Canal do Panamá ampliado abre a Ásia": {
    queries: ["Panama Canal LNG carrier", "Panama Canal Neopanamax locks", "LNG tanker Panama Canal"],
    c: "As novas eclusas ampliadas do Canal do Panamá (2016), que permitiram a passagem de grandes metaneiros do Golfo dos EUA rumo à Ásia",
  },
  "c7:Corpus Christi e o corredor de saída do Permian": {
    queries: ["Port of Corpus Christi oil terminal", "Corpus Christi ship channel", "Corpus Christi LNG"],
    c: "Porto de Corpus Christi (Texas), principal ponto de escoamento de petróleo do Permian e de GNL rumo aos mercados transoceânicos",
  },
  "c7:Preços negativos em Waha e disciplina de capital": {
    queries: ["Gas flaring Permian Basin", "Natural gas flare Texas", "Permian Basin pipeline construction"],
    c: "Queima de gás associado no Oeste do Texas; antes da entrada de novos gasodutos, gargalos levaram os preços no hub de Waha a território negativo",
  },
  "c7:EUA tornam-se exportadores líquidos totais": {
    queries: ["Houston Ship Channel oil", "Houston Ship Channel refinery tankers", "Port of Houston oil terminal"],
    c: "Canal de Navegação de Houston: em 2019, os Estados Unidos tornaram-se exportadores líquidos totais de energia pela primeira vez desde 1952",
  },
  "c7:WTI negativo na pandemia e recuperação rápida": {
    queries: ['"oil storage" tanks Texas', '"oil terminal" Houston', '"tank farm" petroleum USA'],
    c: "Tanques de estocagem quase lotados em 2020: o choque da pandemia derrubou o contrato WTI a valores negativos em abril antes da retomada",
  },

  // Capítulo 8
  "c8:Guerra na Ucrânia faz do GNL dos EUA âncora da Europa": {
    queries: ["LNG-Terminal Wilhelmshaven", "LNG carrier Europe terminal", "FSRU LNG terminal"],
    c: "Navio metaneiro em terminal europeu: após 2022, o GNL norte-americano tornou-se peça central para substituir o gás russo canalizado",
  },
  "c8:Liberação histórica da SPR contém a disparada": {
    queries: ["United States Strategic Petroleum Reserve", "Strategic Petroleum Reserve West Hackberry", "Strategic Petroleum Reserve Big Hill"],
    c: "Unidade da Reserva Estratégica de Petróleo (SPR) na costa do Golfo, de onde os EUA liberaram 180 milhões de barris em 2022",
  },
  "c8:Megafusões consolidam o Permian e Haynesville": {
    queries: ["ExxonMobil campus Spring Texas", "ExxonMobil Houston", "Chevron refinery Texas"],
    c: "Consolidação corporativa no setor americano: megafusões recentes concentraram áreas contíguas de baixo custo no Permian e em Haynesville",
  },
  "c8:EUA atingem recorde absoluto de 13+ Mbpd de óleo": {
    queries: ["Oil pumpjack Permian Basin", "Oil field Midland Odessa", "Drilling rig West Texas"],
    c: "Campos no Oeste do Texas impulsionam os Estados Unidos ao recorde histórico acima de 13 milhões de barris por dia de petróleo bruto",
  },
  "c8:Liderança mundial em GNL e novos projetos no Golfo": {
    queries: ['"Freeport LNG"', '"Cameron LNG"', '"Sabine Pass" LNG'],
    c: "Planta de liquefação de gás natural na costa do Golfo; com Sabine Pass, Cameron, Freeport e novos projetos, os EUA lideram o GNL global",
  },
  "c8:Mountain Valley, Willow e os limites da transição": {
    queries: ['"Mountain Valley Pipeline"', '"National Petroleum Reserve" Alaska', "Alaska North Slope oil"],
    c: "Infraestrutura de dutos e projetos no Ártico (como Mountain Valley e Willow), no centro do debate entre segurança energética e transição climática",
  },

  // Trilha 1: shale-gas
  "shale-gas:O laboratório de Mitchell no Barnett Shale": {
    queries: ['"drilling rig" Texas gas', "Fort Worth oil gas drilling"],
    c: "Perfuração no Barnett Shale (bacia de Fort Worth), laboratório onde George Mitchell testou o fraturamento por quase vinte anos",
  },
  "shale-gas:A combinação fracking + perfuração horizontal": {
    queries: ['"hydraulic fracturing" site', '"fracking" well pad'],
    c: "Completação de poço horizontal com fraturamento hidráulico multiestágio e slickwater para destravar rochas de baixíssima permeabilidade",
  },
  "shale-gas:Marcellus e Utica reerguem os Apalaches": {
    queries: ["Marcellus Shale drilling rig Pennsylvania", "Utica Shale Ohio drilling"],
    c: "Sonda nos Apalaches: os folhelhos Marcellus e Utica converteram Pensilvânia, Virgínia Ocidental e Ohio no maior polo de gás dos EUA",
  },
  "shale-gas:Haynesville e o gás associado do Permian": {
    queries: ["Haynesville Shale Louisiana", "Gas flaring Permian Basin"],
    c: "Produção de gás no corredor Haynesville–Permian, alimentando diretamente a malha de liquefação da costa da Louisiana e do Texas",
  },
  "shale-gas:Henry Hub a 2 dólares e o fim do carvão": {
    queries: ['"combined cycle" power plant United States', '"natural gas" power station Texas'],
    c: "Termelétrica a gás de ciclo combinado: a queda do Henry Hub tornou o gás mais competitivo que o carvão na geração elétrica americana",
  },
  "shale-gas:De importadores a maiores exportadores de GNL": {
    queries: ["Sabine Pass LNG", '"Freeport LNG"'],
    c: "Terminal exportador de GNL no Golfo do México: a inversão de fluxo transformou antigos pontos de importação no maior polo de GNL do mundo",
  },

  // Trilha 2: permian-tight
  "permian-tight:Titusville e Spindletop inauguram a escala industrial": {
    queries: ["Drake Well Titusville", "Spindletop Lucas gusher"],
    c: "Da Pensilvânia (1859) ao Texas (1901): Titusville e Spindletop inauguraram a extração industrial em larga escala nos Estados Unidos",
  },
  "permian-tight:East Texas e a regulação da oferta": {
    queries: ["Kilgore Texas oil derricks", "East Texas oil field"],
    c: "Torres em Kilgore (East Texas): a superprodução dos anos 1930 levou às cotas estaduais da Texas Railroad Commission",
  },
  "permian-tight:Pico de 1970 e dependência crescente de importações": {
    queries: ["Oil pumpjack Texas", "Gas station 1973 oil crisis"],
    c: "Após atingir o pico histórico de 1970, o declínio convencional no Lower 48 ampliou a dependência americana de petróleo importado",
  },
  "permian-tight:Alasca e Golfo profundo apenas freiam a queda": {
    queries: ["Trans-Alaska Pipeline System", "Mars tension leg platform"],
    c: "O Oleoduto Trans-Alaska e as plataformas de águas profundas do Golfo do México amorteceram o declínio nacional entre 1977 e 2008",
  },
  "permian-tight:Bakken e Eagle Ford provam o tight oil": {
    queries: ["Bakken oil North Dakota", "Pumpjack Texas oil"],
    c: "Perfuração não convencional em Bakken e Eagle Ford, que adaptou a tecnologia do shale gas para produzir petróleo líquido em larga escala",
  },
  "permian-tight:Permian leva os EUA acima de qualquer rival": {
    queries: ["Permian Basin pumpjack Midland", "Oil pumpjack Permian Basin"],
    c: "A Bacia Permian (Midland e Delaware), motor do salto que colocou os Estados Unidos na liderança mundial da produção petrolífera",
  },

  // Trilha 3: mercados-dutos
  "mercados-dutos:Standard Oil e o poder sobre oleodutos e ferrovias": {
    queries: ["Standard Oil refinery Cleveland", "Oil tank cars railroad 1900"],
    c: "Transporte ferroviário e oleodutos pioneiros sob controle da Standard Oil, base logística de seu domínio até a cisão de 1911",
  },
  "mercados-dutos:Big Inch e Colonial ligam o Golfo ao Atlântico": {
    queries: ["Big Inch pipeline", "Colonial Pipeline USA"],
    c: "Construção dos grandes troncos de oleodutos entre a costa do Golfo e o Atlântico, consolidando o corredor energético Leste–Sul",
  },
  "mercados-dutos:Cushing torna-se o ponto de entrega do WTI": {
    queries: ['"Cushing" oil', '"oil storage" tank farm Texas'],
    c: "Parques de estocagem em Cushing (Oklahoma), entroncamento de oleodutos que ancora a entrega física e a formação de preço do WTI",
  },
  "mercados-dutos:Henry Hub e a desregulamentação dos gasodutos": {
    queries: ['"natural gas" compressor station', "Natural gas pipeline valve"],
    c: "Interconexão de gasodutos em Erath (Louisiana): sob acesso aberto regulado pela FERC, o Henry Hub tornou-se a referência do gás americano",
  },
  "mercados-dutos:Gargalos no Permian e novos dutos ao Golfo": {
    queries: ["Permian Basin pipeline construction", "Port of Corpus Christi oil terminal"],
    c: "Expansão de oleodutos e gasodutos de alta capacidade ligando o Oeste do Texas diretamente aos terminais de exportação no Golfo",
  },
  "mercados-dutos:Sabine Pass e Corpus Christi conectam ao mundo": {
    queries: ["Corpus Christi LNG", "Sabine Pass terminal Louisiana"],
    c: "Terminais exportadores no Texas e na Louisiana integrando os referenciais internos WTI e Henry Hub aos fluxos marítimos globais",
  },

  // Trilha 4: geopolitica-eua
  "geopolitica-eua:Segurança energética e o elo saudita no pós-guerra": {
    queries: ["Franklin D. Roosevelt Ibn Saud USS Quincy", "Roosevelt King Abdulaziz Quincy"],
    c: "Pacto energético entre Washington e Riad no pós-1945, pilar da segurança de abastecimento do bloco ocidental durante a Guerra Fria",
  },
  "geopolitica-eua:Embargo de 1973, veto de exportação e SPR": {
    queries: ["Out of gas sign Portland NARA", "United States Strategic Petroleum Reserve"],
    c: "Filas nos postos em 1973 e criação da Reserva Estratégica de Petróleo, resposta americana aos choques da OPEP",
  },
  "geopolitica-eua:Crises do Golfo Pérsico e dependência de 2005": {
    queries: ["Oil tanker Persian Gulf US Navy", "Crude oil tanker ship"],
    c: "Escolta e patrulha marítima no Golfo Pérsico: no auge das importações em meados dos anos 2000, a segurança energética guiava a política externa",
  },
  "geopolitica-eua:Fim do veto em 2015 muda a geopolítica": {
    queries: ["United States Capitol dome", "Crude oil tanker Corpus Christi"],
    c: "Revogação do veto às exportações de óleo bruto em 2015, permitindo que o petróleo leve americano chegasse diretamente à Europa e à Ásia",
  },
  "geopolitica-eua:Balança energética positiva e exportação de WTI": {
    queries: ["Houston Ship Channel oil", "Oil tanker terminal Gulf Coast"],
    c: "Com o saldo energético positivo a partir de 2019, o WTI produzido no Texas passou a integrar inclusive a cesta do Dated Brent europeu",
  },
  "geopolitica-eua:GNL americano substitui o gás russo na Europa": {
    queries: ["LNG-Terminal Wilhelmshaven", "LNG carrier Europe terminal"],
    c: "Desembarque de GNL norte-americano em terminais europeus, reconfigurando a segurança energética do Atlântico após 2022",
  },
};

const FALLBACK_QUERIES = [
  "Oil pumpjack Texas",
  "Oil refinery United States",
  "Natural gas pipeline USA",
  "Offshore oil platform Gulf of Mexico",
  "LNG carrier tanker",
  "Oil drilling rig USA",
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.status === 429 || res.status >= 500) {
      await sleep(1200 * (attempt + 1));
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return res.json();
  }
  throw new Error(`Retries exhausted for ${url}`);
}

function cleanHtml(s) {
  if (!s) return "";
  return String(s)
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatAuthor(raw) {
  let a = cleanHtml(raw);
  if (!a || /^unknown(\s+author)?$/i.test(a) || /^user:/i.test(a)) {
    return a && /^user:/i.test(a) ? a.replace(/^user:/i, "").trim() : "autor desconhecido";
  }
  if (a.length > 75) a = a.slice(0, 72).replace(/\s+\S*$/, "") + "…";
  return a || "autor desconhecido";
}

function formatLicense(raw) {
  const l = cleanHtml(raw);
  if (!l) return "Wikimedia Commons";
  if (/public\s*domain|pd-|cc0/i.test(l) && !/cc0/i.test(l)) return "domínio público";
  return l;
}

const BAD_EXT = /\.(svg|pdf|tiff?|webm|ogv|ogg|djvu|gif|webp|mid|wav|mp3|mp4|xcf)$/i;
const BAD_TITLE = /(logo|icon|flag[ _]of|seal[ _]of|map[ _]of|blank[ _]map|locator|coat[ _]of[ _]arms|diagram|chart|signature|commission[ _]of|rally|geograph\.org\.uk|annapurnas|strilkove|marmaraere|kwinana|russia[ _]to[ _]europe|rig[ _]count|storage[ _]inventory|spot[ _]price|eia[ _]map|president[ _]trump|fireflies|sulphur)/i;

const queryCache = new Map();

async function searchCommons(query) {
  if (queryCache.has(query)) return queryCache.get(query);
  const searchUrl =
    "https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srlimit=10&format=json&srsearch=" +
    encodeURIComponent(query);
  const sData = await fetchJson(searchUrl);
  const hits = (sData?.query?.search || [])
    .map((h) => h.title)
    .filter((t) => t && !BAD_EXT.test(t) && !BAD_TITLE.test(t));

  if (!hits.length) {
    queryCache.set(query, []);
    return [];
  }

  const infoUrl =
    "https://commons.wikimedia.org/w/api.php?action=query&prop=imageinfo&iiprop=url|extmetadata|size&iiurlwidth=960&format=json&titles=" +
    encodeURIComponent(hits.slice(0, 10).join("|"));
  const iData = await fetchJson(infoUrl);
  const pages = Object.values(iData?.query?.pages || {});

  // Preservar ordem de relevância da busca
  const pageByTitle = new Map(pages.map((p) => [p.title, p]));
  const results = [];
  for (const title of hits) {
    const p = pageByTitle.get(title);
    const ii = p?.imageinfo?.[0];
    if (!ii) continue;
    const f = ii.thumburl || ii.url;
    if (!f || BAD_EXT.test(f)) continue;
    if (ii.width && ii.width < 320) continue;
    if (ii.height && ii.height < 200) continue;
    const meta = ii.extmetadata || {};
    results.push({
      title,
      f,
      a: formatAuthor(meta.Artist?.value),
      l: formatLicense(meta.LicenseShortName?.value || meta.UsageTerms?.value),
      u: ii.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`,
    });
  }
  queryCache.set(query, results);
  await sleep(120);
  return results;
}

async function main() {
  // Coletar todas as 72 chaves na ordem exata do contrato
  const orderedKeys = [];
  for (const ch of contract.chapters) {
    for (const st of ch.stops) orderedKeys.push(`${ch.id}:${st}`);
  }
  for (const tr of contract.trails) {
    for (const st of tr.stops) orderedKeys.push(`${tr.id}:${st}`);
  }

  console.log(`Processando ${orderedKeys.length} paradas de contract.json...`);

  // Pré-carregar pool verificado de reserva para garantir 100% de cobertura
  const pool = [];
  for (const fq of FALLBACK_QUERIES) {
    try {
      const res = await searchCommons(fq);
      for (const item of res) {
        if (!pool.some((x) => x.u === item.u)) pool.push(item);
      }
    } catch (err) {
      console.warn(`Fallback query "${fq}" falhou:`, err.message);
    }
  }
  console.log(`Pool de reserva verificado com ${pool.length} imagens do Commons.`);

  const fotos = {};
  const usedInChapters = new Set();
  let directHits = 0;
  let fallbackHits = 0;

  for (const key of orderedKeys) {
    const spec = SPECS[key];
    if (!spec) {
      throw new Error(`Chave ausente em SPECS: ${key}`);
    }
    const isTrail = !/^c\d+:/.test(key);
    let picked = null;

    for (const q of spec.queries) {
      try {
        const candidates = await searchCommons(q);
        if (!candidates.length) continue;
        // Nos capítulos, evita repetir a mesma URL já usada antes
        picked = isTrail
          ? candidates[0]
          : candidates.find((c) => !usedInChapters.has(c.u)) || candidates[0];
        if (picked) break;
      } catch (err) {
        console.warn(`Aviso em "${key}" (${q}): ${err.message}`);
      }
    }

    if (picked) {
      directHits++;
    } else if (pool.length) {
      picked = pool.find((p) => !usedInChapters.has(p.u)) || pool[fallbackHits % pool.length];
      fallbackHits++;
      console.warn(`Usando pool de reserva para "${key}" -> ${picked.title}`);
    } else {
      throw new Error(`Nenhuma imagem encontrada para "${key}" e pool vazio!`);
    }

    if (!isTrail) usedInChapters.add(picked.u);

    const entry = {
      f: picked.f,
      c: spec.c,
      a: picked.a,
      l: picked.l,
      u: picked.u,
    };
    if (spec.fit) entry.fit = spec.fit;
    if (spec.pos) entry.pos = spec.pos;
    fotos[key] = entry;
  }

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  const header =
    "// Fotos das paradas do modo Estudar: todas verificadas no Wikimedia Commons, com autor e licença.\n" +
    "// Chave: \"capítulo:título da parada\". f = miniatura (até 960 px), u = página do arquivo no Commons.\n";
  const body = `window.FOTOS = ${JSON.stringify(fotos, null, 2)};\n`;
  fs.writeFileSync(OUT_PATH, header + body);

  console.log(
    `fotos.js gerado com ${Object.keys(fotos).length}/${orderedKeys.length} chaves ` +
      `(${directHits} diretas, ${fallbackHits} do pool de reserva).`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
