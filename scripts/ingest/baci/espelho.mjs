// Teste de espelho: o fluxo A→B no atlas de A (oe) tem de bater com B←A no atlas de B (oi).
// Compara petróleo bruto 1995–2024, fluxos de 50 kbpd ou mais, tolerância de 15%.
// As divergências conhecidas (anos em que um dos lados usa estimativa do atlas ou teve a divisão do BACI descartada) ficam em espelho-conhecidas.json;
// o teste falha se aparecer uma nova. Para regravar a lista depois de conferir: node scripts/ingest/baci/espelho.mjs --gravar
import fs from "fs"; import path from "path"; import { fileURLToPath, pathToFileURL } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, "..", "..", "..");
const LISTA = path.join(here, "espelho-conhecidas.json");
const ler = (a, n) => JSON.parse(fs.readFileSync(path.join(ROOT, `public/atlas-${a}/data.js`), "utf8").match(new RegExp(`^const ${n}=(.*);\\r?$`, "m"))[1]);
export function espelho() {
  const om = ler("oriente-medio", "TRADES");
  const EXP = { "Brasil": ler("brasil", "TRADE"), "Estados Unidos": ler("eua", "TRADE"), "Rússia": ler("russia", "TRADE"), "Arábia Saudita": om.sa, "Irã": om.ir, "Iraque": om.iq, "Kuwait": om.kw, "Emirados Árabes": om.ae, "Catar": om.qa, "Omã": om.om };
  const IMP = { "Brasil": EXP["Brasil"], "Estados Unidos": EXP["Estados Unidos"] };
  let pares = 0; const fora = [];
  for (const [b, TB] of Object.entries(IMP)) for (const [a, TA] of Object.entries(EXP)) {
    if (a === b) continue;
    for (let y = 1995; y <= 2024; y++) {
      if (a === "Irã" && y >= 2020) continue; // estimativa do atlas
      const ea = TA.find((e) => e.y === y)?.oe, ib = TB.find((e) => e.y === y)?.oi;
      if (!ea || !ib || ea["Sem detalhe por país"]) continue;
      const x = ea[b] || 0, m = ib[a] || 0, max = Math.max(x, m);
      if (max < 50) continue;
      pares++;
      const d = Math.abs(x - m) / max;
      if (d > 0.15) fora.push({ par: `${a} → ${b}`, ano: y, noExportador: x, noImportador: m, diferenca: Math.round(d * 100) });
    }
  }
  const conhecidas = fs.existsSync(LISTA) ? JSON.parse(fs.readFileSync(LISTA, "utf8")) : [];
  const chave = (r) => r.par + "|" + r.ano, ok = new Set(conhecidas.map(chave));
  return { pares, fora, novas: fora.filter((r) => !ok.has(chave(r))) };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const r = espelho();
  if (process.argv.includes("--gravar")) fs.writeFileSync(LISTA, "[\n" + r.fora.map((x) => " " + JSON.stringify(x)).join(",\n") + "\n]\n");
  for (const x of r.fora) console.log(`${x.par} ${x.ano}: ${x.noExportador} × ${x.noImportador} kbpd (${x.diferenca}%)`);
  console.log(`${r.pares} pares-ano de 50 kbpd ou mais; ${r.fora.length} fora de 15%`);
}
