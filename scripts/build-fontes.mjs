// Gera tudo o que o projeto mostra sobre fontes a partir de data/canonical/registry.json.
//
//   node scripts/build-fontes.mjs             escreve os arquivos derivados
//   node scripts/build-fontes.mjs --check     falha se algum derivado estiver diferente do registro
//   node scripts/build-fontes.mjs --importar  traz para o registro o FONTES/SERIES_SRC dos fontes.js
//                                             (para quem editou um fontes.js à mão)
//   node scripts/build-fontes.mjs --manifest  recalcula os hashes de data/canonical/manifest.json
//                                             a partir da pasta "Fontes de Dados" (ou FONTES_DIR)
//
// Derivados: public/atlas-*/fontes.js, public/atlas-shared/breaks.js, public/atlas-shared/fontes_situacao.js,
// data/fontes-por-situacao.json, docs/fontes-de-dados.md, o bloco "Dados" do botão Fontes de cada index.html
// e o objeto SRC (ⓘ) de cada m.js do celular.
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const p = (f) => path.join(ROOT, f);
const rd = (f) => fs.readFileSync(p(f), "utf8").replace(/\r\n/g, "\n");
const REG_PATH = "data/canonical/registry.json";
const J = (v) => JSON.stringify(v);

export function lerRegistro() {
  return JSON.parse(rd(REG_PATH));
}

/** Serialização do registro: uma fonte e uma série por linha, para o git mesclar edições de threads diferentes. */
export function serializarRegistro(R) {
  const out = ["{"];
  const campo = (k, v, ind = " ") => out.push(`${ind}${J(k)}: ${J(v)},`);
  campo("schema", R.schema);
  campo("atualizado", R.atualizado);
  out.push(` "niveis": {`);
  out.push(Object.entries(R.niveis).map(([k, v]) => `  ${J(k)}: ${J(v)}`).join(",\n"));
  out.push(" },", ` "tipos": {`);
  out.push(Object.entries(R.tipos).map(([k, v]) => `  ${J(k)}: ${J(v)}`).join(",\n"));
  out.push(" },", ` "atlas": {`);
  out.push(Object.entries(R.atlas).map(([id, A]) => {
    const o = [`  ${J(id)}: {`];
    o.push(`   "titulo": ${J(A.titulo)},`);
    o.push(`   "fontes": {`);
    o.push(Object.entries(A.fontes).map(([k, f]) => `    ${J(k)}: ${J(f)}`).join(",\n"));
    o.push("   },", `   "series": {`);
    o.push(Object.entries(A.series).map(([k, s]) => `    ${J(k)}: ${J(s)}`).join(",\n"));
    o.push("   },", `   "quebras": [`);
    o.push(A.quebras.map((q) => `    ${J(q)}`).join(",\n"));
    o.push("   ],", `   "resumo": [`);
    o.push(A.resumo.map((q) => `    ${J(q)}`).join(",\n"));
    o.push("   ],", `   "celular": {`);
    o.push(Object.entries(A.celular).map(([k, t]) => `    ${J(k)}: ${J(t)}`).join(",\n"));
    o.push("   }", "  }");
    return o.join("\n");
  }).join(",\n"));
  out.push(" },", ` "situacoes": {`);
  out.push(`  "bases": [`);
  out.push(R.situacoes.bases.map((b) => `   ${J(b)}`).join(",\n"));
  out.push("  ],", `  "linhas": [`);
  out.push(R.situacoes.linhas.map((l) => `   ${J(l)}`).join(",\n"));
  out.push("  ],", `  "lacunas": ${J(R.situacoes.lacunas)}`, " }", "}", "");
  return out.join("\n");
}

const NIVEL_PADRAO = { of: "A", esp: "B", est: "C", conf: "D" };

function fontesJs(id, A) {
  const F = Object.entries(A.fontes).map(([k, f]) => ` ${J(k)}:${J(f)}`).join(",\n");
  const S = Object.entries(A.series).map(([k, s]) =>
    ` ${J(k)}:${J(s.anos.map(([a, b, f, t, n]) => [a, b, f, t, n || NIVEL_PADRAO[t]]))}`).join(",\n");
  const T = Object.entries(A.series).filter(([, s]) => s.texto).map(([k, s]) => ` ${J(k)}:${J(s.texto)}`).join(",\n");
  return `/* GERADO por scripts/build-fontes.mjs a partir de ${REG_PATH}. Não edite: mude o registro e rode o gerador.
   De onde vem cada número: ${A.titulo}. Lido por dados.html, pelo selo de cobertura dos gráficos e pelo ⓘ do celular.
   SERIES_SRC: série → [[desde, até, código da fonte, tipo, nível], ...]
   tipo: "of" oficial · "esp" oficial por espelho · "est" estimativa (≈) · "conf" fonte exata a registrar. Nível: A–D. */
var FONTES={
${F}
};
var SERIES_SRC={
${S}
};
/* SERIES_TXT: série → { primeiro ano do trecho: explicação em linguagem corrente, mostrada na faixa de cobertura } */
var SERIES_TXT={
${T}
};
function srcAt(key,y){var a=SERIES_SRC[key]||[];for(var i=0;i<a.length;i++)if(y>=a[i][0]&&y<=a[i][1])return {k:a[i][2],t:a[i][3],n:a[i][4]};return null;}
`;
}

function breaksJs(R) {
  const B = Object.entries(R.atlas).map(([id, A]) =>
    `  ${J(id)}:[\n${A.quebras.map((q) => `   ${J(q)}`).join(",\n")}]`).join(",\n");
  return `/* GERADO por scripts/build-fontes.mjs a partir de ${REG_PATH} (campo "quebras"). Não edite.
   Avisos de mudança de fonte nas séries de produção. Lido por chart_style.js (ChartStyle.breaks) e pelo ⓘ do celular.
   Cada aviso: s = série ("oil", "gas", "oilT", "gasT"), y = primeiro ano da nova fonte, t = texto do tooltip. */
window.CHART_BREAKS=(function(){
 var B={
${B}
 };
 var id=(location.pathname.match(/atlas-(brasil|eua|russia|oriente-medio)/)||[])[1];
 return {all:B,
  // avisos das séries visíveis: on = {oil:true,gas:false,...}
  get:function(on){return ((B[id]||[]).filter(function(k){return on[k.s];}));}};
})();
`;
}

const dataBR = (iso) => iso.split("-").reverse().join("/");

function situacaoJson(R) {
  return JSON.stringify({ atualizado: R.atualizado, bases: R.situacoes.bases, linhas: R.situacoes.linhas }, null, 2) + "\n";
}

function situacaoJs(R) {
  return `/* GERADO por scripts/build-fontes.mjs a partir de ${REG_PATH}. Não edite. Tabela "fonte usada em cada situação" das páginas dados.html. */
window.FONTES_SITUACAO=${JSON.stringify({ atualizado: R.atualizado, bases: R.situacoes.bases, linhas: R.situacoes.linhas, lacunas: R.situacoes.lacunas,
  series: Object.fromEntries(Object.entries(R.atlas).map(([id, A]) => [id, Object.fromEntries(Object.entries(A.series).map(([k, s]) => [k, `${s.nome} (${s.unidade})`]))])) }, null, 1)};
`;
}

function docMd(R) {
  const c = (s) => String(s).replace(/\|/g, "\\|");
  const L = [
    "# Fontes de dados por situação",
    "",
    `<!-- Gerado por scripts/build-fontes.mjs a partir de ${REG_PATH}. Não edite à mão. -->`,
    "",
    `Atualizado em ${dataBR(R.atualizado)}. Mesmo conteúdo da página \`/sources\` e da aba "Fontes" das páginas \`dados.html\` dos atlas. Regra: poucas fontes, versão congelada; cada arquivo de origem fica na pasta \`Fontes de Dados\` (versões e hashes em \`data/canonical/manifest.json\`) e só muda por decisão explícita.`,
    "",
    `Bases congeladas: ${R.situacoes.bases.join("; ")}.`,
    "",
    "| Situação | Fonte | Validação | Estado | Nível |",
    "| --- | --- | --- | --- | --- |",
    ...R.situacoes.linhas.map((l) => `| ${[l.situacao, l.fonte, l.validacao, l.estado, l.nivel].map(c).join(" | ")} |`),
    "",
    R.situacoes.lacunas,
    "",
    "## Níveis",
    "",
    ...Object.entries(R.niveis).map(([k, v]) => `- **${k}**: ${v}`),
    "",
    "## Fonte de cada série, por atlas",
    "",
  ];
  for (const A of Object.values(R.atlas)) {
    L.push(`### ${A.titulo}`, "", "| Série | Unidade | Anos | Fonte | Nível |", "| --- | --- | --- | --- | --- |");
    for (const s of Object.values(A.series))
      for (const [a, b, f, t, n] of s.anos)
        L.push(`| ${[s.nome, s.unidade, a === b ? a : `${a}–${b}`, A.fontes[f] ? A.fontes[f].n : f, n || NIVEL_PADRAO[t]].map(c).join(" | ")} |`);
    L.push("");
  }
  L.push(
    "## Como atualizar (a flag, a faixa e as quebras seguem sozinhas)",
    "",
    "A fonte de cada número vive em um só lugar: `" + REG_PATH + "`. A flag de origem do gráfico, a faixa de cobertura, as quebras de fonte, os textos \"Como estimamos\", a página `/sources`, o botão Fontes dos atlas, o ⓘ do celular e este documento são lidos ou gerados dele. Nenhum ano, fonte ou texto fica escrito no código dos atlas.",
    "",
    `1. Mude \`${REG_PATH}\` (uma fonte ou uma série por linha). Em \`anos\`, cada intervalo é \`[desde, até, código, tipo]\`, com um quinto item opcional para forçar o nível. Trocar a fonte de uma série é editar o trecho: o ano de corte e o código novo.`,
    "2. Todo trecho `est` (estimativa) ou `conf` (a conferir) precisa de um texto em `texto`, indexado pelo primeiro ano do trecho: é o \"Como estimamos\" mostrado na flag. Toda fonte usada em série de gráfico precisa de uma sigla `s` (aparece na flag).",
    "3. Rode `node scripts/build-fontes.mjs`. Ele regenera os `fontes.js`, os `breaks.js`, a tabela por situação, este `.md`, o bloco \"Dados\" do botão Fontes e o `SRC` do celular. A faixa de cobertura, a flag e os traços de mudança de fonte são desenhados a partir disso.",
    "4. Rode `npm run test:dados`. Ele falha se algum arquivo gerado estiver fora de sincronia com o registro, se um ano com valor em `data.js` não tiver fonte no registro, se um trecho estimado não tiver \"Como estimamos\", se uma fonte de gráfico não tiver sigla, ou se o código da flag voltar a ter ano ou fonte escritos à mão.",
    "5. Nunca edite um `fontes.js` à mão. Se editou, `node scripts/build-fontes.mjs --importar` traz a edição para o registro (só fontes e séries; quebras, resumo e celular se editam no registro).",
    "",
    "### O que continua manual",
    "",
    "- Decidir e registrar a fonte de um número novo no registro, e o texto \"Como estimamos\" quando for estimativa.",
    "- O texto das quebras de série (`quebras`), do resumo do botão Fontes (`resumo`) e do ⓘ do celular (`celular`): são prosa escrita à mão no registro.",
    "- Os valores em si nos `data.js` (o gerador não calcula números) e os hashes das bases em `manifest.json` (`--manifest`).",
    "- Gráficos novos: o componente `public/atlas-shared/fontes_ui.js` precisa saber quais séries do registro cada aba usa. Uma série nova só entra na flag depois de mapeada lá.",
    ""
  );
  return L.join("\n");
}

function substituir(txt, re, novo, onde) {
  if (!re.test(txt)) throw new Error(`${onde}: trecho de fontes não encontrado (${re})`);
  return txt.replace(re, () => novo);
}

function indexHtml(f, A) {
  const txt = rd(f);
  const re = /(?<=<div class="pop" id="popSrc" hidden>\n   <h3>[^\n]*<\/h3>\n   )<h4>Dados<\/h4>\n   <ul>\n[\s\S]*?\n   <\/ul>/;
  const novo = `<h4>Dados</h4>\n   <ul>\n${A.resumo.map(([r, h]) => `    <li><b>${r}:</b> ${h}</li>`).join("\n")}\n   </ul>`;
  return substituir(txt, re, novo, f);
}

function mobileJs(f, A) {
  const txt = rd(f);
  // texto com {FOCO} (país em foco no Oriente Médio) vira template literal
  const lit = (t) => t.includes("{FOCO}")
    ? "`" + t.replace(/[\\`]/g, "\\$&").replace(/\$\{/g, "\\${").replace(/\{FOCO\}/g, "${esc(FOCO_NOME)}") + "`"
    : J(t);
  const novo = `const SRC={\n${Object.entries(A.celular).map(([k, t]) => ` ${k}:${lit(t)}`).join(",\n")}};`;
  return substituir(txt, /^const SRC=\{[\s\S]*?\};(?=\n\$\("#csrc"\))/m, novo, f);
}

export function derivados(R) {
  const out = {};
  for (const [id, A] of Object.entries(R.atlas)) {
    out[`public/atlas-${id}/fontes.js`] = fontesJs(id, A);
    out[`public/atlas-${id}/index.html`] = indexHtml(`public/atlas-${id}/index.html`, A);
    out[`public/atlas-${id}-mobile/m.js`] = mobileJs(`public/atlas-${id}-mobile/m.js`, A);
  }
  out["public/atlas-shared/breaks.js"] = breaksJs(R);
  out["public/atlas-shared/fontes_situacao.js"] = situacaoJs(R);
  out["data/fontes-por-situacao.json"] = situacaoJson(R);
  out["docs/fontes-de-dados.md"] = docMd(R);
  return out;
}

export function lerFontesJs(f) {
  return new Function(rd(f) + "\nreturn {FONTES, SERIES_SRC};")();
}

function importar() {
  const R = lerRegistro();
  for (const [id, A] of Object.entries(R.atlas)) {
    const { FONTES, SERIES_SRC } = lerFontesJs(`public/atlas-${id}/fontes.js`);
    A.fontes = FONTES;
    const series = {};
    for (const [k, anos] of Object.entries(SERIES_SRC)) {
      const ant = A.series[k] || { nome: k, unidade: "" };
      series[k] = { ...ant, anos: anos.map(([a, b, c, t, n]) => (n && n !== NIVEL_PADRAO[t] ? [a, b, c, t, n] : [a, b, c, t])) };
    }
    A.series = series;
  }
  fs.writeFileSync(p(REG_PATH), serializarRegistro(R));
  console.log(`${REG_PATH} atualizado a partir dos fontes.js. Rode node scripts/build-fontes.mjs.`);
}

function manifest() {
  const dir = process.env.FONTES_DIR || path.join(ROOT, "..", "Fontes de Dados");
  const M = JSON.parse(rd("data/canonical/manifest.json"));
  for (const b of M.bases) {
    for (const a of b.arquivos) {
      const abs = path.join(dir, a.caminho);
      const h = crypto.createHash("sha256");
      const fd = fs.openSync(abs, "r"), buf = Buffer.alloc(1 << 22);
      let n, total = 0;
      while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) { h.update(buf.subarray(0, n)); total += n; }
      fs.closeSync(fd);
      const sha = h.digest("hex");
      if (a.sha256 && a.sha256 !== sha) console.warn(`MUDOU: ${a.caminho}\n  antes ${a.sha256}\n  agora ${sha}`);
      a.bytes = total; a.sha256 = sha;
    }
  }
  fs.writeFileSync(p("data/canonical/manifest.json"), JSON.stringify(M, null, 2) + "\n");
  console.log("manifest.json: hashes recalculados");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--importar")) importar();
  else if (process.argv.includes("--manifest")) manifest();
  else {
    const check = process.argv.includes("--check");
    let dif = 0;
    for (const [f, txt] of Object.entries(derivados(lerRegistro()))) {
      const atual = fs.existsSync(p(f)) ? rd(f) : null;
      if (atual === txt) continue;
      dif++;
      if (check) console.log(`desatualizado: ${f}`);
      else { fs.writeFileSync(p(f), txt); console.log(`escrito: ${f}`); }
    }
    if (check && dif) { console.log("Rode node scripts/build-fontes.mjs (ou --importar, se a edição foi num fontes.js)."); process.exit(1); }
    console.log(dif ? `${dif} arquivo(s)` : "fontes: tudo em dia com o registro");
  }
}
