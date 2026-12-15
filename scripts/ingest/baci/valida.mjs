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
