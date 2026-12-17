// Validação cruzada BACI × JODI × Energy Institute, com alerta acima de 15%. Não altera nenhum atlas.
// Uso: node scripts/ingest/baci/valida.mjs  → grava docs/comercio-validacao.md
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, "..", "..", "..");
const D = JSON.parse(fs.readFileSync(path.join(here, "dados.json"), "utf8"));
const P = { BRA: "Brasil", USA: "Estados Unidos", RUS: "Rússia", SAU: "Arábia Saudita", IRN: "Irã", IRQ: "Iraque", KWT: "Kuwait", ARE: "Emirados", QAT: "Catar", OMN: "Omã", BHR: "Bahrein" };
const EIO = { USA: "US", RUS: "Russia", SAU: "Saudi Arabia", IRQ: "Iraq", KWT: "Kuwait", ARE: "United Arab Emirates" };
const EIL = { USA: "US", RUS: "Russian Federation", QAT: "Qatar", OMN: "Oman", ARE: "United Arab Emirates" };
const kb = (t) => (t * 7.33) / 365 / 1000, pct = (a, b) => Math.round((a / b - 1) * 100), fora = (a, b) => Math.abs(a / b - 1) > 0.15;
const L = []; let n = 0, alertas = 0;
for (const [c, nome] of Object.entries(P)) {
  const jodi = [], ei = [], gnl = [];
  for (let y = 2002; y <= 2024; y++) {
    const b = D.baci[c].o.x[y] ? kb(D.baci[c].o.x[y].t) : 0, j = D.jodi[c]?.oe?.[y];
    if (j > 20) { n++; if (fora(b, j)) { jodi.push(`${y}: BACI ${Math.round(b)} × JODI ${j} (${pct(b, j) > 0 ? "+" : ""}${pct(b, j)}%)`); alertas++; } }
  }
  if (EIO[c]) { const b = kb(D.baci[c].o.x[2024]?.t || 0), e = D.ei.oil2425[EIO[c]]["2024"].oe; n++; if (fora(b, e)) { ei.push(`2024: BACI ${Math.round(b)} × EI ${Math.round(e)} (${pct(b, e) > 0 ? "+" : ""}${pct(b, e)}%)`); alertas++; } }
  if (EIL[c]) for (let y = 2000; y <= 2024; y++) {
    const e = D.ei.lngExports[EIL[c]]?.[y] ?? (c === "USA" ? D.ei.gasTrade.US["LNG exports"][y] : null), b = ((D.baci[c].l.x[y]?.t || 0) / 1e6) * 1.36;
    if (e >= 2) { n++; if (fora(b, e)) { gnl.push(`${y}: ${Math.round(b * 10) / 10} × ${Math.round(e * 10) / 10}`); alertas++; } }
  }
  if (!jodi.length && !ei.length && !gnl.length) continue;
  L.push(`\n## ${nome}`);
  if (jodi.length) L.push(`\nExportação de bruto, BACI × JODI (kbpd, ${jodi.length} ano(s) com alerta):\n`, ...jodi.map((x) => "- " + x));
  if (ei.length) L.push(`\nExportação de bruto, BACI × Energy Institute (kbpd):\n`, ...ei.map((x) => "- " + x));
  if (gnl.length) L.push(`\nExportação de GNL, BACI × Energy Institute (bcm, BACI a 1,36 bcm/Mt; ${gnl.length} ano(s) com alerta): ${gnl.join("; ")}`);
}
// Motivo de cada diferença entre a fonte por país e o total oficial: é o mesmo texto que o quadro de comércio mostra (campo dv dos data.js).
{
  const CH = { oe: "exportação de bruto", oi: "importação de bruto", de: "exportação de derivados", di: "importação de derivados", ge: "exportação de gás (GNL)", gi: "importação de gás (GNL)" };
  const FOCO = { "": "Região", sa: "Arábia Saudita", ir: "Irã", iq: "Iraque", kw: "Kuwait", ae: "Emirados Árabes", qa: "Catar", om: "Omã", bh: "Bahrein" };
  const faixas = (ys) => ys.sort((a, b) => a - b).reduce((r, y) => { const u = r[r.length - 1]; if (u && u[1] === y - 1) u[1] = y; else r.push([y, y]); return r; }, []).map(([a, b]) => (a === b ? a : `${a}–${b}`)).join(", ");
  L.push(`\n# Diferenças para o total oficial e o motivo de cada uma

Os destinos e as origens ficam com o valor da fonte por país, sem ajuste ao total oficial. Quando o total oficial é maior, a diferença aparece no quadro de comércio como "não discriminado". Quando a soma por país se afasta mais de 5% do total oficial, o quadro mostra os dois números e o motivo. Onde não há explicação verificável, está escrito "causa não identificada". O BACI traz quantidades em toneladas, então a diferença entre valores CIF e FOB não afeta estes números.`);
  for (const [dir, nome] of [["brasil", "Brasil"], ["eua", "Estados Unidos"], ["russia", "Rússia"], ["oriente-medio", "Oriente Médio"]]) {
    const s = fs.readFileSync(path.join(ROOT, `public/atlas-${dir}/data.js`), "utf8"), om = dir === "oriente-medio";
    const T = JSON.parse(s.match(om ? /^const TRADES=(.*);\r?$/m : /^const TRADE=(.*);\r?$/m)[1]);
    const g = new Map();
    for (const [f, t] of om ? Object.entries(T) : [[null, T]]) for (const e of t) for (const [k, txt] of Object.entries(e.dv || {})) {
      const motivo = (txt.match(/Motivo: (.*?)\.?$/) || [, txt])[1], desc = txt.includes("descartada") ? " (divisão por país descartada)" : "";
      const id = `${f == null ? "" : FOCO[f] + ", "}${CH[k]}${desc}: ${motivo}`;
      if (!g.has(id)) g.set(id, []);
      g.get(id).push(e.y);
    }
    L.push(`\n## ${nome}: motivos por ano\n`);
    for (const [id, ys] of g) L.push(`- ${faixas(ys)} · ${id}`);
  }
}
const semJodi = Object.entries(P).map(([c, nome]) => { const ys = []; for (let y = 2002; y <= 2024; y++) if (!(D.jodi[c]?.oe?.[y] > 0)) ys.push(y); return ys.length ? `- ${nome}: ${ys.join(", ")}` : null; }).filter(Boolean);
const md = `# Validação do comércio: BACI × JODI × Energy Institute

Gerado por \`node scripts/ingest/baci/valida.mjs\` a partir de \`scripts/ingest/baci/dados.json\` (BACI ${D.versao.baci}, ${D.versao.ei}, JODI baixado em ${D.versao.baixado}). Não edite à mão.

Alerta quando a diferença passa de 15%. ${n} comparações, ${alertas} alertas. O JODI entra só aqui: nenhum número dos atlas vem dele. O BACI (HS 2709) inclui condensado; o JODI (CRUDEOIL), não, o que explica a diferença estável do Catar.
${L.join("\n")}

## Anos sem JODI completo (12 meses) para comparar

${semJodi.join("\n")}
`;
fs.writeFileSync(path.join(ROOT, "docs/comercio-validacao.md"), md);
console.log(`${n} comparações, ${alertas} alertas → docs/comercio-validacao.md`);
