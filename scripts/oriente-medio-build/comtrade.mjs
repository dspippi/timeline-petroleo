// Baixa comércio de petróleo bruto (HS 2709) e gás (HS 271111 GNL + 271121 gasoso) do UN Comtrade
// para os 8 países em foco do Oriente Médio e gera uma PROPOSTA de série em out_comtrade.json.
// NÃO altera series.mjs: a troca é decidida depois de olhar a comparação (comtrade-compara.mjs).
//
// Uso:
//   $env:COMTRADE_KEY="..."            (PowerShell; a chave nunca vai para arquivo do projeto)
//   node scripts/oriente-medio-build/comtrade.mjs --teste            # Arábia Saudita 2022, só imprime
//   node scripts/oriente-medio-build/comtrade.mjs --de 1988 --ate 2024
//   node scripts/oriente-medio-build/comtrade.mjs --montar           # só remonta o JSON a partir do cache
//
// Estratégia: para cada país em foco e ano, usa o que o próprio país declara (exportação). Se não
// declarou nada naquele ano, usa o espelho: o que os principais importadores declaram comprar dele.
// As respostas ficam em comtrade-cache/ (ignorado pelo git), então reexecutar não repete chamadas.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const CACHE = path.join(HERE, "comtrade-cache");
const OUT = path.join(HERE, "out_comtrade.json");
// A chave vem do ambiente ou, se faltar, de .env.local (ignorado pelo git) na raiz do projeto
function lerChave() {
  if (process.env.COMTRADE_KEY) return process.env.COMTRADE_KEY.trim();
  try {
    const m = fs.readFileSync(path.join(ROOT, ".env.local"), "utf8").match(/^\s*COMTRADE_KEY\s*=\s*(.+?)\s*$/m);
    if (m) return m[1].replace(/^["']|["']$/g, "");
  } catch {}
  return "";
}
const KEY = lerChave();
const BASE = "https://comtradeapi.un.org/data/v1/get/C/A/HS";

// Países em foco (código M49 do Comtrade)
const FOCO = { sa: 682, ir: 364, iq: 368, kw: 414, ae: 784, qa: 634, om: 512, bh: 48 };
// Principais importadores usados como espelho (códigos do Comtrade; EUA = 842, França = 251, Itália = 381, Índia = 699)
const ESPELHO = [156, 699, 392, 410, 702, 158, 842, 251, 381, 724, 528, 276, 826, 792, 76, 764, 586, 818, 56, 300, 616, 372, 620, 40, 710, 608, 704, 360, 458, 144, 50];
// Códigos do Comtrade que diferem do M49 usado em world_hi.json
const ALIAS = { 842: 840, 251: 250, 381: 380, 579: 578, 757: 756, 699: 356, 711: 710 };

// Produtos: [chave, cmdCode, fator kg -> unidade do atlas]
//   petróleo: t * 7,33 bbl/t / 365 / 1000  => kbpd
//   gás (GNL e gasoso): t * 1,36 mil m³/t / 1e6 => bcm (aprox.: ~1.360 m³ de gás por tonelada de GNL)
const BBL_T = 7.33, M3_T = 1360;
const kgParaKbpd = (kg) => (kg / 1000) * BBL_T / 365 / 1000;
const kgParaBcm = (kg) => (kg / 1000) * M3_T / 1e9;

const arg = (n) => { const i = process.argv.indexOf(n); return i < 0 ? null : (process.argv[i + 1] ?? true); };
const TESTE = process.argv.includes("--teste");
const MONTAR = process.argv.includes("--montar");
const DE = Number(arg("--de") || 1988), ATE = Number(arg("--ate") || 2024);

fs.mkdirSync(CACHE, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function chamar(params) {
  const q = new URLSearchParams({ ...params, includeDesc: "false", maxRecords: "100000" });
  const url = `${BASE}?${q}`;
  const f = path.join(CACHE, crypto.createHash("sha1").update(url).digest("hex").slice(0, 16) + ".json");
  if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, "utf8"));
  if (MONTAR) return null;
  if (!KEY) throw new Error("Defina COMTRADE_KEY no ambiente (veja o cabeçalho do script).");
  for (let t = 0; t < 5; t++) {
    const r = await fetch(url, { headers: { "Ocp-Apim-Subscription-Key": KEY } });
    if (r.status === 429) { const w = Number((r.headers.get("retry-after") || "30")) * 1000; console.log(`  limite atingido, aguardando ${w / 1000}s`); await sleep(w); continue; }
    if (r.status === 401 || r.status === 403) throw new Error(`Chave recusada (${r.status}). Confira a assinatura e a cota diária.`);
    if (!r.ok) { console.log(`  HTTP ${r.status}, tentando de novo`); await sleep(3000 * (t + 1)); continue; }
    const j = await r.json();
    fs.writeFileSync(f, JSON.stringify({ url: url.replace(/subscription-key=[^&]+/i, ""), data: j.data || [], count: j.count ?? (j.data || []).length }));
    await sleep(1200);
    return JSON.parse(fs.readFileSync(f, "utf8"));
  }
  throw new Error("Falha repetida em " + url);
}

const chunk = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };
const anos = (de, ate) => Array.from({ length: ate - de + 1 }, (_, i) => de + i);

// ---- nomes: código de parceiro -> nome em português (o mesmo de flags.js) ----
function nomesPorCodigo() {
  const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
  for (const f of ["d3.min.js", "topojson-client.min.js"]) vm.runInContext(fs.readFileSync(path.join(ROOT, "public/atlas-shared/vendor", f), "utf8"), ctx);
  const { d3, topojson } = ctx;
  const wt = JSON.parse(fs.readFileSync(path.join(ROOT, "public/atlas-shared/world_hi.json"), "utf8"));
  const feats = topojson.feature(wt, wt.objects.countries).features;
  const dat = vm.runInNewContext(fs.readFileSync(path.join(ROOT, "public/atlas-brasil/data.js"), "utf8") + ";({COUNTRIES})", {});
  const porId = new Map();
  for (const d of dat.COUNTRIES) {
    const f = feats.find((x) => d3.geoContains(x, d[1]));
    if (f) porId.set(Number(f.id), d[0]);
  }
  porId.set(840, "Estados Unidos"); // o rótulo dos EUA no atlas cai no Alasca
  return (cod) => porId.get(ALIAS[cod] ?? cod) || null;
}
function flagKeys() {
  const s = fs.readFileSync(path.join(ROOT, "public/atlas-shared/flags.js"), "utf8");
  return new Set([...s.matchAll(/"([^"]+)":\s*"[a-z]{2}"/g)].map((m) => m[1]));
}

// ---- download ----
const PROD = [
  ["o", "2709", kgParaKbpd],
  ["g", "271111,271121", kgParaBcm],
];

async function baixar() {
  const ys = anos(DE, ATE);
  const reps = Object.values(FOCO);
  let n = 0;
  for (const [pk, cmd] of PROD) {
    for (const flow of ["X", "M"]) {
      // próprio país: todos os parceiros
      for (const rs of chunk(reps, 4)) for (const ps of chunk(ys, 12)) {
        console.log(`[${++n}] ${pk} ${flow} declarado por ${rs.join(",")} ${ps[0]}-${ps.at(-1)}`);
        await chamar({ reporterCode: rs.join(","), period: ps.join(","), cmdCode: cmd, flowCode: flow, partner2Code: "0", motCode: "0", customsCode: "C00" });
      }
    }
    // espelho: importadores declarando compras dos 8 países
    for (const rs of chunk(ESPELHO, 4)) for (const ps of chunk(ys, 12)) {
      console.log(`[${++n}] ${pk} espelho M por ${rs.join(",")} ${ps[0]}-${ps.at(-1)}`);
      await chamar({ reporterCode: rs.join(","), period: ps.join(","), cmdCode: cmd, flowCode: "M", partnerCode: reps.join(","), partner2Code: "0", motCode: "0", customsCode: "C00" });
    }
  }
}

// ---- montagem a partir do cache ----
async function lerTudo() {
  const rows = [], vistos = new Set(); // o mesmo dado pode estar em mais de um arquivo de cache: não contar duas vezes
  for (const f of fs.readdirSync(CACHE)) {
    const j = JSON.parse(fs.readFileSync(path.join(CACHE, f), "utf8"));
    for (const r of j.data || []) {
      const k = [r.reporterCode, r.partnerCode, r.partner2Code, r.period, r.flowCode, r.cmdCode, r.motCode, r.customsCode].join("|");
      if (vistos.has(k)) continue; vistos.add(k); rows.push(r);
    }
  }
  return rows;
}

function montar(rows) {
  const nome = nomesPorCodigo(), flags = flagKeys();
  const cod2k = Object.fromEntries(Object.entries(FOCO).map(([k, c]) => [c, k]));
  const prodDe = (cmd) => (cmd === "2709" ? "o" : "g");
  const fator = { o: kgParaKbpd, g: kgParaBcm };
  // acc[k][ano][o|g][dir 'e'|'i'][fonte 'dec'|'esp'][parceiro] = kg
  const acc = {}; const naoMapeados = new Map(); const ignorados = new Set([0, 490, 837, 838, 839, 899]); // 0 = mundo; 490 e 899 = "não especificado" (490 NÃO é Taiwan)
  const add = (k, y, p, dir, fonte, parc, kg) => {
    const o = ((((acc[k] ??= {})[y] ??= {})[p] ??= {})[dir] ??= {})[fonte] ??= {};
    o[parc] = (o[parc] || 0) + kg;
  };
  const refs = {}, nrep = {}; // refs: total mundial declarado pelo próprio país; nrep: importadores usados no espelho
  for (const r of rows) {
    const kg = Number(r.netWgt) || 0; if (kg <= 0) continue;
    if (cod2k[r.reporterCode] && r.partnerCode === 0) {
      const p0 = String(r.cmdCode).slice(0, 4) === "2709" ? "o" : "g", y0 = Number(r.period || r.refYear), c0 = p0 + (r.flowCode === "X" ? "e" : "i");
      const o0 = ((refs[cod2k[r.reporterCode]] ??= {})[y0] ??= {});
      o0[c0] = (o0[c0] || 0) + fator[p0](kg);
    } else if (cod2k[r.partnerCode] && r.flowCode === "M" && !cod2k[r.reporterCode]) {
      const p0 = String(r.cmdCode).slice(0, 4) === "2709" ? "o" : "g", y0 = Number(r.period || r.refYear);
      (((nrep[cod2k[r.partnerCode]] ??= {})[y0] ??= {})[p0] ??= new Set()).add(r.reporterCode);
    }
    const p = prodDe(String(r.cmdCode).slice(0, 4) === "2709" ? "2709" : "2711");
    const y = Number(r.period || r.refYear);
    const rep = r.reporterCode, par = r.partnerCode;
    if (cod2k[rep]) { // declarado pelo país em foco
      if (ignorados.has(par)) continue;
      add(cod2k[rep], y, p, r.flowCode === "X" ? "e" : "i", "dec", par, kg);
    } else if (cod2k[par] && r.flowCode === "M") { // espelho: importador -> origem em foco
      add(cod2k[par], y, p, "e", "esp", rep, kg);
    }
  }
  const out = {};
  const semBandeira = new Set();
  const nomeDe = (cod) => { const n = nome(cod); if (!n) { naoMapeados.set(cod, (naoMapeados.get(cod) || 0) + 1); return null; } if (!flags.has(n)) semBandeira.add(n); return n; };
  for (const [k, anosK] of Object.entries(acc)) for (const [y, prods] of Object.entries(anosK)) for (const [p, dirs] of Object.entries(prods)) for (const [dir, fontes] of Object.entries(dirs)) {
    // Para cada parceiro vale o maior valor entre o declarado pelo país e o declarado pelos importadores
    // (os dois costumam ser incompletos: o Irã e a Arábia Saudita declaram pouco ou agrupam parceiros).
    const res = {}, usou = new Set();
    for (const fonte of ["dec", "esp"]) for (const [cod, kg] of Object.entries(fontes[fonte] || {})) {
      const n = nomeDe(Number(cod)); if (!n) continue;
      const v = fator[p](kg); if (v < (p === "o" ? 1 : 0.05)) continue;
      const r = Math.round(v * (p === "o" ? 1 : 100)) / (p === "o" ? 1 : 100);
      if (!(n in res) || r > res[n]) { res[n] = r; usou.add(fonte); }
    }
    const fonte = usou.size === 2 ? "misto" : usou.has("dec") ? "declarado" : "espelho";
    if (!Object.keys(res).length) continue;
    const chave = (p === "o" ? "o" : "g") + dir; // oe, oi, ge, gi
    (((out[k] ??= {})[y] ??= {})[chave] = Object.fromEntries(Object.entries(res).sort((a, b) => b[1] - a[1])));
    out[k][y]["_f_" + chave] = fonte;
  }
  for (const k in nrep) for (const y in nrep[k]) for (const p in nrep[k][y]) nrep[k][y][p] = nrep[k][y][p].size;
  fs.writeFileSync(OUT, JSON.stringify({ ref: refs, nrep, gerado: new Date().toISOString().slice(0, 10), nota: "kbpd (petróleo) e bcm/ano (gás, aprox. 1,36 bcm por Mt de GNL). 'declarado' = reportado pelo país; 'espelho' = reportado pelos importadores.", dados: out }, null, 0));
  console.log(`\nGravado ${OUT}`);
  for (const [k, a] of Object.entries(out)) console.log(k, "anos:", Object.keys(a).length, Object.keys(a)[0], "–", Object.keys(a).at(-1));
  if (semBandeira.size) console.log("\nParceiros mantidos, mas sem bandeira em flags.js (o build do atlas vai exigir adicioná-las):", [...semBandeira].join(", "));
  if (naoMapeados.size) console.log("\nCódigos de parceiro sem nome no atlas (ignorados):", [...naoMapeados.keys()].join(", "));
}

async function teste() {
  console.log("Teste: Arábia Saudita 2022, petróleo bruto, exportação (parceiros)");
  const j = await chamar({ reporterCode: "682", period: "2022", cmdCode: "2709", flowCode: "X", partner2Code: "0", motCode: "0", customsCode: "C00" });
  const nome = nomesPorCodigo();
  const l = j.data.filter((r) => r.partnerCode !== 0).sort((a, b) => b.netWgt - a.netWgt).slice(0, 12);
  console.log(`${j.data.length} linhas. Maiores parceiros:`);
  for (const r of l) console.log(" ", String(r.partnerCode).padStart(4), (nome(r.partnerCode) || "(sem nome)").padEnd(22), kgParaKbpd(r.netWgt).toFixed(0).padStart(6), "kbpd");
  const tot = j.data.filter((r) => r.partnerCode === 0)[0];
  if (tot) console.log("Total mundo:", kgParaKbpd(tot.netWgt).toFixed(0), "kbpd (EI 2022 para a Arábia Saudita: ~7.400 kbpd de cru)");
}

if (TESTE) await teste();
else { if (!MONTAR) await baixar(); montar(await lerTudo()); }
