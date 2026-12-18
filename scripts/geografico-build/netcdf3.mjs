// Leitor mínimo de netCDF clássico (CDF-1 e CDF-2), sem dependências.
// Formato: https://docs.unidata.ucar.edu/netcdf-c/current/file_format_specifications.html
import fs from "node:fs";

const TYPES = {
  1: { name: "byte", size: 1, get: (dv, o) => dv.getInt8(o) },
  2: { name: "char", size: 1, get: (dv, o) => dv.getUint8(o) },
  3: { name: "short", size: 2, get: (dv, o) => dv.getInt16(o, false) },
  4: { name: "int", size: 4, get: (dv, o) => dv.getInt32(o, false) },
  5: { name: "float", size: 4, get: (dv, o) => dv.getFloat32(o, false) },
  6: { name: "double", size: 8, get: (dv, o) => dv.getFloat64(o, false) },
};
const pad4 = (n) => (n + 3) & ~3;

export function readNetcdf3(file) {
  const buf = fs.readFileSync(file);
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  if (buf.toString("latin1", 0, 3) !== "CDF") throw new Error(`${file}: não é netCDF clássico`);
  const version = buf[3];
  let p = 4;
  const u32 = () => { const v = dv.getUint32(p, false); p += 4; return v; };
  const offset = () => {
    if (version === 2) { const v = Number(dv.getBigUint64(p, false)); p += 8; return v; }
    return u32();
  };
  const name = () => { const n = u32(); const s = buf.toString("utf8", p, p + n); p += pad4(n); return s; };
  const attrs = () => {
    const tag = u32();
    const n = u32();
    const out = {};
    if (tag === 0) return out;
    for (let i = 0; i < n; i++) {
      const k = name();
      const t = TYPES[u32()];
      const cnt = u32();
      if (t.name === "char") out[k] = buf.toString("utf8", p, p + cnt).replace(/\0+$/, "");
      else {
        const vals = [];
        for (let j = 0; j < cnt; j++) vals.push(t.get(dv, p + j * t.size));
        out[k] = vals.length === 1 ? vals[0] : vals;
      }
      p += pad4(cnt * t.size);
    }
    return out;
  };

  const numrecs = u32();
  const dims = [];
  { const tag = u32(); const n = u32(); if (tag) for (let i = 0; i < n; i++) dims.push({ name: name(), len: u32() }); }
  const global = attrs();
  const vars = {};
  { const tag = u32(); const n = u32();
    if (tag) for (let i = 0; i < n; i++) {
      const vn = name();
      const nd = u32();
      const dimids = Array.from({ length: nd }, () => u32());
      const at = attrs();
      const type = TYPES[u32()];
      const vsize = u32();
      const begin = offset();
      vars[vn] = { name: vn, dims: dimids.map((d) => dims[d]), attrs: at, type, vsize, begin };
    } }

  const isRec = (v) => v.dims.length && v.dims[0].len === 0;
  const recSize = Object.values(vars).filter(isRec).reduce((s, v) => s + v.vsize, 0);
  const nRecVars = Object.values(vars).filter(isRec).length;

  // Lê a variável inteira como Float64Array, na ordem das dimensões (linha = última dimensão)
  function read(vn) {
    const v = vars[vn];
    if (!v) throw new Error(`variável ${vn} ausente`);
    const shape = v.dims.map((d) => (d.len === 0 ? numrecs : d.len));
    const total = shape.reduce((a, b) => a * b, 1);
    const out = new Float64Array(total);
    const t = v.type;
    if (!isRec(v)) {
      for (let i = 0; i < total; i++) out[i] = t.get(dv, v.begin + i * t.size);
    } else {
      const per = total / numrecs;
      // com uma só variável de registro, o registro não tem preenchimento
      const stride = nRecVars === 1 ? per * t.size : recSize;
      for (let r = 0; r < numrecs; r++) {
        const base = v.begin + r * stride;
        for (let i = 0; i < per; i++) out[r * per + i] = t.get(dv, base + i * t.size);
      }
    }
    return { data: out, shape };
  }

  return { version, numrecs, dims, global, vars, read };
}
