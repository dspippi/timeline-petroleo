// Séries estatísticas de produção do Atlas da Rússia, separadas do conteúdo editorial.
//   node scripts/russia-build/build.mjs            grava as séries de series.js em public/atlas-russia/data.js
//   node scripts/russia-build/build.mjs --check    não grava; sai com erro se data.js e series.js divergirem
//   node scripts/russia-build/build.mjs --out f.js grava o resultado em f.js (para comparar antes de sobrescrever)
// Só as linhas das constantes em SERIES são trocadas; todo o resto de data.js (textos, mapa, dutos, comércio, câmbio)
// é editorial ou de outra rotina e passa intacto. Para mudar um número de produção, edite series.js, rode o build e
// registre a fonte em public/atlas-russia/fontes.js.
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(DIR, "..", "..");
const DATA = path.join(ROOT, "public/atlas-russia/data.js"), SRC = path.join(DIR, "series.js");
const SERIES = ["COMPPROD", "OIL", "OILT", "GAS", "GAST", "FPROD", "FADJ_GZ", "BPROD"];
const data = fs.readFileSync(DATA, "utf8"), eol = data.includes("\r\n") ? "\r\n" : "\n";
const lines = data.split(eol), src = fs.readFileSync(SRC, "utf8").split(/\r?\n/);
const find = (ls, n, file) => {
  const ix = ls.flatMap((l, i) => (l.startsWith(`const ${n}=`) ? [i] : []));
  if (ix.length !== 1) { console.error(`${file}: esperava 1 linha "const ${n}=", achei ${ix.length}`); process.exit(2); }
  return ix[0];
};
const diff = [];
for (const n of SERIES) {
  const i = find(lines, n, "data.js"), l = src[find(src, n, "series.js")];
  if (lines[i] !== l) { diff.push(n); lines[i] = l; }
}
const out = lines.join(eol), oi = process.argv.indexOf("--out");
if (process.argv.includes("--check")) {
  if (diff.length) { console.error(`FALHOU: data.js da Rússia difere de scripts/russia-build/series.js em: ${diff.join(", ")}`); process.exit(1); }
  console.log(`PASS: séries de produção da Rússia iguais a series.js (${SERIES.length} constantes)`);
} else {
  const dest = oi > -1 ? process.argv[oi + 1] : DATA;
  if (out !== data || oi > -1) fs.writeFileSync(dest, out);
  console.log(diff.length ? `atualizado: ${diff.join(", ")}` : "nada a mudar");
}
