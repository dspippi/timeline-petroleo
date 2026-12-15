#!/usr/bin/env node
/**
 * Builds scripts/eua-build/out_stats.json for the Atlas Geopolítico dos Estados Unidos (/eua).
 *
 * Sources:
 *  - public/atlas-shared/world_prod.json ("Estados Unidos" o & g, 1900–2026)
 *  - public/atlas-brasil/data.js (PRICE, PR, GASP.eu, GASP.jkm, COUNTRIES)
 *  - scripts/eua-build/contract.json (canonical basin, field, pipe, company, country names)
 *  - public/atlas-shared/flags.js (FLAG_MAP verification for all TRADE countries)
 *  - Historical EIA / USGS / Energy Institute Statistical Review series (1859–2026)
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../..");
const CONTRACT_PATH = path.join(__dirname, "contract.json");
const WORLD_PROD_PATH = path.join(ROOT, "public/atlas-shared/world_prod.json");
const BRASIL_DATA_PATH = path.join(ROOT, "public/atlas-brasil/data.js");
const FLAGS_PATH = path.join(ROOT, "public/atlas-shared/flags.js");
const OUT_PATH = path.join(__dirname, "out_stats.json");

// D1 (auditoria 2026-12): OIL/GAS/COMPPROD(G) saem em kbpd e Mm³/d. KO/KG = 1 mantêm a conciliação com BPROD (já em kbpd e Mm³/d).
const KO = 1;
const KG = 1;
const MT_KBPD = 20.08; // só para as tabelas montadas em Mt/ano (histórico 1859–1899 e COMPPROD)
const BCMD = 1000 / 365; // bcm/ano -> Mm³/d
const r4 = (v) => Math.round(v * 1e4) / 1e4;
const r3 = (v) => Math.round(v * 1e3) / 1e3;
const r2 = (v) => Math.round(v * 1e2) / 1e2;
const r1 = (v) => Math.round(v * 10) / 10;

const contract = JSON.parse(fs.readFileSync(CONTRACT_PATH, "utf8"));
const WP = JSON.parse(fs.readFileSync(WORLD_PROD_PATH, "utf8"));
const brasilCode = fs.readFileSync(BRASIL_DATA_PATH, "utf8");
const flagsCode = fs.readFileSync(FLAGS_PATH, "utf8");

// ---------------------------------------------------------------------------
// 1. Extract globals from public/atlas-brasil/data.js
// ---------------------------------------------------------------------------
const vmCtx = {};
vm.runInNewContext(
  brasilCode + "\n;globalThis.__EXPORT = { PRICE, PR, GASP, COUNTRIES };",
  vmCtx
);
const { PRICE, PR, GASP: BR_GASP, COUNTRIES } = vmCtx.__EXPORT;

const GASP = {
  eu: BR_GASP.eu,
  jkm: BR_GASP.jkm,
  hh: {
    1997: 2.48, 1998: 2.09, 1999: 2.27, 2000: 4.31, 2001: 3.96, 2002: 3.38,
    2003: 5.47, 2004: 5.89, 2005: 8.69, 2006: 6.73, 2007: 6.97, 2008: 8.86,
    2009: 3.94, 2010: 4.37, 2011: 4.00, 2012: 2.75, 2013: 3.73, 2014: 4.37,
    2015: 2.62, 2016: 2.52, 2017: 2.99, 2018: 3.15, 2019: 2.56, 2020: 2.03,
    2021: 3.89, 2022: 6.45, 2023: 2.54, 2024: 2.21, 2025: 3.45, 2026: 3.85
  }
};

// ---------------------------------------------------------------------------
// 2. National OIL (kbpd, 1859–2026) and GAS (Mm³/d, 1882–2026)
// ---------------------------------------------------------------------------
// Historical US crude oil production 1859–1899 (EIA / USGS, converted from Mbbl at ~7.33 bbl/t)
const HIST_OIL_MT = {
  1859: 0.0003, 1860: 0.068, 1861: 0.288, 1862: 0.417, 1863: 0.356,
  1864: 0.289, 1865: 0.341, 1866: 0.491, 1867: 0.457, 1868: 0.498,
  1869: 0.575, 1870: 0.718, 1871: 0.710, 1872: 0.859, 1873: 1.350,
  1874: 1.491, 1875: 1.199, 1876: 1.246, 1877: 1.821, 1878: 2.100,
  1879: 2.717, 1880: 3.586, 1881: 3.774, 1882: 4.141, 1883: 3.199,
  1884: 3.304, 1885: 2.982, 1886: 3.829, 1887: 3.859, 1888: 3.767,
  1889: 4.797, 1890: 6.252, 1891: 7.407, 1892: 6.891, 1893: 6.607,
  1894: 6.732, 1895: 7.216, 1896: 8.317, 1897: 8.250, 1898: 7.553,
  1899: 7.786
};

const usWp = WP.c["Estados Unidos"];
if (!usWp) throw new Error("Estados Unidos not found in world_prod.json");

const OIL = {};
for (let y = 1859; y <= 1899; y++) OIL[y] = r3(HIST_OIL_MT[y] * MT_KBPD);
{
  const [y0, vals] = usWp.o;
  vals.forEach((v, i) => {
    if (v != null) OIL[y0 + i] = r3(v);
  });
}

// Historical US marketed natural gas 1882–1899 (bcm/yr, EIA / USGS historical ramp to 1900 = 7.3 bcm)
const HIST_GAS_BCM = {
  1882: 0.15, 1883: 0.25, 1884: 0.48, 1885: 0.95, 1886: 1.65,
  1887: 2.35, 1888: 2.75, 1889: 2.95, 1890: 3.25, 1891: 3.45,
  1892: 3.70, 1893: 3.95, 1894: 4.30, 1895: 4.75, 1896: 5.20,
  1897: 5.75, 1898: 6.35, 1899: 6.90
};

const GAS = {};
for (let y = 1882; y <= 1899; y++) GAS[y] = r3(HIST_GAS_BCM[y] * BCMD);
{
  const [y0, vals] = usWp.g;
  vals.forEach((v, i) => {
    if (v != null) GAS[y0 + i] = r3(v);
  });
}

const OILT = {};
const GAST = {};
const FX = {};

// US biofuels (kboed, 1990–2025: EI 2026, aba "Biofuels production - kboed"; 2026: variação da projeção anterior sobre o EI de 2025)
const EI_PROD = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/world-build/ei_prod.json"), "utf8"));
const BIOFUELS = {};
for (let y = 1990; y <= 2025; y++) BIOFUELS[y] = r2(EI_PROD.bio["US"][String(y)]);
BIOFUELS[2026] = r2(BIOFUELS[2025] * 1255 / 1230);

// ---------------------------------------------------------------------------
// Interpolation & automatic normalization helpers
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

function setKnot(arr, y, val) {
  const hit = arr.find((p) => p[0] === y);
  if (hit) hit[1] = val;
  else {
    arr.push([y, val]);
    arr.sort((a, b) => a[0] - b[0]);
  }
}

/**
 * Scales series in `seriesMap` across years [yMin..yMax] wherever their sum exceeds
 * `capFn(y)`. Inserts/updates knots so linear interpolation never exceeds the cap.
 */
function capSeriesSum(seriesList, yMin, yMax, capFn, roundFn = r2) {
  // Run two passes because inserting a knot can slightly change neighbors
  for (let pass = 0; pass < 2; pass++) {
    for (let y = yMin; y <= yMax; y++) {
      const cap = capFn(y);
      if (cap <= 0) continue;
      const sum = seriesList.reduce((s, arr) => s + arrAt(arr, y), 0);
      if (sum > cap) {
        const fac = cap / sum;
        for (const arr of seriesList) {
          if (!arr.length || y < arr[0][0] || y > arr[arr.length - 1][0]) continue;
          const cur = arrAt(arr, y);
          if (cur > 0) setKnot(arr, y, roundFn(cur * fac));
        }
      }
    }
  }
}

// ---------------------------------------------------------------------------
// 3. BPROD: 12 basins from contract.json (o in kbpd, g in Mm3/d)
// ---------------------------------------------------------------------------
const BPROD = {
  "Apalaches (Marcellus / Utica)": {
    o: [
      [1859, 0.006], [1860, 1.37], [1865, 6.8], [1870, 14.3], [1875, 23.5],
      [1880, 70], [1882, 81], [1885, 56], [1890, 95], [1895, 98],
      [1900, 105], [1905, 92], [1915, 78], [1930, 75], [1950, 58],
      [1970, 42], [1990, 38], [2005, 42], [2010, 75], [2013, 210],
      [2015, 480], [2018, 920], [2020, 1120], [2022, 1280], [2024, 1450],
      [2025, 1480], [2026, 1500]
    ],
    g: [
      [1882, 0.41], [1885, 2.6], [1890, 8.8], [1895, 12.8], [1900, 19.5],
      [1910, 35], [1920, 42], [1930, 38], [1950, 34], [1970, 32],
      [1990, 40], [2005, 46], [2008, 48], [2010, 105], [2012, 240],
      [2014, 445], [2016, 610], [2018, 795], [2020, 905], [2022, 935],
      [2024, 960], [2025, 975], [2026, 995]
    ]
  },
  "Haynesville": {
    o: [
      [2008, 12], [2011, 45], [2015, 55], [2019, 65], [2022, 75],
      [2024, 80], [2025, 82], [2026, 84]
    ],
    g: [
      [2008, 22], [2010, 115], [2011, 205], [2014, 170], [2016, 155],
      [2018, 245], [2020, 315], [2022, 385], [2023, 415], [2024, 410],
      [2025, 425], [2026, 445]
    ]
  },
  "Permian (Midland / Delaware)": {
    o: [
      [1920, 1], [1926, 55], [1930, 210], [1940, 420], [1950, 960],
      [1955, 1320], [1960, 1520], [1970, 2250], [1973, 2450], [1980, 1980], [1990, 1480],
      [2000, 1080], [2007, 860], [2010, 950], [2012, 1240], [2014, 1780],
      [2016, 2240], [2018, 3480], [2020, 4480], [2022, 5360], [2023, 6080],
      [2024, 6550], [2025, 6860], [2026, 7050]
    ],
    g: [
      [1926, 2], [1935, 12], [1950, 52], [1960, 115], [1970, 195],
      [1980, 165], [1990, 135], [2000, 120], [2008, 125], [2012, 145],
      [2015, 205], [2018, 335], [2020, 455], [2022, 565], [2023, 625],
      [2024, 665], [2025, 695], [2026, 725]
    ]
  },
  "Eagle Ford": {
    o: [
      [2008, 35], [2010, 125], [2012, 680], [2014, 1420], [2015, 1620],
      [2016, 1280], [2018, 1340], [2020, 1120], [2022, 1140], [2024, 1180],
      [2025, 1165], [2026, 1150]
    ],
    g: [
      [2008, 6], [2011, 55], [2014, 185], [2015, 205], [2017, 175],
      [2019, 195], [2021, 168], [2024, 175], [2025, 172], [2026, 170]
    ]
  },
  "Fort Worth (Barnett)": {
    o: [
      [1981, 8], [1995, 18], [2005, 65], [2010, 185], [2013, 240],
      [2016, 210], [2020, 195], [2024, 215], [2025, 210], [2026, 205]
    ],
    g: [
      [1981, 1], [1995, 4], [2000, 12], [2005, 48], [2008, 125],
      [2011, 160], [2014, 138], [2017, 98], [2020, 76], [2024, 68],
      [2025, 66], [2026, 65]
    ]
  },
  "East Texas / Gulf Coast": {
    o: [
      [1901, 12], [1902, 52], [1905, 82], [1915, 75], [1925, 420],
      [1930, 560], [1931, 980], [1935, 920], [1940, 1380], [1945, 1720], [1950, 1960], [1955, 2320],
      [1965, 2450], [1970, 2850], [1972, 2900], [1980, 1980], [1990, 1220], [2000, 920], [2010, 760],
      [2018, 760], [2024, 740], [2025, 730], [2026, 720]
    ],
    g: [
      [1910, 2], [1925, 28], [1940, 110], [1950, 250], [1955, 360], [1965, 510], [1970, 560],
      [1980, 410], [1990, 315], [2000, 260], [2008, 245], [2015, 145],
      [2020, 110], [2024, 98], [2025, 95], [2026, 92]
    ]
  },
  "Anadarko / Mid-Continent": {
    o: [
      [1900, 40], [1905, 65], [1910, 195], [1915, 395], [1920, 520],
      [1927, 940], [1935, 860], [1945, 1020], [1950, 1180], [1960, 1450], [1970, 1680],
      [1984, 1350], [1995, 840], [2005, 720], [2012, 860], [2019, 1320],
      [2022, 1120], [2024, 1140], [2025, 1130], [2026, 1120]
    ],
    g: [
      [1905, 1], [1920, 14], [1935, 55], [1950, 145], [1960, 255], [1970, 345],
      [1973, 355], [1985, 305], [1995, 310], [2005, 295], [2008, 325], [2010, 315],
      [2015, 285], [2019, 255], [2022, 205], [2024, 190], [2025, 185],
      [2026, 182]
    ]
  },
  "Williston (Bakken)": {
    o: [
      [1951, 2], [1960, 55], [1980, 110], [1990, 95], [2005, 115],
      [2008, 195], [2010, 345], [2012, 710], [2014, 1150], [2016, 1040],
      [2019, 1460], [2020, 1190], [2022, 1130], [2024, 1240], [2025, 1250],
      [2026, 1255]
    ],
    g: [
      [1955, 0.5], [1980, 2.5], [2005, 3.2], [2010, 9], [2014, 34],
      [2018, 66], [2020, 74], [2023, 86], [2024, 90], [2025, 92],
      [2026, 94]
    ]
  },
  "Denver–Julesburg / Niobrara": {
    o: [
      [1930, 50], [1950, 140], [1970, 520], [1980, 460], [1995, 290], [2005, 240], [2010, 260],
      [2013, 420], [2015, 560], [2019, 890], [2021, 780], [2024, 940],
      [2025, 960], [2026, 975]
    ],
    g: [
      [1950, 4], [1965, 28], [1980, 55], [1995, 115], [2005, 195],
      [2008, 225], [2009, 225], [2015, 165], [2019, 135], [2022, 110], [2024, 98],
      [2025, 96], [2026, 95]
    ]
  },
  "Golfo do México (Offshore)": {
    o: [
      [1947, 1], [1955, 35], [1965, 420], [1972, 1150], [1980, 860],
      [1990, 810], [1997, 1180], [2002, 1620], [2005, 1320], [2009, 1580],
      [2013, 1280], [2016, 1620], [2019, 1910], [2021, 1720], [2024, 1820],
      [2025, 1900], [2026, 1960]
    ],
    g: [
      [1950, 2], [1960, 45], [1970, 225], [1980, 345], [1990, 365],
      [1997, 395], [2001, 375], [2006, 230], [2008, 215], [2010, 175], [2015, 100],
      [2020, 62], [2024, 52], [2025, 50], [2026, 49]
    ]
  },
  "North Slope (Alasca)": {
    o: [
      [1968, 120], [1970, 225], [1975, 190], [1977, 465], [1980, 1615], [1988, 2015],
      [1992, 1715], [1998, 1175], [2005, 865], [2010, 600], [2015, 485],
      [2020, 448], [2024, 425], [2025, 440], [2026, 465]
    ],
    g: [
      [1970, 3], [1980, 6], [1990, 11], [2005, 13], [2015, 10],
      [2024, 10], [2025, 10], [2026, 10]
    ]
  },
  "Califórnia (San Joaquin / LA)": {
    o: [
      [1876, 0.3], [1885, 0.9], [1895, 3.3], [1900, 12], [1905, 92],
      [1910, 200], [1920, 285], [1923, 720], [1929, 800], [1940, 610],
      [1953, 1000], [1968, 1020], [1985, 1160], [1995, 960], [2005, 680],
      [2015, 550], [2020, 390], [2024, 300], [2025, 285], [2026, 275]
    ],
    g: [
      [1900, 0.2], [1920, 5], [1935, 24], [1955, 42], [1968, 55],
      [1985, 38], [2000, 28], [2015, 18], [2024, 12], [2025, 11], [2026, 10.5]
    ]
  }
};

// Ensure sum(BPROD.o) <= OIL * KO * 1.00 and sum(BPROD.g) <= GAS * KG * 1.00 in EVERY year 1859..2026
capSeriesSum(
  Object.values(BPROD).map((b) => b.o),
  1859,
  2026,
  (y) => (OIL[y] || 0) * KO * 1.00,
  r2
);
capSeriesSum(
  Object.values(BPROD).map((b) => b.g),
  1882,
  2026,
  (y) => (GAS[y] || 0) * KG * 1.00,
  r2
);

// ---------------------------------------------------------------------------
// 4. FPROD: ALL 36 fields in contract.json (oil in kbpd, gas in Mm3/d)
// ---------------------------------------------------------------------------
const FIELD_BASIN = {
  "Titusville (Poço Drake)": ["Apalaches (Marcellus / Utica)", "oil"],
  "Marcellus (Pensilvânia / WV)": ["Apalaches (Marcellus / Utica)", "gas"],
  "Utica (Ohio / PA)": ["Apalaches (Marcellus / Utica)", "gas"],
  "Barnett Shale (Fort Worth)": ["Fort Worth (Barnett)", "gas"],
  "Haynesville–Bossier": ["Haynesville", "gas"],
  "Fayetteville Shale": ["Anadarko / Mid-Continent", "gas"],
  "Hugoton–Panhandle": ["Anadarko / Mid-Continent", "gas"],
  "Permian — Bacia Delaware": ["Permian (Midland / Delaware)", "oil"],
  "Permian — Bacia Midland": ["Permian (Midland / Delaware)", "oil"],
  "Yates": ["Permian (Midland / Delaware)", "oil"],
  "Wasson / Slaughter": ["Permian (Midland / Delaware)", "oil"],
  "Spraberry Trend": ["Permian (Midland / Delaware)", "oil"],
  "Spindletop": ["East Texas / Gulf Coast", "oil"],
  "East Texas (Black Giant)": ["East Texas / Gulf Coast", "oil"],
  "Eagle Ford": ["Eagle Ford", "oil"],
  "Katy / King Ranch": ["East Texas / Gulf Coast", "gas"],
  "Glenn Pool / Cushing": ["Anadarko / Mid-Continent", "oil"],
  "Oklahoma City": ["Anadarko / Mid-Continent", "oil"],
  "SCOOP / STACK": ["Anadarko / Mid-Continent", "oil"],
  "Bakken / Three Forks": ["Williston (Bakken)", "oil"],
  "Niobrara / Wattenberg": ["Denver–Julesburg / Niobrara", "oil"],
  "Pinedale / Jonah": ["Denver–Julesburg / Niobrara", "gas"],
  "San Juan (Coalbed Methane)": ["Denver–Julesburg / Niobrara", "gas"],
  "Ship Shoal 32 (Kermac 16)": ["Golfo do México (Offshore)", "oil"],
  "Eugene Island 330": ["Golfo do México (Offshore)", "oil"],
  "Mars / Ursa": ["Golfo do México (Offshore)", "oil"],
  "Thunder Horse": ["Golfo do México (Offshore)", "oil"],
  "Atlantis": ["Golfo do México (Offshore)", "oil"],
  "Mad Dog / Argos": ["Golfo do México (Offshore)", "oil"],
  "Whale / Anchor": ["Golfo do México (Offshore)", "oil"],
  "Prudhoe Bay": ["North Slope (Alasca)", "oil"],
  "Kuparuk River": ["North Slope (Alasca)", "oil"],
  "Alpine / Willow (NPR-A)": ["North Slope (Alasca)", "oil"],
  "Midway-Sunset": ["Califórnia (San Joaquin / LA)", "oil"],
  "Kern River": ["Califórnia (San Joaquin / LA)", "oil"],
  "Wilmington": ["Califórnia (San Joaquin / LA)", "oil"]
};

const FPROD = {
  "Titusville (Poço Drake)": [
    [1859, 0.005], [1860, 1.2], [1865, 5.8], [1870, 11], [1880, 14],
    [1890, 9], [1910, 4], [1940, 1.5], [1980, 0.5], [2024, 0.2], [2026, 0.2]
  ],
  "Marcellus (Pensilvânia / WV)": [
    [2008, 12], [2010, 62], [2012, 190], [2014, 380], [2016, 485],
    [2018, 605], [2020, 690], [2022, 725], [2024, 745], [2025, 755], [2026, 770]
  ],
  "Utica (Ohio / PA)": [
    [2012, 6], [2014, 38], [2016, 95], [2018, 155], [2020, 178],
    [2022, 175], [2024, 178], [2025, 182], [2026, 186]
  ],
  "Barnett Shale (Fort Worth)": [
    [1981, 0.2], [1998, 4], [2002, 22], [2005, 44], [2008, 118],
    [2011, 152], [2014, 130], [2018, 86], [2021, 68], [2024, 62],
    [2025, 60], [2026, 59]
  ],
  "Haynesville–Bossier": [
    [2008, 18], [2010, 108], [2011, 195], [2014, 160], [2016, 145],
    [2018, 235], [2020, 305], [2022, 372], [2024, 396], [2025, 410], [2026, 428]
  ],
  "Fayetteville Shale": [
    [2005, 2], [2008, 24], [2011, 76], [2013, 82], [2016, 60],
    [2020, 42], [2024, 33], [2025, 31], [2026, 30]
  ],
  "Hugoton–Panhandle": [
    [1927, 2], [1935, 14], [1950, 52], [1965, 92], [1972, 102],
    [1985, 78], [2000, 56], [2012, 34], [2020, 22], [2024, 18],
    [2025, 17], [2026, 16.5]
  ],
  "Permian — Bacia Delaware": [
    [1926, 5], [1940, 45], [1960, 160], [1975, 240], [1995, 185],
    [2010, 240], [2013, 410], [2016, 760], [2018, 1450], [2020, 2120],
    [2022, 2820], [2024, 3580], [2025, 3760], [2026, 3880]
  ],
  "Permian — Bacia Midland": [
    [1923, 8], [1940, 95], [1960, 360], [1973, 590], [1990, 420],
    [2008, 360], [2012, 540], [2015, 960], [2018, 1460], [2020, 1850],
    [2022, 2160], [2024, 2480], [2025, 2580], [2026, 2650]
  ],
  "Yates": [
    [1926, 12], [1929, 125], [1935, 45], [1955, 38], [1976, 100],
    [1982, 128], [1995, 55], [2010, 24], [2024, 14], [2025, 13.5], [2026, 13]
  ],
  "Wasson / Slaughter": [
    [1936, 10], [1945, 95], [1965, 165], [1974, 345], [1985, 220],
    [2000, 130], [2015, 85], [2024, 62], [2025, 60], [2026, 58]
  ],
  "Spraberry Trend": [
    [1949, 8], [1952, 85], [1965, 62], [1985, 55], [2005, 82],
    [2013, 145], [2018, 120], [2024, 88], [2025, 85], [2026, 82]
  ],
  "Spindletop": [
    [1901, 10], [1902, 48], [1904, 9], [1915, 2], [1926, 56],
    [1929, 25], [1950, 3], [1975, 0.6], [2000, 0.2], [2024, 0.1], [2026, 0.1]
  ],
  "East Texas (Black Giant)": [
    [1930, 5], [1931, 640], [1935, 480], [1945, 420], [1955, 310],
    [1970, 225], [1985, 130], [2000, 42], [2015, 16], [2024, 10],
    [2025, 9.5], [2026, 9]
  ],
  "Eagle Ford": [
    [2008, 30], [2010, 115], [2012, 640], [2015, 1520], [2018, 1260],
    [2020, 1060], [2022, 1090], [2024, 1130], [2025, 1115], [2026, 1100]
  ],
  "Katy / King Ranch": [
    [1940, 4], [1955, 28], [1968, 46], [1980, 32], [1995, 18],
    [2010, 10], [2024, 6], [2025, 5.8], [2026, 5.5]
  ],
  "Glenn Pool / Cushing": [
    [1905, 4], [1907, 55], [1912, 40], [1915, 290], [1918, 130],
    [1930, 55], [1955, 28], [1985, 16], [2010, 10], [2024, 7], [2026, 6.5]
  ],
  "Oklahoma City": [
    [1928, 3], [1931, 165], [1936, 215], [1945, 72], [1965, 22],
    [1990, 9], [2015, 5], [2024, 4], [2026, 3.8]
  ],
  "SCOOP / STACK": [
    [2012, 45], [2015, 195], [2018, 390], [2019, 445], [2021, 340],
    [2024, 350], [2025, 345], [2026, 340]
  ],
  "Bakken / Three Forks": [
    [2006, 28], [2009, 175], [2012, 645], [2014, 1090], [2016, 985],
    [2019, 1405], [2020, 1140], [2022, 1080], [2024, 1190], [2025, 1200], [2026, 1205]
  ],
  "Niobrara / Wattenberg": [
    [1970, 6], [1985, 25], [2005, 48], [2010, 95], [2014, 340],
    [2018, 525], [2020, 495], [2024, 560], [2025, 575], [2026, 585]
  ],
  "Pinedale / Jonah": [
    [1997, 4], [2003, 28], [2009, 64], [2012, 58], [2016, 42],
    [2020, 32], [2024, 26], [2025, 25], [2026, 24]
  ],
  "San Juan (Coalbed Methane)": [
    [1950, 2], [1970, 14], [1988, 22], [1997, 44], [2006, 46],
    [2014, 30], [2020, 21], [2024, 17], [2025, 16.5], [2026, 16]
  ],
  "Ship Shoal 32 (Kermac 16)": [
    [1947, 0.8], [1952, 6], [1962, 18], [1972, 15], [1985, 6],
    [1998, 2], [2015, 0.5], [2024, 0.2], [2026, 0.2]
  ],
  "Eugene Island 330": [
    [1972, 18], [1976, 85], [1985, 52], [1995, 38], [2010, 22],
    [2020, 15], [2024, 12], [2026, 11]
  ],
  "Mars / Ursa": [
    [1996, 35], [1999, 175], [2003, 255], [2010, 165], [2015, 210],
    [2020, 165], [2024, 145], [2025, 142], [2026, 138]
  ],
  "Thunder Horse": [
    [2008, 95], [2010, 255], [2014, 175], [2018, 215], [2021, 195],
    [2024, 175], [2025, 170], [2026, 165]
  ],
  "Atlantis": [
    [2007, 45], [2010, 155], [2015, 135], [2020, 125], [2024, 110],
    [2025, 108], [2026, 105]
  ],
  "Mad Dog / Argos": [
    [2005, 35], [2012, 62], [2019, 55], [2023, 95], [2024, 140],
    [2025, 155], [2026, 160]
  ],
  "Whale / Anchor": [
    [2024, 28], [2025, 85], [2026, 125]
  ],
  "Prudhoe Bay": [
    [1977, 380], [1980, 1520], [1988, 1580], [1992, 1260], [2000, 580],
    [2010, 340], [2018, 290], [2024, 258], [2025, 255], [2026, 250]
  ],
  "Kuparuk River": [
    [1981, 45], [1986, 260], [1992, 325], [2000, 215], [2010, 115],
    [2020, 84], [2024, 72], [2025, 70], [2026, 68]
  ],
  "Alpine / Willow (NPR-A)": [
    [2000, 35], [2005, 118], [2008, 128], [2014, 75], [2020, 58],
    [2024, 48], [2025, 55], [2026, 75]
  ],
  "Midway-Sunset": [
    [1894, 0.5], [1905, 18], [1920, 75], [1945, 78], [1970, 95],
    [1991, 168], [2005, 120], [2015, 78], [2024, 45], [2025, 42], [2026, 40]
  ],
  "Kern River": [
    [1899, 1], [1904, 48], [1920, 22], [1950, 14], [1970, 70],
    [1985, 142], [2000, 122], [2015, 70], [2024, 38], [2025, 36], [2026, 34]
  ],
  "Wilmington": [
    [1936, 12], [1945, 100], [1951, 142], [1969, 242], [1985, 112],
    [2005, 44], [2020, 28], [2024, 21], [2025, 20], [2026, 19]
  ]
};

// Reconcile FPROD <= BPROD per basin for every year 1859..2026
for (const b of contract.basins) {
  for (const [kind, prop] of [["oil", "o"], ["gas", "g"]]) {
    const fs = Object.keys(FIELD_BASIN)
      .filter((f) => FIELD_BASIN[f][0] === b.n && FIELD_BASIN[f][1] === kind)
      .map((f) => FPROD[f]);
    if (!fs.length) continue;
    capSeriesSum(fs, 1859, 2026, (y) => arrAt(BPROD[b.n][prop], y) * 0.99, r2);
  }
}

// ---------------------------------------------------------------------------
// 5. COMPPROD (montado em Mt/ano) e COMPPRODG (bcm/ano); convertidos para kbpd e Mm³/d na saída
// ---------------------------------------------------------------------------
// Standard Oil Trust (1870–1911), then post-1911 majors & shale independents.
// Note: entities that cease/merge end with a 0 knot so cpAt() returns 0 afterwards.
const COMPPROD = {
  standard: [
    [1870, 0.25], [1875, 0.90], [1880, 3.05], [1885, 2.45], [1890, 5.10],
    [1895, 5.65], [1900, 6.45], [1905, 8.20], [1911, 10.80], [1912, 0]
  ],
  exxon: [
    [1912, 3.8], [1925, 14], [1940, 26], [1955, 45], [1970, 64],
    [1980, 56], [1990, 48], [1999, 68], [2005, 58], [2015, 52],
    [2020, 58], [2023, 72], [2024, 118], [2025, 132], [2026, 138]
  ],
  chevron: [
    [1912, 2.5], [1925, 9], [1940, 17], [1955, 28], [1970, 38],
    [1984, 54], [1995, 44], [2001, 56], [2010, 48], [2018, 55],
    [2021, 72], [2024, 88], [2025, 96], [2026, 102]
  ],
  texaco: [
    [1902, 0.8], [1915, 4.5], [1930, 14], [1950, 26], [1970, 42],
    [1985, 34], [1995, 24], [2000, 20], [2001, 0]
  ],
  conocophillips: [
    [1920, 2], [1940, 11], [1960, 24], [1977, 36], [1990, 32],
    [2002, 46], [2012, 38], [2018, 42], [2021, 58], [2024, 72],
    [2025, 86], [2026, 90]
  ],
  oxy: [
    [1960, 1.5], [1975, 5], [1990, 12], [2005, 22], [2015, 26],
    [2019, 44], [2022, 46], [2024, 54], [2025, 58], [2026, 60]
  ],
  eog: [
    [1999, 2], [2008, 6], [2012, 16], [2015, 28], [2019, 42],
    [2022, 45], [2024, 49], [2025, 51], [2026, 53]
  ],
  devon: [
    [1980, 1], [1995, 5], [2002, 14], [2010, 18], [2018, 22],
    [2021, 30], [2024, 38], [2025, 41], [2026, 43]
  ],
  diamondback: [
    [2012, 1], [2016, 4], [2019, 14], [2022, 20], [2024, 32],
    [2025, 44], [2026, 46]
  ],
  shell: [
    [1912, 0.5], [1930, 8], [1950, 18], [1970, 34], [1985, 32],
    [2000, 30], [2010, 26], [2018, 28], [2024, 24], [2025, 25], [2026, 26]
  ],
  bp: [
    [1969, 4], [1980, 28], [1988, 42], [1998, 54], [2005, 48],
    [2012, 32], [2018, 34], [2024, 32], [2025, 33], [2026, 34]
  ],
  mitchell: [
    [1960, 0.4], [1980, 1.2], [1995, 1.8], [2001, 2.2], [2002, 0]
  ],
  eqt: [
    [2010, 0.5], [2015, 2.5], [2020, 4.0], [2024, 5.5], [2025, 5.8], [2026, 6.0]
  ],
  expand: [
    [2000, 1.5], [2008, 6.5], [2014, 12.0], [2019, 9.0], [2024, 6.5],
    [2025, 6.8], [2026, 7.0]
  ]
};

const COMPPRODG = {
  standard: [
    [1882, 0.12], [1890, 1.8], [1900, 4.2], [1911, 8.5], [1912, 0]
  ],
  exxon: [
    [1912, 3.0], [1930, 12], [1955, 34], [1975, 58], [1990, 44],
    [2005, 42], [2010, 62], [2018, 58], [2024, 72], [2025, 78], [2026, 82]
  ],
  chevron: [
    [1912, 1.5], [1935, 9], [1960, 26], [1985, 38], [2001, 42],
    [2015, 34], [2022, 46], [2024, 54], [2025, 58], [2026, 61]
  ],
  texaco: [
    [1915, 2], [1945, 14], [1970, 32], [1990, 22], [2000, 18], [2001, 0]
  ],
  conocophillips: [
    [1925, 3], [1955, 24], [1975, 42], [2002, 52], [2012, 38],
    [2021, 46], [2024, 52], [2025, 58], [2026, 60]
  ],
  eqt: [
    [1980, 1.5], [2005, 3.5], [2010, 8], [2014, 18], [2017, 38],
    [2020, 48], [2023, 58], [2024, 62], [2025, 66], [2026, 69]
  ],
  expand: [
    [1993, 1.2], [2000, 5.5], [2006, 22], [2011, 38], [2015, 34],
    [2019, 28], [2022, 34], [2024, 68], [2025, 74], [2026, 78]
  ],
  mitchell: [
    [1955, 0.6], [1981, 2.2], [1995, 3.8], [2001, 5.2], [2002, 0]
  ],
  devon: [
    [1980, 1.0], [2002, 16], [2008, 28], [2015, 24], [2021, 28],
    [2024, 34], [2025, 36], [2026, 38]
  ],
  eog: [
    [1999, 4], [2008, 16], [2015, 20], [2020, 26], [2024, 34],
    [2025, 36], [2026, 38]
  ],
  oxy: [
    [1970, 2], [2000, 8], [2015, 14], [2019, 26], [2024, 30],
    [2025, 31], [2026, 32]
  ],
  diamondback: [
    [2014, 1.2], [2019, 8], [2024, 18], [2025, 24], [2026, 26]
  ],
  shell: [
    [1920, 2], [1960, 22], [1985, 28], [2005, 20], [2018, 18],
    [2024, 14], [2025, 14], [2026, 14]
  ],
  bp: [
    [1970, 2], [1998, 38], [2008, 32], [2018, 26], [2024, 24],
    [2025, 25], [2026, 26]
  ]
};

// Normalize/cap so sum(COMPPROD) <= OIL * 0.99 and sum(COMPPRODG) <= GAS * 0.99 in every year
capSeriesSum(Object.values(COMPPROD), 1870, 2026, (y) => ((OIL[y] || 0) * 0.99) / MT_KBPD, r3);
capSeriesSum(Object.values(COMPPRODG), 1882, 2026, (y) => ((GAS[y] || 0) * 0.99) / BCMD, r3);

// ---------------------------------------------------------------------------
// 6. FLOW: all 24 pipes in contract.json (u: "Mt"|"bcm", m: "d"|"e")
// ---------------------------------------------------------------------------
const FLOW = {
  "Big Inch (Texas–NY/PA)": {
    u: "Mt", m: "e",
    p: { 1943: 10, 1944: 15, 1945: 15, 1946: 0 }
  },
  "Little Big Inch (derivados)": {
    u: "Mt", m: "e",
    p: { 1944: 11, 1945: 11, 1946: 0, 1957: 8, 1975: 12, 2000: 11, 2024: 10, 2025: 10, 2026: 10 }
  },
  "Trans-Alaska Pipeline (TAPS)": {
    u: "Mt", m: "e",
    p: { 1977: 25, 1980: 76, 1988: 102, 1995: 74, 2005: 43, 2015: 25, 2024: 23, 2025: 23.5, 2026: 24 }
  },
  "Keystone (Canadá–Cushing/Golfo)": {
    u: "Mt", m: "d",
    p: { 2010: 15, 2014: 29, 2018: 31, 2024: 32, 2025: 32, 2026: 32 }
  },
  "Keystone XL (cancelado)": {
    u: "Mt", m: "e",
    p: { 2021: 0 }
  },
  "Dakota Access (DAPL — Bakken–IL)": {
    u: "Mt", m: "e",
    p: { 2017: 21, 2020: 27, 2024: 34, 2025: 35, 2026: 35 }
  },
  "Capline (Golfo–Midwest)": {
    u: "Mt", m: "e",
    p: { 1968: 20, 1980: 55, 1995: 48, 2010: 25, 2018: 0, 2022: 12, 2024: 16, 2025: 17, 2026: 17 }
  },
  "Seaway (Cushing–Freeport)": {
    u: "Mt", m: "e",
    p: { 1976: 18, 1984: 0, 1996: 12, 2012: 8, 2015: 36, 2024: 40, 2025: 41, 2026: 41 }
  },
  "Permian Express / BridgeTex": {
    u: "Mt", m: "e",
    p: { 2014: 18, 2017: 35, 2020: 42, 2024: 48, 2025: 50, 2026: 51 }
  },
  "EPIC / Gray Oak (Permian–Corpus Christi)": {
    u: "Mt", m: "e",
    p: { 2019: 20, 2020: 68, 2023: 78, 2024: 82, 2025: 85, 2026: 86 }
  },
  "Enbridge Mainline / Line 3": {
    u: "Mt", m: "d",
    p: { 1968: 25, 1985: 45, 2005: 75, 2015: 115, 2021: 145, 2024: 155, 2025: 156, 2026: 158 }
  },
  "Colonial Pipeline (Houston–NY)": {
    u: "Mt", m: "e",
    p: { 1963: 25, 1975: 75, 1990: 95, 2010: 118, 2020: 110, 2024: 125, 2025: 126, 2026: 127 }
  },
  "Transco (Golfo–Nova York)": {
    u: "bcm", m: "e",
    p: { 1951: 5, 1965: 25, 1985: 35, 2005: 45, 2018: 110, 2024: 145, 2025: 148, 2026: 150 }
  },
  "Tennessee Gas Pipeline": {
    u: "bcm", m: "e",
    p: { 1944: 2, 1960: 25, 1980: 45, 2005: 55, 2018: 85, 2024: 105, 2025: 106, 2026: 108 }
  },
  "Texas Eastern (TETCO)": {
    u: "bcm", m: "e",
    p: { 1947: 5, 1965: 30, 1990: 50, 2015: 90, 2024: 115, 2025: 116, 2026: 118 }
  },
  "Henry Hub–Sabine Pass Feeder": {
    u: "bcm", m: "e",
    p: { 2016: 8, 2018: 24, 2021: 38, 2024: 45, 2025: 46, 2026: 48 }
  },
  "Permian Highway Pipeline (PHP)": {
    u: "bcm", m: "e",
    p: { 2021: 19, 2023: 24, 2024: 27, 2025: 27, 2026: 27 }
  },
  "Matterhorn Express (Permian–Golfo)": {
    u: "bcm", m: "e",
    p: { 2024: 8, 2025: 24, 2026: 26 }
  },
  "Mountain Valley Pipeline (MVP)": {
    u: "bcm", m: "e",
    p: { 2024: 9, 2025: 19, 2026: 20 }
  },
  "Rover Pipeline (Marcellus–Midwest)": {
    u: "bcm", m: "e",
    p: { 2017: 12, 2019: 31, 2024: 33, 2025: 33, 2026: 33 }
  },
  "NET Mexico / Valley Crossing": {
    u: "bcm", m: "e",
    p: { 2015: 12, 2019: 38, 2024: 48, 2025: 50, 2026: 52 }
  },
  "Northern Border / Alliance": {
    u: "bcm", m: "d",
    p: { 1982: 10, 2000: 38, 2015: 36, 2024: 38, 2025: 38, 2026: 38 }
  },
  "El Paso Natural Gas (Permian–CA)": {
    u: "bcm", m: "e",
    p: { 1948: 5, 1970: 35, 2000: 42, 2015: 48, 2024: 54, 2025: 55, 2026: 55 }
  },
  "Columbia Gas Appalachian": {
    u: "bcm", m: "e",
    p: { 1930: 4, 1970: 25, 2000: 30, 2018: 65, 2024: 82, 2025: 84, 2026: 85 }
  }
};

// ---------------------------------------------------------------------------
// 7. TRADE (1950–2026), TTOT, TSRC
// Note: per Atlas engine convention (atlas-brasil / atlas-russia / atlas-oriente-medio),
// TRADE oi/oe and TTOT.o are in kbpd, while TRADE gi/ge and TTOT.g are in bcm/year
// (the engine multiplies gas trade by BCMD = 1000/365 to display Mm3/d).
// ---------------------------------------------------------------------------
const TRADE = [
  {
    y: 1950,
    oi: { "Venezuela": 295, "Kuwait": 50, "Arábia Saudita": 45, "México": 35, "Colômbia": 30, "Canadá": 5 },
    oe: { "Canadá": 65, "Reino Unido": 15, "França": 10 },
    n: "EUA passam a ser importadores líquidos de petróleo no pós-guerra, supridos por Venezuela e Caribe"
  },
  {
    y: 1960,
    oi: { "Venezuela": 470, "Kuwait": 130, "Canadá": 115, "Arábia Saudita": 80, "Colômbia": 40, "México": 15 },
    oe: { "Canadá": 8 },
    gi: { "Canadá": 4.2, "México": 1.3 },
    ge: { "Canadá": 0.3, "México": 0.1 },
    n: "Cotas de importação (MOIP) protegem o produtor doméstico; gás canadense entra no Noroeste"
  },
  {
    y: 1970,
    oi: { "Canadá": 670, "Venezuela": 270, "Nigéria": 50, "Arábia Saudita": 40, "Colômbia": 25 },
    oe: { "Canadá": 12 },
    gi: { "Canadá": 22.0, "México": 1.2 },
    ge: { "Japão": 1.2, "Canadá": 0.4, "México": 0.4 },
    n: "Pico convencional nos EUA eleva importações; Kenai (Alasca) envia pioneiramente GNL ao Japão"
  },
  {
    y: 1973,
    brk: true,
    oi: { "Canadá": 1000, "Arábia Saudita": 460, "Nigéria": 450, "Venezuela": 345, "Argélia": 120, "Emirados Árabes Unidos": 70 },
    oe: { "Canadá": 2 },
    gi: { "Canadá": 29.0 },
    ge: { "Japão": 1.5, "Canadá": 0.5 },
    n: "Embargo árabe de 1973 acentua vulnerabilidade externa e motiva criação da SPR e do veto de exportação (1975)"
  },
  {
    y: 1977,
    oi: { "Arábia Saudita": 1380, "Nigéria": 1130, "Argélia": 545, "Emirados Árabes Unidos": 335, "Canadá": 280, "Venezuela": 250, "México": 175 },
    oe: { "Canadá": 50 },
    gi: { "Canadá": 28.2, "Argélia": 0.3 },
    ge: { "Japão": 1.5, "Canadá": 0.1 },
    n: "Pico histórico das importações de petróleo antes da entrada plena do Alasca (TAPS)"
  },
  {
    y: 1980,
    brk: true,
    oi: { "Arábia Saudita": 1250, "Nigéria": 840, "México": 505, "Argélia": 455, "Canadá": 200, "Reino Unido": 175, "Venezuela": 155, "Emirados Árabes Unidos": 170 },
    oe: { "Canadá": 287 },
    gi: { "Canadá": 22.5, "México": 2.9, "Argélia": 2.4 },
    ge: { "Japão": 1.3 },
    n: "Segundo choque do petróleo derruba demanda; produção do Alasca contém importações"
  },
  {
    y: 1985,
    oi: { "México": 715, "Canadá": 470, "Venezuela": 305, "Reino Unido": 280, "Nigéria": 280, "Arábia Saudita": 132, "Angola": 105, "Noruega": 35 },
    oe: { "Canadá": 204 },
    gi: { "Canadá": 26.2, "Argélia": 0.7 },
    ge: { "Japão": 1.5 },
    n: "México e Canadá superam o Oriente Médio durante a estratégia de swing producer saudita"
  },
  {
    y: 1990,
    brk: true,
    oi: { "Arábia Saudita": 1195, "Nigéria": 785, "México": 690, "Venezuela": 665, "Canadá": 645, "Iraque": 514, "Angola": 235, "Reino Unido": 155, "Noruega": 95 },
    oe: { "Canadá": 109 },
    gi: { "Canadá": 41.0, "Argélia": 2.4 },
    ge: { "Japão": 1.5, "México": 0.5, "Canadá": 0.5 },
    n: "Guerra do Golfo e embargo ao Iraque reforçam compras da Arábia Saudita e Venezuela"
  },
  {
    y: 1995,
    oi: { "Arábia Saudita": 1260, "Venezuela": 1150, "Canadá": 1040, "México": 1025, "Nigéria": 620, "Angola": 360, "Reino Unido": 340, "Noruega": 260, "Colômbia": 210 },
    oe: { "Canadá": 95 },
    gi: { "Canadá": 79.5, "Argélia": 0.5 },
    ge: { "Japão": 1.8, "México": 1.7, "Canadá": 0.8 },
    n: "NAFTA integra fluxos de gás e petróleo com Canadá e México"
  },
  {
    y: 2000,
    oi: { "Arábia Saudita": 1520, "Canadá": 1350, "México": 1310, "Venezuela": 1220, "Nigéria": 875, "Iraque": 620, "Colômbia": 320, "Noruega": 300, "Angola": 295, "Reino Unido": 290, "Kuwait": 260 },
    oe: { "Canadá": 50 },
    gi: { "Canadá": 96.9, "Trinidad e Tobago": 2.8, "Catar": 1.3, "Argélia": 1.3, "Nigéria": 0.4 },
    ge: { "México": 2.8, "Canadá": 2.1, "Japão": 1.7 },
    n: "Importações de bruto ultrapassam 9 Mbpd enquanto terminais de regaseificação de GNL são ampliados"
  },
  {
    y: 2005,
    oi: { "Canadá": 1630, "México": 1560, "Arábia Saudita": 1445, "Venezuela": 1240, "Nigéria": 1075, "Iraque": 525, "Angola": 455, "Argélia": 230, "Reino Unido": 225, "Kuwait": 225, "Rússia": 190, "Colômbia": 155 },
    oe: { "Canadá": 32 },
    gi: { "Canadá": 100.5, "Trinidad e Tobago": 12.1, "Argélia": 2.7, "Nigéria": 2.3, "México": 0.3 },
    ge: { "Canadá": 9.5, "México": 8.6, "Japão": 1.6 },
    n: "Pico histórico da dependência externa (~10,1 Mbpd de petróleo bruto importado e 118 bcm de gás)"
  },
  {
    y: 2008,
    oi: { "Canadá": 1955, "Arábia Saudita": 1505, "México": 1190, "Venezuela": 1040, "Nigéria": 920, "Iraque": 625, "Angola": 505, "Argélia": 310, "Brasil": 230, "Colômbia": 180 },
    oe: { "Canadá": 29 },
    gi: { "Canadá": 97.8, "Trinidad e Tobago": 7.4, "Noruega": 0.4, "Nigéria": 0.3 },
    ge: { "Canadá": 15.0, "México": 10.2, "Japão": 1.0 },
    n: "Shale gas começa a reduzir compras de GNL importado"
  },
  {
    y: 2010,
    oi: { "Canadá": 1970, "México": 1140, "Arábia Saudita": 1080, "Nigéria": 985, "Venezuela": 910, "Iraque": 415, "Angola": 380, "Colômbia": 340, "Rússia": 280, "Brasil": 255 },
    oe: { "Canadá": 42 },
    gi: { "Canadá": 89.4, "Trinidad e Tobago": 5.3, "Catar": 1.3, "Nigéria": 1.2, "Noruega": 0.8 },
    ge: { "Canadá": 20.0, "México": 9.2, "Japão": 1.3 },
    n: "Canadá consolida-se como principal fornecedor de petróleo pesado ao Meio-Oeste"
  },
  {
    y: 2013,
    oi: { "Canadá": 2580, "Arábia Saudita": 1325, "México": 850, "Venezuela": 755, "Colômbia": 370, "Iraque": 340, "Kuwait": 325, "Nigéria": 240, "Angola": 200 },
    oe: { "Canadá": 134 },
    gi: { "Canadá": 75.9, "Trinidad e Tobago": 2.0, "Catar": 0.2 },
    ge: { "Canadá": 24.5, "México": 18.0 },
    n: "Tight oil elimina quase todas as importações de petróleo leve africano (Nigéria e Angola)"
  },
  {
    y: 2015,
    oi: { "Canadá": 3180, "Arábia Saudita": 1055, "Venezuela": 775, "México": 690, "Colômbia": 380, "Iraque": 230, "Kuwait": 205, "Brasil": 185, "Angola": 130 },
    oe: { "Canadá": 465 },
    gi: { "Canadá": 71.5, "Trinidad e Tobago": 2.1, "Noruega": 0.3 },
    ge: { "México": 28.5, "Canadá": 18.7, "Japão": 0.4 },
    n: "Congresso derruba o veto de 40 anos à exportação de petróleo bruto em dezembro de 2015"
  },
  {
    y: 2016,
    brk: true,
    oi: { "Canadá": 3260, "Arábia Saudita": 1100, "Venezuela": 740, "México": 585, "Iraque": 420, "Colômbia": 405, "Nigéria": 210, "Brasil": 165 },
    oe: { "Canadá": 305, "Países Baixos": 55, "Reino Unido": 35, "China": 25, "Itália": 25, "Japão": 20, "Coreia do Sul": 15, "Singapura": 15 },
    gi: { "Canadá": 79.5, "Trinidad e Tobago": 2.2 },
    ge: { "México": 37.8, "Canadá": 20.9, "Chile": 0.8, "China": 0.5, "Argentina": 0.5, "Brasil": 0.4, "Índia": 0.4, "Japão": 0.3 },
    n: "Sabine Pass inicia exportação de GNL do Lower 48 e petróleo WTI passa a embarcar para Europa e Ásia"
  },
  {
    y: 2018,
    oi: { "Canadá": 3710, "Arábia Saudita": 870, "México": 665, "Iraque": 515, "Venezuela": 505, "Colômbia": 295, "Nigéria": 175, "Brasil": 135 },
    oe: { "Canadá": 380, "Coreia do Sul": 235, "China": 230, "Reino Unido": 185, "Países Baixos": 180, "Índia": 155, "Taiwan": 135, "Itália": 125, "Singapura": 55, "Brasil": 45 },
    gi: { "Canadá": 76.6, "Trinidad e Tobago": 1.8 },
    ge: { "México": 47.0, "Canadá": 20.8, "Coreia do Sul": 7.0, "Japão": 3.5, "China": 2.5, "Índia": 1.6, "Reino Unido": 1.4, "Brasil": 1.1, "Espanha": 0.4 },
    n: "Exportações de bruto ultrapassam 2 Mbpd; EUA consolidam-se como exportadores líquidos de gás natural"
  },
  {
    y: 2019,
    oi: { "Canadá": 3800, "México": 600, "Arábia Saudita": 500, "Iraque": 330, "Colômbia": 310, "Brasil": 120, "Venezuela": 80, "Nigéria": 185 },
    oe: { "Canadá": 465, "Coreia do Sul": 400, "Países Baixos": 285, "Reino Unido": 265, "Índia": 250, "Taiwan": 180, "Singapura": 145, "Itália": 140, "China": 130, "Espanha": 95, "Japão": 95 },
    gi: { "Canadá": 73.2, "Trinidad e Tobago": 1.3 },
    ge: { "México": 51.0, "Canadá": 26.3, "Coreia do Sul": 7.8, "Japão": 5.5, "Espanha": 4.2, "Reino Unido": 3.4, "França": 3.2, "Índia": 2.6, "Países Baixos": 2.5, "Brasil": 2.2, "Itália": 2.0, "Chile": 1.8 },
    n: "Pela primeira vez desde 1952, os EUA tornam-se exportadores líquidos totais de energia"
  },
  {
    y: 2020,
    brk: true,
    oi: { "Canadá": 3590, "México": 670, "Arábia Saudita": 495, "Colômbia": 225, "Iraque": 175, "Rússia": 75, "Brasil": 110 },
    oe: { "China": 445, "Canadá": 355, "Países Baixos": 320, "Índia": 295, "Coreia do Sul": 290, "Reino Unido": 285, "Taiwan": 165, "Singapura": 145, "Espanha": 105, "Itália": 110 },
    gi: { "Canadá": 68.2, "Trinidad e Tobago": 1.1 },
    ge: { "México": 53.5, "Canadá": 25.4, "Coreia do Sul": 8.8, "Japão": 8.0, "China": 6.0, "Espanha": 5.6, "Reino Unido": 4.6, "Índia": 3.4, "Turquia": 3.4, "Brasil": 3.1, "Países Baixos": 2.5, "França": 2.4 },
    n: "Pandemia reduz importações, mas exportações americanas mantêm fôlego com compras chinesas e asiáticas"
  },
  {
    y: 2021,
    oi: { "Canadá": 3735, "México": 585, "Arábia Saudita": 355, "Colômbia": 180, "Rússia": 200, "Iraque": 155, "Brasil": 140, "Nigéria": 115 },
    oe: { "Índia": 415, "Canadá": 330, "Coreia do Sul": 330, "Países Baixos": 295, "Reino Unido": 270, "China": 240, "Taiwan": 185, "Singapura": 155, "Espanha": 110, "México": 85 },
    gi: { "Canadá": 75.9, "Trinidad e Tobago": 0.6 },
    ge: { "México": 58.2, "Canadá": 26.1, "Coreia do Sul": 12.4, "China": 12.2, "Japão": 9.8, "Brasil": 7.8, "Espanha": 5.8, "Índia": 5.4, "Reino Unido": 5.3, "Turquia": 5.2, "Países Baixos": 4.9, "França": 4.5 },
    n: "GNL americano supera o Brasil na estiagem de 2021 e expande entregas para Europa e Ásia"
  },
  {
    y: 2022,
    oi: { "Canadá": 3765, "México": 620, "Arábia Saudita": 430, "Iraque": 245, "Colômbia": 215, "Brasil": 140, "Nigéria": 100 },
    oe: { "Países Baixos": 450, "Coreia do Sul": 380, "Reino Unido": 345, "Canadá": 335, "Índia": 310, "China": 230, "Espanha": 190, "Singapura": 180, "Taiwan": 180, "França": 150, "Alemanha": 110 },
    gi: { "Canadá": 82.1, "Trinidad e Tobago": 0.5 },
    ge: { "México": 56.8, "Canadá": 26.1, "França": 15.2, "Reino Unido": 12.8, "Espanha": 11.4, "Países Baixos": 10.6, "Coreia do Sul": 7.6, "Japão": 5.6, "Turquia": 5.6, "Itália": 4.2, "Polônia": 3.0, "China": 2.6, "Bélgica": 2.2, "Brasil": 1.9 },
    n: "Guerra na Ucrânia redireciona o GNL e o petróleo WTI dos EUA para substituir a oferta russa na Europa"
  },
  {
    y: 2023,
    oi: { "Canadá": 3880, "México": 735, "Arábia Saudita": 350, "Iraque": 240, "Colômbia": 215, "Brasil": 190, "Nigéria": 140, "Guiana": 115, "Venezuela": 130 },
    oe: { "Países Baixos": 635, "China": 455, "Coreia do Sul": 410, "Reino Unido": 390, "Canadá": 345, "Índia": 240, "Espanha": 215, "Singapura": 170, "Taiwan": 160, "França": 160, "Alemanha": 125, "México": 110 },
    gi: { "Canadá": 80.8, "Trinidad e Tobago": 0.4 },
    ge: { "México": 62.1, "Canadá": 26.9, "Países Baixos": 15.8, "França": 12.6, "Reino Unido": 12.2, "Japão": 8.0, "Coreia do Sul": 7.8, "Espanha": 7.5, "Alemanha": 7.2, "Itália": 4.6, "China": 4.5, "Turquia": 4.2, "Polônia": 4.0, "Bélgica": 1.8, "Brasil": 1.2 },
    n: "EUA lideram as exportações mundiais de GNL; WTI entra no índice Brent datado em junho de 2023"
  },
  {
    y: 2024,
    oi: { "Canadá": 4060, "México": 475, "Arábia Saudita": 275, "Venezuela": 220, "Colômbia": 215, "Brasil": 200, "Iraque": 195, "Nigéria": 155, "Guiana": 110 },
    oe: { "Países Baixos": 670, "Reino Unido": 420, "Coreia do Sul": 415, "Canadá": 355, "China": 250, "Espanha": 245, "Índia": 220, "Singapura": 185, "Taiwan": 170, "França": 165, "Alemanha": 145, "México": 105 },
    gi: { "Canadá": 87.66, "Trinidad e Tobago": 0.29, "Noruega": 0.14 },
    ge: { "México": 64.11, "Canadá": 27.17, "Países Baixos": 13.5, "França": 9.50, "Japão": 8.63, "Coreia do Sul": 7.81, "Índia": 7.32, "Reino Unido": 6.81, "Alemanha": 6.5, "China": 5.76, "Espanha": 5.12, "Itália": 4.98, "Turquia": 4.86, "Polônia": 4.4, "Taiwan": 2.88, "Brasil": 2.86, "Singapura": 1.54, "Argentina": 1.39, "Chile": 1.25, "Bélgica": 1.09 },
    n: "Exportação de bruto supera 4 Mbpd e embarques de gás (dutos + GNL) superam 206 bcm/ano (~565 Mm³/d)"
  },
  {
    y: 2025,
    oi: { "Canadá": 4020, "México": 440, "Arábia Saudita": 265, "Colômbia": 210, "Brasil": 210, "Iraque": 190, "Guiana": 140, "Nigéria": 145, "Venezuela": 180 },
    oe: { "Países Baixos": 685, "Reino Unido": 430, "Coreia do Sul": 425, "Canadá": 360, "Índia": 245, "Espanha": 250, "China": 210, "Singapura": 190, "Taiwan": 175, "França": 170, "Alemanha": 155, "México": 110 },
    gi: { "Canadá": 85.5, "Trinidad e Tobago": 0.3 },
    ge: { "México": 65.5, "Canadá": 27.0, "Países Baixos": 15.0, "França": 10.5, "Alemanha": 8.5, "Japão": 9.2, "Coreia do Sul": 8.4, "Reino Unido": 7.8, "Índia": 7.6, "Espanha": 5.8, "Itália": 5.4, "Polônia": 5.0, "Turquia": 5.0, "China": 4.5, "Taiwan": 3.2, "Brasil": 2.5, "Bélgica": 1.6, "Singapura": 1.6 },
    n: "Entrada de Plaquemines e Corpus Christi Stage 3 impulsiona GNL americano acima de 130 bcm/ano"
  },
  {
    y: 2026,
    oi: { "Canadá": 3980, "México": 410, "Arábia Saudita": 255, "Colômbia": 205, "Brasil": 215, "Guiana": 165, "Iraque": 180, "Nigéria": 140 },
    oe: { "Países Baixos": 700, "Reino Unido": 445, "Coreia do Sul": 435, "Canadá": 365, "Índia": 260, "Espanha": 255, "Singapura": 195, "China": 200, "Taiwan": 180, "França": 175, "Alemanha": 165, "México": 115 },
    gi: { "Canadá": 83.5, "Trinidad e Tobago": 0.3 },
    ge: { "México": 67.5, "Canadá": 27.0, "Países Baixos": 16.5, "França": 11.5, "Alemanha": 10.0, "Japão": 9.8, "Coreia do Sul": 9.0, "Reino Unido": 8.5, "Índia": 8.2, "Espanha": 6.2, "Itália": 5.8, "Polônia": 5.5, "Turquia": 5.2, "China": 4.5, "Taiwan": 3.5, "Brasil": 2.2, "Bélgica": 2.0, "Singapura": 1.8 },
    n: "Estimativa 2026 (EIA STEO): expansão de Plaquemines e Golden Pass amplia liderança global dos EUA no GNL"
  }
];

const TTOT = {
  o: {
    1950: 95, 1960: 10, 1970: 15, 1973: 2, 1977: 50, 1980: 287,
    1985: 204, 1990: 109, 1995: 95, 2000: 50, 2005: 32, 2008: 29,
    2010: 42, 2013: 134, 2015: 465, 2016: 591, 2017: 1158, 2018: 2048,
    2019: 2982, 2020: 3206, 2021: 2963, 2022: 3575, 2023: 4058,
    2024: 4060, 2025: 4120, 2026: 4220
  },
  g: {
    1960: 0.4, 1970: 2.0, 1973: 2.0, 1977: 1.6, 1980: 1.3, 1985: 1.5,
    1990: 2.5, 1995: 4.3, 2000: 6.54, 2005: 20.00, 2008: 26.20,
    2010: 30.49, 2013: 42.67, 2015: 47.93, 2016: 62.68, 2017: 82.84,
    2018: 96.33, 2019: 124.77, 2020: 140.19, 2021: 178.77, 2022: 187.39,
    2023: 203.49, 2024: 206.24, 2025: 241.2, 2026: 248.0
  }
};

const TSRC = [
  [1980, "U.S. Energy Information Administration (EIA — Petroleum Supply Annual) e US Bureau of Mines · por país ≈", "EIA (Natural Gas Annual) · dutos Canadá/México e GNL de Kenai (Alasca)"],
  [2015, "EIA (Petroleum & Other Liquids — Crude Oil Imports & Exports by Country) e U.S. Census Bureau · por país ≈", "EI Statistical Review / EIA (Natural Gas Imports & Exports) · por país ≈"],
  [2026, "EIA / U.S. Census Bureau / EI Statistical Review 2026 (petróleo bruto por país; 2025–2026 est.) ≈", "EI Statistical Review 2026 (Gas trade 2024 — pipeline e LNG) e EIA/DOE LNG Monthly (2025–2026 est.) ≈"]
];

const WMK_EV = [
  [1911, "Quebra da Standard Oil"],
  [1960, "OPEP fundada"],
  [1970, "Pico convencional EUA"],
  [1973, "Embargo árabe"],
  [1979, "2º Choque"],
  [2008, "Boom do shale gas"],
  [2015, "Fim do veto de exportação"],
  [2022, "Guerra na Ucrânia / GNL EUA"]
];

// ---------------------------------------------------------------------------
// 8. Assertions & Reconciliations
// ---------------------------------------------------------------------------
const assert = (cond, msg) => {
  if (!cond) throw new Error("ASSERTION FAILED: " + msg);
};

// Check 1900–2024 exact match against world_prod.json
{
  const [y0, oVals] = usWp.o;
  const [gy0, gVals] = usWp.g;
  for (let y = 1900; y <= 2024; y++) {
    assert(
      Math.abs(OIL[y] - r3(oVals[y - y0])) < 1e-6,
      `OIL[${y}] (${OIL[y]}) != world_prod (${oVals[y - y0]})`
    );
    assert(
      Math.abs(GAS[y] - r3(gVals[y - gy0])) < 1e-6,
      `GAS[${y}] (${GAS[y]}) != world_prod (${gVals[y - gy0]})`
    );
  }
}

// Check GASP.hh 1997–2025 presence and eu/jkm preservation
assert(GASP.eu["2025"] != null && GASP.jkm["2025"] != null, "GASP eu/jkm missing 2025");
for (let y = 1997; y <= 2025; y++) {
  assert(Number.isFinite(GASP.hh[y]), `GASP.hh missing ${y}`);
}

// Check canonical basins (all 12)
const canonicalBasins = contract.basins.map((b) => b.n);
assert(
  canonicalBasins.length === 12 &&
    canonicalBasins.every((b) => b in BPROD) &&
    Object.keys(BPROD).length === 12,
  "BPROD must match all 12 canonical basins in contract.json"
);

// Check canonical fields (all 36)
const canonicalFields = contract.fields;
assert(
  canonicalFields.length === 36 &&
    canonicalFields.every((f) => f in FPROD) &&
    Object.keys(FPROD).length === 36,
  "FPROD must match all 36 canonical fields in contract.json"
);

// Check canonical pipes (all 24, >= 18)
const pipeSet = new Set(contract.pipes);
assert(Object.keys(FLOW).length >= 18, "FLOW must have at least 18 pipes");
for (const pn of Object.keys(FLOW)) {
  assert(pipeSet.has(pn), `FLOW key "${pn}" missing from contract.json.pipes`);
}

// Check canonical companies
const compSet = new Set(contract.companies);
for (const ck of Object.keys(COMPPROD)) {
  assert(compSet.has(ck), `COMPPROD key "${ck}" missing from contract.json.companies`);
}
for (const ck of Object.keys(COMPPRODG)) {
  assert(compSet.has(ck), `COMPPRODG key "${ck}" missing from contract.json.companies`);
}

// Check TRADE countries against contract.countries AND public/atlas-shared/flags.js FLAG_MAP
const flagCtx = { window: {} };
vm.runInNewContext(flagsCode, flagCtx);
const FLAG_MAP = flagCtx.window.FLAG_MAP || {};
const countrySet = new Set(contract.countries);
for (const row of TRADE) {
  for (const dir of ["oe", "oi", "ge", "gi"]) {
    if (!row[dir]) continue;
    for (const [cname, val] of Object.entries(row[dir])) {
      assert(countrySet.has(cname), `Country "${cname}" in TRADE(${row.y}).${dir} missing from contract.json.countries`);
      assert(Boolean(FLAG_MAP[cname]), `Country "${cname}" in TRADE(${row.y}).${dir} missing from flags.js FLAG_MAP`);
      assert(Number.isFinite(val) && val >= 0, `Invalid trade val at ${row.y}.${dir}.${cname}`);
    }
  }
  if (row.oe && TTOT.o[row.y] != null) {
    const oeSum = Object.values(row.oe).reduce((a, b) => a + b, 0);
    assert(oeSum <= TTOT.o[row.y] + 0.1, `TRADE(${row.y}).oe sum ${oeSum} > TTOT.o[${row.y}] ${TTOT.o[row.y]}`);
  }
  if (row.ge && TTOT.g[row.y] != null) {
    const geSum = Object.values(row.ge).reduce((a, b) => a + b, 0);
    assert(geSum <= TTOT.g[row.y] + 0.1, `TRADE(${row.y}).ge sum ${geSum} > TTOT.g[${row.y}] ${TTOT.g[row.y]}`);
  }
}

// Check BPROD <= 102% national and COMPPROD/COMPPRODG <= 99.5% national in EVERY year 1859..2026
for (let y = 1859; y <= 2026; y++) {
  const oilNatKbpd = (OIL[y] || 0) * KO;
  const bOilSum = canonicalBasins.reduce((s, b) => s + arrAt(BPROD[b].o, y), 0);
  assert(
    bOilSum <= oilNatKbpd * 1.02 + 0.05,
    `Year ${y}: sum(BPROD.o)=${bOilSum.toFixed(2)} > 102% of OIL*KO (${oilNatKbpd.toFixed(2)})`
  );
  const cOilSum = Object.values(COMPPROD).reduce((s, arr) => s + arrAt(arr, y), 0);
  assert(
    cOilSum <= ((OIL[y] || 0) * 0.995) / MT_KBPD + 0.01,
    `Year ${y}: sum(COMPPROD)=${cOilSum.toFixed(3)} > 99.5% of OIL (${OIL[y]})`
  );

  if (y >= 1882) {
    const gasNatMm3d = (GAS[y] || 0) * KG;
    const bGasSum = canonicalBasins.reduce((s, b) => s + arrAt(BPROD[b].g, y), 0);
    assert(
      bGasSum <= gasNatMm3d * 1.02 + 0.05,
      `Year ${y}: sum(BPROD.g)=${bGasSum.toFixed(2)} > 102% of GAS*KG (${gasNatMm3d.toFixed(2)})`
    );
    const cGasSum = Object.values(COMPPRODG).reduce((s, arr) => s + arrAt(arr, y), 0);
    assert(
      cGasSum <= ((GAS[y] || 0) * 0.995) / BCMD + 0.01,
      `Year ${y}: sum(COMPPRODG)=${cGasSum.toFixed(3)} > 99.5% of GAS (${GAS[y]})`
    );
  }

  // Check FPROD <= BPROD per basin
  for (const b of canonicalBasins) {
    const bOil = arrAt(BPROD[b].o, y);
    const bGas = arrAt(BPROD[b].g, y);
    const fOil = Object.keys(FIELD_BASIN)
      .filter((f) => FIELD_BASIN[f][0] === b && FIELD_BASIN[f][1] === "oil")
      .reduce((s, f) => s + arrAt(FPROD[f], y), 0);
    const fGas = Object.keys(FIELD_BASIN)
      .filter((f) => FIELD_BASIN[f][0] === b && FIELD_BASIN[f][1] === "gas")
      .reduce((s, f) => s + arrAt(FPROD[f], y), 0);
    assert(fOil <= bOil + 0.05, `Field oil (${fOil.toFixed(2)}) > basin (${bOil.toFixed(2)}) in ${b} @ ${y}`);
    assert(fGas <= bGas + 0.05, `Field gas (${fGas.toFixed(2)}) > basin (${bGas.toFixed(2)}) in ${b} @ ${y}`);
  }
}

// Check benchmark years aren't under-covered in modern era
for (const y of [1930, 1950, 1970, 1980, 1990, 2000, 2010, 2015, 2020, 2024, 2025, 2026]) {
  const oilNat = OIL[y] * KO;
  const gasNat = GAS[y] * KG;
  const bOil = canonicalBasins.reduce((s, b) => s + arrAt(BPROD[b].o, y), 0);
  const bGas = canonicalBasins.reduce((s, b) => s + arrAt(BPROD[b].g, y), 0);
  // OIL passou a incluir LGN (EI, barris); BPROD cobre só petróleo bruto e condensado, então o piso caiu de 85% para 70% (a diferença aparece como "outras").
  assert(bOil >= oilNat * 0.7, `Modern oil coverage too low at ${y}: ${bOil.toFixed(0)}/${oilNat.toFixed(0)}`);
  assert(bGas >= gasNat * 0.85, `Modern gas coverage too low at ${y}: ${bGas.toFixed(0)}/${gasNat.toFixed(0)}`);
}

// Recursive finite check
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
  COMPPROD: Object.fromEntries(Object.entries(COMPPROD).map(([k, arr]) => [k, arr.map(([y, v]) => [y, r1(v * MT_KBPD)])])),
  COMPPRODG: Object.fromEntries(Object.entries(COMPPRODG).map(([k, arr]) => [k, arr.map(([y, v]) => [y, r2(v * BCMD)])])),
  FLOW,
  TTOT,
  TRADE,
  TSRC
};

checkFinite(outStats);
fs.writeFileSync(OUT_PATH, JSON.stringify(outStats, null, 2), "utf8");

// Print benchmark reconciliation report
console.log("Wrote:", OUT_PATH, `(${(fs.statSync(OUT_PATH).size / 1024).toFixed(1)} KB)`);
console.log("Year | OIL kbpd | BPROD.o | % | GAS Mm3/d | BPROD.g | % | COMP Mt/OIL | COMPG bcm/GAS");
for (const y of [1860, 1885, 1900, 1930, 1950, 1970, 1985, 2000, 2008, 2015, 2020, 2024, 2025, 2026]) {
  const oilNat = (OIL[y] || 0) * KO;
  const gasNat = (GAS[y] || 0) * KG;
  const bOil = canonicalBasins.reduce((s, b) => s + arrAt(BPROD[b].o, y), 0);
  const bGas = canonicalBasins.reduce((s, b) => s + arrAt(BPROD[b].g, y), 0);
  const cOil = Object.values(COMPPROD).reduce((s, arr) => s + arrAt(arr, y), 0);
  const cGas = Object.values(COMPPRODG).reduce((s, arr) => s + arrAt(arr, y), 0);
  console.log(
    `${y} | ${oilNat.toFixed(1).padStart(8)} | ${bOil.toFixed(1).padStart(7)} | ${(oilNat ? (100 * bOil) / oilNat : 0).toFixed(1).padStart(5)}% | ${gasNat.toFixed(1).padStart(9)} | ${bGas.toFixed(1).padStart(7)} | ${(gasNat ? (100 * bGas) / gasNat : 0).toFixed(1).padStart(5)}% | ${cOil.toFixed(1)}/${(OIL[y] || 0).toFixed(1)} | ${cGas.toFixed(1)}/${(GAS[y] || 0).toFixed(1)}`
  );
}
