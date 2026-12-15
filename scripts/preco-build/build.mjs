// Fonte única do preço do Brent para os atlas.
// Lê a mesma série da timeline (data/oil-prices-*.json) e gera:
//   - public/atlas-shared/brent.js  (window.Brent: série anual + mensal, e o desenho da linha)
//   - PRICE e PR dos data.js (Brasil, EUA, Oriente Médio, Rússia) e PRICE de scripts/*-build/out_stats.json
// O atlas-mundo é gerado depois por `npm run build:mundo`.
// Uso: node scripts/preco-build/build.mjs [--check]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const CHECK = process.argv.includes("--check");
const A0 = 1900; // primeiro ano das séries anuais dos atlas

const rd = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const rows = [...JSON.parse(rd("data/oil-prices-owid-historical.json")), ...JSON.parse(rd("data/oil-prices-fallback.json"))];

const byYear = new Map();
for (const r of rows) {
  const [y, m] = r.date.split("-").map(Number);
  if (!byYear.has(y)) byYear.set(y, []);
  byYear.get(y)[m - 1] = r.price;
}
const years = [...byYear.keys()].filter((y) => y >= A0).sort((a, b) => a - b);
const r2 = (v) => Math.round(v * 100) / 100;
const annual = years.map((y) => {
  const v = byYear.get(y).filter((n) => typeof n === "number");
  return r2(v.reduce((s, n) => s + n, 0) / v.length);
});
// primeiro ano com série mensal completa desde janeiro (a EIA só publica RBRTE a partir de maio/1987: 1987 fica só com a média anual)
const M0 = Math.min(...years.filter((y) => y >= 1987 && typeof byYear.get(y)[0] === "number"));
const monthly = [];
for (let y = M0; y <= years[years.length - 1]; y++) {
  for (let m = 0; m < 12; m++) {
    const v = (byYear.get(y) || [])[m];
    if (typeof v !== "number") break;
    monthly.push(r2(v));
  }
}
const last = monthly.length;

const brentJs = `/* Preço do Brent (US$/barril) dos atlas. GERADO por scripts/preco-build/build.mjs a partir de
   data/oil-prices-*.json (a mesma série da timeline). Não edite à mão: rode \`npm run build:preco\`.
   a  = média anual desde ${A0}; m = preço mensal desde jan/${M0} (antes disso só há valor anual; a EIA começa a série em mai/1987). */
window.Brent=(function(){
 "use strict";
 var A0=${A0},A=${JSON.stringify(annual)},M0=${M0},M=${JSON.stringify(monthly)},P=null;
 // Cada mês fica no centro do seu intervalo, de modo que a média do ano cai sobre o ano inteiro (x = ano).
 function pts(){if(P)return P;P=[];var i,y,x;
  for(i=0;i<A.length;i++){y=A0+i;if(y<M0)P.push([y,A[i]]);}
  for(i=0;i<M.length;i++){y=M0+Math.floor(i/12);x=y+((i%12)+.5)/12-.5;P.push([x,M[i]]);}
  return P;}
 // pontos entre from e to, com as pontas interpoladas
 function clip(from,to){var p=pts(),o=[],i,a,b,t;
  for(i=0;i<p.length;i++){a=p[i];
   if(a[0]>=from&&a[0]<=to)o.push(a);
   if(i&&p[i-1][0]<from&&a[0]>from)o.push([from,p[i-1][1]+(a[1]-p[i-1][1])*(from-p[i-1][0])/(a[0]-p[i-1][0])]);
   if(i&&p[i-1][0]<to&&a[0]>to){b=p[i-1];t=b[1]+(a[1]-b[1])*(to-b[0])/(a[0]-b[0]);o.push([to,t]);}}
  return o.sort(function(u,v){return u[0]-v[0];});}
 return {
  A0:A0,M0:M0,annual:A,monthly:M,
  at:function(year){var i=year-A0;return i>=0&&i<A.length?A[i]:null;},
  max:function(from,to){var c=clip(from,to),m=0,i;for(i=0;i<c.length;i++)if(c[i][1]>m)m=c[i][1];return m;},
  // desenho da linha: x e y são as escalas do gráfico (d3); devolve o atributo "d" ou null
  path:function(x,y,from,to){var c=clip(from,to);if(c.length<2)return null;
   return c.map(function(p,i){return(i?"L":"M")+x(p[0]).toFixed(1)+","+y(p[1]).toFixed(1);}).join("");},
  // pontos prontos para o mobile e o Mundo
  points:function(from,to){return clip(from,to);}
 };
})();
`;

const PRICE_OBJ = "{" + years.map((y, i) => `"${y}":${annual[i]}`).join(",") + "}";
const PR_ARR = "[" + annual.join(",") + "]";

const edits = [];
const add = (file, text) => edits.push([file, text]);
add("public/atlas-shared/brent.js", brentJs);

// data.js: PRICE={...} e PR=[...] (Rússia deriva PRICE de PR)
for (const a of ["brasil", "eua", "oriente-medio", "russia"]) {
  const f = `public/atlas-${a}/data.js`;
  let s = rd(f);
  const before = s;
  s = s.replace(/(\bPR=)\[[^\]]*\]/, (_, k) => k + PR_ARR);
  if (a !== "russia") s = s.replace(/(\bPRICE=)\{[^}]*\}/, (_, k) => k + PRICE_OBJ);
  if (s === before && !CHECK) console.log("  (sem mudança)", f);
  add(f, s);
}
// scripts que remontam o data.js: manter a mesma série
for (const a of ["brasil", "eua"]) {
  const f = `scripts/${a}-build/out_stats.json`;
  if (!fs.existsSync(path.join(ROOT, f))) continue;
  const pretty = "{\n" + years.map((y, i) => `    "${y}": ${annual[i]}`).join(",\n") + "\n  }";
  add(f, rd(f).replace(/("PRICE": )\{[^}]*\}/, (_, k) => k + pretty));
}

let stale = 0;
for (const [f, text] of edits) {
  const p = path.join(ROOT, f);
  const cur = fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null;
  if (cur === text) continue;
  stale++;
  if (CHECK) console.error("desatualizado:", f);
  else fs.writeFileSync(p, text);
}
if (CHECK) {
  if (stale) { console.error(`\nBrent dos atlas fora de sincronia com data/oil-prices-*.json. Rode: npm run build:preco`); process.exit(1); }
  console.log("Brent dos atlas em dia.");
} else {
  console.log(`Brent: anual ${A0}-${years[years.length - 1]}, mensal jan/${M0} a ${last} meses. ${stale} arquivo(s) gravado(s).`);
}
