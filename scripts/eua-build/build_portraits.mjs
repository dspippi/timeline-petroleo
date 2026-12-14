#!/usr/bin/env node
// Baixa miniaturas de retratos dos presidentes dos Estados Unidos (1859–2026)
// via Wikipedia API (800 px) e gera public/atlas-eua/portraits.js.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const ATLAS_DIR = path.join(ROOT, "public/atlas-eua");
const PORTRAITS_DIR = path.join(ATLAS_DIR, "portraits");
const UA = "AtlasGeopoliticoEnergia/1.0 (https://www.timelinedopetroleo.com.br; contact@timelinedopetroleo.com.br)";
const FORCE = process.argv.includes("--force");

fs.mkdirSync(PORTRAITS_DIR, { recursive: true });

const LEADERS = [
  ["James Buchanan", "James_Buchanan"],
  ["Abraham Lincoln", "Abraham_Lincoln"],
  ["Andrew Johnson", "Andrew_Johnson"],
  ["Ulysses S. Grant", "Ulysses_S._Grant"],
  ["Rutherford B. Hayes", "Rutherford_B._Hayes"],
  ["James A. Garfield", "James_A._Garfield"],
  ["Chester A. Arthur", "Chester_A._Arthur"],
  ["Grover Cleveland", "Grover_Cleveland"],
  ["Benjamin Harrison", "Benjamin_Harrison"],
  ["William McKinley", "William_McKinley"],
  ["Theodore Roosevelt", "Theodore_Roosevelt"],
  ["William Howard Taft", "William_Howard_Taft"],
  ["Woodrow Wilson", "Woodrow_Wilson"],
  ["Warren G. Harding", "Warren_G._Harding"],
  ["Calvin Coolidge", "Calvin_Coolidge"],
  ["Herbert Hoover", "Herbert_Hoover"],
  ["Franklin D. Roosevelt", "Franklin_D._Roosevelt"],
  ["Harry S. Truman", "Harry_S._Truman"],
  ["Dwight D. Eisenhower", "Dwight_D._Eisenhower"],
  ["John F. Kennedy", "John_F._Kennedy"],
  ["Lyndon B. Johnson", "Lyndon_B._Johnson"],
  ["Richard Nixon", "Richard_Nixon"],
  ["Gerald Ford", "Gerald_Ford"],
  ["Jimmy Carter", "Jimmy_Carter"],
  ["Ronald Reagan", "Ronald_Reagan"],
  ["George H. W. Bush", "George_H._W._Bush"],
  ["Bill Clinton", "Bill_Clinton"],
  ["George W. Bush", "George_W._Bush"],
  ["Barack Obama", "Barack_Obama"],
  ["Donald Trump", "Donald_Trump"],
  ["Joe Biden", "Joe_Biden"],
];

const slugOf = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchWithRetry(url, asBuffer = false) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.status === 429 || res.status >= 500) {
      await sleep(1200 * (attempt + 1));
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return asBuffer ? Buffer.from(await res.arrayBuffer()) : res.json();
  }
  throw new Error(`Retries exhausted for ${url}`);
}

try {
  // Query Wikipedia in batches of 15
  for (let i = 0; i < LEADERS.length; i += 15) {
    const batch = LEADERS.slice(i, i + 15);
    const titles = batch.map(([, t]) => t).join("|");
    const api = `https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=800&redirects=1&format=json&titles=${encodeURIComponent(titles)}`;
    const data = await fetchWithRetry(api, false);
    const pages = Object.values(data?.query?.pages || {});
    const normMap = new Map();
    for (const r of data?.query?.normalized || []) normMap.set(r.from, r.to);
    for (const r of data?.query?.redirects || []) normMap.set(r.from, r.to);
    const resolveTitle = (t) => {
      let cur = t.replace(/_/g, " ");
      for (let k = 0; k < 5 && normMap.has(cur); k++) cur = normMap.get(cur);
      return cur;
    };
    const byTitle = new Map(pages.map((p) => [p.title, p]));

    for (const [leaderName, wikiTitle] of batch) {
      const slug = slugOf(leaderName);
      const outFile = path.join(PORTRAITS_DIR, `${slug}.jpg`);
      if (!FORCE && fs.existsSync(outFile) && fs.statSync(outFile).size > 1024) {
        continue;
      }
      const resolved = resolveTitle(wikiTitle);
      const page = byTitle.get(resolved) || byTitle.get(wikiTitle.replace(/_/g, " "));
      const thumb = page?.thumbnail?.source;
      if (!thumb || /\.svg/i.test(thumb)) {
        console.warn(`skip ${leaderName}: no usable thumbnail (${thumb || "none"})`);
        continue;
      }
      try {
        const buf = await fetchWithRetry(thumb, true);
        if (buf.length > 1024) {
          fs.writeFileSync(outFile, buf);
          console.log(`saved ${slug}.jpg (${(buf.length / 1024).toFixed(1)} KB)`);
        }
      } catch (err) {
        console.warn(`skip ${leaderName}: ${err.message}`);
      }
      await sleep(180);
    }
  }
} catch (err) {
  console.warn("Aviso ao consultar Wikipedia (mantendo retratos já em disco):", err.message);
}

// Re-verifica tudo que está realmente no disco (>1 KB) para nunca deixar referência quebrada
const portraitsObj = {};
const srcObj = {};
for (const [leaderName] of LEADERS) {
  const slug = slugOf(leaderName);
  const full = path.join(PORTRAITS_DIR, `${slug}.jpg`);
  if (fs.existsSync(full) && fs.statSync(full).size > 1024) {
    portraitsObj[leaderName] = `portraits/${slug}.jpg`;
    srcObj[leaderName] = "Wikimedia Commons";
  }
}

const outJs =
  `// Retratos dos presidentes dos Estados Unidos (Wikimedia Commons via Wikipedia)\n` +
  `const PORTRAITS = ${JSON.stringify(portraitsObj, null, 2)};\n` +
  `const PORTRAIT_SRC = ${JSON.stringify(srcObj, null, 2)};\n`;

fs.writeFileSync(path.join(ATLAS_DIR, "portraits.js"), outJs);
console.log(`portraits.js gerado com ${Object.keys(portraitsObj).length}/${LEADERS.length} retratos.`);
