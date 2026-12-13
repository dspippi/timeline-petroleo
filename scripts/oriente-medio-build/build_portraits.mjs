#!/usr/bin/env node
// Baixa miniaturas de retratos dos governantes do Oriente Médio (Wikipedia / Wikimedia Commons)
// e gera public/atlas-oriente-medio/portraits.js.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const ATLAS_DIR = path.join(ROOT, "public/atlas-oriente-medio");
const PORTRAITS_DIR = path.join(ATLAS_DIR, "portraits");
const UA = "AtlasGeopoliticoEnergia/1.0 (https://www.timelinedopetroleo.com.br; contact@timelinedopetroleo.com.br)";

fs.mkdirSync(PORTRAITS_DIR, { recursive: true });

const LEADERS = [
  ["Abdulaziz (Ibn Saud)", "Ibn_Saud"],
  ["Saud", "Saud_of_Saudi_Arabia"],
  ["Faisal", "Faisal_of_Saudi_Arabia"],
  ["Khalid", "Khalid_of_Saudi_Arabia"],
  ["Fahd", "Fahd_of_Saudi_Arabia"],
  ["Abdullah", "Abdullah_of_Saudi_Arabia"],
  ["Salman / MBS", "Salman_of_Saudi_Arabia"],
  ["Reza Xá", "Reza_Shah"],
  ["Mohammad Reza Xá", "Mohammad_Reza_Pahlavi"],
  ["Khomeini", "Ruhollah_Khomeini"],
  ["Khamenei", "Ali_Khamenei"],
  ["Qasim", "Abd_al-Karim_Qasim"],
  ["al-Bakr", "Ahmed_Hassan_al-Bakr"],
  ["Saddam Hussein", "Saddam_Hussein"],
  ["Abdullah III", "Abdullah_Al-Salim_Al-Sabah"],
  ["Sabah III", "Sabah_Al-Salim_Al-Sabah"],
  ["Jaber III", "Jaber_Al-Ahmad_Al-Sabah"],
  ["Sabah IV", "Sabah_Al-Ahmad_Al-Jaber_Al-Sabah"],
  ["Nawaf / Meshal", "Mishal_Al-Ahmad_Al-Jaber_Al-Sabah"],
  ["Zayed", "Zayed_bin_Sultan_Al_Nahyan"],
  ["Khalifa", "Khalifa_bin_Zayed_Al_Nahyan"],
  ["Mohamed bin Zayed", "Mohamed_bin_Zayed_Al_Nahyan"],
  ["Ahmad bin Ali", "Ahmad_bin_Ali_Al_Thani"],
  ["Khalifa bin Hamad", "Khalifa_bin_Hamad_Al_Thani"],
  ["Hamad bin Khalifa", "Hamad_bin_Khalifa_Al_Thani"],
  ["Tamim", "Tamim_bin_Hamad_Al_Thani"],
  ["Qaboos", "Qaboos_bin_Said"],
  ["Haitham", "Haitham_bin_Tariq"],
  ["Isa bin Salman", "Isa_bin_Salman_Al_Khalifa"],
  ["Hamad", "Hamad_bin_Isa_Al_Khalifa"],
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

const found = new Map(); // leaderName -> { relPath, srcLabel }

try {
  // Query Wikipedia in batches of 15
  for (let i = 0; i < LEADERS.length; i += 15) {
    const batch = LEADERS.slice(i, i + 15);
    const titles = batch.map(([, t]) => t).join("|");
    const api = `https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=330&redirects=1&format=json&titles=${encodeURIComponent(titles)}`;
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
      if (fs.existsSync(outFile) && fs.statSync(outFile).size > 1024) {
        found.set(leaderName, { rel: `portraits/${slug}.jpg`, src: "Wikimedia Commons" });
        continue;
      }
      const resolved = resolveTitle(wikiTitle);
      const page = byTitle.get(resolved) || byTitle.get(wikiTitle.replace(/_/g, " "));
      const thumb = page?.thumbnail?.source;
      if (!thumb || /\.svg/i.test(thumb)) continue;
      try {
        const buf = await fetchWithRetry(thumb, true);
        if (buf.length > 1024) {
          fs.writeFileSync(outFile, buf);
          found.set(leaderName, { rel: `portraits/${slug}.jpg`, src: "Wikimedia Commons" });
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
  `// Retratos dos governantes do Golfo Pérsico (Wikimedia Commons via Wikipedia)\n` +
  `const PORTRAITS = ${JSON.stringify(portraitsObj, null, 2)};\n` +
  `const PORTRAIT_SRC = ${JSON.stringify(srcObj, null, 2)};\n`;

fs.writeFileSync(path.join(ATLAS_DIR, "portraits.js"), outJs);
console.log(`portraits.js gerado com ${Object.keys(portraitsObj).length} retratos.`);
