import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = process.cwd();
const PUB = path.join(ROOT, "public");
let errors = 0;

function pass(msg) {
  console.log("PASS:", msg);
}
function fail(msg) {
  console.error("FAIL:", msg);
  errors++;
}

// 1. Check JS syntax across shared, desktop, and mobile bundles
const jsFiles = [
  "atlas-shared/flags.js",
  "atlas-shared/interface2.js",
  "atlas-shared/chart_style.js",
  "atlas-shared/ml_fonts.js",
  "atlas-shared/topo_map.js",
  "atlas-shared/mobile-core.js",
  "atlas-brasil/data.js",
  "atlas-brasil/capitulos.js",
  "atlas-brasil/fotos.js",
  "atlas-brasil/quadros.js",
  "atlas-brasil/portraits.js",
  "atlas-brasil/petrobras_presidents.js",
  "atlas-brasil/ml.js",
  "atlas-brasil/boas_vindas.js",
  "atlas-brasil/fluxos.js",
  "atlas-brasil/modo_simples.js",
  "atlas-russia/data.js",
  "atlas-russia/capitulos.js",
  "atlas-russia/fotos.js",
  "atlas-russia/quadros.js",
  "atlas-russia/portraits.js",
  "atlas-russia/ml.js",
  "atlas-russia/boas_vindas.js",
  "atlas-russia/fluxos.js",
  "atlas-russia/modo_simples.js",
  "atlas-oriente-medio/data.js",
  "atlas-oriente-medio/capitulos.js",
  "atlas-oriente-medio/fotos.js",
  "atlas-oriente-medio/foco.js",
  "atlas-oriente-medio/fluxos.js",
  "atlas-oriente-medio/fontes.js",
  "atlas-oriente-medio/portraits.js",
  "atlas-oriente-medio/ml.js",
  "atlas-oriente-medio/boas_vindas.js",
  "atlas-oriente-medio/modo_simples.js",
  "atlas-eua/data.js",
  "atlas-eua/capitulos.js",
  "atlas-eua/fotos.js",
  "atlas-eua/quadros.js",
  "atlas-eua/portraits.js",
  "atlas-eua/ml.js",
  "atlas-eua/boas_vindas.js",
  "atlas-eua/fluxos.js",
  "atlas-eua/modo_simples.js",
  "atlas-mundo/data.js",
  "atlas-mundo/subbacias.js",
  "atlas-mundo/ml.js",
  "atlas-geografico/geo_data.js",
  "atlas-geografico/hidro_data.js",
  "atlas-geografico/tim_marshall.js",
  "atlas-geografico/estudo_paradas.js",
  "atlas-geografico/camadas.js",
  "atlas-geografico/esquemas.js",
  "atlas-geografico/clima.js",
  "atlas-geografico/lugar.js",
  "atlas-geografico/ml.js",
  "atlas-brasil-mobile/m.js",
  "atlas-russia-mobile/m.js",
  "atlas-oriente-medio-mobile/m.js",
  "atlas-eua-mobile/m.js",
];

for (const rel of jsFiles) {
  const full = path.join(PUB, rel);
  if (!fs.existsSync(full)) {
    fail("Missing JS file: " + rel);
    continue;
  }
  try {
    new vm.Script(fs.readFileSync(full, "utf8"), { filename: rel });
  } catch (e) {
    fail(`JS syntax error in ${rel}: ${e.message}`);
  }
}
pass(`Checked syntax of ${jsFiles.length} JS files`);

// 2. Check HTML inline scripts & collect /atlas-shared/ references
const htmlFiles = [
  "atlas-brasil/index.html",
  "atlas-brasil/dados.html",
  "atlas-russia/index.html",
  "atlas-russia/dados.html",
  "atlas-oriente-medio/index.html",
  "atlas-oriente-medio/dados.html",
  "atlas-eua/index.html",
  "atlas-eua/dados.html",
  "atlas-mundo/index.html",
  "atlas-geografico/index.html",
  "atlas-brasil-mobile/index.html",
  "atlas-russia-mobile/index.html",
  "atlas-oriente-medio-mobile/index.html",
  "atlas-eua-mobile/index.html",
];

const sharedRefs = new Set();
for (const rel of htmlFiles) {
  const full = path.join(PUB, rel);
  if (!fs.existsSync(full)) {
    fail("Missing HTML file: " + rel);
    continue;
  }
  const html = fs.readFileSync(full, "utf8");
  const scriptRe = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  let idx = 0;
  while ((m = scriptRe.exec(html)) !== null) {
    idx++;
    const code = m[1].trim();
    if (!code) continue;
    try {
      new vm.Script(code, { filename: `${rel}#script${idx}` });
    } catch (e) {
      fail(`Inline script syntax error in ${rel}#${idx}: ${e.message}`);
    }
  }
  const refRe = /\/atlas-shared\/([a-zA-Z0-9_.\-/]+)/g;
  while ((m = refRe.exec(html)) !== null) {
    if (!m[1].endsWith("/")) sharedRefs.add(m[1].split("?")[0]);
  }
}
for (const rel of jsFiles) {
  const full = path.join(PUB, rel);
  if (!fs.existsSync(full)) continue;
  const src = fs.readFileSync(full, "utf8");
  const refRe = /\/atlas-shared\/([a-zA-Z0-9_.\-/]+\.[a-zA-Z0-9]+)/g;
  let m;
  while ((m = refRe.exec(src)) !== null) sharedRefs.add(m[1]);
}
for (const sref of sharedRefs) {
  const full = path.join(PUB, "atlas-shared", sref);
  if (!fs.existsSync(full)) fail("Missing /atlas-shared/ asset: " + sref);
}
pass(`Verified ${htmlFiles.length} HTML files and ${sharedRefs.size} shared asset references`);

// 3. No cross-imports between country folders
const crossChecks = [
  ["atlas-brasil", /(?:\.\.\/|\/)atlas-(?:russia|oriente-medio|eua)\//g],
  ["atlas-brasil-mobile", /(?:\.\.\/|\/)atlas-(?:russia|oriente-medio|eua)\//g],
  ["atlas-russia", /(?:\.\.\/|\/)atlas-(?:brasil|oriente-medio|eua)\//g],
  ["atlas-russia-mobile", /(?:\.\.\/|\/)atlas-(?:brasil|oriente-medio|eua)\//g],
  ["atlas-oriente-medio", /(?:\.\.\/|\/)atlas-(?:brasil|russia|eua)\//g],
  ["atlas-oriente-medio-mobile", /(?:\.\.\/|\/)atlas-(?:brasil|russia|eua)\//g],
  ["atlas-eua", /(?:\.\.\/|\/)atlas-(?:brasil|russia|oriente-medio)\//g],
  ["atlas-eua-mobile", /(?:\.\.\/|\/)atlas-(?:brasil|russia|oriente-medio)\//g],
];
for (const [folder, badRe] of crossChecks) {
  const dir = path.join(PUB, folder);
  if (!fs.existsSync(dir)) continue;
  for (const fn of fs.readdirSync(dir)) {
    if (!/\.(html|js|css)$/.test(fn)) continue;
    const txt = fs.readFileSync(path.join(dir, fn), "utf8");
    const m = txt.match(badRe);
    if (m) fail(`Cross-import found in ${folder}/${fn}: ${m[0]}`);
  }
}
// atlas-mundo engine files (index.html, ml.js, tema.css) must not cross-import country JS/HTML/CSS
{
  const dir = path.join(PUB, "atlas-mundo");
  const badRe = /(?:\.\.\/|\/)atlas-(?:brasil|russia|oriente-medio|eua)\//g;
  for (const fn of ["index.html", "ml.js", "tema.css"]) {
    const fp = path.join(dir, fn);
    if (!fs.existsSync(fp)) continue;
    const m = fs.readFileSync(fp, "utf8").match(badRe);
    if (m) fail(`Cross-import found in atlas-mundo/${fn}: ${m[0]}`);
  }
}
pass("Verified zero cross-imports between country atlas folders");

// 4. Load FLAG_MAP and verify all flag SVGs exist
const flagCtx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(PUB, "atlas-shared/flags.js"), "utf8"), flagCtx);
const FLAG_MAP = flagCtx.window.FLAG_MAP || {};
let missingFlagSvgs = 0;
for (const [countryName, code] of Object.entries(FLAG_MAP)) {
  const svgPath = path.join(PUB, "atlas-shared/flags", `${code}.svg`);
  if (!fs.existsSync(svgPath)) {
    fail(`Missing SVG for FLAG_MAP["${countryName}"] -> ${code}.svg`);
    missingFlagSvgs++;
  }
}
if (!missingFlagSvgs) pass(`Verified ${Object.keys(FLAG_MAP).length} FLAG_MAP entries map to existing SVGs`);

// 5. Country dataset integrity: highlights, fotos, quadros, portraits, flags
for (const country of ["atlas-brasil", "atlas-russia", "atlas-oriente-medio", "atlas-eua"]) {
  const dir = path.join(PUB, country);
  const ctx = { window: {}, location: { search: "" }, URLSearchParams };
  const load = (f) => {
    const p = path.join(dir, f);
    if (fs.existsSync(p)) {
      vm.runInNewContext(fs.readFileSync(p, "utf8"), ctx, { filename: `${country}/${f}` });
    }
  };
  load("data.js");
  load("capitulos.js");
  load("quadros.js");
  load("fotos.js");
  load("portraits.js");
  load("petrobras_presidents.js");
  vm.runInNewContext(
    `;this.__A={
      FIELDS:typeof FIELDS!=="undefined"?FIELDS:[],
      PIPES:typeof PIPES!=="undefined"?PIPES:[],
      HUBS:typeof HUBS!=="undefined"?HUBS:[],
      SEA:typeof SEA!=="undefined"?SEA:[],
      LNG:typeof LNG!=="undefined"?LNG:[],
      BASINS:typeof BASINS!=="undefined"?BASINS:[],
      TRAILS:typeof TRAILS!=="undefined"?TRAILS:[],
      TRADE:typeof TRADE!=="undefined"?TRADE:[],
      FOTOS:window.FOTOS||{},
      PORTRAITS:typeof PORTRAITS!=="undefined"?PORTRAITS:{},
      PETRO_LEADERS:typeof PETRO_LEADERS!=="undefined"?PETRO_LEADERS:[]
    };`,
    ctx
  );
  const A = ctx.__A;
  const sets = {
    f: new Set(A.FIELDS.map((d) => d.n)),
    p: new Set(A.PIPES.map((d) => d.n)),
    h: new Set(A.HUBS.map((d) => d.n)),
    s: new Set(A.SEA.map((d) => d.n)),
    l: new Set(A.LNG.map((d) => d.n)),
    b: new Set(A.BASINS.map((d) => d.n)),
  };

  const stopKeys = new Set();
  for (const T of A.TRAILS) {
    for (const st of T.s) {
      const k = `${T.id}:${st.t}`;
      stopKeys.add(k);
      if (!A.FOTOS[k]) fail(`${country}: missing photo in fotos.js for "${k}"`);
      if (st.q) {
        const [W, S, E, N] = st.q;
        if (!(W < E && S < N && S >= -90 && N <= 90)) {
          fail(`${country}: invalid quadros bbox on "${k}": [${st.q}]`);
        }
      } else if (country !== "atlas-oriente-medio") {
        fail(`${country}: missing quadros.js bbox on "${k}"`);
      }
      const hl = st.hl || {};
      for (const [kind, set] of Object.entries(sets)) {
        for (const name of hl[kind] || []) {
          if (!set.has(name)) fail(`${country}: broken hl.${kind}="${name}" in "${k}"`);
        }
      }
    }
  }

  for (const [fk, F] of Object.entries(A.FOTOS)) {
    if (!stopKeys.has(fk)) fail(`${country}: orphaned FOTOS key "${fk}"`);
    if (F.f && !/^https?:/.test(F.f)) {
      const localPath = F.f.startsWith("/") ? path.join(PUB, F.f.slice(1)) : path.join(dir, F.f);
      if (!fs.existsSync(localPath)) fail(`${country}: broken local photo ${F.f} for "${fk}"`);
    }
  }

  for (const [leader, relPath] of Object.entries(A.PORTRAITS)) {
    if (relPath && !fs.existsSync(path.join(dir, relPath))) {
      fail(`${country}: missing portrait "${relPath}" for ${leader}`);
    }
  }
  for (const row of A.PETRO_LEADERS) {
    if (row[3] && row[3].includes("/") && !fs.existsSync(path.join(dir, row[3]))) {
      fail(`${country}: missing Petrobras portrait "${row[3]}" for ${row[0]}`);
    }
  }

  // De 1995 em diante os parceiros vêm do BACI/EI (scripts/ingest/baci) e nem todos têm bandeira; a exigência vale para as séries feitas à mão.
  for (const row of A.TRADE) {
    if (row.y >= 1995) continue;
    for (const key of ["oe", "ge", "oi", "gi"]) {
      for (const name of Object.keys(row[key] || {})) {
        const clean = name.replace(/\s*\(.*\)\s*$/, "").trim();
        if (!FLAG_MAP[name] && !FLAG_MAP[clean] && !/Outros|Ásia|Europa|Oriente|América|Caribe|África|Oceania/i.test(clean)) {
          fail(`${country}: TRADE country "${name}" missing from FLAG_MAP`);
        }
      }
    }
  }

  pass(`${country}: ${stopKeys.size} stops, ${Object.keys(A.FOTOS).length} fotos, all highlights & assets valid`);
}

// 6. Oriente Médio fronteiras.json round-trip decode & topojson.merge verification
const topoClientCode = fs.readFileSync(path.join(PUB, "atlas-shared/vendor/topojson-client.min.js"), "utf8");
const topoCtx = { window: {} };
vm.runInNewContext(topoClientCode, topoCtx);
const topojson = topoCtx.topojson;

const FR = JSON.parse(fs.readFileSync(path.join(PUB, "atlas-oriente-medio/fronteiras.json"), "utf8"));
if (FR.st && FR.st.length > 1 && FR.st[1].d !== undefined) {
  const m = new Map();
  FR.st[0].g.forEach((g, k) => m.set(g, FR.st[0].o[k]));
  for (let i = 1; i < FR.st.length; i++) {
    const s = FR.st[i];
    if (s.r) for (const g of s.r) m.delete(g);
    for (const [g, o] of s.d || []) m.set(g, o);
    s.g = [...m.keys()];
    s.o = [...m.values()];
  }
}
const T = FR.topo;
const G = T.objects.p.geometries;
for (const idx of [0, Math.floor(FR.st.length / 2), FR.st.length - 1]) {
  const e = FR.st[idx];
  if (!e || !Array.isArray(e.g) || !Array.isArray(e.o) || e.g.length !== e.o.length || e.g.length === 0) {
    fail(`fronteiras.json snapshot #${idx} invalid after decode`);
    continue;
  }
  const owner0 = e.o[0];
  const geoms = e.g.map((gi, i) => ({ type: G[gi].type, arcs: G[gi].arcs, o: e.o[i] })).filter((x) => x.o === owner0);
  const merged = topojson.merge(T, geoms);
  if (!merged || !merged.coordinates || !merged.coordinates.length) {
    fail(`fronteiras.json topojson.merge produced empty geometry at snapshot #${idx}`);
  }
}
pass(`fronteiras.json verified (${FR.st.length} snapshots decoded, topojson.merge valid)`);

if (errors > 0) {
  console.error(`\nAtlas integrity check failed with ${errors} error(s).`);
  process.exit(1);
}
console.log("\nAll atlas integrity checks passed!");
