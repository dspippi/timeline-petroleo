#!/usr/bin/env node
// Escreve GASP (preço do gás, US$/MMBtu) nos data.js dos atlas a partir de data/gas-prices.json,
// gerado por extrai.py das fontes congeladas. Só toca a linha `const GASP=` e o GASP dos out_stats.json.
// Uso: node scripts/gas-preco-build/build.mjs [--check]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const check = process.argv.includes("--check");
const src = JSON.parse(fs.readFileSync(path.join(root, "data/gas-prices.json"), "utf8"));
const two = { eu: src.eu, jkm: src.jkm };
const three = { ...two, hh: src.hh };
const stale = [];

function save(rel, before, after) {
  if (before.replace(/\r\n/g, "\n") === after.replace(/\r\n/g, "\n")) return;
  stale.push(rel);
  if (!check) fs.writeFileSync(path.join(root, rel), after);
}
for (const [atlas, v] of [["brasil", two], ["oriente-medio", two], ["russia", two], ["eua", three]]) {
  const rel = `public/atlas-${atlas}/data.js`;
  const s = fs.readFileSync(path.join(root, rel), "utf8");
  const re = /^const GASP=.*;(\r?)$/m;
  if (!re.test(s)) throw new Error(`${rel}: linha "const GASP=" não encontrada`);
  save(rel, s, s.replace(re, (_, cr) => `const GASP=${JSON.stringify(v)};${cr}`));
}
for (const [dir, v] of [["brasil", two], ["eua", three]]) {
  const rel = `scripts/${dir}-build/out_stats.json`;
  const s = fs.readFileSync(path.join(root, rel), "utf8");
  const d = JSON.parse(s);
  if (JSON.stringify(d.GASP) === JSON.stringify(v)) continue;
  d.GASP = v;
  const pretty = /^\{\r?\n/.test(s);
  save(rel, s, JSON.stringify(d, null, pretty ? 2 : 0) + (s.endsWith("\n") ? "\n" : ""));
}
if (check && stale.length) {
  console.error("GASP fora de sincronia com data/gas-prices.json:\n  " + stale.join("\n  "));
  process.exit(1);
}
console.log(check ? "GASP em sincronia." : stale.length ? "Atualizados:\n  " + stale.join("\n  ") : "Nada a mudar.");
