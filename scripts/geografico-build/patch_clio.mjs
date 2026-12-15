// Corrige lacunas e nomes errados em public/atlas-shared/fronteiras_clio.json
// (usado pelo atlas geográfico, pelo atlas mundial e pela opção "Cliopatria" do Oriente Médio).
// O arquivo é gerado por scripts/oriente-medio-build/fronteiras.mjs --puro; rode este script DEPOIS dele.
// Idempotente: grava a chave "patch" no JSON e não faz nada se ela já estiver lá.
// Uso: node scripts/geografico-build/patch_clio.mjs [arquivo.json]
//      (precisa de polygon-clipping e topojson-server: npm i --no-save polygon-clipping topojson-server)
//
// Regra: nenhuma fronteira é inventada. Um vazio é preenchido com o desenho da MESMA entidade em um
// período vizinho (o "doador"), menos tudo o que outros Estados ocupam naquele período. A única
// exceção é Chukotka a oeste do meridiano 180, que a fonte não tem: entra o contorno do litoral do
// mapa-base (world_hi.json), que não tem nenhuma fronteira terrestre.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(import.meta.url);
const tc = require(path.join(ROOT, "public/atlas-shared/vendor/topojson-client.min.js"));
const pc = require("polygon-clipping");
const { topology } = require("topojson-server");

const VERSAO = 1;
const file = process.argv[2] || path.join(ROOT, "public/atlas-shared/fronteiras_clio.json");
const J = JSON.parse(fs.readFileSync(file, "utf8"));
if (J.patch === VERSAO) { console.log("correções já aplicadas; nada a fazer"); process.exit(0); }
if (J.patch) throw new Error(`arquivo com correções da versão ${J.patch}: gere de novo com fronteiras.mjs --puro`);
const antes = fs.statSync(file).size;

// ---------- geometria ----------
const r3 = (p) => [Math.round(p[0] * 1000) / 1000, Math.round(p[1] * 1000) / 1000];
const area = (r) => { let a = 0; for (let i = 0; i < r.length; i++) { const [x1, y1] = r[i], [x2, y2] = r[(i + 1) % r.length]; a += x1 * y2 - x2 * y1; } return Math.abs(a / 2); };
const A = (g) => g.reduce((s, pg) => s + pg.reduce((t, r, i) => t + (i ? -1 : 1) * area(r), 0), 0);
const perim = (pg) => pg.reduce((t, r) => t + r.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - r[i - 1][0], p[1] - r[i - 1][1]) : s), 0), 0);
const fino = (pg) => { const a = A([pg]); return a < 0.012 || a / perim(pg) < 0.08; };
const caixa = (g) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const pg of g) for (const [x, y] of pg[0]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return [x0, y0, x1, y1]; };
const cruza = (a, b) => a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3];
const dentro = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const contem = (g, p) => g.some((pg) => dentro(p, pg[0]) && !pg.slice(1).some((h) => dentro(p, h)));
const seguro = (op, a, b) => {
  try { return op(a, b); } catch {
    const arred = (g) => g.map((pg) => pg.map((r) => r.map((p) => [Math.round(p[0] * 100) / 100, Math.round(p[1] * 100) / 100])));
    return op(arred(a), arred(b));
  }
};
const menos = (a, b) => (a.length && b.length && cruza(caixa(a), caixa(b)) ? seguro(pc.difference, a, b) : a);
const corta = (a, b) => (a.length && b.length && cruza(caixa(a), caixa(b)) ? seguro(pc.intersection, a, b) : []);
const limpa = (g) => g.filter((pg) => !fino(pg)).map((pg) => pg.map((r) => r.map(r3)));
const ret = (x0, y0, x1, y1) => [[[[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]]];

const dSeg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy; const t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
function rotulo(pg) { // mesmo critério de fronteiras.mjs: ponto mais afastado das bordas
  const r = pg[0], [x0, y0, x1, y1] = caixa([pg]);
  let best = r[0], bd = -1;
  for (let i = 1; i < 30; i++) for (let j = 1; j < 30; j++) {
    const p = [x0 + ((x1 - x0) * i) / 30, y0 + ((y1 - y0) * j) / 30];
    if (!dentro(p, r) || pg.slice(1).some((h) => dentro(p, h))) continue;
    let d = 1e9;
    for (const rr of pg) for (let k = 1; k < rr.length; k++) d = Math.min(d, dSeg(p, rr[k - 1], rr[k]));
    if (d > bd) { bd = d; best = p; }
  }
  return [...r3(best), Math.round(A([pg]) * 100) / 100];
}
const rotulos = (g) => [...g].sort((a, b) => area(b[0]) - area(a[0])).filter((pg, i) => !i || area(pg[0]) > 8).map(rotulo).filter((l) => l[2] > 0.15);

// ---------- leitura ----------
const POL = J.pol.map((p) => ({ ...p }));
const GEO = J.geo.map((g, i) => {
  const gm = tc.feature(J.topo, J.topo.objects.r.geometries[i]).geometry;
  const c = !gm ? [] : gm.type === "Polygon" ? [gm.coordinates] : gm.coordinates;
  return { o: g.o, l: g.l, g: c.map((pg) => pg.map((r) => r.map(r3))) };
});
const ST = J.st.map((s) => ({ y: s.y, i: [...s.i], g: s.g.map((x) => [...x]) }));
const nome = (i) => POL[GEO[i].o].n;
const polId = (n, k = "") => { let i = POL.findIndex((p) => p.n === n); if (i < 0) i = POL.push({ n, k }) - 1; return i; };
const memo = new Map();
const novaGeo = (n, coords, k) => {
  const o = polId(n, k), key = o + JSON.stringify(coords);
  if (!memo.has(key)) memo.set(key, GEO.push({ o, l: rotulos(coords), g: coords }) - 1);
  return memo.get(key);
};
const uniao = (lista) => lista.flatMap((i) => GEO[i].g);
const emAnos = (a, b) => ST.filter((s) => s.y >= a && s.y <= b);
const doador = (n, ano) => {
  const s = ST.filter((e) => e.y <= ano).at(-1);
  const g = uniao(s.i.filter((i) => nome(i) === n));
  if (!g.length) throw new Error(`doador sem geometria: ${n} em ${ano}`);
  return g;
};
const log = [];

// troca o nome dos pedaços de "de" escolhidos por "quais" (polígono -> bool), de a até b
function renomeia(a, b, de, para, quais = () => true) {
  let n = 0;
  for (const s of emAnos(a, b)) {
    s.i = s.i.flatMap((i) => {
      if (!de(nome(i))) return [i];
      const sim = GEO[i].g.filter(quais), nao = GEO[i].g.filter((pg) => !quais(pg));
      if (!sim.length || nome(i) === para) return [i];
      n++;
      return [...(nao.length ? [novaGeo(nome(i), nao, POL[GEO[i].o].k)] : []), novaGeo(para, sim, POL[GEO[i].o].k)];
    });
  }
  if (!n) throw new Error("renomeia sem efeito: " + para);
  log.push(`renomeado: ${para} (${a}-${b})`);
}
// dá à entidade "n" o desenho do doador, de a até b, tirando-o dos "ocupantes"; os demais Estados têm prioridade.
// O que a entidade já tinha no período é unido ao pedaço novo, para não sobrar linha no meio do próprio território.
function repoe(a, b, n, area0, { ocupantes = [], k = "" } = {}) {
  let feito = 0;
  for (const s of emAnos(a, b)) {
    let g = area0;
    for (const i of s.i) if (nome(i) !== n && !ocupantes.includes(nome(i))) g = menos(g, GEO[i].g);
    const proprios = s.i.filter((i) => nome(i) === n);
    let novo = g;
    for (const i of proprios) novo = menos(novo, GEO[i].g);
    novo = limpa(novo);
    if (A(novo) < 0.05) continue;
    feito++;
    const juntar = proprios.filter((i) => cruza(caixa(GEO[i].g), caixa(novo)));
    s.i = s.i.flatMap((i) => {
      if (juntar.includes(i)) return [];
      if (nome(i) === n || !ocupantes.includes(nome(i)) || !corta(GEO[i].g, g).length) return [i];
      const resto = limpa(menos(GEO[i].g, g));
      return resto.length ? [novaGeo(nome(i), resto, POL[GEO[i].o].k)] : [];
    });
    const antigo = uniao(juntar);
    const tudo = antigo.length ? seguro(pc.union, antigo, novo).map((pg) => pg.map((r) => r.map(r3))) : novo;
    s.i.push(novaGeo(n, tudo, juntar.length ? POL[GEO[juntar[0]].o].k : k));
  }
  if (!feito) throw new Error(`repõe sem efeito: ${n} ${a}-${b}`);
  log.push(`reposto: ${n} (${a}-${b}, ${feito} períodos)`);
}
// zonas de ocupação: o pedaço do ocupante dentro de "area0" ganha o nome da zona
function zona(a, b, ocupante, n, area0) {
  let feito = 0;
  for (const s of emAnos(a, b)) {
    const dele = s.i.filter((i) => nome(i) === ocupante && cruza(caixa(GEO[i].g), caixa(area0)));
    const dentroZ = limpa(corta(uniao(dele), area0));
    if (A(dentroZ) < 0.5) continue;
    feito++;
    s.i = s.i.flatMap((i) => {
      if (!dele.includes(i)) return [i];
      const resto = limpa(menos(GEO[i].g, area0));
      return resto.length ? [novaGeo(ocupante, resto, POL[GEO[i].o].k)] : [];
    });
    s.i.push(novaGeo(n, dentroZ));
  }
  if (!feito) throw new Error("zona sem efeito: " + n);
  log.push(`zona: ${n} (${a}-${b}, ${feito} períodos)`);
}

// ---------- 1. erros de nome na própria fonte ----------
// 1895-97: o mesmo engano que fronteiras.mjs corrige no Irã existe ao contrário na Indonésia
renomeia(1895, 1897, (n) => n === "Pérsia (Qajar)", "Índias Orientais Holandesas", (pg) => caixa([pg])[0] > 90);
// 1856-59: possessões francesas de outros oceanos e a Cochinchina saem como "Nova Caledônia"
renomeia(1856, 1859, (n) => n === "Nova Caledônia", "Colônia francesa", (pg) => caixa([pg])[0] < 100);
renomeia(1859, 1859, (n) => n === "Nova Caledônia", "Indochina Francesa", (pg) => { const b = caixa([pg]); return b[0] > 100 && b[2] < 112; });

// ---------- 2. Canadá ----------
const CAN = doador("Canadá", 1932);
// (o Canadá de 1932 já não inclui a ilha da Terra Nova, que só entrou em 1949)
const continente = CAN.filter((pg) => contem([pg], [-100, 55]));
if (!continente.length) throw new Error("Canadá continental não encontrado");
const noCanada = (pg) => { const x = corta([pg], CAN); return x.length > 0 && A(x) > 0.5 * A([pg]); };
// Domínio do Canadá (1867): o que a fonte chama de "Colônia britânica" dentro dele
renomeia(1868, 1931, (n) => n === "Colônia britânica", "Canadá", noCanada);
repoe(1870, 1879, "Canadá", continente); // Terra de Rupert e Territórios do Noroeste, comprados em 1870
repoe(1880, 1931, "Canadá", CAN);           // ilhas do Ártico, transferidas em 1880
// a Terra Nova foi domínio à parte até 1949
renomeia(1908, 1948, (n) => n === "Canadá" || n === "Colônia britânica", "Terra Nova (domínio britânico)", (pg) => { const b = caixa([pg]); return b[0] > -60 && b[1] > 46 && b[3] < 52; });

// ---------- 3. vazios de Estados que somem e voltam ----------
repoe(1913, 1919, "México", doador("México", 1912));
repoe(1864, 1864, "México", doador("México", 1863));
// Estados Unidos: entre o tratado do Oregon (1846) e 1890 a fonte deixa de fora o oeste e as planícies.
// Vale o território contíguo de 1890, menos o que os outros Estados ainda tinham (o México até 1848).
// A faixa Gadsden continuou mexicana até 1854.
repoe(1848, 1853, "México", corta(doador("México", 1846), ret(-115, 31, -106.5, 32.7)));
repoe(1846, 1889, "Estados Unidos", corta(doador("Estados Unidos", 1890), ret(-125, 24, -66, 49.5)));
repoe(1920, 1921, "Mongólia", doador("Mongólia", 1919));
// China: revoltas do século XIX e era dos senhores da guerra (antes dela, o Turquestão sob Yaqub Beg)
const XINJIANG = ret(70, 34, 96, 50);
repoe(1856, 1857, "China", doador("China", 1853));
repoe(1864, 1876, "Turquestão Oriental (revoltas; Yaqub Beg)", corta(doador("China", 1863), XINJIANG));
repoe(1864, 1876, "China", doador("China", 1863));
repoe(1917, 1928, "China", doador("China", 1916));
repoe(1946, 1946, "China", doador("China", 1947));
repoe(1609, 1611, "Czarado da Rússia", doador("Czarado da Rússia", 1602));
repoe(1857, 1858, "Companhia das Índias", doador("Companhia das Índias", 1856));
repoe(1944, 1944, "Itália", doador("Itália", 1943));
repoe(1940, 1944, "Noruega", doador("Noruega", 1939)); // Svalbard

// ---------- 4. Estado soberano ou ocupado mostrado como se fosse o ocupante ----------
const URSS = ["URSS", "Alemanha"];
repoe(1945, 1952, "Polônia", doador("Polônia", 1953), { ocupantes: URSS });
repoe(1945, 1946, "Tchecoslováquia", doador("Tchecoslováquia", 1947), { ocupantes: URSS });
repoe(1969, 1991, "Tchecoslováquia", doador("Tchecoslováquia", 1967), { ocupantes: URSS });
for (const n of ["Hungria", "Romênia", "Bulgária", "Áustria"]) repoe(1945, 1946, n, doador(n, 1947), { ocupantes: URSS });
repoe(1945, 1948, "Alemanha (zona soviética)", doador("Alemanha Oriental", 1949), { ocupantes: URSS });
const OESTE = doador("Alemanha", 1950); // Alemanha Ocidental
zona(1945, 1946, "Estados Unidos", "Alemanha (zona americana)", OESTE);
// 1947: as zonas dos EUA e britânica se unem (a fonte pinta as duas como Estados Unidos)
zona(1947, 1948, "Estados Unidos", "Alemanha (Bizona: EUA e Reino Unido)", OESTE);
zona(1945, 1948, "Colônia britânica", "Alemanha (zona britânica)", OESTE);
zona(1945, 1948, "França", "Alemanha (zona francesa)", OESTE);
repoe(1949, 1949, "Alemanha", OESTE, { ocupantes: ["Estados Unidos", "França", "Colônia britânica"] });
repoe(1979, 1982, "Afeganistão", doador("Afeganistão", 1976), { ocupantes: ["URSS"] });
repoe(1967, 1972, "Vietnã do Sul", doador("Vietnã do Sul", 1963), { ocupantes: ["Estados Unidos"] });
repoe(1946, 1952, "Japão (ocupação dos EUA)", doador("Japão", 1953), { ocupantes: ["Estados Unidos", "Japão"] });
repoe(1946, 1947, "Coreia (zona dos EUA)", doador("Coreia do Sul", 1948), { ocupantes: ["Estados Unidos"] });
repoe(1946, 1947, "Coreia (zona soviética)", doador("Coreia do Norte", 1948), { ocupantes: ["URSS"] });
repoe(1900, 1904, "Cuba (ocupação dos EUA)", doador("Cuba", 1905), { ocupantes: ["Estados Unidos"] });
repoe(1908, 1910, "Cuba (ocupação dos EUA)", doador("Cuba", 1911), { ocupantes: ["Estados Unidos"] });
repoe(1916, 1935, "Haiti (ocupação dos EUA)", doador("Haiti", 1936), { ocupantes: ["Estados Unidos"] });
repoe(1916, 1923, "República Dominicana (ocupação dos EUA)", doador("República Dominicana", 1924), { ocupantes: ["Estados Unidos"] });
repoe(1940, 1945, "Islândia", doador("Islândia", 1946), { ocupantes: ["Colônia britânica", "Estados Unidos"] });
repoe(1870, 1876, "Paraguai (ocupação brasileira)", doador("Paraguai", 1877), { ocupantes: ["Império do Brasil"] });

// ---------- 5. Chukotka a oeste de 180° (a fonte não tem) ----------
{
  const R = path.join(ROOT, "public/atlas-shared/world_hi.json");
  const wh = JSON.parse(fs.readFileSync(R, "utf8"));
  const ru = tc.feature(wh, wh.objects.countries).features.find((f) => f.properties.n === "Russia").geometry;
  const oeste = ru.coordinates.filter((pg) => { const b = caixa([pg]); return b[2] < -168 && b[1] > 60; }).map((pg) => pg.map((r) => r.map(r3)));
  if (!oeste.length) throw new Error("Chukotka não encontrada em world_hi.json");
  const wrangel = oeste.filter((pg) => caixa([pg])[1] > 70), terra = oeste.filter((pg) => !wrangel.includes(pg));
  const RUS = ["Império Russo", "Rússia", "Repúblicas soviéticas", "URSS"];
  let feito = 0;
  for (const s of ST) {
    // vale quando o Estado russo já cobre o outro lado do meridiano
    const dono = s.i.find((i) => RUS.includes(nome(i)) && contem(GEO[i].g, [178, 65]));
    if (dono === undefined) continue;
    let g = s.y >= 1924 ? [...terra, ...wrangel] : terra;
    for (const i of s.i) g = menos(g, GEO[i].g);
    g = limpa(g);
    if (!g.length) continue;
    feito++;
    s.i.push(novaGeo(nome(dono), g));
  }
  log.push(`Chukotka a oeste de 180°: ${feito} períodos`);
}

// ---------- 6. nomes genéricos (só texto) ----------
for (const s of ST) {
  s.g = s.g.flatMap(([x, y, n]) => {
    // nome que caiu dentro de um Estado depois das correções
    if (s.i.some((i) => contem(GEO[i].g, [x, y]))) return [];
    // nome escrito sobre os Grandes Lagos, quando as margens já eram de EUA e Canadá
    if (s.y >= 1868 && x > -93 && x < -76 && y > 41 && y < 49.5) return [];
    if (x === 99.5 && y === 79.5 && n === "Povos siberianos") return [[x, y, "Severnaia Zemlia (desabitada; descoberta em 1913)"]];
    if (x === -179.5 && y === 67.5 && n === "Povos do Ártico (inuítes)") return [[x, y, "Povos do Ártico (chukchis)"]];
    return [[x, y, n]];
  });
}

// ---------- gravação ----------
const usados = [...new Set(ST.flatMap((s) => s.i))].sort((a, b) => a - b);
const novoIdx = new Map(usados.map((v, i) => [v, i]));
const usaPol = [...new Set(usados.map((i) => GEO[i].o))].sort((a, b) => a - b);
const novoPol = new Map(usaPol.map((v, i) => [v, i]));
const pol = usaPol.map((i) => POL[i]);
const geo = usados.map((i) => ({ o: novoPol.get(GEO[i].o), l: GEO[i].l }));
const st = ST.map((s) => ({ y: s.y, i: s.i.map((i) => novoIdx.get(i)), g: s.g }));
const topo = topology({ r: { type: "GeometryCollection", geometries: usados.map((i) => ({ type: "MultiPolygon", coordinates: structuredClone(GEO[i].g) })) } }, 1e5);
fs.writeFileSync(file, JSON.stringify({
  fonte: J.fonte + "; lacunas e nomes corrigidos (scripts/geografico-build/patch_clio.mjs)",
  patch: VERSAO, prot: J.prot, hk: J.hk, pol, geo, st, topo,
}));
console.log(log.join("\n"));
console.log(`${pol.length} Estados (antes ${J.pol.length}) · ${geo.length} polígonos (antes ${J.geo.length}) · ${st.length} períodos · ${(antes / 1024).toFixed(0)} -> ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
