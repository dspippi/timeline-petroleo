// Regras declarativas de composição para o Atlas Integrado (public/atlas-mundo).
// Todos os dados vêm dos atlas originais em public/atlas-*; nunca edite public/atlas-mundo/data.js à mão.

export const SOURCES = [
  {
    id: "brasil",
    dir: "atlas-brasil",
    label: "Brasil",
    shortLabel: "BR",
    color: "#e0a101",
    href: "/brasil",
    bbox: [-74, -34, -28, 6],
    isoCodes: ["076"],
    histMatch: { keys: [], names: ["Império do Brasil", "Brasil"] },
    mapColors: {
      fillLight: "rgba(253,200,47,0.28)",
      edgeLight: "#b88600",
      fillDark: "rgba(253,200,47,0.24)",
      edgeDark: "#fbbf24",
    },
    extras: {
      subbacias: "subbacias.js",
      portraits: "portraits.js",
      platforms: "plataformas.js",
    },
  },
  {
    id: "eua",
    dir: "atlas-eua",
    label: "Estados Unidos",
    shortLabel: "EUA",
    color: "#2563eb",
    href: "/eua",
    bbox: [-170, 18, -65, 72],
    isoCodes: ["840"],
    histMatch: { keys: [], names: ["Estados Unidos"] },
    mapColors: {
      fillLight: "rgba(47,111,214,0.17)",
      edgeLight: "#1d4ed8",
      fillDark: "rgba(47,111,214,0.26)",
      edgeDark: "#60a5fa",
    },
    extras: {
      subbacias: "subbacias.js",
      portraits: "portraits.js",
      dutosSec: "dutos_sec.json",
    },
  },
  {
    id: "oriente-medio",
    dir: "atlas-oriente-medio",
    label: "Oriente Médio",
    shortLabel: "OM",
    color: "#15803d",
    href: "/oriente-medio",
    bbox: [32, 11, 64, 40],
    isoCodes: ["682", "364", "368", "414", "784", "634", "512", "048"],
    histMatch: {
      keys: ["sa", "ir", "iq", "kw", "ae", "qa", "om", "bh"],
      names: ["Iraque (ocupação britânica)", "Reino do Hejaz"],
    },
    mapColors: {
      fillLight: "rgba(0,133,66,0.19)",
      edgeLight: "#008542",
      fillDark: "rgba(0,133,66,0.28)",
      edgeDark: "#34d399",
    },
    hasSubCountries: true,
    extras: {
      portraits: "portraits.js",
    },
  },
  {
    id: "russia",
    dir: "atlas-russia",
    label: "Rússia",
    shortLabel: "RU",
    color: "#d52b1e",
    href: "/russia",
    bbox: [19, 41, 180, 82],
    isoCodes: ["643"],
    histMatch: {
      keys: [],
      names: ["Império Russo", "Rússia", "Repúblicas soviéticas", "URSS"],
    },
    mapColors: {
      fillLight: "rgba(213,43,30,0.16)",
      edgeLight: "#d52b1e",
      fillDark: "rgba(213,43,30,0.25)",
      edgeDark: "#ff6b5e",
    },
    extras: {
      portraits: "portraits.js",
    },
    // Série longa do próprio atlas (Império Russo / URSS), usada só nos anos anteriores a OIL.
    preSeries: { oil: "OILT", label: "Império Russo / URSS" },
  },
];

// Entidades espacial/nominalmente autorizadas a aparecer em mais de um atlas.
// Valores aceitos por nome: "merge" | "suffix-by-atlas".
// Qualquer colisão fora desta lista falha o build para evitar sobrescrita silenciosa.
export const SHARED_ENTITIES = {
  FIELDS: {},
  PIPES: {},
  BASINS: {},
  HUBS: {},
  LNG: {},
  SEA: {},
  CITIES: {},
  SUBBAS: {},
};

// Overrides opcionais para metadados base de empresas compartilhadas por `k`.
export const COMP_OVERRIDES = {};

// Como reconhecer cada empresa no texto dos operadores (`ops`/`op`) dos ativos.
// `rx` substitui o das fontes; `until` limita a vínculos iniciados até aquele ano.
// Empresas sem regra aqui nem `rx` na fonte usam o nome sem parênteses, como palavra inteira.
export const COMP_MATCH = {
  bp: { rx: "(?<!ex-)\\bBP\\b" },
  texaco: { rx: "(?<!ex-)\\bTexaco\\b" },
  standard: { rx: "\\bStandard\\b", until: 1911 },
  tag: { rx: "\\bTAG\\b" },
  galp: { rx: "\\bGalp\\b|\\bPetrogal\\b" },
  socar: { rx: "\\bSOCAR\\b|\\bAzneft\\b" },
  nts: { rx: "\\bNTS\\b" },
  tbg: { rx: "\\bTBG\\b" },
  cnp: { rx: "\\bCNP\\b" },
  equinor: { rx: "\\bEquinor\\b|\\bStatoil\\b" },
  total: { rx: "\\bTotalEnergies\\b|\\bTotal\\b" },
  exxon: { rx: "(?<!ex-)\\bExxon(Mobil)?\\b" },
  chevron: { rx: "(?<!ex-)\\bChevron\\b" },
  prio: { rx: "\\bPRIO\\b|\\bPetroRio\\b" },
  brava: { rx: "\\bBrava\\b" },
  repsol: { rx: "\\bRepsol\\b" },
  karoon: { rx: "\\bKaroon\\b" },
  oxy: { rx: "\\bOccidental\\b|\\bOxy\\b" },
  eog: { rx: "\\bEOG\\b" },
  eqt: { rx: "\\bEQT\\b" },
  expand: { rx: "\\bExpand Energy\\b" },
  cheniere: { rx: "\\bCheniere\\b" },
  devon: { rx: "(?<!ex-)\\bDevon\\b" },
  diamondback: { rx: "\\bDiamondback\\b" },
  venture: { rx: "\\bVenture Global\\b" },
  sov: { rx: "\\b[Ee]statal soviética\\b|\\b[Mm]inistério soviético\\b|\\b[Tt]ruste (estatal )?soviético\\b" },
  gazprom: { rx: "\\bGazprom" },
  rosneft: { rx: "\\bRosneft\\b" },
  surgut: { rx: "\\bSurgutneftega[sz]\\b" },
  tnk: { rx: "\\bTNK\\b" },
  sibneft: { rx: "\\bSibneft\\b|\\bGazprom Neft\\b|\\bGazpromneft" },
  transneft: { rx: "\\bTransneft\\b" },
  naftogaz: { rx: "\\bNaftogaz\\b|\\bUkrgazvydobuvannya\\b" },
  vnk: { rx: "\\bVNK\\b" },
};

// Um marco por ano na linha do tempo; aqui o rótulo quando os atlas divergem.
export const WMK_LABELS = {
  1973: "Embargo árabe (1º choque)",
  1979: "2º choque (Irã)",
  2022: "Guerra na Ucrânia",
};

export const COMP_MERGE_POLICY = {
  // Ordem de prioridade dos metadados base (`n`, `tp`, `sc`, `pz`, `s`, `t`) segue `SOURCES`,
  // salvo quando houver override explícito em `COMP_OVERRIDES[k]`.
  priority: SOURCES.map((s) => s.id),
  overrides: COMP_OVERRIDES,
};

export const GLOBAL_SERIES_PRIORITY = {
  // Ordem de resolução para séries globais compartilhadas (PRICE, PR, GASP, GASPI).
  // Para GASP/GASPI todas as chaves (eu, jkm, hh) e anos são combinados.
  priority: ["eua", "brasil", "oriente-medio", "russia"],
};

export const OUTPUT_FILES = {
  data: "public/atlas-mundo/data.js",
  subbacias: "public/atlas-mundo/subbacias.js",
};
