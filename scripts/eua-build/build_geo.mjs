#!/usr/bin/env node
/**
 * Geo Data Builder for Atlas Geopolítico dos Estados Unidos (/eua).
 * Generates scripts/eua-build/out_geo.json validated against scripts/eua-build/contract.json.
 */
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../..");
const BUILD_DIR = path.resolve(ROOT, "scripts/eua-build");
const CONTRACT_PATH = path.join(BUILD_DIR, "contract.json");
const OUT_PATH = path.join(BUILD_DIR, "out_geo.json");

const contract = JSON.parse(fs.readFileSync(CONTRACT_PATH, "utf8"));

// ---------- Geometry Helpers ----------
const roundCoord = ([lon, lat], dec = 3) => {
  const f = 10 ** dec;
  return [Math.round(lon * f) / f, Math.round(lat * f) / f];
};

function closeRing(pts, dec = 3) {
  const r = pts.map((c) => roundCoord(c, dec));
  const first = r[0];
  const last = r[r.length - 1];
  if (first[0] !== last[0] || first[1] !== last[1]) {
    r.push([first[0], first[1]]);
  }
  return r;
}

function multiPoly(ringsList, dec = 3) {
  return {
    type: "MultiPolygon",
    coordinates: ringsList.map((ring) => [closeRing(ring, dec)]),
  };
}

function pointInRing(pt, ring) {
  const [x, y] = pt;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-15) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function pointInMultiPoly(pt, mp) {
  return mp.coordinates.some((poly) => pointInRing(pt, poly[0]));
}

function cleanLine(pts, dec = 3) {
  return pts.map((c) => roundCoord(c, dec));
}

// ---------- 1. BASINS (12) ----------
const BASINS = [
  {
    n: "Apalaches (Marcellus / Utica)",
    y: 1859,
    grp: "Shale Gás e Apalaches",
    l: [-79.6, 40.2],
    d: "Berço da indústria petrolífera moderna com o Poço Drake em Titusville (1859). Após um século como bacia madura, renasceu a partir de 2004–2008 com o shale gas de Marcellus e Utica, tornando os Apalaches a maior região produtora de gás natural dos Estados Unidos (cerca de um terço da oferta nacional).",
    g: multiPoly([
      [
        [-76.2, 42.5],
        [-75.4, 41.9],
        [-76.4, 40.9],
        [-78.2, 39.4],
        [-80.2, 38.0],
        [-82.2, 37.1],
        [-83.3, 37.7],
        [-82.3, 39.3],
        [-81.6, 41.3],
        [-80.3, 42.1],
        [-78.7, 42.6],
      ],
    ]),
  },
  {
    n: "Haynesville",
    y: 2008,
    grp: "Shale Gás e Apalaches",
    l: [-93.75, 32.15],
    d: "Província jurássica profunda e de alta pressão entre o noroeste da Louisiana e o leste do Texas. Desbloqueada pelo fraturamento hidráulico em 2008, destaca-se pela proximidade imediata aos terminais de exportação de GNL do Golfo do México e aos polos industriais de Sabine Pass e Lake Charles.",
    g: multiPoly([
      [
        [-94.55, 32.65],
        [-93.55, 32.95],
        [-92.75, 32.55],
        [-92.70, 31.65],
        [-93.45, 31.25],
        [-94.45, 31.40],
        [-94.65, 32.05],
      ],
    ]),
  },
  {
    n: "Permian (Midland / Delaware)",
    y: 1920,
    grp: "Texas, Meio-Continente e Shale",
    l: [-102.6, 31.9],
    d: "Maior bacia petrolífera dos Estados Unidos, dividida entre as sub-bacias Delaware e Midland no oeste do Texas e sudeste do Novo México. Explorada desde os anos 1920 (Yates, Wasson), viveu uma explosão histórica na década de 2010 com o tight oil em múltiplas camadas empilhadas, superando 6 Mbpd de óleo além de vasto gás associado.",
    g: multiPoly([
      [
        [-104.35, 32.85],
        [-103.05, 33.45],
        [-101.65, 33.30],
        [-101.05, 32.35],
        [-101.10, 31.05],
        [-101.85, 30.55],
        [-103.35, 30.75],
        [-104.25, 31.60],
      ],
    ]),
  },
  {
    n: "Eagle Ford",
    y: 2008,
    grp: "Texas, Meio-Continente e Shale",
    l: [-98.5, 28.7],
    d: "Faixa cretácea do sul do Texas descoberta como play não convencional em 2008. Apresenta janelas distintas de gás seco, condensado e tight oil leve próximas aos portos e refinarias de Corpus Christi e Houston, tendo liderado a primeira onda de crescimento do óleo de xisto americano.",
    g: multiPoly([
      [
        [-100.45, 28.85],
        [-99.65, 29.25],
        [-98.25, 29.65],
        [-96.75, 30.25],
        [-96.45, 29.75],
        [-97.35, 28.85],
        [-98.65, 28.05],
        [-99.85, 27.55],
        [-100.25, 28.15],
      ],
    ]),
  },
  {
    n: "Fort Worth (Barnett)",
    y: 1981,
    grp: "Texas, Meio-Continente e Shale",
    l: [-97.65, 32.75],
    d: "Laboratório mundial da revolução do shale gas no centro-norte do Texas. Ali George Mitchell testou por quase duas décadas (1981–1998) a combinação de fraturamento hidráulico com slickwater e perfuração horizontal, provando a viabilidade comercial dos folhelhos impermeáveis.",
    g: multiPoly([
      [
        [-98.55, 33.55],
        [-97.25, 33.65],
        [-96.85, 33.05],
        [-96.95, 32.15],
        [-97.75, 31.75],
        [-98.65, 32.25],
        [-98.75, 33.00],
      ],
    ]),
  },
  {
    n: "East Texas / Gulf Coast",
    y: 1901,
    grp: "Texas, Meio-Continente e Shale",
    l: [-94.4, 30.2],
    d: "Eixo histórico que deslocou o centro de gravidade do petróleo americano da Pensilvânia para o Golfo com Spindletop (1901) e East Texas (1930). Além de campos convencionais clássicos em domos salinos, concentra o maior complexo de refino, petroquímica, dutos e terminais dos EUA.",
    g: multiPoly([
      [
        [-95.55, 32.85],
        [-94.65, 32.85],
        [-94.45, 31.40],
        [-93.45, 31.25],
        [-92.25, 30.85],
        [-90.35, 30.25],
        [-89.55, 29.55],
        [-90.85, 29.18],
        [-92.45, 29.55],
        [-93.90, 29.72],
        [-95.15, 29.05],
        [-96.65, 28.25],
        [-97.55, 27.45],
        [-97.75, 28.05],
        [-96.95, 28.95],
        [-96.15, 29.85],
        [-95.75, 31.25],
      ],
    ]),
  },
  {
    n: "Anadarko / Mid-Continent",
    y: 1905,
    grp: "Texas, Meio-Continente e Shale",
    l: [-98.5, 36.2],
    d: "Vasta província entre Oklahoma, Kansas, Panhandle do Texas e Arkansas (incluindo o arco de Arkoma/Fayetteville). Impulsionou a corrida de Glenn Pool e Oklahoma City no início do século XX, abrigou o megacampo de gás Hugoton e hoje combina o hub WTI de Cushing com os plays tight oil/gás SCOOP/STACK e Fayetteville Shale.",
    g: multiPoly([
      [
        [-102.05, 38.25],
        [-100.25, 38.35],
        [-98.15, 37.35],
        [-95.65, 36.65],
        [-95.55, 35.25],
        [-96.85, 34.15],
        [-99.65, 34.45],
        [-101.95, 35.25],
        [-102.25, 36.85],
      ],
      [
        [-94.35, 35.85],
        [-91.45, 35.85],
        [-91.25, 35.05],
        [-94.25, 34.95],
      ],
    ]),
  },
  {
    n: "Williston (Bakken)",
    y: 1951,
    grp: "Planícies e Rochosas",
    l: [-103.3, 47.9],
    d: "Bacia das Grandes Planícies entre Dakota do Norte e Montana. Descoberta em 1951, transformou-se nos anos 2006–2014 com o tight oil das formações Bakken e Three Forks, elevando a Dakota do Norte à vice-liderança nacional e exigindo oleodutos como o Dakota Access (DAPL).",
    g: multiPoly([
      [
        [-105.45, 48.95],
        [-101.35, 48.95],
        [-101.15, 47.25],
        [-102.35, 46.25],
        [-104.35, 46.35],
        [-105.55, 47.65],
      ],
    ]),
  },
  {
    n: "Denver–Julesburg / Niobrara",
    y: 1970,
    grp: "Planícies e Rochosas",
    l: [-104.2, 40.8],
    d: "Província das Montanhas Rochosas centrada no eixo Denver–Julesburg (Colorado e Wyoming), onde a formação Niobrara/Wattenberg tornou-se importante polo de tight oil e gás úmido. Este recorte regional inclui também os grandes polos de gás tight de Pinedale/Jonah (WY) e de carvão metano (CBM) da Bacia San Juan (NM/CO).",
    g: multiPoly([
      [
        [-105.25, 42.35],
        [-103.15, 42.35],
        [-102.25, 40.95],
        [-102.65, 39.65],
        [-104.95, 39.65],
        [-105.35, 41.05],
      ],
      [
        [-110.65, 43.15],
        [-108.45, 43.15],
        [-108.25, 41.35],
        [-110.55, 41.35],
      ],
      [
        [-108.65, 37.35],
        [-106.85, 37.35],
        [-106.85, 36.15],
        [-108.65, 36.15],
      ],
    ]),
  },
  {
    n: "Golfo do México (Offshore)",
    y: 1947,
    grp: "Offshore, Alasca e Costa Oeste",
    l: [-91.5, 27.5],
    d: "Principal província marítima dos EUA, berço mundial da exploração offshore com Ship Shoal 32 (1947). Avançou para águas profundas (Mars, 1996) e ultraprofundas sob domos de sal (Thunder Horse, Atlantis, Mad Dog, Whale/Anchor), respondendo por cerca de 14% a 15% do petróleo americano com baixa emissão por barril.",
    g: multiPoly([
      [
        [-97.15, 26.05],
        [-97.10, 27.55],
        [-95.15, 28.95],
        [-93.85, 29.68],
        [-92.25, 29.48],
        [-90.85, 29.08],
        [-89.35, 29.02],
        [-88.65, 29.95],
        [-87.35, 30.15],
        [-87.25, 27.65],
        [-89.05, 26.35],
        [-92.25, 25.85],
        [-95.85, 25.85],
      ],
    ]),
  },
  {
    n: "North Slope (Alasca)",
    y: 1968,
    grp: "Offshore, Alasca e Costa Oeste",
    l: [-151.0, 69.8],
    d: "Província ártica no extremo norte do Alasca, revelada em 1968 pelo megacampo convencional de Prudhoe Bay. Escoada ao Pacífico pelo oleoduto Trans-Alaska (TAPS) desde 1977, atingiu pico de 2 Mbpd em 1988 e hoje busca estabilização com novos projetos na reserva NPR-A, como Alpine e Willow.",
    g: multiPoly([
      [
        [-162.5, 70.1],
        [-156.5, 71.2],
        [-151.5, 70.5],
        [-148.0, 70.3],
        [-143.5, 70.1],
        [-143.5, 69.2],
        [-150.5, 68.9],
        [-157.5, 68.9],
        [-162.5, 69.3],
      ],
    ]),
  },
  {
    n: "Califórnia (San Joaquin / LA)",
    y: 1876,
    grp: "Offshore, Alasca e Costa Oeste",
    l: [-119.2, 35.3],
    d: "Província histórica da Costa Oeste que reúne o Vale de San Joaquin (Midway-Sunset, Kern River) e a Bacia de Los Angeles (Wilmington). Rica em óleos pesados explorados por injeção térmica de vapor desde os anos 1960, encontra-se em declínio estrutural diante de restrições ambientais estaduais.",
    g: multiPoly([
      [
        [-120.45, 36.45],
        [-119.35, 36.65],
        [-118.65, 35.45],
        [-118.95, 34.85],
        [-119.85, 34.95],
      ],
      [
        [-119.45, 34.45],
        [-118.05, 34.25],
        [-117.75, 33.65],
        [-118.45, 33.65],
        [-119.35, 34.10],
      ],
    ]),
  },
];

// ---------- 2. PRESAL_POLY (US Shale Gas & Tight Oil Formations, visible >= 2003) ----------
const PRESAL_POLY = multiPoly([
  // 1. Marcellus / Utica (Appalachian Shale)
  [
    [-76.4, 42.3],
    [-75.7, 41.8],
    [-76.8, 40.7],
    [-78.6, 39.2],
    [-80.4, 38.1],
    [-81.9, 37.5],
    [-82.4, 38.6],
    [-81.5, 40.9],
    [-80.2, 41.8],
    [-78.4, 42.3],
  ],
  // 2. Haynesville Shale
  [
    [-94.45, 32.55],
    [-93.55, 32.85],
    [-92.85, 32.45],
    [-92.85, 31.70],
    [-93.55, 31.35],
    [-94.35, 31.50],
  ],
  // 3. Barnett Shale
  [
    [-98.35, 33.45],
    [-97.30, 33.55],
    [-96.95, 33.00],
    [-97.05, 32.25],
    [-97.80, 31.90],
    [-98.45, 32.40],
  ],
  // 4. Eagle Ford Shale
  [
    [-100.30, 28.80],
    [-99.50, 29.20],
    [-98.20, 29.55],
    [-96.85, 30.15],
    [-96.60, 29.75],
    [-97.50, 28.85],
    [-98.70, 28.10],
    [-99.85, 27.65],
  ],
  // 5. Permian Tight Oil (Delaware + Midland)
  [
    [-104.20, 32.75],
    [-103.00, 33.25],
    [-101.65, 33.10],
    [-101.20, 32.25],
    [-101.25, 31.20],
    [-101.95, 30.75],
    [-103.30, 30.90],
    [-104.10, 31.65],
  ],
  // 6. Bakken / Three Forks (Williston)
  [
    [-105.10, 48.85],
    [-101.70, 48.85],
    [-101.55, 47.45],
    [-102.60, 46.65],
    [-104.35, 46.75],
    [-105.20, 47.85],
  ],
  // 7. Niobrara / Wattenberg (DJ Basin)
  [
    [-105.10, 42.10],
    [-103.40, 42.10],
    [-102.65, 40.90],
    [-102.95, 39.85],
    [-104.85, 39.85],
    [-105.15, 41.00],
  ],
]);

// ---------- 3. FIELDS (36) ----------
const FIELDS = [
  {
    n: "Titusville (Poço Drake)",
    t: "oil",
    b: "Apalaches (Marcellus / Utica)",
    c: [-79.66, 41.61],
    y: 1859,
    dy: 1859,
    d: "marco fundador da indústria petrolífera moderna · 21 metros de profundidade em Oil Creek (PA)",
    note: [
      "Em 27 de agosto de 1859, o ex-ferroviário Edwin Drake concluiu o primeiro poço comercial perfurado especificamente para petróleo nos Estados Unidos, em Oil Creek, perto de Titusville (Pensilvânia), a apenas 21 metros de profundidade.",
      "A descoberta deflagrou a primeira corrida do ouro negro no vale do rio Allegheny e aplicou na prática a Regra da Captura, permitindo a John D. Rockefeller construir o monopólio de refino e ferrovias da Standard Oil na década de 1870.",
    ],
    ops: [
      [1859, 1872, "Seneca Oil / produtores independentes", "capt"],
      [1872, 1911, "Standard Oil (controle de transporte e refino)", "capt"],
      [1911, null, "Produtores independentes dos Apalaches", "anti"],
    ],
  },
  {
    n: "Marcellus (Pensilvânia / WV)",
    t: "gas",
    b: "Apalaches (Marcellus / Utica)",
    c: [-80.18, 40.05],
    y: 2005,
    dy: 2004,
    d: "maior jazida de gás natural dos EUA · folhelho devoniano que transformou os Apalaches em potência",
    note: [
      "Estendendo-se por Pensilvânia, Virgínia Ocidental, Ohio e Nova York, o folhelho Marcellus permaneceu considerado antieconômico até 2004–2005, quando a Range Resources aplicou no poço Renz #1 (condado de Washington, PA) o fraturamento com slickwater aprendido no Barnett Shale.",
      "Em menos de uma década, sua produção saltou para cerca de 28–30 bilhões de pés cúbicos/dia (≈ 800 Mm³/d), derrubando o preço do Henry Hub, deslocando o carvão na geração elétrica e invertendo o fluxo dos gasodutos que antes abasteciam o Nordeste a partir do Golfo.",
    ],
    ops: [
      [2004, 2008, "Range Resources, EQT", "desr"],
      [2008, null, "EQT, Expand Energy (Chesapeake), Range Resources, Coterra", "shale"],
    ],
  },
  {
    n: "Utica (Ohio / PA)",
    t: "gas",
    b: "Apalaches (Marcellus / Utica)",
    c: [-81.05, 40.25],
    y: 2011,
    dy: 2010,
    d: "formação ordoviciana mais profunda abaixo de Marcellus · gás seco no leste e líquidos no oeste de Ohio",
    note: [
      "Situada centenas de metros abaixo do Marcellus, a formação Utica/Point Pleasant tornou-se a segunda grande fronteira não convencional dos Apalaches a partir de 2010–2011, concentrada no leste de Ohio, oeste da Pensilvânia e norte da Virgínia Ocidental.",
      "Sua combinação de poços horizontais extensos com líquidos de gás natural (NGLs) alimentou novos polos petroquímicos no vale do rio Ohio e gasodutos de escoamento ao Centro-Oeste, como o Rover Pipeline.",
    ],
    ops: [
      [2010, null, "Expand Energy (Chesapeake), Ascent Resources, EQT, Antero", "shale"],
    ],
  },
  {
    n: "Barnett Shale (Fort Worth)",
    t: "gas",
    b: "Fort Worth (Barnett)",
    c: [-97.55, 33.15],
    y: 1981,
    dy: 1981,
    d: "berço tecnológico do shale gas · onde George Mitchell desenvolveu o fraturamento com slickwater",
    note: [
      "Entre 1981 e 1998, a pequena Mitchell Energy de George Mitchell perfurou dezenas de poços no folhelho Barnett, ao norte de Fort Worth (Texas), até descobrir que o fraturamento hidráulico com água e areia (slickwater), combinado à perfuração horizontal, liberava gás comercialmente.",
      "Adquirida pela Devon Energy em 2002 por US$ 3,5 bilhões, a tecnologia do Barnett foi replicada rapidamente em Fayetteville, Haynesville, Marcellus, Bakken e Permian, inaugurando a Revolução do Shale.",
    ],
    ops: [
      [1981, 2002, "Mitchell Energy (George Mitchell)", "desr"],
      [2002, 2008, "Devon Energy, ExxonMobil (XTO)", "desr"],
      [2008, null, "Devon Energy, ExxonMobil (XTO), BKV", "shale"],
    ],
  },
  {
    n: "Haynesville–Bossier",
    t: "gas",
    b: "Haynesville",
    c: [-93.72, 32.15],
    y: 2008,
    dy: 2008,
    d: "gigante de gás seco de alta pressão na divisa LA/TX · principal supridor direto dos terminais de GNL",
    note: [
      "Descoberto em 2008 pela Chesapeake Energy no noroeste da Louisiana, o play Haynesville–Bossier situa-se entre 3.200 e 4.300 metros de profundidade sob pressões extremas, exigindo tecnologia avançada de perfuração e completação.",
      "Por estar a menos de 300 km dos terminais de Sabine Pass, Cameron, Calcasieu Pass e Plaquemines, tornou-se a principal fonte marginal de gás seco para exportação americana de GNL, consolidada em 2024 com a fusão Chesapeake–Southwestern (Expand Energy).",
    ],
    ops: [
      [2008, null, "Expand Energy (Chesapeake/Southwestern), Comstock, Chevron", "shale"],
    ],
  },
  {
    n: "Fayetteville Shale",
    t: "gas",
    b: "Anadarko / Mid-Continent",
    c: [-92.25, 35.42],
    y: 2005,
    dy: 2004,
    d: "primeiro grande campo de shale gas fora do Texas · impulsionou o boom de gás em Arkansas (2005–2012)",
    note: [
      "Desenvolvido pela Southwestern Energy a partir de 2004–2005 na porção norte-central do Arkansas (Bacia de Arkoma), o Fayetteville Shale provou que a técnica do Barnett funcionava em outras bacias sedimentares dos EUA.",
      "Atingiu pico próximo a 3 Bcf/d em 2012 antes de estabilizar como reserva madura de baixo declínio diante da concorrência mais barata de Marcellus e Haynesville.",
    ],
    ops: [
      [2004, 2008, "Southwestern Energy (Expand Energy)", "desr"],
      [2008, null, "Southwestern / Flywheel Energy (Expand Energy)", "shale"],
    ],
  },
  {
    n: "Hugoton–Panhandle",
    t: "gas",
    b: "Anadarko / Mid-Continent",
    c: [-101.25, 36.85],
    y: 1922,
    dy: 1918,
    d: "maior campo convencional de gás da América do Norte · base dos primeiros gasodutos interestaduais",
    note: [
      "Estendendo-se do Panhandle do Texas pelo oeste de Oklahoma até o sudoeste do Kansas, o sistema Panhandle (1918) e Hugoton (1922) formou por meio século a maior reserva contígua de gás natural dos Estados Unidos.",
      "Sua abundância viabilizou na década de 1930 os primeiros gasodutos de aço soldado de longa distância até Chicago e Detroit, dando origem às grandes companhias interestaduais reguladas pelo Natural Gas Act de 1938.",
    ],
    ops: [
      [1918, 1932, "Phillips Petroleum, Cities Service", "anti"],
      [1932, 1972, "Phillips (ConocoPhillips), Exxon, Mobil, Chevron", "trrc"],
      [1972, 2008, "ConocoPhillips, ExxonMobil, Occidental (Oxy)", "desr"],
      [2008, null, "Occidental (Oxy), ConocoPhillips, Merit Energy", "shale"],
    ],
  },
  {
    n: "Permian — Bacia Delaware",
    t: "oil",
    b: "Permian (Midland / Delaware)",
    c: [-103.65, 31.85],
    y: 2011,
    dy: 2010,
    d: "metade ocidental do Permian (TX/NM) · motor de tight oil e gás associado em múltiplos níveis Wolfcamp/Bone Spring",
    note: [
      "Situada entre os condados de Loving e Reeves (TX) e Lea e Eddy (NM), a Bacia Delaware combina múltiplas camadas espessas de xisto e siltito (Bone Spring, Wolfcamp A/B/C) sob alta pressão, exploradas em escala maciça desde 2010–2012.",
      "Além de responder por mais da metade do crescimento recente do petróleo americano, produz volumes gigantescos de gás associado que saturaram o hub Waha até a construção dos novos gasodutos ao Golfo do México.",
    ],
    ops: [
      [2010, null, "EOG Resources, Chevron, ExxonMobil, ConocoPhillips, Devon, Oxy", "shale"],
    ],
  },
  {
    n: "Permian — Bacia Midland",
    t: "oil",
    b: "Permian (Midland / Delaware)",
    c: [-101.95, 32.05],
    y: 2009,
    dy: 2008,
    d: "metade oriental do Permian (Midland/Martin/Howard, TX) · epicentro da consolidação de majors em 2023–2024",
    note: [
      "Com reservatórios empilhados de Spraberry e Wolfcamp em torno das cidades de Midland e Odessa, a Bacia Midland transformou campos convencionais descobertos nos anos 1920–1950 na mais resiliente província de tight oil do planeta.",
      "Em 2023–2024, sua atratividade de baixo breakeven deflagrou uma onda de megafusões liderada pela compra da Pioneer Natural Resources pela ExxonMobil (US$ 60 bilhões) e da Endeavor pela Diamondback Energy.",
    ],
    ops: [
      [2008, 2024, "Pioneer Natural Resources, Diamondback Energy, Endeavor, Oxy", "shale"],
      [2024, null, "ExxonMobil (absorveu Pioneer), Diamondback (absorveu Endeavor), Oxy", "shale"],
    ],
  },
  {
    n: "Yates",
    t: "oil",
    b: "Permian (Midland / Delaware)",
    c: [-101.92, 30.92],
    y: 1926,
    dy: 1926,
    d: "supergigante raso do sul do Permian (1926) · famoso por poços de altíssima vazão natural",
    note: [
      "Descoberto em outubro de 1926 no condado de Pecos às margens do rio Pecos, Yates revelou um reservatório carbonático raso tão permeável que poços individuais superavam 100 mil barris/dia em testes iniciais.",
      "Sujeito a rígidas cotas da Texas Railroad Commission a partir dos anos 1930, já produziu mais de 1,5 bilhão de barris e hoje utiliza injeção de CO₂ operada pela Kinder Morgan para recuperação avançada.",
    ],
    ops: [
      [1926, 1932, "Mid-Kansas Oil & Gas / Transcontinental", "anti"],
      [1932, 1972, "Marathon Oil, Gulf, Texaco", "trrc"],
      [1972, 2000, "Marathon Oil", "desr"],
      [2000, null, "Kinder Morgan (EOR por CO₂)", "shale"],
    ],
  },
  {
    n: "Wasson / Slaughter",
    t: "oil",
    b: "Permian (Midland / Delaware)",
    c: [-102.82, 33.05],
    y: 1936,
    dy: 1936,
    d: "gigantes carbonáticos do platô norte do Permian · referência mundial em recuperação avançada por CO₂",
    note: [
      "Descobertos em 1936 na borda noroeste da Bacia Permian (condados de Yoakum, Gaines e Hockley), os campos Wasson e Slaughter figuram entre os maiores produtores cumulativos convencionais do Texas.",
      "Desde os anos 1970–1980 recebem injeção maciça de dióxido de carbono natural trazido por dutos do Novo México e Colorado, mantendo produção madura estável sob operação de Occidental (Oxy), ExxonMobil e Chevron.",
    ],
    ops: [
      [1936, 1972, "Shell, Amoco (Standard of Indiana), Texaco", "trrc"],
      [1972, 2008, "Occidental (Oxy), Shell, ExxonMobil, Chevron", "desr"],
      [2008, null, "Occidental (Oxy), ExxonMobil, Chevron (CO₂ EOR)", "shale"],
    ],
  },
  {
    n: "Spraberry Trend",
    t: "oil",
    b: "Permian (Midland / Delaware)",
    c: [-101.78, 31.62],
    y: 1949,
    dy: 1949,
    d: "maior jazida tight histórica do Texas · antes chamada de 'maior campo antieconômico do mundo'",
    note: [
      "Identificado em 1949 em rochas de baixíssima permeabilidade na Bacia Midland, o Spraberry Trend acumulou enormes volumes de óleo in place que declinavam rapidamente em poços verticais convencionais.",
      "Na década de 2010, a perfuração horizontal e o fraturamento multiestágio transformaram o antigo 'campo impossível' no núcleo da produção de tight oil da Bacia Midland.",
    ],
    ops: [
      [1949, 1972, "Texaco, Mobil, Gulf, Sohio", "trrc"],
      [1972, 2008, "Pioneer Natural Resources, Chevron, Texaco", "desr"],
      [2008, null, "ExxonMobil (ex-Pioneer), Diamondback, Chevron", "shale"],
    ],
  },
  {
    n: "Spindletop",
    t: "oil",
    b: "East Texas / Gulf Coast",
    c: [-94.08, 30.02],
    y: 1901,
    dy: 1901,
    d: "jorro de Lucas em Beaumont (1901) · inaugurou a era do petróleo barato no Texas e deu origem à Gulf e Texaco",
    note: [
      "Em 10 de janeiro de 1901, o poço Lucas Gusher jorrou a cerca de 100 mil barris/dia em um domo salino perto de Beaumont (TX), multiplicando instantaneamente a produção americana e quebrando o monopólio geográfico da Pensilvânia.",
      "Da corrida de Spindletop nasceram a Gulf Oil e a Texas Company (Texaco), além da primeira base petroquímica e portuária da Costa do Golfo.",
    ],
    ops: [
      [1901, 1911, "Guffey / Gulf Oil, Texaco, Sun Oil, Magnolia (Standard)", "capt"],
      [1911, 1960, "Gulf Oil, Texaco, Exxon (Humble)", "anti"],
      [1960, null, "Produtores independentes da Costa do Golfo", "trrc"],
    ],
  },
  {
    n: "East Texas (Black Giant)",
    t: "oil",
    b: "East Texas / Gulf Coast",
    c: [-94.88, 32.25],
    y: 1930,
    dy: 1930,
    d: "maior campo convencional do Lower 48 · superprodução de 1931 levou às cotas da Texas Railroad Commission",
    note: [
      "Descoberto em outubro de 1930 pelo wildcatter 'Dad' Joiner com o poço Daisy Bradford #3, o campo East Texas ('Black Giant') revelou mais de 5,5 bilhões de barris recuperáveis sob milhares de pequenos lotes rurais.",
      "A extração desenfreada sob a Regra da Captura derrubou o barril a 10 centavos de dólar em 1931, levando o governador do Texas a enviar a Guarda Nacional e consolidando o poder da Texas Railroad Commission (TRRC) como reguladora de preços até 1972.",
    ],
    ops: [
      [1930, 1932, "H.L. Hunt, Humble Oil (Standard NJ), independentes", "anti"],
      [1932, 1972, "Exxon (Humble), Texaco, Gulf, Hunt (cotas TRRC)", "trrc"],
      [1972, null, "Operadores independentes (campo maduro)", "desr"],
    ],
  },
  {
    n: "Eagle Ford",
    t: "oil",
    b: "Eagle Ford",
    c: [-98.35, 28.78],
    y: 2008,
    dy: 2008,
    d: "estrela da primeira onda do tight oil (2009–2015) · óleo leve e condensado ao lado de Corpus Christi",
    note: [
      "Perfurado pela Petrohawk em 2008 no condado de La Salle, o folhelho Eagle Ford rapidamente evoluiu de play de gás para uma das maiores fontes de tight oil e condensado leve do país, liderado por EOG Resources e ConocoPhillips.",
      "Sua localização próxima ao porto de Corpus Christi impulsionou o debate que levou o Congresso americano a revogar, em dezembro de 2015, o veto às exportações de petróleo bruto vigente desde 1975.",
    ],
    ops: [
      [2008, null, "EOG Resources, ConocoPhillips, Devon, BP, ExxonMobil", "shale"],
    ],
  },
  {
    n: "Katy / King Ranch",
    t: "gas",
    b: "East Texas / Gulf Coast",
    c: [-95.82, 29.78],
    y: 1938,
    dy: 1935,
    d: "grandes reservas convencionais de gás da Costa do Golfo · âncora histórica de Houston e dos dutos Transco/TETCO",
    note: [
      "Os megacampos de gás e condensado de Katy (descoberto em 1935 a oeste de Houston) e King Ranch / Seeligson (sul do Texas) consolidaram a base de suprimento da Humble Oil (Exxon) no mercado do Texas.",
      "Forneceram o gás que alimentou o parque industrial de Houston e os troncos interestaduais pioneiros para o Nordeste no pós-guerra.",
    ],
    ops: [
      [1935, 1972, "Humble Oil (Exxon / Standard NJ)", "trrc"],
      [1972, 2008, "ExxonMobil", "desr"],
      [2008, null, "ExxonMobil, operadores independentes", "shale"],
    ],
  },
  {
    n: "Glenn Pool / Cushing",
    t: "oil",
    b: "Anadarko / Mid-Continent",
    c: [-96.02, 35.95],
    y: 1905,
    dy: 1905,
    d: "coração do boom de Oklahoma (1905–1915) · originou o parque de tanques e o ponto de entrega do WTI",
    note: [
      "Descobertos perto de Tulsa em 1905 (Glenn Pool) e 1912 (Cushing-Drumright), esses campos fizeram de Oklahoma o maior estado produtor dos EUA durante o início do século XX e transformaram Tulsa na autoproclamada 'Capital Mundial do Petróleo'.",
      "A concentração de oleodutos e dezenas de milhões de barris em tanques em Cushing estabeleceu a infraestrutura que, em 1983, tornou a pequena cidade a referência física do contrato futuro WTI na NYMEX.",
    ],
    ops: [
      [1905, 1911, "Galbreath & Chesley, Gulf, Texaco, Standard Oil", "capt"],
      [1911, 1972, "Sinclair, Texaco, Gulf, Standard (Amoco/Exxon)", "anti"],
      [1972, null, "Operadores independentes de Oklahoma", "desr"],
    ],
  },
  {
    n: "Oklahoma City",
    t: "oil",
    b: "Anadarko / Mid-Continent",
    c: [-97.50, 35.42],
    y: 1928,
    dy: 1928,
    d: "gigante urbano sob a capital de Oklahoma · famoso pelo jorro descontrolado de 'Wild Mary Sudik' (1930)",
    note: [
      "Descoberto em dezembro de 1928 a mais de 1.900 metros de profundidade, o campo Oklahoma City ficou célebre em 1930 pelo poço 'Wild Mary Sudik', que jorrou por 11 dias cobrindo a capital estadual de óleo e gás.",
      "Ao lado do campo East Texas, sua superprodução forçou a imposição de cotas estaduais e do pacto interestadual de conservação petrolífera na década de 1930.",
    ],
    ops: [
      [1928, 1932, "Cities Service (ITIO), Phillips Petroleum", "anti"],
      [1932, 1972, "Cities Service (Oxy), Phillips (ConocoPhillips), Sun", "trrc"],
      [1972, null, "Operadores independentes (campo maduro)", "desr"],
    ],
  },
  {
    n: "SCOOP / STACK",
    t: "oil",
    b: "Anadarko / Mid-Continent",
    c: [-97.85, 35.15],
    y: 2012,
    dy: 2012,
    d: "plays de tight oil e gás úmido da Bacia Anadarko central · reavivaram a produção de Oklahoma na era shale",
    note: [
      "Os acrônimos SCOOP (South Central Oklahoma Oil Province) e STACK designam reservatórios empilhados de Woodford, Springer e Meramec no centro-oeste de Oklahoma, desenvolvidos com perfuração horizontal a partir de 2012.",
      "Operados por empresas como Devon Energy, Continental Resources e ConocoPhillips, conectam-se diretamente ao hub de Cushing e à malha de gás do Meio-Continente.",
    ],
    ops: [
      [2012, null, "Devon Energy, Continental Resources, ConocoPhillips", "shale"],
    ],
  },
  {
    n: "Bakken / Three Forks",
    t: "oil",
    b: "Williston (Bakken)",
    c: [-103.45, 47.92],
    y: 2006,
    dy: 2000,
    d: "primeiro grande polo de tight oil dos EUA (Dakota do Norte e Montana) · superou 1,4 Mbpd no auge",
    note: [
      "Embora conhecido desde a descoberta da Bacia de Williston em 1951, o folhelho Bakken e a formação subjacente Three Forks só foram destravados com o campo Elm Coulee (Montana, 2000) e o marco de Parshall (Dakota do Norte, 2006) por EOG e Continental Resources.",
      "Sem oleodutos suficientes no início do boom, o petróleo do Bakken passou a viajar em trens-tanque até as costas Leste e Oeste até a entrada em operação do Dakota Access Pipeline (DAPL) em 2017.",
    ],
    ops: [
      [2000, 2008, "EOG Resources, Continental Resources, Whiting", "desr"],
      [2008, null, "Continental Resources, ConocoPhillips, Chevron (ex-Hess), Chord", "shale"],
    ],
  },
  {
    n: "Niobrara / Wattenberg",
    t: "oil",
    b: "Denver–Julesburg / Niobrara",
    c: [-104.65, 40.35],
    y: 1970,
    dy: 1970,
    d: "principal polo das Rochosas na Bacia Denver–Julesburg (Colorado) · revitalizado pelo fraturamento horizontal",
    note: [
      "Descoberto em 1970 ao norte de Denver (condado de Weld, CO), o campo de Wattenberg era um reservatório tight clássico de gás e condensado até a década de 2000.",
      "A aplicação de perfuração horizontal nas camadas Niobrara e Codell após 2009 multiplicou a extração de tight oil do Colorado e atraiu aquisições bilionárias por Occidental (Anadarko) e Chevron (Noble/PDC).",
    ],
    ops: [
      [1970, 2008, "Amoco (BP), Noble Energy, Anadarko", "desr"],
      [2008, null, "Occidental (Oxy), Chevron (ex-Noble/PDC), Civitas", "shale"],
    ],
  },
  {
    n: "Pinedale / Jonah",
    t: "gas",
    b: "Denver–Julesburg / Niobrara",
    c: [-109.78, 42.65],
    y: 1995,
    dy: 1993,
    d: "campos gigantes de arenitos tight no oeste de Wyoming · líderes do gás das Rochosas nos anos 2000",
    note: [
      "Localizados na Bacia Greater Green River (condado de Sublette, Wyoming), os campos de Jonah e Pinedale Anticline figuravam entre os maiores produtores de gás natural dos EUA antes da ascensão de Marcellus.",
      "Desenvolvidos por meio de estimulação hidráulica multiestágio em arenitos cretáceos de milhares de metros de espessura, abastecem o Oeste e o Meio-Oeste americano.",
    ],
    ops: [
      [1993, 2008, "Ultra Petroleum, EnCana, Questar, BP", "desr"],
      [2008, null, "PureWest (ex-Ultra), Jonah Energy", "shale"],
    ],
  },
  {
    n: "San Juan (Coalbed Methane)",
    t: "gas",
    b: "Denver–Julesburg / Niobrara",
    c: [-107.85, 36.75],
    y: 1951,
    dy: 1921,
    d: "pioneiro mundial em gás metano de camadas de carvão (CBM) na divisa Novo México/Colorado",
    note: [
      "Produtora de gás convencional desde a década de 1950 na fronteira entre Novo México e Colorado, a Bacia San Juan protagonizou no final dos anos 1980 o primeiro boom em escala comercial de gás não convencional nos EUA via metano de camadas de carvão (CBM, Formação Fruitland).",
      "Impulsionada por créditos fiscais federais da Seção 29 e operada historicamente por Burlington Resources, Amoco/BP e ConocoPhillips, abasteceu os gasodutos rumo à Califórnia antes de ser transferida a operadores especializados em ativos maduros.",
    ],
    ops: [
      [1951, 1985, "El Paso Natural Gas, Amoco (BP)", "trrc"],
      [1985, 2006, "Burlington Resources, BP, ConocoPhillips", "desr"],
      [2006, null, "Hilcorp (ex-ConocoPhillips), Simcoe (ex-BP)", "shale"],
    ],
  },
  {
    n: "Ship Shoal 32 (Kermac 16)",
    t: "oil",
    b: "Golfo do México (Offshore)",
    c: [-90.92, 28.88],
    y: 1947,
    dy: 1947,
    lam: 6,
    d: "primeiro poço offshore fora da vista da costa no mundo · inaugurado pela Kerr-McGee em 1947 (LA)",
    note: [
      "Em novembro de 1947, a Kerr-McGee Oil Industries completou o poço Kermac 16 no bloco Ship Shoal 32, a cerca de 17 km da costa da Louisiana sob lâmina d'água de apenas 6 metros — o primeiro campo marítimo da história longe de terra firme.",
      "O feito inaugurou a indústria global de plataformas offshore móveis, navios de apoio e engenharia submarina na plataforma continental do Golfo do México.",
    ],
    ops: [
      [1947, 1972, "Kerr-McGee (Kermac), Phillips, Stanolind", "trrc"],
      [1972, null, "Operadores independentes da plataforma rasa", "desr"],
    ],
  },
  {
    n: "Eugene Island 330",
    t: "oil",
    b: "Golfo do México (Offshore)",
    c: [-91.75, 28.28],
    y: 1972,
    dy: 1971,
    lam: 75,
    d: "gigante da borda da plataforma continental (≈ 75 m) · famoso por recarga contínua por falha profunda",
    note: [
      "Descoberto pela Pennzoil em 1971 na borda da plataforma continental da Louisiana a cerca de 75 metros de profundidade, Eugene Island 330 tornou-se um dos campos mais produtivos do Golfo raso, superando 1,5 bilhão de barris equivalentes.",
      "Ficou célebre nos estudos geológicos por apresentar indícios de migração ativa de hidrocarbonetos ao longo de uma falha geológica profunda que reabastecia parcialmente os reservatórios.",
    ],
    ops: [
      [1971, 2000, "Pennzoil, Shell, Chevron, Texaco", "ctrl"],
      [2000, null, "Devon Energy, Fieldwood / Talos Energy", "desr"],
    ],
  },
  {
    n: "Mars / Ursa",
    t: "oil",
    b: "Golfo do México (Offshore)",
    c: [-89.22, 28.17],
    y: 1996,
    dy: 1989,
    lam: 900,
    d: "marco das águas profundas do Golfo (≈ 900 m) · origina a referência comercial Mars sour crude",
    note: [
      "Descoberto pela Shell e BP em 1989 e colocado em produção em 1996 por meio de uma plataforma TLP a quase 900 metros de lâmina d'água, o complexo Mars–Ursa provou a viabilidade econômica do offshore profundo americano após o colapso de preços de 1986.",
      "Ampliado em 2014 com a plataforma Olympus, o campo dá nome ao óleo Mars, principal referência de petróleo médio-ácido negociado na Costa do Golfo dos EUA.",
    ],
    ops: [
      [1989, null, "Shell (operadora, 71,5%), BP (28,5%)", "desr"],
    ],
  },
  {
    n: "Thunder Horse",
    t: "oil",
    b: "Golfo do México (Offshore)",
    c: [-88.49, 28.19],
    y: 2008,
    dy: 1999,
    lam: 1840,
    d: "maior descoberta em águas ultraprofundas do Golfo (≈ 1.840 m) · mais de 1 bilhão de barris sob domo salino",
    note: [
      "Descoberto pela BP e ExxonMobil em 1999 no bloco Mississippi Canyon 778 sob 1.840 metros de água, Thunder Horse revelou mais de 1 bilhão de barris em reservatórios miocênicos de alta pressão sob uma espessa camada de sal.",
      "Após sua plataforma semissubmersível inclinar-se gravemente durante o furacão Dennis em 2005 e passar por extensa reconstrução submarina, entrou em operação em 2008 como o maior campo marítimo dos EUA.",
    ],
    ops: [
      [1999, 2008, "BP (75%), ExxonMobil (25%)", "desr"],
      [2008, null, "BP (75%), ExxonMobil (25%)", "shale"],
    ],
  },
  {
    n: "Atlantis",
    t: "oil",
    b: "Golfo do México (Offshore)",
    c: [-90.03, 27.19],
    y: 2007,
    dy: 1998,
    lam: 2150,
    d: "campo ultraprofundo do cânion Green Canyon (≈ 2.150 m) · um dos principais ativos de BP e Woodside no Golfo",
    note: [
      "Descoberto em 1998 no cânion submarino de Green Canyon sob cerca de 2.150 metros de lâmina d'água, Atlantis iniciou produção em 2007 por meio de uma grande unidade semissubmersível ancorada.",
      "Expandido em sucessivas fases sísmicas subsal (Atlantis Phase 3), mantém papel central na oferta offshore americana de óleo médio.",
    ],
    ops: [
      [1998, 2022, "BP (56%), BHP (44%)", "desr"],
      [2022, null, "BP (56%), Woodside Energy (44%)", "shale"],
    ],
  },
  {
    n: "Mad Dog / Argos",
    t: "oil",
    b: "Golfo do México (Offshore)",
    c: [-90.28, 27.19],
    y: 2005,
    dy: 1998,
    lam: 1350,
    d: "polo subsal de longa vida em Green Canyon (≈ 1.350 m) · ampliado em 2023 pela plataforma Argos (+140 kbpd)",
    note: [
      "Identificado em 1998 em águas profundas de Green Canyon (1.350 m), Mad Dog começou a produzir em 2005 pela plataforma spars original, antes de novas campanhas de perfuração dobrarem a estimativa de reservas recuperáveis.",
      "Em abril de 2023 entrou em operação a Fase 2 com a nova semissubmersível Argos (+140 kbpd de capacidade), reforçando o novo ciclo de investimentos offshore no Golfo.",
    ],
    ops: [
      [1998, 2022, "BP (60,5%), BHP (23,9%), Chevron (15,6%)", "desr"],
      [2022, null, "BP (60,5%), Woodside (23,9%), Chevron (15,6%)", "shale"],
    ],
  },
  {
    n: "Whale / Anchor",
    t: "oil",
    b: "Golfo do México (Offshore)",
    c: [-93.55, 26.55],
    y: 2024,
    dy: 2014,
    lam: 2600,
    d: "fronteira ultraprofunda do Paleógeno Wilcox (até ≈ 2.600 m e 20.000 psi) · inaugurada em 2024–2025",
    note: [
      "Os projetos Anchor (Chevron, Green Canyon) e Whale (Shell/Chevron, Alaminos Canyon) representam a vanguarda tecnológica do Golfo do México no século XXI, operando em águas de até 2.600 metros e reservatórios do Paleógeno Wilcox.",
      "Com equipamentos submarinos inéditos de 20.000 psi e plataformas padronizadas de menor pegada de carbono, iniciaram produção entre agosto de 2024 (Anchor) e janeiro de 2025 (Whale).",
    ],
    ops: [
      [2014, null, "Chevron, Shell (fronteira Wilcox 20k psi)", "shale"],
    ],
  },
  {
    n: "Prudhoe Bay",
    t: "oil",
    b: "North Slope (Alasca)",
    c: [-148.55, 70.28],
    y: 1977,
    dy: 1968,
    d: "maior campo convencional já descoberto na América do Norte · ≈ 25 bilhões de barris originais no Ártico",
    note: [
      "Descoberto em 1968 pela ARCO e pela Humble (Exxon) na costa ártica do Alasca, Prudhoe Bay soma cerca de 25 bilhões de barris originais, dos quais mais de 13 bilhões já foram extraídos desde 1977.",
      "Sua exploração permaneceu bloqueada até a crise de 1973 acelerar a aprovação do oleoduto Trans-Alaska (TAPS), levando o Alasca a responder por quase um quarto do petróleo americano no pico de 1988. Em 2020, a BP vendeu sua operação à Hilcorp.",
    ],
    ops: [
      [1968, 1977, "ARCO, Exxon (Humble), BP", "ctrl"],
      [1977, 2000, "BP, ARCO, Exxon", "desr"],
      [2000, 2020, "BP (operadora), ExxonMobil, ConocoPhillips", "shale"],
      [2020, null, "Hilcorp (operadora), ExxonMobil, ConocoPhillips", "shale"],
    ],
  },
  {
    n: "Kuparuk River",
    t: "oil",
    b: "North Slope (Alasca)",
    c: [-149.65, 70.32],
    y: 1981,
    dy: 1969,
    d: "segundo maior campo do Alasca · localizado a oeste de Prudhoe Bay e operado pela ConocoPhillips",
    note: [
      "Descoberto em 1969 a cerca de 65 km a oeste de Prudhoe Bay e colocado em operação em 1981 após a consolidação do TAPS, Kuparuk River já produziu mais de 2,5 bilhões de barris de petróleo.",
      "Operado originalmente pela ARCO e hoje pela ConocoPhillips, foi pioneiro em injeção alternada de água e gás (WAG) e perfuração em ilhas de cascalho sobre o permafrost ártico.",
    ],
    ops: [
      [1969, 2000, "ARCO, BP", "ctrl"],
      [2000, null, "ConocoPhillips (ex-ARCO)", "desr"],
    ],
  },
  {
    n: "Alpine / Willow (NPR-A)",
    t: "oil",
    b: "North Slope (Alasca)",
    c: [-151.15, 70.34],
    y: 2000,
    dy: 1994,
    d: "expansão ocidental na Reserva Nacional NPR-A · Alpine (2000) e o controverso megaprojeto Willow (aprovado em 2023)",
    note: [
      "O campo Alpine, descoberto em 1994 no delta do rio Colville e iniciado em 2000, abriu a fronteira ocidental do North Slope em direção à Reserva Nacional de Petróleo no Alasca (NPR-A).",
      "Na mesma região, o projeto Willow da ConocoPhillips — estimado em cerca de 600 milhões de barris e até 180 kbpd no pico — foi aprovado em 2023 no centro de intenso debate climático e regulatório nos EUA.",
    ],
    ops: [
      [1994, 2000, "ARCO Alaska", "desr"],
      [2000, null, "ConocoPhillips", "shale"],
    ],
  },
  {
    n: "Midway-Sunset",
    t: "oil",
    b: "Califórnia (San Joaquin / LA)",
    c: [-119.55, 35.15],
    y: 1894,
    dy: 1894,
    d: "maior campo da Califórnia em produção acumulada (> 3 bilhões de barris) · palco do histórico Lakeview Gusher (1910)",
    note: [
      "Localizado no sudoeste do Vale de San Joaquin (condado de Kern), Midway-Sunset iniciou produção em 1894 e entrou para a história em março de 1910 com o Lakeview Gusher, o maior blowout acidental dos EUA (9 milhões de barris jorrados em 18 meses).",
      "Rico em óleo pesado, foi revitalizado nos anos 1960–1990 por injeção contínua de vapor e segue operado por Chevron e California Resources Corp.",
    ],
    ops: [
      [1894, 1911, "Produtores independentes / Standard Oil (CA)", "capt"],
      [1911, 1984, "Chevron (SoCal), Getty Oil, Shell, Mobil", "trrc"],
      [1984, null, "Chevron, Aera Energy (California Resources Corp.)", "desr"],
    ],
  },
  {
    n: "Kern River",
    t: "oil",
    b: "Califórnia (San Joaquin / LA)",
    c: [-118.98, 35.43],
    y: 1899,
    dy: 1899,
    d: "gigante de óleo pesado raso em Bakersfield (CA) · laboratório mundial da recuperação térmica a vapor",
    note: [
      "Descoberto em 1899 às portas de Bakersfield em arenitos rasos e permeáveis, Kern River contém óleo muito viscoso (≈ 13° API) que rendia baixíssima recuperação primária no início do século XX.",
      "A partir dos anos 1960, Getty Oil e Chevron transformaram o campo na maior operação de injeção de vapor e cogeração elétrica do setor, ultrapassando 2 bilhões de barris produzidos.",
    ],
    ops: [
      [1899, 1960, "Associated Oil, Tidewater, Getty", "capt"],
      [1960, 1984, "Getty Oil, Chevron", "trrc"],
      [1984, null, "Chevron, California Resources Corp.", "desr"],
    ],
  },
  {
    n: "Wilmington",
    t: "oil",
    b: "Califórnia (San Joaquin / LA)",
    c: [-118.23, 33.76],
    y: 1936,
    dy: 1932,
    d: "gigante urbano e portuário sob Long Beach e Los Angeles · famoso pelas ilhas artificiais THUMS",
    note: [
      "Descoberto em 1932 e expandido a partir de 1936 sob os portos de Long Beach e Los Angeles, Wilmington tornou-se um dos três maiores campos convencionais dos EUA (> 2,8 bilhões de barris).",
      "A extração inicial provocou afundamento de até 9 metros do solo portuário até a implantação de injeção maciça de água nos anos 1950 e das quatro ilhas artificiais paisagísticas do consórcio THUMS em 1965.",
    ],
    ops: [
      [1932, 1965, "Union Pacific, Mobil, Cidade de Long Beach", "trrc"],
      [1965, 2014, "THUMS (Texaco/Humble/Mobil/Shell), Occidental (Oxy)", "ctrl"],
      [2014, null, "California Resources Corp. (spin-off da Oxy)", "shale"],
    ],
  },
];

// ---------- 4. DISC (36) ----------
const DISC = Object.fromEntries(FIELDS.map((f) => [f.n, f.dy]));

// ---------- 5. PIPES (24) ----------
const PIPES = [
  {
    n: "Big Inch (Texas–NY/PA)",
    t: "oil",
    y: 1943,
    ops: [
      [1943, 1947, "War Emergency Pipelines (governo dos EUA)"],
      [1947, null, "Texas Eastern Transmission (TETCO — convertido para gás)"],
    ],
    desc: "Oleoduto de 24 polegadas (≈ 2.018 km) construído em tempo recorde entre 1942 e 1943 para levar petróleo de Longview (East Texas) à Costa Leste (Filadélfia/Nova York), driblando os submarinos alemães no Atlântico. Vendido em 1947 e convertido em gasoduto (TETCO).",
    L: [
      cleanLine([
        [-94.74, 32.50],
        [-93.50, 33.65],
        [-92.29, 34.75],
        [-90.45, 36.40],
        [-88.33, 37.98],
        [-85.80, 38.85],
        [-82.95, 39.60],
        [-79.60, 40.02],
        [-76.88, 40.15],
        [-75.51, 40.13],
        [-74.24, 40.62],
      ]),
      cleanLine([
        [-75.51, 40.13],
        [-75.19, 39.90],
      ]),
    ],
  },
  {
    n: "Little Big Inch (derivados)",
    t: "ref",
    y: 1944,
    ops: [
      [1944, 1947, "War Emergency Pipelines (governo dos EUA)"],
      [1947, null, "Texas Eastern / Enterprise Products"],
    ],
    desc: "Poliduto de 20 polegadas (≈ 2.374 km) concluído em 1944 entre as refinarias de Beaumont/Houston e o porto de Nova York (Linden, NJ) para suprir gasolina de aviação e combustível militar durante a Segunda Guerra Mundial.",
    L: [
      cleanLine([
        [-94.10, 30.08],
        [-93.75, 32.52],
        [-92.29, 34.75],
        [-88.33, 37.98],
        [-86.16, 39.77],
        [-83.00, 39.96],
        [-80.63, 40.37],
        [-77.20, 40.20],
        [-75.51, 40.13],
        [-74.24, 40.62],
      ]),
    ],
  },
  {
    n: "Trans-Alaska Pipeline (TAPS)",
    t: "oil",
    y: 1977,
    ops: [[1977, null, "Alyeska Pipeline Service Co. (Hilcorp, ConocoPhillips, ExxonMobil)"]],
    desc: "Corredor ártico de 1.287 km (48 polegadas) de Prudhoe Bay ao porto livre de gelo de Valdez, cruzando três cordilheiras e 800 rios sobre suportes elevados contra o degelo do permafrost. Chegou a transportar 2,1 Mbpd em 1988.",
    L: [
      cleanLine([
        [-148.55, 70.28],
        [-148.82, 68.84],
        [-149.47, 68.13],
        [-150.18, 67.25],
        [-149.72, 65.88],
        [-147.65, 64.84],
        [-145.73, 64.04],
        [-145.53, 62.11],
        [-145.73, 61.13],
        [-146.37, 61.09],
      ]),
    ],
  },
  {
    n: "Keystone (Canadá–Cushing/Golfo)",
    t: "oil",
    y: 2010,
    ops: [[2010, null, "TC Energy / South Bow"]],
    desc: "Sistema tronco (≈ 4.300 km) que traz petróleo pesado das areias betuminosas de Alberta (Canadá) para as refinarias do Meio-Oeste (Patoka, IL), o hub WTI de Cushing (OK, 2011) e o complexo de refino da Costa do Golfo (Port Arthur/Houston, 2014).",
    L: [
      cleanLine([
        [-111.30, 52.67],
        [-106.50, 50.80],
        [-101.80, 49.00],
        [-97.60, 48.90],
        [-97.45, 45.80],
        [-97.40, 42.90],
        [-97.02, 40.04],
        [-96.77, 35.98],
        [-95.85, 33.10],
        [-94.90, 30.80],
        [-93.96, 29.89],
      ]),
      cleanLine([
        [-97.02, 40.04],
        [-94.58, 39.10],
        [-91.50, 38.90],
        [-89.10, 38.75],
      ]),
      cleanLine([
        [-94.90, 30.80],
        [-95.08, 29.73],
      ]),
    ],
  },
  {
    n: "Keystone XL (cancelado)",
    t: "oil",
    y: 2021,
    st: "nunca",
    yp: 2021,
    ops: [[2010, 2021, "TC Energy (projeto vetado em 2015 e revogado em 2021)"]],
    desc: "Fase IV projetada como atalho diagonal de 1.947 km entre Hardisty (Alberta) e Steele City (Nebraska) para adicionar 830 kbpd de capacidade. Tornou-se símbolo global da disputa climática nos EUA: vetada por Obama em 2015, reautorizada por Trump em 2017 e cancelada definitivamente por Biden em 2021.",
    L: [
      cleanLine([
        [-111.30, 52.67],
        [-107.83, 49.00],
        [-104.28, 46.37],
        [-103.54, 45.58],
        [-100.85, 44.07],
        [-97.02, 40.04],
      ]),
    ],
  },
  {
    n: "Dakota Access (DAPL — Bakken–IL)",
    t: "oil",
    y: 2017,
    ops: [[2017, null, "Energy Transfer / Phillips 66 / Enbridge"]],
    desc: "Oleoduto de 1.886 km ligando o play Bakken (Dakota do Norte) ao terminal de Patoka (Illinois), aliviando a dependência de ferrovias. Atravessou intensos protestos indígenas em Standing Rock antes de entrar em operação em junho de 2017 (≈ 750 kbpd).",
    L: [
      cleanLine([
        [-102.39, 48.30],
        [-101.40, 47.10],
        [-100.68, 46.43],
        [-98.50, 44.90],
        [-96.73, 43.55],
        [-93.62, 41.59],
        [-91.10, 40.30],
        [-89.10, 38.75],
      ]),
    ],
  },
  {
    n: "Capline (Golfo–Midwest)",
    t: "oil",
    y: 1968,
    ops: [
      [1968, 2021, "Marathon / Plains / BP (sentido norte: Golfo → Patoka)"],
      [2021, null, "Marathon / Plains / BP (invertido: Patoka → St. James)"],
    ],
    desc: "Maior oleoduto doméstico histórico da bacia do Mississippi (1.017 km, 40 polegadas), inaugurado em 1968 para levar petróleo do Golfo e importado do LOOP até Patoka (IL). Em 2021 teve o fluxo invertido para escoar óleos canadenses e do Bakken rumo à Louisiana.",
    L: [
      cleanLine([
        [-90.83, 29.99],
        [-90.40, 32.30],
        [-89.66, 35.04],
        [-89.10, 38.75],
      ]),
    ],
  },
  {
    n: "Seaway (Cushing–Freeport)",
    t: "oil",
    y: 1976,
    ops: [
      [1976, 2012, "Enterprise / Enbridge (sentido norte: Golfo → Cushing)"],
      [2012, null, "Enterprise / Enbridge (invertido: Cushing → Golfo)"],
    ],
    desc: "Oleoduto construído em 1976 para bombear petróleo importado do Golfo até Cushing. Em 2012 foi invertido e duplicado (≈ 850 kbpd) para drenar o gargalo de tight oil e petróleo canadense acumulado em Cushing rumo a Freeport/Houston.",
    L: [
      cleanLine([
        [-96.77, 35.98],
        [-96.37, 33.99],
        [-96.65, 31.10],
        [-95.55, 29.40],
        [-95.36, 28.96],
      ]),
    ],
  },
  {
    n: "Permian Express / BridgeTex",
    t: "oil",
    y: 2013,
    ops: [[2013, null, "Energy Transfer (Permian Express) / Magellan-ONEOK (BridgeTex)"]],
    desc: "Feixe de grandes oleodutos inaugurados entre 2013 e 2019 ligando Colorado City e Midland (Bacia Permian) diretamente ao complexo de refino e exportação de Houston, Beaumont e Port Arthur (Nederland).",
    L: [
      cleanLine([
        [-101.95, 32.05],
        [-100.85, 32.38],
        [-99.73, 32.45],
        [-97.30, 32.35],
        [-95.95, 31.05],
        [-94.00, 29.97],
      ]),
      cleanLine([
        [-95.95, 31.05],
        [-95.08, 29.73],
      ]),
    ],
  },
  {
    n: "EPIC / Gray Oak (Permian–Corpus Christi)",
    t: "oil",
    y: 2019,
    ops: [[2019, null, "EPIC Midstream / Phillips 66 & Enbridge (Gray Oak)"]],
    desc: "Corredor de oleodutos de alta capacidade (≈ 1,5 Mbpd combinados) inaugurado em 2019–2020 entre as sub-bacias Delaware/Midland e os terminais de águas profundas de Corpus Christi/Ingleside, transformando a cidade no principal porto exportador de WTI do país.",
    L: [
      cleanLine([
        [-103.90, 31.86],
        [-102.35, 31.40],
        [-99.77, 30.49],
        [-98.18, 28.46],
        [-97.21, 27.82],
      ]),
    ],
  },
  {
    n: "Enbridge Mainline / Line 3",
    t: "oil",
    y: 1950,
    ops: [[1950, null, "Enbridge"]],
    desc: "Principal artéria de importação de petróleo do Canadá para os EUA (> 3 Mbpd), cruzando Dakota do Norte e Minnesota até Superior (WI) e as grandes refinarias dos Grandes Lagos em Whiting/Chicago e Detroit/Sarnia.",
    L: [
      cleanLine([
        [-111.30, 52.67],
        [-104.50, 50.45],
        [-97.55, 49.00],
        [-95.43, 47.69],
        [-92.10, 46.72],
        [-89.40, 44.20],
        [-87.50, 41.68],
        [-83.05, 42.33],
      ]),
    ],
  },
  {
    n: "Colonial Pipeline (Houston–NY)",
    t: "ref",
    y: 1963,
    ops: [[1963, null, "Colonial Pipeline Co. (CDPQ, IFM, KKR, Shell, Koch)"]],
    desc: "Maior sistema de polidutos dos EUA (≈ 8.850 km no total, ≈ 2,5 Mbpd), transportando gasolina, diesel e querosene de aviação de Houston até o porto de Nova York, respondendo por quase metade do combustível da Costa Leste. Alvo de ciberataque paralisante em maio de 2021.",
    L: [
      cleanLine([
        [-95.15, 29.73],
        [-93.22, 30.23],
        [-91.19, 30.45],
        [-89.56, 31.64],
        [-86.81, 33.30],
        [-84.39, 33.75],
        [-80.84, 35.23],
        [-79.79, 36.07],
        [-77.44, 37.54],
        [-76.61, 39.29],
        [-75.19, 39.90],
        [-74.24, 40.62],
      ]),
    ],
  },
  {
    n: "Transco (Golfo–Nova York)",
    t: "gas",
    y: 1950,
    ops: [[1950, null, "Williams Companies (Transcontinental Gas Pipe Line)"]],
    desc: "Principal gasoduto-tronco da Costa Leste (≈ 16.000 km de malha, > 18 Bcf/d de capacidade), ligando o sul do Texas e a Louisiana (via Henry Hub) a Atlanta, Washington e Nova York. Após o boom do Marcellus, tornou-se bidirecional levando gás apalache para o sul.",
    L: [
      cleanLine([
        [-97.80, 27.20],
        [-95.36, 29.76],
        [-92.07, 29.96],
        [-88.05, 32.00],
        [-84.39, 33.75],
        [-80.84, 35.23],
        [-78.50, 37.40],
        [-77.04, 38.91],
        [-75.19, 39.90],
        [-74.01, 40.71],
      ]),
    ],
  },
  {
    n: "Tennessee Gas Pipeline",
    t: "gas",
    y: 1944,
    ops: [
      [1944, 1996, "Tennessee Gas Transmission / Tenneco"],
      [1996, null, "Kinder Morgan (ex-El Paso)"],
    ],
    desc: "Primeiro gasoduto transcontinental construído na Segunda Guerra Mundial ligando a Costa do Golfo aos Apalaches e à Nova Inglaterra (Boston). Com a expansão de Marcellus/Utica, passou a escoar gás dos Apalaches tanto para o Norte quanto de volta para o Golfo.",
    L: [
      cleanLine([
        [-97.91, 27.78],
        [-95.36, 29.76],
        [-93.09, 31.76],
        [-91.06, 33.41],
        [-86.52, 36.58],
        [-82.60, 38.40],
        [-79.80, 41.25],
        [-75.80, 41.90],
        [-71.06, 42.36],
      ]),
    ],
  },
  {
    n: "Texas Eastern (TETCO)",
    t: "gas",
    y: 1947,
    ops: [
      [1947, 1989, "Texas Eastern Transmission"],
      [1989, null, "Enbridge (ex-Spectra / Duke / Panhandle)"],
    ],
    desc: "Rede criada em 1947 a partir da compra dos dutos governamentais Big Inch e Little Big Inch. Interliga a Costa do Golfo e o Texas ao coração do Marcellus na Pensilvânia e à região metropolitana de Nova York.",
    L: [
      cleanLine([
        [-95.36, 29.76],
        [-93.75, 32.52],
        [-92.29, 34.75],
        [-88.33, 37.98],
        [-84.20, 39.44],
        [-80.19, 39.90],
        [-76.88, 40.27],
        [-74.24, 40.62],
      ]),
    ],
  },
  {
    n: "Henry Hub–Sabine Pass Feeder",
    t: "gas",
    y: 2008,
    ops: [[2008, null, "Cheniere Energy (Creole Trail) / Kinder Morgan (LA Pipeline)"]],
    desc: "Sistema alimentador estratégico no sudoeste da Louisiana que interliga a malha de Henry Hub e o gás do Haynesville Shale diretamente aos terminais de exportação de GNL de Sabine Pass, Cameron, Calcasieu Pass e Golden Pass.",
    L: [
      cleanLine([
        [-92.07, 29.96],
        [-92.85, 30.22],
        [-93.35, 30.10],
        [-93.88, 29.74],
      ]),
      cleanLine([
        [-93.72, 32.15],
        [-93.40, 31.10],
        [-93.15, 30.35],
        [-93.88, 29.74],
      ]),
    ],
  },
  {
    n: "Permian Highway Pipeline (PHP)",
    t: "gas",
    y: 2021,
    ops: [[2021, null, "Kinder Morgan / Kinetik / ExxonMobil"]],
    desc: "Gasoduto de 690 km (2,65 Bcf/d) entre o hub Waha, na Bacia Permian, e a região de Katy/Houston Ship Channel, projetado para aliviar o gargalo de gás associado que derrubara os preços no oeste do Texas abaixo de zero.",
    L: [
      cleanLine([
        [-103.05, 31.27],
        [-100.40, 30.65],
        [-97.87, 29.99],
        [-95.82, 29.78],
        [-95.08, 29.73],
      ]),
    ],
  },
  {
    n: "Matterhorn Express (Permian–Golfo)",
    t: "gas",
    y: 2024,
    ops: [[2024, null, "WhiteWater Midstream / EnLink / Devon / MPLX"]],
    desc: "Nova artéria de 2,5 Bcf/d inaugurada no fim de 2024 ligando o hub Waha ao corredor industrial de Katy/Houston para absorver o crescimento contínuo do gás associado do Permian e suprir a nova onda de usinas de GNL.",
    L: [
      cleanLine([
        [-103.05, 31.27],
        [-101.00, 31.35],
        [-98.90, 31.25],
        [-97.34, 31.10],
        [-95.82, 29.78],
      ]),
    ],
  },
  {
    n: "Mountain Valley Pipeline (MVP)",
    t: "gas",
    y: 2024,
    ops: [[2024, null, "EQT Corp. (absorveu Equitrans) / NextEra / ConEdison"]],
    desc: "Gasoduto de 488 km e 2 Bcf/d ligando o gás de Marcellus/Utica no norte da Virgínia Ocidental à rede da Virgínia (Transco). Após anos de bloqueios judiciais e ambientais, foi concluído em junho de 2024 por determinação direta do Congresso americano.",
    L: [
      cleanLine([
        [-80.60, 39.55],
        [-80.47, 39.04],
        [-80.15, 37.25],
        [-79.39, 36.82],
      ]),
    ],
  },
  {
    n: "Rover Pipeline (Marcellus–Midwest)",
    t: "gas",
    y: 2017,
    ops: [[2017, null, "Energy Transfer / Blackstone"]],
    desc: "Gasoduto de 1.140 km e 3,25 Bcf/d que escoa gás seco e úmido das formações Marcellus e Utica (WV/OH) através de Ohio e Michigan até o hub de Dawn (Ontário) e mercados do Meio-Oeste.",
    L: [
      cleanLine([
        [-80.62, 39.28],
        [-80.87, 39.77],
        [-82.40, 40.70],
        [-84.35, 41.28],
        [-83.40, 42.20],
        [-82.13, 42.72],
      ]),
    ],
  },
  {
    n: "NET Mexico / Valley Crossing",
    t: "gas",
    y: 2014,
    ops: [[2014, null, "Howard Energy Partners (NET Mexico) / Enbridge (Valley Crossing)"]],
    desc: "Corredor binacional a partir de Agua Dulce (sul do Texas) que tornou o México o maior comprador de gás natural americano por duto: NET Mexico cruza por terra até Monterrey (2014) e o submarino Valley Crossing leva gás a Tuxpan/Veracruz (2019).",
    L: [
      cleanLine([
        [-97.91, 27.78],
        [-98.82, 26.38],
        [-100.31, 25.69],
      ]),
      cleanLine([
        [-97.91, 27.78],
        [-97.10, 26.05],
        [-97.25, 22.80],
        [-97.40, 20.96],
      ]),
    ],
  },
  {
    n: "Northern Border / Alliance",
    t: "gas",
    y: 1982,
    ops: [[1982, null, "TC Energy / ONEOK (Northern Border) · Enbridge / Pembina (Alliance)"]],
    desc: "Corredores transfronteiriços das Grandes Planícies ligando o oeste canadense (Alberta/Saskatchewan) e o gás associado do Bakken (Dakota do Norte) diretamente ao grande centro consumidor de Chicago/Joliet (IL).",
    L: [
      cleanLine([
        [-107.83, 49.00],
        [-103.62, 48.15],
        [-101.83, 46.82],
        [-96.80, 44.50],
        [-93.47, 43.13],
        [-90.20, 42.10],
        [-88.08, 41.52],
      ]),
    ],
  },
  {
    n: "El Paso Natural Gas (Permian–CA)",
    t: "gas",
    y: 1947,
    ops: [
      [1947, 2012, "El Paso Natural Gas Co."],
      [2012, null, "Kinder Morgan"],
    ],
    desc: "Histórico tronco transcontinental inaugurado em 1947 ligando a Bacia Permian (Waha) e a Bacia San Juan, através de El Paso e do Arizona, até o sul da Califórnia (Los Angeles), abastecendo também o norte do México.",
    L: [
      cleanLine([
        [-103.05, 31.27],
        [-106.48, 31.76],
        [-110.97, 32.22],
        [-114.49, 34.72],
        [-118.24, 34.05],
      ]),
    ],
  },
  {
    n: "Columbia Gas Appalachian",
    t: "gas",
    y: 1931,
    ops: [
      [1931, 2016, "Columbia Gas System / NiSource"],
      [2016, null, "TC Energy (Columbia Pipeline Group)"],
    ],
    desc: "Uma das redes mais antigas dos Estados Unidos (cerca de 19.000 km integrados no sistema Columbia), conectando campos históricos do Kentucky, Virgínia Ocidental e Pensilvânia a Ohio, Virgínia, Baltimore e ao terminal Cove Point (MD).",
    L: [
      cleanLine([
        [-82.58, 38.35],
        [-81.63, 38.35],
        [-80.19, 39.90],
        [-78.36, 38.99],
        [-76.40, 38.40],
      ]),
      cleanLine([
        [-81.63, 38.35],
        [-83.00, 39.96],
      ]),
    ],
  },
];

// ---------- 6. HUBS (18) ----------
const HUBS = [
  {
    n: "Cushing (Oklahoma — Hub WTI)",
    c: [-96.77, 35.98],
    t: "oil",
    k: "Hub",
    y: 1912,
    p: ["Keystone (Canadá–Cushing/Golfo)", "Seaway (Cushing–Freeport)"],
    d: "'Encruzilhada de Oleodutos do Mundo' desde o boom de 1912, com mais de 90 milhões de barris em tanques. Ponto oficial de entrega física do contrato futuro WTI desde 1983 — onde o excesso pandêmico levou o preço a −US$ 37,63/bbl em abril de 2020.",
  },
  {
    n: "Henry Hub (Erath, Louisiana)",
    c: [-92.07, 29.96],
    t: "gas",
    k: "Hub",
    y: 1988,
    p: ["Henry Hub–Sabine Pass Feeder", "Transco (Golfo–Nova York)"],
    d: "Estação de interconexão em Erath (LA) que reúne 13 grandes gasodutos interestaduais e estocagens em domos salinos. Referência do contrato futuro de gás natural da NYMEX desde 1990 e índice base dos contratos de GNL americano.",
  },
  {
    n: "Waha Hub (Permian, TX)",
    c: [-103.05, 31.27],
    t: "gas",
    k: "Hub",
    y: 1965,
    p: [
      "Permian Highway Pipeline (PHP)",
      "Matterhorn Express (Permian–Golfo)",
      "El Paso Natural Gas (Permian–CA)",
    ],
    d: "Principal nó de precificação de gás natural no oeste do Texas (Bacia Delaware/Permian). Em períodos de gargalo de gasodutos (2019, 2024), registrou preços spot negativos devido ao excesso de gás associado ao petróleo.",
  },
  {
    n: "Reserva Estratégica — SPR (TX/LA)",
    c: [-93.55, 29.85],
    t: "oil",
    k: "Reserva Estratégica",
    y: 1977,
    p: ["Capline (Golfo–Midwest)", "Seaway (Cushing–Freeport)"],
    d: "Maior estoque emergencial de petróleo do mundo (capacidade nominal de 714 milhões de barris em cavernas de sal em Bryan Mound e Big Hill no TX, e West Hackberry e Bayou Choctaw na LA). Criada em 1975 após o embargo árabe; teve liberação recorde de 180 milhões de barris em 2022.",
  },
  {
    n: "Motiva Port Arthur (TX)",
    c: [-93.96, 29.89],
    t: "oil",
    k: "Refinaria",
    y: 1902,
    p: [
      "Keystone (Canadá–Cushing/Golfo)",
      "Permian Express / BridgeTex",
      "Colonial Pipeline (Houston–NY)",
    ],
    d: "Maior refinaria dos Estados Unidos (≈ 626 kbpd de capacidade), fundada pela Texaco em 1902 logo após Spindletop e controlada integralmente pela Saudi Aramco desde 2017.",
    kbd: 626,
  },
  {
    n: "Galveston Bay / Texas City (TX)",
    c: [-94.93, 29.38],
    t: "oil",
    k: "Refinaria",
    y: 1934,
    p: ["Seaway (Cushing–Freeport)", "Colonial Pipeline (Houston–NY)"],
    d: "Complexo integrado de refino e petroquímica da Marathon Petroleum na baía de Galveston (≈ 631 kbpd após expansão recente), originalmente construído pela Amoco e operado pela BP até 2013.",
    kbd: 631,
  },
  {
    n: "ExxonMobil Beaumont (TX)",
    c: [-94.08, 30.06],
    t: "oil",
    k: "Refinaria",
    y: 1903,
    p: [
      "Little Big Inch (derivados)",
      "Permian Express / BridgeTex",
      "Colonial Pipeline (Houston–NY)",
    ],
    d: "Histórica refinaria nascida com o boom de Spindletop em 1903 (Magnolia/Mobil). Expandida em 2023 (+250 kbpd para processar óleo leve do Permian), alcançou cerca de 609 kbpd.",
    kbd: 609,
  },
  {
    n: "ExxonMobil Baytown (TX)",
    c: [-95.01, 29.74],
    t: "both",
    k: "Refinaria",
    y: 1920,
    p: [
      "Permian Express / BridgeTex",
      "Colonial Pipeline (Houston–NY)",
      "Permian Highway Pipeline (PHP)",
    ],
    d: "Gigante complexo integrado de refino (≈ 564 kbpd) e petroquímica às margens do Canal de Houston, fundado pela Humble Oil em 1920.",
    kbd: 564,
  },
  {
    n: "Marathon Garyville (LA)",
    c: [-90.61, 30.05],
    t: "oil",
    k: "Refinaria",
    y: 1976,
    p: ["Capline (Golfo–Midwest)", "Colonial Pipeline (Houston–NY)"],
    d: "Última grande refinaria greenfield construída nos EUA (1976) às margens do rio Mississippi entre Baton Rouge e Nova Orleans, hoje com capacidade próxima de 597 kbpd.",
    kbd: 597,
  },
  {
    n: "ExxonMobil Baton Rouge (LA)",
    c: [-91.19, 30.48],
    t: "both",
    k: "Refinaria",
    y: 1909,
    p: ["Colonial Pipeline (Houston–NY)", "Capline (Golfo–Midwest)"],
    d: "Construída pela Standard Oil da Louisiana em 1909 e ligada ao nascimento do complexo petroquímico do baixo Mississippi; capacidade atual de ≈ 522 kbpd.",
    kbd: 522,
  },
  {
    n: "BP Whiting (IN)",
    c: [-87.49, 41.67],
    t: "oil",
    k: "Refinaria",
    y: 1889,
    p: ["Enbridge Mainline / Line 3"],
    d: "Fundada pela Standard Oil em 1889 às margens do Lago Michigan (região de Chicago), é a maior refinaria do Meio-Oeste americano (≈ 435 kbpd), fortemente adaptada ao petróleo pesado canadense.",
    kbd: 435,
  },
  {
    n: "Citgo Lake Charles (LA)",
    c: [-93.31, 30.18],
    t: "oil",
    k: "Refinaria",
    y: 1944,
    p: ["Colonial Pipeline (Houston–NY)", "Henry Hub–Sabine Pass Feeder"],
    d: "Refinaria inaugurada em 1944 para combustíveis de guerra (≈ 463 kbpd), posteriormente integrada à rede americana da Citgo (subsidiária da venezuelana PDVSA sob litígio judicial nos EUA).",
    kbd: 463,
  },
  {
    n: "Complexo de Refino Corpus Christi (TX)",
    c: [-97.45, 27.81],
    t: "oil",
    k: "Refinaria",
    y: 1935,
    p: ["EPIC / Gray Oak (Permian–Corpus Christi)", "NET Mexico / Valley Crossing"],
    d: "Conjunto das refinarias Valero, Flint Hills e Citgo em Corpus Christi (≈ 830 kbpd combinados) integrado ao maior porto exportador de petróleo bruto WTI dos Estados Unidos.",
    kbd: 830,
  },
  {
    n: "Chevron El Segundo (CA)",
    c: [-118.41, 33.91],
    t: "oil",
    k: "Refinaria",
    y: 1911,
    p: [],
    d: "Inaugurada pela Standard Oil da Califórnia em 1911 na costa de Los Angeles ('a segunda refinaria' do grupo no estado), hoje com ≈ 290 kbpd atendendo o mercado isolado da Costa Oeste.",
    kbd: 290,
  },
  {
    n: "Bayway / Filadélfia (NJ/PA)",
    c: [-74.22, 40.63],
    t: "oil",
    k: "Refinaria",
    y: 1909,
    p: [
      "Big Inch (Texas–NY/PA)",
      "Little Big Inch (derivados)",
      "Colonial Pipeline (Houston–NY)",
      "Texas Eastern (TETCO)",
    ],
    d: "Polo histórico do porto de Nova York/Nova Jersey e vale do Delaware (Bayway da Phillips 66, Trainer da Monroe e Paulsboro da PBF, ≈ 590 kbpd ativos após o fechamento da refinaria PES da Filadélfia em 2019).",
    kbd: 590,
  },
  {
    n: "Valdez Marine Terminal (AK)",
    c: [-146.37, 61.09],
    t: "oil",
    k: "Terminal",
    y: 1977,
    p: ["Trans-Alaska Pipeline (TAPS)"],
    d: "Terminal marítimo meridional do oleoduto TAPS em Prince William Sound, por onde embarca todo o petróleo do North Slope rumo às refinarias da Costa Oeste. Ponto de partida do petroleiro Exxon Valdez em 1989.",
  },
  {
    n: "LOOP — Louisiana Offshore Oil Port",
    c: [-90.02, 28.88],
    t: "oil",
    k: "Terminal",
    y: 1981,
    p: ["Capline (Golfo–Midwest)"],
    d: "Único porto de águas profundas dos EUA capaz de atracar superpetroleiros VLCC totalmente carregados diretamente no mar (a 29 km da costa da Louisiana). Inaugurado em 1981 para importação, foi adaptado em 2018 para também exportar WTI.",
  },
  {
    n: "Houston Ship Channel (TX)",
    c: [-95.08, 29.73],
    t: "both",
    k: "Terminal",
    y: 1914,
    p: [
      "Keystone (Canadá–Cushing/Golfo)",
      "Seaway (Cushing–Freeport)",
      "Permian Express / BridgeTex",
      "Colonial Pipeline (Houston–NY)",
      "Matterhorn Express (Permian–Golfo)",
    ],
    d: "Maior concentração petroquímica, de refino, tancagem e embarque energético das Américas, aberta ao mar em 1914 e consolidada após a Revolução do Shale como centro mundial de exportação de óleo, derivados e LPG.",
  },
];

// ---------- 7. LNG (9) ----------
const LNG = [
  {
    n: "Sabine Pass LNG (LA)",
    c: [-93.88, 29.74],
    y: 2016,
    cap: "30 Mtpa (≈ 112 Mm³/d)",
    k: "Exportação",
    op: [[2016, null, "Cheniere Energy"]],
    d: "Marco histórico da virada exportadora americana: projetado para importar gás e revertido pela Cheniere Energy, embarcou em fevereiro de 2016 o primeiro carregamento de GNL produzido a partir de shale gas do Lower 48.",
  },
  {
    n: "Corpus Christi LNG (TX)",
    c: [-97.28, 27.89],
    y: 2018,
    cap: "25 Mtpa (≈ 93 Mm³/d)",
    k: "Exportação",
    op: [[2018, null, "Cheniere Energy"]],
    d: "Primeiro projeto greenfield de exportação de GNL no Texas (2018), alimentado por gás do Eagle Ford e do Permian; amplia sua capacidade para ~25 Mtpa com os trens modulares do Stage 3 (2024–2025).",
  },
  {
    n: "Cove Point LNG (MD)",
    c: [-76.38, 38.40],
    y: 2018,
    cap: "5,25 Mtpa (≈ 20 Mm³/d)",
    k: "Exportação",
    op: [
      [2018, 2023, "Dominion Energy / Berkshire Hathaway Energy"],
      [2023, null, "Berkshire Hathaway Energy (BHE GT&S)"],
    ],
    d: "Construído em 1978 na Baía de Chesapeake para importar GNL e convertido para exportação em 2018, sendo o principal escoadouro marítimo direto do gás dos Apalaches (Marcellus/Utica) para Europa e Ásia.",
  },
  {
    n: "Cameron LNG (LA)",
    c: [-93.33, 30.03],
    y: 2019,
    cap: "14,9 Mtpa (≈ 56 Mm³/d)",
    k: "Exportação",
    op: [[2019, null, "Sempra Infrastructure, TotalEnergies, Mitsui, NYK/Mitsubishi"]],
    d: "Terminal em Hackberry (Louisiana) revertido da importação para exportação em 2019 com três trens de liquefação, apoiado por contratos de longo prazo com parceiros europeus e japoneses.",
  },
  {
    n: "Freeport LNG (TX)",
    c: [-95.32, 28.93],
    y: 2019,
    cap: "15,4 Mtpa (≈ 57 Mm³/d)",
    k: "Exportação",
    op: [[2019, null, "Freeport LNG Development (JERA, Osaka Gas, GIP)"]],
    d: "Terminal elétrico de liquefação na costa do Texas (2019), peça-chave na oferta para Ásia e Europa. Uma explosão em junho de 2022 interrompeu suas operações por oito meses em plena crise energética europeia.",
  },
  {
    n: "Elba Island LNG (GA)",
    c: [-81.00, 32.09],
    y: 2019,
    cap: "2,5 Mtpa (≈ 9 Mm³/d)",
    k: "Exportação",
    op: [[2019, null, "Kinder Morgan (Southern LNG)"]],
    d: "Terminal próximo a Savannah (Geórgia) convertido em 2019 com dez unidades modulares de pequeno porte (MMLS) voltadas para embarques atlânticos.",
  },
  {
    n: "Calcasieu Pass LNG (LA)",
    c: [-93.34, 29.77],
    y: 2022,
    cap: "10 Mtpa (≈ 37 Mm³/d)",
    k: "Exportação",
    op: [[2022, null, "Venture Global LNG"]],
    d: "Primeiro terminal da Venture Global (iniciado em 2022 em tempo recorde com trens modulares pré-fabricados), abastecendo o mercado spot europeu em meio ao corte do gás russo.",
  },
  {
    n: "Plaquemines LNG (LA)",
    c: [-89.88, 29.59],
    y: 2024,
    cap: "20 Mtpa (≈ 75 Mm³/d)",
    k: "Exportação",
    op: [[2024, null, "Venture Global LNG"]],
    d: "Megaprojeto ao sul de Nova Orleans no delta do Mississippi que iniciou embarques no fim de 2024, consolidando a liderança dos EUA como maior exportador mundial de GNL.",
  },
  {
    n: "Golden Pass LNG (TX)",
    c: [-93.92, 29.76],
    y: 2025,
    cap: "18 Mtpa (≈ 67 Mm³/d)",
    k: "Exportação",
    op: [[2025, null, "QatarEnergy (70%), ExxonMobil (30%)"]],
    d: "Originalmente erguido pelo Catar e ExxonMobil para importar gás para o Texas nos anos 2000 e convertido em grande planta exportadora ao lado de Sabine Pass.",
  },
];

// ---------- 8. SEA (8) ----------
const SEA = [
  {
    n: "Golfo dos EUA → Europa (GNL)",
    t: "gas",
    y: 2016,
    off: -2,
    d: "Principal rota do GNL americano a partir de Sabine Pass, Cameron, Corpus Christi e Plaquemines pelo Estreito da Flórida rumo ao Reino Unido, Países Baixos, França, Espanha e Alemanha — âncora da segurança energética europeia após 2022.",
    L: cleanLine([
      [-93.7, 29.5],
      [-88.5, 26.5],
      [-83.5, 24.1],
      [-80.2, 24.4],
      [-76.5, 26.8],
      [-68.0, 33.5],
      [-50.0, 41.5],
      [-28.0, 47.2],
      [-8.0, 49.2],
      [-4.5, 49.6],
      [-1.5, 50.1],
      [1.4, 51.0],
      [3.2, 51.9],
    ]),
  },
  {
    n: "Golfo dos EUA → Ásia via Panamá (GNL)",
    t: "gas",
    y: 2016,
    off: -2,
    d: "Rota aberta pela ampliação das eclusas Neopanamax do Canal do Panamá em 2016, reduzindo pela metade o tempo de viagem de metaneiros do Golfo dos EUA até Japão, Coreia do Sul, China e Taiwan.",
    L: cleanLine([
      [-94.2, 29.0],
      [-89.5, 25.0],
      [-85.4, 21.8],
      [-82.2, 16.5],
      [-79.92, 9.38],
      [-79.52, 8.88],
      [-79.2, 7.8],
      [-80.5, 6.8],
      [-92.0, 10.5],
      [-115.0, 16.5],
      [-145.0, 23.0],
      [-175.0, 28.5],
      [175.0, 30.5],
      [155.0, 32.8],
      [142.0, 34.0],
      [136.0, 32.8],
      [130.5, 30.8],
      [128.5, 33.8],
    ]),
  },
  {
    n: "Golfo dos EUA → América Latina (GNL)",
    t: "gas",
    y: 2016,
    off: 2,
    d: "Embarques de GNL do Golfo do México pelo Caribe e Atlântico Sul rumo a terminais do Brasil, Argentina, Chile (via Panamá), Colômbia e Caribe.",
    L: cleanLine([
      [-95.0, 28.7],
      [-89.2, 24.5],
      [-85.2, 21.6],
      [-78.0, 17.5],
      [-72.0, 14.5],
      [-62.0, 11.5],
      [-52.0, 7.0],
      [-42.0, 1.0],
      [-34.0, -5.0],
      [-34.0, -10.0],
      [-37.5, -16.0],
      [-40.5, -22.2],
      [-42.0, -23.2],
      [-43.1, -23.1],
    ]),
  },
  {
    n: "Golfo dos EUA → Europa (petróleo WTI)",
    t: "oil",
    y: 2016,
    off: 2,
    d: "Fluxo transformado após o fim do veto de 40 anos às exportações em dezembro de 2015: óleo leve WTI de Corpus Christi, Houston e LOOP passou a compor a cesta do Brent datado em Roterdã e nas refinarias europeias.",
    L: cleanLine([
      [-96.8, 27.6],
      [-93.5, 27.9],
      [-88.0, 25.8],
      [-83.3, 23.9],
      [-80.0, 24.2],
      [-76.0, 26.5],
      [-67.5, 33.0],
      [-49.5, 41.0],
      [-27.5, 46.8],
      [-7.5, 49.0],
      [-4.2, 49.4],
      [-1.2, 50.0],
      [1.5, 51.0],
      [3.6, 52.0],
    ]),
  },
  {
    n: "Golfo dos EUA → Ásia (petróleo)",
    t: "oil",
    y: 2016,
    off: 2,
    d: "Exportação de petróleo WTI em superpetroleiros VLCC (com transbordo ao largo do Texas ou embarque em Ingleside/LOOP) contornando o Cabo da Boa Esperança e cruzando o Estreito de Malaca rumo à Índia, Coreia do Sul e China.",
    L: cleanLine([
      [-96.8, 27.6],
      [-91.0, 26.2],
      [-84.5, 23.8],
      [-80.1, 24.3],
      [-71.0, 22.5],
      [-52.0, 14.0],
      [-34.0, 2.0],
      [-24.0, -14.0],
      [-5.0, -28.0],
      [18.0, -35.5],
      [40.0, -32.0],
      [68.0, -18.0],
      [93.5, 6.0],
      [98.5, 5.2],
      [101.0, 2.5],
      [103.8, 1.15],
      [104.5, 1.4],
      [110.0, 10.0],
      [116.0, 18.0],
      [122.5, 23.0],
      [124.0, 30.5],
      [122.5, 31.3],
    ]),
  },
  {
    n: "Alasca (Valdez) → Costa Oeste (petróleo)",
    t: "oil",
    y: 1977,
    off: 0,
    d: "Rota de cabotagem regulada pelo Jones Act desde 1977, ligando o terminal de Valdez (Alasca) às refinarias do estreito de Puget (Washington), Baía de São Francisco e Los Angeles/Long Beach.",
    L: cleanLine([
      [-146.45, 61.06],
      [-146.9, 60.4],
      [-146.6, 59.8],
      [-143.0, 57.5],
      [-134.0, 51.0],
      [-126.5, 48.3],
      [-125.8, 43.0],
      [-125.0, 38.0],
      [-122.8, 36.5],
      [-121.2, 34.3],
      [-118.6, 33.75],
    ]),
  },
  {
    n: "Golfo dos EUA → América Latina / Europa (derivados)",
    t: "ref",
    y: 2011,
    off: 0,
    d: "Maior fluxo mundial de derivados refinados (diesel, gasolina, nafta e GLP), exportados pelo parque competitivo de Houston/Port Arthur/Louisiana para México, Brasil, Caribe e Europa desde 2011.",
    L: cleanLine([
      [-94.5, 29.2],
      [-90.0, 25.8],
      [-85.6, 21.8],
      [-81.0, 18.0],
      [-75.5, 11.5],
      [-65.0, 12.5],
      [-50.0, 6.0],
      [-38.0, -4.0],
      [-34.0, -5.0],
      [-34.0, -10.0],
      [-37.5, -16.0],
      [-40.5, -22.2],
      [-42.0, -23.2],
      [-43.1, -23.1],
    ]),
  },
  {
    n: "Oriente Médio → EUA (importação histórica)",
    t: "oil",
    y: 1950,
    off: 0,
    d: "Corredor oceânico pelo Cabo da Boa Esperança que sustentou a dependência energética americana do Golfo Pérsico entre os anos 1970 e 2005 — reduzido a uma fração residual após a explosão do tight oil.",
    L: cleanLine([
      [50.2, 26.7],
      [56.5, 26.35],
      [57.2, 25.8],
      [59.8, 24.5],
      [61.5, 22.0],
      [58.5, 15.0],
      [52.0, 5.0],
      [46.0, -10.0],
      [41.0, -22.0],
      [35.5, -29.0],
      [28.0, -34.5],
      [18.5, -35.8],
      [0.0, -26.0],
      [-22.0, -10.0],
      [-42.0, 6.0],
      [-62.0, 18.0],
      [-79.8, 24.4],
      [-84.5, 24.5],
      [-90.2, 28.6],
    ]),
  },
];

// ---------- 9. CITIES (30) ----------
const CITIES = [
  { n: "Washington, D.C.", c: [-77.04, 38.91], f: 1790, t: 1, h: [] },
  { n: "Nova York", c: [-74.01, 40.71], f: 1624, t: 1, h: [] },
  { n: "Houston", c: [-95.36, 29.76], f: 1836, t: 1, h: [] },
  { n: "Chicago", c: [-87.63, 41.88], f: 1833, t: 1, h: [] },
  { n: "Los Angeles", c: [-118.24, 34.05], f: 1781, t: 1, h: [] },
  { n: "Dallas–Fort Worth", c: [-96.80, 32.78], f: 1841, t: 1, h: [] },
  { n: "Filadélfia", c: [-75.17, 39.95], f: 1682, t: 1, h: [] },
  { n: "Nova Orleans", c: [-90.07, 29.95], f: 1718, t: 1, h: [] },
  { n: "Denver", c: [-104.99, 39.74], f: 1858, t: 1, h: [] },
  { n: "San Francisco", c: [-122.42, 37.77], f: 1776, t: 1, h: [] },
  { n: "Atlanta", c: [-84.39, 33.75], f: 1837, t: 1, h: [] },
  { n: "Boston", c: [-71.06, 42.36], f: 1630, t: 1, h: [] },
  { n: "Midland", c: [-102.08, 32.00], f: 1881, t: 2, h: [] },
  { n: "Pittsburgh", c: [-79.99, 40.44], f: 1758, t: 2, h: [] },
  { n: "Tulsa", c: [-95.99, 36.15], f: 1836, t: 2, h: [] },
  { n: "Oklahoma City", c: [-97.52, 35.47], f: 1889, t: 2, h: [] },
  { n: "Cleveland", c: [-81.69, 41.50], f: 1796, t: 2, h: [] },
  { n: "Baton Rouge", c: [-91.19, 30.45], f: 1699, t: 2, h: [] },
  { n: "Beaumont", c: [-94.13, 30.08], f: 1835, t: 2, h: [] },
  { n: "Corpus Christi", c: [-97.40, 27.80], f: 1839, t: 2, h: [] },
  { n: "Shreveport", c: [-93.75, 32.53], f: 1836, t: 2, h: [] },
  { n: "Bakersfield", c: [-119.02, 35.37], f: 1869, t: 2, h: [] },
  { n: "Anchorage", c: [-149.90, 61.22], f: 1915, t: 2, h: [] },
  { n: "Fairbanks", c: [-147.72, 64.84], f: 1901, t: 2, h: [] },
  { n: "Williston", c: [-103.62, 48.15], f: 1887, t: 2, h: [] },
  { n: "Charleston (WV)", c: [-81.63, 38.35], f: 1788, t: 2, h: [] },
  { n: "Austin", c: [-97.74, 30.27], f: 1839, t: 2, h: [] },
  { n: "Seattle", c: [-122.33, 47.61], f: 1851, t: 2, h: [] },
  { n: "Miami", c: [-80.19, 25.76], f: 1896, t: 2, h: [] },
  { n: "Detroit", c: [-83.05, 42.33], f: 1701, t: 2, h: [] },
];

// ---------- Validation against contract.json ----------
const basinNames = BASINS.map((b) => b.n);
const contractBasinNames = contract.basins.map((b) => b.n);
assert.deepEqual(basinNames, contractBasinNames, "BASINS must match contract.basins exactly");
const basinMap = new Map(BASINS.map((b) => [b.n, b]));
for (const cb of contract.basins) {
  const b = basinMap.get(cb.n);
  assert.equal(b.y, cb.y, `Basin ${cb.n} year mismatch`);
  assert.equal(b.grp, cb.group, `Basin ${cb.n} group mismatch`);
  assert(b.d && b.d.length > 40, `Basin ${cb.n} description too short`);
  assert.equal(b.g.type, "MultiPolygon", `Basin ${cb.n} must be MultiPolygon`);
}

assert.equal(PRESAL_POLY.type, "MultiPolygon", "PRESAL_POLY must be MultiPolygon");
assert.equal(PRESAL_POLY.coordinates.length, 7, "PRESAL_POLY should cover 7 major shale formations");

const expectedGasFields = new Set([
  "Marcellus (Pensilvânia / WV)",
  "Utica (Ohio / PA)",
  "Barnett Shale (Fort Worth)",
  "Haynesville–Bossier",
  "Fayetteville Shale",
  "Hugoton–Panhandle",
  "Katy / King Ranch",
  "Pinedale / Jonah",
  "San Juan (Coalbed Methane)",
]);
const validRegimes = new Set(Object.keys(contract.regimes));
assert.deepEqual(FIELDS.map((f) => f.n), contract.fields, "FIELDS must match contract.fields exactly");
for (const f of FIELDS) {
  assert(basinMap.has(f.b), `Field ${f.n} references unknown basin ${f.b}`);
  assert(
    f.t === (expectedGasFields.has(f.n) ? "gas" : "oil"),
    `Field ${f.n} has unexpected type ${f.t}`
  );
  assert(
    pointInMultiPoly(f.c, basinMap.get(f.b).g),
    `Field ${f.n} coords [${f.c}] outside its basin polygon ${f.b}`
  );
  assert(Array.isArray(f.note) && f.note.length >= 2 && f.note.length <= 3, `Field ${f.n} note must have 2-3 paragraphs`);
  for (const para of f.note) {
    assert(typeof para === "string" && para.length > 40, `Field ${f.n} note paragraph too short`);
  }
  assert(Array.isArray(f.ops) && f.ops.length > 0, `Field ${f.n} missing ops`);
  for (const op of f.ops) {
    assert(op.length === 4, `Field ${f.n} op must have 4 elements`);
    assert(validRegimes.has(op[3]), `Field ${f.n} op invalid regime ${op[3]}`);
  }
  assert(DISC[f.n] === f.dy, `DISC mismatch for ${f.n}`);
}
assert.deepEqual(Object.keys(DISC), contract.fields, "DISC keys must match contract.fields");

assert.deepEqual(PIPES.map((p) => p.n), contract.pipes, "PIPES must match contract.pipes exactly");
const pipeSet = new Set(PIPES.map((p) => p.n));
for (const p of PIPES) {
  assert(["oil", "gas", "ref"].includes(p.t), `Pipe ${p.n} invalid type ${p.t}`);
  assert(Array.isArray(p.L) && p.L.length > 0, `Pipe ${p.n} missing L`);
  for (const branch of p.L) {
    assert(branch.length >= 2, `Pipe ${p.n} branch too short`);
    for (const pt of branch) {
      assert(pt[0] >= -180 && pt[0] <= 180 && pt[1] >= -90 && pt[1] <= 90, `Pipe ${p.n} out-of-bounds pt`);
    }
  }
}

assert.deepEqual(HUBS.map((h) => h.n), contract.hubs, "HUBS must match contract.hubs exactly");
for (const h of HUBS) {
  assert(["oil", "gas", "ref", "both"].includes(h.t), `Hub ${h.n} invalid type ${h.t}`);
  assert(["Refinaria", "Hub", "Terminal", "Reserva Estratégica"].includes(h.k), `Hub ${h.n} invalid kind ${h.k}`);
  for (const pn of h.p) {
    assert(pipeSet.has(pn), `Hub ${h.n} references unknown pipe ${pn}`);
  }
  if (h.k === "Refinaria") {
    assert(Number.isFinite(h.kbd) && h.kbd > 0, `Refinery ${h.n} missing kbd`);
  }
}

assert.deepEqual(LNG.map((l) => l.n), contract.lng, "LNG must match contract.lng exactly");
for (const l of LNG) {
  assert.equal(l.k, "Exportação", `LNG ${l.n} must have k: "Exportação"`);
  assert(l.cap.includes("Mtpa") && l.cap.includes("Mm³/d"), `LNG ${l.n} cap must include Mtpa and Mm³/d`);
}

assert.deepEqual(SEA.map((s) => s.n), contract.sea, "SEA must match contract.sea exactly");
for (const s of SEA) {
  assert(["oil", "gas", "ref"].includes(s.t), `SEA ${s.n} invalid type ${s.t}`);
  assert(Array.isArray(s.L) && s.L.length >= 4, `SEA ${s.n} needs multi-point L`);
  for (const pt of s.L) {
    assert(pt[0] >= -180 && pt[0] <= 180 && pt[1] >= -90 && pt[1] <= 90, `SEA ${s.n} out-of-bounds pt`);
  }
}

assert(CITIES.length >= 25 && CITIES.length <= 35, "Expected ~30 cities");

const out = {
  BASINS,
  PRESAL_POLY,
  FIELDS,
  DISC,
  PIPES,
  HUBS,
  LNG,
  SEA,
  CITIES,
};

fs.writeFileSync(OUT_PATH, JSON.stringify(out), "utf8");
console.log(
  `Wrote ${OUT_PATH} (${(fs.statSync(OUT_PATH).size / 1024).toFixed(1)} KB): ` +
    `${BASINS.length} basins, ${FIELDS.length} fields, ${PIPES.length} pipes, ` +
    `${HUBS.length} hubs, ${LNG.length} lng, ${SEA.length} sea, ${CITIES.length} cities.`
);
