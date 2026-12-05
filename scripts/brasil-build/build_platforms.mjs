// Gera public/atlas-brasil/plataformas.js: plataformas em operação e dutos marítimos de escoamento.
// Fontes: archive/mapa-offshore-brasil (platforms.json; topojson com linhas Petrobras BS e OpenStreetMap).
// Rodar depois de assemble_and_validate.mjs (usa PIPES do data.js para não repetir os troncos).
import fs from "node:fs";
import vm from "node:vm";
const ARQ = "archive/mapa-offshore-brasil/public/data/";
const read = f => JSON.parse(fs.readFileSync(f, "utf8"));
const topo = read(ARQ + "dutos_brasil_site_v3.topojson"), plats = read(ARQ + "platforms.json"), world = read("public/atlas-russia/world_hi.json");
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync("public/atlas-brasil/data.js", "utf8").replace(/^(const|let)\s+/gm, "var "), ctx);

const decode = t => t.arcs.map(a => { let x = 0, y = 0; return a.map(([dx, dy]) => { if (!t.transform) return [dx, dy]; x += dx; y += dy; return [x * t.transform.scale[0] + t.transform.translate[0], y * t.transform.scale[1] + t.transform.translate[1]]; }); });
const stitch = (arcs, refs) => refs.flatMap((i, k) => (i < 0 ? [...arcs[~i]].reverse() : arcs[i]).slice(k ? 1 : 0));
const wArcs = decode(world);
const land = world.objects.countries.geometries.filter(g => Number(g.id) === 76)
  .flatMap(g => (g.type === "Polygon" ? [g.arcs] : g.arcs).map(p => p.map(r => stitch(wArcs, r))));
const inRing = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const onLand = p => land.some(poly => inRing(p, poly[0]));

const km = (a, b) => Math.hypot((b[0] - a[0]) * 104, (b[1] - a[1]) * 111);
const len = l => l.slice(1).reduce((s, p, i) => s + km(l[i], p), 0);
const segD = (p, a, b) => { const dx = (b[0] - a[0]) * 104, dy = (b[1] - a[1]) * 111, px = (p[0] - a[0]) * 104, py = (p[1] - a[1]) * 111; const t = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - t * dx, py - t * dy); };
const near = (p, L) => { let m = 1e9; for (const l of L) for (let i = 1; i < l.length; i++) m = Math.min(m, segD(p, l[i - 1], l[i])); return m; };
const dense = l => l.slice(1).flatMap((b, i) => { const a = l[i], n = Math.ceil(km(a, b)) || 1; return Array.from({ length: n }, (_, k) => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); });
const share = (l, test) => { const d = dense(l); return d.filter(test).length / d.length; };
const simplify = (l, tol) => { if (l.length < 3) return l; let m = 0, k = 0; for (let i = 1; i < l.length - 1; i++) { const d = segD(l[i], l[0], l[l.length - 1]); if (d > m) { m = d; k = i; } } return m > tol ? simplify(l.slice(0, k + 1), tol).slice(0, -1).concat(simplify(l.slice(k), tol)) : [l[0], l[l.length - 1]]; };

const cap = s => String(s || "").toLowerCase().replace(/(^|[\s/(-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()).replace(/\b(De|Da|Do|Das|Dos|E)\b/g, w => w.toLowerCase());
const PLATS = plats.map(p => ({ n: p.sigla, c: [+p.longitude.toFixed(4), +p.latitude.toFixed(4)], y: p.ano_inicio_operacao, f: cap(p.campos), op: p.operador, tp: p.classificacao.split(" - ")[0], la: p.lamina_agua_m }));

const arcs = decode(topo), trunk = ctx.PIPES.flatMap(d => d.L);
const cand = [];
for (const g of topo.objects.dutos.geometries) {
  const pr = g.properties, t = /oil/i.test(pr.produto) ? "oil" : /g[aá]s/i.test(pr.produto) ? "gas" : null;
  if (!t || (pr.fonte !== "Petrobras" && pr.fonte !== "OSM")) continue;
  const lines = g.type === "LineString" ? [stitch(arcs, g.arcs)] : g.type === "MultiLineString" ? g.arcs.map(a => stitch(arcs, a)) : [];
  for (const l of lines) {
    if (len(l) < 2 || share(l, p => !onLand(p)) < 0.6 || share(l, p => near(p, trunk) < 1.5) > 0.7) continue;
    cand.push({ t, src: pr.fonte, l });
  }
}
// Petrobras primeiro; descarta traçados repetidos entre as fontes
cand.sort((a, b) => (a.src === "Petrobras" ? 0 : 1) - (b.src === "Petrobras" ? 0 : 1) || len(b.l) - len(a.l));
const kept = [];
for (const c of cand) {
  const same = kept.filter(k => k.t === c.t).map(k => k.l);
  if (same.length && share(c.l, p => near(p, same) < 0.5) > 0.85) continue;
  kept.push(c);
}
// ano estimado: plataforma mais próxima do duto (até 5 km); depois, o dos dutos conectados
for (const k of kept) { const ys = PLATS.filter(p => near(p.c, [k.l]) < 5).map(p => p.y); k.y = ys.length ? Math.min(...ys) : null; }
for (let again = true; again;) {
  again = false;
  for (const k of kept) if (k.y == null) {
    const ys = kept.filter(o => o.y != null && [k.l[0], k.l.at(-1)].some(a => [o.l[0], o.l.at(-1)].some(b => km(a, b) < 0.5))).map(o => o.y);
    if (ys.length) { k.y = Math.min(...ys); again = true; }
  }
}
const ESC = kept.map(k => ({ t: k.t, y: k.y, L: simplify(k.l, 0.3).map(p => [+p[0].toFixed(3), +p[1].toFixed(3)]) }));
fs.writeFileSync("public/atlas-brasil/plataformas.js",
  "// Gerado por scripts/brasil-build/build_platforms.mjs. ESC.y é estimado (plataforma conectada); null = sem data.\n" +
  `const PLATS=${JSON.stringify(PLATS)};\nconst ESC=${JSON.stringify(ESC)};\n`);
console.log("plataformas", PLATS.length, "| escoamento", ESC.length, "(óleo", ESC.filter(e => e.t === "oil").length, ", gás", ESC.filter(e => e.t === "gas").length, ", sem ano", ESC.filter(e => e.y == null).length, ")", Math.round(ESC.reduce((s, e) => s + len(e.L), 0)), "km");
