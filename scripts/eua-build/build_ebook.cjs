// Gera o ebook em Markdown do Atlas dos EUA: texto, foto, mapa e referências de cada parada.
// Uso: node scripts/eua-build/build_ebook.cjs [pasta de saída]  (padrão: ../ebook-atlas-eua, ao lado do repositório)
// Os prints de mapa (img/mapa/cN-M.png) entram se existirem; fotos entram por link do Commons e, se existir, pela cópia local em img/foto/.
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..", "..");
const out = path.resolve(process.argv[2] || path.join(root, "..", "ebook-atlas-eua"));
const A = path.join(root, "public/atlas-eua");
const ctx = { window: {}, TRAILS: [] }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(A, "capitulos.js"), "utf8") + ";this.CAP=CAPITULOS", ctx);
vm.runInContext(fs.readFileSync(path.join(A, "fotos.js"), "utf8").replace("window.FOTOS", "this.FOTOS"), ctx);
const ed = JSON.parse(fs.readFileSync(path.join(root, "scripts/eua-build/out_editorial.json"), "utf8"));
const has = (p) => fs.existsSync(path.join(out, p));
const md = [];
md.push("# Atlas Geopolítico da Energia: Estados Unidos", "",
  "Ebook de revisão e consulta. Texto, fotos, mapa e referências de cada parada do atlas, com Daniel Yergin (*The Prize*, *The Quest*, *The New Map*) como fonte principal. Referências indicam livro e capítulo, sem número de página. Itens marcados como *contexto* apoiam a parada sem tratá-la em detalhe; dados recentes (2022 em diante) vêm de fontes complementares.", "",
  "## Sumário", "");
ctx.CAP.forEach((c, n) => md.push(`${n + 1}. [${c.t}](#cap-${n + 1}) (${c.sub})`));
md.push("", "---", "");
ctx.CAP.forEach((c, n) => {
  md.push(`<a id="cap-${n + 1}"></a>`, `## Capítulo ${n + 1}. ${c.t}`, "", `*${c.sub}*`, "", c.ideia, "");
  c.s.forEach((s, i) => {
    md.push(`### ${n + 1}.${i + 1} · ${s.y} · ${s.t}`, "");
    const f = ctx.FOTOS[c.id + ":" + s.t];
    const lf = `img/foto/${c.id}-${i + 1}.jpg`;
    if (f) md.push(`![${(f.c || s.t).replace(/[\[\]]/g, "")}](${has(lf) ? lf : f.f})`, "", `*${f.c}. Foto: ${f.a}, ${f.l}. [Commons](${f.u})*`, "");
    s.x.forEach((p) => md.push(p, ""));
    if (s.o) md.push(`> **Observe no mapa:** ${s.o}`, "");
    const mp = `img/mapa/${c.id}-${i + 1}.png`;
    if (has(mp)) md.push(`![Tela do atlas: ${s.t}](${mp})`, "", "*Tela do atlas nesta parada: mapa com os pontos em destaque, texto e gráfico.*", "");
    if ((s.ref && s.ref.length) || s.fn) {
      md.push("**Para ler mais**", "");
      (s.ref || []).forEach((r) => md.push(`- *${r.b}*, cap. ${r.c}: ${r.n}${r.v ? "" : " (contexto)"}`));
      if (s.fn) md.push(`- Dados e fontes complementares: ${s.fn}`);
      md.push("");
    }
    md.push(`*Link direto no atlas: #${c.id}-${i + 1}*`, "");
  });
  md.push("---", "");
});
if (ed.GLOSS && ed.GLOSS.length) {
  md.push("## Glossário", "");
  ed.GLOSS.forEach((g) => { const nm = g[1], df = g[3]; if (nm && df) md.push(`- **${nm}**: ${df}`); });
  md.push("");
}
if (ed.READ) {
  md.push("## Leituras por era", "");
  ed.READ.forEach((era, i) => { md.push(`**${ed.ERAS[i] ? `${ed.ERAS[i][0]}–${ed.ERAS[i][1]} · ${ed.ERAS[i][2]}` : "Era " + (i + 1)}**`, ""); era.forEach((r) => md.push(`- ${r[0]}: ${r[1]}`)); md.push(""); });
}
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "atlas-eua-ebook.md"), md.join("\n"));
console.log("ebook:", path.join(out, "atlas-eua-ebook.md"), md.length, "linhas");
