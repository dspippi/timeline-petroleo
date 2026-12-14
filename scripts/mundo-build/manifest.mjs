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
