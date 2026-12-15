// Regrava public/atlas-shared/world_prod.json em kbpd (petróleo) e Mm³/d (gás), a partir do EI 2026.
// Uso: python scripts/world-build/ei_extrai_prod.py   (só se a planilha mudou)  &&  node scripts/world-build/build_world_prod.mjs  (npm run build:world)
// Petróleo 1965+: aba "Oil Production - barrels" (bruto + condensado + LGN). Gás 1970+: aba "Gas Production - Bcm" x 1000/365.
// Antes disso: valores antigos (The Shift Data Portal, Mtep) convertidos uma vez (petróleo x 20,08; gás x 3,1863), com aviso de quebra em "brk".
// 2026: o valor antigo (estimativa) vira variação sobre 2025 do EI; países cujo 2026 repetia 2025 ficam sem ponto.
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const P = path.join(ROOT, "public/atlas-shared/world_prod.json");
const EI = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/world-build/ei_prod.json"), "utf8"));
const OLDSRC = path.join(ROOT, "scripts/world-build/world_prod_shift.json"); // cópia congelada do arquivo antigo (Mtep)
if (!fs.existsSync(OLDSRC)) fs.copyFileSync(P, OLDSRC);
const OLD = JSON.parse(fs.readFileSync(OLDSRC, "utf8"));
const KO = 20.08, KG = 3.1863, BCMD = 1000 / 365;
const MAP = { "Argélia": "Algeria", Angola: "Angola", "Austrália": "Australia", Brasil: "Brazil", "Canadá": "Canada", China: "China", Egito: "Egypt",
  "Indonésia": "Indonesia", "Irã": "Iran", Iraque: "Iraq", "Cazaquistão": "Kazakhstan", Kuwait: "Kuwait", "Líbia": "Libya", "Malásia": "Malaysia",
  "México": "Mexico", "Países Baixos": "Netherlands", "Nigéria": "Nigeria", Noruega: "Norway", Catar: "Qatar", "Rússia": "Russian Federation",
  "Arábia Saudita": "Saudi Arabia", "Turcomenistão": "Turkmenistan", URSS: "USSR", "Emirados Árabes": "United Arab Emirates", "Reino Unido": "United Kingdom",
  "Estados Unidos": "US", "Uzbequistão": "Uzbekistan", Venezuela: "Venezuela", Mundo: "Total World" };
const Y_O = 1965, Y_G = 1970, LAST = 2025;
const get = (k, n, y) => { const v = EI[k][n]?.[String(y)]; return typeof v === "number" ? v : null; };
const old = (a, y) => { if (!a) return null; const i = y - a[0]; return i >= 0 && i < a[1].length ? a[1][i] : null; };
const r = (v, k) => v == null ? null : k === "o" ? Math.round(v) : Math.round(v * 10) / 10;
// série de um país: EI onde houver, senão antigo convertido; 2026 = EI2025 x (antigo2026/antigo2025)
function serie(oldArr, eiName, k) {
  const ek = k === "o" ? "oil" : "gas", f = k === "o" ? 1 : BCMD, fo = k === "o" ? KO : KG, y0 = oldArr ? oldArr[0] : 9999;
  let first = null; for (let y = 1900; y <= LAST; y++) if (eiName && get(ek, eiName, y) != null) { first = y; break; }
  const out = [], ys = y0;
  const hasEI = y => eiName && get(ek, eiName, y) != null;
  let start = Math.min(y0, first ?? 9999); const vals = [];
  for (let y = start; y <= 2026; y++) {
    let v = null;
    if (y <= LAST) v = hasEI(y) ? get(ek, eiName, y) * f : (first == null || y < first ? (old(oldArr, y) == null ? null : old(oldArr, y) * fo) : null);
    else { const a = old(oldArr, 2025), b = old(oldArr, 2026), e = vals[vals.length - 1]; v = (a && b != null && e != null && b !== a) ? e * b / a : null; }
    vals.push(v == null ? null : r(v, k));
  }
  while (vals.length && vals[vals.length - 1] == null) vals.pop();
  return [start, vals];
}
const out = { u: "kbpd / Mm³/d", src: "Energy Institute, Statistical Review of World Energy 2026 (petróleo: barris/dia, bruto + condensado + LGN; gás: bcm convertidos em Mm³/d). Antes de 1965 (petróleo) e 1970 (gás): The Shift Data Portal, exceto Brasil (série do atlas do Brasil: IBGE e Petrobras no petróleo; estimativa de gás comercializado) e URSS nos anos com ponto no atlas da Rússia. Rússia desde 1985; até 1984 o produtor é a URSS (a RSFSR está só no atlas da Rússia); URSS de 1985 a 1991: \"Total CIS\" do Energy Institute, que se sobrepõe à Rússia e não deve ser somada a ela. 2026: estimativa (variação das projeções EIA STEO/ANP/OPEP sobre o valor do EI de 2025).",
  c: {}, b: {}, opec: OLD.opec,
  brk: { o: [Y_O, "até 1964, The Shift Data Portal (convertido de Mtep, só petróleo bruto); desde 1965, Energy Institute (bruto, condensado e LGN). Parte do salto é efeito da troca."],
         g: [Y_G, "até 1969, The Shift Data Portal (convertido de Mtep); desde 1970, Energy Institute (produção em bcm)."] } };
for (const [pt, ser] of Object.entries(OLD.c)) {
  const en = MAP[pt]; out.c[pt] = {};
  for (const k of ["o", "g"]) {
    if (pt === "URSS") { // EI cobre 1965–1984 (barris); depois, vazio
      const a = ser[k]; const vals = []; const y0 = a[0];
      for (let y = y0; y <= 2026; y++) { const e = k === "o" ? get("oil", en, y) : get("gas", en, y); const ov = old(a, y);
        vals.push(e != null ? r(k === "o" ? e : e * BCMD, k) : (ov != null ? r(ov * (k === "o" ? KO : KG), k) : null)); }
      while (vals.length && vals[vals.length - 1] == null) vals.pop(); out.c[pt][k] = [y0, vals]; continue;
    }
    if (ser[k]) out.c[pt][k] = serie(ser[k], pt === "Países Baixos" && k === "o" ? null : en, k);
  }
}
// Brasil 2026: a mesma projeção do atlas do Brasil (petróleo: EIA STEO; gás: ANP)
const br26 = n => new Function("return " + fs.readFileSync(path.join(ROOT, "public/atlas-brasil/data.js"), "utf8").match(new RegExp("^const " + n + "=(\\{.*?\\});", "m"))[1])()[2026];
for (const [k, v] of [["o", Math.round(br26("OIL"))], ["g", Math.round(br26("GAS") * 10) / 10]]) { const s = out.c["Brasil"][k]; while (s[1].length < 2026 - s[0]) s[1].push(null); s[1][2026 - s[0]] = v; }
// ——— série histórica única (auditoria de fontes, fase E) ———
// Antes do EI, o ponto de cada país vem do data.js do atlas dele: o gráfico Mundo mostra o mesmo número que o atlas.
const atlasObj = (a, n) => new Function("return " + fs.readFileSync(path.join(ROOT, `public/atlas-${a}/data.js`), "utf8").match(new RegExp("^const " + n + "=(\\{.*?\\});", "m"))[1])();
const hr = v => v < 10 ? Math.round(v * 100) / 100 : Math.round(v * 10) / 10;
function historica(pais, k, ano, fn) { // fn(y, valorAtual) -> valor do ano
  const s = out.c[pais][k], m = new Map(); s[1].forEach((v, i) => { if (v != null) m.set(s[0] + i, v); });
  fn(m, ano); const ys = [...m.keys()].sort((a, b) => a - b), y0 = ys[0], yN = ys[ys.length - 1];
  out.c[pais][k] = [y0, Array.from({ length: yN - y0 + 1 }, (_, i) => m.has(y0 + i) ? m.get(y0 + i) : null)];
}
const soAtlas = serie => (m, ano) => { for (const y of [...m.keys()]) if (y < ano) m.delete(y); for (const [y, v] of Object.entries(serie)) if (+y < ano) m.set(+y, hr(v)); };
historica("Brasil", "o", Y_O, soAtlas(atlasObj("brasil", "OIL")));
historica("Brasil", "g", Y_G, soAtlas(atlasObj("brasil", "GAS")));
// Rússia: só existe como série própria desde 1985 (o EI traz zero antes). A RSFSR de 1960–1980 fica no atlas da Rússia, rotulada.
for (const k of ["o", "g"]) historica("Rússia", k, 1985, m => { for (const y of [...m.keys()]) if (y < 1985) m.delete(y); });
// URSS: nos anos em que o atlas da Rússia tem ponto (OILT/GAST), vale o atlas; demais anos antes do EI, The Shift; 1985–1991, "Total CIS" do EI.
for (const [k, n, ano] of [["o", "OILT", Y_O], ["g", "GAST", Y_G]]) historica("URSS", k, ano, m => {
  for (const y of [...m.keys()]) if (y >= 1985) m.delete(y);
  for (const [y, v] of Object.entries(atlasObj("russia", n))) if (+y < ano && +y >= Math.min(...m.keys())) m.set(+y, hr(v));
  for (let y = 1985; y <= 1991; y++) { const e = get(k === "o" ? "oil" : "gas", "Total CIS", y); if (e) m.set(y, r(k === "o" ? e : e * BCMD, k)); }
});
// 2026 do petróleo dos países do Golfo: a mesma projeção (EIA STEO) do atlas do Oriente Médio
const omProd = new Function("return " + fs.readFileSync(path.join(ROOT, "public/atlas-oriente-medio/data.js"), "utf8").match(/^const PROD=(\{.*?\});/m)[1])();
for (const [pt, id] of [["Arábia Saudita", "sa"], ["Irã", "ir"], ["Iraque", "iq"], ["Kuwait", "kw"], ["Emirados Árabes", "ae"], ["Catar", "qa"], ["Omã", "om"], ["Bahrein", "bh"]])
  if (out.c[pt]?.o) historica(pt, "o", 2026, m => m.set(2026, omProd[id].o[2026]));
// ——— blocos ———
const names = { Iran: "Iran", Iraq: "Iraq", Kuwait: "Kuwait", "Saudi Arabia": "Saudi Arabia", Venezuela: "Venezuela", Qatar: "Qatar", Indonesia: "Indonesia", Libya: "Libya",
  "United Arab Emirates": "United Arab Emirates", Algeria: "Algeria", Nigeria: "Nigeria", Ecuador: "Ecuador", Gabon: "Gabon", Angola: "Angola", "Equatorial Guinea": "Equatorial Guinea", Congo: "Republic of Congo" };
const plusN = ["Russian Federation", "Kazakhstan", "Mexico", "Oman", "Azerbaijan", "Malaysia", "Brunei", "Sudan", "South Sudan", "Bahrain"];
const members = y => Object.entries(OLD.opec).filter(([, rs]) => rs.some(([a, b]) => y >= a && y <= b)).map(([m]) => names[m] || m);
function blk(name, k) {
  const ek = k === "o" ? "oil" : "gas", f = k === "o" ? 1 : BCMD, fo = k === "o" ? KO : KG, yE = k === "o" ? Y_O : Y_G, oa = OLD.b[name]?.[k];
  const y0 = oa ? oa[0] : yE, vals = [];
  for (let y = y0; y <= 2026; y++) {
    let v = null;
    if (y < yE) v = old(oa, y) == null ? null : old(oa, y) * fo;
    else if (y <= LAST) {
      if (name === "Oriente Médio") v = get(ek, "Total Middle East", y);
      else { const ms = members(y); let s = 0; ms.forEach(m => s += get(ek, m, y) || 0);
        if (name === "OPEP+") { plusN.forEach(m => s += get(ek, m, y) || 0); if (get(ek, "Russian Federation", y) == null) s += get(ek, "USSR", y) || 0; } v = s; }
      if (v != null) v *= f;
    } else { const a = old(oa, 2025), b = old(oa, 2026), e = vals[vals.length - 1]; v = (a && b != null && e != null) ? e * b / a : null; }
    vals.push(v == null ? null : r(v, k));
  }
  return [y0, vals];
}
for (const n of Object.keys(OLD.b)) { out.b[n] = {}; for (const k of ["o", "g"]) if (OLD.b[n][k]) out.b[n][k] = blk(n, k); }
// Petróleo em 2026 dos blocos e do Mundo: valor de 2025 × variação 2025→2026 no EIA STEO de dez/2026 (líquidos totais, Mb/d).
// OPEP: Table 3c (11 membros) + Emirados (Table 3b), porque a série do atlas mantém os Emirados. OPEP+: o mesmo + "OPEC+ other participants" (3c).
// Mundo: "World total" (3c). Oriente Médio: variação da soma dos oito países do Golfo no atlas (o STEO não publica esse total).
const sum8 = y => Object.values(omProd).length && ["sa", "ir", "iq", "kw", "ae", "qa", "om", "bh"].reduce((a, id) => a + omProd[id].o[y], 0);
const STEO26 = { "OPEP": (24.53 + 4.18) / (29.33 + 4.34), "OPEP+": (24.53 + 4.18 + 17.00) / (29.33 + 4.34 + 17.40), "Oriente Médio": sum8(2026) / sum8(2025), "Mundo": 101.88 / 106.47 };
for (const [n, f] of Object.entries(STEO26)) { const s = (out.b[n] || out.c[n]).o, i = 2026 - s[0]; while (s[1].length <= i) s[1].push(null); s[1][i] = Math.round(s[1][2025 - s[0]] * f); }
// Gás do Catar em 2026: sem valor, como no atlas do Oriente Médio
if (out.c["Catar"]?.g) historica("Catar", "g", 2026, m => m.delete(2026));
out.src += " Petróleo em 2026 dos países do Golfo, do Brasil, da OPEP, da OPEP+, do Oriente Médio e do Mundo: projeção pelo EIA STEO de dezembro de 2026.";
fs.writeFileSync(P, JSON.stringify(out));
const chk = (n, k, y, alvo) => { const s = (out.c[n] || out.b[n])[k]; const v = s[1][y - s[0]]; console.log(n, k, y, v, alvo ? `(EI ${Math.round(alvo)})` : ""); };
chk("Estados Unidos", "o", 2025, 21065); chk("Estados Unidos", "o", 1965, 9014); chk("Estados Unidos", "o", 1970, 11297); chk("Mundo", "o", 2025, 100590); chk("Mundo", "g", 2025, 11497);
chk("Rússia", "o", 1985, 10863); chk("Brasil", "o", 2025, 3881); chk("Brasil", "g", 2025, 73); chk("OPEP", "o", 2025); chk("OPEP+", "o", 2025); chk("Oriente Médio", "o", 2025);
console.log("2026 sem ponto:", Object.entries(out.c).filter(([, s]) => s.o && s.o[0] + s.o[1].length - 1 < 2026).map(([n]) => n).join(", "));
