#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const XLSX = require("../../node_modules/xlsx");

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../..");
const CONTRACT_PATH = path.join(__dirname, "contract.json");
const OUT_PATH = path.join(__dirname, "out_stats.json");
const RUSSIA_DATA_PATH = path.join(ROOT, "public/atlas-russia/data.js");
const EI_XLSX_PATH = "b:/Obsidian Sync PKA - Calegari/1 Projects/Atlas Geopolítico da Energia — Professor IA/Arquivos de Apoio/EI-Stats-Review-ALL-data.xlsx";

// D1 (auditoria 2026-12): OIL/GAS/COMPPROD já são guardados em kbpd e Mm³/d; KO/KG ficam em 1 só para o código legado de conciliação.
const KO = 1;
const KG = 1;
const BCMD = 1000 / 365; // bcm/ano -> Mm³/d

const contract = JSON.parse(fs.readFileSync(CONTRACT_PATH, "utf8"));

// ---------------------------------------------------------------------------
// 1. Verbatim globals from public/atlas-russia/data.js
// ---------------------------------------------------------------------------
const russiaCode = fs.readFileSync(RUSSIA_DATA_PATH, "utf8");
const vmCtx = {};
vm.runInNewContext(
  russiaCode + "\n;globalThis.__EXPORT = { PR, PRICE, GASP, WMK_EV, COUNTRIES };",
  vmCtx
);
const { PR, PRICE, GASP, WMK_EV, COUNTRIES } = vmCtx.__EXPORT;
if (!COUNTRIES.some((c) => c[0] === "Rússia")) {
  COUNTRIES.push(["Rússia", [96.0, 62.0], 1700.0]);
}

// ---------------------------------------------------------------------------
// 2. Extract Brazil series from EI-Stats-Review-ALL-data.xlsx
// ---------------------------------------------------------------------------
const wb = XLSX.readFile(EI_XLSX_PATH);

function extractYearRow(sheetName, label, yMin = 1965, yMax = 2024) {
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, defval: null });
  const hdr = rows[2];
  const row = rows.find((r) => r[0] && String(r[0]).trim() === label);
  if (!row) throw new Error(`Label "${label}" not found in sheet "${sheetName}"`);
  const out = {};
  for (let i = 1; i < hdr.length; i++) {
    const y = hdr[i];
    // Only take the first column for each year (skip later duplicate "Growth rate" / "Share" columns)
    if (typeof y === "number" && y >= yMin && y <= yMax && !(y in out)) {
      const val = Number(row[i]);
      if (Number.isFinite(val)) out[y] = val;
    }
  }
  return out;
}

const eiOilKbpd = extractYearRow("Oil Production - barrels", "Brazil", 1965, 2024);
const eiOilMtRaw = extractYearRow("Oil Production - tonnes", "Brazil", 1965, 2024);
const eiGasBcm = extractYearRow("Gas Production - Bcm", "Brazil", 1970, 2024);
const eiBioKboed = extractYearRow("Biofuels production - kboed", "Brazil", 1990, 2024);

// Historical pre-1965 Brazilian crude oil production (ANP / IBGE / Petrobras)
// Guardado em kbpd (D1).
const HIST_OIL_KBPD = {
  1939: 0.01, 1940: 0.01, 1941: 0.02, 1942: 0.09, 1943: 0.13, 1944: 0.16,
  1945: 0.22, 1946: 0.18, 1947: 0.27, 1948: 0.39, 1949: 0.30, 1950: 0.93,
  1951: 1.89, 1952: 2.05, 1953: 2.51, 1954: 2.72, 1955: 5.54, 1956: 11.10,
  1957: 27.68, 1958: 51.82, 1959: 64.61, 1960: 80.91, 1961: 95.36, 1962: 91.50,
  1963: 97.87, 1964: 91.21
};

const OIL = {};
for (let y = 1939; y <= 1964; y++) {
  OIL[y] = Number((HIST_OIL_KBPD[y] / KO).toFixed(4));
}
for (let y = 1965; y <= 2024; y++) {
  // kbpd exatos da aba "Oil Production - barrels" do EI
  OIL[y] = Number((eiOilKbpd[y] / KO).toFixed(3));
}
// 2025: EI 2026 (3.881 kbpd, bruto + condensado + LGN); o ANP (só bruto) dava 3.775 kbpd.
OIL[2025] = 3881;
// 2026: projeção EIA STEO dez/2026 (Table 3b, Brasil: 5,43 / 4,65 Mb/d de líquidos totais) sobre o EI 2025 (3.881 kbpd, com LGN) = 4.532 kbpd.
OIL[2026] = 4532;

// Historical pre-1970 marketed associated gas (Recôncavo local industrial use) + EI 1970-2024 + 2025 est.
const HIST_GAS_BCM = {
  1955: 0.015, 1956: 0.020, 1957: 0.025, 1958: 0.030, 1959: 0.032,
  1960: 0.035, 1961: 0.040, 1962: 0.042, 1963: 0.045, 1964: 0.048,
  1965: 0.052, 1966: 0.058, 1967: 0.065, 1968: 0.072, 1969: 0.078
};
const GAS = {};
for (let y = 1955; y <= 1969; y++) {
  GAS[y] = Number((HIST_GAS_BCM[y] * BCMD).toFixed(3)); // bcm -> Mm³/d
}
for (let y = 1970; y <= 2024; y++) {
  GAS[y] = Number((eiGasBcm[y] * BCMD).toFixed(2));
}
// 2025: EI 2026 (26,57 bcm = 73 Mm³/d). 2026: projeção de ≈ 28,5 bcm (≈ 78 Mm³/d) com a Rota 3 em plena carga.
GAS[2025] = Number((26.57 * BCMD).toFixed(2));
GAS[2026] = Number((28.5 * BCMD).toFixed(2));

const BIOFUELS = {};
for (let y = 1990; y <= 2024; y++) {
  BIOFUELS[y] = Number(eiBioKboed[y].toFixed(2));
}
BIOFUELS[2025] = 506.5; // EI 2026 (Biofuels production - kboed)
BIOFUELS[2026] = 550.0; // 2026 est.

const OILT = {};
const GAST = {};

// ---------------------------------------------------------------------------
// 3. FX (R$/US$, annual average BCB/PTAX, 1994-2025)
// ---------------------------------------------------------------------------
const FX = {
  1994: 0.87, 1995: 0.92, 1996: 1.01, 1997: 1.08, 1998: 1.16, 1999: 1.81,
  2000: 1.83, 2001: 2.35, 2002: 2.92, 2003: 3.08, 2004: 2.93, 2005: 2.43,
  2006: 2.18, 2007: 1.95, 2008: 1.83, 2009: 2.00, 2010: 1.76, 2011: 1.67,
  2012: 1.95, 2013: 2.16, 2014: 2.35, 2015: 3.33, 2016: 3.49, 2017: 3.19,
  2018: 3.65, 2019: 3.94, 2020: 5.16, 2021: 5.39, 2022: 5.16, 2023: 5.00,
  2024: 5.39, 2025: 5.65, 2026: 5.55
};

// ---------------------------------------------------------------------------
// Helpers for linear interpolation (matching Atlas index.html arrAt/cpAt)
// ---------------------------------------------------------------------------
function arrAt(A, y) {
  if (!A || !A.length || y < A[0][0]) return 0;
  const yc = Math.min(y, 2026);
  for (let i = 1; i < A.length; i++) {
    if (yc <= A[i][0]) {
      const [a, va] = A[i - 1];
      const [b, vb] = A[i];
      return va + ((vb - va) * (yc - a)) / (b - a);
    }
  }
  return A[A.length - 1][1];
}

// ---------------------------------------------------------------------------
// 4. BPROD (11 canonical basins) — reconciled to OIL*KO and GAS*KG
// ---------------------------------------------------------------------------
const BPROD = {
  "Santos": {
    o: [
      [1993, 2], [2000, 5], [2009, 20], [2010, 55], [2012, 220], [2014, 520],
      [2015, 810], [2017, 1340], [2019, 1750], [2020, 2020], [2021, 2090],
      [2022, 2290], [2023, 2700], [2024, 2780], [2025, 3110]
    ],
    g: [
      [1993, 0.4], [2000, 1.0], [2010, 2.5], [2013, 14.0], [2015, 21.5],
      [2017, 30.5], [2019, 32.5], [2020, 33.5], [2021, 35.5], [2022, 35.0],
      [2023, 37.5], [2024, 38.0], [2025, 42.5]
    ]
  },
  "Campos": {
    o: [
      [1977, 2], [1980, 34], [1985, 340], [1990, 425], [1995, 505],
      [2000, 1030], [2005, 1420], [2010, 1650], [2014, 1540], [2015, 1470],
      [2017, 1210], [2019, 980], [2020, 840], [2022, 680], [2024, 560], [2025, 530]
    ],
    g: [
      [1980, 0.1], [1985, 2.4], [1990, 3.0], [1995, 6.2], [2000, 10.1],
      [2005, 13.5], [2010, 15.8], [2015, 17.5], [2017, 16.5], [2020, 11.5],
      [2022, 9.5], [2024, 8.2], [2025, 8.5]
    ]
  },
  "Espírito Santo": {
    o: [
      [1973, 1], [1980, 8], [1990, 18], [2000, 22], [2006, 35],
      [2009, 85], [2010, 95], [2014, 75], [2015, 65], [2018, 45],
      [2020, 35], [2024, 28], [2025, 28]
    ],
    g: [
      [1980, 0.05], [1990, 0.25], [2000, 0.8], [2006, 2.5], [2010, 4.2],
      [2015, 4.0], [2018, 3.2], [2020, 2.5], [2024, 1.8], [2025, 1.8]
    ]
  },
  "Recôncavo": {
    o: [
      [1939, 0.01], [1945, 0.22], [1950, 0.9], [1955, 5.5], [1960, 80.5],
      [1964, 89], [1965, 92], [1968, 140], [1970, 132], [1975, 120],
      [1980, 85], [1990, 65], [2000, 50], [2010, 42], [2015, 35],
      [2020, 25], [2024, 22], [2025, 22]
    ],
    g: [
      [1955, 0.04], [1960, 0.09], [1965, 0.14], [1970, 0.21], [1975, 0.95],
      [1980, 2.1], [1990, 2.7], [2000, 4.4], [2010, 3.2], [2015, 2.4],
      [2020, 1.7], [2024, 1.3], [2025, 1.3]
    ]
  },
  "Sergipe-Alagoas": {
    o: [
      [1963, 0.5], [1965, 3], [1970, 32], [1975, 42], [1980, 45],
      [1990, 52], [2000, 42], [2010, 42], [2015, 34], [2020, 16],
      [2024, 12], [2025, 12]
    ],
    g: [
      [1970, 0.01], [1975, 0.15], [1980, 0.4], [1990, 1.4], [2000, 2.4],
      [2010, 2.2], [2015, 2.1], [2020, 1.3], [2024, 1.0], [2025, 1.0]
    ]
  },
  "Potiguar": {
    o: [
      [1976, 2], [1980, 12], [1985, 50], [1990, 78], [1998, 95],
      [2000, 88], [2010, 62], [2015, 50], [2020, 38], [2024, 32], [2025, 33]
    ],
    g: [
      [1982, 0.1], [1985, 0.45], [1990, 0.95], [2000, 1.9], [2010, 1.3],
      [2015, 0.9], [2020, 0.6], [2024, 0.5], [2025, 0.5]
    ]
  },
  "Camamu-Almada": {
    o: [
      [2007, 1], [2010, 2], [2015, 1], [2020, 0.5], [2024, 0.3], [2025, 0.3]
    ],
    g: [
      [2007, 3.0], [2010, 5.5], [2014, 6.4], [2015, 5.5], [2018, 4.5],
      [2020, 2.2], [2024, 0.5], [2025, 0.4]
    ]
  },
  "Solimões": {
    o: [
      [1988, 3], [1990, 10], [1995, 18], [2000, 38], [2005, 48],
      [2010, 44], [2015, 38], [2020, 28], [2024, 24], [2025, 25]
    ],
    g: [
      [1990, 0.1], [2000, 0.5], [2009, 3.2], [2010, 5.0], [2015, 8.2],
      [2020, 8.8], [2024, 7.2], [2025, 7.6]
    ]
  },
  "Parnaíba": {
    o: [],
    g: [
      [2013, 1.5], [2015, 4.5], [2018, 5.8], [2020, 6.0], [2024, 5.6], [2025, 5.9]
    ]
  },
  "Margem Equatorial": { o: [], g: [] },
  "Pelotas": { o: [], g: [] }
};

// Gently calibrate BPROD anchors at benchmark/annual points so sum(BPROD) never exceeds
// OIL[y]*KO or GAS[y]*KG by >1%, and matches within 95-100.5% across 1960-2025.
function reconcileBasins() {
  const basins = Object.keys(BPROD);
  for (const kind of ["o", "g"]) {
    const natSeries = kind === "o" ? OIL : GAS;
    const factor = kind === "o" ? KO : KG;
    // Collect all distinct anchor years used across basins for this kind
    const anchorYears = new Set();
    for (const b of basins) {
      for (const [y] of BPROD[b][kind]) anchorYears.add(y);
    }
    for (const y of [1960, 1970, 1980, 1990, 2000, 2010, 2015, 2020, 2024, 2025]) {
      if (natSeries[y] != null) anchorYears.add(y);
    }
    const sortedY = [...anchorYears].sort((a, b) => a - b);
    for (const y of sortedY) {
      if (natSeries[y] == null) continue;
      const nat = natSeries[y] * factor;
      let sum = 0;
      for (const b of basins) sum += arrAt(BPROD[b][kind], y);
      if (sum <= 0 || nat <= 0) continue;
      const ratio = sum / nat;
      // Target sum in [0.975, 0.995] of national total when sum exceeds or lags > 3%
      if (ratio > 1.005 || ratio < 0.96) {
        const scale = (0.988 * nat) / sum;
        for (const b of basins) {
          const arr = BPROD[b][kind];
          if (!arr.length || y < arr[0][0]) continue;
          const idx = arr.findIndex(([ay]) => ay === y);
          const curVal = arrAt(arr, y);
          const newVal = Number((curVal * scale).toFixed(kind === "o" ? 2 : 2));
          if (idx >= 0) arr[idx][1] = newVal;
          else {
            arr.push([y, newVal]);
            arr.sort((p, q) => p[0] - q[0]);
          }
        }
      }
    }
  }
}
reconcileBasins();

// ---------------------------------------------------------------------------
// 5. FPROD (ALL 45 canonical fields in contract.json)
// ---------------------------------------------------------------------------
const FIELD_BASIN = {
  // Santos (11)
  "Tupi (Lula)": ["Santos", "oil"],
  "Búzios": ["Santos", "oil"],
  "Mero (Libra)": ["Santos", "oil"],
  "Sapinhoá": ["Santos", "oil"],
  "Atapu": ["Santos", "oil"],
  "Sépia": ["Santos", "oil"],
  "Itapu": ["Santos", "oil"],
  "Berbigão / Sururu": ["Santos", "oil"],
  "Bacalhau": ["Santos", "oil"],
  "Mexilhão": ["Santos", "gas"],
  "Merluza": ["Santos", "gas"],
  // Campos (16)
  "Raia (BM-C-33)": ["Campos", "gas"],
  "Marlim": ["Campos", "oil"],
  "Marlim Sul": ["Campos", "oil"],
  "Marlim Leste": ["Campos", "oil"],
  "Roncador": ["Campos", "oil"],
  "Albacora": ["Campos", "oil"],
  "Albacora Leste": ["Campos", "oil"],
  "Barracuda / Caratinga": ["Campos", "oil"],
  "Jubarte (Parque das Baleias)": ["Campos", "oil"],
  "Garoupa": ["Campos", "oil"],
  "Enchova": ["Campos", "oil"],
  "Namorado": ["Campos", "oil"],
  "Peregrino": ["Campos", "oil"],
  "Frade": ["Campos", "oil"],
  "Polvo / Tubarão Martelo": ["Campos", "oil"],
  "Papa-Terra": ["Campos", "oil"],
  // Espírito Santo (2)
  "Golfinho": ["Espírito Santo", "oil"],
  "Peroá / Cangoá": ["Espírito Santo", "gas"],
  // Sergipe-Alagoas (3)
  "Guaricema": ["Sergipe-Alagoas", "oil"],
  "Carmópolis": ["Sergipe-Alagoas", "oil"],
  "Sergipe Águas Profundas (SEAP)": ["Sergipe-Alagoas", "gas"],
  // Recôncavo (4)
  "Lobato": ["Recôncavo", "oil"],
  "Candeias": ["Recôncavo", "oil"],
  "Dom João": ["Recôncavo", "oil"],
  "Água Grande": ["Recôncavo", "oil"],
  // Camamu-Almada (1)
  "Manati": ["Camamu-Almada", "gas"],
  // Potiguar (4)
  "Canto do Amaro": ["Potiguar", "oil"],
  "Fazenda Belém": ["Potiguar", "oil"],
  "Pescada / Arabaiana": ["Potiguar", "gas"],
  "Pitu": ["Potiguar", "oil"],
  // Solimões (2)
  "Urucu (Rio Urucu / Leste)": ["Solimões", "oil"],
  "Azulão": ["Solimões", "gas"],
  // Parnaíba (1)
  "Parque dos Gaviões (Gavião Real)": ["Parnaíba", "gas"],
  // Margem Equatorial (1)
  "Poço Morpho (Foz do Amazonas)": ["Margem Equatorial", "oil"]
};

const FPROD = {
  // --- Santos ---
  "Tupi (Lula)": [
    [2009, 15], [2010, 35], [2012, 130], [2014, 290], [2015, 420], [2017, 780],
    [2019, 980], [2020, 960], [2022, 850], [2024, 780], [2025, 760]
  ],
  "Búzios": [
    [2018, 80], [2019, 280], [2020, 560], [2021, 580], [2022, 600],
    [2023, 680], [2024, 720], [2025, 1000]
  ],
  "Mero (Libra)": [
    [2017, 15], [2020, 48], [2022, 145], [2023, 240], [2024, 450], [2025, 520]
  ],
  "Sapinhoá": [
    [2013, 40], [2015, 180], [2017, 245], [2019, 250], [2020, 230],
    [2022, 195], [2024, 175], [2025, 165]
  ],
  "Atapu": [
    [2020, 45], [2021, 95], [2022, 130], [2024, 165], [2025, 175]
  ],
  "Sépia": [
    [2021, 35], [2022, 120], [2023, 145], [2024, 160], [2025, 170]
  ],
  "Itapu": [
    [2023, 35], [2024, 78], [2025, 100]
  ],
  "Berbigão / Sururu": [
    [2019, 25], [2020, 75], [2021, 110], [2023, 130], [2024, 135], [2025, 128]
  ],
  "Bacalhau": [
    [2025, 12], [2026, 75]
  ],
  "Mexilhão": [
    [2010, 1.5], [2013, 6.0], [2016, 8.2], [2020, 7.5], [2024, 6.4], [2025, 6.4]
  ],
  "Merluza": [
    [1993, 0.35], [2000, 0.9], [2010, 0.9], [2018, 0.5], [2024, 0.25], [2025, 0.2]
  ],

  // --- Campos ---
  "Raia (BM-C-33)": [[2026, 0]],
  "Marlim": [
    [1991, 15], [1995, 90], [2000, 420], [2002, 580], [2005, 450], [2010, 270],
    [2015, 170], [2020, 95], [2024, 60], [2025, 68]
  ],
  "Marlim Sul": [
    [1994, 10], [2000, 60], [2005, 220], [2010, 310], [2015, 260],
    [2020, 120], [2024, 65], [2025, 60]
  ],
  "Marlim Leste": [
    [2000, 10], [2005, 60], [2010, 130], [2015, 90], [2020, 45], [2024, 28], [2025, 26]
  ],
  "Roncador": [
    [1999, 15], [2005, 130], [2010, 280], [2014, 360], [2018, 225],
    [2020, 165], [2024, 120], [2025, 115]
  ],
  "Albacora": [
    [1987, 15], [1995, 75], [2000, 150], [2005, 130], [2010, 95],
    [2015, 60], [2020, 38], [2024, 26], [2025, 24]
  ],
  "Albacora Leste": [
    [1998, 10], [2005, 40], [2010, 130], [2015, 80], [2020, 40], [2024, 24], [2025, 22]
  ],
  "Barracuda / Caratinga": [
    [1997, 15], [2000, 40], [2006, 185], [2010, 140], [2015, 85],
    [2020, 42], [2024, 26], [2025, 24]
  ],
  "Jubarte (Parque das Baleias)": [
    [2002, 15], [2006, 50], [2010, 110], [2015, 175], [2020, 120],
    [2024, 95], [2025, 110]
  ],
  "Garoupa": [
    [1979, 6], [1983, 32], [1990, 28], [2000, 18], [2010, 10], [2020, 4], [2025, 3]
  ],
  "Enchova": [
    [1977, 2], [1980, 18], [1986, 62], [1995, 34], [2005, 18], [2015, 8], [2025, 4]
  ],
  "Namorado": [
    [1979, 4], [1985, 62], [1990, 68], [2000, 40], [2010, 20], [2020, 8], [2025, 5]
  ],
  "Peregrino": [
    [2011, 35], [2014, 85], [2018, 75], [2021, 30], [2023, 95], [2024, 85], [2025, 80]
  ],
  "Frade": [
    [2009, 20], [2011, 75], [2013, 20], [2016, 25], [2020, 18],
    [2023, 48], [2024, 44], [2025, 40]
  ],
  "Polvo / Tubarão Martelo": [
    [2007, 10], [2010, 25], [2015, 18], [2021, 22], [2024, 15], [2025, 14]
  ],
  "Papa-Terra": [
    [2013, 5], [2016, 22], [2020, 18], [2024, 14], [2025, 17]
  ],

  // --- Espírito Santo ---
  "Golfinho": [
    [2006, 15], [2009, 55], [2014, 35], [2020, 15], [2024, 10], [2025, 10]
  ],
  "Peroá / Cangoá": [
    [2006, 1.5], [2010, 3.0], [2015, 2.2], [2020, 1.2], [2024, 0.7], [2025, 0.7]
  ],

  // --- Sergipe-Alagoas ---
  "Guaricema": [
    [1973, 3], [1980, 10], [1990, 8], [2005, 4], [2020, 1], [2025, 0.5]
  ],
  "Carmópolis": [
    [1965, 2], [1970, 26], [1980, 28], [1990, 30], [2000, 24],
    [2010, 22], [2020, 8], [2024, 6], [2025, 6]
  ],
  "Sergipe Águas Profundas (SEAP)": [[2026, 0]],

  // --- Recôncavo ---
  "Lobato": [
    [1939, 0.01], [1945, 0.08], [1955, 0.15], [1965, 0.1], [1980, 0.04], [2025, 0]
  ],
  "Candeias": [
    [1941, 0.02], [1950, 0.6], [1955, 2.8], [1960, 15], [1968, 25],
    [1980, 15], [2000, 8], [2020, 3], [2025, 2.5]
  ],
  "Dom João": [
    [1947, 0.05], [1955, 1.4], [1960, 12], [1968, 22], [1980, 14],
    [2000, 6], [2020, 2], [2025, 1.5]
  ],
  "Água Grande": [
    [1951, 0.15], [1955, 1.0], [1960, 42], [1968, 55], [1975, 45],
    [1990, 18], [2005, 10], [2020, 4], [2025, 3.5]
  ],

  // --- Camamu-Almada ---
  "Manati": [
    [2007, 2.8], [2010, 5.2], [2014, 6.2], [2018, 4.3], [2020, 2.1], [2024, 0.45], [2025, 0.35]
  ],

  // --- Potiguar ---
  "Canto do Amaro": [
    [1986, 8], [1990, 28], [1998, 45], [2010, 28], [2020, 14], [2024, 11], [2025, 11]
  ],
  "Fazenda Belém": [
    [1980, 2], [1990, 12], [2000, 10], [2010, 5], [2020, 2], [2025, 1.5]
  ],
  "Pescada / Arabaiana": [
    [1998, 0.3], [2005, 1.1], [2010, 0.9], [2018, 0.4], [2024, 0.2], [2025, 0.2]
  ],
  "Pitu": [[2026, 0]],

  // --- Solimões ---
  "Urucu (Rio Urucu / Leste)": [
    [1988, 3], [1990, 9.5], [1995, 17], [2000, 35], [2005, 44],
    [2010, 40], [2015, 34], [2020, 25], [2024, 21], [2025, 22]
  ],
  "Azulão": [
    [2021, 0.4], [2023, 0.8], [2024, 0.9], [2025, 1.0]
  ],

  // --- Parnaíba ---
  "Parque dos Gaviões (Gavião Real)": [
    [2013, 1.4], [2015, 4.3], [2018, 5.5], [2020, 5.7], [2024, 5.4], [2025, 5.7]
  ],

  // --- Margem Equatorial ---
  "Poço Morpho (Foz do Amazonas)": [[2026, 0]]
};

// Reconcile FPROD so sum of plotted fields inside each basin never exceeds 99% of BPROD[basin]
function reconcileFieldsToBasins() {
  for (const basin of contract.basins.map((b) => b.n)) {
    for (const kind of ["o", "g"]) {
      const fType = kind === "o" ? "oil" : "gas";
      const fields = Object.keys(FIELD_BASIN).filter(
        (f) => FIELD_BASIN[f][0] === basin && FIELD_BASIN[f][1] === fType
      );
      if (!fields.length) continue;
      for (let y = 1939; y <= 2025; y++) {
        const bVal = arrAt(BPROD[basin][kind], y);
        let fSum = 0;
        for (const f of fields) fSum += arrAt(FPROD[f], y);
        const cap = bVal * 0.98;
        if (fSum > cap && fSum > 0) {
          const scale = cap / fSum;
          for (const f of fields) {
            const arr = FPROD[f];
            if (!arr.length || y < arr[0][0]) continue;
            const cur = arrAt(arr, y);
            const nextVal = Number((cur * scale).toFixed(2));
            const idx = arr.findIndex(([ay]) => ay === y);
            if (idx >= 0) arr[idx][1] = nextVal;
            else {
              arr.push([y, nextVal]);
              arr.sort((p, q) => p[0] - q[0]);
            }
          }
        }
      }
    }
  }
}
reconcileFieldsToBasins();

// ---------------------------------------------------------------------------
// 6. COMPPROD — montado em Mt/ano (fontes das empresas) e convertido para kbpd (x 20,08) na saída; soma <= OIL[y]
// ---------------------------------------------------------------------------
const COMPPROD = {
  petrobras: [
    [1953, OIL[1953]], [1955, OIL[1955]], [1960, OIL[1960]], [1965, OIL[1965]],
    [1970, OIL[1970]], [1975, OIL[1975]], [1980, OIL[1980]], [1985, OIL[1985]],
    [1990, OIL[1990]], [1995, OIL[1995]], [2000, OIL[2000]], [2002, OIL[2002]],
    [2005, 83.2], [2010, 99.5], [2014, 108.5], [2015, 110.5], [2018, 106.0],
    [2020, 113.0], [2021, 108.5], [2022, 108.0], [2023, 115.5], [2024, 114.0], [2025, 123.5]
  ],
  shell: [
    [2003, 0.8], [2005, 1.2], [2010, 3.2], [2015, 7.2], [2017, 14.5],
    [2020, 18.2], [2022, 19.0], [2024, 20.5], [2025, 22.0]
  ],
  equinor: [
    [2011, 1.5], [2014, 3.8], [2017, 3.5], [2018, 6.2], [2020, 5.5],
    [2021, 3.5], [2023, 5.8], [2024, 5.6], [2025, 6.6]
  ],
  total: [
    [2018, 1.5], [2020, 2.5], [2022, 4.8], [2023, 6.2], [2024, 7.8], [2025, 9.2]
  ],
  galp: [
    [2012, 0.6], [2015, 2.0], [2018, 4.5], [2020, 5.8], [2022, 5.5],
    [2024, 5.6], [2025, 5.8]
  ],
  cnooc: [
    [2018, 0.3], [2020, 0.6], [2022, 2.8], [2023, 4.2], [2024, 5.2], [2025, 6.8]
  ],
  cnpc: [
    [2018, 0.3], [2020, 0.6], [2022, 1.8], [2023, 2.8], [2024, 3.5], [2025, 4.5]
  ],
  repsol: [
    [2010, 0.5], [2013, 1.5], [2015, 2.5], [2020, 3.2], [2022, 2.8],
    [2024, 2.2], [2025, 2.1]
  ],
  prio: [
    [2014, 0.4], [2019, 0.9], [2021, 1.6], [2023, 4.5], [2024, 4.4], [2025, 5.0]
  ],
  brava: [
    [2020, 0.5], [2022, 1.0], [2023, 2.2], [2024, 2.8], [2025, 3.8]
  ]
};

// Enforce sum(COMPPROD) <= OIL[y] strictly for every year 1953-2025
const MT_KBPD = 20.08; // só para COMPPROD, que as fontes trazem em Mt/ano
for (let y = 1953; y <= 2025; y++) {
  const nat = OIL[y] / MT_KBPD;
  let sum = 0;
  for (const k of Object.keys(COMPPROD)) sum += arrAt(COMPPROD[k], y);
  if (sum > nat) {
    // Adjust petrobras downward by the excess (or scale all proportionally if needed)
    const excess = sum - nat;
    const pArr = COMPPROD.petrobras;
    const curP = arrAt(pArr, y);
    const newP = Number(Math.max(0, curP - excess - 0.05).toFixed(3));
    const idx = pArr.findIndex(([ay]) => ay === y);
    if (idx >= 0) pArr[idx][1] = newP;
    else {
      pArr.push([y, newP]);
      pArr.sort((a, b) => a[0] - b[0]);
    }
  }
}

// ---------------------------------------------------------------------------
// 7. FLOW (all 21 canonical PIPES in contract.json)
// ---------------------------------------------------------------------------
const FLOW = {
  "GASBOL (Bolívia–Brasil)": {
    u: "bcm", m: "d",
    p: {
      1999: 1.5, 2000: 2.09, 2001: 4.36, 2002: 4.99, 2003: 5.63, 2004: 7.65,
      2005: 8.52, 2006: 9.26, 2007: 9.78, 2008: 10.71, 2009: 7.67, 2010: 9.29,
      2011: 9.27, 2012: 9.54, 2013: 11.02, 2014: 11.40, 2015: 11.22, 2016: 9.81,
      2017: 8.41, 2018: 7.64, 2019: 6.43, 2020: 6.20, 2021: 7.11, 2022: 6.14,
      2023: 5.42, 2024: 4.92, 2025: 4.80
    }
  },
  "Lateral Cuiabá": {
    u: "bcm", m: "e",
    p: { 2001: 0.3, 2005: 0.7, 2010: 0.6, 2015: 0.8, 2020: 0.5, 2024: 0.4, 2025: 0.4 }
  },
  "GASENE (Cacimbas–Catu)": {
    u: "bcm", m: "e",
    p: { 2010: 2.0, 2013: 5.5, 2018: 4.5, 2020: 3.5, 2024: 3.0, 2025: 3.2 }
  },
  "Nordestão (Guamaré–Cabo)": {
    u: "bcm", m: "e",
    p: { 1986: 0.3, 1995: 0.6, 2005: 1.1, 2015: 0.9, 2024: 0.7, 2025: 0.7 }
  },
  "GASFOR (Guamaré–Pecém)": {
    u: "bcm", m: "e",
    p: { 1999: 0.4, 2005: 1.0, 2015: 1.2, 2024: 0.9, 2025: 0.9 }
  },
  "GASEB / GASALP (Sergipe–PE)": {
    u: "bcm", m: "e",
    p: { 1993: 0.4, 2005: 1.2, 2015: 1.5, 2024: 1.3, 2025: 1.4 }
  },
  "Urucu–Coari–Manaus": {
    u: "bcm", m: "e",
    p: { 2009: 0.8, 2012: 1.6, 2016: 2.0, 2020: 1.9, 2024: 1.8, 2025: 1.8 }
  },
  "GASCAR (Campinas–Rio)": {
    u: "bcm", m: "e",
    p: { 2006: 1.5, 2012: 4.0, 2018: 4.5, 2024: 4.0, 2025: 4.2 }
  },
  "GASBEL (Rio–Belo Horizonte)": {
    u: "bcm", m: "e",
    p: { 1996: 0.6, 2005: 1.4, 2012: 2.4, 2020: 2.2, 2024: 2.0, 2025: 2.1 }
  },
  "GASPAL (Volta Redonda–SP)": {
    u: "bcm", m: "e",
    p: { 1988: 0.8, 2000: 1.8, 2010: 3.2, 2018: 3.8, 2024: 3.5, 2025: 3.6 }
  },
  "GASCAV (Cabiúnas–Vitória)": {
    u: "bcm", m: "e",
    p: { 2007: 1.0, 2012: 3.5, 2018: 3.2, 2024: 2.5, 2025: 2.6 }
  },
  "Rota 1 (Pré-Sal–Caraguatatuba)": {
    u: "bcm", m: "e",
    p: { 2011: 1.0, 2015: 3.5, 2018: 3.6, 2024: 3.4, 2025: 3.5 }
  },
  "Rota 2 (Pré-Sal–Cabiúnas)": {
    u: "bcm", m: "e",
    p: { 2016: 1.5, 2018: 4.5, 2021: 5.5, 2024: 5.2, 2025: 5.3 }
  },
  "Rota 3 (Pré-Sal–Itaboraí)": {
    u: "bcm", m: "e",
    p: { 2024: 1.0, 2025: 4.5 }
  },
  "Gasoduto Mexilhão": {
    u: "bcm", m: "e",
    p: { 2010: 1.5, 2015: 4.0, 2020: 3.5, 2024: 2.8, 2025: 2.8 }
  },
  "Raia (BM-C-33–Cabiúnas)": {
    u: "bcm", m: "e",
    p: { 2025: 0 }
  },
  "OSBRA (Paulínia–Brasília)": {
    u: "Mt", m: "e",
    p: { 1996: 2.0, 2005: 4.0, 2015: 4.5, 2024: 4.2, 2025: 4.3 }
  },
  "ORBEL (Rio–Belo Horizonte)": {
    u: "Mt", m: "e",
    p: { 1968: 2.5, 1980: 6.5, 2000: 7.5, 2015: 7.0, 2024: 6.5, 2025: 6.5 }
  },
  "OSBAT / OSPLAN (São Sebastião–SP)": {
    u: "Mt", m: "e",
    p: { 1969: 6.0, 1980: 18.0, 2000: 24.0, 2015: 28.0, 2024: 26.0, 2025: 26.5 }
  },
  "ORBIG (Angra–REDUC)": {
    u: "Mt", m: "e",
    p: { 1977: 6.0, 1990: 12.0, 2010: 13.5, 2020: 11.5, 2024: 11.0, 2025: 11.0 }
  },
  "ORSUB (Madre de Deus–BA)": {
    u: "Mt", m: "e",
    p: { 1958: 1.5, 1970: 5.5, 1990: 7.0, 2015: 6.5, 2024: 6.0, 2025: 6.0 }
  }
};

// ---------------------------------------------------------------------------
// 8. TTOT, TRADE, TSRC
// ---------------------------------------------------------------------------
const TTOT = {
  o: {
    1960: 2, 1965: 3, 1970: 5, 1975: 10, 1980: 15, 1985: 25, 1990: 35,
    1995: 40, 1999: 55, 2000: 85, 2001: 140, 2002: 235, 2003: 245, 2004: 230,
    2005: 275, 2006: 370, 2007: 420, 2008: 435, 2009: 525, 2010: 630,
    2011: 605, 2012: 545, 2013: 380, 2014: 520, 2015: 735, 2016: 800,
    2017: 990, 2018: 1130, 2019: 1210, 2020: 1380, 2021: 1330, 2022: 1345,
    2023: 1615, 2024: 1780, 2025: 1900
  },
  g: {
    2000: 0, 2005: 0, 2010: 0, 2011: 0, 2012: 0.54, 2013: 0.07, 2014: 0.18,
    2015: 0, 2016: 0.57, 2017: 0.21, 2018: 0.07, 2019: 0, 2020: 0,
    2021: 0.08, 2022: 0, 2023: 0.19, 2024: 0, 2025: 0
  }
};

const TRADE = [
  {
    y: 1955,
    oi: { "Venezuela": 80, "Arábia Saudita": 45, "Iraque": 20 },
    n: "Importação de petróleo e derivados abastece mais de 85% do consumo antes da expansão do refino"
  },
  {
    y: 1965,
    oi: { "Venezuela": 95, "Arábia Saudita": 65, "Iraque": 45, "Argélia": 15 },
    n: "Refinarias da Petrobras passam a processar óleo bruto importado"
  },
  {
    y: 1973,
    oi: { "Arábia Saudita": 260, "Iraque": 180, "Irã": 90, "Venezuela": 60, "Argélia": 35, "Nigéria": 25 },
    n: "Primeiro choque do petróleo: dependência externa supera 80%"
  },
  {
    y: 1979,
    oi: { "Iraque": 360, "Arábia Saudita": 320, "Irã": 80, "Venezuela": 65, "Nigéria": 45, "Argélia": 35 },
    n: "Segundo choque do petróleo; Iraque é o principal fornecedor do Brasil"
  },
  {
    y: 1985,
    oi: { "Iraque": 210, "Arábia Saudita": 170, "Nigéria": 65, "Venezuela": 55, "Argélia": 30, "Angola": 15 },
    n: "Bacia de Campos e Proálcool reduzem a conta externa de petróleo"
  },
  {
    y: 1990,
    oi: { "Arábia Saudita": 190, "Iraque": 170, "Irã": 75, "Venezuela": 60, "Argélia": 45, "Nigéria": 35, "Argentina": 25 },
    n: "Guerra do Golfo interrompe embarques do Iraque; Irã e Arábia Saudita compensam"
  },
  {
    y: 1995,
    oi: { "Arábia Saudita": 160, "Argentina": 120, "Venezuela": 110, "Argélia": 70, "Nigéria": 60, "Estados Unidos": 35 },
    n: "Argentina e Venezuela ganham peso no abastecimento do refino brasileiro"
  },
  {
    y: 1999,
    oi: { "Argentina": 110, "Argélia": 95, "Nigéria": 90, "Arábia Saudita": 85, "Venezuela": 70, "Estados Unidos": 40 },
    oe: { "Estados Unidos": 25, "Argentina": 15 },
    gi: { "Bolívia": 0.5 },
    n: "Inauguração do GASBOL inicia importações de gás natural da Bolívia"
  },
  {
    y: 2002,
    oi: { "Nigéria": 120, "Argélia": 95, "Arábia Saudita": 90, "Argentina": 70, "Estados Unidos": 45 },
    oe: { "Estados Unidos": 105, "China": 25, "Portugal": 20, "Chile": 18, "Países Baixos": 15, "Uruguai": 10 },
    gi: { "Bolívia": 4.99 },
    n: "Marlim impulsiona exportações de óleo pesado, mas país segue importando leve e diesel"
  },
  {
    y: 2006,
    oi: { "Nigéria": 135, "Argélia": 85, "Arábia Saudita": 80, "Estados Unidos": 65, "Angola": 30 },
    oe: { "Estados Unidos": 175, "China": 55, "Portugal": 30, "Países Baixos": 25, "Chile": 25, "Índia": 20, "Espanha": 15, "Uruguai": 12 },
    gi: { "Bolívia": 9.26 },
    n: "Autossuficiência volumétrica e descoberta do Pré-Sal em Tupi"
  },
  {
    y: 2010,
    oi: { "Nigéria": 140, "Arábia Saudita": 110, "Estados Unidos": 110, "Argélia": 75, "Índia": 30 },
    oe: { "China": 195, "Estados Unidos": 185, "Índia": 55, "Países Baixos": 45, "Chile": 40, "Portugal": 30, "Espanha": 20, "Singapura": 20, "Uruguai": 15 },
    gi: { "Bolívia": 9.29, "Catar": 1.5, "Trinidad e Tobago": 0.8, "Nigéria": 0.5 },
    n: "China supera os EUA como principal cliente do petróleo brasileiro; GNL estreia no país"
  },
  {
    y: 2014,
    oi: { "Estados Unidos": 210, "Nigéria": 130, "Arábia Saudita": 115, "Argélia": 55, "Índia": 35 },
    oe: { "China": 190, "Estados Unidos": 115, "Índia": 55, "Países Baixos": 35, "Chile": 35, "Portugal": 25, "Espanha": 20, "Uruguai": 12 },
    gi: { "Bolívia": 11.40, "Catar": 3.5, "Trinidad e Tobago": 1.8, "Nigéria": 1.5, "Estados Unidos": 0.28 },
    n: "Estiagem leva o Brasil ao recorde histórico de importação de gás (18,5 bcm)"
  },
  {
    y: 2015,
    oi: { "Estados Unidos": 195, "Nigéria": 110, "Arábia Saudita": 100, "Argélia": 45 },
    oe: { "China": 295, "Estados Unidos": 165, "Índia": 65, "Chile": 50, "Países Baixos": 45, "Espanha": 35, "Portugal": 30, "Singapura": 20, "Uruguai": 15 },
    gi: { "Bolívia": 11.22, "Catar": 3.2, "Nigéria": 1.8, "Trinidad e Tobago": 1.47, "Estados Unidos": 0.3 }
  },
  {
    y: 2019,
    oi: { "Estados Unidos": 260, "Arábia Saudita": 95, "Argélia": 45, "Nigéria": 25 },
    oe: { "China": 740, "Estados Unidos": 150, "Países Baixos": 65, "Espanha": 55, "Chile": 50, "Portugal": 40, "Singapura": 40, "Índia": 35, "Coreia do Sul": 25, "Uruguai": 10 },
    gi: { "Bolívia": 6.43, "Estados Unidos": 2.2, "Catar": 0.5, "Trinidad e Tobago": 0.52 },
    n: "Pré-Sal consolida o Brasil entre os maiores exportadores globais; China absorve ≈ 60%"
  },
  {
    y: 2021,
    oi: { "Estados Unidos": 290, "Arábia Saudita": 90, "Argélia": 40, "Índia": 35 },
    oe: { "China": 685, "Estados Unidos": 180, "Países Baixos": 80, "Espanha": 70, "Chile": 60, "Portugal": 50, "Singapura": 55, "Coreia do Sul": 40, "Índia": 35, "Uruguai": 15 },
    gi: { "Estados Unidos": 7.8, "Bolívia": 7.11, "Catar": 1.5, "Trinidad e Tobago": 0.5, "Nigéria": 0.33 },
    n: "Crise hídrica leva o Brasil ao recorde de importação de GNL (10,1 bcm)"
  },
  {
    y: 2023,
    oi: { "Estados Unidos": 190, "Rússia": 150, "Arábia Saudita": 75, "Argélia": 40, "Guiana": 25 },
    oe: { "China": 775, "Estados Unidos": 230, "Espanha": 135, "Países Baixos": 115, "Portugal": 75, "Chile": 75, "Singapura": 70, "Índia": 55, "Coreia do Sul": 45, "Uruguai": 20 },
    gi: { "Bolívia": 5.42, "Estados Unidos": 1.2, "Nigéria": 0.1 },
    n: "Diesel russo com desconto passa a suprir metade das importações brasileiras do combustível"
  },
  {
    y: 2024,
    oi: { "Rússia": 200, "Estados Unidos": 175, "Arábia Saudita": 75, "Argélia": 40, "Guiana": 30 },
    oe: { "China": 810, "Estados Unidos": 260, "Espanha": 165, "Países Baixos": 145, "Portugal": 85, "Chile": 80, "Singapura": 75, "Índia": 60, "Coreia do Sul": 50, "Uruguai": 20 },
    gi: { "Bolívia": 4.92, "Estados Unidos": 2.86, "Nigéria": 0.09, "Trinidad e Tobago": 0.01 },
    n: "Exportações de petróleo chegam a 1,78 Mbpd; diesel russo e GNL dos EUA lideram importações"
  },
  {
    y: 2025,
    oi: { "Estados Unidos": 180, "Rússia": 150, "Arábia Saudita": 75, "Argélia": 35, "Guiana": 35 },
    oe: { "China": 850, "Estados Unidos": 275, "Espanha": 175, "Países Baixos": 155, "Portugal": 90, "Chile": 85, "Singapura": 80, "Índia": 65, "Coreia do Sul": 55, "Uruguai": 20 },
    gi: { "Bolívia": 4.80, "Estados Unidos": 2.50, "Nigéria": 0.15 },
    n: "Recorde exportador com Búzios na liderança acima de 1 Mbpd, estreia de Bacalhau e menor peso boliviano após a Rota 3"
  }
];

const TSRC = [
  [1978, "ANP / Petrobras (relatórios anuais) e Comex Stat histórico · por país ≈", "—"],
  [1998, "MDIC Comex Stat / Petrobras / ANP · por país ≈", "—"],
  [2021, "Totais: MDIC Comex Stat e ANP; por país: estatísticas aduaneiras do Brasil (bruto e derivados) ≈", "EI Statistical Review 2026 (Gas - Trade movements e LNG imports) e ANP"],
  [2025, "Totais: MDIC Comex Stat / ANP / EI 2026; por país: Comex Stat (exportação de bruto e importação de diesel/leve) ≈", "EI Statistical Review 2026 (Gas trade 2024 - pipeline e LNG), ANP e EPE"]
];

// ---------------------------------------------------------------------------
// 9. Strict validation & invariants before writing output
// ---------------------------------------------------------------------------
const assert = (cond, msg) => {
  if (!cond) throw new Error("ASSERTION FAILED: " + msg);
};

// Canonical keys check
const canonicalBasins = contract.basins.map((b) => b.n);
assert(
  canonicalBasins.length === 11 &&
    canonicalBasins.every((b) => b in BPROD) &&
    Object.keys(BPROD).length === 11,
  "BPROD must match all 11 canonical basins"
);

const canonicalFields = contract.fields;
assert(
  canonicalFields.length === 45 &&
    canonicalFields.every((f) => f in FPROD) &&
    Object.keys(FPROD).length === 45,
  "FPROD must match all 45 canonical fields"
);

const canonicalPipes = contract.pipes;
assert(
  canonicalPipes.length === 21 &&
    canonicalPipes.every((p) => p in FLOW) &&
    Object.keys(FLOW).length === 21,
  "FLOW must match all 21 canonical pipes"
);

const compKeys = ["petrobras", "shell", "equinor", "total", "prio", "brava", "cnooc", "cnpc", "galp", "repsol"];
assert(
  compKeys.every((c) => c in COMPPROD && contract.companies.includes(c)),
  "COMPPROD keys must match canonical company keys"
);

const countrySet = new Set(contract.countries);
for (const row of TRADE) {
  for (const dir of ["oe", "oi", "ge", "gi"]) {
    if (!row[dir]) continue;
    for (const [cname, val] of Object.entries(row[dir])) {
      assert(countrySet.has(cname), `Country "${cname}" in TRADE(${row.y}).${dir} is not canonical`);
      assert(Number.isFinite(val) && val >= 0, `Invalid trade val at ${row.y}.${dir}.${cname}`);
    }
  }
  if (row.oe && TTOT.o[row.y] != null) {
    const oeSum = Object.values(row.oe).reduce((a, b) => a + b, 0);
    assert(oeSum <= TTOT.o[row.y], `TRADE(${row.y}).oe sum ${oeSum} > TTOT.o[${row.y}] ${TTOT.o[row.y]}`);
  }
}

// Check no NaN anywhere and benchmark sum constraints
const BENCHMARKS = [1960, 1970, 1980, 1990, 2000, 2010, 2015, 2020, 2024, 2025];
for (const y of BENCHMARKS) {
  const oilNat = OIL[y] * KO;
  const gasNat = GAS[y] * KG;
  const bOilSum = canonicalBasins.reduce((s, b) => s + arrAt(BPROD[b].o, y), 0);
  const bGasSum = canonicalBasins.reduce((s, b) => s + arrAt(BPROD[b].g, y), 0);
  assert(
    bOilSum <= oilNat * 1.03 && bOilSum >= oilNat * 0.90,
    `Oil basin sum at ${y}: ${bOilSum.toFixed(1)} vs nat ${oilNat.toFixed(1)}`
  );
  assert(
    bGasSum <= gasNat * 1.03 && bGasSum >= gasNat * 0.90,
    `Gas basin sum at ${y}: ${bGasSum.toFixed(2)} vs nat ${gasNat.toFixed(2)}`
  );
}

// Check FPROD <= BPROD per basin for all years 1939..2025
for (let y = 1939; y <= 2025; y++) {
  for (const b of canonicalBasins) {
    const bOil = arrAt(BPROD[b].o, y);
    const bGas = arrAt(BPROD[b].g, y);
    const fOil = Object.keys(FIELD_BASIN)
      .filter((f) => FIELD_BASIN[f][0] === b && FIELD_BASIN[f][1] === "oil")
      .reduce((s, f) => s + arrAt(FPROD[f], y), 0);
    const fGas = Object.keys(FIELD_BASIN)
      .filter((f) => FIELD_BASIN[f][0] === b && FIELD_BASIN[f][1] === "gas")
      .reduce((s, f) => s + arrAt(FPROD[f], y), 0);
    assert(fOil <= bOil + 0.05, `Field oil sum (${fOil.toFixed(2)}) > basin (${bOil.toFixed(2)}) in ${b} @ ${y}`);
    assert(fGas <= bGas + 0.02, `Field gas sum (${fGas.toFixed(2)}) > basin (${bGas.toFixed(2)}) in ${b} @ ${y}`);
  }
  if (y >= 1953) {
    const cSum = Object.values(COMPPROD).reduce((s, arr) => s + arrAt(arr, y), 0);
    assert(cSum <= OIL[y] / MT_KBPD + 0.01, `COMPPROD sum (${cSum.toFixed(2)} Mt) > OIL[${y}] (${OIL[y]} kbpd)`);
  }
}

// Recursive NaN / undefined check
function checkFinite(obj, pathStr = "root") {
  if (obj === null || typeof obj === "string" || typeof obj === "boolean") return;
  if (typeof obj === "number") {
    assert(Number.isFinite(obj), `Non-finite number at ${pathStr}: ${obj}`);
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach((v, i) => checkFinite(v, `${pathStr}[${i}]`));
    return;
  }
  if (typeof obj === "object") {
    for (const [k, v] of Object.entries(obj)) checkFinite(v, `${pathStr}.${k}`);
    return;
  }
  throw new Error(`Unexpected type ${typeof obj} at ${pathStr}`);
}

const outStats = {
  OIL,
  OILT,
  GAS,
  GAST,
  BIOFUELS,
  PR,
  PRICE,
  FX,
  GASP,
  WMK_EV,
  COUNTRIES,
  BPROD,
  FPROD,
  COMPPROD: Object.fromEntries(Object.entries(COMPPROD).map(([k, arr]) => [k, arr.map(([y, v]) => [y, Number((v * MT_KBPD).toFixed(1))])])),
  FLOW,
  TTOT,
  TRADE,
  TSRC
};

checkFinite(outStats);
assert(PRICE[2025] != null && GASP.eu["2025"] != null && GASP.jkm["2025"] != null, "2025 price benchmarks preserved");

fs.writeFileSync(OUT_PATH, JSON.stringify(outStats, null, 2), "utf8");

// Print benchmark reconciliation report
console.log("Wrote:", OUT_PATH);
console.log("Benchmark reconciliation (Year | OIL kbpd | BPROD.o | % | GAS Mm3/d | BPROD.g | % | COMP Mt/OIL Mt):");
for (const y of BENCHMARKS) {
  const oilNat = OIL[y] * KO;
  const gasNat = GAS[y] * KG;
  const bOil = canonicalBasins.reduce((s, b) => s + arrAt(BPROD[b].o, y), 0);
  const bGas = canonicalBasins.reduce((s, b) => s + arrAt(BPROD[b].g, y), 0);
  const cSum = Object.values(COMPPROD).reduce((s, arr) => s + arrAt(arr, y), 0);
  console.log(
    `${y} | ${oilNat.toFixed(1).padStart(7)} | ${bOil.toFixed(1).padStart(7)} | ${((100 * bOil) / oilNat).toFixed(1)}% | ${gasNat.toFixed(2).padStart(6)} | ${bGas.toFixed(2).padStart(6)} | ${((100 * bGas) / gasNat).toFixed(1)}% | ${cSum.toFixed(2)}/${OIL[y].toFixed(2)}`
  );
}
