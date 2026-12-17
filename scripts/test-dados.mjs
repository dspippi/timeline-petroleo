// Confere os atlas contra o Energy Institute 2026 (scripts/world-build/ei_prod.json) e impede que a conversão de produção volte (auditoria 2026-12).
// Também confere o registro de fontes (data/canonical/) e o que é gerado dele, e imprime a cobertura por nível.
// Uso: npm run test:dados. Tolerância 0,5%; anos 2026 (projeção) e séries antes do início do EI ficam de fora.
import { lerRegistro, derivados } from "./build-fontes.mjs";
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url"; import { execFileSync } from "child_process"; import { espelho } from "./ingest/baci/espelho.mjs";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const rd = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const EI = JSON.parse(rd("scripts/world-build/ei_prod.json")), WP = JSON.parse(rd("public/atlas-shared/world_prod.json"));
const BC = 1000 / 365; let fails = 0, checks = 0;
const bad = m => { fails++; if (fails < 40) console.log("FAIL:", m); };
const near = (a, b) => Math.abs(a - b) <= 0.005 * Math.abs(b) + 0.06;
const obj = (src, n) => { const m = src.match(new RegExp("^const " + n + "=(\\{.*?\\});", "m")); return m ? new Function("return " + m[1])() : null; };
const eiv = (k, n, y) => { const v = EI[k][n]?.[String(y)]; return typeof v === "number" && v !== 0 ? v : null; };
// 1) world_prod.json
const MAP = { "Estados Unidos": "US", "Brasil": "Brazil", "Rússia": "Russian Federation", "Arábia Saudita": "Saudi Arabia", "Irã": "Iran", "Iraque": "Iraq", "Kuwait": "Kuwait", "Emirados Árabes": "United Arab Emirates", "Catar": "Qatar", "China": "China", "Canadá": "Canada", "Noruega": "Norway", "Venezuela": "Venezuela", "Mundo": "Total World" };
for (const [pt, en] of Object.entries(MAP)) for (const k of ["o", "g"]) {
  const s = WP.c[pt]?.[k]; if (!s) continue;
  for (let y = k === "o" ? 1965 : 1970; y <= 2025; y++) {
    const e = eiv(k === "o" ? "oil" : "gas", en, y), v = s[1][y - s[0]]; if (e == null || v == null) continue;
    checks++; if (!near(v, k === "o" ? e : e * BC)) bad(`world_prod ${pt} ${k} ${y}: ${v} != EI ${k === "o" ? e : e * BC}`);
  }
}
// 2) data.js dos atlas de país
const spec = { brasil: ["Brazil", 1965, 1970], eua: ["US", 1965, 1970], russia: ["Russian Federation", 1985, 1985] };
for (const [a, [en, yo, yg]] of Object.entries(spec)) {
  const src = rd(`public/atlas-${a}/data.js`), OIL = obj(src, "OIL"), GAS = obj(src, "GAS");
  for (let y = yo; y <= 2025; y++) { const e = eiv("oil", en, y); if (e != null && OIL[y] != null) { checks++; if (!near(OIL[y], e)) bad(`${a} OIL ${y}: ${OIL[y]} != EI ${e}`); } }
  for (let y = yg; y <= 2025; y++) { const e = eiv("gas", en, y); if (e != null && GAS[y] != null) { checks++; if (!near(GAS[y], e * BC)) bad(`${a} GAS ${y}: ${GAS[y]} != EI ${e * BC}`); } }
}
// 3) amostras da auditoria
const S = (v, alvo, nome) => { checks++; if (!near(v, alvo)) bad(`${nome}: ${v} != ${alvo}`); };
const us = obj(rd("public/atlas-eua/data.js"), "OIL"), ru = obj(rd("public/atlas-russia/data.js"), "OIL"), br = obj(rd("public/atlas-brasil/data.js"), "OIL");
S(us[2025], 21065, "EUA 2025"); S(us[1965], 9014, "EUA 1965"); S(us[1970], 11297, "EUA 1970"); S(ru[1985], 10863, "Rússia 1985"); S(br[2025], 3881, "Brasil 2025");
const brW = WP.c["Brasil"].o; S(brW[1][2025 - brW[0]], 3881, "Brasil 2025 no Mundo");
const brF = obj(rd("public/atlas-brasil/data.js"), "FPROD"); S(brF["Búzios"].find(p => p[0] === 2025)[1], 750, "Búzios 2025"); if (brF["Mero (Libra)"].find(p => p[0] === 2026)[1] <= 700) bad("Mero 2026 deveria passar de 700");
const om = new Function("window", rd("public/atlas-oriente-medio/data.js").match(/^const PROD=(\{.*?\});/m)[0].replace(/^const /, "return ").replace(/;$/, ""))({});
S(om.om.o[2025], 1002, "Omã petróleo 2025"); S(om.om.g[2025], 125, "Omã gás 2025"); S(om.bh.g[2025], 44, "Bahrein gás 2025");
// 3b) série histórica única: antes do EI, o Mundo repete o atlas (Brasil; URSS nos anos com ponto) e a Rússia só começa em 1985
const wAt = (c, k, y) => { const t = WP.c[c][k]; return t[1][y - t[0]]; };
for (const [c, k, a, n, ate] of [["Brasil", "o", "brasil", "OIL", 1965], ["Brasil", "g", "brasil", "GAS", 1970], ["URSS", "o", "russia", "OILT", 1965], ["URSS", "g", "russia", "GAST", 1970]])
  for (const [y, v] of Object.entries(obj(rd(`public/atlas-${a}/data.js`), n))) { if (+y >= ate || +y < WP.c[c][k][0]) continue; checks++; if (!near(wAt(c, k, +y), v)) bad(`world_prod ${c} ${k} ${y}: ${wAt(c, k, +y)} != atlas ${v}`); }
for (const k of ["o", "g"]) { checks++; if (WP.c["Rússia"][k][0] !== 1985) bad(`world_prod Rússia ${k} deveria começar em 1985`); }
// 3c) as séries de produção da Rússia no data.js são as de scripts/russia-build/series.js
{ const d = rd("public/atlas-russia/data.js").split(/\r?\n/); for (const l of rd("scripts/russia-build/series.js").split(/\r?\n/)) if (l.startsWith("const ")) { checks++; if (!d.includes(l)) bad(`russia-build: ${l.split("=")[0]} difere do data.js`); } }
// 3d) Golfo 2026: o total da região é a soma dos oito países e o Mundo repete o atlas
{ const P = new Function("return " + rd("public/atlas-oriente-medio/data.js").match(/^const PROD=(\{.*?\});/m)[1])();
  checks++; const t = ["sa", "ir", "iq", "kw", "ae", "qa", "om", "bh"].reduce((a, k) => a + P[k].o[2026], 0); if (t !== P[""].o[2026]) bad(`Golfo 2026: total ${P[""].o[2026]} != soma ${t}`);
  for (const [pt, k] of [["Arábia Saudita", "sa"], ["Irã", "ir"], ["Iraque", "iq"], ["Kuwait", "kw"], ["Emirados Árabes", "ae"], ["Catar", "qa"]]) { const s = WP.c[pt].o, v = s[1][2026 - s[0]]; checks++; if (v !== P[k].o[2026]) bad(`world_prod ${pt} 2026: ${v} != atlas ${P[k].o[2026]}`); } }
// 4) a conversão de produção não pode voltar: OIL/GAS/COMPPROD/world_prod não são multiplicados por KO/KG/20.08/WKO
const files = [];
for (const a of ["brasil", "eua", "russia", "oriente-medio"]) for (const f of [`atlas-${a}/index.html`, `atlas-${a}/dados.html`, `atlas-${a}/fluxos.js`, `atlas-${a}-mobile/m.js`]) files.push("public/" + f);
const PROIBIDO = [/\b(OIL|GAS|OILT|GAST|oilD|gasD)\b[^;\n]{0,40}\*\s*(KO|KG|WKO|WKG|20\.08)\b/, /\.v\*(KO|KG)\b/, /COMPPROD[^;\n]{0,40}\*\s*(KO|20\.08)/, /\b(WKO|WKG)\b/];
for (const f of files) { const s = rd(f); PROIBIDO.forEach(re => { checks++; if (re.test(s)) bad(`${f}: conversão de produção voltou (${re})`); }); }
// 5) comércio por país (Fase 3): data.js em dia com scripts/ingest/baci, 2026 sem cópia, espelho entre atlas
{
  checks++;
  try { execFileSync(process.execPath, [path.join(ROOT, "scripts/ingest/baci/aplica.mjs"), "--check"], { stdio: "pipe" }); }
  catch (e) { bad("TRADE/TTOT/TSRC fora de sincronia com scripts/ingest/baci (rode aplica.mjs): " + String(e.stdout || e.message).trim()); }
  const lin = (a, n) => JSON.parse(rd(`public/atlas-${a}/data.js`).match(new RegExp(`^const ${n}=(.*);\\r?$`, "m"))[1]);
  const series = [...["brasil", "eua", "russia"].map(a => [a, lin(a, "TRADE"), lin(a, "TTOT")]), ...Object.entries(lin("oriente-medio", "TRADES")).map(([k, T]) => [`oriente-medio[${k}]`, T, lin("oriente-medio", "TTOTS")[k]])];
  for (const [nome, T, TT] of series) {
    checks++;
    const e = T.find(t => t.y === 2026);
    if (!e || ["oe", "oi", "de", "di", "ge", "gi"].some(k => !e[k] || Object.keys(e[k]).length) || Object.values(TT).some(o => o["2026"] != null)) bad(`${nome}: 2026 deveria estar sem comércio por país`);
    for (let y = 1995; y <= 2025; y++) { checks++; if (!T.some(t => t.y === y)) bad(`${nome}: falta o ano ${y} no comércio`); }
  }
  const r = espelho(); checks += r.pares;
  for (const x of r.novas) bad(`espelho ${x.par} ${x.ano}: ${x.noExportador} kbpd no exportador × ${x.noImportador} no importador (${x.diferenca}%)`);
  console.log(`espelho: ${r.pares} pares-ano, ${r.fora.length} divergências conhecidas ou novas acima de 15%, ${r.novas.length} novas`);
}
// 6) registro de fontes: forma, derivados em sincronia e manifesto
const REG = lerRegistro();
const ok = (cond, msg) => { checks++; if (!cond) bad(msg); };
for (const [f, txt] of Object.entries(derivados(REG)))
  ok(fs.existsSync(path.join(ROOT, f)) && rd(f).replace(/\r\n/g, "\n") === txt, `${f} diferente do registro (rode node scripts/build-fontes.mjs, ou --importar se a edição foi num fontes.js)`);
for (const [id, A] of Object.entries(REG.atlas)) for (const [k, s] of Object.entries(A.series)) {
  let fim = -Infinity;
  for (const [de, ate, cod, tipo, niv] of s.anos) {
    ok(de <= ate && de > fim, `registro ${id}.${k}: intervalo ${de}–${ate} fora de ordem ou sobreposto`); fim = ate;
    ok(A.fontes[cod], `registro ${id}.${k}: fonte "${cod}" não cadastrada`);
    ok(tipo in REG.tipos, `registro ${id}.${k}: tipo "${tipo}" desconhecido`);
    ok(niv === undefined || niv in REG.niveis, `registro ${id}.${k}: nível "${niv}" desconhecido`);
    ok(!(de <= 2026 && ate >= 2026 && ate > 2025 && de < 2026 && tipo !== "est" && k !== "FLD"), `registro ${id}.${k}: 2026 não pode entrar em intervalo oficial`);
  }
}
const MAN = JSON.parse(rd("data/canonical/manifest.json"));
for (const b of MAN.bases) {
  ok(b.id && b.versao && b.url && b.cobertura && b.nivel in REG.niveis, `manifest ${b.id}: falta versão, URL, cobertura ou nível`);
  for (const a of b.arquivos) ok(/^[0-9a-f]{64}$/.test(a.sha256 || "") && a.bytes > 0, `manifest ${b.id}: ${a.caminho} sem hash`);
}
// 7) número sem fonte: todo ano com valor nas séries nacionais precisa de um intervalo no registro
const NAC = { brasil: ["OIL", "GAS"], eua: ["OIL", "GAS"], russia: ["OIL", "GAS", "OILT", "GAST"], "oriente-medio": ["OIL", "GAS"] };
const avisos = [];
for (const [id, ks] of Object.entries(NAC)) {
  const src = rd(`public/atlas-${id}/data.js`);
  for (const k of ks) {
    let T = obj(src, k);
    if (id === "oriente-medio") {
      const P = obj(src, "PROD"), c = k === "OIL" ? "o" : "g"; T = {};
      for (const p of Object.values(P || {})) for (const [y, v] of Object.entries(p[c] || {})) if (v > 0) T[y] = (T[y] || 0) + v;
    }
    ok(T && Object.keys(T).length, `${id} ${k}: série não encontrada em data.js`);
    const anos = REG.atlas[id].series[k].anos, sem = [];
    for (const [y, v] of Object.entries(T || {})) if (v > 0 && !anos.some(r => +y >= r[0] && +y <= r[1])) sem.push(+y);
    ok(!sem.length, `${id} ${k}: ${sem.length} ano(s) com valor em data.js e sem fonte no registro (${Math.min(...sem)}–${Math.max(...sem)}); registre o trecho em data/canonical/registry.json`);
  }
}
// 8) unidade por tela: petróleo em kbpd e gás em Mm³/d no gráfico, na dados.html e no ⓘ do celular
for (const id of Object.keys(REG.atlas)) {
  const h = rd(`public/atlas-${id}/index.html`), d = rd(`public/atlas-${id}/dados.html`);
  ok(/id="cOil"[^\n]*\(kbpd\)/.test(h), `${id}/index.html: série de petróleo sem kbpd no rótulo`);
  ok(/id="cGas"[^\n]*\(Mm³\/d\)/.test(h), `${id}/index.html: série de gás sem Mm³/d no rótulo`);
  ok(/dictCol\("oil",[^\n]*"kbpd"/.test(d) && /dictCol\("gas",[^\n]*"Mm³\/d"/.test(d), `${id}/dados.html: colunas nacionais sem rótulo ou sem unidade`);
  ok(!/dictCol\([^\n]*\$1/.test(d), `${id}/dados.html: rótulo perdido ($1)`);
  ok(/kbpd/.test(REG.atlas[id].celular.s) && /Mm³\/d/.test(REG.atlas[id].celular.s), `${id}: ⓘ do celular sem kbpd ou Mm³/d`);
}
for (const f of ["index.html", "extras.js"]) ok(!/Mtep/.test(rd(`public/atlas-mundo/${f}`)), `atlas-mundo/${f}: rótulo em Mtep`);
// A flag e a faixa de cobertura leem só o registro: nenhum ano ou fonte escrito no componente
{
  const ui = rd("public/atlas-shared/fontes_ui.js").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  ok(!/\b(1[89]\d\d|20\d\d)\b/.test(ui), "fontes_ui.js: ano escrito no código; a flag e a faixa devem ler anos e fontes do registro (fontes.js)");
  ok(!/\b(BACI|Energy Institute|ANP|EIA|OPEP|Petrobras)\b/.test(ui), "fontes_ui.js: nome de fonte escrito no código; use o registro");
}
// A faixa de fontes tem de ficar FORA do grupo recortado (clip-path) do gráfico, senão some acima da plotagem
{
  const ui = rd("public/atlas-shared/fontes_ui.js");
  ok(/cob-bar/.test(ui) && /ownerSVGElement/.test(ui), "fontes_ui.js: a faixa de cobertura precisa ser desenhada fora do grupo recortado (cob-bar)");
  const cm = rd("public/atlas-shared/chart_menu.js");
  ok(/SerMenuM/.test(cm) && /\.chartbar/.test(cm), "chart_menu.js: menu de séries ausente");
  for (const id of ["brasil", "eua", "russia", "oriente-medio"]) {
    ok(/chart_menu\.js/.test(rd(`public/atlas-${id}/index.html`)), `atlas-${id}: não carrega chart_menu.js (menu de séries)`);
    ok(/chart_menu\.js/.test(rd(`public/atlas-${id}-mobile/index.html`)) && /SerMenuM\(el\)/.test(rd(`public/atlas-${id}-mobile/m.js`)), `atlas-${id}-mobile: menu de séries não ligado`);
  }
}
// Flag de origem: todo gráfico de série carrega a flag, toda fonte usada nele tem sigla
// e todo trecho estimado ou a conferir tem o "como estimamos" (campo texto da série).
{
  const R = JSON.parse(rd("data/canonical/registry.json"));
  const doGrafico = /^(OIL|OILT|GAS|GAST|PRICE|FX|TTOTO|TTOTG|TPAIS|COMP|BAS|BASG|FLD|FLDG|WORLD)$|^BAS:[og]:/;
  for (const [id, A] of Object.entries(R.atlas)) {
    for (const suf of ["", "-mobile"]) {
      const h = rd(`public/atlas-${id}${suf}/index.html`);
      ok(/fontes\.js/.test(h) && /fontes_ui\.js/.test(h) && /id="chart"/.test(h), `atlas-${id}${suf}: gráfico de série sem a flag de origem (fontes.js + fontes_ui.js)`);
    }
    ok(/year:\(\)=>YEAR,hover:\(\)=>lastHoverY/.test(rd(`public/atlas-${id}/index.html`)), `atlas-${id}: ATLAS_CH sem year/hover (a flag de origem vale para o ano selecionado)`);
    ok(/window\.ATLAS_M=\(\)=>\(\{[^}]*YEAR\}\)/.test(rd(`public/atlas-${id}-mobile/m.js`)), `atlas-${id}-mobile: ATLAS_M sem YEAR`);
    {
    }
    for (const [k, s] of Object.entries(A.series)) {
      if (!doGrafico.test(k)) continue;
      for (const [a, b, c, t] of s.anos) {
        ok(A.fontes[c] && A.fontes[c].s, `${id}: fonte ${c} (série ${k}) sem sigla "s" para a flag de origem`);
        if (t === "est" || t === "conf") ok(s.texto && s.texto[a], `${id} ${k} ${a}–${b}: trecho ${t} sem método (campo texto) para a flag de origem`);
      }
    }
  }
}

// 9) TSRC × fontes.js × index.html × celular
for (const id of Object.keys(REG.atlas)) {
  const data = rd(`public/atlas-${id}/data.js`), h = rd(`public/atlas-${id}/index.html`), m = rd(`public/atlas-${id}-mobile/m.js`);
  ok(/\bTSRCS?\s*=/.test(data), `${id}/data.js: sem TSRC`);
  ok(REG.atlas[id].fontes.TRD, `${id}: fonte TRD (comércio) não cadastrada`);
  ok(/function tsrc\(/.test(h) && /srcBtn\(/.test(h), `${id}/index.html: quadro de comércio sem a fonte do ano`);
  ok(REG.atlas[id].resumo.some(([r]) => /Comércio/.test(r)), `${id}: botão Fontes sem a linha de comércio`);
  ok(/fontes\.js/.test(h) && /fontes_ui\.js/.test(h), `${id}/index.html: não carrega fontes.js e fontes_ui.js`);
  ok(/FontesUI\.celular\(CM\)/.test(m), `${id}-mobile/m.js: ⓘ sem fonte por ano`);
}
// 10) relatório de cobertura: anos de série por nível
const PAD = { of: "A", esp: "B", est: "C", conf: "D" };
console.log("\nCobertura do registro, em anos de série por nível");
for (const [id, A] of Object.entries(REG.atlas)) {
  const n = { A: 0, B: 0, C: 0, D: 0 };
  for (const s of Object.values(A.series)) for (const [de, ate, , t, nv] of s.anos) n[nv || PAD[t]] += ate - de + 1;
  const tot = n.A + n.B + n.C + n.D;
  console.log(`  ${id.padEnd(14)} ` + Object.entries(n).map(([k, v]) => `${k} ${String(v).padStart(4)} (${String(Math.round(100 * v / tot)).padStart(2)}%)`).join("   "));
}
avisos.forEach(a => console.log("AVISO:", a));
console.log(`${fails ? "FALHOU" : "PASS"}: ${checks} conferências (EI 2026, registro de fontes, unidades), ${fails} falha(s)`); process.exit(fails ? 1 : 0);
