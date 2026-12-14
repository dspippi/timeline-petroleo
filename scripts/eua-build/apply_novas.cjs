// Insere as paradas novas (revisao/novas.cjs) em capitulos.js, quadros.js e fotos.js. Idempotente: pula o que já existe.
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "../../public/atlas-eua");
const novas = require("./revisao/novas.cjs");
let cap = fs.readFileSync(path.join(dir, "capitulos.js"), "utf8");
let qd = fs.readFileSync(path.join(dir, "quadros.js"), "utf8");
let fo = fs.readFileSync(path.join(dir, "fotos.js"), "utf8");
const J = JSON.stringify;
function fmt(n) {
  const L = [];
  L.push("      {");
  L.push("        y: " + n.y + ",");
  L.push("        v: " + J(n.v).replace(/,/g, ", ") + ",");
  L.push("        t: " + J(n.t) + ",");
  L.push("        x: [\n" + n.x.map(p => "          " + J(p)).join(",\n") + "\n        ],");
  L.push("        ref: " + J(n.ref) + ",");
  L.push("        fn: " + J(n.fn || "") + ",");
  L.push("        o: " + J(n.o) + ",");
  L.push("        hl: " + J(n.hl) + (n.ch || n.hc ? "," : ""));
  if (n.hc) L.push("        hc: " + J(n.hc) + (n.ch ? "," : ""));
  if (n.ch) L.push("        ch: " + J(n.ch));
  L.push("      }");
  return L.join("\n");
}
// ordem: capítulo, e dentro dele índices decrescentes
const todo = novas.slice().sort((a, b) => a.cap === b.cap ? b.antes - a.antes : a.cap < b.cap ? -1 : 1);
let add = 0;
for (const n of todo) {
  const key = n.cap + ":" + n.t;
  if (fo.includes(J(key))) { console.log("já existe", key); continue; }
  const id = '    id: "' + n.cap + '"';
  const i0 = cap.indexOf(id); if (i0 < 0) throw new Error("cap " + n.cap);
  const next = cap.indexOf('    id: "c', i0 + 10);
  const end = next < 0 ? cap.length : next;
  const seg = cap.slice(i0, end);
  const starts = []; const re = /^      \{$/gm; let m;
  while ((m = re.exec(seg))) starts.push(m.index);
  if (n.antes >= starts.length) throw new Error("antes fora " + key);
  const pos = i0 + starts[n.antes];
  cap = cap.slice(0, pos) + fmt(n) + ",\n" + cap.slice(pos);
  // quadros
  const rx = new RegExp('("' + n.cap + '": \\[)(.*)(\\],?)$', "m");
  const mm = qd.match(rx); if (!mm) throw new Error("quadros c" + n.cap);
  // dividir linhas de quadros em arrays [..]
  const rows = mm[2].match(/\[[^\[\]]*\]/g);
  rows.splice(n.antes, 0, J(n.q));
  qd = qd.replace(rx, (_, a, b, c) => a + rows.join(",") + c);
  // fotos
  const f = n.foto;
  const entry = "  " + J(key) + ": " + J({ f: f.f, c: f.c, a: f.a, l: f.l, u: f.u }, null, 4).replace(/\n/g, "\n  ");
  fo = fo.replace(/\n\};\s*$/, ",\n" + entry + "\n};\n");
  add++;
}
fs.writeFileSync(path.join(dir, "capitulos.js"), cap);
fs.writeFileSync(path.join(dir, "quadros.js"), qd);
fs.writeFileSync(path.join(dir, "fotos.js"), fo);
console.log("inseridas", add);
