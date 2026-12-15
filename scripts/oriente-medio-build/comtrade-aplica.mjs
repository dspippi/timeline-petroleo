// Monta as séries finais de comércio (TRADES + TSRCS) a partir de:
//   out_comtrade.json (comtrade.mjs)  ·  ei_comercio.json (ei_extrai.py)  ·  TRADES_EST (estimativas à mão em series.mjs)
// e grava trades_final.json, que series.mjs passa a usar. Também imprime o relatório de comparação.
//
// Regra de qualidade (por país, ano, produto e sentido):
//   - o dado do Comtrade só substitui a estimativa se os parceiros somarem de 80% a 130% do total que o próprio país
//     declarou ao Comtrade para aquele ano (cobertura). Fora disso, vale a estimativa antiga (se existir naquele ano) ou nada.
//   - a Região ("") soma os países aprovados, desde que sejam pelo menos 5 e incluam a Arábia Saudita.
//   - 2025: gás de Catar e Omã (exportação) e Kuwait e Emirados (importação) vêm da matriz do Energy Institute.
// Cada linha leva sua fonte em texto (TSRCS), mostrada nos atlas como "Fonte do ano".
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { TRADES_EST, TSRC as TSRC_EST } from "./series.mjs";

// APOSENTADO (Fase 3, dez/2026): o comércio por país dos atlas vem do BACI (scripts/ingest/baci, docs/comercio-baci.md).
// O Comtrade fica só como segunda opinião; o resultado não vai mais para data.js.
if (!process.argv.includes("--segunda-opiniao")) { console.error("Aposentado: use scripts/ingest/baci/aplica.mjs. Para comparar com o Comtrade, rode com --segunda-opiniao."); process.exit(1); }
const HERE = path.dirname(fileURLToPath(import.meta.url));
const CT = JSON.parse(fs.readFileSync(path.join(HERE, "out_comtrade.json"), "utf8"));
const EI = JSON.parse(fs.readFileSync(path.join(HERE, "ei_comercio.json"), "utf8"));
const OUT = path.join(HERE, "trades_final.json");

const PAISES = ["sa", "ir", "iq", "kw", "ae", "qa", "om", "bh"];
const NOME = { sa: "Arábia Saudita", ir: "Irã", iq: "Iraque", kw: "Kuwait", ae: "Emirados Árabes", qa: "Catar", om: "Omã", bh: "Bahrein" };
const TOPO = { o: 12, g: 10 }, MIN_COV = 0.8, MAX_COV = 1.3, MIN_REF = { o: 20, g: 0.2 };
const CAMPOS = ["oe", "oi", "ge", "gi"];
const UN = { o: "kbpd", g: "bcm/ano" };

const soma = (o) => Object.values(o || {}).reduce((a, b) => a + b, 0);
const topo = (o, n) => Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n));
const pct = (x) => Math.round(x * 100);

// ---------- 1) real por país ----------
// real[k][y] = { campo: { map, cov, fonte, n } }
const real = {}; const rel = [];
for (const k of PAISES) {
  const dk = CT.dados[k] || {};
  for (const y of Object.keys(dk).map(Number)) {
    for (const c of CAMPOS) {
      const m = dk[y][c]; if (!m) continue;
      const ref = ((CT.ref[k] || {})[y] || {})[c];
      const p = c[0];
      if (!ref || ref < MIN_REF[p]) { rel.push([k, y, c, "sem total declarado de referência", null]); continue; }
      const cov = soma(m) / ref;
      if (cov < MIN_COV || cov > MAX_COV) { rel.push([k, y, c, "cobertura " + pct(cov) + "% fora de 80–130%", cov]); continue; }
      (((real[k] ??= {})[y] ??= {})[c]) = { map: topo(m, TOPO[p]), cov, fonte: dk[y]["_f_" + c], n: ((CT.nrep[k] || {})[y] || {})[p] || 0 };
    }
  }
}

// ---------- 2) mescla com estimativas e EI 2025 ----------
const final = {}, tsrcs = {};
const estPorAno = (fk) => Object.fromEntries((TRADES_EST[fk] || []).map((r) => [r.y, r]));
const ei25 = { qa: { ge: EI.gas2025_exp_bcm.qa }, om: { ge: EI.gas2025_exp_bcm.om }, kw: { gi: EI.gas2025_imp_bcm.kw }, ae: { gi: EI.gas2025_imp_bcm.ae } };

function textoFonte(prod, y, itens) {
  // itens: [{campo, fonte, cov, n}] com fonte = declarado | espelho | misto | EI | EST
  const g = (f) => itens.filter((i) => i.fonte === f);
  const partes = [];
  const prodTxt = prod === "o" ? "petróleo bruto (HS 2709)" : "GNL e gás natural (HS 271111 e 271121)";
  const conv = prod === "o" ? "t convertidas a kbpd (7,33 barris por t)" : "t convertidas a bcm (≈1,36 bcm por Mt; aproximado)";
  const ct = itens.filter((i) => ["declarado", "espelho", "misto"].includes(i.fonte));
  if (ct.length) {
    const cvm = Math.round((ct.reduce((a, i) => a + i.cov, 0) / ct.length) * 100);
    const como = ct.map((i) => ({ declarado: "declarado pelo próprio país", espelho: `declarado pelos ${i.n} países importadores (espelho)`, misto: `declarado pelo país e pelos ${i.n} importadores (maior valor por parceiro)` }[i.fonte]));
    partes.push(`UN Comtrade ${y}, ${prodTxt}: ${[...new Set(como)].join("; ")}. Parceiros somam ${cvm}% do total que o país declarou; ${conv}. Não inclui triangulação nem contrabando`);
  }
  if (g("EI").length) partes.push(`Energy Institute, Statistical Review 2026, matrizes de comércio de gás de 2025 (GNL e gasodutos, só países nomeados)`);
  if (g("EST").length) partes.push(`ESTIMATIVA do atlas, sem dado por país publicado para este ano: parceiros e volumes ≈, calibrados por Energy Institute, OPEP e GIIGNL`);
  return partes.join(" · ") || "—";
}

for (const fk of ["", ...PAISES]) {
  const est = estPorAno(fk);
  const anos = new Set(Object.keys(est).map(Number));
  const rows = {}; // y -> { campos, fontes }
  const pega = (y) => (rows[y] ??= { y, f: {} });
  if (fk) {
    for (const y of Object.keys(real[fk] || {}).map(Number)) anos.add(y);
    if (ei25[fk]) anos.add(2025);
    for (const y of anos) {
      const r = pega(y);
      for (const c of CAMPOS) {
        const rr = real[fk]?.[y]?.[c];
        if (rr) { r[c] = rr.map; r.f[c] = { fonte: rr.fonte, cov: rr.cov, n: rr.n }; }
        else if (y === 2025 && ei25[fk]?.[c]) { r[c] = topo(ei25[fk][c], TOPO[c[0]]); r.f[c] = { fonte: "EI" }; }
        else if (est[y]?.[c]) { r[c] = est[y][c]; r.f[c] = { fonte: "EST" }; }
      }
    }
  } else {
    // Região: soma dos países aprovados; senão, a estimativa
    const ys = new Set([...anos]); for (const k of PAISES) Object.keys(real[k] || {}).forEach((y) => ys.add(Number(y)));
    for (const y of [...ys, 2025]) {
      const r = pega(y);
      for (const c of CAMPOS) {
        const ks = PAISES.filter((k) => real[k]?.[y]?.[c]);
        if (ks.length >= 5 && ks.includes("sa")) {
          const t = {};
          for (const k of ks) for (const [n, v] of Object.entries(real[k][y][c].map)) t[n] = (t[n] || 0) + v;
          // vendas entre países do Golfo não são "comércio com o exterior da região"
          r[c] = topo(Object.fromEntries(Object.entries(t).filter(([n]) => !Object.values(NOME).includes(n))), TOPO[c[0]]);
          r.f[c] = { fonte: "REG", cov: ks.reduce((a, k) => a + real[k][y][c].cov, 0) / ks.length, n: ks.length };
        } else if (est[y]?.[c]) { r[c] = est[y][c]; r.f[c] = { fonte: "EST" }; }
      }
      if (!Object.keys(r.f).length) delete rows[y];
    }
  }
  const out = [], ts = [];
  for (const y of Object.keys(rows).map(Number).sort((a, b) => a - b)) {
    const r = rows[y]; if (!Object.keys(r.f).length) continue;
    const o = { y }; if (est[y]?.brk) o.brk = 1;
    for (const c of CAMPOS) if (r[c]) o[c] = r[c];
    if (est[y]?.n) o.n = est[y].n;
    out.push(o);
    const por = (p) => Object.entries(r.f).filter(([c]) => c[0] === p).map(([c, v]) => ({ campo: c, ...v }));
    const tOil = por("o"), tGas = por("g");
    const txt = (p, it) => {
      if (!it.length) return "—";
      if (fk === "" && it.some((i) => i.fonte === "REG")) {
        const ns = it.filter((i) => i.fonte === "REG").map((i) => i.n), n1 = Math.min(...ns), n2 = Math.max(...ns);
        const base = textoFonte(p, y, it.filter((i) => i.fonte === "REG").map((i) => ({ ...i, fonte: "declarado" })))
          .replace("declarado pelo próprio país", "declarado pelo próprio país ou pelos importadores (espelho), país a país")
          .replace("Parceiros somam", "Em cada país, os parceiros somam").replace("do total que o país declarou", "do total que ele declarou");
        return `Região = soma de ${n1 === n2 ? n1 : n1 + " a " + n2} dos 8 países do Golfo (só entram os aprovados, sem vendas entre eles). ` + base + (it.some((i) => i.fonte === "EST") ? " · " + textoFonte(p, y, it.filter((i) => i.fonte === "EST")) : "");
      }
      return textoFonte(p, y, it);
    };
    ts.push([y, txt("o", tOil), txt("g", tGas)]);
  }
  final[fk] = out; tsrcs[fk] = ts;
}

fs.writeFileSync(OUT, JSON.stringify({ gerado: new Date().toISOString().slice(0, 10), trades: final, tsrcs }, null, 0));

// ---------- 3) relatório ----------
const cont = {};
for (const fk of ["", ...PAISES]) {
  const c = { REAL: 0, EI: 0, EST: 0 };
  for (const [, o, g] of tsrcs[fk]) { for (const t of [o, g]) { if (t.includes("UN Comtrade")) c.REAL++; else if (t.startsWith("Energy Institute")) c.EI++; else if (t.includes("ESTIMATIVA")) c.EST++; } }
  cont[fk || "região"] = c;
}
console.log("Textos de fonte por origem (Comtrade / EI / estimativa):"); console.table(cont);
console.log("Rejeitados pela regra de qualidade:", rel.length, "(petróleo e gás, exportação e importação)");
const porMotivo = {}; for (const r of rel) { const m = r[3].startsWith("cobertura") ? (r[4] < MIN_COV ? "cobertura < 80%" : "cobertura > 130%") : r[3]; porMotivo[m] = (porMotivo[m] || 0) + 1; }
console.log(porMotivo);
fs.writeFileSync(path.join(HERE, "comtrade-relatorio.json"), JSON.stringify(rel.map(([k, y, c, m, cov]) => ({ pais: k, ano: y, campo: c, motivo: m, cobertura: cov == null ? null : pct(cov) })), null, 0));

// Comparação com a série antiga nos anos em que ambas existem (petróleo, exportação, total de parceiros)
console.log("\nComparação (exportação de petróleo, total dos parceiros listados, kbpd): país ano | estimativa antiga | Comtrade | EI (só Arábia Saudita, cru+derivados)");
for (const k of PAISES) for (const r of TRADES_EST[k] || []) {
  const rr = real[k]?.[r.y]?.oe; if (!rr || !r.oe) continue;
  const ei = k === "sa" ? EI.sa_oil_exp_kbpd[r.y] : null;
  console.log(`${k} ${r.y} | ${Math.round(soma(r.oe))} | ${Math.round(soma(rr.map))} (${pct(rr.cov)}% do declarado) | ${ei ?? "—"}`);
}
console.log("\nGravado", OUT);
