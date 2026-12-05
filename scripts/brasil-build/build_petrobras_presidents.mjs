#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve("b:/Google Drive/1-PROJETOS/Atlas Geopolítico da Energia/timeline-petroleo");
const ATLAS_DIR = path.join(ROOT, "public/atlas-brasil");
const PORTRAITS_DIR = path.join(ATLAS_DIR, "portraits");
const UA = "AtlasGeopoliticoEnergia/1.0 (https://www.timelinedopetroleo.com.br; contact@timelinedopetroleo.com.br)";

fs.mkdirSync(PORTRAITS_DIR, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const slugOf = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const PLACEHOLDER_RE = /Sin_foto|Sem_imagem|No_image|Replace_this|Placeholder|Nophoto|Blank|Missing|Avatar|Silhouette|Defaut|Default|\.svg$/i;

const MONTHS = {
  janeiro: 0,
  fevereiro: 1,
  marco: 2,
  abril: 3,
  maio: 4,
  junho: 5,
  julho: 6,
  agosto: 7,
  setembro: 8,
  outubro: 9,
  novembro: 10,
  dezembro: 11,
};

function cleanHtmlText(html) {
  return String(html || "")
    .replace(/<sup\b[^>]*>[\s\S]*?<\/sup>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, " ")
    .trim();
}

function parsePtDate(text, isEnd = false) {
  const clean = String(text || "")
    .replace(/\[[^\]]*\]/g, "")
    .trim();
  if (!clean || clean === "—" || clean === "-" || /atual|presente/i.test(clean)) {
    return isEnd ? 2028 : null;
  }
  const m = clean
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .match(/(\d{1,2})\s*(?:o|º)?\s*de\s+([a-z]+)\s+de\s+(\d{4})/);
  if (!m) return null;
  const day = parseInt(m[1], 10);
  const monthIdx = MONTHS[m[2]];
  const year = parseInt(m[3], 10);
  if (!Number.isFinite(day) || monthIdx === undefined || !Number.isFinite(year)) return null;
  const val = year + (monthIdx + (day - 1) / 31) / 12;
  return Math.round(val * 1000) / 1000;
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function fetchPageImage(wikiPage) {
  if (!wikiPage) return null;
  const url = `https://pt.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(decodeURIComponent(wikiPage))}&prop=pageimages&pithumbsize=330&format=json`;
  const data = await fetchJson(url);
  const pages = Object.values(data?.query?.pages || {});
  const th = pages[0]?.thumbnail?.source;
  if (!th) return null;
  const src = th.replace(/&amp;/g, "&").split("?")[0];
  const file = decodeURIComponent((src.split("/").pop() || "").replace(/^\d+px-/, ""));
  if (PLACEHOLDER_RE.test(file) || PLACEHOLDER_RE.test(src)) return null;
  return { src, origSrc: src, file };
}

async function downloadImage(cand, slug) {
  const urls = [];
  if (cand.src) urls.push(cand.src);
  if (cand.src && /\/330px-([^/]+)$/.test(cand.src)) {
    urls.push(cand.src.replace(/\/330px-([^/]+)$/, "/250px-$1"));
  }
  if (cand.origSrc && cand.origSrc !== cand.src) urls.push(cand.origSrc);

  let lastErr = null;
  for (const url of urls) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch(url, { headers: { "User-Agent": UA, Referer: "https://pt.wikipedia.org/" } });
        if (res.status === 429 || res.status >= 500) {
          await sleep(1200 * (attempt + 1));
          continue;
        }
        if (!res.ok) {
          lastErr = new Error(`HTTP ${res.status} downloading ${url}`);
          break;
        }
        const ct = res.headers.get("content-type") || "image/jpeg";
        const ext = ct.includes("png") ? "png" : ct.includes("webp") ? "webp" : "jpg";
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length < 400) {
          lastErr = new Error(`Suspiciously small image (${buf.length} bytes) for ${url}`);
          break;
        }
        const filename = `pb-${slug}.${ext}`;
        fs.writeFileSync(path.join(PORTRAITS_DIR, filename), buf);
        return filename;
      } catch (err) {
        lastErr = err;
        await sleep(800 * (attempt + 1));
      }
    }
  }
  throw lastErr || new Error("No image URL succeeded");
}

console.log("Fetching Lista_de_presidentes_da_Petrobras from pt.wikipedia.org...");
const parseRes = await fetchJson(
  "https://pt.wikipedia.org/w/api.php?action=parse&page=Lista_de_presidentes_da_Petrobras&prop=text&format=json"
);
const html = parseRes?.parse?.text?.["*"] || "";
if (!html) throw new Error("Empty Wikipedia HTML response");

const tables = (html.match(/<table[\s\S]*?<\/table>/gi) || []).slice(0, 3);
if (tables.length < 3) throw new Error(`Expected at least 3 tables, got ${tables.length}`);

const records = [];

for (const table of tables) {
  const rows = table.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi) || [];
  for (let ri = 1; ri < rows.length; ri++) {
    const cellMatches = [...rows[ri].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)];
    if (!cellMatches.length) continue;
    const cells = cellMatches.map((m) => m[1]);
    const texts = cells.map(cleanHtmlText);

    // Continuation row (due to rowspan when Petrobras president spans multiple Brazil presidents):
    // 3 cells: [Início, Fim, Presidente do Brasil]
    if (cells.length === 3 && parsePtDate(texts[0], false) !== null) {
      const prev = records[records.length - 1];
      if (!prev) continue;
      const extEnd = parsePtDate(texts[1], true);
      if (extEnd !== null && extEnd > prev.yEnd) {
        prev.yEnd = extEnd;
      }
      continue;
    }

    if (cells.length < 5) continue;

    // Columns: 0=Nº, 1=Foto, 2=Nome, 3=Início, 4=Fim, 5=Presidente do Brasil
    const rawName = texts[2];
    if (!rawName) continue;

    let note = "";
    let name = rawName;
    const noteMatch = rawName.match(/\((interin[oa])\)/i);
    if (noteMatch) {
      note = noteMatch[1].toLowerCase();
      name = rawName.replace(/\s*\(interin[oa]\)\s*/gi, " ").trim();
    }

    const yStart = parsePtDate(texts[3], false);
    const yEnd = parsePtDate(texts[4], true);
    if (yStart === null || yEnd === null) {
      console.warn(`Skipping row with unparsed dates: ${rawName} (${texts[3]} -> ${texts[4]})`);
      continue;
    }

    const imgMatch = cells[1].match(/<img\b[^>]*src="([^"]+)"/i);
    let tableImg = null;
    if (imgMatch) {
      let origSrc = imgMatch[1].replace(/&amp;/g, "&").split("?")[0];
      if (origSrc.startsWith("//")) origSrc = "https:" + origSrc;
      const fname = decodeURIComponent((origSrc.split("/").pop() || "").replace(/^\d+px-/, ""));
      if (!PLACEHOLDER_RE.test(fname) && !PLACEHOLDER_RE.test(origSrc)) {
        let src = origSrc;
        if (/lossy-page1-\d+px-/i.test(origSrc)) {
          src = origSrc.replace(/lossy-page1-\d+px-/i, "lossy-page1-330px-");
        } else {
          src = origSrc.replace(/\/(\d+)px-([^/]+)$/, "/330px-$2");
        }
        tableImg = { src, origSrc, file: fname };
      }
    }

    const hrefMatch = cells[2].match(/<a\b[^>]*href="\/wiki\/([^"#]+)"/i);
    const wikiPage = hrefMatch ? hrefMatch[1] : null;

    records.push({
      name,
      yStart,
      yEnd,
      note,
      tableImg,
      wikiPage,
    });
  }
}

console.log(`Parsed ${records.length} Petrobras presidential terms.`);
if (records.length < 35) {
  throw new Error(`Expected >= 35 Petrobras presidents, parsed ${records.length}`);
}

const PETRO_PORTRAITS = {};
const PETRO_PORTRAIT_SRC = {};
const downloadedSlugs = new Map();
const missingPhotos = [];

for (const rec of records) {
  if (PETRO_PORTRAITS[rec.name]) continue;

  let cand = rec.tableImg;
  if (!cand && rec.wikiPage) {
    try {
      cand = await fetchPageImage(rec.wikiPage);
      await sleep(150);
    } catch (err) {
      console.warn(`pageimage lookup failed for ${rec.name}: ${err.message}`);
    }
  }

  if (!cand) {
    missingPhotos.push(rec.name);
    continue;
  }

  const slug = slugOf(rec.name);
  if (downloadedSlugs.has(slug)) {
    PETRO_PORTRAITS[rec.name] = downloadedSlugs.get(slug).path;
    PETRO_PORTRAIT_SRC[rec.name] = downloadedSlugs.get(slug).srcLabel;
    continue;
  }

  try {
    const fn = await downloadImage(cand, slug);
    const relPath = `portraits/${fn}`;
    const srcLabel = `Wikipédia / Wikimedia Commons (${cand.file})`;
    PETRO_PORTRAITS[rec.name] = relPath;
    PETRO_PORTRAIT_SRC[rec.name] = srcLabel;
    downloadedSlugs.set(slug, { path: relPath, srcLabel });
    console.log(`OK ${rec.name} -> ${relPath}`);
  } catch (err) {
    if (rec.wikiPage && cand === rec.tableImg) {
      try {
        const fb = await fetchPageImage(rec.wikiPage);
        if (fb) {
          const fn = await downloadImage(fb, slug);
          const relPath = `portraits/${fn}`;
          const srcLabel = `Wikipédia / Wikimedia Commons (${fb.file})`;
          PETRO_PORTRAITS[rec.name] = relPath;
          PETRO_PORTRAIT_SRC[rec.name] = srcLabel;
          downloadedSlugs.set(slug, { path: relPath, srcLabel });
          console.log(`OK (fallback) ${rec.name} -> ${relPath}`);
          await sleep(180);
          continue;
        }
      } catch (_) {}
    }
    console.warn(`MISS ${rec.name}: ${err.message}`);
    missingPhotos.push(rec.name);
  }
  await sleep(180);
}

const PETRO_LEADERS = records.map((r) => [r.name, r.yStart, r.yEnd, r.note]);

const outJs = [
  "// Presidentes da Petrobras e retratos (extraídos de https://pt.wikipedia.org/wiki/Lista_de_presidentes_da_Petrobras)",
  `const PETRO_LEADERS = ${JSON.stringify(PETRO_LEADERS, null, 2)};`,
  `const PETRO_PORTRAITS = ${JSON.stringify(PETRO_PORTRAITS, null, 2)};`,
  `const PETRO_PORTRAIT_SRC = ${JSON.stringify(PETRO_PORTRAIT_SRC, null, 2)};`,
  "",
].join("\n");

const outPath = path.join(ATLAS_DIR, "petrobras_presidents.js");
fs.writeFileSync(outPath, outJs, "utf8");

console.log(`\nSaved petrobras_presidents.js: ${PETRO_LEADERS.length} terms, ${Object.keys(PETRO_PORTRAITS).length} photos.`);
if (missingPhotos.length) {
  console.log(`No Wikipedia photo (${missingPhotos.length}): ${missingPhotos.join(", ")}`);
}
