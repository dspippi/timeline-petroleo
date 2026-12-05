#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve("b:/Google Drive/1-PROJETOS/Atlas Geopolítico da Energia/timeline-petroleo");
const ATLAS_DIR = path.join(ROOT, "public/atlas-brasil");
const PORTRAITS_DIR = path.join(ATLAS_DIR, "portraits");
const UA = "AtlasGeopoliticoEnergia/1.0 (https://www.timelinedopetroleo.com.br; contact@timelinedopetroleo.com.br)";

fs.mkdirSync(PORTRAITS_DIR, { recursive: true });

// 1. Read unique leaders from public/atlas-brasil/data.js
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ATLAS_DIR, "data.js"), "utf8").replace(/^(const|let)\s+/gm, "var "), ctx);
const uniqueLeaders = [...new Set(ctx.LEADERS.map((l) => l[0]))];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const norm = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const slugOf = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

async function fetchJson(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

// 2. Parse https://pt.wikipedia.org/wiki/Lista_de_presidentes_do_Brasil via MediaWiki API
console.log("Fetching Lista_de_presidentes_do_Brasil from pt.wikipedia.org...");
const parseRes = await fetchJson(
  "https://pt.wikipedia.org/w/api.php?action=parse&page=Lista_de_presidentes_do_Brasil&prop=text&format=json"
);
const html = parseRes?.parse?.text?.["*"] || "";
if (!html) throw new Error("Empty Wikipedia HTML response");

// Extract table rows <tr>...</tr> and pair president names/links with image URLs inside the row
const listImages = new Map(); // normalized text -> { src, file }
const trMatches = [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)];
for (const m of trMatches) {
  const row = m[1];
  const imgMatch = row.match(/<img\b[^>]*src="([^"]+)"[^>]*>/i);
  if (!imgMatch) continue;
  let src = imgMatch[1].replace(/&amp;/g, "&").split("?")[0];
  if (src.startsWith("//")) src = "https:" + src;
  // Normalize thumbnail width to 330px for crisp retina avatar display
  src = src.replace(/\/(\d+)px-([^/]+)$/, "/330px-$2");
  // Ignore tiny flag/coat-of-arms/icon SVGs
  if (/Bras[aã]o|Flag_of|Coat_of_arms|Padlock|Crystal|Ambox|\.svg/i.test(src)) continue;

  const textLinks = [...row.matchAll(/<a\b[^>]*title="([^"]+)"[^>]*>([^<]+)<\/a>/gi)]
    .map((a) => [a[1], a[2]])
    .flat();
  const plain = row.replace(/<[^>]+>/g, " ");
  const fileName = decodeURIComponent((src.split("/").pop() || "").replace(/^\d+px-/, ""));
  for (const cand of [...textLinks, plain]) {
    const nc = norm(cand);
    if (nc.length >= 4 && !listImages.has(nc)) {
      listImages.set(nc, { src, file: fileName });
    }
  }
  // Also store row plain text match helper
  listImages.set("__row__" + listImages.size, { src, file: fileName, plain: norm(plain) });
}

// Map canonical leader names -> Wikipedia lookup overrides & row matching aliases
const ALIASES = {
  "D. Pedro II": { wikiPage: "Pedro_II_do_Brasil", keys: ["pedro ii"] },
  "Wenceslau Braz": { wikiPage: "Venceslau_Brás", keys: ["venceslau bras", "wenceslau braz"] },
  "Artur Bernardes": { wikiPage: "Artur_Bernardes", keys: ["artur bernardes", "arthur bernardes"] },
  "Artur da Costa e Silva": { wikiPage: "Costa_e_Silva", keys: ["costa e silva", "artur da costa e silva"] },
  "Humberto Castelo Branco": { wikiPage: "Humberto_Castelo_Branco", keys: ["castelo branco", "castello branco"] },
  "Junta Militar": { wikiPage: "Junta_militar_brasileira_de_1969", keys: ["junta governativa provisoria de 1969", "junta militar de 1969", "junta militar"] },
  "Itamar Franco": { wikiPage: "Itamar_Franco", keys: ["itamar franco"] },
  "Fernando Henrique Cardoso": { wikiPage: "Fernando_Henrique_Cardoso", keys: ["fernando henrique cardoso"] },
  "Luiz Inácio Lula da Silva": { wikiPage: "Luiz_Inácio_Lula_da_Silva", keys: ["luiz inacio lula da silva", "lula"] },
  "Eurico Gaspar Dutra": { wikiPage: "Eurico_Gaspar_Dutra", keys: ["eurico gaspar dutra"] },
  "Emílio Garrastazu Médici": { wikiPage: "Emílio_Garrastazu_Médici", keys: ["emilio garrastazu medici"] },
  "Café Filho": { wikiPage: "Café_Filho", keys: ["cafe filho", "joao cafe filho"] },
  "Ranieri Mazzilli": { wikiPage: "Ranieri_Mazzilli", keys: ["ranieri mazzilli", "pascoal ranieri mazzilli"] },
  "Hermes da Fonseca": { wikiPage: "Hermes_da_Fonseca", keys: ["hermes da fonseca"] },
  "Prudente de Morais": { wikiPage: "Prudente_de_Morais", keys: ["prudente de morais"] },
  "Campos Sales": { wikiPage: "Campos_Sales", keys: ["campos sales"] },
  "Rodrigues Alves": { wikiPage: "Rodrigues_Alves", keys: ["rodrigues alves"] },
  "Afonso Pena": { wikiPage: "Afonso_Pena", keys: ["afonso pena"] },
  "Nilo Peçanha": { wikiPage: "Nilo_Peçanha", keys: ["nilo pecanha"] },
  "Delfim Moreira": { wikiPage: "Delfim_Moreira", keys: ["delfim moreira"] },
  "Epitácio Pessoa": { wikiPage: "Epitácio_Pessoa", keys: ["epitacio pessoa"] },
  "Washington Luís": { wikiPage: "Washington_Luís", keys: ["washington luis"] },
  "Getúlio Vargas": { wikiPage: "Getúlio_Vargas", keys: ["getulio vargas"] },
  "José Linhares": { wikiPage: "José_Linhares", keys: ["jose linhares"] },
  "Nereu Ramos": { wikiPage: "Nereu_Ramos", keys: ["nereu ramos"] },
  "Juscelino Kubitschek": { wikiPage: "Juscelino_Kubitschek", keys: ["juscelino kubitschek"] },
  "Jânio Quadros": { wikiPage: "Jânio_Quadros", keys: ["janio quadros"] },
  "João Goulart": { wikiPage: "João_Goulart", keys: ["joao goulart"] },
  "Ernesto Geisel": { wikiPage: "Ernesto_Geisel", keys: ["ernesto geisel"] },
  "João Figueiredo": { wikiPage: "João_Figueiredo", keys: ["joao figueiredo"] },
  "José Sarney": { wikiPage: "José_Sarney", keys: ["jose sarney"] },
  "Fernando Collor": { wikiPage: "Fernando_Collor", keys: ["fernando collor"] },
  "Dilma Rousseff": { wikiPage: "Dilma_Rousseff", keys: ["dilma rousseff"] },
  "Michel Temer": { wikiPage: "Michel_Temer", keys: ["michel temer"] },
  "Jair Bolsonaro": { wikiPage: "Jair_Bolsonaro", keys: ["jair bolsonaro"] },
  "Deodoro da Fonseca": { wikiPage: "Deodoro_da_Fonseca", keys: ["deodoro da fonseca"] },
  "Floriano Peixoto": { wikiPage: "Floriano_Peixoto", keys: ["floriano peixoto"] },
};

function findFromList(leader) {
  const keys = [norm(leader), ...(ALIASES[leader]?.keys || [])];
  for (const k of keys) {
    if (listImages.has(k)) return listImages.get(k);
  }
  for (const [k, val] of listImages.entries()) {
    if (!k.startsWith("__row__")) continue;
    for (const key of keys) {
      if (val.plain.includes(key)) return { src: val.src, file: val.file };
    }
  }
  return null;
}

async function fetchPageImage(wikiPage) {
  const url = `https://pt.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(wikiPage)}&prop=pageimages&pithumbsize=330&format=json`;
  const data = await fetchJson(url);
  const pages = Object.values(data?.query?.pages || {});
  const th = pages[0]?.thumbnail?.source;
  if (!th) return null;
  const file = decodeURIComponent((th.split("/").pop() || "").replace(/^\d+px-/, ""));
  return { src: th, file };
}

async function downloadImage(src, slug) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(src, { headers: { "User-Agent": UA, Referer: "https://pt.wikipedia.org/" } });
    if (res.status === 429 || res.status >= 500) {
      await sleep(1200 * (attempt + 1));
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status} downloading ${src}`);
    const ct = res.headers.get("content-type") || "image/jpeg";
    const ext = ct.includes("png") ? "png" : ct.includes("webp") ? "webp" : "jpg";
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 400) throw new Error(`Suspiciously small image (${buf.length} bytes) for ${src}`);
    const filename = `${slug}.${ext}`;
    fs.writeFileSync(path.join(PORTRAITS_DIR, filename), buf);
    return filename;
  }
  throw new Error(`Failed after retries: ${src}`);
}

const PORTRAITS = {};
const PORTRAIT_SRC = {};
const missing = [];

for (const leader of uniqueLeaders) {
  let info = findFromList(leader);
  if (!info && ALIASES[leader]?.wikiPage) {
    info = await fetchPageImage(ALIASES[leader].wikiPage);
    await sleep(150);
  }
  if (!info) {
    missing.push(leader);
    continue;
  }
  const slug = slugOf(leader);
  try {
    const fn = await downloadImage(info.src, slug);
    PORTRAITS[leader] = `portraits/${fn}`;
    PORTRAIT_SRC[leader] = `Wikipédia / Wikimedia Commons (${info.file})`;
    console.log(`OK ${leader} -> portraits/${fn}`);
  } catch (err) {
    // Fallback to pageimage if table thumb failed
    if (ALIASES[leader]?.wikiPage) {
      try {
        const fb = await fetchPageImage(ALIASES[leader].wikiPage);
        if (fb) {
          const fn = await downloadImage(fb.src, slug);
          PORTRAITS[leader] = `portraits/${fn}`;
          PORTRAIT_SRC[leader] = `Wikipédia / Wikimedia Commons (${fb.file})`;
          console.log(`OK (fallback) ${leader} -> portraits/${fn}`);
          await sleep(180);
          continue;
        }
      } catch (_) {}
    }
    console.warn(`MISS ${leader}: ${err.message}`);
    missing.push(leader);
  }
  await sleep(180);
}

const outJs = [
  "// Retratos dos governantes do Brasil (miniaturas extraídas de https://pt.wikipedia.org/wiki/Lista_de_presidentes_do_Brasil)",
  `const PORTRAITS = ${JSON.stringify(PORTRAITS, null, 2)};`,
  `const PORTRAIT_SRC = ${JSON.stringify(PORTRAIT_SRC, null, 2)};`,
  "",
].join("\n");

fs.writeFileSync(path.join(ATLAS_DIR, "portraits.js"), outJs, "utf8");
console.log(`\nSaved portraits.js: ${Object.keys(PORTRAITS).length}/${uniqueLeaders.length} leaders covered.`);
if (missing.length) console.log("Missing:", missing.join(", "));
