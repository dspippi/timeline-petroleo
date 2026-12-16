// Gera o comércio exterior dos 4 atlas (TRADE/TTOT/TSRC; TRADES/TTOTS/TSRCS no Oriente Médio) a partir de
//   dados.json (extrai.py: BACI 202601, Energy Institute 2026, ANP) e
//   base.json (as séries anteriores à Fase 3: estimativas antes de 1995, gás por duto, notas e totais oficiais já adotados).
// Reescreve só essas linhas dos data.js. É determinístico: rodar de novo dá o mesmo resultado.
// Uso: node scripts/ingest/baci/aplica.mjs [brasil eua russia oriente-medio]   (--check: não grava, falha se houver diferença)
// Método, regras por país e fatores de conversão: docs/comercio-baci.md
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(here, "..", "..", "..");
const D = JSON.parse(fs.readFileSync(path.join(here, "dados.json"), "utf8"));
const BASE = JSON.parse(fs.readFileSync(path.join(here, "base.json"), "utf8"));
const clone = (x) => JSON.parse(JSON.stringify(x));

const BBL_T = { o: 7.33, d: 7.63 }; // barris por tonelada: bruto e cesta de derivados (os fatores das tabelas de comércio do EI 2026)
const kbpd = (t, k) => (t * BBL_T[k]) / 365 / 1000;
const M3_KBPD = 6.2898 / 365 / 1000;
const Y0 = 1995, Y1 = 2024, YEI = 2025, YFIM = 2026;
const SEM = "Sem detalhe por país";

// ---- nomes dos parceiros em português (os do flags.js quando existem) ----
const FLAGS = {};
{
  const js = fs.readFileSync(path.join(ROOT, "public/atlas-shared/flags.js"), "utf8");
  const map = eval("(" + js.match(/var MAP = (\{[\s\S]*?\});/)[1] + ")");
  for (const [nome, cc] of Object.entries(map)) if (!(cc in FLAGS)) FLAGS[cc] = nome;
  Object.assign(FLAGS, { de: "Alemanha", cz: "Tchéquia", ir: "Irã", tr: "Turquia", cn: "China", rs: "Sérvia", nl: "Países Baixos", by: "Belarus", ae: "Emirados Árabes", us: "Estados Unidos" });
}
const DN = new Intl.DisplayNames(["pt-BR"], { type: "region" });
const ESP = { S19: "Taiwan", ANT: "Antilhas Holandesas", SCG: "Sérvia e Montenegro", SUN: "URSS", CSK: "Tchecoslováquia", YUG: "Iugoslávia", DDR: "Alemanha Oriental", HKG: "Hong Kong", MAC: "Macau", COG: "Congo", COD: "RD do Congo", CIV: "Costa do Marfim", GNQ: "Guiné Equatorial", ZA1: "África do Sul" };
function nome(iso3) {
  if (ESP[iso3]) return ESP[iso3];
  const c2 = D.iso2[iso3];
  if (c2 && FLAGS[c2.toLowerCase()]) return FLAGS[c2.toLowerCase()];
  try { if (c2 && /^[A-Z]{2}$/.test(c2)) { const n = DN.of(c2); if (n && n !== c2) return n; } } catch {}
  return "Outros";
}

const rnd = (v) => (v >= 10 ? Math.round(v) : Math.round(v * 10) / 10);
const rg = (v) => Math.round(v * 100) / 100;
const soma = (o) => Object.values(o || {}).reduce((a, b) => a + b, 0);
const ordena = (o) => Object.fromEntries(Object.entries(o).sort((a, b) => (a[0] === "Outros") - (b[0] === "Outros") || b[1] - a[1] || a[0].localeCompare(b[0], "pt")));

/** Valor do BACI por parceiro, em kbpd, sem ajuste ao total oficial. Parceiros pequenos entram somados em "Outros". */
function reparte(cell, k) {
  const out = {};
  if (!cell || !(cell.t > 0)) return out;
  const total = kbpd(cell.t, k), min = Math.max(1, Math.min(total * 0.005, 40));
  let n = 0, usado = 0;
  for (const [p, t] of Object.entries(cell.p).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))) {
    const v = kbpd(t, k), nm = nome(p);
    if (v < min || n >= 30 || nm === "Outros") continue;
    out[nm] = rnd((out[nm] || 0) + v); usado += v; n++;
  }
  if (total - usado >= min) out.Outros = rnd(total - usado);
  return ordena(out);
}

// ---- diferença entre o que a fonte por país soma e o total oficial, com o motivo ----
const nf = (v) => (v >= 100 ? Math.round(v / 10) * 10 : v >= 10 ? Math.round(v) : Math.round(v * 10) / 10).toLocaleString("pt-BR");
const NAO_SEI = "causa não identificada";
function causa(c, k, y, razao, fonte) {
  const deriv = k === "de" || k === "di", menos = razao < 1;
  if (fonte === "EI") {
    if (deriv && menos) return "o EI conta como derivados produtos que não estão no HS 2710 (por exemplo GLP); quanto da diferença vem disso não foi medido";
    if (!deriv && !menos) return "o EI por região pode incluir condensado, que o total de bruto da OPEP não conta; parcela não medida";
    return NAO_SEI;
  }
  if (c === "RUS" && y >= 2022 && menos) return "cobertura de declarações: desde 2022 a Rússia não publica alfândega, o BACI depende do que os compradores declaram, e parte das vendas sob sanções (frota paralela) chega sem origem declarada";
  if (c === "RUS" && y === 1995) return "em 1995 o BACI cobre mal o comércio com os países da CEI";
  if (c === "IRN" && menos && y >= 2012) return "sanções: os compradores declaram pouco ou nada do petróleo iraniano";
  if (c === "QAT" && k === "oe" && !menos) return "condensado: o HS 2709 inclui o condensado do campo Norte, que o total de bruto da OPEP não conta";
  if (c === "ARE" && !menos) return "os Emirados são entreposto e o BACI pode incluir trânsito e reexportação; parcela não medida";
  if (deriv && menos && fonte === "EI24") return "o EI conta como derivados produtos que não estão no HS 2710 (por exemplo GLP); quanto da diferença vem disso não foi medido";
  if (Math.abs(razao - 1) <= 0.1) return "diferença pequena, compatível com a conversão de toneladas em barris por um fator único, mas a causa exata não foi identificada";
  return NAO_SEI;
}
/** Nota quando a soma por país se afasta mais de 5% do total oficial. */
function nota(c, k, y, soma_, oficial, rotulo, fonte = null, quem = "O BACI") {
  if (!(oficial > 0)) return null;
  const r = soma_ / oficial;
  if (Math.abs(r - 1) <= 0.05 || Math.abs(soma_ - oficial) < 5) return null;
  const pct = Math.round(Math.abs(r - 1) * 100);
  return `${quem} soma ≈ ${nf(soma_)} kbpd, ${pct}% ${r < 1 ? "abaixo" : "acima"} do total oficial (${rotulo}: ${nf(oficial)}). Motivo: ${causa(c, k, y, r, fonte)}.`;
}
/** Registra em r a nota da chave k e, nas importações, a parcela não discriminada. */
function confere(r, k, soma_, oficial, n) {
  if (n) (r.dv ||= {})[k] = n;
  if ((k === "oi" || k === "di") && oficial - soma_ >= Math.max(1, oficial * 0.01)) (r.nd ||= {})[k] = rnd(oficial - soma_);
}
const bt = (c, k, s, y) => { const cell = D.baci[c][k][s][y]; return cell ? kbpd(cell.t, k) : 0; };

// ---- Energy Institute 2025: por região de destino/origem ----
const REG = {
  Canada: "Canadá", Mexico: "México", US: "Estados Unidos", "S. & Cent. America": "América do Sul e Central", Europe: "Europa", Russia: "Rússia", "Other CIS": "Outros da CEI",
  "Middle East": "Oriente Médio", Africa: "África", Australasia: "Australásia", China: "China", India: "Índia", Japan: "Japão", Singapore: "Singapura", "Other Asia Pacific": "Outros Ásia-Pacífico",
  Iraq: "Iraque", Kuwait: "Kuwait", "Saudi Arabia": "Arábia Saudita", UAE: "Emirados Árabes", "Other Middle East": "Outros do Oriente Médio", "North Africa": "Norte da África",
  "West Africa": "África Ocidental", "East & S. Africa": "África Oriental e Austral",
};
function regioes(pares, k) {
  const out = {}, total = kbpd(soma(pares) * 1e6, k);
  for (const [r, mt] of Object.entries(pares)) {
    const v = kbpd(mt * 1e6, k);
    if (v >= Math.max(1, total * 0.005)) out[REG[r] || r] = rnd(v);
  }
  return ordena(out);
}
function eiExporta(kind, linha) {
  const row = { ...D.ei.interarea2025[kind][linha] };
  delete row._total;
  return regioes(row, kind === "crude" ? "o" : "d");
}
function eiImporta(kind, coluna) {
  const col = {};
  for (const [de, row] of Object.entries(D.ei.interarea2025[kind])) if (de !== "Total imports" && row[coluna]) col[de] = row[coluna];
  return regioes(col, kind === "crude" ? "o" : "d");
}

// ---- gás ----
const EIGAS = {
  Canada: "Canadá", Mexico: "México", US: "Estados Unidos", Argentina: "Argentina", Brazil: "Brasil", Chile: "Chile", "Other S. & Cent. America": "Outros da América do Sul e Central",
  Belgium: "Bélgica", France: "França", Italy: "Itália", Spain: "Espanha", Turkey: "Turquia", "United Kingdom": "Reino Unido", "Other EU": "Outros da UE", "Rest of Europe": "Resto da Europa",
  EU: "União Europeia", "Non-EU Europe": "Europa fora da UE", Belarus: "Belarus", Kazakhstan: "Cazaquistão", "Other CIS": "Outros da CEI", "Russian Federation": "Rússia",
  Egypt: "Egito", Kuwait: "Kuwait", "United Arab Emirates": "Emirados Árabes", "Other Middle East & Africa": "Outros do Oriente Médio e África", "Other Middle East": "Outros do Oriente Médio",
  "South Africa": "África do Sul", "Other Africa": "Outros da África", China: "China", India: "Índia", Japan: "Japão", Malaysia: "Malásia", Pakistan: "Paquistão", Singapore: "Singapura",
  "South Korea": "Coreia do Sul", Taiwan: "Taiwan", Thailand: "Tailândia", "Other Asia Pacific": "Outros Ásia-Pacífico", Australia: "Austrália",
};
const AGREG = new Set(["North America", "S. & Cent. America", "Europe", "CIS", "Middle East", "Middle East & Africa", "Africa", "Asia Pacific", "Total exports", "Total imports"]);
function gas25exp(matriz, coluna, acc = {}, excluir = null) {
  const m = D.ei.gas2025[matriz];
  for (const [to, row] of Object.entries(m)) {
    if (AGREG.has(to) || (excluir && excluir.has(to)) || !row[coluna]) continue;
    const nm = EIGAS[to] || to;
    acc[nm] = rg((acc[nm] || 0) + row[coluna]);
  }
  return acc;
}
function gas25imp(matriz, linha, colunas, acc = {}) {
  const row = D.ei.gas2025[matriz][linha] || {};
  for (const [c, v] of Object.entries(row)) {
    if (c === "Total imports" || !colunas[c]) continue;
    acc[colunas[c]] = rg((acc[colunas[c]] || 0) + v);
  }
  return acc;
}
const COL_LNG = { US: "Estados Unidos", Peru: "Peru", "Trinidad & Tobago": "Trinidad e Tobago", "Other Americas*": "Outros das Américas", Norway: "Noruega", "Other Europe*": "Outros da Europa", "Russian Federation": "Rússia", Oman: "Omã", Qatar: "Catar", "United Arab Emirates": "Emirados Árabes", Algeria: "Argélia", Angola: "Angola", Egypt: "Egito", Nigeria: "Nigéria", "Other Africa": "Outros da África", Australia: "Austrália", Brunei: "Brunei", Indonesia: "Indonésia", Malaysia: "Malásia", "Papua New Guinea": "Papua-Nova Guiné", "Other Asia Pacific*": "Outros Ásia-Pacífico" };
const COL_PIPE = { Canada: "Canadá", Mexico: "México", US: "Estados Unidos", Bolivia: "Bolívia", "Other S. & Cent. America": "Outros da América do Sul e Central", Norway: "Noruega" };
const somaEm = (acc, o) => { for (const [k, v] of Object.entries(o)) acc[k] = rg((acc[k] || 0) + v); return acc; };
const BCM_T = 1.36e-6; // bcm de gás por tonelada de GNL (fator do EI)
/** GNL por país em bcm, com a quantidade do BACI. Fora de 60–130% do total do EI, a divisão por país é descartada. */
function lng(c, s, y, totalBcm, r) {
  const out = {}, cell = D.baci[c].l[s][y], k = s === "x" ? "ge" : "gi";
  if (!(totalBcm > 0.05)) return out;
  if (!cell) return { [SEM]: rg(totalBcm) };
  const b = cell.t * BCM_T, razao = b / totalBcm, pct = Math.round(razao * 100);
  if (razao < 0.6 || razao > 1.3) {
    (r.dv ||= {})[k] = `GNL: a quantidade no BACI soma ${pct}% do total do Energy Institute neste ano; a divisão por país foi descartada e vale só o total. Motivo: ${NAO_SEI}.`;
    return { [SEM]: rg(totalBcm) };
  }
  let usado = 0;
  for (const [p, t] of Object.entries(cell.p)) {
    const v = t * BCM_T, nm = nome(p);
    if (v < 0.05 || nm === "Outros") continue;
    out[nm] = rg((out[nm] || 0) + v); usado += v;
  }
  if (b - usado >= 0.05) out.Outros = rg(b - usado);
  if (Math.abs(razao - 1) > 0.05) (r.dv ||= {})[k] = `GNL: o BACI soma ${pct}% do total do Energy Institute neste ano. Motivo: ${Math.abs(razao - 1) <= 0.15 ? "diferença compatível com a conversão de toneladas em m³ por um fator único, mas a causa exata não foi identificada" : NAO_SEI}.`;
  if (k === "gi" && totalBcm - b >= Math.max(0.05, totalBcm * 0.01)) (r.nd ||= {}).gi = rg(totalBcm - b);
  return out;
}
/** Valor de um parceiro nos pontos da série antiga, com interpolação só para repartir um total oficial entre dois parceiros. */
function razaoBase(T, k, a, b, y) {
  const pts = T.filter((e) => e[k] && (e[k][a] || e[k][b]) && e.y <= 2024).map((e) => [e.y, (e[k][a] || 0) / ((e[k][a] || 0) + (e[k][b] || 0))]);
  const lo = [...pts].reverse().find((p) => p[0] <= y) || pts[0], hi = pts.find((p) => p[0] >= y) || pts[pts.length - 1];
  return lo[0] === hi[0] ? lo[1] : lo[1] + ((hi[1] - lo[1]) * (y - lo[0])) / (hi[0] - lo[0]);
}
const retido = (T, k, y) => { let r = null; for (const e of T) if (e.y <= y && e[k]) r = e[k]; return r; };

// ---- montagem de um atlas/foco ----
const NOTA_2025 = "2025: petróleo por região do Energy Institute 2026 ou só o total, sem detalhe por país (o BACI termina em 2024)";
const NOTA_2026 = "2026: ainda sem estatística de comércio por país; o atlas não repete os números de 2025";
const OIL_KEYS = ["oe", "oi", "de", "di"];

function monta(cfg) {
  const T = clone(cfg.trade), TT = clone(cfg.ttot);
  const porAno = new Map(T.map((e) => [e.y, e]));
  const out = T.filter((e) => e.y < Y0);
  const o = {}, d = {};
  for (const [y, v] of Object.entries(TT.o || {})) if (+y < Y0) o[y] = v;
  const srcOil = {}, srcGas = {};
  for (let y = Y0; y <= YFIM; y++) {
    const old = porAno.get(y), e = { y };
    if (old?.brk && y < YFIM) e.brk = old.brk;
    let gas = {}, dv = {}, nd = {};
    if (y < YFIM) for (const k of ["ge", "gi"]) if (old?.[k]) gas[k] = old[k];
    const g = cfg.gas ? cfg.gas(y, T) : null;
    if (g) { Object.assign(gas, g.k); Object.assign(dv, g.dv); Object.assign(nd, g.nd); }
    srcGas[y] = g ? g.src : cfg.gasSrcBase(y);
    if (y <= YEI) {
      const r = cfg.oil(y, T, TT);
      Object.assign(dv, r.dv); Object.assign(nd, r.nd);
      for (const k of OIL_KEYS) e[k] = r[k] || {}; // sempre presentes: um ano sem dado não herda o anterior
      // o último ano não pode ficar sem a chave: a interface interpolaria até o {} de 2026
      if (y === YEI) for (const k of ["ge", "gi"]) if (!gas[k]) { const h = retido(out, k, y); if (h && Object.keys(h).length) gas[k] = h; }
      if (r.to != null) o[y] = Math.round(r.to);
      if (r.td != null && r.td >= 0.5) d[y] = Math.round(r.td);
      srcOil[y] = r.src;
      if (y === YEI) e.n = NOTA_2025;
      else if (old?.n && !/^Estimativa/.test(old.n)) e.n = old.n;
    } else {
      for (const k of [...OIL_KEYS, "ge", "gi"]) e[k] = {};
      gas = {};
      e.n = NOTA_2026; srcOil[y] = NOTA_2026; srcGas[y] = NOTA_2026;
    }
    Object.assign(e, gas);
    if (Object.keys(nd).length) e.nd = nd;
    if (Object.keys(dv).length) e.dv = dv;
    out.push(e);
  }
  const g = {};
  for (const [y, v] of Object.entries(TT.g || {})) if (+y < YFIM) g[y] = v;
  return { trade: out, ttot: Object.keys(d).length ? { o, d, g } : { o, g }, srcOil, srcGas };
}

const BACI = "BACI 202601 (CEPII)";
const txtBruto = (total) => `Petróleo bruto (HS 2709): total de ${total}; valor por país do ${BACI} (7,33 barris/t), sem ajuste ao total; a diferença aparece como não discriminado`;
const txtDeriv = `Derivados (HS 2710): ${BACI}, 7,63 barris/t`;
const EI24 = "Energy Institute 2026 (Oil - Trade movements in 24-25)";

function derivados(c, y, eiNome, r) {
  if (y === YEI) {
    if (!eiNome) return;
    const t = D.ei.oil2425[eiNome]["2025"], col = { US: "US", Russia: "Russia" }[eiNome], rot = "Energy Institute 2026";
    r.de = eiExporta("product", eiNome === "United Arab Emirates" ? "UAE" : eiNome); r.td = t.de;
    confere(r, "de", soma(r.de), t.de, nota(c, "de", y, soma(r.de), t.de, rot, "EI", "A tabela por região do EI"));
    if (col) { r.di = eiImporta("product", col); confere(r, "di", soma(r.di), t.di, nota(c, "di", y, soma(r.di), t.di, rot, "EI", "A tabela por região do EI")); }
    return;
  }
  const ei = eiNome && y === 2024 ? D.ei.oil2425[eiNome]["2024"] : null;
  r.de = reparte(D.baci[c].d.x[y], "d"); r.di = reparte(D.baci[c].d.m[y], "d");
  r.td = ei ? ei.de : bt(c, "d", "x", y);
  if (ei) for (const [k, s] of [["de", "x"], ["di", "m"]]) confere(r, k, bt(c, "d", s, y), ei[k], nota(c, k, y, bt(c, "d", s, y), ei[k], "Energy Institute 2026", "EI24"));
}

// ---- Brasil, EUA, Rússia ----
const anp = (k, y) => { const v = D.anp_volume[k][y]; return v ? v * M3_KBPD : null; };
function gasBase(tsrc) { return (y) => { const r = tsrc.find((x) => y <= x[0]) || tsrc[tsrc.length - 1]; return `Nível C (série anterior do atlas, ainda não refeita): ${r[2]}`; }; }
const eiGas = (bloco, linha, y) => D.ei.gasTrade[bloco]?.[linha]?.[y] ?? 0;

const PAISES = {
  brasil: {
    oil(y) {
      const c = "BRA", r = {};
      if (y === YEI) {
        r.to = anp("oe", y); r.oe = { [SEM]: rnd(r.to) }; r.oi = { [SEM]: rnd(anp("oi", y)) };
        r.src = "2025: totais de petróleo bruto da ANP; sem detalhe por país (o BACI termina em 2024)";
        return r;
      }
      r.to = y >= 2000 ? anp("oe", y) : bt(c, "o", "x", y);
      const ti = y >= 2000 ? anp("oi", y) : bt(c, "o", "m", y);
      r.oe = reparte(D.baci[c].o.x[y], "o"); r.oi = reparte(D.baci[c].o.m[y], "o");
      confere(r, "oe", bt(c, "o", "x", y), r.to, nota(c, "oe", y, bt(c, "o", "x", y), r.to, "ANP"));
      confere(r, "oi", bt(c, "o", "m", y), ti, nota(c, "oi", y, bt(c, "o", "m", y), ti, "ANP"));
      derivados(c, y, null, r);
      r.src = `${txtBruto(y >= 2000 ? "ANP (volumes de importação e exportação)" : BACI)}. ${txtDeriv}`;
      return r;
    },
    gas(y) {
      if (y === YEI) {
        const gi = gas25imp("pipe", "Brazil", COL_PIPE); somaEm(gi, gas25imp("lng", "Brazil", COL_LNG));
        return { k: { gi }, src: "Energy Institute 2026 (Gas trade 2025: duto e GNL, por país)" };
      }
      if (y < 2000) return null;
      const gi = {}, r = {}, duto = eiGas("Brazil", "Pipeline imports", y);
      if (duto > 0.05) gi["Bolívia"] = rg(duto);
      somaEm(gi, lng("BRA", "m", y, D.ei.lngImports.Brazil?.[y] ?? 0, r));
      return { ...r, k: { gi }, src: `Duto: Energy Institute 2026 (importação por duto, essencialmente Bolívia; inclui o pouco vindo da Argentina). GNL: total do EI 2026, divisão por país do ${BACI} (HS 271111)` };
    },
  },
  eua: {
    oil(y, T, TT) {
      const c = "USA", r = {};
      if (y === YEI) {
        const t = D.ei.oil2425.US["2025"];
        r.to = t.oe; r.oe = eiExporta("crude", "US"); r.oi = eiImporta("crude", "US");
        for (const [k, v] of [["oe", t.oe], ["oi", t.oi]]) confere(r, k, soma(r[k]), v, nota(c, k, y, soma(r[k]), v, "Energy Institute 2026", "EI", "A tabela por região do EI"));
        derivados(c, y, "US", r);
        r.src = "2025: Energy Institute 2026, por região de destino e de origem, sem detalhe por país";
        return r;
      }
      const eia = y >= 2015 && y <= 2023 ? TT.o[y] : null, ei = y === 2024 ? D.ei.oil2425.US["2024"] : null;
      r.to = ei ? ei.oe : eia ?? bt(c, "o", "x", y);
      const ti = ei ? ei.oi : bt(c, "o", "m", y);
      r.oe = reparte(D.baci[c].o.x[y], "o"); r.oi = reparte(D.baci[c].o.m[y], "o");
      confere(r, "oe", bt(c, "o", "x", y), r.to, nota(c, "oe", y, bt(c, "o", "x", y), r.to, ei ? "Energy Institute 2026" : "EIA"));
      confere(r, "oi", bt(c, "o", "m", y), ti, nota(c, "oi", y, bt(c, "o", "m", y), ti, "Energy Institute 2026"));
      derivados(c, y, "US", r);
      r.src = `${txtBruto(ei ? EI24 : eia != null ? "exportação da EIA (importação: " + BACI + ")" : BACI)}. ${txtDeriv}${ei ? "; total do EI 2026" : ""}`;
      return r;
    },
    gas(y, T) {
      const lngSrc = `GNL: total do EI 2026, divisão por país do ${BACI} (HS 271111)`;
      if (y === YEI) {
        const ge = gas25exp("pipe", "US"); somaEm(ge, gas25exp("lng", "US"));
        const gi = gas25imp("pipe", "US", COL_PIPE); somaEm(gi, gas25imp("lng", "US", COL_LNG));
        return { k: { ge, gi }, src: "Energy Institute 2026 (Gas trade 2025: duto e GNL, por destino e origem)" };
      }
      if (y < 2000) return null;
      const ge = {}, gi = {}, r = {}, pe = eiGas("US", "Pipeline exports", y), pi = eiGas("US", "Pipeline imports", y);
      const rc = razaoBase(T, "ge", "Canadá", "México", y);
      if (pe > 0.05) { ge["Canadá"] = rg(pe * rc); ge["México"] = rg(pe * (1 - rc)); }
      somaEm(ge, lng("USA", "x", y, eiGas("US", "LNG exports", y), r));
      if (pi > 0.05) gi["Canadá"] = rg(pi);
      somaEm(gi, lng("USA", "m", y, eiGas("US", "LNG imports", y), r));
      return { ...r, k: { ge, gi }, src: `Duto: totais do EI 2026 (a divisão Canadá/México na exportação é estimativa do atlas). ${lngSrc}` };
    },
  },
  russia: {
    oil(y) {
      const c = "RUS", r = {};
      if (y === YEI) {
        const t = D.ei.oil2425.Russia["2025"];
        r.to = t.oe; r.oe = eiExporta("crude", "Russia");
        confere(r, "oe", soma(r.oe), t.oe, nota(c, "oe", y, soma(r.oe), t.oe, "Energy Institute 2026", "EI", "A tabela por região do EI"));
        derivados(c, y, "Russia", r); delete r.di; if (r.dv) delete r.dv.di; if (r.nd) delete r.nd.di;
        r.src = "2025: Energy Institute 2026, por região de destino, sem detalhe por país";
        return r;
      }
      const ei = y === 2024 ? D.ei.oil2425.Russia["2024"] : null;
      r.to = ei ? ei.oe : bt(c, "o", "x", y);
      r.oe = reparte(D.baci[c].o.x[y], "o");
      if (ei) confere(r, "oe", bt(c, "o", "x", y), r.to, nota(c, "oe", y, bt(c, "o", "x", y), r.to, "Energy Institute 2026"));
      r.oi = bt(c, "o", "m", y) >= 5 ? reparte(D.baci[c].o.m[y], "o") : {};
      derivados(c, y, "Russia", r); delete r.di; if (r.dv) delete r.dv.di; if (r.nd) delete r.nd.di;
      r.src = `${txtBruto(ei ? EI24 : BACI)}. ${txtDeriv}${ei ? "; total do EI 2026" : ""}${y >= 2022 ? ". Desde 2022 a Rússia não publica alfândega: o BACI depende do que os compradores declaram" : ""}${y === 1995 ? ". Em 1995 o BACI cobre mal o comércio com a CEI" : ""}`;
      return r;
    },
    gas(y) {
      if (y !== YEI) return null;
      const ge = gas25exp("pipe", "Russian Federation"); somaEm(ge, gas25exp("lng", "Russian Federation"));
      return { k: { ge }, src: "Energy Institute 2026 (Gas trade 2025: duto e GNL, por país ou região de destino)" };
    },
  },
};

// ---- Oriente Médio ----
const OM = { sa: "SAU", ir: "IRN", iq: "IRQ", kw: "KWT", ae: "ARE", qa: "QAT", om: "OMN", bh: "BHR" };
const OM_EI = { sa: "Saudi Arabia", iq: "Iraq", kw: "Kuwait", ae: "United Arab Emirates" };
const OM_GNL = { qa: "Qatar", om: "Oman", ae: "United Arab Emirates" };
const ASB = "OPEP, Annual Statistical Bulletin 2026 (Table 5.2)";

function omBase(k, B) {
  const ts = B.TSRCS[k] || B.TSRCS[""];
  return { at: (y) => { let r = null; for (const x of ts) { if (x[0] <= y) r = x; else break; } return r || ts[0]; }, ts };
}
const base0 = (k, y) => omBase(k, BASE["oriente-medio"]).at(y)[1];
function omOil(k, y, T, TT) {
  const c = OM[k], r = {}, ofi = TT.o[y];
  if (k === "bh") {
    // O bruto exportado em nome do Bahrein (Abu Safah, vendido pela Aramco) não aparece no BACI: fica a série anterior.
    if (y < YEI) { r.oe = clone(retido(T, "oe", y) || {}); r.oi = reparte(D.baci[c].o.m[y], "o"); derivados(c, y, null, r); }
    if (TT.o[y] != null) r.to = TT.o[y];
    r.src = y < YEI ? `ESTIMATIVA do atlas para a exportação de bruto (o BACI não registra o óleo de Abu Safah). Importação de bruto: ${BACI}. ${txtDeriv}` : "2025: sem dado por país nas fontes do atlas";
    return r;
  }
  if (ofi != null) r.to = ofi;
  if (y === YEI) {
    if (OM_EI[k]) {
      r.oe = eiExporta("crude", OM_EI[k] === "United Arab Emirates" ? "UAE" : OM_EI[k]);
      confere(r, "oe", soma(r.oe), ofi, nota(c, "oe", y, soma(r.oe), ofi, "OPEP", "EI", "A tabela por região do EI"));
      derivados(c, y, OM_EI[k], r);
      r.src = `2025: total da ${ASB}; divisão por região de destino do Energy Institute 2026, sem detalhe por país`;
    } else {
      r.oe = ofi > 0 ? { [SEM]: rnd(ofi) } : {};
      r.src = `2025: total da ${ASB}; sem detalhe por país`;
    }
    return r;
  }
  const b = bt(c, "o", "x", y), total = ofi ?? b;
  if (k === "ir" && y >= 2020) {
    r.oe = clone(retido(T, "oe", y) || {});
    (r.dv ||= {}).oe = `O BACI registra ≈ ${nf(b)} kbpd, contra ${nf(total)} no total oficial (OPEP); os destinos são estimativa do atlas. Motivo: ${causa(c, "oe", y, b / total)}.`;
    r.src = `ESTIMATIVA do atlas: com as sanções, o BACI quase não registra o bruto do Irã (${Math.round(b)} kbpd em ${y}). ${txtDeriv}`;
  } else {
    const cob = total > 0 ? Math.round((b / total) * 100) : null;
    // O Catar fica de fora da trava: o HS 2709 inclui condensado e o total da OPEP, não.
    if (cob != null && (cob < 60 || cob > 120) && k !== "qa") {
      (r.dv ||= {}).oe = `O BACI soma ≈ ${nf(b)} kbpd, ${cob}% do total oficial (OPEP: ${nf(total)}), fora da faixa de 60% a 120%: a divisão por país do BACI foi descartada. Motivo: ${causa(c, "oe", y, b / total)}.`;
      const ant = T.find((e) => e.y === y && e.oe && Object.keys(e.oe).length);
      if (ant) {
        r.oe = clone(ant.oe);
        const t0 = base0(k, y);
        r.src = `Total da ${ASB}. O BACI soma ${cob}% desse total neste ano e não serve para dividir por país; vale a série anterior do atlas: ${/UN Comtrade/.test(t0) ? t0 : "ESTIMATIVA: " + t0}. ${txtDeriv}`;
      } else {
        r.oe = { [SEM]: rnd(total) };
        r.src = `Total da ${ASB}; o BACI soma ${cob}% desse total neste ano e não serve para dividir por país. ${txtDeriv}`;
      }
    } else {
      confere(r, "oe", b, total, nota(c, "oe", y, b, total, "OPEP"));
      r.oe = reparte(D.baci[c].o.x[y], "o");
      r.src = `${txtBruto(ASB)}${cob != null && (cob < 85 || cob > 115) ? `. Atenção: o BACI soma ${cob}% desse total neste ano; a divisão por país é menos segura` : ""}. ${txtDeriv}`;
    }
  }
  const ti = bt(c, "o", "m", y);
  if (ti >= 20) r.oi = reparte(D.baci[c].o.m[y], "o"); else r.oi = {};
  derivados(c, y, OM_EI[k], r);
  return r;
}
function omGas(k, y, T) {
  if (y === YEI) {
    if (OM_GNL[k]) {
      const col = { qa: "Qatar", om: "Oman", ae: "Arab Emirates" }[k], acc = {};
      const lngCol = Object.keys(D.ei.gas2025.lng["Total exports"]).find((x) => x.includes(col));
      gas25exp("lng", lngCol, acc);
      if (k === "qa") gas25exp("pipe", "Qatar", acc);
      return { k: { ge: acc }, src: "Energy Institute 2026 (Gas trade 2025: duto e GNL, por destino)" };
    }
    if (k === "ir") return { k: { ge: gas25exp("pipe", "Iran") }, src: "Energy Institute 2026 (Gas trade 2025: duto, por região de destino)" };
    return null;
  }
  if (!OM_GNL[k] || y < 2000) return null;
  const r = {}, ge = lng(OM[k], "x", y, D.ei.lngExports[OM_GNL[k]]?.[y] ?? 0, r);
  if (!Object.keys(ge).length) return null;
  if (k === "qa" && y >= 2007) {
    const old = retido(T, "ge", y) || {};
    for (const p of ["Emirados Árabes", "Omã"]) if (old[p]) ge[p] = rg((ge[p] || 0) + old[p]);
  }
  return { ...r, k: { ge }, src: `GNL: total do EI 2026, divisão por país do ${BACI} (HS 271111)${k === "qa" && y >= 2007 ? ". Gás por duto (Dolphin, para Emirados e Omã): ESTIMATIVA anterior do atlas" : ""}` };
}

function geraOM() {
  const B = BASE["oriente-medio"], TRADES = {}, TTOTS = {}, TSRCS = {}, res = {};
  for (const k of Object.keys(OM)) {
    const base = omBase(k, B);
    res[k] = monta({
      trade: B.TRADES[k], ttot: B.TTOTS[k],
      oil: (y, T, TT) => omOil(k, y, T, TT),
      gas: (y, T) => omGas(k, y, T),
      gasSrcBase: (y) => { const t = base.at(y)[2]; return !t || t === "—" ? "—" : `Nível C (série anterior do atlas, ainda não refeita): ${t}`; },
    });
  }
  // visão Região: soma dos países, sem o comércio entre eles
  const dentro = new Set(Object.values(OM)), base = omBase("", B);
  res[""] = monta({
    trade: B.TRADES[""], ttot: B.TTOTS[""],
    oil(y, T, TT) {
      const r = { to: TT.o[y] };
      if (y === YEI) {
        const acc = { crude: {}, product: {} };
        for (const kind of ["crude", "product"]) for (const l of ["Iraq", "Kuwait", "Saudi Arabia", "UAE", "Other Middle East"])
          for (const [dst, v] of Object.entries(D.ei.interarea2025[kind][l])) if (dst !== "_total" && dst !== "Middle East") acc[kind][dst] = (acc[kind][dst] || 0) + v;
        r.oe = regioes(acc.crude, "o"); r.de = regioes(acc.product, "d");
        r.td = soma(r.de);
        r.src = "2025: Energy Institute 2026, Oriente Médio por região de destino (sem o comércio dentro da região), sem detalhe por país";
        return r;
      }
      const oe = {}, de = {};
      r.td = 0;
      for (const [k, c] of Object.entries(OM)) {
        const e = res[k].trade.find((x) => x.y === y);
        if (k !== "bh") for (const [p, v] of Object.entries(e.oe || {})) oe[p] = (oe[p] || 0) + v;
        const cell = D.baci[c].d.x[y], td = res[k].ttot.d?.[y] || 0;
        if (cell) for (const [p, t] of Object.entries(cell.p)) if (!dentro.has(p)) { const v = kbpd(t, "d"); de[nome(p)] = (de[nome(p)] || 0) + v; r.td += v; }
      }
      const nomesDentro = new Set([...dentro].map(nome));
      const corta = (o2) => ordena(Object.fromEntries(Object.entries(o2).filter(([p, v]) => !nomesDentro.has(p) && p !== "Outros" && v >= 5).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([p, v]) => [p, rnd(v)])));
      r.oe = corta(oe); r.de = corta(de);
      r.src = `${txtBruto(`soma dos países (${ASB})`)}, sem o comércio entre os oito países. Irã desde 2020: estimativa do atlas. ${txtDeriv}`;
      return r;
    },
    gasSrcBase: (y) => { const t = base.at(y)[2]; return !t || t === "—" ? "—" : `Nível C (série anterior do atlas, ainda não refeita): ${t}`; },
  });
  for (const k of ["", ...Object.keys(OM)]) {
    TRADES[k] = res[k].trade; TTOTS[k] = res[k].ttot;
    const old = (B.TSRCS[k] || B.TSRCS[""]).filter((x) => x[0] < Y0);
    const marca = (t) => (!t || t === "—" || /^ESTIMATIVA|^UN Comtrade/.test(t) ? t : `ESTIMATIVA: ${t}`);
    TSRCS[k] = [...old.map((x) => [x[0], marca(x[1]), x[2]])];
    for (let y = Y0; y <= YFIM; y++) TSRCS[k].push([y, res[k].srcOil[y], res[k].srcGas[y]]);
  }
  return { TRADES, TTOTS, TSRCS };
}

function gera(a) {
  if (a === "oriente-medio") return geraOM();
  const B = BASE[a], P = PAISES[a];
  const r = monta({ trade: B.TRADE, ttot: B.TTOT, oil: P.oil, gas: P.gas, gasSrcBase: gasBase(B.TSRC) });
  const nivelC = (t) => `Nível C · estimativa do atlas, anterior à série por país do BACI (que começa em 1995). ${t}`;
  const TSRC = [];
  for (const x of B.TSRC) {
    TSRC.push([Math.min(x[0], Y0 - 1), nivelC(x[1]), x[2] === "—" ? "—" : `Nível C (série anterior do atlas): ${x[2]}`]);
    if (x[0] >= Y0 - 1) break;
  }
  for (let y = Y0; y <= YFIM; y++) TSRC.push([y, r.srcOil[y], r.srcGas[y]]);
  return { TRADE: r.trade, TTOT: r.ttot, TSRC };
}

const args = process.argv.slice(2), check = args.includes("--check");
const alvo = args.filter((x) => !x.startsWith("--"));
let dif = 0;
for (const a of alvo.length ? alvo : ["brasil", "eua", "russia", "oriente-medio"]) {
  const f = path.join(ROOT, `public/atlas-${a}/data.js`);
  let s = fs.readFileSync(f, "utf8");
  const antes = s;
  for (const [n, v] of Object.entries(gera(a))) {
    const re = new RegExp(`^const ${n}=.*;(\\r?)$`, "m");
    if (!re.test(s)) throw new Error(`${a}: linha "const ${n}=" não encontrada`);
    s = s.replace(re, (_, cr) => `const ${n}=${JSON.stringify(v)};${cr}`);
  }
  if (s === antes) console.log(`${a}: sem mudança`);
  else if (check) { console.log(`${a}: DESATUALIZADO em relação a scripts/ingest/baci`); dif++; }
  else { fs.writeFileSync(f, s); console.log(`${a}: atualizado`); }
}
process.exit(dif ? 1 : 0);
