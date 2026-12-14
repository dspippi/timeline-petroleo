// Aplica os textos revisados (scripts/eua-build/revisao/cN.json) em public/atlas-eua/capitulos.js e fotos.js.
// Cada parada recebe: x (3 parágrafos), ref (livro/capítulo Yergin) e fn (nota de fonte complementar).
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..", "..");
const capPath = path.join(root, "public/atlas-eua/capitulos.js");
const fotoPath = path.join(root, "public/atlas-eua/fotos.js");
let src = fs.readFileSync(capPath, "utf8"), fotos = fs.readFileSync(fotoPath, "utf8");
const BOOK = { P: "The Prize", Q: "The Quest", N: "The New Map" };
const j = (s) => JSON.stringify(s);
for (let n = 1; n <= 8; n++) {
  const patch = require("./revisao/c" + n + ".json")["c" + n];
  let from = src.indexOf('id: "c' + n + '"');
  if (from < 0) throw new Error("capítulo c" + n);
  let cur = from;
  patch.forEach((p, i) => {
    const yi = src.indexOf("\n        y: ", cur);
    const xi = src.indexOf("\n        x: [", yi);
    const xe = src.indexOf("\n        ],", xi) + "\n        ],".length;
    let head = src.slice(yi, xi);
    if (p.y) head = head.replace(/y: \d+/, "y: " + p.y);
    if (p.t) {
      const old = head.match(/\n        t: "(.*)",/)[1];
      head = head.replace(old, p.t);
      const k1 = '"c' + n + ":" + old + '"', k2 = '"c' + n + ":" + p.t + '"';
      if (!fotos.includes(k1)) throw new Error("foto " + k1);
      fotos = fotos.replace(k1, k2);
    }
    const x = "\n        x: [\n" + p.x.map((t) => "          " + j(t)).join(",\n") + "\n        ],";
    const ref = p.r.map((r) => ({ b: BOOK[r[0]], c: r[1], n: r[2], v: r[3] === "a" ? 1 : 0 }));
    const extra = "\n        ref: " + j(ref) + ",\n        fn: " + j(p.f || "") + ",";
    src = src.slice(0, yi) + head + x + extra + src.slice(xe);
    cur = yi + head.length + x.length + extra.length;
  });
}
fs.writeFileSync(capPath, src);
fs.writeFileSync(fotoPath, fotos);
console.log("ok");
