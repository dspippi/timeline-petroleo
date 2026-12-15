import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import {
  COMP_MATCH,
  COMP_MERGE_POLICY,
  GLOBAL_SERIES_PRIORITY,
  OUTPUT_FILES,
  SHARED_ENTITIES,
  SOURCES,
  WMK_LABELS,
} from "./manifest.mjs";

const ROOT = process.cwd();

const EXTRACT_VARS = [
  "FIELDS",
  "PIPES",
  "BASINS",
  "LNG",
  "HUBS",
  "SEA",
  "CITIES",
  "FPROD",
  "BPROD",
  "FLOW",
  "DISC",
  "DISC_EST",
  "COMP",
  "GLOSS",
  "WMK_EV",
  "EVENTS",
  "EVTAG",
  "PRICE",
  "PR",
  "GASP",
  "GASPI",
  "OIL",
  "OILT",
  "GAS",
  "GAST",
  "BIOFUELS",
  "FX",
  "FXS",
  "FX_UNITS",
  "TRADE",
  "TTOT",
  "TSRC",
  "LEADERS",
  "REG",
  "REGL",
  "COMPPROD",
  "COMPPRODG",
  "ERAS",
  "COUNTRIES",
  "PRESAL_POLY",
  "AREAS",
  "PAISES",
  "PROD",
  "LIDERES",
  "REGLS",
  "TRADES",
  "TTOTS",
  "COMPPRODS",
  "COMPPRODS_G",
  "SUBBAS",
  "PORTRAITS",
];

function normLF(str) {
  return str.replace(/\r\n/g, "\n");
}

function isPlainObject(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function isCoordPair(c) {
  return (
    Array.isArray(c) &&
    c.length >= 2 &&
    typeof c[0] === "number" &&
    Number.isFinite(c[0]) &&
    typeof c[1] === "number" &&
    Number.isFinite(c[1])
  );
}

function isNullableYear(y) {
  return y === null || (typeof y === "number" && Number.isFinite(y));
}

function cloneJson(v) {
  return v === undefined ? undefined : JSON.parse(JSON.stringify(v));
}

function loadSourceData(src) {
  const dirAbs = path.join(ROOT, "public", src.dir);
  const filesToRead = ["data.js"];
  if (src.extras?.subbacias) filesToRead.push(src.extras.subbacias);
  if (src.extras?.portraits) filesToRead.push(src.extras.portraits);

  const ctx = {
    window: {},
    location: { search: "" },
    URLSearchParams,
  };
  const fileHashes = [];

  for (const rel of filesToRead) {
    const abs = path.join(dirAbs, rel);
    const isRequired = rel === "data.js";
    if (!fs.existsSync(abs)) {
      if (isRequired) {
        throw new Error(`[${src.id}] Arquivo obrigatório ausente: public/${src.dir}/${rel}`);
      }
      continue;
    }
    const raw = normLF(fs.readFileSync(abs, "utf8"));
    fileHashes.push({
      path: `public/${src.dir}/${rel}`,
      sha256: crypto.createHash("sha256").update(raw, "utf8").digest("hex"),
    });
    vm.runInNewContext(raw, ctx, { filename: `public/${src.dir}/${rel}` });
  }

  const probeScript =
    ";this.__EXTRACTED = {" +
    EXTRACT_VARS.map((k) => `${k}: typeof ${k} !== "undefined" ? ${k} : undefined`).join(",") +
    "};";
  vm.runInNewContext(probeScript, ctx, { filename: `${src.id}:extract` });

  return {
    src,
    dirAbs,
    fileHashes,
    data: ctx.__EXTRACTED,
  };
}

function validateSourceContract(entry) {
  const { src, dirAbs, data } = entry;
  const errors = [];
  const prefix = `[contrato:${src.id}]`;

  if (!Array.isArray(data.FIELDS) || data.FIELDS.length === 0) {
    errors.push(`${prefix} FIELDS deve ser um Array não vazio.`);
  } else {
    data.FIELDS.forEach((f, idx) => {
      if (!isPlainObject(f) || typeof f.n !== "string" || !f.n.trim()) {
        errors.push(`${prefix} FIELDS[${idx}] sem nome (n) válido.`);
      } else if (!isCoordPair(f.c)) {
        errors.push(`${prefix} FIELDS["${f.n}"] com coordenada (c) inválida.`);
      } else if (!isNullableYear(f.y)) {
        errors.push(`${prefix} FIELDS["${f.n}"] com ano (y) inválido.`);
      } else if (typeof f.t !== "string" || !f.t) {
        errors.push(`${prefix} FIELDS["${f.n}"] sem tipo (t) válido.`);
      }
    });
  }

  if (!Array.isArray(data.PIPES) || data.PIPES.length === 0) {
    errors.push(`${prefix} PIPES deve ser um Array não vazio.`);
  } else {
    data.PIPES.forEach((p, idx) => {
      if (!isPlainObject(p) || typeof p.n !== "string" || !p.n.trim()) {
        errors.push(`${prefix} PIPES[${idx}] sem nome (n) válido.`);
      } else if (!Array.isArray(p.L) || p.L.length === 0) {
        errors.push(`${prefix} PIPES["${p.n}"] sem traçado (L) não vazio.`);
      } else if (!isNullableYear(p.y)) {
        errors.push(`${prefix} PIPES["${p.n}"] com ano (y) inválido.`);
      } else if (typeof p.t !== "string" || !p.t) {
        errors.push(`${prefix} PIPES["${p.n}"] sem tipo (t) válido.`);
      }
    });
  }

  if (!Array.isArray(data.BASINS) || data.BASINS.length === 0) {
    errors.push(`${prefix} BASINS deve ser um Array não vazio.`);
  } else {
    data.BASINS.forEach((b, idx) => {
      if (!isPlainObject(b) || typeof b.n !== "string" || !b.n.trim()) {
        errors.push(`${prefix} BASINS[${idx}] sem nome (n) válido.`);
      } else if (!isNullableYear(b.y)) {
        errors.push(`${prefix} BASINS["${b.n}"] com ano (y) inválido.`);
      }
    });
  }

  for (const col of ["LNG", "HUBS", "CITIES"]) {
    const arr = data[col];
    if (!Array.isArray(arr)) {
      errors.push(`${prefix} ${col} deve ser um Array.`);
      continue;
    }
    arr.forEach((item, idx) => {
      if (!isPlainObject(item) || typeof item.n !== "string" || !item.n.trim()) {
        errors.push(`${prefix} ${col}[${idx}] sem nome (n) válido.`);
      } else if (!isCoordPair(item.c)) {
        errors.push(`${prefix} ${col}["${item.n}"] com coordenada (c) inválida.`);
      } else if (col !== "CITIES" && !isNullableYear(item.y)) {
        errors.push(`${prefix} ${col}["${item.n}"] com ano (y) inválido.`);
      }
    });
  }

  if (!Array.isArray(data.SEA)) {
    errors.push(`${prefix} SEA deve ser um Array.`);
  } else {
    data.SEA.forEach((s, idx) => {
      if (!isPlainObject(s) || typeof s.n !== "string" || !s.n.trim()) {
        errors.push(`${prefix} SEA[${idx}] sem nome (n) válido.`);
      } else if (!Array.isArray(s.L) || s.L.length === 0) {
        errors.push(`${prefix} SEA["${s.n}"] sem traçado (L) não vazio.`);
      } else if (!isNullableYear(s.y)) {
        errors.push(`${prefix} SEA["${s.n}"] com ano (y) inválido.`);
      }
    });
  }

  if (!Array.isArray(data.COMP) || data.COMP.length === 0) {
    errors.push(`${prefix} COMP deve ser um Array não vazio.`);
  } else {
    data.COMP.forEach((c, idx) => {
      if (!isPlainObject(c) || typeof c.k !== "string" || !c.k.trim() || typeof c.n !== "string" || !c.n.trim()) {
        errors.push(`${prefix} COMP[${idx}] deve ter k e n válidos.`);
      }
    });
  }

  for (const objKey of ["FPROD", "BPROD", "FLOW", "EVENTS", "OIL", "REG"]) {
    if (!isPlainObject(data[objKey])) {
      errors.push(`${prefix} ${objKey} deve ser um objeto válido.`);
    }
  }

  for (const arrKey of ["LEADERS", "REGL"]) {
    if (!Array.isArray(data[arrKey])) {
      errors.push(`${prefix} ${arrKey} deve ser um Array.`);
    }
  }

  if (data.PORTRAITS !== undefined) {
    if (!isPlainObject(data.PORTRAITS)) {
      errors.push(`${prefix} PORTRAITS deve ser um objeto.`);
    } else {
      for (const [leader, relPath] of Object.entries(data.PORTRAITS)) {
        if (relPath && !fs.existsSync(path.join(dirAbs, relPath))) {
          errors.push(`${prefix} retrato ausente para "${leader}": public/${src.dir}/${relPath}`);
        }
      }
    }
  }

  return errors;
}

function computeSourceHash(loadedEntries) {
  const hash = crypto.createHash("sha256");
  for (const scriptRel of ["scripts/mundo-build/manifest.mjs", "scripts/mundo-build/build.mjs"]) {
    const content = normLF(fs.readFileSync(path.join(ROOT, scriptRel), "utf8"));
    hash.update(`${scriptRel}\n${content}\n`);
  }
  for (const entry of loadedEntries) {
    for (const fh of entry.fileHashes) {
      hash.update(`${fh.path}:${fh.sha256}\n`);
    }
  }
  return hash.digest("hex");
}

function composeWorld(loadedEntries, sourceHash) {
  const errors = [];
  const renameMapsByAtlas = {};
  for (const entry of loadedEntries) {
    renameMapsByAtlas[entry.src.id] = {
      FIELDS: new Map(),
      PIPES: new Map(),
      BASINS: new Map(),
      HUBS: new Map(),
      LNG: new Map(),
      SEA: new Map(),
      CITIES: new Map(),
    };
  }

  // 1. Camadas espaciais
  const composedCollections = {
    FIELDS: [],
    PIPES: [],
    BASINS: [],
    LNG: [],
    HUBS: [],
    SEA: [],
    CITIES: [],
  };

  for (const colName of Object.keys(composedCollections)) {
    const seen = new Map(); // name -> { atlasId, index }
    const rules = SHARED_ENTITIES[colName] || {};

    for (const entry of loadedEntries) {
      const { src, data } = entry;
      const arr = data[colName] || [];
      for (const rawItem of arr) {
        const item = cloneJson(rawItem);
        const origName = item.n;
        item.atlas = src.id;
        if (colName === "BASINS") {
          item.hasGeo = Boolean(item.g);
        }

        const prev = seen.get(origName);
        if (!prev) {
          const idx = composedCollections[colName].length;
          composedCollections[colName].push(item);
          seen.set(origName, { atlasId: src.id, index: idx });
          continue;
        }

        if (prev.atlasId === src.id) {
          errors.push(`[colisão:${colName}] "${origName}" duplicado dentro do mesmo atlas (${src.id}).`);
          continue;
        }

        const policy = rules[origName];
        if (!policy) {
          errors.push(
            `[colisão:${colName}] "${origName}" existe em "${prev.atlasId}" e "${src.id}" sem regra em SHARED_ENTITIES.${colName}.`
          );
          continue;
        }

        if (policy === "merge") {
          const existing = composedCollections[colName][prev.index];
          existing.atlases = existing.atlases || [prev.atlasId];
          if (!existing.atlases.includes(src.id)) existing.atlases.push(src.id);
        } else if (policy === "suffix-by-atlas") {
          const firstEntry = loadedEntries.find((e) => e.src.id === prev.atlasId);
          const existing = composedCollections[colName][prev.index];
          if (!existing._suffixed) {
            existing.n = `${origName} (${firstEntry.src.shortLabel})`;
            existing._suffixed = true;
            renameMapsByAtlas[prev.atlasId][colName].set(origName, existing.n);
          }
          item.n = `${origName} (${src.shortLabel})`;
          renameMapsByAtlas[src.id][colName].set(origName, item.n);
          composedCollections[colName].push(item);
        } else {
          errors.push(`[manifest] Regra desconhecida "${policy}" em SHARED_ENTITIES.${colName}["${origName}"].`);
        }
      }
    }

    for (const item of composedCollections[colName]) {
      delete item._suffixed;
    }
  }

  // 2. Dicionários por nome de ativo
  function mergeNamedDict(dictKey, renameCol) {
    const out = {};
    const ownerByKey = new Map();
    for (const entry of loadedEntries) {
      const { src, data } = entry;
      const srcDict = data[dictKey];
      if (!srcDict) continue;
      const renameMap = renameCol ? renameMapsByAtlas[src.id][renameCol] : null;
      for (const [rawKey, val] of Object.entries(srcDict)) {
        const finalKey = renameMap && renameMap.has(rawKey) ? renameMap.get(rawKey) : rawKey;
        if (Object.prototype.hasOwnProperty.call(out, finalKey)) {
          errors.push(
            `[colisão:${dictKey}] Chave "${finalKey}" existe em "${ownerByKey.get(finalKey)}" e "${src.id}".`
          );
          continue;
        }
        ownerByKey.set(finalKey, src.id);
        out[finalKey] = cloneJson(val);
      }
    }
    return out;
  }

  const FPROD = mergeNamedDict("FPROD", "FIELDS");
  const BPROD = mergeNamedDict("BPROD", "BASINS");
  const FLOW = mergeNamedDict("FLOW", "PIPES");
  const DISC = mergeNamedDict("DISC", "FIELDS");
  const DISC_EST = mergeNamedDict("DISC_EST", "FIELDS");

  // 3. Empresas (COMP) unificadas por k
  const compByK = new Map();
  const entriesByPriority = [...loadedEntries].sort((a, b) => {
    const ia = COMP_MERGE_POLICY.priority.indexOf(a.src.id);
    const ib = COMP_MERGE_POLICY.priority.indexOf(b.src.id);
    return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
  });

  for (const entry of entriesByPriority) {
    const { src, data } = entry;
    for (const rawComp of data.COMP || []) {
      const c = cloneJson(rawComp);
      const note = {
        n: c.n,
        sc: c.sc || "",
        tp: c.tp || "",
        pz: c.pz || "",
        s: c.s || "",
        t: c.t || [],
      };
      if (!compByK.has(c.k)) {
        const override = COMP_MERGE_POLICY.overrides?.[c.k] || {};
        compByK.set(c.k, {
          ...c,
          ...override,
          atlases: [src.id],
          notesByAtlas: { [src.id]: note },
          _rxParts: c.rx ? [c.rx] : [],
        });
      } else {
        const cur = compByK.get(c.k);
        if (!cur.atlases.includes(src.id)) cur.atlases.push(src.id);
        cur.notesByAtlas[src.id] = note;
        if (c.rx && !cur._rxParts.includes(c.rx)) cur._rxParts.push(c.rx);
      }
    }
  }

  const COMP = [...compByK.values()].map((c) => {
    const out = { ...c };
    const rule = COMP_MATCH[out.k];
    if (rule) {
      out.rx = rule.rx;
      if (rule.until) out.until = rule.until;
    } else if (out._rxParts.length > 0) {
      out.rx = out._rxParts.join("|");
    } else {
      const base = out.n.replace(/\s*\([^)]*\)/g, "").trim() || out.n;
      out.rx = "\\b" + base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b";
    }
    try {
      new RegExp(out.rx, "i");
    } catch {
      errors.push(`[empresas] rx inválido em "${out.k}": ${out.rx}`);
    }
    delete out._rxParts;
    return out;
  });

  // 4. Regimes globais prefixados por atlas
  const REG = {};
  for (const entry of loadedEntries) {
    const { src, data } = entry;
    for (const [k, v] of Object.entries(data.REG || {})) {
      REG[`${src.id}:${k}`] = {
        ...cloneJson(v),
        atlas: src.id,
        key: k,
      };
    }
  }

  // 5. Eventos (combinados + por atlas)
  const EVENTS_BY_ATLAS = {};
  const EVTAG_BY_ATLAS = {};
  const EVENTS_LIST = {};
  for (const entry of loadedEntries) {
    const { src, data } = entry;
    EVENTS_BY_ATLAS[src.id] = cloneJson(data.EVENTS || {});
    EVTAG_BY_ATLAS[src.id] = cloneJson(data.EVTAG || {});
    for (const [yr, text] of Object.entries(data.EVENTS || {})) {
      if (!EVENTS_LIST[yr]) EVENTS_LIST[yr] = [];
      EVENTS_LIST[yr].push({
        atlas: src.id,
        shortLabel: src.shortLabel,
        tag: data.EVTAG?.[yr] || null,
        text,
      });
    }
  }
  const EVENTS = {};
  for (const yr of Object.keys(EVENTS_LIST).sort((a, b) => Number(a) - Number(b))) {
    const items = EVENTS_LIST[yr];
    EVENTS[yr] =
      items.length === 1
        ? items[0].text
        : items.map((it) => `[${it.shortLabel}] ${it.text}`).join("\n\n");
  }

  // 6. Glossário e Marcos (WMK_EV)
  const glossSeen = new Set();
  const GLOSS = [];
  for (const entry of loadedEntries) {
    for (const g of entry.data.GLOSS || []) {
      if (!Array.isArray(g) || g.length < 4) continue;
      if (glossSeen.has(g[0])) continue;
      glossSeen.add(g[0]);
      GLOSS.push(cloneJson(g));
    }
  }

  const wmkByYear = new Map();
  for (const entry of loadedEntries) {
    for (const w of entry.data.WMK_EV || []) {
      if (!Array.isArray(w) || w.length < 2) continue;
      if (wmkByYear.has(w[0])) continue;
      const label = WMK_LABELS[w[0]] || String(w[1]).replace(/^\p{Ll}/u, (c) => c.toUpperCase());
      wmkByYear.set(w[0], [w[0], label]);
    }
  }
  const WMK_EV = [...wmkByYear.values()].sort((a, b) => a[0] - b[0]);

  // 7. Séries globais de preço (PRICE, PR, GASP, GASPI)
  const entriesGlobalPri = [...loadedEntries].sort((a, b) => {
    const ia = GLOBAL_SERIES_PRIORITY.priority.indexOf(a.src.id);
    const ib = GLOBAL_SERIES_PRIORITY.priority.indexOf(b.src.id);
    return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
  });

  const PRICE = {};
  for (const entry of [...entriesGlobalPri].reverse()) {
    for (const [yr, val] of Object.entries(entry.data.PRICE || {})) {
      PRICE[yr] = val;
    }
  }
  const PR = Object.keys(PRICE)
    .sort((a, b) => Number(a) - Number(b))
    .map((yr) => PRICE[yr]);

  function mergeGasBenchmark(prop) {
    const out = {};
    for (const entry of [...entriesGlobalPri].reverse()) {
      const srcObj = entry.data[prop];
      if (!isPlainObject(srcObj)) continue;
      for (const [bench, series] of Object.entries(srcObj)) {
        if (!isPlainObject(series)) continue;
        if (!out[bench]) out[bench] = {};
        for (const [yr, val] of Object.entries(series)) {
          out[bench][yr] = val;
        }
      }
    }
    return out;
  }
  const GASP = mergeGasBenchmark("GASP");
  const GASPI = mergeGasBenchmark("GASPI");

  // 8. Perfis regionais e metadados
  const ATLAS_META = [];
  const ATLAS_PROFILES = {};

  for (const entry of loadedEntries) {
    const { src, data } = entry;
    const years = [];
    for (const yr of Object.keys(data.OIL || {})) years.push(Number(yr));
    for (const f of data.FIELDS || []) {
      if (typeof f.y === "number") years.push(f.y);
      if (typeof f.dy === "number") years.push(f.dy);
    }
    for (const yr of Object.keys(data.EVENTS || {})) years.push(Number(yr));
    const validYears = years.filter((n) => Number.isFinite(n));

    ATLAS_META.push({
      id: src.id,
      dir: src.dir,
      label: src.label,
      shortLabel: src.shortLabel,
      color: src.color,
      href: src.href,
      bbox: src.bbox,
      isoCodes: cloneJson(src.isoCodes || []),
      histMatch: cloneJson(src.histMatch || { keys: [], names: [] }),
      mapColors: cloneJson(src.mapColors || null),
      hasSubCountries: Boolean(src.hasSubCountries),
      yearRange: validYears.length ? [Math.min(...validYears), Math.max(...validYears)] : [1859, 2026],
      counts: {
        fields: (data.FIELDS || []).length,
        pipes: (data.PIPES || []).length,
        basins: (data.BASINS || []).length,
        lng: (data.LNG || []).length,
        hubs: (data.HUBS || []).length,
        sea: (data.SEA || []).length,
        cities: (data.CITIES || []).length,
        comp: (data.COMP || []).length,
        events: Object.keys(data.EVENTS || {}).length,
      },
      extras: cloneJson(src.extras || {}),
    });

    const portraits = {};
    for (const [leader, relPath] of Object.entries(data.PORTRAITS || {})) {
      if (relPath) {
        portraits[leader] = `/${src.dir}/${relPath.replace(/^\/+/, "")}`;
      }
    }

    const profile = {
      oil: cloneJson(data.OIL || {}),
      oilt: cloneJson(data.OILT || {}),
      gas: cloneJson(data.GAS || {}),
      gast: cloneJson(data.GAST || {}),
      biofuels: cloneJson(data.BIOFUELS || null),
      fx: cloneJson(data.FX || {}),
      trade: cloneJson(data.TRADE || []),
      ttot: cloneJson(data.TTOT || {}),
      tsrc: cloneJson(data.TSRC || []),
      leaders: cloneJson(data.LEADERS || []),
      reg: cloneJson(data.REG || {}),
      regl: cloneJson(data.REGL || []),
      compprod: cloneJson(data.COMPPROD || {}),
      compprodg: cloneJson(data.COMPPRODG || {}),
      eras: cloneJson(data.ERAS || []),
      portraits,
    };

    if (src.preSeries && isPlainObject(data[src.preSeries.oil])) {
      const first = Math.min(...Object.keys(data.OIL || {}).map(Number));
      profile.oilPre = {
        label: src.preSeries.label,
        data: Object.fromEntries(
          Object.entries(data[src.preSeries.oil]).filter(([y]) => Number(y) <= first)
        ),
      };
    }

    if (src.hasSubCountries) {
      profile.subCountries = {
        paises: cloneJson(data.PAISES || []),
        prod: cloneJson(data.PROD || {}),
        lideres: cloneJson(data.LIDERES || {}),
        regls: cloneJson(data.REGLS || {}),
        trades: cloneJson(data.TRADES || {}),
        ttots: cloneJson(data.TTOTS || {}),
        compprods: cloneJson(data.COMPPRODS || {}),
        compprodsG: cloneJson(data.COMPPRODS_G || {}),
      };
    }

    ATLAS_PROFILES[src.id] = profile;
  }

  // 9. Sub-bacias mescladas
  const SUBBAS = {};
  const SUBBAS_ATLAS = {};
  const subRules = SHARED_ENTITIES.SUBBAS || {};
  for (const entry of loadedEntries) {
    const { src, data } = entry;
    if (!isPlainObject(data.SUBBAS)) continue;
    for (const [basinName, basinData] of Object.entries(data.SUBBAS)) {
      if (Object.prototype.hasOwnProperty.call(SUBBAS, basinName)) {
        const prevAtlas = SUBBAS_ATLAS[basinName];
        const policy = subRules[basinName];
        if (!policy) {
          errors.push(
            `[colisão:SUBBAS] "${basinName}" existe em "${prevAtlas}" e "${src.id}" sem regra em SHARED_ENTITIES.SUBBAS.`
          );
          continue;
        }
        if (policy === "suffix-by-atlas") {
          const prevSrc = loadedEntries.find((e) => e.src.id === prevAtlas).src;
          const prevVal = SUBBAS[basinName];
          delete SUBBAS[basinName];
          delete SUBBAS_ATLAS[basinName];
          const k1 = `${basinName} (${prevSrc.shortLabel})`;
          const k2 = `${basinName} (${src.shortLabel})`;
          SUBBAS[k1] = prevVal;
          SUBBAS_ATLAS[k1] = prevAtlas;
          SUBBAS[k2] = cloneJson(basinData);
          SUBBAS_ATLAS[k2] = src.id;
          continue;
        }
      }
      SUBBAS[basinName] = cloneJson(basinData);
      SUBBAS_ATLAS[basinName] = src.id;
    }
  }

  if (errors.length > 0) {
    return { errors };
  }

  const counts = {
    fields: composedCollections.FIELDS.length,
    pipes: composedCollections.PIPES.length,
    basins: composedCollections.BASINS.length,
    lng: composedCollections.LNG.length,
    hubs: composedCollections.HUBS.length,
    sea: composedCollections.SEA.length,
    cities: composedCollections.CITIES.length,
    comp: COMP.length,
    fprod: Object.keys(FPROD).length,
    bprod: Object.keys(BPROD).length,
    flow: Object.keys(FLOW).length,
    reg: Object.keys(REG).length,
    eventsYears: Object.keys(EVENTS).length,
    gloss: GLOSS.length,
    subbas: Object.keys(SUBBAS).length,
  };

  const MUNDO_META = {
    generatedBy: "scripts/mundo-build/build.mjs",
    sourceHash,
    sources: ATLAS_META.map((m) => m.id),
    counts,
  };

  const dataJs = [
    "// GERADO AUTOMATICAMENTE POR scripts/mundo-build/build.mjs — NÃO EDITAR À MÃO.",
    "// Edite sempre os atlas originais (public/atlas-*) e rode: npm run build:mundo",
    `// sourceHash: ${sourceHash}`,
    `const MUNDO_META = ${JSON.stringify(MUNDO_META)};`,
    `const ATLAS_META = ${JSON.stringify(ATLAS_META)};`,
    `const ATLAS_PROFILES = ${JSON.stringify(ATLAS_PROFILES)};`,
    `const FIELDS = ${JSON.stringify(composedCollections.FIELDS)};`,
    `const PIPES = ${JSON.stringify(composedCollections.PIPES)};`,
    `const BASINS = ${JSON.stringify(composedCollections.BASINS)};`,
    `const LNG = ${JSON.stringify(composedCollections.LNG)};`,
    `const HUBS = ${JSON.stringify(composedCollections.HUBS)};`,
    `const SEA = ${JSON.stringify(composedCollections.SEA)};`,
    `const CITIES = ${JSON.stringify(composedCollections.CITIES)};`,
    `const FPROD = ${JSON.stringify(FPROD)};`,
    `const BPROD = ${JSON.stringify(BPROD)};`,
    `const FLOW = ${JSON.stringify(FLOW)};`,
    `const DISC = ${JSON.stringify(DISC)};`,
    `const DISC_EST = ${JSON.stringify(DISC_EST)};`,
    `const COMP = ${JSON.stringify(COMP)};`,
    `const REG = ${JSON.stringify(REG)};`,
    `const EVENTS = ${JSON.stringify(EVENTS)};`,
    `const EVENTS_BY_ATLAS = ${JSON.stringify(EVENTS_BY_ATLAS)};`,
    `const EVTAG_BY_ATLAS = ${JSON.stringify(EVTAG_BY_ATLAS)};`,
    `const EVENTS_LIST = ${JSON.stringify(EVENTS_LIST)};`,
    `const GLOSS = ${JSON.stringify(GLOSS)};`,
    `const WMK_EV = ${JSON.stringify(WMK_EV)};`,
    `const PRICE = ${JSON.stringify(PRICE)};`,
    `const PR = ${JSON.stringify(PR)};`,
    `const GASP = ${JSON.stringify(GASP)};`,
    `const GASPI = ${JSON.stringify(GASPI)};`,
    "",
  ].join("\n");

  const subbaciasJs = [
    "// GERADO AUTOMATICAMENTE POR scripts/mundo-build/build.mjs — NÃO EDITAR À MÃO.",
    "// Edite sempre os atlas originais (public/atlas-*/subbacias.js) e rode: npm run build:mundo",
    `// sourceHash: ${sourceHash}`,
    `const SUBBAS = ${JSON.stringify(SUBBAS)};`,
    `const SUBBAS_ATLAS = ${JSON.stringify(SUBBAS_ATLAS)};`,
    "",
  ].join("\n");

  return {
    errors: [],
    counts,
    sourceHash,
    dataJs,
    subbaciasJs,
    expectedCounts: {
      FIELDS: composedCollections.FIELDS.length,
      PIPES: composedCollections.PIPES.length,
      BASINS: composedCollections.BASINS.length,
      LNG: composedCollections.LNG.length,
      HUBS: composedCollections.HUBS.length,
      SEA: composedCollections.SEA.length,
      CITIES: composedCollections.CITIES.length,
      FPROD: Object.keys(FPROD).length,
      BPROD: Object.keys(BPROD).length,
      FLOW: Object.keys(FLOW).length,
    },
  };
}

function validateGeneratedBundle(dataJs, subbaciasJs, expectedCounts) {
  new vm.Script(dataJs, { filename: OUTPUT_FILES.data });
  new vm.Script(subbaciasJs, { filename: OUTPUT_FILES.subbacias });

  const ctx = {};
  vm.runInNewContext(dataJs + "\n" + subbaciasJs, ctx);
  vm.runInNewContext(
    `;this.__CHECK = {
      FIELDS: FIELDS.length,
      PIPES: PIPES.length,
      BASINS: BASINS.length,
      LNG: LNG.length,
      HUBS: HUBS.length,
      SEA: SEA.length,
      CITIES: CITIES.length,
      FPROD: Object.keys(FPROD).length,
      BPROD: Object.keys(BPROD).length,
      FLOW: Object.keys(FLOW).length,
      COMP: COMP.length,
      SUBBAS: Object.keys(SUBBAS).length,
      ATLAS_META: ATLAS_META.length
    };`,
    ctx
  );

  for (const [k, exp] of Object.entries(expectedCounts)) {
    const got = ctx.__CHECK[k];
    if (got !== exp) {
      throw new Error(`Validação do bundle gerado falhou em ${k}: esperado ${exp}, obtido ${got}.`);
    }
  }
  return ctx.__CHECK;
}

function runBuild({ checkOnly = false } = {}) {
  const loadedEntries = SOURCES.map(loadSourceData);
  const contractErrors = loadedEntries.flatMap(validateSourceContract);
  if (contractErrors.length > 0) {
    console.error("Falha na validação de contrato dos atlas originais:");
    for (const err of contractErrors) console.error(" - " + err);
    return { ok: false };
  }

  const sourceHash = computeSourceHash(loadedEntries);
  const composed = composeWorld(loadedEntries, sourceHash);
  if (composed.errors.length > 0) {
    console.error("Falha na composição do Atlas Integrado:");
    for (const err of composed.errors) console.error(" - " + err);
    return { ok: false };
  }

  const verifiedCounts = validateGeneratedBundle(
    composed.dataJs,
    composed.subbaciasJs,
    composed.expectedCounts
  );

  const outDataAbs = path.join(ROOT, OUTPUT_FILES.data);
  const outSubAbs = path.join(ROOT, OUTPUT_FILES.subbacias);

  if (checkOnly) {
    const checks = [
      { rel: OUTPUT_FILES.data, abs: outDataAbs, expected: composed.dataJs },
      { rel: OUTPUT_FILES.subbacias, abs: outSubAbs, expected: composed.subbaciasJs },
    ];
    let drift = false;
    for (const item of checks) {
      if (!fs.existsSync(item.abs)) {
        console.error(`${item.rel} não existe. Rode: npm run build:mundo`);
        drift = true;
        continue;
      }
      const onDisk = normLF(fs.readFileSync(item.abs, "utf8"));
      if (onDisk !== item.expected) {
        console.error(`${item.rel} está desatualizado ou foi editado à mão. Rode: npm run build:mundo`);
        drift = true;
      }
    }
    if (drift) return { ok: false };

    console.log(
      `PASS: atlas-mundo sincronizado (${SOURCES.length} fontes, hash ${sourceHash.slice(0, 12)}, ` +
        `FIELDS=${verifiedCounts.FIELDS}, PIPES=${verifiedCounts.PIPES}, BASINS=${verifiedCounts.BASINS}, ` +
        `HUBS=${verifiedCounts.HUBS}, LNG=${verifiedCounts.LNG}, SEA=${verifiedCounts.SEA}, ` +
        `CITIES=${verifiedCounts.CITIES}, COMP=${verifiedCounts.COMP}, SUBBAS=${verifiedCounts.SUBBAS})`
    );
    return { ok: true };
  }

  fs.mkdirSync(path.dirname(outDataAbs), { recursive: true });
  fs.writeFileSync(outDataAbs, composed.dataJs, { encoding: "utf8" });
  fs.writeFileSync(outSubAbs, composed.subbaciasJs, { encoding: "utf8" });

  console.log(
    `OK: gerado ${OUTPUT_FILES.data} e ${OUTPUT_FILES.subbacias} ` +
      `(${SOURCES.length} fontes, hash ${sourceHash.slice(0, 12)})`
  );
  console.log("Totais:", JSON.stringify(verifiedCounts));
  return { ok: true };
}

function startWatch() {
  runBuild({ checkOnly: false });

  const watchDirs = [
    path.join(ROOT, "scripts", "mundo-build"),
    ...SOURCES.map((s) => path.join(ROOT, "public", s.dir)),
  ];
  const interesting = new Set(["manifest.mjs", "build.mjs", "data.js", "subbacias.js", "portraits.js"]);
  let timer = null;

  const trigger = (fileLabel) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      console.log(`\n[watch:mundo] Alteração detectada em ${fileLabel}; reconstruindo...`);
      try {
        runBuild({ checkOnly: false });
      } catch (err) {
        console.error("[watch:mundo] Erro:", err.message);
      }
    }, 250);
  };

  for (const dir of watchDirs) {
    if (!fs.existsSync(dir)) continue;
    fs.watch(dir, (_eventType, filename) => {
      if (!filename || interesting.has(String(filename))) {
        trigger(path.relative(ROOT, path.join(dir, String(filename || ""))));
      }
    });
  }
  console.log("[watch:mundo] Observando atlas originais e scripts/mundo-build/...");
}

const args = new Set(process.argv.slice(2));
const checkOnly = args.has("--check");
const watchMode = args.has("--watch");

if (watchMode) {
  startWatch();
} else {
  try {
    const res = runBuild({ checkOnly });
    if (!res.ok) process.exit(1);
  } catch (err) {
    console.error("Erro fatal em build.mjs:", err.message);
    process.exit(1);
  }
}
