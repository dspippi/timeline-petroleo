#!/usr/bin/env node
/**
 * build_editorial.mjs — Gera scripts/eua-build/out_editorial.json para o Atlas Geopolítico dos EUA.
 * Todas as referências a bacias, campos, dutos, hubs, GNL, rotas, empresas, regimes e títulos
 * são validadas contra scripts/eua-build/contract.json.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve("b:/Google Drive/1-PROJETOS/Atlas Geopolítico da Energia/timeline-petroleo");
const BUILD_DIR = path.join(ROOT, "scripts/eua-build");
const CONTRACT = JSON.parse(fs.readFileSync(path.join(BUILD_DIR, "contract.json"), "utf8"));

const ERAS = [
  [
    1859,
    1911,
    "De Titusville à Standard Oil",
    [
      "o.OP.B|1859: **Poço Drake inaugura o petróleo moderno em Titusville**. Em 27 de agosto, Edwin Drake perfura 21 metros no noroeste da Pensilvânia e inicia a extração comercial para querosene de iluminação.|@1859;f:Titusville (Poço Drake)",
      "p.PO.B|1870–1882: **Rockefeller funda a Standard Oil e o primeiro truste**. Controlando ferrovias e oleodutos na Pensilvânia e em Ohio, John D. Rockefeller concentra quase 90% do refino americano.|@1870;-81.69,41.50,5.5",
      "o.O.B|1901: **Jorro de Spindletop desloca o petróleo para o Texas**. Em 10 de janeiro, o poço Lucas em Beaumont lança até 75 mil barris por dia, dando origem à Texaco e à Gulf Oil.|@1901;f:Spindletop",
      "o.O.B|1905–1907: **Glenn Pool transforma Oklahoma no maior produtor**. A descoberta ao sul de Tulsa leva à construção de dutos para a Costa do Golfo e estrutura o eixo de Cushing.|@1905;f:Glenn Pool / Cushing",
      "o.OM.B|1899–1910: **Califórnia lidera o óleo combustível no Pacífico**. Kern River (1899) e Midway-Sunset (1909–1910) abastecem ferrovias, navios e indústrias da Costa Oeste.|@1909;f:Midway-Sunset",
      "p.PM.B|1911: **Suprema Corte dissolve o monopólio da Standard Oil**. Aplicando a Lei Sherman Antitruste, a decisão divide o grupo em dezenas de companhias, dentre elas as futuras Exxon, Mobil e Chevron.|@1911;-77.04,38.90,5.5"
    ]
  ],
  [
    1911,
    1945,
    "Motor, East Texas e guerras mundiais",
    [
      "o.OM.BW|1913–1928: **Ford T, Sete Irmãs e o Permian nascente**. A produção em massa de automóveis multiplica a demanda por gasolina enquanto Yates (1926) e Hendrick revelam o oeste do Texas.|@1926;f:Yates",
      "o.OM.B|1930: **East Texas (Black Giant) inunda o mercado**. O maior campo convencional dos Lower 48 desencadeia corrida predatória sob a Regra da Captura e, em 1931, derruba o barril para perto de 15 centavos (alguns lotes a 2).|@1930;f:East Texas (Black Giant)",
      "p.PO.B|1931–1935: **Texas Railroad Commission impõe prorationing**. Após intervenção da Guarda Nacional e a Lei Connally (1935), as cotas texanas estabilizam a oferta americana por quatro décadas.|@1932;-97.74,30.27,5.5",
      "f.PG.B|1927–1938: **Hugoton–Panhandle e Natural Gas Act estruturam o gás**. Primeiros gasodutos interestaduais de aço soldado levam gás ao Meio-Oeste sob regulação federal da FPC.|@1938;f:Hugoton–Panhandle",
      "f.PO.BW|1942–1944: **Dutos Big Inch vencem os submarinos alemães**. Construídos em tempo recorde pelo governo federal, levam óleo e derivados do Texas à Costa Leste para sustentar o esforço aliado.|@1943;p:Big Inch (Texas–NY/PA)",
      "p.PM.BW|1945: **Pacto do USS Quincy entre Roosevelt e Ibn Saud**. Em 14 de fevereiro, os EUA consolidam a aliança estratégica com a Arábia Saudita para assegurar o fluxo petrolífero do pós-guerra.|@1945;45.0,24.0,3.2"
    ]
  ],
  [
    1945,
    1973,
    "Do mar raso ao pico convencional",
    [
      "o.O.B|1947: **Ship Shoal 32 inaugura a produção offshore fora da vista da costa**. O poço Kermac 16 da Kerr-McGee na Louisiana abre a fronteira marítima do Golfo do México.|@1947;f:Ship Shoal 32 (Kermac 16)",
      "f.G.B|1949–1956: **Transco e Tennessee Gas ligam o Golfo ao Nordeste**. A conversão dos dutos Big Inch (TETCO) e novos troncos de alta pressão substituem o gás manufaturado de carvão nas metrópoles atlânticas.|@1951;p:Transco (Golfo–Nova York)",
      "o.O.B|1968: **Descoberta de Prudhoe Bay no Ártico do Alasca**. ARCO e Humble (Exxon) revelam o maior campo convencional da história americana (≈ 13 bilhões de barris recuperáveis).|@1968;f:Prudhoe Bay",
      "o.OM.B|1970: **Pico histórico da produção convencional dos EUA**. A extração doméstica atinge ≈ 9,6 Mbpd (11,3 Mbpd com LGNs), confirmando a curva de declínio prevista pelo geólogo M. King Hubbert em 1956.|@1970;-98.0,38.0,3.2",
      "m.PO.BW|1971: **Texas RRC zera a capacidade ociosa**. Em março de 1971 a comissão libera 100% da capacidade texana, e a produção americana, que atingiu o pico em 1970, já não tem folga para segurar preços; o poder de preço migra para a OPEP.|@1971;-97.74,30.27,5.2",
      "g.PM.BW|1973: **Embargo árabe da OPEP provoca o primeiro choque**. A suspensão dos embarques aos EUA em outubro quadruplica o preço internacional e impõe racionamento e filas nos postos.|@1973;44.5,24.2,2.5"
    ]
  ],
  [
    1973,
    1998,
    "Choques, SPR e mercados de referência",
    [
      "p.PO.BW|1975: **Lei EPCA cria a Reserva Estratégica (SPR) e veta exportações**. Em resposta ao embargo, o Congresso proíbe exportar petróleo bruto dos EUA e constrói cavernas de sal no Texas e na Louisiana.|@1975;-93.45,29.88,5.2",
      "o.O.B|1977: **Oleoduto Trans-Alaska (TAPS) leva o óleo ártico a Valdez**. Após 1.288 km da Baía de Prudhoe ao Pacífico, o petróleo do Alasca freia temporariamente o declínio nacional.|@1977;p:Trans-Alaska Pipeline (TAPS)",
      "m.PO.BW|1981–1983: **Fim do controle de preços e estreia do WTI em Cushing**. Reagan libera o preço do óleo bruto em 1981; em março de 1983 a NYMEX lança o contrato futuro de WTI com entrega física em Oklahoma.|@1983;-96.77,35.98,5.5",
      "m.PM.BW|1986: **Contrachoque de preços derruba o WTI e remodela o setor**. A reabertura da oferta saudita leva o petróleo abaixo de US$ 12/barril, acelera fusões das grandes petroleiras e aprofunda a dependência de importações.|@1986;45.0,24.0,2.8",
      "f.GM.B|1985–1992: **FERC abre os gasodutos e Henry Hub unifica o mercado**. As Ordens 436 e 636 desverticalizam o transporte; a NYMEX lança futuros de gás em Henry Hub (Louisiana) em abril de 1990.|@1990;-92.03,29.96,5.5",
      "o.O.B|1994–1996: **Águas profundas renascem com Mars no Golfo do México**. Impulsionados pelo alívio de royalties de 1995, campos sob > 900 m de lâmina d'água abrem novo ciclo offshore de Shell, BP e Chevron.|@1995;f:Mars / Ursa"
    ]
  ],
  [
    1998,
    2009,
    "George Mitchell e o nascimento do shale gas",
    [
      "f.G.B|1981–1998: **A persistência de George Mitchell no Barnett Shale**. Após 17 anos de testes no norte do Texas, a Mitchell Energy combina fraturamento com água leve (*slickwater*) e logra o primeiro poço comercial de folhelho em 1998.|@1998;f:Barnett Shale (Fort Worth)",
      "f.GM.B|2002–2005: **Devon combina slickwater e perfuração horizontal**. Ao comprar a Mitchell Energy por US$ 3,5 bilhões em 2002, a Devon Energy multiplica a produtividade por poço e inicia o boom do *shale gas*.|@2002;f:Barnett Shale (Fort Worth)",
      "f.G.B|2004–2008: **Marcellus transforma os Apalaches em potência global**. Perfurado em escala na Pensilvânia e na Virgínia Ocidental (seguido por Utica em Ohio), o Marcellus reverte um século de declínio energético do Leste.|@2008;f:Marcellus (Pensilvânia / WV)",
      "f.G.B|2008: **Haynesville e Fayetteville aceleram a oferta de gás**. Formações profundas na Louisiana e no Arkansas ampliam a produção americana mesmo antes da conclusão de novos gasodutos de saída.|@2008;f:Haynesville–Bossier",
      "f.GM.BW|2009: **Henry Hub despenca e descola da Europa e da Ásia**. Com a enxurrada de gás não convencional, os EUA abandonam projetos de importação de GNL e o preço doméstico cai abaixo de US$ 4/MMBtu enquanto TTF e JKM disparam.|@2009;-92.03,29.96,4.8",
      "f.GM.B|2009–2012: **Térmicas a gás substituem o carvão na matriz elétrica**. O gás barato derruba a geração a carvão, reduz emissões de CO₂ do setor elétrico americano e barateia a petroquímica da Costa do Golfo.|@2009;b:Apalaches (Marcellus / Utica)"
    ]
  ],
  [
    2008,
    2016,
    "Tight oil e a corrida pelo Permian",
    [
      "o.O.B|2008–2012: **Bakken leva um novo boom petrolífero à Dakota do Norte**. A mesma técnica de fraturamento multiestágio extrai óleo leve de folhelhos em Williston, levando a produção estadual de 100 mil para > 1 Mbpd.|@2008;f:Bakken / Three Forks",
      "o.OG.B|2010–2013: **Eagle Ford integra óleo, condensado e gás no sul do Texas**. Próxima às refinarias e terminais de Corpus Christi e Houston, a formação torna-se modelo de retorno rápido de capital.|@2010;f:Eagle Ford",
      "o.OG.B|2012–2014: **Bacia Permian ressuscita em Midland e Delaware**. Camadas empilhadas de rochas-mãe no oeste do Texas e Novo México transformam uma região centenária no maior polo de crescimento petrolífero do mundo.|@2012;f:Permian — Bacia Delaware",
      "p.PO.BW|2011–2015: **Gargalos em Cushing e veto ao oleoduto Keystone XL**. O excesso de óleo canadense e do Bakken congestiona Oklahoma e derruba o WTI frente ao Brent até a reversão do Seaway; Obama veta a extensão Keystone XL em 2015.|@2013;-96.77,35.98,5.2",
      "m.PM.BW|2014–2015: **OPEP trava guerra de preços contra o tight oil**. Em novembro de 2014, a Arábia Saudita mantém cotas altas e o WTI cai abaixo de US$ 40, forçando o *shale* americano a cortar custos pela metade.|@2014;45.0,24.0,2.8",
      "p.PM.BW|2015: **Congresso revoga o veto de 40 anos às exportações de petróleo**. Em dezembro, acordo bipartidário libera embarques de óleo leve do Golfo do México para a Europa e a Ásia.|@2015;-77.04,38.90,5.5"
    ]
  ],
  [
    2016,
    2021,
    "Sabine Pass e a virada exportadora de GNL",
    [
      "f.GM.BW|2016: **Sabine Pass embarca o primeiro GNL do Lower 48**. Em fevereiro, a Cheniere converte um antigo terminal de importação na Louisiana em plataforma global de exportação de gás de folhelho.|@2016;-93.87,29.74,5.5",
      "f.GM.BW|2016: **Canal do Panamá ampliado abre a Ásia ao GNL do Golfo**. As novas eclusas inauguradas em junho reduzem em até duas semanas a viagem de navios metaneiros da Costa do Golfo ao Japão e à Coreia do Sul.|@2016;-79.9,9.1,5.2",
      "o.O.B|2018–2019: **Corpus Christi e o corredor de saída do Permian**. Oleodutos como EPIC e Gray Oak e o terminal da Cheniere conectam diretamente o oeste do Texas aos navios petroleiros e metaneiros.|@2018;-97.26,27.88,5.5",
      "f.GM.B|2019: **Preços negativos em Waha e disciplina de capital**. Sem gasodutos suficientes para o gás associado do Permian, o hub Waha chega a negociar abaixo de zero; investidores passam a exigir fluxo de caixa livre e queima zero.|@2019;-103.05,31.26,5.5",
      "m.PM.BW|2019: **EUA tornam-se exportadores líquidos totais de energia**. Pela primeira vez desde 1952, as exportações de óleo, derivados, GNL e carvão superam as importações totais do país.|@2019;-95.36,29.76,4.2",
      "m.PM.BW|2020: **WTI negativo na pandemia e recuperação rápida**. Em 20 de abril, com estoques lotados em Cushing durante os lockdowns, o contrato futuro de maio fecha a −US$ 37,63/barril antes de rápida retomada.|@2020;-96.77,35.98,5.5"
    ]
  ],
  [
    2022,
    2027,
    "Maior produtor e exportador global",
    [
      "g.PM.BW|2022: **Guerra na Ucrânia faz do GNL americano âncora da Europa**. Com o corte do gás russo por duto, as cargas dos EUA dobram para o continente e os EUA se consolidam entre os maiores exportadores mundiais.|@2022;-10.0,45.0,2.2",
      "p.PM.BW|2022: **Liberação histórica da SPR contém a disparada**. O governo Biden libera 180 milhões de barris das cavernas da Costa do Golfo ao longo de 2022, levando a reserva ao menor nível desde 1984.|@2022;-93.45,29.88,5.2",
      "o.GM.B|2023–2024: **Megafusões consolidam o Permian e Haynesville**. ExxonMobil compra a Pioneer (US$ 60 bi), Chevron adquire a Hess, Diamondback absorve a Endeavor e a fusão Chesapeake–Southwestern cria a Expand Energy.|@2023;b:Permian (Midland / Delaware)",
      "o.OM.BW|2023–2025: **EUA superam 13 Mbpd de petróleo bruto e lideram o mundo**. Puxada pelo Permian (quase metade da produção nacional) e novos projetos no Golfo do México, a oferta ultrapassa Arábia Saudita e Rússia.|@2024;f:Permian — Bacia Midland",
      "f.GM.BW|2023–2025: **Liderança mundial em GNL e novos trens no Golfo**. Os EUA assumem o 1º lugar global em exportações de GNL com Sabine Pass, Freeport, Cameron, Calcasieu Pass e a entrada de Plaquemines.|@2024;-89.86,29.60,5.5",
      "p.PG.B|2024–2026: **Mountain Valley, projeto Willow e os limites da transição**. O gasoduto MVP destrava o gás dos Apalaches em 2024, o projeto Willow avança no Ártico e o setor equilibra recordes de produção com metas climáticas.|@2025;p:Mountain Valley Pipeline (MVP)"
    ]
  ]
];

const EXP = [
  {
    n: "Titusville (Poço Drake, PA)",
    y: 1859,
    c: [-79.66, 41.61],
    t: "Em 27 de agosto de 1859, Edwin Drake perfura 21 metros em Titusville e inaugura a indústria petrolífera comercial moderna nos EUA."
  },
  {
    n: "Cleveland / Standard Oil (OH)",
    y: 1870,
    c: [-81.69, 41.5],
    t: "Berço do império de John D. Rockefeller (1870), onde a consolidação de refinarias, ferrovias e dutos originou o truste da Standard Oil."
  },
  {
    n: "Spindletop (Beaumont, TX)",
    y: 1901,
    c: [-94.07, 30.02],
    t: "Jorro histórico de janeiro de 1901 (até ≈ 100 kbpd) que transferiu o centro do petróleo americano da Pensilvânia para a Costa do Golfo do Texas."
  },
  {
    n: "Cushing / Glenn Pool (OK)",
    y: 1905,
    c: [-96.77, 35.98],
    t: "Polo nascido nos booms de Glenn Pool (1905) e Cushing (1912) que evoluiu para o maior entroncamento de oleodutos e referência física do WTI."
  },
  {
    n: "East Texas — Black Giant (TX)",
    y: 1930,
    c: [-94.88, 32.35],
    t: "Maior campo convencional dos Lower 48, descoberto em 1930; sua superprodução derrubou o barril a US$ 0,10 e originou as cotas da Texas RRC."
  },
  {
    n: "Big Inch (Longview–Nova York)",
    y: 1943,
    c: [-85.5, 37.2],
    t: "Oleoduto estratégico de 24 polegadas concluído em 1943 para levar petróleo texano à Costa Leste livre dos ataques submarinos no Atlântico."
  },
  {
    n: "Ship Shoal 32 (Golfo do México, LA)",
    y: 1947,
    c: [-90.92, 28.88],
    t: "Primeiro poço produtor offshore fora da vista da costa (1947, Kerr-McGee), inaugurando a exploração marítima no Golfo do México."
  },
  {
    n: "Prudhoe Bay (North Slope, AK)",
    y: 1968,
    c: [-148.45, 70.26],
    t: "Maior campo convencional já encontrado na América do Norte (1968, ≈ 13 bilhões de barris recuperáveis), conectado ao Pacífico pelo TAPS em 1977."
  },
  {
    n: "SPR — Cavernas Estratégicas (TX/LA)",
    y: 1977,
    c: [-93.45, 29.88],
    t: "Reserva Estratégica de Petróleo criada pela lei EPCA (1975) em domos de sal subterrâneos no Texas e na Louisiana para amortecer choques externos."
  },
  {
    n: "Henry Hub (Erath, LA)",
    y: 1990,
    c: [-92.03, 29.96],
    t: "Estação de interconexão de 13 gasodutos na Louisiana que serve desde 1990 como referência de preço do gás natural na América do Norte."
  },
  {
    n: "Barnett Shale (Fort Worth, TX)",
    y: 1998,
    c: [-97.5, 32.9],
    t: "Laboratório onde George Mitchell provou o fraturamento com slickwater (1998) e a Devon Energy escalou a perfuração horizontal (2002)."
  },
  {
    n: "Mars / Thunder Horse (Golfo Profundo)",
    y: 1996,
    c: [-89.22, 28.17],
    t: "Complexos de águas profundas que consolidaram o renascimento offshore do Golfo do México além de 900–1.800 m de lâmina d'água."
  },
  {
    n: "Marcellus (Pensilvânia / WV)",
    y: 2008,
    c: [-77.8, 41.1],
    t: "Maior jazida de gás natural dos EUA, responsável com o Utica por cerca de um terço de toda a produção americana de gás de folhelho."
  },
  {
    n: "Bakken (Williston, ND)",
    y: 2008,
    c: [-103.3, 48.1],
    t: "Fronteira setentrional do tight oil que levou a Dakota do Norte a superar 1 milhão de barris/dia a partir de 2014."
  },
  {
    n: "Permian — Midland e Delaware (TX/NM)",
    y: 2012,
    c: [-102.5, 31.9],
    t: "Motor absoluto da produção petrolífera dos EUA no século XXI, superando 6 Mbpd de óleo bruto e grandes volumes de gás associado."
  },
  {
    n: "Sabine Pass LNG (LA)",
    y: 2016,
    c: [-93.87, 29.74],
    t: "Primeiro terminal de exportação de GNL em escala dos Lower 48 (2016), operado pela Cheniere Energy na fronteira Texas–Louisiana."
  },
  {
    n: "Corpus Christi LNG e Port (TX)",
    y: 2018,
    c: [-97.26, 27.88],
    t: "Principal porta marítima de saída do petróleo e do gás do Permian e de Eagle Ford para a Europa, América Latina e Ásia."
  },
  {
    n: "Plaquemines LNG (LA)",
    y: 2024,
    c: [-89.86, 29.6],
    t: "Projeto modular de última geração da Venture Global ao sul de Nova Orleans que amplia a liderança mundial dos EUA em GNL desde o fim de 2024."
  }
];

const EVENTS = {
  "1859": "**1859**: Poço Drake jorra em Titusville (PA) e inaugura a indústria moderna do petróleo nos EUA",
  "1870": "**1870**: John D. Rockefeller funda a Standard Oil em Ohio, consolidando o refino e o transporte",
  "1882": "**1882**: Criação do Standard Oil Trust concentra cerca de 90% da capacidade de refino americana",
  "1901": "**1901**: Spindletop jorra no Texas (até 100 kbpd) e desloca o eixo petrolífero para o Golfo",
  "1905": "**1905**: Descoberta de Glenn Pool projeta Oklahoma como grande polo produtor do Meio-Continente",
  "1911": "**1911**: Suprema Corte dissolve o monopólio da Standard Oil em dezenas de companhias pela Lei Sherman",
  "1920": "**1920**: Massificação do automóvel e descobertas no Permian (Westbrook) abrem a era da gasolina",
  "1926": "**1926**: Descoberta do campo gigante de Yates consolida a Bacia Permian no oeste do Texas",
  "1930": "**1930**: Campo de East Texas (Black Giant) provoca superoferta; em 1931 o barril cai para perto de 15 centavos",
  "1932": "**1932**: Texas Railroad Commission impõe cotas de prorationing para estabilizar preços do óleo",
  "1938": "**1938**: Natural Gas Act institui regulação federal dos gasodutos interestaduais após Hugoton",
  "1943": "**1943**: Oleoduto estratégico Big Inch conclui a ligação Texas–Costa Leste contra submarinos",
  "1945": "**1945**: Pacto do USS Quincy sela a aliança energética estratégica entre EUA e Arábia Saudita",
  "1947": "**1947**: Poço Ship Shoal 32 (Kermac 16) inaugura a produção offshore fora da vista da costa",
  "1951": "**1951**: Gasoduto Transco conecta a Costa do Golfo a Nova York e amplia o uso urbano de gás",
  "1968": "**1968**: Descoberta do supergigante de Prudhoe Bay no Ártico do Alasca (≈ 13 bilhões de barris)",
  "1970": "**1970**: Produção convencional dos EUA atinge o pico histórico de ≈ 9,6 Mbpd previstos por Hubbert",
  "1973": "**1973**: Embargo árabe da OPEP quadruplica o barril e expõe a vulnerabilidade importadora",
  "1975": "**1975**: Lei EPCA cria a Reserva Estratégica (SPR) e proíbe exportações de petróleo bruto dos EUA",
  "1977": "**1977**: Oleoduto Trans-Alaska (TAPS) inicia embarques de Prudhoe Bay até o porto de Valdez",
  "1981": "**1981**: Presidente Reagan encerra os controles de preços domésticos do petróleo bruto",
  "1983": "**1983**: NYMEX inaugura o contrato futuro de petróleo WTI com entrega física em Cushing (OK)",
  "1986": "**1986**: Contrachoque de preços derruba o WTI abaixo de US$ 12 e acelera consolidações",
  "1990": "**1990**: NYMEX lança o referencial futuro de gás natural no hub de Henry Hub (Louisiana)",
  "1995": "**1995**: Deep Water Royalty Relief Act e plataforma Mars impulsionam águas profundas do Golfo",
  "1998": "**1998**: George Mitchell logra o primeiro fraturamento comercial com slickwater no Barnett Shale",
  "2002": "**2002**: Devon compra a Mitchell Energy e une slickwater à perfuração horizontal em escala",
  "2008": "**2008**: Explosão produtiva de Marcellus, Haynesville e Bakken inaugura a era do shale",
  "2009": "**2009**: Henry Hub desaba e descola de Europa/Ásia; gás passa a substituir térmicas a carvão",
  "2012": "**2012**: Reversão do duto Seaway alivia Cushing enquanto o Permian acelera em Midland e Delaware",
  "2014": "**2014**: Arábia Saudita e OPEP mantêm oferta alta e testam a resiliência do tight oil americano",
  "2015": "**2015**: Congresso revoga o veto de 40 anos à exportação de petróleo bruto dos EUA",
  "2016": "**2016**: Sabine Pass embarca o primeiro GNL dos Lower 48 e o Canal do Panamá ampliado abre a Ásia",
  "2019": "**2019**: EUA tornam-se exportadores líquidos totais de energia; Waha registra preços negativos",
  "2020": "**2020**: Pandemia lota estoques de Cushing e leva o contrato futuro do WTI a −US$ 37,63/barril",
  "2022": "**2022**: Guerra na Ucrânia torna o GNL americano âncora da Europa; liberação de 180 Mbbl da SPR",
  "2023": "**2023**: Megafusões consolidam Permian/Haynesville e os EUA assumem liderança mundial em GNL",
  "2024": "**2024**: Produção americana bate recorde histórico de > 13,2 Mbpd e Mountain Valley entra em operação",
  "2025": "**2025**: EUA lideram óleo, gás e GNL no planeta enquanto Plaquemines e novos dutos ampliam o Golfo"
};

const EVTAG = {
  "1859": "O.B",
  "1870": "PO.B",
  "1882": "PM.B",
  "1901": "O.B",
  "1905": "O.B",
  "1911": "P.B",
  "1920": "OM.B",
  "1926": "O.B",
  "1930": "OM.B",
  "1932": "PO.B",
  "1938": "PG.B",
  "1943": "PO.BW",
  "1945": "P.BW",
  "1947": "O.B",
  "1951": "G.B",
  "1968": "O.B",
  "1970": "OM.BW",
  "1973": "PM.BW",
  "1975": "PO.BW",
  "1977": "O.B",
  "1981": "PM.B",
  "1983": "M.BW",
  "1986": "M.BW",
  "1990": "GM.B",
  "1995": "PO.B",
  "1998": "G.B",
  "2002": "GM.B",
  "2008": "OG.B",
  "2009": "GM.BW",
  "2012": "OG.B",
  "2014": "PM.BW",
  "2015": "PM.BW",
  "2016": "GM.BW",
  "2019": "GM.BW",
  "2020": "OM.BW",
  "2022": "PGM.BW",
  "2023": "OGM.BW",
  "2024": "OGM.BW",
  "2025": "OGM.BW"
};

const LEADERS = [
  ["James Buchanan", 1859, 1861.17, "Presidente"],
  ["Abraham Lincoln", 1861.17, 1865.29, "Presidente"],
  ["Andrew Johnson", 1865.29, 1869.17, "Presidente"],
  ["Ulysses S. Grant", 1869.17, 1877.17, "Presidente"],
  ["Rutherford B. Hayes", 1877.17, 1881.17, "Presidente"],
  ["James A. Garfield", 1881.17, 1881.72, "Presidente"],
  ["Chester A. Arthur", 1881.72, 1885.17, "Presidente"],
  ["Grover Cleveland", 1885.17, 1889.17, "Presidente"],
  ["Benjamin Harrison", 1889.17, 1893.17, "Presidente"],
  ["Grover Cleveland", 1893.17, 1897.17, "Presidente"],
  ["William McKinley", 1897.17, 1901.70, "Presidente"],
  ["Theodore Roosevelt", 1901.70, 1909.17, "Presidente"],
  ["William Howard Taft", 1909.17, 1913.17, "Presidente"],
  ["Woodrow Wilson", 1913.17, 1921.17, "Presidente"],
  ["Warren G. Harding", 1921.17, 1923.59, "Presidente"],
  ["Calvin Coolidge", 1923.59, 1929.17, "Presidente"],
  ["Herbert Hoover", 1929.17, 1933.17, "Presidente"],
  ["Franklin D. Roosevelt", 1933.17, 1945.28, "Presidente"],
  ["Harry S. Truman", 1945.28, 1953.05, "Presidente"],
  ["Dwight D. Eisenhower", 1953.05, 1961.05, "Presidente"],
  ["John F. Kennedy", 1961.05, 1963.89, "Presidente"],
  ["Lyndon B. Johnson", 1963.89, 1969.05, "Presidente"],
  ["Richard Nixon", 1969.05, 1974.60, "Presidente"],
  ["Gerald Ford", 1974.60, 1977.05, "Presidente"],
  ["Jimmy Carter", 1977.05, 1981.05, "Presidente"],
  ["Ronald Reagan", 1981.05, 1989.05, "Presidente"],
  ["George H. W. Bush", 1989.05, 1993.05, "Presidente"],
  ["Bill Clinton", 1993.05, 2001.05, "Presidente"],
  ["George W. Bush", 2001.05, 2009.05, "Presidente"],
  ["Barack Obama", 2009.05, 2017.05, "Presidente"],
  ["Donald Trump", 2017.05, 2021.05, "Presidente"],
  ["Joe Biden", 2021.05, 2025.05, "Presidente"],
  ["Donald Trump", 2025.05, 2027, "Presidente"]
];

const COMP = [
  {
    k: "standard",
    n: "Standard Oil (1870–1911)",
    sc: "Truste de John D. Rockefeller que monopolizou o refino e os oleodutos antes de 1911.",
    tp: "privada (trust / holding americana)",
    pz: "≈ 85%–90% do refino e do transporte de óleo dos EUA no fim do século XIX",
    re: "Standard Oil(?! of (?:California|New Jersey|Indiana|Ohio))|Rockefeller",
    s: "Fundada em 1870; dissolvida pela Suprema Corte em 1911",
    t: [
      "Criada em Cleveland (Ohio) em 1870 por John D. Rockefeller, utilizou acordos ferroviários, integração vertical e a rede de oleodutos para dominar o refino americano.",
      "Em maio de 1911, a Suprema Corte determinou sua cisão em dezenas de empresas pela Lei Sherman Antitruste, dando origem a Exxon, Mobil, Chevron, Amoco e outras gigantes."
    ]
  },
  {
    k: "exxon",
    n: "ExxonMobil",
    sc: "Maior petroleira privada americana; líder no Permian (com a Pioneer) e no refino do Golfo.",
    tp: "privada (EUA)",
    pz: "maior produtora do Permian pós-Pioneer (2024) e maior refinadora dos EUA (Baytown, Beaumont, Baton Rouge)",
    re: "ExxonMobil|Exxon|Mobil|Humble|Standard Oil of New Jersey|XTO|Pioneer",
    s: "Herdou a Standard Oil of New Jersey (1911); fusão Exxon + Mobil (1999)",
    t: [
      "Principal sucessora da Standard Oil em Nova Jersey, estruturou a Humble Oil no Texas, co-descobriu Prudhoe Bay no Alasca e construiu o maior complexo de refino da Costa do Golfo.",
      "Após adquirir a XTO Energy (2010) para ingressar no gás de xisto e absorver a Pioneer Natural Resources por ≈ US$ 60 bilhões em 2024, assumiu a liderança absoluta da Bacia Permian."
    ]
  },
  {
    k: "chevron",
    n: "Chevron",
    sc: "Segunda maior major dos EUA; forte no Permian, Califórnia, Golfo do México e na compra da Hess.",
    tp: "privada (EUA)",
    pz: "≈ 900+ kbpd no Permian, líder histórica na Califórnia e âncora em Anchor/Whale (Golfo)",
    re: "Chevron|Standard Oil of California|SoCal|Unocal|Gulf Oil",
    s: "Originada da Standard Oil of California (1911); absorveu Gulf (1984), Texaco (2001) e Hess (2025)",
    t: [
      "Consolidou a produção californiana (Midway-Sunset, Kern River, El Segundo) e expandiu para o Golfo do México, o Texas e o Oriente Médio (co-fundadora da Aramco saudita).",
      "Com suas antigas concessões herdadas no Permian e ativos como Anchor no Golfo profundo, tornou-se um dos pilares do crescimento americano de tight oil."
    ]
  },
  {
    k: "conocophillips",
    n: "ConocoPhillips",
    sc: "Maior produtora independente pura de E&P dos EUA; âncora no Alasca (Willow), Eagle Ford e Permian.",
    tp: "privada (EUA)",
    pz: "líder no Alasca (Kuparuk, Alpine/Willow) e forte em Permian, Eagle Ford e Bakken (pós-Marathon)",
    re: "ConocoPhillips|Conoco|Phillips|Burlington Resources|ARCO|Marathon Oil",
    s: "Fusão Conoco + Phillips (2002); cisão da refinaria Phillips 66 em 2012",
    t: [
      "Reúne a tradição exploratória de Oklahoma (Continental Oil e Phillips Petroleum, pioneiras em Cushing e Hugoton) e os ativos árticos herdados da ARCO no Alasca.",
      "Após comprar a Concho Resources (2021) e a Marathon Oil (2024), reforçou posições de longo prazo em Delaware, Midland, Eagle Ford e Bakken, além do projeto Willow no NPR-A."
    ]
  },
  {
    k: "oxy",
    n: "Occidental Petroleum (Oxy)",
    sc: "Líder de recuperação avançada (CO₂-EOR) e grande produtora da Bacia Delaware/Midland.",
    tp: "privada (EUA)",
    pz: "uma das maiores operadoras do Permian (pós-Anadarko e CrownRock) e do DJ/Niobrara",
    re: "Occidental|Oxy|Anadarko|CrownRock",
    s: "Fundada em 1920; comprou a Anadarko (2019) e a CrownRock (2024)",
    t: [
      "Tradicional em recuperação terciária com injeção de CO₂ no Permian, multiplicou sua presença em Delaware e no Colorado ao vencer a disputa pela Anadarko em 2019.",
      "Em 2024 adquiriu a CrownRock, ampliando inventário em Midland e liderando projetos industriais de captura direta de carbono no oeste do Texas."
    ]
  },
  {
    k: "eog",
    n: "EOG Resources",
    sc: "Pioneira técnica do tight oil em Eagle Ford, Bakken e Bacia Delaware.",
    tp: "privada (EUA)",
    pz: "uma das maiores produtoras independentes de óleo leve dos EUA",
    re: "EOG|Enron Oil",
    s: "Independente desde 1999 (antiga Enron Oil & Gas)",
    t: [
      "Revolucionou a indústria em 2009–2011 ao adaptar técnicas de fraturamento de gás de folhelho para produzir petróleo em Eagle Ford (Texas) e Bakken (Dakota do Norte).",
      "Mantém portfólio de baixo custo em Delaware, Eagle Ford, Utica e Powder River com foco estrito em retorno sobre capital."
    ]
  },
  {
    k: "eqt",
    n: "EQT Corporation",
    sc: "Maior produtora de gás natural da Bacia dos Apalaches (Marcellus e Utica).",
    tp: "privada (EUA)",
    pz: "≈ 5–6 Bcf/d de produção no Marcellus/Utica e sócia do gasoduto Mountain Valley",
    re: "\\bEQT\\b|Equitable|Rice Energy",
    s: "Raízes nos Apalaches desde 1888; absorveu a Rice Energy (2017) e a Equitrans (2024)",
    t: [
      "Nascida no século XIX na Pensilvânia, reinventou-se no século XXI ao consolidar blocos contíguos no núcleo superprodutivo de Marcellus e Utica.",
      "Ao reincorporar a transportadora Equitrans Midstream em 2024, integrou a produção apalache ao estratégico gasoduto Mountain Valley Pipeline (MVP)."
    ]
  },
  {
    k: "expand",
    n: "Expand Energy",
    sc: "Maior produtora de gás natural dos EUA, formada pela fusão Chesapeake + Southwestern (2024).",
    tp: "privada (EUA)",
    pz: "líder combinada em Haynesville e Marcellus (≈ 6–7 Bcf/d)",
    re: "Expand Energy|Chesapeake|Southwestern Energy|SWN",
    s: "Fusão Chesapeake Energy + Southwestern Energy concluída em outubro de 2024",
    t: [
      "Une duas pioneiras da revolução do shale gas: a Chesapeake Energy (que abriu Haynesville e Marcellus nos anos 2000) e a Southwestern Energy (pioneira de Fayetteville).",
      "Com escala inédita entre os Apalaches e a Costa do Golfo, modula oferta para abastecer os grandes terminais de GNL da Louisiana."
    ]
  },
  {
    k: "mitchell",
    n: "Mitchell Energy",
    sc: "Empresa de George Mitchell que provou o fraturamento hidráulico comercial no Barnett Shale.",
    tp: "privada (EUA; incorporada à Devon em 2002)",
    pz: "desbravadora histórica do shale gas em Fort Worth (1981–2002)",
    re: "Mitchell",
    s: "Fundada por George Mitchell (1946); adquirida pela Devon Energy em 2002",
    t: [
      "Durante 17 anos (1981–1998), George Mitchell e o engenheiro Nick Steinsberger testaram fluidos no folhelho compacto de Barnett, ao norte de Fort Worth.",
      "Em 1998 substituíram géis caros por água tratada com baixo atrito (*slickwater*) e areia, derrubando custos e viabilizando toda a revolução americana do gás."
    ]
  },
  {
    k: "cheniere",
    n: "Cheniere Energy",
    sc: "Maior exportadora americana de GNL (Sabine Pass e Corpus Christi).",
    tp: "privada (EUA)",
    pz: "≈ 45+ Mtpa de capacidade em operação (quase metade das exportações de GNL dos EUA)",
    re: "Cheniere|Sabine Pass",
    s: "Pioneira das exportações de GNL do Lower 48 em fevereiro de 2016",
    t: [
      "Projetada originalmente nos anos 2000 para importar GNL diante do declínio do gás americano, a Cheniere inverteu sua estratégia quando o shale despencou o Henry Hub.",
      "Em fevereiro de 2016 embarcou em Sabine Pass (LA) a primeira carga comercial dos EUA continentais e expandiu em Corpus Christi (TX), conectando o gás americano à Europa e à Ásia."
    ]
  },
  {
    k: "devon",
    n: "Devon Energy",
    sc: "Independente que escalou a perfuração horizontal no Barnett Shale após comprar a Mitchell.",
    tp: "privada (EUA)",
    pz: "forte atuação em Permian (Delaware), Eagle Ford, Anadarko (SCOOP/STACK) e Williston",
    re: "Devon",
    s: "Fundada em Oklahoma (1971); comprou a Mitchell Energy em 2002",
    t: [
      "Ao adquirir a Mitchell Energy em 2002, combinou a experiência própria em perfuração horizontal ao fraturamento com slickwater, destravando o boom do Barnett Shale.",
      "Hoje concentra seu portfólio de tight oil na Bacia Delaware (Novo México/Texas) e em bacias do Meio-Continente e Rochosas."
    ]
  },
  {
    k: "diamondback",
    n: "Diamondback Energy",
    sc: "Maior produtora independente pura da Bacia Permian (Midland).",
    tp: "privada (EUA)",
    pz: "≈ 800+ kboed em Midland pós-fusão com a Endeavor Energy (2024)",
    re: "Diamondback|Endeavor",
    s: "Listada em 2012; incorporou a Endeavor Energy em 2024",
    t: [
      "Cresceu rapidamente na porção de Midland do Permian por meio de aquisições disciplinadas e poços laterais longos de baixo custo de equilíbrio.",
      "A fusão de US$ 26 bilhões com a Endeavor Energy Resources em 2024 criou uma das principais forças do oeste do Texas ao lado de ExxonMobil e Chevron."
    ]
  },
  {
    k: "shell",
    n: "Shell (EUA)",
    sc: "Major anglo-holandesa; maior operadora histórica em águas profundas do Golfo do México.",
    tp: "privada (Reino Unido; Shell USA)",
    pz: "operadora de Mars/Ursa, Perdido, Vito e Whale no Golfo do México; refinarias e químicos",
    re: "Shell",
    s: "Nos EUA desde 1912; líder no Golfo profundo desde os anos 1990",
    t: [
      "Foi pioneira em águas profundas no Golfo do México ao instalar Bullwinkle, Auger (1994) e o complexo gigante de Mars/Ursa (1996).",
      "Mantém plataformas modernas como Vito e Whale (2025) no Golfo e operou historicamente grandes ativos no Permian vendidos à ConocoPhillips em 2021."
    ]
  },
  {
    k: "bp",
    n: "BP (EUA)",
    sc: "Major britânica; herdou Sohio, Amoco e ARCO, liderando Thunder Horse e Whiting.",
    tp: "privada (Reino Unido)",
    pz: "operadora de Thunder Horse, Atlantis, Mad Dog/Argos (Golfo) e refinaria de Whiting (IN)",
    re: "\\bBP\\b|Sohio|Amoco",
    s: "Entrou em Prudhoe Bay via Sohio (1978); incorporou Amoco (1998) e ARCO (2000)",
    t: [
      "Financiou parte decisiva de Prudhoe Bay e do oleoduto Trans-Alaska (TAPS) via Sohio, além de operar por décadas as maiores plataformas do Golfo profundo (Thunder Horse, Atlantis, Mad Dog).",
      "Em terra, opera ativos de tight oil e gás no Permian e em Haynesville via BPX Energy e controla a maior refinaria do Meio-Oeste em Whiting (Indiana)."
    ]
  },
  {
    k: "texaco",
    n: "Texaco (1901–2001)",
    sc: "Nascida em Spindletop como The Texas Company; fundiu-se com a Chevron em 2001.",
    tp: "privada (EUA; incorporada à Chevron em 2001)",
    pz: "histórica major texana, cocriadora da Caltex e sócia fundadora da Aramco",
    re: "Texaco|Texas Company",
    s: "Fundada em Beaumont (TX) em 1901–1902; fusão com a Chevron em 2001",
    t: [
      "Surgiu no rastro do jorro de Spindletop (1901) para desafiar a Standard Oil, expandindo-se de Port Arthur para postos em todos os estados americanos e campos no Golfo e no Permian.",
      "Em 2001 uniu-se à Chevron, preservando a marca Texaco na distribuição internacional e o legado em Port Arthur e na Costa do Golfo."
    ]
  },
  {
    k: "venture",
    n: "Venture Global LNG",
    sc: "Operadora de terminais modulares de GNL na Louisiana (Calcasieu Pass e Plaquemines).",
    tp: "privada (EUA)",
    pz: "≈ 30+ Mtpa entre Calcasieu Pass (2022) e Plaquemines LNG (2024–2026)",
    re: "Venture Global|Calcasieu|Plaquemines",
    s: "Fundada em 2013; início de Calcasieu Pass em 2022 e Plaquemines no fim de 2024",
    t: [
      "Acelerou a construção de terminais americanos usando trens de liquefação modulares de médio porte pré-montados fora do canteiro.",
      "Com Calcasieu Pass e a entrada de Plaquemines LNG ao sul de Nova Orleans em 2024–2025, ampliou decisivamente o peso dos EUA na oferta europeia e asiática."
    ]
  }
];

const REG = {
  capt: {
    n: "Regra da Captura e Propriedade Privada do Subsolo (1859–1911)",
    c: "#8d6e63",
    dono: "Proprietário da superfície (regra *ad coelum* e direitos minerais privados negociáveis; terras federais no Oeste).",
    risco: "Integralmente do perfurador ou arrendatário privado.",
    renda: "Royalties contratuais privados (em geral 12,5% a 18,75% ao dono da terra) e lucros comerciais.",
    pro: "Incentivou milhares de empreendedores e perfurações rápidas desde Titusville e Spindletop.",
    contra: "A Regra da Captura levava vizinhos a drenar o mesmo reservatório às pressas, desperdiçando pressão e derrubando preços.",
    onde: "Pensilvânia, Ohio, Califórnia, Spindletop (TX) e Glenn Pool (OK).",
    ler: "Yergin, O Petróleo (The Prize), cap. 1–6"
  },
  anti: {
    n: "Pós-Antitruste e Corrida da Produção (1911–1931)",
    c: "#d81b60",
    dono: "Proprietários privados de direitos minerais e concessões federais sob o Mineral Leasing Act (1920).",
    risco: "Privado, dividido entre sucessoras da Standard Oil e independentes texanas e californianas.",
    renda: "Royalties privados/federais, bônus de arrendamento e incentivos fiscais de exaustão (*depletion allowance*).",
    pro: "Quebrou o monopólio de transporte/refino e multiplicou a produção para a era do automóvel e a 1ª Guerra.",
    contra: "Booms desordenados em Oklahoma, Califórnia e East Texas geraram desperdício físico extremo e colapso de preços em 1930–31.",
    onde: "Cushing (OK), Permian (Yates), Califórnia e East Texas (Black Giant).",
    ler: "Chernow, Titan; Yergin, cap. 10–13"
  },
  trrc: {
    n: "Prorationing — Texas Railroad Commission (1932–1971)",
    c: "#f57c00",
    dono: "Subsolo privado em terra e domínio federal/estadual na plataforma marítima (Submerged Lands Act, 1953).",
    risco: "Privado, mas com volumes mensais limitados por cotas estaduais de *prorationing*.",
    renda: "Royalties privados/estatais, impostos estaduais de extração (*severance tax*) e estabilidade de preços.",
    pro: "Conservou pressão nos reservatórios, acabou com a guerra predatória e deu aos EUA capacidade ociosa estratégica.",
    contra: "Cotas de importação (1959) e regulação rígida do gás interestadual (1954) distorceram mercados antes dos choques de 1973.",
    onde: "Texas (East Texas, Permian, Gulf Coast), Oklahoma, Louisiana e Golfo raso.",
    ler: "Prindle, Petroleum Politics and the Texas Railroad Commission"
  },
  ctrl: {
    n: "Controles de Preços, Veto de Exportação e SPR (1973–1981)",
    c: "#6a1b9a",
    dono: "Subsolo privado/federal, mas com preços domésticos tabelados por categorias e comércio externo restrito.",
    risco: "Privado, comprimido por tetos de preço (*old oil*) e pelo imposto sobre lucros extraordinários (1980).",
    renda: "Tributos federais, royalties e custos públicos para encher a Reserva Estratégica (SPR).",
    pro: "Criou a SPR (1975) e protegeu consumidores no curto prazo após o embargo árabe.",
    contra: "Tabelamentos desestimularam a extração doméstica, agravaram filas em 1979 e incentivaram importações da OPEP.",
    onde: "Todo o território dos EUA; cavernas da SPR no Texas e na Louisiana; TAPS no Alasca.",
    ler: "Yergin, cap. 30–33"
  },
  desr: {
    n: "Desregulamentação, Henry Hub e WTI (1981–2007)",
    c: "#3949ab",
    dono: "Subsolo privado e concessões federais offshore (BOEM) e em terras públicas.",
    risco: "Integralmente privado, com gestão de preço via bolsas futuras (NYMEX WTI e Henry Hub).",
    renda: "Royalties (12,5%–18,75%, com alívio temporário em águas profundas de 1995) e impostos corporativos.",
    pro: "Acesso aberto da FERC aos gasodutos (Ordens 436/636) e mercados livres estimularam eficiência e o teste pioneiro de Mitchell.",
    contra: "Queda contínua dos campos convencionais levou a dependência externa de óleo acima de 60% em 2005.",
    onde: "Cushing (WTI), Henry Hub (gás), Golfo do México profundo (Mars) e Barnett Shale (TX).",
    ler: "Gold, The Boom; Zuckerman, The Frackers"
  },
  shale: {
    n: "Revolução Shale, Fim do Veto (2015) e Potência Exportadora (2008–hoje)",
    c: "#00897b",
    dono: "Subsolo privado predominante no shale (fator decisivo para adesão rápida de proprietários no Texas, PA e ND) e blocos federais.",
    risco: "Empresas independentes e majors financiadas por mercado de capitais e, pós-2019, fluxo de caixa próprio.",
    renda: "Royalties privados bilionários a fazendeiros/proprietários, impostos estaduais e receitas de exportação.",
    pro: "Elevou os EUA ao 1º lugar mundial em petróleo, gás e GNL; revogou o veto de exportação (2015) e reforçou aliados europeus.",
    contra: "Volatilidade de preços (2014 e 2020), gargalos de dutos (Waha/Apalaches) e disputas ambientais sobre metano e novos terminais.",
    onde: "Permian, Marcellus/Utica, Haynesville, Eagle Ford, Bakken, Golfo do México e terminais de GNL.",
    ler: "Yergin, The New Map (2020); McLean, Saudi America; relatórios EIA"
  }
};

const REGL = [
  [1859, 1910, "capt", "Regra da Captura e direitos privados do subsolo (1859–1911): Titusville, Standard Oil e Spindletop"],
  [1911, 1931, "anti", "Dissolução da Standard Oil (1911) e corrida da produção até East Texas (1930)"],
  [1932, 1971, "trrc", "Prorationing da Texas Railroad Commission (1932–1971): cotas estaduais estabilizam oferta"],
  [1973, 1980, "ctrl", "Controles de preços pós-embargo, criação da SPR e veto à exportação de óleo bruto (1975)"],
  [1981, 2007, "desr", "Desregulamentação (Reagan), acesso aberto da FERC aos gasodutos, WTI (1983) e Henry Hub (1990)"],
  [2008, 2026, "shale", "Revolução do shale gas e tight oil, fim do veto ao petróleo (2015) e liderança mundial em GNL"]
];

const REL = [
  [
    ["Arábia Saudita"],
    "a",
    1945,
    1972,
    "Pacto de 1945 e consórcio Aramco no pós-guerra",
    "**1945–1972**: após o encontro entre Roosevelt e Ibn Saud no *USS Quincy* (1945), as petroleiras americanas (SoCal, Texaco e, logo depois, Jersey e Socony, futuras Exxon e Mobil) operam a Aramco e garantem óleo barato para a expansão ocidental."
  ],
  [
    ["Arábia Saudita"],
    "e",
    1973,
    1974,
    "Embargo árabe de 1973 e choque dos preços",
    "**1973–1974**: em outubro de 1973, Riad lidera o embargo petrolífero contra os EUA durante a Guerra do Yom Kippur, quadruplicando o barril e levando Washington a criar a Reserva Estratégica (SPR) e proibir exportações de óleo bruto."
  ],
  [
    ["Arábia Saudita"],
    "a",
    1975,
    2026,
    "Estabilização estratégica e competição com o shale",
    "**1975–2026**: embora a Arábia Saudita e os EUA mantenham aliança de segurança e cooperação contra choques (como em 1990–1991), a revolução do *tight oil* reduz drasticamente as compras americanas no Golfo Pérsico e gera disputas de mercado em 2014–2016 e 2020."
  ],
  [
    ["Canadá"],
    "a",
    1957,
    2026,
    "Maior fornecedor externo integrado por dutos",
    "**1957–2026**: conectado por linhas como Enbridge Mainline, Keystone e Northern Border/Alliance, o Canadá fornece mais da metade do petróleo bruto importado pelas refinarias do Meio-Oeste e Costa do Golfo (≈ 3,8–4,0 Mbpd em óleo pesado) além de trocas contínuas de gás."
  ],
  [
    ["México"],
    "a",
    1978,
    2026,
    "De fornecedor maia a principal destino do gás americano",
    "**1978–2026**: enquanto o México envia óleo pesado (Maya) para refinarias do Golfo do Texas, os gasodutos transfronteiriços (NET Mexico, Valley Crossing e corredores do Permian) transformam o país no maior comprador de gás natural por duto dos EUA (≈ 6+ Bcf/d)."
  ],
  [
    ["Venezuela"],
    "a",
    1928,
    1998,
    "Fornecedor histórico de óleo pesado no Atlântico",
    "**1928–1998**: por sete décadas, o petróleo venezuelano abasteceu a Costa Leste e as refinarias da Costa do Golfo (incluindo a rede Citgo da PDVSA em Lake Charles), funcionando como reserva próxima fora do Oriente Médio."
  ],
  [
    ["Venezuela"],
    "e",
    1999,
    2026,
    "Nacionalizações, declínio produtivo e sanções",
    "**1999–2026**: disputas contratuais, colapso operacional da PDVSA e sanções americanas (a partir de 2017–2019) encerram quase todo o fluxo de petróleo venezuelano aos EUA, substituído por óleo canadense e mexicano."
  ],
  [
    ["Iraque"],
    "e",
    1990,
    2003,
    "Guerra do Golfo, sanções e invasão de 2003",
    "**1990–2003**: a invasão do Kuwait por Saddam Hussein desencadeia a Operação Tempestade no Deserto (1991) para proteger os fluxos do Golfo Pérsico; após 2003, empresas americanas participam da reconstrução e do retorno de embarques iraquianos."
  ],
  [
    ["Irã"],
    "e",
    1979,
    2026,
    "Revolução de 1979, segundo choque e sanções",
    "**1979–2026**: a queda da monarquia iraniana deflagra o segundo choque do petróleo (1979) e rompe laços energéticos; desde então, sanções americanas mantêm o óleo iraniano fora do mercado dos EUA e do sistema financeiro em dólar."
  ],
  [
    ["Reino Unido"],
    "a",
    1975,
    2026,
    "Mar do Norte, Brent e cargas de GNL e WTI",
    "**1975–2026**: além da atuação histórica de Shell e BP no Golfo profundo e no Alasca, o Reino Unido tornou-se destino chave do WTI Midland — incorporado ao índice Brent em 2023 — e importante comprador de GNL americano."
  ],
  [
    ["Países Baixos"],
    "a",
    2016,
    2026,
    "Porta europeia de WTI (Roterdã) e referência TTF",
    "**2016–2026**: Roterdã consolidou-se como o principal entreposto europeu para o petróleo leve exportado pelo Texas (WTI) e para o GNL americano que arbitra preços com o hub holandês TTF."
  ],
  [
    ["Alemanha"],
    "a",
    2022,
    2026,
    "Terminais rápidos de GNL após o corte russo",
    "**2022–2026**: após perder o gás do Nord Stream em 2022, a Alemanha instalou terminais flutuantes em Wilhelmshaven, Brunsbüttel e Lubmin e assinou contratos de longo prazo para importar GNL da Costa do Golfo dos EUA."
  ],
  [
    ["Rússia"],
    "e",
    2022,
    2026,
    "Embargo ao óleo russo e disputa pelo gás europeu",
    "**2022–2026**: após a invasão da Ucrânia, Washington proíbe importações de petróleo e derivados russos e expande o embarque de GNL e WTI para substituir o suprimento de Moscou na União Europeia."
  ],
  [
    ["Japão"],
    "a",
    2016,
    2026,
    "Investidor em GNL e comprador via Canal do Panamá",
    "**2016–2026**: companhias japonesas investiram em terminais como Cameron LNG e Freeport LNG, utilizando o Canal do Panamá ampliado (2016) para levar gás americano sem indexação ao petróleo."
  ],
  [
    ["Coreia do Sul"],
    "a",
    2016,
    2026,
    "Contratos de longo prazo de GNL e WTI",
    "**2016–2026**: a KOGAS e refinadores sul-coreanos figuram entre os maiores clientes asiáticos de GNL de Sabine Pass/Corpus Christi e de óleo leve americano."
  ],
  [
    ["China"],
    "a",
    2016,
    2026,
    "Grande mercado de GNL e óleo leve sob ciclos tarifários",
    "**2016–2026**: entre disputas comerciais (2018–2019 e 2025) e acordos de longo prazo assinados por estatais chinesas com Cheniere e Venture Global, a China alterna compras expressivas de GNL, propano (GLP) e petróleo dos EUA."
  ],
  [
    ["Catar"],
    "a",
    2009,
    2026,
    "Rivalidade e parceria em GNL (Golden Pass)",
    "**2009–2026**: inicialmente projetado para exportar gás catari aos EUA, o terminal de Golden Pass (TX) foi revertido para exportação em parceria entre QatarEnergy (70%) e ExxonMobil (30%), unindo os dois líderes globais de GNL."
  ],
  [
    ["Brasil"],
    "a",
    2016,
    2026,
    "Troca atlântica de óleo pesado, diesel e GNL",
    "**2016–2026**: desde a carga inaugural de Sabine Pass em 2016, os EUA suprem GNL flexível ao Brasil em secas e exportam diesel/nafta ao mercado brasileiro enquanto compram óleo do Pré-Sal para refinarias do Golfo; ExxonMobil e Chevron também investem no Brasil."
  ],
  [
    ["Noruega"],
    "a",
    1995,
    2026,
    "Parceria técnica offshore e concorrência na Europa",
    "**1995–2026**: a Equinor opera ativos em Marcellus, Eagle Ford e no Golfo do México (Titan/Caesar Tonga), enquanto o gás norueguês e o GNL dos EUA formam os dois pilares do abastecimento europeu pós-2022."
  ],
  [
    ["Nigéria"],
    "a",
    1970,
    2014,
    "Antigo fornecedor de óleo leve substituído pelo tight oil",
    "**1970–2014**: durante décadas a Nigéria foi grande fornecedora de óleo leve de baixo enxofre à Costa Leste americana, até que o boom do Bakken e do Eagle Ford zerou quase por completo essas compras a partir de 2014."
  ],
  [
    ["Guiana"],
    "a",
    2015,
    2026,
    "Megadescoberta da ExxonMobil no bloco Stabroek",
    "**2015–2026**: liderada pela americana ExxonMobil (45%) ao lado de Hess/Chevron (30%), a fronteira offshore da Guiana tornou-se o maior ativo externo recém-descoberto por petroleiras dos EUA no século XXI."
  ]
];

const GLOSS = [
  ["regra_captura", "Regra da captura", "Regra da captura", "Princípio jurídico herdado do direito comum inglês segundo o qual o petróleo pertence a quem o extrair primeiro de um poço em sua propriedade, mesmo drenando o terreno vizinho — o que provocou perfurações desenfreadas até a criação das cotas de prorationing."],
  ["subsolo_privado", "Subsolo privado (mineral rights)", "subsolo privado|direitos minerais|mineral rights", "Nos EUA, ao contrário da maioria dos países, os direitos sobre o subsolo pertencem em regra ao proprietário privado da terra e podem ser vendidos ou arrendados separadamente da superfície, fator decisivo para acelerar o shale."],
  ["shale_gas", "Shale gas (gás de folhelho)", "shale gas|gás de folhelho|gás de xisto", "Gás natural aprisionado nos poros microscópicos de rochas sedimentares de baixíssima permeabilidade (folhelhos), cuja extração comercial exigiu combinar perfuração horizontal e fraturamento hidráulico."],
  ["tight_oil", "Tight oil", "tight oil", "Petróleo leve contido em folhelhos ou arenitos muito compactos (como Bakken, Eagle Ford e Permian), extraído com as mesmas técnicas de fraturamento multiestágio usadas no shale gas."],
  ["fracking", "Fraturamento hidráulico (fracking)", "fraturamento hidráulico|fraturamento|fracking", "Injeção sob alta pressão de água, areia e aditivos para abrir microfraturas na rocha-reservatório impermeável, permitindo que o óleo e o gás fluam até o poço."],
  ["slickwater", "Slickwater", "slickwater", "Fluido de fraturamento composto por mais de 98% de água com pequeno aditivo redutor de atrito e areia, desenvolvido por George Mitchell em 1998 para substituir géis viscosos caros e destravar o Barnett Shale."],
  ["perf_horizontal", "Perfuração horizontal", "perfuração horizontal|poços horizontais", "Técnica de desviar o poço a cerca de 90° dentro da camada de rocha produtora por 1,5 km a 5 km, multiplicando a área de contato com o folhelho."],
  ["propante", "Propante (frac sand)", "propante|frac sand", "Grãos de areia selecionada ou cerâmica bombeados com o fluido de fraturamento para manter as microfraturas abertas após o alívio da pressão."],
  ["prorationing", "Prorationing", "prorationing", "Sistema regulatório operado pela Texas Railroad Commission entre 1932 e 1971 que fixava cotas mensais máximas de extração por poço para evitar desperdício físico e colapso de preços."],
  ["trrc", "Texas Railroad Commission (RRC)", "Texas Railroad Commission|RRC", "Órgão regulador texano criado em 1891 que assumiu o controle da produção petrolífera estadual em 1919–1932 e atuou de fato como regulador mundial de preços antes da OPEP."],
  ["sete_irmas", "Sete Irmãs", "Sete Irmãs", "Grupo das sete grandes petroleiras ocidentais que dominaram a oferta mundial de petróleo até os anos 1970: Exxon (Esso), Mobil, Chevron, Texaco, Gulf, Shell e BP."],
  ["pico_hubbert", "Pico de Hubbert", "pico de Hubbert|Hubbert", "Previsão feita em 1956 pelo geofísico M. King Hubbert de que a produção convencional dos EUA atingiria o máximo por volta de 1970 e depois cairia em curva em sino — confirmada em 1970 antes da virada do tight oil."],
  ["spr", "SPR (Reserva Estratégica)", "SPR|Reserva Estratégica", "Strategic Petroleum Reserve: estoques federais de petróleo bruto armazenados desde 1977 em cavernas de sal subterrâneas no Texas e na Louisiana (capacidade nominal de ≈ 714 milhões de barris) para enfrentar crises de abastecimento."],
  ["veto_export", "Veto à exportação de óleo (1975–2015)", "veto às exportações|veto à exportação|veto de 40 anos", "Proibição instituída pela Lei EPCA de 1975 após o embargo árabe que impedia vender petróleo bruto americano no exterior (salvo exceções como Canadá e Alasca), revogada pelo Congresso em dezembro de 2015."],
  ["wti", "WTI (West Texas Intermediate)", "WTI", "Petróleo leve e doce (≈ 39,6° API, baixo enxofre) que serve como principal referência de preço da América do Norte, com liquidação física nos tanques de Cushing, Oklahoma."],
  ["brent", "Brent", "Brent", "Principal referência marítima internacional de petróleo no Atlântico; desde 2023 passou a incluir cargas de WTI Midland americano embarcadas na Costa do Golfo."],
  ["cushing", "Cushing (Oklahoma)", "Cushing", "Cidade de Oklahoma conhecida como 'encruzilhada dos oleodutos do mundo', onde grandes parques de tanques servem como ponto de entrega do contrato futuro de WTI na NYMEX."],
  ["henry_hub", "Henry Hub", "Henry Hub", "Centro de distribuição em Erath (Louisiana) que conecta 13 gasodutos interestaduais e estaduais, escolhido em 1990 pela NYMEX como referência nacional do preço do gás natural (em US$/MMBtu)."],
  ["waha", "Waha Hub", "Waha", "Ponto de negociação de gás no oeste do Texas (Bacia Permian), famoso por registrar preços negativos em 2019 e 2024 quando o gás associado supera a capacidade dos gasodutos rumo ao Golfo."],
  ["ttf", "TTF", "TTF", "Title Transfer Facility (Países Baixos): principal índice de referência do gás natural na Europa, cotado em US$/MMBtu ou EUR/MWh."],
  ["jkm", "JKM", "JKM", "Japan Korea Marker (Platts): principal referência do mercado à vista de GNL entregue no Nordeste Asiático (Japão, Coreia do Sul, China e Taiwan)."],
  ["mmbtu", "MMBtu", "MMBtu", "Milhão de unidades térmicas britânicas (≈ 28,26 m³ de gás natural padrão), unidade de cotação usada em Henry Hub, TTF e JKM."],
  ["kbpd", "kbpd e Mbpd", "kbpd|Mbpd", "Mil barris por dia (kbpd) e milhões de barris por dia (Mbpd); 1 barril equivale a ≈ 159 litros."],
  ["mm3d", "Mm³/d e Bcf/d", "Mm³/d|Bcf/d", "Milhões de metros cúbicos por dia (Mm³/d) e bilhões de pés cúbicos por dia (Bcf/d; 1 Bcf/d ≈ 28,3 Mm³/d), unidades para fluxo de gás natural."],
  ["ferc", "FERC", "FERC", "Federal Energy Regulatory Commission: agência federal americana que regula o transporte interestadual de gás natural, a construção de gasodutos interestaduais e o licenciamento de terminais de GNL."],
  ["acesso_aberto", "Acesso aberto (Ordens 436 e 636)", "Ordens? 436|Ordem 636|acesso aberto|desverticaliza", "Reformas da FERC entre 1985 e 1992 que obrigaram as transportadoras de gás a separar a venda da molécula do aluguel da capacidade do duto, criando competição nacional."],
  ["coal_to_gas", "Substituição carvão–gás", "coal-to-gas|substituem o carvão|carvão", "Migração da geração elétrica americana de usinas a carvão para ciclos combinados a gás natural a partir de 2009, impulsionada pelo Henry Hub abaixo de US$ 3–4/MMBtu."],
  ["gas_associado", "Gás associado e queima (flaring)", "gás associado|flaring|queima", "Gás natural dissolvido no petróleo bruto (muito abundante no Permian); quando faltam gasodutos, parte é queimada na boca do poço (*flaring*) ou derruba preços locais."],
  ["gnl", "GNL (gás natural liquefeito)", "GNL", "Gás natural resfriado a −162 °C para reduzir seu volume em cerca de 600 vezes e permitir o transporte marítimo em navios metaneiros."],
  ["trem_gnl", "Trem de liquefação", "trens? de liquefação|trem modular", "Unidade industrial de resfriamento e purificação que converte gás natural gasoso em GNL líquido; grandes terminais como Sabine Pass operam vários trens em paralelo."],
  ["jones_act", "Jones Act", "Jones Act", "Lei marítima de 1920 que exige que o transporte de cargas entre portos americanos seja feito por navios construídos, registrados e tripulados nos EUA — razão pela qual a Costa Leste muitas vezes importa GNL ou derivados do exterior em vez de recebê-los do Golfo."],
  ["loop", "LOOP", "LOOP", "Louisiana Offshore Oil Port: único terminal offshore em águas profundas dos EUA capaz de receber e embarcar superpetroleiros VLCC totalmente carregados (≈ 2 milhões de barris)."],
  ["taps", "TAPS (Trans-Alaska Pipeline)", "TAPS|Trans-Alaska", "Oleoduto de 1.288 km construído entre 1974 e 1977 ligando Prudhoe Bay, no oceano Ártico, ao porto livre de gelo de Valdez, no Pacífico."],
  ["opep", "OPEP e OPEP+", "OPEP\\+?", "Organização dos Países Exportadores de Petróleo (1960) e sua aliança ampliada com a Rússia e outros produtores desde 2016 (OPEP+), principal contrapeso de oferta ao shale americano."],
  ["lower_48", "Lower 48", "Lower 48", "Os 48 estados contíguos dos Estados Unidos (excluindo Alasca e Havaí), onde se concentra toda a revolução do shale gas e do tight oil."],
  ["duc", "DUC (poço não completado)", "DUC", "Drilled but Uncompleted well: poço já perfurado mas ainda sem o fraturamento hidráulico final, usado pelas operadoras de shale como estoque rápido de produção futura."],
  ["disciplina_capital", "Disciplina de capital", "disciplina de capital", "Mudança estratégica adotada após 2019–2020 pelas produtoras de shale: em vez de priorizar crescimento máximo a qualquer custo, limitam o reinvestimento para gerar caixa livre, dividendos e recompra de ações."],
  ["condensado", "Condensado e LGNs (NGLs)", "condensado|LGNs?", "Hidrocarbonetos ultraleves (etano, propano, butano e gasolina natural) separados do gás úmido em UPGNs; impulsionam a petroquímica americana e grandes exportações."],
  ["boe", "boe e Mtep", "boe|Mtep", "Barril de óleo equivalente (soma energética de óleo e gás) e milhões de toneladas equivalentes de petróleo (1 Mtep/ano ≈ 20,08 kbpd de óleo)."]
];

const TRAILS = [
  {
    id: "shale-gas",
    t: "Revolução do shale gas: do Barnett ao GNL global",
    sub: "1981–2026 · como o folhelho derrubou o Henry Hub e redesenhou o mapa mundial do gás",
    ideia: "Em três décadas, a combinação de fraturamento hidráulico com slickwater e perfuração horizontal transformou rochas impermeáveis no Barnett, Marcellus e Haynesville na maior fonte de gás do planeta.",
    L: { p: "g", on: ["lFld", "lPip", "lHub", "lLng", "lBas", "lCtry", "lNames", "lFlow"] },
    s: [
      {
        y: 1998,
        v: [-97.5, 32.9, 6.2],
        t: "O laboratório de Mitchell no Barnett Shale",
        x: [
          "Nos anos 1980 e 1990, a maioria dos geólogos considerava o folhelho apenas a rocha-mãe do gás, impermeável demais para produzir em escala econômica. Os preços altos nos anos 1970 e incentivos fiscais à pesquisa de gás não convencional mantiveram poucos independentes insistindo.",
          "Entre **1981 e 1998**, **George Mitchell** perfurou dezenas de poços no **Barnett Shale**, ao norte de Fort Worth (Texas). Em **1998**, o engenheiro Nick Steinsberger substituiu géis viscosos caros por **slickwater** — água com pequeno aditivo redutor de atrito e areia — cortando o custo do poço pela metade.",
          "A descoberta provou que a rocha compacta podia liberar gás de forma contínua, abrindo caminho para transformar as bacias americanas."
        ],
        o: "o Barnett Shale fica na Bacia de Fort Worth, vizinho à região metropolitana de Dallas–Fort Worth.",
        hl: { b: ["Fort Worth (Barnett)"], f: ["Barnett Shale (Fort Worth)"] },
        ch: { m: "b", f: "g", r: [1985, 2005], k: "Fort Worth (Barnett)" }
      },
      {
        y: 2002,
        v: [-97.4, 32.8, 5.6],
        t: "A combinação fracking + perfuração horizontal",
        x: [
          "Os primeiros poços de Mitchell no Barnett ainda eram verticais, limitando a área drenada no interior da camada fina de folhelho.",
          "Em **2002**, a **Devon Energy** comprou a **Mitchell Energy** por **US$ 3,5 bilhões** e acoplou o fraturamento com *slickwater* à **perfuração horizontal** multiestágio, percorrendo quilômetros dentro da rocha. A produção do Barnett saltou rapidamente acima de 5 Bcf/d.",
          "Esse casamento tecnológico virou o manual padrão de toda a indústria dos EUA e foi imediatamente levado por concorrentes a bacias de gás e petróleo em todo o país."
        ],
        o: "no gráfico de bacias em gás, a Bacia de Fort Worth (Barnett) inaugura a inclinação ascendente dos anos 2000.",
        hl: { b: ["Fort Worth (Barnett)"], f: ["Barnett Shale (Fort Worth)"] },
        ch: { m: "b", f: "g", r: [1995, 2012], k: "Fort Worth (Barnett)", a: [[2002, "Devon + Mitchell"]] }
      },
      {
        y: 2008,
        v: [-78.2, 40.8, 5.1],
        t: "Marcellus e Utica reerguem os Apalaches",
        x: [
          "Até meados dos anos 2000, o Nordeste dos EUA recebia quase todo o seu gás natural da Costa do Golfo por grandes gasodutos como o Transco e o TETCO.",
          "A partir de **2004–2008**, **Range Resources**, **EQT** e **Chesapeake** aplicaram o método do Barnett na gigantesca formação **Marcellus** (Pensilvânia e Virgínia Ocidental) e logo depois no **Utica** (Ohio). Juntos, os Apalaches passaram a entregar mais de **30 Bcf/d** — cerca de um terço de todo o gás americano.",
          "Os dutos que antes levavam gás do Golfo ao Leste tiveram o fluxo revertido ou ganharam conexões como **Rover** e **Mountain Valley Pipeline**, mudando a geografia energética da América do Norte."
        ],
        o: "observe o maciço dos Apalaches estendendo-se de Nova York e Pensilvânia até Ohio e Virgínia Ocidental.",
        hl: {
          b: ["Apalaches (Marcellus / Utica)"],
          f: ["Marcellus (Pensilvânia / WV)", "Utica (Ohio / PA)"],
          p: ["Rover Pipeline (Marcellus–Midwest)", "Columbia Gas Appalachian", "Mountain Valley Pipeline (MVP)"]
        },
        ch: { m: "b", f: "g", r: [2004, 2025], k: "Apalaches (Marcellus / Utica)", big: 1 }
      },
      {
        y: 2012,
        v: [-97.8, 32.0, 4.4],
        t: "Haynesville e o gás associado do Permian",
        x: [
          "Além dos Apalaches, a Costa do Golfo ganhou fonte própria em grande profundidade com **Haynesville–Bossier** (2008, Louisiana/Texas) e **Fayetteville Shale** (Arkansas).",
          "A partir de **2012–2018**, soma-se a isso uma segunda onda: o **gás associado** extraído junto com o *tight oil* na **Bacia Permian**. Em 2019, a falta de gasodutos fez o preço em **Waha Hub** cair abaixo de zero até a entrada dos dutos **Permian Highway** e **Matterhorn Express**.",
          "Situados a poucas dezenas de quilômetros dos polos industriais e dos portos da Louisiana e do Texas, Haynesville e Permian garantiram oferta abundante na porta dos terminais exportadores."
        ],
        o: "Haynesville e o corredor de gasodutos do Permian convergem diretamente para a Costa do Golfo.",
        hl: {
          b: ["Haynesville", "Permian (Midland / Delaware)"],
          f: ["Haynesville–Bossier", "Fayetteville Shale", "Permian — Bacia Delaware"],
          h: ["Waha Hub (Permian, TX)", "Henry Hub (Erath, Louisiana)"],
          p: ["Permian Highway Pipeline (PHP)", "Matterhorn Express (Permian–Golfo)"]
        },
        ch: { m: "b", f: "g", r: [2006, 2025], k: "Haynesville" }
      },
      {
        y: 2015,
        v: [-91.0, 34.0, 3.8],
        t: "Henry Hub a 2 dólares e o fim do carvão",
        x: [
          "Nos anos 2000, temendo escassez, as empresas haviam construído terminais para importar GNL enquanto o gás em **Henry Hub** chegava a superar US$ 8–12/MMBtu.",
          "A explosão do *shale gas* derrubou o Henry Hub para a faixa de **US$ 2–4/MMBtu** entre **2009 e 2016**, descolando o preço americano do **TTF** europeu e do **JKM** asiático. Com gás tão barato, usinas termelétricas de ciclo combinado substituíram rapidamente o **carvão** na geração elétrica dos EUA.",
          "A redução da participação do carvão de quase metade para menos de um quinto da eletricidade derrubou as emissões elétricas de carbono e deu vantagem competitiva à indústria petroquímica da Costa do Golfo."
        ],
        o: "compare nos gráficos de preço como Henry Hub cai e permanece muito abaixo das curvas de gás da Europa e da Ásia.",
        hl: { h: ["Henry Hub (Erath, Louisiana)"], b: ["Apalaches (Marcellus / Utica)", "Haynesville"] },
        ch: { m: "", f: "g", r: [2005, 2020], a: [[2009, "Henry Hub desaba"], [2015, "gás > carvão"]] }
      },
      {
        y: 2024,
        v: [-92.5, 29.2, 5.2],
        t: "De importadores a maiores exportadores de GNL",
        x: [
          "Com gás sobrando e terminais de regaseificação ociosos na Costa do Golfo, grupos como a **Cheniere Energy** e a **Venture Global** investiram dezenas de bilhões para reverter as instalações e liquefazer gás.",
          "Após o embarque inaugural de **Sabine Pass LNG** em fevereiro de **2016**, entraram em operação **Cove Point**, **Cameron**, **Freeport**, **Corpus Christi**, **Elba Island**, **Calcasieu Pass** e **Plaquemines** (fim de 2024). Em **2023–2024**, os EUA superaram Catar e Austrália como **maiores exportadores mundiais de GNL**.",
          "Após o corte do gás russo em 2022, mais de 60% das cargas americanas passaram a abastecer a Europa, consolidando o gás do *shale* como peça central da geopolítica transatlântica."
        ],
        o: "os terminais de GNL formam um cinturão exportador ao longo da Costa do Golfo entre Corpus Christi e o delta do Mississippi.",
        hl: {
          l: ["Sabine Pass LNG (LA)", "Corpus Christi LNG (TX)", "Cameron LNG (LA)", "Freeport LNG (TX)", "Calcasieu Pass LNG (LA)", "Plaquemines LNG (LA)"],
          s: ["Golfo dos EUA → Europa (GNL)", "Golfo dos EUA → Ásia via Panamá (GNL)"]
        },
        ch: { m: "t", f: "g", r: [2014, 2025], big: 1 }
      }
    ]
  },
  {
    id: "permian-tight",
    t: "Do Poço Drake ao Permian: a volta ao topo",
    sub: "1859–2026 · ascensão, pico de 1970, declínio e renascimento pelo tight oil",
    ideia: "Os Estados Unidos lideraram o petróleo por um século, entraram em declínio após 1970 e voltaram ao primeiro lugar mundial ao aplicar o fraturamento em Bakken, Eagle Ford e na Bacia Permian.",
    L: { p: "o", on: ["lFld", "lPip", "lHub", "lBas", "lCtry", "lNames"] },
    s: [
      {
        y: 1901,
        v: [-88.0, 35.0, 3.7],
        t: "Titusville e Spindletop inauguram a escala industrial",
        x: [
          "Durante quase meio século após o **Poço Drake** (1859), na Pensilvânia, o petróleo americano foi refinado sobretudo em querosene de iluminação sob o domínio da **Standard Oil**.",
          "Em **10 de janeiro de 1901**, o jorro de **Spindletop**, em Beaumont (Texas), liberou até **75 mil barris por dia**, uma vazão que o mundo ainda não tinha visto, inaugurando a era do óleo combustível, da **Texaco** e da **Gulf Oil**.",
          "Seguidos por **Glenn Pool** (1905) em Oklahoma e **Midway-Sunset** (1909) na Califórnia, os EUA consolidaram-se como o maior produtor mundial com larga folga."
        ],
        o: "o eixo produtivo salta dos Apalaches (Titusville) para o Golfo do Texas (Spindletop) e Oklahoma.",
        hl: {
          f: ["Titusville (Poço Drake)", "Spindletop", "Glenn Pool / Cushing", "Midway-Sunset"],
          b: ["Apalaches (Marcellus / Utica)", "East Texas / Gulf Coast"]
        },
        ch: { m: "", f: "o", r: [1859, 1925], a: [[1901, "Spindletop"]] }
      },
      {
        y: 1932,
        v: [-97.2, 31.8, 5.2],
        t: "East Texas e a regulação da oferta",
        x: [
          "Sob a **Regra da Captura**, cada descoberta gerava uma floresta de torres tentando drenar o reservatório antes do vizinho.",
          "Em **1930**, a descoberta do campo gigante de **East Texas (Black Giant)** fez a oferta explodir durante a Grande Depressão, derrubando o barril para perto de **US$ 0,15** em 1931. Em **1931–1935**, a **Texas Railroad Commission (RRC)** e a Lei Connally impuseram o sistema de cotas (*prorationing*).",
          "Ao calibrar a extração texana para estabilizar preços, a RRC manteve capacidade ociosa estratégica nos EUA por quatro décadas, inclusive abastecendo os Aliados na Segunda Guerra."
        ],
        o: "East Texas (Black Giant) fica a leste de Dallas e próximo aos dutos que ligavam a Costa do Golfo ao Meio-Oeste e ao Atlântico.",
        hl: {
          f: ["East Texas (Black Giant)", "Yates", "Oklahoma City"],
          b: ["East Texas / Gulf Coast", "Permian (Midland / Delaware)"]
        },
        ch: { m: "", f: "o", r: [1925, 1960], a: [[1930, "East Texas"], [1932, "Cotas RRC"]] }
      },
      {
        y: 1970,
        v: [-98.0, 38.0, 3.2],
        t: "Pico de 1970 e dependência crescente de importações",
        x: [
          "Em 1956, o geofísico **M. King Hubbert** havia previsto que a extração de petróleo convencional dos EUA atingiria seu máximo por volta de 1970.",
          "Em **1970**, a produção americana de óleo bruto alcançou **≈ 9,6 Mbpd** e começou a declinar de forma persistente. Em **março de 1971**, a Texas RRC liberou 100% da capacidade, encerrando a capacidade ociosa dos EUA.",
          "Com consumo crescente, o país passou a depender cada vez mais de importações da OPEP, sofrendo diretamente os choques de **1973** e **1979**."
        ],
        o: "no gráfico nacional de petróleo, 1970 marca o topo do primeiro grande ciclo histórico antes da queda até 2008.",
        hl: { b: ["East Texas / Gulf Coast", "Permian (Midland / Delaware)", "Anadarko / Mid-Continent"] },
        ch: { m: "", f: "o", r: [1955, 1995], a: [[1970, "Pico de Hubbert (9,6 Mbpd)"]], big: 1 }
      },
      {
        y: 1977,
        v: [-149.0, 65.5, 3.4],
        t: "Alasca e Golfo profundo apenas freiam a queda",
        x: [
          "Para compensar o declínio dos campos maduros em terra no Texas e na Califórnia, a indústria abriu duas fronteiras remotas e caras.",
          "Em **1977**, o oleoduto **TAPS** começou a escoar até 2 Mbpd do supergigante de **Prudhoe Bay** (Alasca). Nos anos 1990, plataformas como **Mars** e depois **Thunder Horse** (2008) impulsionaram o **Golfo do México profundo**.",
          "Ainda assim, nenhuma das duas províncias bastou para reverter a queda nacional: em **2008**, a produção americana de petróleo bruto caiu para **≈ 5,0 Mbpd**, o menor patamar desde 1946."
        ],
        o: "o eixo do Alasca desce pelo TAPS de Prudhoe Bay até Valdez, enquanto no outro extremo está o Golfo profundo.",
        hl: {
          b: ["North Slope (Alasca)", "Golfo do México (Offshore)"],
          f: ["Prudhoe Bay", "Kuparuk River"],
          p: ["Trans-Alaska Pipeline (TAPS)"],
          h: ["Valdez Marine Terminal (AK)"]
        },
        ch: { m: "b", f: "o", r: [1968, 2008], k: "North Slope (Alasca)" }
      },
      {
        y: 2011,
        v: [-100.5, 38.0, 3.4],
        t: "Bakken e Eagle Ford provam o tight oil",
        x: [
          "Quando o barril voltou a superar US$ 80–100 no fim dos anos 2000 e o preço do gás desabou, engenheiros da **EOG**, **Continental** e **Devon** adaptaram o fraturamento multiestágio para rochas ricas em petróleo.",
          "Entre **2008 e 2013**, **Bakken / Three Forks** (Dakota do Norte) e **Eagle Ford** (sul do Texas) saltaram de quase zero para mais de **1 milhão de barris/dia** cada, provando que o *tight oil* era escalável e rápido de perfurar.",
          "A extração americana inverteu 38 anos de declínio e começou uma escalada sem precedentes na história mundial."
        ],
        o: "no mapa e no gráfico de bacias, Bakken (norte) e Eagle Ford (sul) abrem o novo ciclo petrolífero.",
        hl: {
          b: ["Williston (Bakken)", "Eagle Ford"],
          f: ["Bakken / Three Forks", "Eagle Ford"]
        },
        ch: { m: "b", f: "o", r: [2005, 2020], k: "Williston (Bakken)" }
      },
      {
        y: 2024,
        v: [-102.5, 31.9, 5.4],
        t: "Permian leva os EUA acima de qualquer rival",
        x: [
          "O golpe decisivo veio no oeste do Texas e sudeste do Novo México, onde a **Bacia Permian** (sub-bacias **Midland** e **Delaware**) guardava múltiplas camadas empilhadas de rochas produtoras.",
          "Superando a guerra de preços da OPEP (2014–2016) e a queda pandêmica de 2020, o Permian atingiu **≈ 6 Mbpd** sozinho e empurrou a produção americana de óleo bruto para recordes acima de **13,2 Mbpd** em **2024** (mais de 20 Mbpd somando LGNs).",
          "Após megafusões como **ExxonMobil–Pioneer** e **Diamondback–Endeavor**, os EUA passaram a produzir mais petróleo que qualquer país na história."
        ],
        o: "no gráfico de bacias e no painel Mundo, a disparada do Permian coloca os Estados Unidos isolados na liderança global.",
        hl: {
          b: ["Permian (Midland / Delaware)"],
          f: ["Permian — Bacia Delaware", "Permian — Bacia Midland", "Spraberry Trend"],
          p: ["EPIC / Gray Oak (Permian–Corpus Christi)", "Permian Express / BridgeTex"]
        },
        ch: { m: "b", f: "o", r: [2010, 2025], k: "Permian (Midland / Delaware)", big: 1 }
      }
    ]
  },
  {
    id: "mercados-dutos",
    t: "Dutos, Cushing e Henry Hub: a infraestrutura do preço",
    sub: "1870–2026 · como oleodutos, gasodutos e estocagem formam os preços globais",
    ideia: "A logística privada americana — com subsolo dos proprietários e redes abertas pela FERC — criou os dois referenciais mais líquidos da energia: WTI em Cushing e gás em Henry Hub.",
    L: { p: "a", on: ["lPip", "lHub", "lLng", "lFld", "lBas", "lNames", "lFlow"] },
    s: [
      {
        y: 1879,
        v: [-79.5, 41.2, 5.0],
        t: "Standard Oil e o poder sobre oleodutos e ferrovias",
        x: [
          "Desde Titusville, quem controlava o transporte do poço à refinaria controlava a margem de lucro de toda a indústria.",
          "Na década de **1870**, a **Standard Oil** fechou descontos secretos com ferrovias e ergueu uma rede privada de oleodutos — desafiada pelo primeiro tronco de longa distância, o **Tidewater** (1879) — até que a **Lei Hepburn (1906)** submeteu oleodutos interestaduais ao regime de *common carrier* (acesso público regulado).",
          "Em **1911**, a Suprema Corte desmembrou o truste, separando empresas regionais de transporte, produção e refino."
        ],
        o: "os primeiros dutos cruciais atravessavam as montanhas da Pensilvânia até o litoral atlântico.",
        hl: { f: ["Titusville (Poço Drake)"], h: ["Bayway / Filadélfia (NJ/PA)"] },
        ch: { m: "", f: "o", r: [1865, 1915], a: [[1911, "Fim Standard Oil"]] }
      },
      {
        y: 1943,
        v: [-85.5, 34.5, 3.8],
        t: "Big Inch e Colonial ligam o Golfo ao Atlântico",
        x: [
          "Antes da Segunda Guerra, quase todo o petróleo do Texas chegava à Costa Leste por navios-tanque costeiros — vulneráveis aos submarinos alemães em 1942.",
          "O governo financiou os dutos emergenciais **Big Inch** (óleo, 1943) e **Little Big Inch** (derivados, 1944) entre o Texas e Nova York/Pensilvânia, convertidos para gás (**TETCO**) no pós-guerra; em **1963**, entrou em operação o **Colonial Pipeline**, até hoje a principal artéria de gasolina e diesel de Houston a Nova York.",
          "Essa espinha dorsal integrou os centros de refino da Costa do Golfo (Port Arthur, Baytown, Beaumont, Baton Rouge) ao maior mercado consumidor do país."
        ],
        o: "acompanhe os corredores paralelos ligando o Golfo do Texas e da Louisiana ao corredor Filadélfia–Nova York.",
        hl: {
          p: ["Big Inch (Texas–NY/PA)", "Little Big Inch (derivados)", "Colonial Pipeline (Houston–NY)", "Texas Eastern (TETCO)"],
          h: ["Houston Ship Channel (TX)", "Bayway / Filadélfia (NJ/PA)", "Motiva Port Arthur (TX)"]
        },
        ch: { m: "", f: "o", r: [1935, 1970], a: [[1943, "Big Inch"]] }
      },
      {
        y: 1983,
        v: [-96.8, 35.9, 5.2],
        t: "Cushing torna-se o ponto de entrega do WTI",
        x: [
          "Com a desregulamentação dos preços do petróleo por Ronald Reagan em **1981**, o setor precisava de um contrato transparente para proteger produtores e refinarias da volatilidade da OPEP.",
          "Em março de **1983**, a bolsa **NYMEX** lançou o contrato futuro de **WTI (West Texas Intermediate)** escolhendo os gigantescos parques de tanques de **Cushing (Oklahoma)** — ponto de encontro de oleodutos do Texas, Meio-Continente e Canadá — como local de entrega física.",
          "Cushing transformou-se no termômetro diário do petróleo norte-americano, embora gargalos locais em 2011–2013 e a pandemia em 2020 tenham mostrado o peso físico da sua capacidade de estocagem."
        ],
        o: "Cushing concentra cruzamentos de dutos vindos do norte (Canadá/Bakken) e do sul (Texas/Permian).",
        hl: {
          h: ["Cushing (Oklahoma — Hub WTI)"],
          f: ["Glenn Pool / Cushing"],
          p: ["Seaway (Cushing–Freeport)", "Keystone (Canadá–Cushing/Golfo)"]
        },
        ch: { m: "", f: "o", r: [1975, 1995], a: [[1983, "WTI em Cushing"]] }
      },
      {
        y: 1990,
        v: [-92.0, 30.0, 5.3],
        t: "Henry Hub e a desregulamentação dos gasodutos",
        x: [
          "Até os anos 1980, companhias de gasodutos compravam gás na boca do poço e o revendiam sob contratos rígidos e preços controlados, gerando escassez artificial.",
          "Entre **1985 e 1992**, as **Ordens 436 e 636 da FERC** obrigaram as transportadoras a oferecer **acesso aberto** de transporte separado da comercialização. Em **1990**, a NYMEX estreou os futuros de gás no **Henry Hub** (Erath, Louisiana), onde se cruzavam 13 dutos.",
          "O sistema líquido e competitivo resultante foi essencial para que milhares de pequenos produtores de *shale* conseguissem vender gás rapidamente sem construir infraestrutura própria."
        ],
        o: "Henry Hub fica no sul da Louisiana, conectado ao Transco, Tennessee Gas, Texas Eastern e depois a Sabine Pass.",
        hl: {
          h: ["Henry Hub (Erath, Louisiana)"],
          p: ["Transco (Golfo–Nova York)", "Tennessee Gas Pipeline", "Henry Hub–Sabine Pass Feeder"]
        },
        ch: { m: "", f: "g", r: [1982, 2005], a: [[1990, "Henry Hub NYMEX"]] }
      },
      {
        y: 2019,
        v: [-99.2, 30.5, 4.7],
        t: "Gargalos no Permian e novos dutos ao Golfo",
        x: [
          "Quando o *tight oil* explodiu no Bakken e no Permian, a produção cresceu mais rápido que os tubos. Em 2011–2013, o WTI em Cushing chegou a valer US$ 20 abaixo do Brent até a reversão do **Seaway** e do **Capline**.",
          "A partir de **2018–2024**, grandes dutos como **EPIC**, **Gray Oak**, **Permian Highway (PHP)** e **Matterhorn Express** abriram corredores diretos do oeste do Texas até **Corpus Christi** e **Houston** — enquanto nos Apalaches o **Mountain Valley Pipeline (MVP)** só venceu travas judiciais em 2024.",
          "No sentido norte, projetos como **Dakota Access** (concluído em 2017) e **Keystone XL** (cancelado em 2021) tornaram-se símbolos de conflito ambiental e político."
        ],
        o: "observe os corredores paralelos que ligam o Permian (Waha) ao porto de Corpus Christi e a Houston.",
        hl: {
          h: ["Waha Hub (Permian, TX)", "Complexo de Refino Corpus Christi (TX)", "Houston Ship Channel (TX)"],
          p: ["EPIC / Gray Oak (Permian–Corpus Christi)", "Permian Highway Pipeline (PHP)", "Matterhorn Express (Permian–Golfo)", "Dakota Access (DAPL — Bakken–IL)", "Keystone XL (cancelado)"]
        },
        ch: { m: "t", f: "o", r: [2010, 2025] }
      },
      {
        y: 2024,
        v: [-93.5, 29.0, 4.9],
        t: "Sabine Pass e Corpus Christi conectam ao mundo",
        x: [
          "Após a revogação do veto ao óleo bruto (2015) e o início do GNL (2016), o centro de gravidade da formação de preços deslocou-se do interior para o litoral da Costa do Golfo.",
          "Com **LOOP** (único porto em águas profundas para superpetroleiros VLCC), **Corpus Christi**, **Houston Ship Channel** e os gigantes de GNL (**Sabine Pass**, **Freeport**, **Cameron**, **Plaquemines**), o WTI Midland foi incorporado em **2023** ao próprio cálculo internacional do **Brent**.",
          "A logística interna americana passou assim a ditar preços de referência tanto do petróleo do Atlântico quanto do gás na Europa e na Ásia."
        ],
        o: "os terminais portuários e de GNL da Costa do Golfo conectam diretamente a malha interna dos EUA às rotas oceânicas.",
        hl: {
          h: ["LOOP — Louisiana Offshore Oil Port", "Houston Ship Channel (TX)", "Complexo de Refino Corpus Christi (TX)"],
          l: ["Sabine Pass LNG (LA)", "Corpus Christi LNG (TX)", "Freeport LNG (TX)", "Plaquemines LNG (LA)"],
          s: ["Golfo dos EUA → Europa (petróleo WTI)", "Golfo dos EUA → Europa (GNL)"]
        },
        ch: { m: "t", f: "g", r: [2015, 2025], big: 1 }
      }
    ]
  },
  {
    id: "geopolitica-eua",
    t: "Da vulnerabilidade à independência energética",
    sub: "1945–2026 · OPEP, choques, SPR, Oriente Médio e o novo poder do GNL",
    ideia: "Do pacto com a Arábia Saudita aos embargos dos anos 1970, os EUA moldaram sua política externa pela segurança do petróleo — até o shale inverter sua balança comercial em 2019.",
    L: { p: "a", on: ["lCtry", "lNames", "lHub", "lLng", "lFld", "lBas", "lSea", "lFlow"] },
    s: [
      {
        y: 1945,
        v: [-20.0, 31.0, 1.5],
        t: "Segurança energética e o elo saudita no pós-guerra",
        x: [
          "Embora fossem o maior produtor global na Segunda Guerra Mundial, os estrategistas de Washington já temiam o esgotamento das reservas domésticas diante da reconstrução da Europa e do Japão.",
          "Em **14 de fevereiro de 1945**, o presidente **Franklin D. Roosevelt** reuniu-se com o rei **Ibn Saud** no *USS Quincy*, consolidando a proteção americana em troca do acesso estável ao petróleo saudita explorado pelo consórcio americano **Aramco**.",
          "Por quase trinta anos, o fluxo do Golfo Pérsico e da Venezuela sustentou o crescimento ocidental com barril abaixo de US$ 3."
        ],
        o: "a rota entre o Golfo Pérsico e a Costa Leste tornou-se um eixo estratégico da política externa dos EUA.",
        hl: { c: ["Arábia Saudita", "Venezuela"], s: ["Oriente Médio → EUA (importação histórica)"] },
        ch: { m: "", f: "o", r: [1945, 1975], a: [[1945, "Pacto USS Quincy"]] }
      },
      {
        y: 1975,
        v: [-80.0, 32.0, 3.2],
        t: "Embargo de 1973, veto de exportação e SPR",
        x: [
          "Após o pico doméstico de 1970, a capacidade ociosa dos EUA desapareceu exatamente quando a OPEP ganhou poder de mercado.",
          "Em outubro de **1973**, o embargo árabe contra Washington quadruplicou o preço do petróleo; em resposta, o Congresso aprovou a **Lei EPCA (1975)**, criando a **Reserva Estratégica (SPR)** na Costa do Golfo e proibindo a exportação de óleo bruto americano.",
          "Em **1979–1980**, a Revolução Iraniana levou à **Doutrina Carter**, declarando o Golfo Pérsico interesse vital a ser defendido inclusive militarmente."
        ],
        o: "as cavernas de sal da SPR no Texas e na Louisiana tornaram-se o principal colchão americano contra cortes externos.",
        hl: {
          h: ["Reserva Estratégica — SPR (TX/LA)"],
          c: ["Arábia Saudita", "Irã", "Iraque"],
          s: ["Oriente Médio → EUA (importação histórica)"]
        },
        ch: { m: "", f: "o", r: [1965, 1988], b: [1973, 1980], a: [[1973, "Embargo OPEP"], [1975, "SPR + Veto"]], big: 1 }
      },
      {
        y: 2005,
        v: [-45.0, 28.0, 1.4],
        t: "Crises do Golfo Pérsico e dependência de 2005",
        x: [
          "Nas décadas de 1990 e 2000, a queda dos campos convencionais em terra levou os EUA a importarem volumes recordes de petróleo.",
          "Em **2005**, as importações líquidas de petróleo e derivados atingiram o ápice histórico (acima de **12 Mbpd**, cerca de **60% do consumo**), vindas de Canadá, México, Venezuela, Arábia Saudita, Nigéria e Iraque.",
          "O peso geopolítico e o temor de um esgotamento global pareciam irreversíveis pouco antes de o fraturamento hidráulico mudar o tabuleiro."
        ],
        o: "no gráfico de comércio exterior, 2005 marca o ponto máximo das importações líquidas americanas de petróleo.",
        hl: { c: ["Canadá", "México", "Arábia Saudita", "Venezuela", "Nigéria", "Iraque"] },
        ch: { m: "t", f: "o", r: [1995, 2015], a: [[2005, "Pico de importações"]] }
      },
      {
        y: 2015,
        v: [-88.0, 32.0, 3.6],
        t: "Fim do veto em 2015 muda a geopolítica",
        x: [
          "O salto do *tight oil* inundou as refinarias americanas com óleo ultraleve, incompatível com unidades adaptadas para óleo pesado do Canadá e do Golfo.",
          "Em dezembro de **2015**, o Congresso revogou o **veto de 40 anos à exportação de petróleo bruto**, permitindo que navios de Corpus Christi e Houston embarcassem WTI para Europa e Ásia — logo antes da primeira carga de GNL em **Sabine Pass (2016)**.",
          "A medida reduziu o poder da OPEP de estrangular preços globais e deu à diplomacia americana nova flexibilidade em sanções contra Irã e Venezuela."
        ],
        o: "Corpus Christi e Sabine Pass passam a escoar excedentes americanos diretamente para os mercados atlântico e pacífico.",
        hl: {
          h: ["Complexo de Refino Corpus Christi (TX)", "Houston Ship Channel (TX)"],
          l: ["Sabine Pass LNG (LA)"],
          s: ["Golfo dos EUA → Europa (petróleo WTI)", "Golfo dos EUA → Ásia (petróleo)"]
        },
        ch: { m: "t", f: "o", r: [2010, 2022], a: [[2015, "Fim do veto"]] }
      },
      {
        y: 2019,
        v: [-92.0, 34.0, 3.3],
        t: "Balança energética positiva e exportação de WTI",
        x: [
          "Entre 2010 e 2019, as importações de petróleo da Nigéria e de outros fornecedores distantes encolheram, enquanto o Canadá manteve fluxo pesado integrado por dutos.",
          "Em **2019**, somando óleo bruto, derivados (diesel, gasolina, propano), GNL e carvão, os Estados Unidos tornaram-se **exportadores líquidos totais de energia** pela primeira vez desde **1952**.",
          "O país continuou importando óleo pesado canadense e mexicano para otimizar suas refinarias, mas exportando volumes ainda maiores de óleo leve, derivados e gás."
        ],
        o: "no gráfico de comércio, as barras de exportação de óleo e gás ultrapassam as importações no fim da década de 2010.",
        hl: {
          c: ["Canadá", "México", "Países Baixos", "Coreia do Sul", "Brasil"],
          b: ["Permian (Midland / Delaware)", "Apalaches (Marcellus / Utica)"]
        },
        ch: { m: "t", f: "o", r: [2012, 2024], a: [[2019, "Exportador líquido"]] }
      },
      {
        y: 2024,
        v: [-40.0, 38.0, 1.8],
        t: "GNL americano substitui o gás russo na Europa",
        x: [
          "Quando a Rússia invadiu a Ucrânia e cortou as entregas de gás por duto em **2022**, a União Europeia enfrentou risco agudo de apagão industrial e de aquecimento no inverno.",
          "Os Estados Unidos reagiram dobrando os embarques de GNL pelo Atlântico e liberando **180 milhões de barris** da **SPR**, enquanto a produção nacional batia **13+ Mbpd** de óleo e consolidava os EUA como **1º exportador mundial de GNL** em 2023–2024.",
          "Países Baixos, Reino Unido, Alemanha, França e Espanha passaram a ancorar sua segurança energética no gás liquefeito e no WTI vindos da Costa do Golfo."
        ],
        o: "as rotas atlânticas de GNL e WTI ligam diretamente o Golfo dos EUA aos portos da Europa Ocidental.",
        hl: {
          c: ["Alemanha", "Países Baixos", "Reino Unido", "Rússia"],
          l: ["Sabine Pass LNG (LA)", "Corpus Christi LNG (TX)", "Plaquemines LNG (LA)"],
          s: ["Golfo dos EUA → Europa (GNL)", "Golfo dos EUA → Europa (petróleo WTI)"]
        },
        ch: { m: "t", f: "g", r: [2018, 2025], a: [[2022, "Corte gás russo"]], big: 1 }
      }
    ]
  }
];

const READ = [
  [
    ["Daniel Yergin, *O Petróleo* (*The Prize*, 1991), cap. 1–5", "de Titusville e Rockefeller à dissolução da Standard Oil e Spindletop"],
    ["Ron Chernow, *Titan: The Life of John D. Rockefeller, Sr.* (1998)", "a construção do truste, o controle de ferrovias e dutos e o processo antitruste de 1911"],
    ["U.S. Energy Information Administration (EIA), séries históricas estaduais", "Pensilvânia, Texas, Oklahoma e Califórnia na virada do século XX"]
  ],
  [
    ["Daniel Yergin, *O Petróleo* (*The Prize*, 1991), cap. 11, 13, 14, 19 e 20", "a era da gasolina e Teapot Dome, a inundação de East Texas, o acordo de Achnacarry, Big Inch na Guerra e o encontro de Quincy em 1945"],
    ["David F. Prindle, *Petroleum Politics and the Texas Railroad Commission* (1981)", "o funcionamento das cotas de prorationing e a estabilização de preços"],
    ["FERC / Natural Gas Act of 1938, registros históricos", "a regulação federal dos gasodutos após Hugoton–Panhandle"]
  ],
  [
    ["Daniel Yergin, *A Busca* (*The Quest*, 2011), cap. 11", "Hubbert e a previsão do pico petrolífero americano de 1970 (original: *Nuclear Energy and the Fossil Fuels*, 1956)"],
    ["Tyler Priest, *The Offshore Imperative* (2007)", "Ship Shoal 32 e a engenharia marítima no Golfo do México"],
    ["Daniel Yergin, *O Petróleo* (*The Prize*, 1991), cap. 26, 28, 29 e 30", "a OPEP e o regime de cotas de importação, o fim da capacidade ociosa texana em 1971, o embargo de 1973 e o Projeto Independência"]
  ],
  [
    ["Daniel Yergin, *O Petróleo* (*The Prize*, 1991), cap. 32–37", "o ajuste dos anos 1980, o segundo choque, a queda de preços, o mercado de futuros e a Guerra do Golfo"],
    ["FERC, Ordens nº 436 (1985) e nº 636 (1992)", "acesso aberto aos gasodutos e criação do referencial Henry Hub em 1990"],
    ["U.S. DOE & BOEM, relatórios sobre o Golfo profundo", "Deep Water Royalty Relief Act (1995), Mars e Ursa"]
  ],
  [
    ["Daniel Yergin, *A Busca* (*The Quest*, 2011), cap. 15 e 16", "a Revolução do Gás Natural e a persistência de George Mitchell no Barnett Shale"],
    ["Gregory Zuckerman, *The Frackers* (2013)", "o avanço no Marcellus e nas outras bacias"],
    ["Russell Gold, *The Boom* (2014)", "slickwater, perfuração horizontal, queda do Henry Hub e substituição do carvão"],
    ["EIA, *Natural Gas Annual* e *Drilling Productivity Report*", "escalada de Marcellus, Utica, Haynesville e Fayetteville"]
  ],
  [
    ["Bethany McLean, *Saudi America* (2018)", "o boom do tight oil em Bakken, Eagle Ford e Permian e os ciclos de financiamento"],
    ["Daniel Yergin, *O Novo Mapa* (*The New Map*, 2020), cap. 1–2 e 7", "George Mitchell, o xisto, a era do shale e o debate sobre o veto à exportação de petróleo (2015)"],
    ["EIA, *Petroleum Supply Annual*", "gargalos de Cushing, reversão do Seaway e salto produtivo do Permian"]
  ],
  [
    ["EIA, *U.S. Liquefied Natural Gas Exports* (2016–2021)", "Sabine Pass, Corpus Christi, Canal do Panamá ampliado e superávit energético"],
    ["Railroad Commission of Texas & Federal Reserve Bank of Dallas", "preços negativos em Waha (2019), disciplina de capital e o choque do WTI em 2020"],
    ["DOE / FERC, autorizações de terminais de GNL", "reversão de plantas de importação da Costa do Golfo em polos exportadores"]
  ],
  [
    ["EIA, *Monthly Energy Review* e *Short-Term Energy Outlook* (2022–2026)", "recordes acima de 13 Mbpd de óleo, liberação da SPR e liderança mundial em GNL"],
    ["IEA, *Gas Market Report* e *Oil Market Report* (2022–2025)", "o GNL americano na Europa após 2022 e o impacto da consolidação no Permian"],
    ["FERC & U.S. Department of the Interior", "entrada em operação do Mountain Valley Pipeline (2024) e desenvolvimento de Willow"]
  ]
];

const out = { ERAS, EXP, EVENTS, EVTAG, LEADERS, COMP, REG, REGL, REL, GLOSS, TRAILS, READ };

// --- Validation against contract.json ---
const basins = new Set(CONTRACT.basins.map((b) => b.n));
const fields = new Set(CONTRACT.fields);
const pipes = new Set(CONTRACT.pipes);
const hubs = new Set(CONTRACT.hubs);
const lngs = new Set(CONTRACT.lng);
const seas = new Set(CONTRACT.sea);
const companies = new Set(CONTRACT.companies);
const regimes = new Set(Object.keys(CONTRACT.regimes));
const countries = new Set([
  ...CONTRACT.countries,
  "Arábia Saudita", "Canadá", "México", "Rússia", "China", "Reino Unido",
  "Alemanha", "Países Baixos", "Japão", "Coreia do Sul", "Venezuela",
  "Iraque", "Irã", "Catar", "Brasil", "Noruega", "Nigéria", "Guiana"
]);

const errors = [];
const assert = (cond, msg) => { if (!cond) errors.push(msg); };

assert(ERAS.length === 8, `Expected 8 ERAS, got ${ERAS.length}`);
assert(COMP.length === companies.size, `Expected ${companies.size} COMP, got ${COMP.length}`);
for (const c of COMP) assert(companies.has(c.k), `Unknown company key in COMP: ${c.k}`);
for (const rk of Object.keys(REG)) assert(regimes.has(rk), `Unknown regime key in REG: ${rk}`);
for (const rk of regimes) assert(Boolean(REG[rk]), `Missing regime key in REG: ${rk}`);
for (const row of REGL) assert(regimes.has(row[2]), `Unknown regime key in REGL: ${row[2]}`);
for (const r of REL) for (const cn of r[0]) assert(countries.has(cn), `REL country not in contract.countries: ${cn}`);

// Check TRAILS against contract.trails
assert(TRAILS.length === CONTRACT.trails.length, `Expected ${CONTRACT.trails.length} TRAILS, got ${TRAILS.length}`);
for (let i = 0; i < CONTRACT.trails.length; i++) {
  const ct = CONTRACT.trails[i];
  const tr = TRAILS[i];
  assert(tr.id === ct.id, `Trail ${i} id mismatch: ${tr.id} !== ${ct.id}`);
  assert(tr.t === ct.t, `Trail ${tr.id} title mismatch`);
  assert(tr.s.length === ct.stops.length, `Trail ${tr.id} stop count mismatch`);
  let prevY = -Infinity;
  for (let j = 0; j < ct.stops.length; j++) {
    const st = tr.s[j];
    assert(st.t === ct.stops[j], `Trail ${tr.id} stop ${j} title mismatch: "${st.t}" !== "${ct.stops[j]}"`);
    assert(st.y >= prevY, `Trail ${tr.id} stop ${j} year goes backwards: ${st.y} < ${prevY}`);
    prevY = st.y;
    const hl = st.hl || {};
    for (const f of hl.f || []) assert(fields.has(f), `Trail ${tr.id} stop "${st.t}" unknown hl.f: "${f}"`);
    for (const p of hl.p || []) assert(pipes.has(p), `Trail ${tr.id} stop "${st.t}" unknown hl.p: "${p}"`);
    for (const h of hl.h || []) assert(hubs.has(h), `Trail ${tr.id} stop "${st.t}" unknown hl.h: "${h}"`);
    for (const l of hl.l || []) assert(lngs.has(l), `Trail ${tr.id} stop "${st.t}" unknown hl.l: "${l}"`);
    for (const s of hl.s || []) assert(seas.has(s), `Trail ${tr.id} stop "${st.t}" unknown hl.s: "${s}"`);
    for (const b of hl.b || []) assert(basins.has(b), `Trail ${tr.id} stop "${st.t}" unknown hl.b: "${b}"`);
  }
}

// Check ERAS @ targets too
for (const era of ERAS) {
  for (const item of era[3]) {
    const m = item.match(/\|@(\d{4});(.*)$/);
    if (!m) continue;
    const sp = m[2];
    if (sp.startsWith("f:")) assert(fields.has(sp.slice(2)), `ERA unknown field target: ${sp}`);
    else if (sp.startsWith("p:")) assert(pipes.has(sp.slice(2)), `ERA unknown pipe target: ${sp}`);
    else if (sp.startsWith("b:")) assert(basins.has(sp.slice(2)), `ERA unknown basin target: ${sp}`);
    else {
      const pts = sp.split(",").map(Number);
      assert(pts.length >= 2 && pts.every(Number.isFinite), `ERA target not f:/p:/b: or coords: ${sp}`);
    }
  }
}

if (errors.length) {
  console.error("Contract validation failed:");
  errors.forEach((e) => console.error(" -", e));
  process.exit(1);
}

const outPath = path.join(BUILD_DIR, "out_editorial.json");
fs.writeFileSync(outPath, JSON.stringify(out, null, 2), "utf8");
console.log(`Wrote ${outPath} (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
console.log(`ERAS: ${ERAS.length}, EXP: ${EXP.length}, EVENTS: ${Object.keys(EVENTS).length}, LEADERS: ${LEADERS.length}, COMP: ${COMP.length}, REL: ${REL.length}, GLOSS: ${GLOSS.length}, TRAILS: ${TRAILS.length}, READ: ${READ.length}`);
