import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../..");
const BUILD_DIR = path.resolve(ROOT, "scripts/brasil-build");
const OUT_GEO = path.join(BUILD_DIR, "out_geo.json");
const OUT_REL = path.join(ROOT, "public/atlas-brasil/rel.json");
const OUT_FLAGS_DIR = path.join(ROOT, "public/atlas-shared/flags");

const contract = JSON.parse(fs.readFileSync(path.join(BUILD_DIR, "contract.json"), "utf8"));
const campos = JSON.parse(fs.readFileSync(path.join(ROOT, "archive/mapa-offshore-brasil/public/data/fields/campos.json"), "utf8"));
const platforms = JSON.parse(fs.readFileSync(path.join(ROOT, "archive/mapa-offshore-brasil/public/data/platforms.json"), "utf8"));
const dutosTopo = JSON.parse(fs.readFileSync(path.join(ROOT, "archive/mapa-offshore-brasil/public/data/dutos_brasil_site_v3.topojson"), "utf8"));
const worldHi = JSON.parse(fs.readFileSync(path.join(ROOT, "public/atlas-shared/world_hi.json"), "utf8"));

// ---------- Geometry Helpers ----------
const roundCoord = ([lon, lat], dec = 4) => {
  const f = 10 ** dec;
  return [Math.round(lon * f) / f, Math.round(lat * f) / f];
};

function sqSegDist(p, a, b) {
  let x = a[0], y = a[1];
  let dx = b[0] - x, dy = b[1] - y;
  if (dx !== 0 || dy !== 0) {
    const t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy);
    if (t > 1) { x = b[0]; y = b[1]; }
    else if (t > 0) { x += dx * t; y += dy * t; }
  }
  dx = p[0] - x;
  dy = p[1] - y;
  return dx * dx + dy * dy;
}

function douglasPeucker(pts, tol) {
  if (pts.length <= 2) return pts;
  const sqTol = tol * tol;
  let maxD = 0, idx = 0;
  const a = pts[0], b = pts[pts.length - 1];
  for (let i = 1; i < pts.length - 1; i++) {
    const d = sqSegDist(pts[i], a, b);
    if (d > maxD) { maxD = d; idx = i; }
  }
  if (maxD > sqTol) {
    const left = douglasPeucker(pts.slice(0, idx + 1), tol);
    const right = douglasPeucker(pts.slice(idx), tol);
    return left.slice(0, -1).concat(right);
  }
  return [a, b];
}

function simplifyRing(ring, tol, dec = 3) {
  if (ring.length <= 4) return ring.map(c => roundCoord(c, dec));
  const open = ring.slice(0, -1);
  const simp = douglasPeucker(open, tol);
  if (simp.length < 3) return ring.map(c => roundCoord(c, dec));
  const closed = [...simp, simp[0]].map(c => roundCoord(c, dec));
  return closed;
}

function ringArea(ring) {
  let a = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  }
  return Math.abs(a) * 0.5;
}

function polyCentroid(geom) {
  const rings = geom.type === "Polygon" ? [geom.coordinates[0]] : geom.coordinates.map(p => p[0]);
  let sx = 0, sy = 0, sa = 0;
  for (const r of rings) {
    let a = 0, cx = 0, cy = 0;
    for (let i = 0; i < r.length - 1; i++) {
      const [x0, y0] = r[i], [x1, y1] = r[i + 1];
      const cr = x0 * y1 - x1 * y0;
      a += cr;
      cx += (x0 + x1) * cr;
      cy += (y0 + y1) * cr;
    }
    a *= 0.5;
    if (Math.abs(a) > 1e-12) {
      sx += (cx / (6 * a)) * Math.abs(a);
      sy += (cy / (6 * a)) * Math.abs(a);
      sa += Math.abs(a);
    }
  }
  if (sa > 0) return roundCoord([sx / sa, sy / sa], 4);
  const pts = rings[0];
  return roundCoord([pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length], 4);
}

function decodeTopo(topo, dec = 5) {
  const { transform, arcs } = topo;
  const decodedArcs = arcs.map(arc => {
    let x = 0, y = 0;
    return arc.map(([dx, dy]) => {
      x += dx; y += dy;
      if (transform) {
        return roundCoord([x * transform.scale[0] + transform.translate[0], y * transform.scale[1] + transform.translate[1]], dec);
      }
      return [x, y];
    });
  });

  const stitch = refs => {
    const pts = [];
    for (const ref of refs) {
      const idx = ref < 0 ? ~ref : ref;
      const arc = decodedArcs[idx];
      const seq = ref < 0 ? [...arc].reverse() : arc;
      for (let i = 0; i < seq.length; i++) {
        if (i === 0 && pts.length) {
          const prev = pts[pts.length - 1];
          if (prev[0] === seq[i][0] && prev[1] === seq[i][1]) continue;
        }
        pts.push(seq[i]);
      }
    }
    return pts;
  };

  const toGeo = geom => {
    if (geom.type === "LineString") return { type: "LineString", coordinates: stitch(geom.arcs) };
    if (geom.type === "MultiLineString") return { type: "MultiLineString", coordinates: geom.arcs.map(stitch) };
    if (geom.type === "Polygon") return { type: "Polygon", coordinates: geom.arcs.map(stitch) };
    if (geom.type === "MultiPolygon") return { type: "MultiPolygon", coordinates: geom.arcs.map(p => p.map(stitch)) };
    return null;
  };

  return { toGeo };
}

function dist(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

function chainSegments(lines, snapTol = 0.03) {
  // Deduplicate identical/near-identical segments and greedily join touching endpoints
  const pool = lines
    .filter(l => l.length >= 2)
    .map(l => [...l]);

  const chains = [];
  while (pool.length) {
    let cur = pool.shift();
    let changed = true;
    while (changed) {
      changed = false;
      const head = cur[0], tail = cur[cur.length - 1];
      let bestIdx = -1, bestDist = snapTol, mode = "";
      for (let i = 0; i < pool.length; i++) {
        const seg = pool[i];
        const s0 = seg[0], s1 = seg[seg.length - 1];
        const d1 = dist(tail, s0);
        const d2 = dist(tail, s1);
        const d3 = dist(head, s1);
        const d4 = dist(head, s0);
        if (d1 < bestDist) { bestDist = d1; bestIdx = i; mode = "append"; }
        if (d2 < bestDist) { bestDist = d2; bestIdx = i; mode = "appendRev"; }
        if (d3 < bestDist) { bestDist = d3; bestIdx = i; mode = "prepend"; }
        if (d4 < bestDist) { bestDist = d4; bestIdx = i; mode = "prependRev"; }
      }
      if (bestIdx >= 0) {
        const [seg] = pool.splice(bestIdx, 1);
        if (mode === "append") cur = cur.concat(seg.slice(1));
        else if (mode === "appendRev") cur = cur.concat([...seg].reverse().slice(1));
        else if (mode === "prepend") cur = seg.slice(0, -1).concat(cur);
        else if (mode === "prependRev") cur = [...seg].reverse().slice(0, -1).concat(cur);
        changed = true;
      }
    }
    chains.push(cur);
  }
  return chains;
}

function simplifyPipeLines(lines, tol = 0.035, minLenDeg = 0.05, snapTol = 0.05) {
  const chained = chainSegments(lines, snapTol);
  const out = [];
  for (const line of chained) {
    let total = 0;
    for (let i = 1; i < line.length; i++) total += dist(line[i - 1], line[i]);
    if (total < minLenDeg && chained.length > 1) continue;
    let s = douglasPeucker(line, tol);
    if (s.length > 48) s = douglasPeucker(line, tol * 2);
    if (s.length >= 2) out.push(s.map(c => roundCoord(c, 3)));
  }
  return out;
}

// ---------- 1. BASINS (11 canonical basins) ----------
// Contornos oficiais (SGB) em contours.json, gerado por fetch_contours.mjs
const contours = JSON.parse(fs.readFileSync(path.join(BUILD_DIR, "contours.json"), "utf8"));

// Posição dos rótulos no mapa. Bacias terrestres: junto às áreas produtoras. Bacias marítimas: na parte
// externa, em direção ao oceano, longe dos campos e do polígono do pré-sal para não se confundir com eles
const BASIN_LABELS = {
  "Santos": [-45.15, -27.175],
  "Campos": [-38.368, -23.523],
  "Espírito Santo": [-36.433, -19.85],
  "Recôncavo": [-38.4042, -12.2986],
  "Sergipe-Alagoas": [-36.3122, -10.5787],
  "Potiguar": [-36.938, -5.0839],
  "Camamu-Almada": [-35.591, -14.415],
  "Solimões": [-65.1206, -4.6678],
  "Parnaíba": [-43.9462, -5.7067],
  "Margem Equatorial": [-45.128, 1.723],
  "Pelotas": [-47.614, -32.222],
};

const BASIN_DESC = {
  "Santos": "Maior província petrolífera do Brasil e do Atlântico Sul, estendendo-se de Cabo Frio (RJ) a Florianópolis (SC). Discreta até os anos 2000 (restrita ao gás de Merluza e pequenos campos pós-sal), mudou a escala energética do país com a revelação do Pré-Sal em Tupi (2006–2007), seguida por Búzios, Mero, Sapinhoá, Atapu, Sépia, Itapu e Bacalhau. Hoje responde por cerca de 80% do petróleo e mais de 60% do gás comercializado nacional.",
  "Campos": "Berço da engenharia brasileira em águas profundas, entre o litoral norte fluminense e o sul capixaba. Aberta por Garoupa (1974) e Enchova (1977), liderou a extração nacional por mais de três décadas apoiada nos gigantes pós-sal Albacora, Marlim, Roncador, Barracuda e Peregrino e no Parque das Baleias (Jubarte). Na fase madura, combina revitalizações da Petrobras, operadoras independentes (PRIO e Brava) e o megaprojeto de gás Raia (BM-C-33).",
  "Espírito Santo": "Bacia terrestre e marítima ao norte de Campos, com descobertas em terra desde 1969 (São Mateus) e salto offshore nos anos 2000 com óleo leve em Golfinho e gás não associado em Peroá/Cangoá, integrados ao polo de Cacimbas e ao gasoduto GASENE.",
  "Recôncavo": "Berço histórico do petróleo no Brasil, ao redor da Baía de Todos os Santos (BA). Ali jorrou o poço pioneiro de Lobato (1939) e entraram em produção os primeiros campos comerciais do país — Candeias (1941), Dom João (1947) e Água Grande (1951) —, base da Refinaria de Mataripe (1950) e da criação da Petrobras (1953). Hoje tem seus campos maduros operados majoritariamente por independentes.",
  "Sergipe-Alagoas": "Província costeira nordestina que reúne dois marcos fundadores: o maior campo terrestre brasileiro em volume original de óleo (Carmópolis, 1963) e a primeira descoberta comercial no mar do país (Guaricema, 1968). Prepara um novo ciclo em águas ultraprofundas com os projetos SEAP I e II, ricos em óleo leve e gás natural.",
  "Potiguar": "Principal bacia terrestre produtora do país desde os anos 1980, entre o Rio Grande do Norte e o Ceará (Canto do Amaro, Alto do Rodrigues, Fazenda Belém) e águas rasas vizinhas (Pescada/Arabaiana). Revitalizada por independentes (Brava Energia e PetroRecôncavo), abriga também em águas ultraprofundas (poço Pitu) o setor leste da Margem Equatorial.",
  "Camamu-Almada": "Bacia costeira do sul da Bahia onde foram outorgadas as primeiras concessões imperiais de betume em Maraú (1858). No século XXI destacou-se pelo campo marítimo de gás não associado de Manati (2007), importante supridor industrial da Bahia.",
  "Solimões": "Bacia paleozoica no interior da floresta amazônica (AM), onde a descoberta de Urucu (1986) revelou a maior reserva terrestre provada de óleo leve e gás natural do país, escoada à refinaria e às térmicas de Manaus pelo gasoduto Urucu–Coari–Manaus (2009). Este recorte amazônico inclui também o campo de Azulão (Bacia do Amazonas), que gera energia para Roraima.",
  "Parnaíba": "Ampla bacia terrestre no Maranhão e Piauí que ganhou relevância a partir de 2013 com o Parque dos Gaviões (Eneva), consolidando o modelo reservoir-to-wire: gás não associado extraído em terra abastecendo diretamente usinas termelétricas instaladas junto aos campos.",
  "Margem Equatorial": "Cinco bacias marítimas em águas profundas do norte-nordeste (da Foz do Amazonas à Potiguar profunda) formadas na abertura do Atlântico Equatorial, em simetria geológica com as megadescobertas da Guiana e do Suriname. Em 2026 teve três intervalos portadores de óleo leve identificados no poço pioneiro Morpho (bloco FZA-M-59, costa do Amapá).",
  "Pelotas": "Fronteira exploratória marítima no extremo sul do Brasil (SC e RS, até o limite com o Uruguai). Sem produção comercial até o momento, teve 44 blocos arrematados em 2023 por Petrobras, Shell, Chevron e CNOOC pela analogia geológica com as grandes descobertas em águas profundas da Namíbia."
};

function buildBasins() {
  return contract.basins.map(b => {
    const g = contours.basins[b.n];
    assert(g, `Missing basin polygon for ${b.n}`);
    const l = BASIN_LABELS[b.n];
    assert(l, `Missing basin label for ${b.n}`);
    const d = BASIN_DESC[b.n];
    assert(d, `Missing basin description for ${b.n}`);
    return { n: b.n, y: b.y, l, d, g };
  });
}

// ---------- 2. PRESAL_POLY ----------
// Polígono do Pré-Sal: Anexo da Lei 12.351/2010
function buildPresalPoly() {
  return contours.presal;
}

// ---------- 3. FIELDS (all 45 canonical fields) ----------
const parseYear = s => {
  if (!s) return null;
  const m = String(s).match(/(\d{4})/);
  return m ? Number(m[1]) : null;
};

function findCampo(name) {
  return campos.features.find(f => f.properties.NOM_CAMPO === name);
}

function getPlatformsFor(campoNames) {
  const set = new Set(campoNames);
  return platforms.filter(pl =>
    (pl.campos || "").split("/").map(s => s.trim()).some(c => set.has(c))
  );
}

function buildFields() {
  // Field definitions matching the exact 45 names in contract.json
  const defs = [
    { n: "Tupi (Lula)", campo: "TUPI", aliases: ["TUPI", "SUL DE TUPI"], b: "Santos", t: "oil", dy: 2006, y: 2010,
      ops: [[2006, 2016, "Petrobras (65%), BG/Shell (25%), Galp (10%)", "conc"], [2016, null, "Petrobras (67,2%), Shell (23%), Petrogal/Galp (9,2%), PPSA", "abert"]],
      meta: "descoberta pioneira do Pré-Sal de Santos (ex-Lula)",
      note: [
        "Perfurado em 2006 e anunciado em novembro de 2007 no bloco BM-S-11, a quase 300 km da costa sob ≈ 2.100 m de mar e ≈ 2.000 m de sal, Tupi (chamado Lula entre 2010 e 2020) comprovou reservatórios carbonáticos gigantes de óleo leve (28°–30° API) com 5 a 8 bilhões de boe recuperáveis.",
        "Recebeu o primeiro FPSO definitivo em 2010 (Cidade de Angra dos Reis) e liderou isoladamente a produção brasileira por uma década, tornando-se o primeiro campo do país a superar 1 milhão de barris/dia (2019–2020) até ser ultrapassado por Búzios em agosto de 2025."
      ] },
    { n: "Búzios", campo: "BÚZIOS", aliases: ["BÚZIOS", "BÚZIOS_ECO"], b: "Santos", t: "oil", dy: 2010, y: 2018,
      ops: [[2010, 2019, "Petrobras (100%, Cessão Onerosa)", "partilha"], [2019, null, "Petrobras (88,99%, operadora), CNOOC (7,34%), CNODC/CNPC (3,67%), PPSA", "abert"]],
      meta: "maior campo produtor do Brasil e maior de águas profundas do mundo",
      note: [
        "Descoberto em maio de 2010 pelo poço pioneiro Franco sob ≈ 1.900–2.200 m de lâmina d'água na Bacia de Santos, Búzios reúne espessas colunas carbonáticas do Pré-Sal com poços de altíssima vazão. Foi destinado à Petrobras na Cessão Onerosa (setembro de 2010) e iniciou produção comercial em abril de 2018 (P-74).",
        "Em novembro de 2019, o leilão do volume excedente da Cessão Onerosa de Búzios arrecadou bônus recorde de R$ 68,2 bilhões e formou o consórcio coparticipado entre Petrobras, as estatais chinesas CNOOC e CNPC e a União (via PPSA).",
        "Com a entrada do FPSO Almirante Tamandaré (225 kbpd nominais) em fevereiro de 2025, Búzios superou Tupi em agosto de 2025 na liderança nacional, ultrapassou 1.000 kbpd em outubro (marco diário; média do mês: 885 kbpd, ANP) e, reforçado pelas unidades P-78 (dez. 2025) e P-79 (2026), chegou a ≈ 1,19 milhão de barris/dia em setembro de 2026 (ANP), dentro de um plano de até 12 plataformas."
      ] },
    { n: "Mero (Libra)", campo: "MERO", aliases: ["MERO"], b: "Santos", t: "oil", dy: 2010, y: 2017,
      ops: [[2013, null, "Petrobras (38,6%), Shell (19,3%), TotalEnergies (19,3%), CNPC (9,65%), CNOOC (9,65%), PPSA", "partilha"]],
      meta: "primeiro contrato de Partilha de Produção (bloco de Libra)",
      note: [
        "Localizado no antigo prospecto de Libra, no noroeste do Pré-Sal de Santos, Mero inaugurou em outubro de 2013 o regime de Partilha de Produção, reunindo em um único consórcio Petrobras, duas majors europeias (Shell e TotalEnergies) e duas estatais chinesas (CNPC e CNOOC).",
        "Após testes de longa duração iniciados em 2017, recebeu quatro grandes FPSOs definitivos (Guanabara, Sepetiba, Marechal Duque de Caxias e Alexandre de Gusmão) entre 2022 e 2025, consolidando-se como o terceiro maior produtor do país, acima de 500 kbpd."
      ] },
    { n: "Sapinhoá", campo: "SAPINHOÁ", aliases: ["SAPINHOÁ"], b: "Santos", t: "oil", dy: 2008, y: 2013,
      ops: [[2008, 2016, "Petrobras (45%), BG/Shell (30%), Repsol Sinopec (25%)", "conc"], [2016, null, "Petrobras (45%), Shell (30%), Repsol Sinopec (25%)", "abert"]],
      meta: "ex-Guará (bloco BM-S-9)",
      note: [
        "Descoberto em 2008 como Guará no bloco de concessão BM-S-9, a ≈ 310 km da costa, Sapinhoá foi um dos primeiros gigantes do Pré-Sal de Santos a atingir plena capacidade com dois FPSOs (Cidade de São Paulo e Cidade de Ilhabela, 2013–2014), além de escoar gás pela Rota 1."
      ] },
    { n: "Atapu", campo: "ATAPU", aliases: ["ATAPU", "ATAPU_ECO", "OESTE DE ATAPU"], b: "Santos", t: "oil", dy: 2013, y: 2020,
      ops: [[2010, 2021, "Petrobras (Cessão Onerosa)", "partilha"], [2021, null, "Petrobras (65,7%), Shell (16,7%), TotalEnergies (15%), Petrogal/Galp (1,7%), PPSA", "partilha"]],
      meta: "Cessão Onerosa e 2ª Rodada de Excedentes",
      note: [
        "Integrante do contrato da Cessão Onerosa de 2010 na Bacia de Santos, Atapu entrou em operação em 2020 pelo FPSO P-70. Em dezembro de 2021 teve seu volume excedente arrematado em regime de partilha por Petrobras, Shell e TotalEnergies, com segundo FPSO (P-84) contratado para ampliar a extração."
      ] },
    { n: "Sépia", campo: "SÉPIA", aliases: ["SÉPIA", "SÉPIA LESTE", "SÉPIA_ECO"], b: "Santos", t: "oil", dy: 2012, y: 2021,
      ops: [[2010, 2021, "Petrobras (Cessão Onerosa)", "partilha"], [2021, null, "Petrobras (55,3%), TotalEnergies (16,9%), Petronas (12,7%), QatarEnergy (12,7%), Petrogal/Galp (2,4%), PPSA", "partilha"]],
      meta: "Cessão Onerosa e 2ª Rodada de Excedentes",
      note: [
        "Descoberto como Nordeste de Tupi na Cessão Onerosa, Sépia iniciou produção em agosto de 2021 com o FPSO Carioca. No leilão do excedente em 2021 atraiu um consórcio internacional diversificado com TotalEnergies, a malaia Petronas e a catari QatarEnergy ao lado da Petrobras."
      ] },
    { n: "Itapu", campo: "ITAPU", aliases: ["ITAPU", "ITAPU_ECO"], b: "Santos", t: "oil", dy: 2012, y: 2023,
      ops: [[2010, 2019, "Petrobras (Cessão Onerosa)", "partilha"], [2019, null, "Petrobras (100% na Cessão e no Excedente), PPSA", "partilha"]],
      meta: "ex-Florim (Cessão Onerosa)",
      note: [
        "Originalmente denominado Florim na Cessão Onerosa de 2010, teve 100% do seu excedente adquirido pela própria Petrobras no leilão de 2019 e entrou em produção no fim de 2022 / início de 2023 com o FPSO Cidade de Itaguaí (P-71), superando rapidamente 100 kbpd."
      ] },
    { n: "Berbigão / Sururu", campo: "BERBIGÃO", aliases: ["BERBIGÃO", "SUL DE BERBIGÃO"], b: "Santos", t: "oil", dy: 2008, y: 2018,
      ops: [[2008, 2016, "Petrobras (65%), BG/Shell (25%), Galp (10%)", "conc"], [2016, null, "Petrobras (65%), Shell (25%), Petrogal/Galp (10%), PPSA", "abert"]],
      meta: "complexo de Iara (BM-S-11A)",
      note: [
        "Originados da antiga área de Iara no bloco BM-S-11A, no Pré-Sal de Santos, os campos compartilhados de Berbigão e Sururu entraram em produção em 2019 a partir do FPSO P-68, operado pela Petrobras em parceria com Shell e Petrogal Brasil."
      ] },
    { n: "Bacalhau", campo: "BACALHAU", aliases: ["BACALHAU", "BACALHAU NORTE"], b: "Santos", t: "oil", dy: 2012, y: 2025,
      ops: [[2012, 2016, "Petrobras (66%), Petrogal/Galp (14%), Queiroz Galvão (10%), Barra (10%)", "conc"], [2016, null, "Equinor (40%, operadora), ExxonMobil (40%), Petrogal/Galp (20%), PPSA", "abert"]],
      meta: "primeiro megacampo do Pré-Sal operado por estrangeira (ex-Carcará)",
      note: [
        "Descoberto em 2012 como Carcará, teve seu controle adquirido pela estatal norueguesa Equinor em 2016 após a flexibilização regulatória do Pré-Sal, formando consórcio com ExxonMobil (40%) e Petrogal/Galp (20%).",
        "Em outubro de 2025 iniciou produção comercial em lâmina d'água superior a 2.000 m com um FPSO de 220 kbpd de capacidade nominal e reinjeção integral de gás na primeira fase, tornando-se o maior ativo internacional da Equinor."
      ] },
    { n: "Raia (BM-C-33)", campo: "RAIA", aliases: ["RAIA"], b: "Campos", t: "gas", dy: 2010, y: null, st: "dev", lam: 2800,
      ops: [[2010, 2016, "Repsol Sinopec (operadora), Statoil/Equinor, Petrobras", "conc"], [2016, null, "Equinor (35%, operadora), Repsol Sinopec (35%), Petrobras (30%)", "abert"]],
      meta: "projeto de gás e condensado do pré-sal de Campos (até 16 Mm³/d)",
      note: [
        "Reunindo as descobertas de Pão de Açúcar, Gávea e Seat no bloco BM-C-33, a ≈ 2.800 m de lâmina d'água no sul da Bacia de Campos, Raia é o maior projeto de gás natural em desenvolvimento no país.",
        "Operado pela Equinor com Repsol Sinopec e Petrobras, prevê tratar o gás diretamente no FPSO offshore e enviá-lo já especificado por gasoduto dedicado (~200 km) até Cabiúnas (Macaé), com capacidade de suprir até 16 Mm³/d (cerca de 15% da demanda nacional)."
      ] },
    { n: "Mexilhão", campo: "MEXILHÃO", aliases: ["MEXILHÃO"], b: "Santos", t: "gas", dy: 2001, y: 2011,
      ops: [[2001, null, "Petrobras", "conc"]],
      meta: "nó pioneiro de gás não associado na Bacia de Santos",
      note: [
        "Descoberto no pós-sal profundo da Bacia de Santos (≈ 172 m no local da jaqueta fixa PMXL-1, recebendo poços mais profundos), Mexilhão entrou em operação em 2011 conectado à UTGCA em Caraguatatuba (SP), servindo também de ponto de passagem para o gás associado da Rota 1."
      ] },
    { n: "Merluza", campo: "MERLUZA", aliases: ["MERLUZA"], b: "Santos", t: "gas", dy: 1979, y: 1992,
      ops: [[1979, 1988, "Pecten/Shell (contrato de risco)", "risco"], [1988, 1997, "Petrobras", "mono"], [1997, null, "Petrobras", "conc"]],
      meta: "único campo comercial herdado dos contratos de risco (1975–1988)",
      note: [
        "Descoberto em 1979 pela Pecten (subsidiária americana da Shell) a ≈ 135 m de profundidade na costa paulista, Merluza foi o único achado comercial resultante dos 243 contratos de risco assinados após o choque de 1973. Transferido à operação da Petrobras, inaugurou no início dos anos 1990 a produção da Bacia de Santos abastecendo a refinaria e o polo industrial de Cubatão."
      ] },
    { n: "Marlim", campo: "MARLIM", aliases: ["MARLIM"], b: "Campos", t: "oil", dy: 1985, y: 1991,
      ops: [[1985, 1997, "Petrobras", "mono"], [1997, null, "Petrobras (revitalizado com FPSOs Anna Nery e Anita Garibaldi)", "conc"]],
      meta: "supergigante que consagrou as águas profundas em Campos",
      note: [
        "Descoberto em fevereiro de 1985 entre 600 m e 1.000 m de lâmina d'água, Marlim foi o laboratório decisivo do programa PROCAP da Petrobras e respondeu pela maior fatia individual do petróleo brasileiro no fim dos anos 1990 e início dos 2000 (pico próximo de 600 kbpd).",
        "Na década de 2020 passou pelo maior projeto de revitalização offshore do país: nove plataformas antigas foram substituídas por dois FPSOs modernos (Anna Nery e Anita Garibaldi, 2023) para estender sua produção até a década de 2040."
      ] },
    { n: "Marlim Sul", campo: "MARLIM SUL", aliases: ["MARLIM SUL"], b: "Campos", t: "oil", dy: 1987, y: 1994,
      ops: [[1987, 1997, "Petrobras", "mono"], [1997, null, "Petrobras", "conc"]],
      meta: "expansão de Campos para águas de 850 m a 2.400 m",
      note: [
        "Descoberto em 1987 ao sul de Marlim, estendeu a fronteira produtora da Bacia de Campos para águas ultraprofundas e sustentou mais de 300 kbpd no auge (anos 2010) com grandes unidades como P-40, P-51 e P-56."
      ] },
    { n: "Marlim Leste", campo: "MARLIM LESTE", aliases: ["MARLIM LESTE"], b: "Campos", t: "oil", dy: 1987, y: 2000,
      ops: [[1987, 1997, "Petrobras", "mono"], [1997, null, "Petrobras", "conc"]],
      meta: "integra reservatórios pós-sal e pré-sal (área de Jabuti)",
      note: [
        "Situado na borda oriental do complexo de Marlim em Campos, combina óleo pesado pós-sal e óleo mais leve da acumulação de Jabuti, desenvolvido com unidades como P-53 e FPSO Cidade de Niterói."
      ] },
    { n: "Roncador", campo: "RONCADOR", aliases: ["RONCADOR"], b: "Campos", t: "oil", dy: 1996, y: 1999,
      ops: [[1996, 1997, "Petrobras", "mono"], [1997, 2018, "Petrobras", "conc"], [2018, null, "Petrobras (75%, operadora), Equinor (25%)", "abert"]],
      meta: "supergigante em águas ultraprofundas do norte de Campos",
      note: [
        "Descoberto em outubro de 1996 sob 1.500 m a 1.900 m de lâmina d'água, Roncador marcou o salto brasileiro para águas ultraprofundas. Em março de 2001 sofreu o trágico naufrágio da plataforma P-36, retomando o crescimento com as unidades P-52, P-54, P-55 e P-62 até superar 350 kbpd.",
        "Em 2017–2018 a Equinor adquiriu 25% do campo em aliança tecnológica com a Petrobras focada em elevar o fator de recuperação de seus reservatórios."
      ] },
    { n: "Albacora", campo: "ALBACORA", aliases: ["ALBACORA"], b: "Campos", t: "oil", dy: 1984, y: 1987,
      ops: [[1984, 1997, "Petrobras", "mono"], [1997, null, "Petrobras", "conc"]],
      meta: "primeiro campo gigante em águas profundas do mundo (1984)",
      note: [
        "Descoberto em setembro de 1984 em lâminas de 250 m a mais de 1.000 m na Bacia de Campos, Albacora inaugurou mundialmente a explotação de campos gigantes além do limite do mergulho humano saturado, abrindo caminho para sistemas submarinos remotos e novo projeto de revitalização na década de 2020."
      ] },
    { n: "Albacora Leste", campo: "ALBACORA LESTE", aliases: ["ALBACORA LESTE"], b: "Campos", t: "oil", dy: 1986, y: 1998,
      ops: [[1986, 1997, "Petrobras", "mono"], [1997, 2023, "Petrobras (90%), Repsol Sinopec (10%)", "conc"], [2023, null, "PRIO (90%, operadora), Repsol Sinopec (10%)", "abert"]],
      meta: "marco da autossuficiência em 2006 (P-50); hoje operado pela PRIO",
      note: [
        "Descoberto em 1986 além de 1.000 m de profundidade, entrou para a história energética brasileira em abril de 2006 quando o início do FPSO P-50 levou o país à autossuficiência volumétrica em óleo bruto. Em janeiro de 2023 teve 90% e a operação transferidos à independente brasileira PRIO."
      ] },
    { n: "Barracuda / Caratinga", campo: "BARRACUDA", aliases: ["BARRACUDA", "CARATINGA"], b: "Campos", t: "oil", dy: 1990, y: 1997,
      ops: [[1990, 1997, "Petrobras", "mono"], [1997, null, "Petrobras", "conc"]],
      meta: "polo gêmeo em águas profundas do sul de Campos (P-43 e P-48)",
      note: [
        "Descobertos no fim dos anos 1980 / 1990 em águas profundas da Bacia de Campos, Barracuda e Caratinga receberam os FPSOs gêmeos P-43 e P-48 (2004–2005), contribuindo de forma decisiva para a meta de autossuficiência nacional."
      ] },
    { n: "Jubarte (Parque das Baleias)", campo: "JUBARTE", aliases: ["JUBARTE"], b: "Campos", t: "oil", dy: 2001, y: 2002,
      ops: [[2001, null, "Petrobras", "conc"]],
      meta: "principal campo do litoral sul capixaba; 1º óleo do pré-sal em teste (2008)",
      note: [
        "Descoberto em janeiro de 2001 na porção capixaba do norte da Bacia de Campos, Jubarte âncora o complexo integrado do Parque das Baleias (com Cachalote e Baleia Franca). Em setembro de 2008, a plataforma P-34 extraiu em Jubarte o primeiro barril de óleo da camada pré-sal no Brasil, antes do início definitivo de Tupi."
      ] },
    { n: "Garoupa", campo: "GAROUPA", aliases: ["GAROUPA"], b: "Campos", t: "oil", dy: 1974, y: 1979,
      ops: [[1974, 1997, "Petrobras", "mono"], [1997, null, "Petrobras (em descomissionamento)", "conc"]],
      meta: "descoberta fundadora da Bacia de Campos (novembro de 1974)",
      note: [
        "Revelado em novembro de 1974 pelo poço 1-RJS-9A a ≈ 120 m de lâmina d'água, um ano após o primeiro choque da OPEP, Garoupa inaugurou a província petrolífera da Bacia de Campos e deslocou definitivamente o eixo exploratório brasileiro do Nordeste para o Sudeste."
      ] },
    { n: "Enchova", campo: "ENCHOVA", aliases: ["ENCHOVA", "ENCHOVA OESTE"], b: "Campos", t: "oil", dy: 1976, y: 1977,
      ops: [[1976, 1997, "Petrobras", "mono"], [1997, 2020, "Petrobras", "conc"], [2020, null, "Trident Energy (Polo Enchova)", "abert"]],
      meta: "primeiro campo a produzir na Bacia de Campos (agosto de 1977)",
      note: [
        "Em agosto de 1977, menos de um ano após a descoberta, Enchova extraiu o primeiro óleo comercial da Bacia de Campos por meio de um sistema flutuante antecipado (semissubmersível Sedco-135D), solução pioneira que acelerou receitas em plena crise cambial. Desde 2020 integra o Polo Enchova da independente Trident Energy."
      ] },
    { n: "Namorado", campo: "NAMORADO", aliases: ["NAMORADO"], b: "Campos", t: "oil", dy: 1975, y: 1979,
      ops: [[1975, 1997, "Petrobras", "mono"], [1997, null, "Petrobras", "conc"]],
      meta: "um dos pilares da primeira geração fixa da Bacia de Campos",
      note: [
        "Descoberto em 1975 em águas de ≈ 150–170 m, Namorado figurou entre os maiores produtores brasileiros da década de 1980 com as plataformas fixas PNA-1 e PNA-2, ajudando Campos a ultrapassar a produção terrestre da Bahia."
      ] },
    { n: "Peregrino", campo: "PEREGRINO", aliases: ["PEREGRINO"], b: "Campos", t: "oil", dy: 2004, y: 2011,
      ops: [[2004, 2008, "Anadarko / Norsk Hydro", "conc"], [2008, 2025, "Equinor (60%, operadora), Sinochem (40%; PRIO em 2024)", "conc"], [2025, null, "PRIO (100%, operadora)", "abert"]],
      meta: "maior campo de óleo pesado pós-sal desenvolvido fora da Petrobras",
      note: [
        "Descoberto em 2004 em ≈ 100 m de lâmina d'água no sul de Campos com óleo pesado (~14° API), Peregrino entrou em operação em 2011 sob comando da norueguesa Statoil/Equinor, recebendo uma terceira plataforma fixa integrada ao FPSO na Fase II (2022).",
        "Entre 2024 e 2025, a independente brasileira PRIO adquiriu primeiro os 40% da chinesa Sinochem e em seguida os 60% e a operação da Equinor, tornando Peregrino seu principal ativo produtivo."
      ] },
    { n: "Frade", campo: "FRADE", aliases: ["FRADE"], b: "Campos", t: "oil", dy: 1986, y: 2009,
      ops: [[1986, 1997, "Petrobras", "mono"], [1997, 2019, "Chevron (operadora), Petrobras, Frade Japão", "conc"], [2019, null, "PRIO (100%)", "abert"]],
      meta: "1º grande projeto offshore operado por estrangeira; revitalizado pela PRIO",
      note: [
        "Desenvolvido a partir de 2009 pela americana Chevron em ≈ 1.000 m de lâmina d'água, sofreu paralisação após vazamento em fissuras submarinas em novembro de 2011. Adquirido integralmente pela PRIO entre 2019 e 2021, passou por campanha bem-sucedida de novos poços que triplicou temporariamente sua vazão."
      ] },
    { n: "Polvo / Tubarão Martelo", campo: "POLVO", aliases: ["POLVO", "TUBARÃO MARTELO"], b: "Campos", t: "oil", dy: 2004, y: 2007,
      ops: [[2004, 2013, "Devon / BP (Polvo) e OGX (Tubarão Martelo)", "conc"], [2014, null, "PRIO (cluster interligado desde 2021)", "abert"]],
      meta: "primeiro cluster privado unificado por tieback na Bacia de Campos",
      note: [
        "Vizinhos no sul da Bacia de Campos, Polvo (ex-Devon/BP) e Tubarão Martelo (ex-OGX/Dommo) foram comprados pela PRIO e conectados em 2021 por duto submarino (*tieback*) a um único FPSO (Bravo), eliminando o custo de um segundo navio-plataforma e ampliando em anos a vida econômica dos reservatórios."
      ] },
    { n: "Papa-Terra", campo: "PAPA-TERRA", aliases: ["PAPA-TERRA"], b: "Campos", t: "oil", dy: 2003, y: 2013,
      ops: [[2003, 2022, "Petrobras (62,5%), Chevron (37,5%)", "conc"], [2022, null, "Brava Energia (ex-3R Petroleum, operadora)", "abert"]],
      meta: "óleo pesado em águas profundas do sul de Campos (P-61 e P-63)",
      note: [
        "Campo de óleo pesado (~14°–17° API) em ≈ 1.200 m de lâmina d'água no sul da Bacia de Campos, concebido com a única plataforma de pernas atirantadas (TLP P-61) do país acoplada ao FPSO P-63. Foi adquirido da Petrobras e da Chevron em 2022 pela 3R Petroleum (atual Brava Energia)."
      ] },
    { n: "Golfinho", campo: "GOLFINHO", aliases: ["GOLFINHO"], b: "Espírito Santo", t: "oil", dy: 2003, y: 2006,
      ops: [[2003, 2023, "Petrobras", "conc"], [2023, null, "BW Energy", "abert"]],
      meta: "óleo leve em águas profundas da Bacia do Espírito Santo",
      note: [
        "Descoberto em 2003 entre 1.300 m e 2.200 m de lâmina d'água, destacou-se na década de 2000 por produzir petróleo leve (28°–40° API) raro no pós-sal brasileiro. Em 2023 teve sua operação transferida pela Petrobras à BW Energy."
      ] },
    { n: "Peroá / Cangoá", campo: "PEROÁ", aliases: ["PEROÁ", "CANGOÁ"], b: "Espírito Santo", t: "gas", dy: 1988, y: 2006,
      ops: [[1988, 1997, "Petrobras", "mono"], [1997, 2022, "Petrobras", "conc"], [2022, null, "Brava Energia (ex-3R Petroleum)", "abert"]],
      meta: "polo de gás não associado na plataforma capixaba",
      note: [
        "Situados em águas rasas do Espírito Santo e conectados por duto à Unidade de Tratamento de Gás de Cacimbas (Linhares), Peroá e Cangoá sustentaram a oferta regional capixaba e o início do GASENE, passando em 2022 ao controle da atual Brava Energia."
      ] },
    { n: "Guaricema", campo: "GUARICEMA", aliases: ["GUARICEMA"], b: "Sergipe-Alagoas", t: "oil", dy: 1968, y: 1968,
      ops: [[1968, 1997, "Petrobras", "mono"], [1997, null, "Petrobras (em descomissionamento)", "conc"]],
      meta: "primeira descoberta comercial de petróleo no mar do Brasil (1968)",
      note: [
        "Perfurado em setembro de 1968 a ≈ 30 m de lâmina d'água e 13 km da costa de Aracaju pela plataforma autoelevatória nacional Petrobras I, Guaricema comprovou o potencial da plataforma continental apontado pelo Relatório Link e inaugurou a indústria offshore brasileira."
      ] },
    { n: "Carmópolis", c: [-36.98, -10.65], b: "Sergipe-Alagoas", t: "oil", dy: 1963, y: 1965, lam: 0,
      ops: [[1963, 1997, "Petrobras", "mono"], [1997, 2022, "Petrobras", "conc"], [2022, null, "Carmo Energy (Grupo Cobra)", "abert"]],
      meta: "maior campo terrestre do Brasil em volume original de óleo",
      note: [
        "Descoberto em outubro de 1963 em Sergipe com ≈ 1,76 bilhão de barris de óleo equivalente *in place* (ANP), Carmópolis foi o primeiro gigante fora do Recôncavo Baiano, impulsionando métodos térmicos de recuperação (injeção de vapor). Em dezembro de 2022 o polo de onze campos terrestres foi transferido pela Petrobras à Carmo Energy."
      ] },
    { n: "Sergipe Águas Profundas (SEAP)", c: [-36.35, -11.35], b: "Sergipe-Alagoas", t: "oil", dy: 2012, y: null, st: "dev", lam: 2600,
      ops: [[2012, null, "Petrobras (SEAP I e II, blocos BM-SEAL-4, 10 e 11)", "conc"]],
      meta: "fronteira de óleo leve e gás em águas ultraprofundas do Nordeste",
      note: [
        "Conjunto de descobertas realizadas a partir de 2010–2012 (Barra, Moita Bonita, Farfan, Muriú e Cumbe) entre 2.000 m e 3.000 m de lâmina d'água na costa sergipana. Os projetos SEAP I e II preveem dois FPSOs de 120 kbpd e novo gasoduto submarino com capacidade de até 18 Mm³/d para reforçar a malha do Nordeste."
      ] },
    { n: "Lobato", c: [-38.49, -12.92], b: "Recôncavo", t: "oil", dy: 1939, y: 1939, lam: 0,
      ops: [[1939, 1953, "Conselho Nacional do Petróleo (CNP)", "cnp"], [1953, 1979, "Petrobras", "mono"]],
      meta: "marco zero do petróleo jorrado no Brasil (21 de janeiro de 1939)",
      note: [
        "Após anos de reclamações de moradores e das amostras recolhidas por Manoel Inácio Bastos e Oscar Cordeiro no subúrbio ferroviário de Salvador, o poço DNPM-163 jorrou óleo leve a ≈ 214 m de profundidade em 21 de janeiro de 1939. Embora de pequeno volume comercial, provou a presença de petróleo no Brasil e destravou a prospecção do Recôncavo."
      ] },
    { n: "Candeias", c: [-38.55, -12.67], b: "Recôncavo", t: "oil", dy: 1941, y: 1941, lam: 0,
      ops: [[1941, 1953, "Conselho Nacional do Petróleo (CNP)", "cnp"], [1953, 1997, "Petrobras", "mono"], [1997, 2020, "Petrobras", "conc"], [2020, null, "PetroRecôncavo / Brava Energia", "abert"]],
      meta: "primeiro campo comercial de petróleo e gás do Brasil (1941)",
      note: [
        "Descoberto pelo CNP em dezembro de 1941 no Recôncavo Baiano, Candeias inaugurou a produção comercial brasileira, justificou a construção da Refinaria Landulpho Alves (Mataripe, 1950) e manteve atividade ininterrupta por mais de oitenta anos."
      ] },
    { n: "Dom João", c: [-38.68, -12.63], b: "Recôncavo", t: "oil", dy: 1947, y: 1947, lam: 0,
      ops: [[1947, 1953, "Conselho Nacional do Petróleo (CNP)", "cnp"], [1953, 1997, "Petrobras", "mono"], [1997, 2021, "Petrobras", "conc"], [2021, null, "PetroRecôncavo / Brava Energia", "abert"]],
      meta: "campo histórico que avançou da terra às águas rasas da Baía de Todos os Santos",
      note: [
        "Descoberto em 1947 em São Francisco do Conde (BA), estendeu-se nos anos 1950 para lâminas rasas do interior da Baía de Todos os Santos, servindo de primeiro ensaio para fundações de poços sobre água antes da ida ao mar aberto em Sergipe."
      ] },
    { n: "Água Grande", c: [-38.33, -12.27], b: "Recôncavo", t: "oil", dy: 1951, y: 1954, lam: 0,
      ops: [[1951, 1953, "Conselho Nacional do Petróleo (CNP)", "cnp"], [1953, 1997, "Petrobras", "mono"], [1997, 2021, "Petrobras", "conc"], [2021, null, "PetroRecôncavo / Brava Energia", "abert"]],
      meta: "principal produtor brasileiro nas décadas de 1950 e 1960",
      note: [
        "Descoberto em 1951 em Pojuca/Catu (BA), Água Grande foi o carro-chefe inicial da recém-criada Petrobras, elevando rapidamente a extração baiana de menos de 3 kbpd em 1953 para mais de 80 kbpd em 1960."
      ] },
    { n: "Manati", campo: "MANATI", aliases: ["MANATI"], b: "Camamu-Almada", t: "gas", dy: 2000, y: 2007,
      ops: [[2000, null, "Petrobras (35%, operadora), Brava/Enauta (45%), PetroRio/GeoPark (20%)", "conc"]],
      meta: "principal campo marítimo de gás da Bahia nos anos 2010",
      note: [
        "Descoberto em 2000 em águas rasas da Bacia de Camamu-Almada (litoral sul baiano) e operado a partir de plataforma fixa desde 2007, Manati liderou por anos o suprimento de gás não associado ao polo petroquímico e industrial da Bahia."
      ] },
    { n: "Canto do Amaro", c: [-37.24, -5.23], b: "Potiguar", t: "oil", dy: 1985, y: 1986, lam: 0,
      ops: [[1985, 1997, "Petrobras", "mono"], [1997, 2023, "Petrobras", "conc"], [2023, null, "Brava Energia (Polo Potiguar)", "abert"]],
      meta: "maior produtor histórico em terra do Rio Grande do Norte",
      note: [
        "Descoberto em 1985 perto de Mossoró (RN), Canto do Amaro chegou a liderar a produção terrestre brasileira nos anos 1990 com centenas de poços de bombeio mecânico. Em junho de 2023 passou à operação da 3R Petroleum (atual Brava Energia) junto ao Polo Potiguar."
      ] },
    { n: "Fazenda Belém", c: [-37.65, -4.67], b: "Potiguar", t: "oil", dy: 1980, y: 1981, lam: 0,
      ops: [[1980, 1997, "Petrobras", "mono"], [1997, 2022, "Petrobras", "conc"], [2022, null, "Brava Energia (ex-3R Petroleum)", "abert"]],
      meta: "principal campo terrestre da porção cearense da Bacia Potiguar",
      note: [
        "Localizado entre Aracati e Icapuí (CE), Fazenda Belém produz óleo pesado com injeção cíclica de vapor desde o início dos anos 1980 e foi transferido nos desinvestimentos da Petrobras à atual Brava Energia."
      ] },
    { n: "Pescada / Arabaiana", campo: "PESCADA", aliases: ["PESCADA", "ARABAIANA"], b: "Potiguar", t: "gas", dy: 1980, y: 1999,
      ops: [[1980, 1997, "Petrobras", "mono"], [1997, 2023, "Petrobras", "conc"], [2023, null, "Brava Energia (Polo Potiguar)", "abert"]],
      meta: "polo marítimo raso de gás e condensado conectado a Guamaré (RN)",
      note: [
        "Campos em águas rasas da plataforma potiguar conectados por dutos ao polo industrial de Guamaré (RN), onde alimentaram a produção de GLP, gasolina natural e o gasoduto Nordestão."
      ] },
    { n: "Pitu", c: [-36.32, -4.60], b: "Potiguar", t: "oil", dy: 2013, y: null, st: "und", lam: 1731,
      ops: [[2013, null, "Petrobras (Bloco BM-POT-17, águas profundas)", "conc"]],
      meta: "descoberta pioneira em águas profundas da Bacia Potiguar",
      note: [
        "Identificado em dezembro de 2013 a 1.731 m de lâmina d'água e ≈ 55 km da costa do Rio Grande do Norte (com poço de extensão Pitu Oeste perfurado em 2023–2024), Pitu representa o extremo oriental da campanha da Margem Equatorial, ainda em avaliação de comercialidade."
      ] },
    { n: "Urucu (Rio Urucu / Leste)", c: [-65.2965, -4.8659], b: "Solimões", t: "gas", dy: 1986, y: 1988, lam: 0,
      ops: [[1986, 1997, "Petrobras", "mono"], [1997, null, "Petrobras (Polo Urucu)", "conc"]],
      meta: "maior província terrestre de gás natural e óleo leve do Brasil",
      note: [
        "Descoberta em outubro de 1986 no município de Coari (AM), em plena floresta amazônica, a província de Urucu produz óleo levíssimo (>40° API), GLP e gás natural operando como base isolada acessível apenas por rios e avião.",
        "Desde 2009 o gasoduto Urucu–Coari–Manaus (~663 km) permitiu substituir óleo combustível por gás natural no parque termelétrico da capital amazonense."
      ] },
    { n: "Azulão", c: [-58.38, -2.85], b: "Solimões", t: "gas", dy: 1999, y: 2021, lam: 0,
      ops: [[1999, 2017, "Petrobras", "conc"], [2017, null, "Eneva (Complexo Azulão / Jaguatirica II)", "abert"]],
      meta: "gás amazônico liquefeito em pequena escala e térmicas na boca do poço",
      note: [
        "Descoberto em 1999 em Silves/Itapiranga (AM, na Bacia do Amazonas) e comprado pela Eneva em 2017, entrou em operação em 2021 liquefazendo gás no interior amazônico para levá-lo em carretas criogênicas por ≈ 1.100 km até a termelétrica Jaguatirica II, em Boa Vista (RR), além de receber novas térmicas locais (Azulão 950)."
      ] },
    { n: "Parque dos Gaviões (Gavião Real)", c: [-44.38, -4.72], b: "Parnaíba", t: "gas", dy: 2010, y: 2013, lam: 0,
      ops: [[2010, 2016, "OGX Maranhão / Parnaíba Gás Natural", "conc"], [2016, null, "Eneva (Complexo Parnaíba)", "abert"]],
      meta: "maior polo terrestre de gás não associado no modelo reservoir-to-wire",
      note: [
        "Formado por Gavião Real, Gavião Branco, Gavião Caboclo, Gavião Azul e Gavião Tesoura em Santo Antônio dos Lopes e municípios vizinhos (MA), entrou em operação em 2013 abastecendo diretamente o Complexo Termelétrico Parnaíba da Eneva (quase 1,9 GW), sem necessidade de conexão à malha costeira de gasodutos."
      ] },
    { n: "Poço Morpho (Foz do Amazonas)", c: [-48.62, 2.28], b: "Margem Equatorial", t: "oil", dy: 2025, y: null, st: "und", lam: 2886,
      ops: [[2013, null, "Petrobras (Bloco FZA-M-59)", "conc"]],
      meta: "poço pioneiro com óleo confirmado na fronteira da Foz do Amazonas",
      note: [
        "Bloco arrematado em 2013 na 11ª Rodada da ANP e licenciado pelo Ibama em outubro de 2025 após longo debate socioambiental e simulados de emergência no Oiapoque (AP).",
        "Perfurado a 2.886 m de lâmina d'água e ≈ 175 km da costa amapaense, o poço pioneiro Morpho (1-BRSA-1405-APS) identificou entre agosto e outubro de 2026 três intervalos distintos portadores de petróleo de boa qualidade, abrindo a fase de avaliação de viabilidade comercial na Margem Equatorial."
      ] }
  ];

  const DISC = {};
  const fields = defs.map(def => {
    let c = def.c;
    let dy = def.dy;
    let y = def.y;
    let lam = def.lam;
    let platStr = "";

    if (def.campo) {
      const feat = findCampo(def.campo);
      assert(feat, `Campo not found in campos.json: ${def.campo}`);
      c = polyCentroid(feat.geometry);
      const p = feat.properties;
      const dDisc = parseYear(p.DAT_DESCOB);
      const dIni = parseYear(p.DAT_INICIO);
      if (dDisc && !def.dy) dy = dDisc;
      else if (dDisc) dy = dDisc;
      if (dIni && def.y === undefined) y = dIni;
      if (p.MED_LAMINA && p.MED_LAMINA > 0) lam = Math.round(p.MED_LAMINA);

      const plats = getPlatformsFor(def.aliases || [def.campo]);
      if ((!lam || lam === 0) && plats.length) {
        const lams = plats.map(pl => pl.lamina_agua_m).filter(v => v > 0);
        if (lams.length) lam = Math.round(lams.reduce((a, b) => a + b, 0) / lams.length);
      }
      if (plats.length) {
        const topPlats = plats
          .slice()
          .sort((a, b) => (a.ano_inicio_operacao || 9999) - (b.ano_inicio_operacao || 9999))
          .slice(0, 4)
          .map(pl => pl.sigla);
        platStr = ` · plataformas: ${topPlats.join(", ")}${plats.length > 4 ? ` (+${plats.length - 4})` : ""}`;
      }
    }

    const lamStr = lam && lam > 0 ? `lâmina d'água ≈ ${lam.toLocaleString("pt-BR")} m` : "campo terrestre";
    const d = `${def.meta} · ${lamStr}${platStr}`;
    DISC[def.n] = dy;

    const out = {
      n: def.n,
      t: def.t,
      b: def.b,
      c,
      y,
      dy,
      lam: lam ?? 0,
      d,
      note: def.note,
      ops: def.ops
    };
    if (def.st) out.st = def.st;
    return out;
  });

  return { fields, DISC };
}

// ---------- 4. PIPES (all 21 canonical pipelines) ----------
// ---------- Sentido do fluxo ----------
// A animação do mapa percorre cada linha do primeiro ao último vértice, então a
// ordem das coordenadas precisa ser origem -> destino. O encadeamento dos
// segmentos da ANP não garante isso; as correções ficam aqui.
const rev = line => [...line].reverse();
const nearest = (line, p) => line.reduce((best, c, i) => (dist(c, p) < dist(line[best], p) ? i : best), 0);

const FLOW_FIX = {
  // mar -> terra
  "Rota 2 (Pré-Sal–Cabiúnas)": L => L.map(rev),
  // plataforma PMXL-1 -> UTGCA Caraguatatuba
  "Gasoduto Mexilhão": L => L.map(rev),
  // REDUC -> REGAP
  "ORBEL (Rio–Belo Horizonte)": L => L.map(rev),
  // REDUC -> Volta Redonda -> São Paulo; o trecho paulista tem ida e volta, ambas rumo a oeste
  "GASPAL (Volta Redonda–SP)": ([sp, tronco]) => {
    const i = nearest(sp, [-45.976, -23.458]);
    return [rev(sp.slice(0, i + 1)), sp.slice(i), rev(tronco)];
  },
  // Guamaré -> Cabo, sem o trecho percorrido duas vezes
  "Nordestão (Guamaré–Cabo)": ([l]) => {
    const cabo = nearest(l, [-35.031, -8.267]);
    const volta = cabo + nearest(l.slice(cabo), [-35.006, -7.185]);
    return [[...rev(l.slice(volta)), ...l.slice(1, cabo + 1)]];
  },
  // de Sergipe para os dois lados: Catu (GASEB) e Cabo (GASALP)
  "GASEB / GASALP (Sergipe–PE)": ([l]) => {
    const i = nearest(l, [-37.067, -11.001]);
    return [rev(l.slice(0, i + 1)), l.slice(i)];
  },
  // do terminal de São Sebastião para o planalto e para Cubatão
  "OSBAT / OSPLAN (São Sebastião–SP)": ([l]) => {
    const i = nearest(l, [-45.41, -23.803]);
    return [rev(l.slice(0, i + 1)), l.slice(i)];
  },
  // ramal para Goiânia sai do tronco
  "OSBRA (Paulínia–Brasília)": ([tronco, ramal]) => [tronco, rev(ramal)]
};

function buildPipes() {
  const { toGeo } = decodeTopo(dutosTopo, 4);
  const geoms = dutosTopo.objects.dutos.geometries;

  const extractLines = pred => {
    const out = [];
    for (const g of geoms) {
      if (!pred(g)) continue;
      const geo = toGeo(g);
      if (!geo) continue;
      if (geo.type === "LineString") out.push(geo.coordinates);
      else if (geo.type === "MultiLineString") out.push(...geo.coordinates);
    }
    return out;
  };

  // GASBOL: Bolivian Río Grande/Santa Cruz -> Corumbá + ANP trunk (anp-gas-57..106), plus Guararema spur (anp-gas-95)
  const gasbolBolivia = [
    [-63.18, -17.78], [-62.90, -18.19], [-61.50, -18.45], [-59.52, -18.64], [-57.8182, -19.1105]
  ];
  const gasbolTrunkIds = new Set(["anp-gas-57", "anp-gas-58", "anp-gas-52", "anp-gas-61", "anp-gas-59", "anp-gas-60", "anp-gas-90", "anp-gas-106"]);
  const gasbolTrunkLines = [gasbolBolivia, ...extractLines(g => gasbolTrunkIds.has(g.properties.id))];
  const gasbolGuararemaLines = extractLines(g => g.properties.id === "anp-gas-95");

  const pipeSpecs = [
    {
      n: "GASBOL (Bolívia–Brasil)", t: "gas", y: 1999,
      ops: [[1999, null, "TBG (lado brasileiro) / GTB (lado boliviano)"]],
      desc: "Com 3.150 km de Santa Cruz de la Sierra (Bolívia) a Canoas (RS), integrou o gás boliviano ao mercado industrial do Sul e Sudeste.",
      customBranches: [gasbolTrunkLines, gasbolGuararemaLines], tol: 0.05
    },
    {
      n: "Lateral Cuiabá", t: "gas", y: 2002,
      ops: [[2002, null, "GasOcidente do Mato Grosso (GOM)"]],
      desc: "Ramal de 645 km de San Matías (Bolívia) à UTE Mário Covas em Cuiabá (MT).",
      raw: extractLines(g => /Lateral Cuiab/i.test(g.properties.duto || "")), tol: 0.03
    },
    {
      n: "GASENE (Cacimbas–Catu)", t: "gas", y: 2010,
      ops: [[2010, 2019, "Petrobras / TAG"], [2019, null, "TAG (Engie / CDPQ)"]],
      desc: "Eixo costeiro de ≈ 1.387 km entre Espírito Santo e Bahia que interligou pela primeira vez as malhas do Sudeste e do Nordeste.",
      raw: extractLines(g => g.properties.id?.startsWith("anp-gas-") && /GASCAC|Cacimbas - Vit/i.test(g.properties.duto || "")), tol: 0.035
    },
    {
      n: "Nordestão (Guamaré–Cabo)", t: "gas", y: 1986,
      ops: [[1986, 2019, "Petrobras / Transpetro"], [2019, null, "TAG"]],
      desc: "Gasoduto tronco do Nordeste (Guamaré/RN ao Cabo de Santo Agostinho/PE, ≈ 424 km).",
      raw: extractLines(g => ["anp-gas-42", "anp-gas-43"].includes(g.properties.id)), tol: 0.025
    },
    {
      n: "GASFOR (Guamaré–Pecém)", t: "gas", y: 1999,
      ops: [[1999, 2019, "Petrobras / Transpetro"], [2019, null, "TAG"]],
      desc: "Liga o polo de Guamaré (RN) à Região Metropolitana de Fortaleza e ao Pecém (CE).",
      raw: extractLines(g => g.properties.id === "anp-gas-64"), tol: 0.025
    },
    {
      n: "GASEB / GASALP (Sergipe–PE)", t: "gas", y: 1988,
      ops: [[1988, 2019, "Petrobras / Transpetro"], [2019, null, "TAG"]],
      desc: "Corredor costeiro de gás natural entre Catu (BA), Carmópolis (SE), Pilar (AL) e Cabo (PE).",
      raw: extractLines(g => ["anp-gas-68", "anp-gas-83", "anp-gas-45"].includes(g.properties.id)), tol: 0.025, snapTol: 0.45
    },
    {
      n: "Urucu–Coari–Manaus", t: "gas", y: 2009,
      ops: [[2009, 2019, "Petrobras"], [2019, null, "TAG"]],
      desc: "Com ≈ 663 km na Amazônia, leva o gás de Urucu a Coari e às termelétricas de Manaus, substituindo óleo combustível.",
      raw: extractLines(g => g.properties.id?.startsWith("anp-gas-") && /GARSOL|GASCOM/i.test(g.properties.duto || "")), tol: 0.03
    },
    {
      n: "GASCAR (Campinas–Rio)", t: "gas", y: 2007,
      ops: [[2007, 2017, "Petrobras / Transpetro"], [2017, null, "NTS (Nova Transportadora do Sudeste)"]],
      desc: "Gasoduto de 453 km entre Paulínia (REPLAN) e Japeri/REDUC pelo Vale do Paraíba.",
      raw: extractLines(g => g.properties.id?.startsWith("anp-gas-") && /GASCAR/i.test(g.properties.duto || "")), tol: 0.025
    },
    {
      n: "GASBEL (Rio–Belo Horizonte)", t: "gas", y: 1996,
      ops: [[1996, 2017, "Petrobras / Transpetro"], [2017, null, "NTS"]],
      desc: "Leva gás da Bacia de Campos e do Rio (REDUC) à Região Metropolitana de Belo Horizonte (REGAP).",
      raw: extractLines(g => g.properties.id?.startsWith("anp-gas-") && /GASBEL \(/i.test(g.properties.duto || "")), tol: 0.025
    },
    {
      n: "GASPAL (Volta Redonda–SP)", t: "gas", y: 1988,
      ops: [[1988, 2017, "Petrobras / Transpetro"], [2017, null, "NTS"]],
      desc: "Eixo pioneiro que levou o gás de Campos (via REDUC/Volta Redonda) ao mercado paulista.",
      raw: extractLines(g => g.properties.id?.startsWith("anp-gas-") && /^(GASPAL \(|GASVOL|GASPAL II)/i.test(g.properties.duto || "")), tol: 0.025
    },
    {
      n: "GASCAV (Cabiúnas–Vitória)", t: "gas", y: 2003,
      ops: [[2003, 2019, "Petrobras / Transpetro"], [2019, null, "TAG"]],
      desc: "Liga o Terminal de Cabiúnas (Macaé/RJ) a Vitória (ES), conectando Campos ao GASENE.",
      raw: extractLines(g => g.properties.id?.startsWith("anp-gas-") && /GASCAV/i.test(g.properties.duto || "")), tol: 0.025
    },
    {
      n: "Rota 1 (Pré-Sal–Caraguatatuba)", t: "gas", y: 2011,
      ops: [[2011, null, "Petrobras (com sócios do BM-S-11)"]],
      desc: "Primeiro gasoduto de escoamento do Pré-Sal de Santos (Tupi–Mexilhão–UTGCA Caraguatatuba–Taubaté).",
      raw: [
        ...extractLines(g => /Gasoduto Rota 1|GASTAU|PMXL-1 P\/ UTGCA/i.test(g.properties.nome || "")),
        [[-45.2202, -23.6973], [-45.5042, -23.6549]]
      ], tol: 0.025, snapTol: 0.08
    },
    {
      n: "Rota 2 (Pré-Sal–Cabiúnas)", t: "gas", y: 2016,
      ops: [[2016, null, "Petrobras e sócios do Pré-Sal"]],
      desc: "Maior gasoduto submarino do Brasil (≈ 400 km), ligando Búzios, Mero, Tupi e vizinhos ao Terminal de Cabiúnas (Macaé/RJ).",
      raw: extractLines(g => /Gasoduto Rota 2|Interligação Rota 3 - Cabiúnas/i.test(g.properties.nome || "")), tol: 0.025, snapTol: 0.08
    },
    {
      n: "Rota 3 (Pré-Sal–Itaboraí)", t: "gas", y: 2024,
      ops: [[2024, null, "Petrobras e sócios do Pré-Sal"]],
      desc: "Terceira rota submarina do Pré-Sal de Santos (≈ 355 km até Maricá e a UPGN do Complexo Boaventura em Itaboraí/RJ, até 21 Mm³/d).",
      raw: [
        ...extractLines(g => /Gasoduto Rota 3/i.test(g.properties.nome || "")),
        [[-42.6637, -22.9497], [-42.75, -22.81], [-42.868, -22.678]]
      ], tol: 0.025, snapTol: 0.08
    },
    {
      n: "Gasoduto Mexilhão", t: "gas", y: 2011,
      ops: [[2011, null, "Petrobras"]],
      desc: "Duto submarino de 34 polegadas (≈ 146 km) entre a plataforma fixa PMXL-1 e a UTGCA em Caraguatatuba (SP).",
      raw: extractLines(g => /PMXL-1 P\/ UTGCA/i.test(g.properties.nome || "")), tol: 0.02
    },
    {
      n: "Raia (BM-C-33–Cabiúnas)", t: "gas", y: 2028, st: "plan",
      ops: [[2028, null, "Equinor (35%), Repsol Sinopec (35%), Petrobras (30%)"]],
      desc: "Gasoduto offshore em implantação (≈ 200 km) para escoar até 16 Mm³/d de gás já especificado do projeto Raia (BM-C-33) a Cabiúnas.",
      manual: [[[-40.13, -23.359], [-40.48, -23.08], [-40.88, -22.78], [-41.32, -22.52], [-41.724, -22.283]]]
    },
    {
      n: "OSBRA (Paulínia–Brasília)", t: "ref", y: 1996,
      ops: [[1996, 1998, "Petrobras"], [1998, null, "Transpetro"]],
      desc: "Poliduto de ≈ 964 km que abastece o interior paulista, o Triângulo Mineiro, Goiás e Brasília a partir da refinaria REPLAN.",
      raw: [
        ...extractLines(g => /OSBRA/i.test(g.properties.nome || "")),
        [[-48.3874, -15.9984], [-47.94, -15.82]]
      ], tol: 0.035
    },
    {
      n: "ORBEL (Rio–Belo Horizonte)", t: "oil", y: 1968,
      ops: [[1968, 1998, "Petrobras"], [1998, null, "Transpetro"]],
      desc: "Oleoduto de ≈ 357 km que abastece a refinaria REGAP (Betim/MG) a partir da REDUC e de terminais do Rio de Janeiro.",
      raw: extractLines(g => /^ORBEL \(/i.test(g.properties.nome || "")), tol: 0.025
    },
    {
      n: "OSBAT / OSPLAN (São Sebastião–SP)", t: "oil", y: 1969,
      ops: [[1969, 1998, "Petrobras"], [1998, null, "Transpetro"]],
      desc: "Sistema de oleodutos ligando o terminal marítimo TEBAR (São Sebastião) às refinarias RPBC (Cubatão), REVAP e REPLAN (Paulínia).",
      raw: extractLines(g => /São Sebastião-Cubatão|OSPLAN II|OSVAT 38/i.test(g.properties.nome || "")), tol: 0.025
    },
    {
      n: "ORBIG (Angra–REDUC)", t: "oil", y: 1977,
      ops: [[1977, 1998, "Petrobras"], [1998, null, "Transpetro"]],
      desc: "Oleoduto de grande diâmetro ligando o terminal marítimo TEBIG (Angra dos Reis) à refinaria REDUC (Duque de Caxias).",
      raw: [
        ...extractLines(g => /^ORBIG$/i.test(g.properties.nome || "")),
        [[-43.6343, -22.7833], [-43.4210, -22.6863]]
      ], tol: 0.015, snapTol: 0.05
    },
    {
      n: "ORSUB (Madre de Deus–BA)", t: "ref", y: 1998,
      ops: [[1998, null, "Transpetro"]],
      desc: "Poliduto do Recôncavo ao sul da Bahia ligando TEMADRE/RLAM (Madre de Deus) a Jequié, Ipiaú e Itabuna.",
      raw: extractLines(g => /^ORSUB/i.test(g.properties.nome || "")), tol: 0.02
    }
  ];

  return pipeSpecs.map(spec => {
    let L;
    if (spec.manual) L = spec.manual;
    else if (spec.customBranches) L = spec.customBranches.flatMap(b => simplifyPipeLines(b, spec.tol || 0.03, 0.04, 0.08));
    else L = simplifyPipeLines(spec.raw, spec.tol || 0.025, 0.04, spec.snapTol || 0.05);
    assert(L.length > 0, `Empty geometry for pipe ${spec.n}`);
    if (FLOW_FIX[spec.n]) L = FLOW_FIX[spec.n](L);
    const out = {
      n: spec.n,
      t: spec.t,
      y: spec.y,
      ops: spec.ops,
      desc: spec.desc,
      L
    };
    if (spec.st) out.st = spec.st;
    return out;
  });
}

function snapAndFixPipes(pipes) {
  const byName = new Map(pipes.map(p => [p.n, p]));
  const samePt = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-4;
  const pushEnd = (seg, pt) => { if (!samePt(seg[seg.length - 1], pt)) seg.push(pt); };
  const pushStart = (seg, pt) => { if (!samePt(seg[0], pt)) seg.unshift(pt); };

  // 1. ORBIG: drop stray stub seg[1] and dock seg[0] into TEBIG
  const orbig = byName.get("ORBIG (Angra–REDUC)");
  if (orbig) {
    const s0 = [...orbig.L[0]];
    pushStart(s0, [-44.236, -23.058]); // TEBIG
    orbig.L = [s0];
  }

  // 2. OSBRA: dock at REPLAN and Brasília, and snap Goiânia spur to trunk
  const osbra = byName.get("OSBRA (Paulínia–Brasília)");
  if (osbra) {
    osbra.L[0][0] = [-47.133, -22.720]; // REPLAN
    pushEnd(osbra.L[0], [-47.88, -15.79]); // Brasília
    if (osbra.L[1]) pushStart(osbra.L[1], [-49.114, -16.706]);
  }

  // 3. GASPAL: merge REDUC->Guararema trunk + Guararema->SP branch, drop duplicate stub
  const gaspal = byName.get("GASPAL (Volta Redonda–SP)");
  if (gaspal && gaspal.L.length >= 3) {
    const merged = [...gaspal.L[2], ...gaspal.L[0].slice(1)];
    pushEnd(merged, [-46.63, -23.55]); // São Paulo
    gaspal.L = [merged];
  }

  // 4. GASBOL: snap Guararema spur end onto GASPAL junction
  const gasbol = byName.get("GASBOL (Bolívia–Brasil)");
  if (gasbol && gasbol.L[1]) {
    gasbol.L[1][gasbol.L[1].length - 1] = [-45.976, -23.458];
  }

  // 5. GASCAR: extend from Japeri to REDUC
  const gascar = byName.get("GASCAR (Campinas–Rio)");
  if (gascar) {
    pushEnd(gascar.L[0], [-43.587, -22.628]);
    pushEnd(gascar.L[0], [-43.263, -22.715]); // REDUC
  }

  // 6. Lateral Cuiabá: connect from GASBOL trunk in Bolivia
  const cuiaba = byName.get("Lateral Cuiabá");
  if (cuiaba) {
    cuiaba.L[0] = [[-59.52, -18.64], [-59.05, -17.50], ...cuiaba.L[0]];
  }

  // 7. GASCAV + GASENE + GASEB/GASALP + Nordestão + GASFOR connections
  const gasene = byName.get("GASENE (Cacimbas–Catu)");
  if (gasene) {
    pushStart(gasene.L[0], [-40.328, -20.215]); // GASCAV Vitória end
    pushEnd(gasene.L[0], [-38.345, -12.396]); // GASEB Catu end
  }
  const gasfor = byName.get("GASFOR (Guamaré–Pecém)");
  if (gasfor) {
    pushEnd(gasfor.L[0], [-38.804, -3.532]); // GNL Pecém
  }
  const nord = byName.get("Nordestão (Guamaré–Cabo)");
  if (nord) {
    pushEnd(nord.L[0], [-35.030, -8.385]); // RNEST
  }
  const gaseb = byName.get("GASEB / GASALP (Sergipe–PE)");
  if (gaseb && gaseb.L[1]) {
    pushEnd(gaseb.L[1], [-35.030, -8.385]); // RNEST
  }

  // 8. Pré-Sal Rotas + Mexilhão: dock offshore fields & onshore terminals/junctions
  const rota1 = byName.get("Rota 1 (Pré-Sal–Caraguatatuba)");
  if (rota1) {
    const r1 = [...rota1.L[0]];
    pushStart(r1, [-42.839, -25.398]); // Tupi (Lula)
    // Insert exact UTGCA Caraguatatuba vertex so Gasoduto Mexilhão joins seamlessly
    const idx = r1.findIndex(p => samePt(p, [-45.094, -23.75]));
    if (idx !== -1 && !samePt(r1[idx + 1] || [0, 0], [-45.22, -23.697])) {
      r1.splice(idx + 1, 0, [-45.22, -23.697]);
    }
    r1[r1.length - 1] = [-45.594, -23.107]; // GASCAR Taubaté junction
    rota1.L = [r1];
  }
  const rota2 = byName.get("Rota 2 (Pré-Sal–Cabiúnas)");
  if (rota2) {
    pushStart(rota2.L[0], [-42.839, -25.398]); // Tupi (Lula)
    pushEnd(rota2.L[0], [-41.724, -22.283]); // Terminal de Cabiúnas
  }
  const rota3 = byName.get("Rota 3 (Pré-Sal–Itaboraí)");
  if (rota3) {
    pushStart(rota3.L[0], [-42.839, -25.398]); // Tupi (Lula)
  }
  const mex = byName.get("Gasoduto Mexilhão");
  if (mex) {
    pushStart(mex.L[0], [-44.18, -24.476]); // Mexilhão
    mex.L[0][mex.L[0].length - 1] = [-45.22, -23.697]; // UTGCA Caraguatatuba on Rota 1
  }

  return pipes;
}

// ---------- 5. HUBS (refinarias, processamento de gás e terminais) ----------
function buildHubs() {
  return [
    {"n":"REPLAN (Paulínia, SP)","c":[-47.133,-22.72],"t":"both","k":"Refinaria","y":1972,"p":["GASBOL (Bolívia–Brasil)","GASCAR (Campinas–Rio)","OSBRA (Paulínia–Brasília)","OSBAT / OSPLAN (São Sebastião–SP)"],"d":"Maior refinaria do Brasil em capacidade (≈ 434 kbpd), inaugurada em 1972; principal nó de derivados de São Paulo e do Centro-Oeste.","kbd":434},
    {"n":"REDUC (Duque de Caxias, RJ)","c":[-43.263,-22.715],"t":"both","k":"Refinaria","y":1961,"p":["GASBEL (Rio–Belo Horizonte)","GASPAL (Volta Redonda–SP)","ORBEL (Rio–Belo Horizonte)","ORBIG (Angra–REDUC)","Rota 2 (Pré-Sal–Cabiúnas)"],"d":"Maior complexo de refino, lubrificantes e gás do Rio de Janeiro, recebendo óleo de Campos/Pré-Sal e TEBIG. Abriga também uma unidade de processamento de gás (≈ 5 Mm³/d).","kbd":252},
    {"n":"RLAM / Mataripe (BA)","c":[-38.573,-12.711],"t":"oil","k":"Refinaria","y":1950,"p":["ORSUB (Madre de Deus–BA)"],"d":"Primeira refinaria moderna da Petrobras (inaugurada pelo CNP em 1950 como Landulpho Alves); privatizada em 2021 para a Acelen (Mubadala).","kbd":377},
    {"n":"REVAP (São José dos Campos, SP)","c":[-45.822,-23.188],"t":"both","k":"Refinaria","y":1980,"p":["GASCAR (Campinas–Rio)","GASPAL (Volta Redonda–SP)","OSBAT / OSPLAN (São Sebastião–SP)"],"d":"Refinaria Henrique Lage no Vale do Paraíba, suprida pelo TEBAR e pelo eixo GASCAR/GASPAL.","kbd":252},
    {"n":"RPBC (Cubatão, SP)","c":[-46.425,-23.869],"t":"oil","k":"Refinaria","y":1955,"p":["OSBAT / OSPLAN (São Sebastião–SP)"],"d":"Refinaria Presidente Bernardes (1955), marco da industrialização da Petrobras na Baixada Santista.","kbd":170},
    {"n":"REPAR (Araucária, PR)","c":[-49.373,-25.577],"t":"both","k":"Refinaria","y":1977,"p":["GASBOL (Bolívia–Brasil)"],"d":"Refinaria Presidente Getúlio Vargas na Grande Curitiba, conectada ao terminal marítimo de Paranaguá e ao GASBOL.","kbd":214},
    {"n":"REFAP (Canoas, RS)","c":[-51.148,-29.874],"t":"both","k":"Refinaria","y":1968,"p":["GASBOL (Bolívia–Brasil)"],"d":"Refinaria Alberto Pasqualini no Rio Grande do Sul, ponto terminal sul do GASBOL.","kbd":220},
    {"n":"REGAP (Betim, MG)","c":[-44.104,-19.981],"t":"both","k":"Refinaria","y":1968,"p":["GASBEL (Rio–Belo Horizonte)","ORBEL (Rio–Belo Horizonte)"],"d":"Refinaria Gabriel Passos em Minas Gerais, abastecida a partir do Rio de Janeiro pelos dutos ORBEL e GASBEL.","kbd":166},
    {"n":"RNEST (Ipojuca/Suape, PE)","c":[-35.03,-8.385],"t":"both","k":"Refinaria","y":2014,"p":["Nordestão (Guamaré–Cabo)","GASEB / GASALP (Sergipe–PE)"],"d":"Refinaria Abreu e Lima em Suape (PE), projetada para óleo pesado e diesel S-10 no Nordeste.","kbd":115},
    {"n":"REMAN (Manaus, AM)","c":[-59.952,-3.138],"t":"both","k":"Refinaria","y":1956,"p":["Urucu–Coari–Manaus"],"d":"Refinaria da Amazônia (ex-Isaac Sabbá), hoje operada pela Atem; recebe óleo de Urucu por balsa e gás pelo gasoduto Urucu–Manaus.","kbd":46},
    {"n":"TEBAR (São Sebastião, SP)","c":[-45.41,-23.803],"t":"oil","k":"Terminal marítimo","y":1969,"p":["OSBAT / OSPLAN (São Sebastião–SP)"],"d":"Principal terminal marítimo de petróleo bruto do estado de São Paulo, interligado a RPBC, REVAP e REPLAN."},
    {"n":"TEBIG (Angra dos Reis, RJ)","c":[-44.236,-23.058],"t":"oil","k":"Terminal marítimo","y":1977,"p":["ORBIG (Angra–REDUC)"],"d":"Terminal da Baía da Ilha Grande, histórico porto de importação e hoje polo de exportação e transbordo do Pré-Sal."},
    {"n":"Porto do Açu (T-OIL, RJ)","c":[-41.005,-21.825],"t":"oil","k":"Terminal marítimo","y":2016,"p":[],"d":"Terminal privado em São João da Barra (Vast Infraestrutura), principal ponto de transbordo ship-to-ship das exportações do Pré-Sal."},
    {"n":"Terminal de Cabiúnas (Macaé, RJ)","c":[-41.724,-22.283],"t":"both","k":"Terminal e UTG","y":1982,"p":["GASCAV (Cabiúnas–Vitória)","Rota 2 (Pré-Sal–Cabiúnas)","Raia (BM-C-33–Cabiúnas)"],"d":"Principal centro de recebimento, tratamento e compressão de óleo e gás da Bacia de Campos e do Pré-Sal (Rota 2)."},
    {"n":"Complexo Boaventura / Itaboraí (RJ)","c":[-42.868,-22.678],"t":"gas","k":"Complexo de gás","y":2024,"p":["Rota 3 (Pré-Sal–Itaboraí)"],"d":"Antigo Comperj, reconvertido em Unidade de Processamento de Gás Natural (UPGN) ligada ao gasoduto Rota 3 (21 Mm³/d)."},
    {"n":"TEMADRE (Madre de Deus, BA)","c":[-38.622,-12.746],"t":"oil","k":"Terminal marítimo","y":1958,"p":["ORSUB (Madre de Deus–BA)"],"d":"Terminal aquaviário histórico da Baía de Todos os Santos, integrado à refinaria de Mataripe e ao Recôncavo."},
    {"n":"RECAP (Mauá, SP)","c":[-46.482,-23.655],"t":"both","k":"Refinaria","y":1954,"p":["GASPAL (Volta Redonda–SP)","GASAN (Cubatão–São Bernardo)"],"d":"Refinaria de Capuava, nascida como Refinaria União, privada, e incorporada à Petrobras em 1974. Fica ao lado do polo petroquímico do ABC (capacidade ≈ 63 mil barris/dia).","kbd":63},
    {"n":"Riograndense (Rio Grande, RS)","c":[-52.091,-32.047],"t":"oil","k":"Refinaria","y":1937,"p":[],"d":"Uma das refinarias mais antigas do país, criada como Ipiranga. Desde 2007 pertence a Petrobras, Ultra e Braskem e testa a produção de combustíveis renováveis (≈ 17 mil barris/dia).","kbd":17},
    {"n":"Manguinhos / Refit (Rio de Janeiro, RJ)","c":[-43.238,-22.886],"t":"oil","k":"Refinaria","y":1954,"p":[],"d":"Refinaria privada na Avenida Brasil (≈ 10 mil barris/dia). Em 2026 foi interditada pela ANP e teve a falência decretada.","fim":2026,"kbd":10},
    {"n":"LUBNOR (Fortaleza, CE)","c":[-38.473,-3.717],"t":"oil","k":"Refinaria","y":1966,"p":[],"d":"Refinaria da Petrobras voltada a asfalto e óleos lubrificantes naftênicos (≈ 10 mil barris/dia).","kbd":10},
    {"n":"Clara Camarão / Polo de Guamaré (RN)","c":[-36.38,-5.132],"t":"both","k":"Refinaria","y":1983,"p":["Nordestão (Guamaré–Cabo)","GASFOR (Guamaré–Pecém)"],"d":"Polo que reúne o óleo e o gás da Bacia Potiguar. Começou em 1983, ganhou processamento de gás (1985) e terminal de óleo (1986) e passou a ter a refinaria Clara Camarão em 2009 (≈ 45 mil barris/dia).","kbd":45},
    {"n":"Dax Oil (Camaçari, BA)","c":[-38.307,-12.659],"t":"oil","k":"Refinaria","y":2003,"p":[],"d":"Refinaria privada de pequeno porte no Polo de Camaçari, autorizada pela ANP em 2003.","kbd":2},
    {"n":"SIX / Paraná Xisto (São Mateus do Sul, PR)","c":[-50.397,-25.86],"t":"oil","k":"Refinaria","y":1972,"p":[],"d":"Unidade que extrai óleo e gás do xisto. A usina protótipo começou em 1972 e o módulo industrial em 1991; a Petrobras vendeu a unidade em 2022."},
    {"n":"UTGCA (Caraguatatuba, SP)","c":[-45.499,-23.654],"t":"gas","k":"Processamento de gás","y":2011,"p":["Rota 1 (Pré-Sal–Caraguatatuba)"],"d":"Unidade de Tratamento de Gás Monteiro Lobato: recebe gás da Bacia de Santos, inclusive do Pré-Sal (capacidade ≈ 20 Mm³/d)."},
    {"n":"UTG Cacimbas (Linhares, ES)","c":[-39.76,-19.46],"t":"gas","k":"Processamento de gás","y":2006,"p":["GASENE (Cacimbas–Catu)"],"d":"Principal unidade de tratamento de gás do Espírito Santo, ligada ao GASENE (≈ 18 Mm³/d)."},
    {"n":"UPGN Urucu (Coari, AM)","c":[-65.298,-4.867],"t":"gas","k":"Processamento de gás","y":1993,"p":["Urucu–Coari–Manaus"],"d":"Trata o gás da província de Urucu, na floresta amazônica, separando o GLP antes do envio a Manaus (≈ 12 Mm³/d)."},
    {"n":"UTG Parnaíba / Eneva (MA)","c":[-44.484,-4.563],"t":"gas","k":"Processamento de gás","y":2013,"p":[],"d":"Trata o gás dos campos da Bacia do Parnaíba, usado em usinas térmicas ao lado dos poços, em Santo Antônio dos Lopes (≈ 8 Mm³/d)."},
    {"n":"Estação Vandemir Ferreira (BA)","c":[-38.565,-12.661],"t":"gas","k":"Processamento de gás","y":2007,"p":[],"d":"Recebe em São Francisco do Conde o gás do campo marítimo de Manati (≈ 6 Mm³/d)."},
    {"n":"UPGN Catu (Pojuca, BA)","c":[-38.343,-12.394],"t":"gas","k":"Processamento de gás","y":1962,"p":["GASENE (Cacimbas–Catu)","GASEB / GASALP (Sergipe–PE)"],"d":"Primeira unidade de processamento de gás natural do Brasil, no Recôncavo (≈ 2 Mm³/d)."},
    {"n":"UPGN Pilar (AL)","c":[-35.905,-9.608],"t":"gas","k":"Processamento de gás","y":2003,"p":["GASEB / GASALP (Sergipe–PE)"],"d":"Trata o gás dos campos de Alagoas, hoje operados pela Origem Energia (≈ 2 Mm³/d)."},
    {"n":"UTG Sul Capixaba (Anchieta, ES)","c":[-40.621,-20.792],"t":"gas","k":"Processamento de gás","y":2010,"p":[],"d":"Construída para o gás do Parque das Baleias (≈ 2,5 Mm³/d). Vinha praticamente parada em 2024."},
    {"n":"UPGN Alvopetro (Mata de São João, BA)","c":[-38.293,-12.513],"t":"gas","k":"Processamento de gás","y":2020,"p":[],"d":"Unidade privada que trata o gás do campo de Caburé, vendido à Bahiagás (≈ 0,5 Mm³/d)."},
    {"n":"UTG São Roque (Mata de São João, BA)","c":[-38.302,-12.512],"t":"gas","k":"Processamento de gás","y":2024,"p":[],"d":"Primeira unidade de tratamento de gás da PetroReconcavo (≈ 0,4 Mm³/d)."},
    {"n":"TEDUT (Osório, RS)","c":[-50.19,-29.986],"t":"oil","k":"Terminal marítimo","y":1968,"p":[],"d":"Terminal Almirante Soares Dutra: recebe petróleo de navios por boias no mar de Tramandaí e abastece a refinaria REFAP."},
    {"n":"TEFRAN (São Francisco do Sul, SC)","c":[-48.53,-26.224],"t":"oil","k":"Terminal marítimo","y":1977,"p":[],"d":"Recebe petróleo de navios e o envia por oleoduto à refinaria REPAR, no Paraná."},
    {"n":"Terminal Norte Capixaba (São Mateus, ES)","c":[-39.74,-18.979],"t":"oil","k":"Terminal marítimo","y":2006,"p":["GASENE (Cacimbas–Catu)"],"d":"Embarca em navios o óleo produzido em terra no norte do Espírito Santo."},
    {"n":"Terminal de Coari / Solimões (AM)","c":[-63.162,-3.947],"t":"oil","k":"Terminal fluvial","y":1998,"p":["Urucu–Coari–Manaus"],"d":"Recebe por duto o óleo e o GLP de Urucu e os embarca em balsas e navios pelo rio Solimões."},
    {"n":"Terminal de Guararema (SP)","c":[-45.981,-23.451],"t":"oil","k":"Terminal terrestre","y":1978,"p":["GASBOL (Bolívia–Brasil)","GASPAL (Volta Redonda–SP)","OSBAT / OSPLAN (São Sebastião–SP)","OSVAT (Guararema–REVAP)"],"d":"Armazena e redistribui petróleo e derivados entre São Sebastião e as refinarias de São Paulo.","ya":1},
    {"n":"Terminal de Aracaju / Carmópolis (SE)","c":[-37.062,-10.998],"t":"oil","k":"Terminal marítimo","y":1965,"p":["GASEB / GASALP (Sergipe–PE)"],"d":"Recebe o óleo dos campos terrestres de Sergipe, como Carmópolis, e o embarca em navios.","ya":1}
  ];
}

// ---------- 6. LNG (terminais de regaseificação) ----------
function buildLng() {
  return [
    {"n":"GNL Baía de Guanabara (RJ)","c":[-43.153,-22.805],"y":2009,"cap":"20 Mm³/d","k":"Importação","op":[[2009,2024,"Petrobras (FSRU)"],[2024,null,"Excelerate Energy (arrendamento Petrobras)"]],"d":"Terminal pioneiro de regaseificação no Sudeste (Ilha Redonda), chave para o despacho térmico nos picos de demanda."},
    {"n":"GNL Pecém (CE)","c":[-38.804,-3.532],"y":2009,"fim":2024,"cap":"7 Mm³/d","k":"Importação","op":[[2009,2024,"Petrobras (FSRU)"]],"d":"Primeiro terminal de GNL a entrar em operação no Brasil (2009), atendendo térmicas e a malha do Ceará. O navio regaseificador deixou o porto no fim de 2023, e o terminal está parado desde 2024."},
    {"n":"GNL Baía de Todos os Santos (BA)","c":[-38.645,-12.785],"y":2014,"cap":"20 Mm³/d","k":"Importação","op":[[2014,2021,"Petrobras (TRBA)"],[2021,null,"Excelerate Energy"]],"d":"Terminal flutuante (FSRU) em Salvador/Madre de Deus, arrendado à Excelerate após o programa de desinvestimentos."},
    {"n":"GNL Porto de Sergipe (SE)","c":[-36.932,-10.896],"y":2020,"cap":"21 Mm³/d","k":"Importação","op":[[2020,2022,"CELSE (New Fortress Energy / Ebrasil)"],[2022,null,"Eneva (HUB Sergipe)"]],"d":"Terminal privado integrado à megatérmica Porto de Sergipe I (1,5 GW) e conectado à malha da TAG."},
    {"n":"GNL Porto do Açu (RJ)","c":[-40.998,-21.842],"y":2021,"cap":"21 Mm³/d","k":"Importação","op":[[2021,null,"GNA — Gás Natural Açu (Prumo, BP, Siemens, SPIC)"]],"d":"Terminal integrado ao maior complexo termelétrico a gás da América Latina (GNA I e II, ≈ 3 GW)."},
    {"n":"GNL Barcarena (PA)","c":[-48.745,-1.528],"y":2024,"cap":"15 Mm³/d","k":"Importação","op":[[2024,null,"New Fortress Energy (NFE)"]],"d":"Primeiro terminal de GNL da Região Norte, suprindo a indústria de alumínio e térmicas no Pará."},
    {"n":"GNL Suape (PE)","c":[-34.96,-8.395],"y":2027,"st":"plan","cap":"12 Mm³/d","k":"Importação","op":[],"d":"Terminal da OnCorp em implantação no Porto de Suape, para abastecer térmicas e o mercado do Nordeste. A operação está prevista para outubro de 2027."},
    {"n":"TRSP (Santos, SP)","c":[-46.342,-23.952],"y":2024,"cap":"14 Mm³/d","k":"Importação","op":[[2024,null,"Compass Gás e Energia (Cosan)"]],"d":"Terminal de Regaseificação de São Paulo, primeiro projeto privado de GNL conectado diretamente à rede da Comgás."},
    {"n":"GNL São Francisco do Sul (SC)","c":[-48.564,-26.173],"y":2024,"cap":"15 Mm³/d","k":"Importação","op":[[2024,null,"New Fortress Energy (NFE)"]],"d":"Terminal Gás Sul: navio regaseificador na baía da Babitonga, ligado por duto ao GASBOL. Opera desde março de 2024."}
  ];
}

// ---------- 7. SEA (7 ocean routes docked to terminals and smoothed) ----------
function smoothChaikin(pts, passes = 2) {
  let cur = pts.map(p => [...p]);
  for (let pass = 0; pass < passes; pass++) {
    const next = [cur[0]];
    for (let i = 1; i < cur.length - 1; i++) {
      const p0 = cur[i - 1], p1 = cur[i], p2 = cur[i + 1];
      const d1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
      const d2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      // Preserve tight coastal approaches, channels, and narrow straits (< 3.2 deg)
      if (d1 < 3.2 || d2 < 3.2) {
        next.push(p1);
      } else {
        next.push([+(0.25 * p0[0] + 0.75 * p1[0]).toFixed(3), +(0.25 * p0[1] + 0.75 * p1[1]).toFixed(3)]);
        next.push([+(0.75 * p1[0] + 0.25 * p2[0]).toFixed(3), +(0.75 * p1[1] + 0.25 * p2[1]).toFixed(3)]);
      }
    }
    next.push(cur[cur.length - 1]);
    cur = next;
  }
  return cur;
}

function buildSea() {
  const routes = [
    {
      n: "Pré-Sal (Açu/Angra) → China (petróleo)", t: "oil", y: 2010,
      d: "Principal rota de exportação do petróleo brasileiro (perto de metade dos embarques), contornando o Cabo da Boa Esperança e cruzando o Estreito de Malaca rumo às refinarias chinesas.",
      L: [
        [-41.005, -21.825], [-40.45, -21.95], [-39.4, -22.2], [-36.5, -23.3],
        [-30.0, -25.5], [-10.0, -31.0], [10.0, -35.5], [18.5, -35.8],
        [28.0, -35.5], [48.0, -30.0], [72.0, -18.0], [92.0, -3.0], [94.5, 6.5],
        [97.5, 5.8], [99.8, 3.6], [101.0, 2.45], [102.3, 2.0], [103.3, 1.35],
        [103.85, 1.22], [104.5, 1.35], [106.5, 2.5], [114.0, 12.0], [120.5, 20.5],
        [123.5, 25.0], [123.0, 32.0], [121.0, 35.8]
      ]
    },
    {
      n: "Pré-Sal → Estados Unidos (petróleo)", t: "oil", y: 2010,
      d: "Embarques do Pré-Sal para refinarias da Costa do Golfo e Costa Leste dos EUA (óleo de médio-baixo enxofre, substituto de crus venezuelanos e mexicanos).",
      L: [
        [-41.005, -21.825], [-40.55, -21.45], [-39.8, -20.2], [-38.1, -16.8],
        [-34.6, -10.0], [-33.6, -5.0], [-37.0, 3.0], [-52.0, 11.0],
        [-60.5, 14.2], [-66.0, 15.5], [-77.0, 16.5], [-82.5, 18.0], [-85.4, 21.8],
        [-89.0, 26.5], [-94.5, 29.0]
      ]
    },
    {
      n: "Pré-Sal → Europa (Roterdã / Espanha / Portugal)", t: "oil", y: 2010,
      d: "Fluxo de petróleo do Pré-Sal para Portugal (Sines), Espanha e o polo de refino de Roterdã, ampliado após o embargo europeu à Rússia em 2022.",
      L: [
        [-41.005, -21.825], [-40.35, -21.6], [-39.0, -20.3], [-36.4, -16.2],
        [-32.5, -6.5], [-28.0, 8.0], [-21.5, 24.5],
        [-12.0, 36.5], [-10.8, 39.0], [-11.0, 44.0], [-5.2, 49.0], [-1.5, 50.0],
        [1.4, 50.9], [2.6, 51.5], [3.8, 52.0]
      ]
    },
    {
      n: "Oriente Médio (Golfo Pérsico) → Brasil (petróleo)", t: "oil", y: 1960, y1: 2006,
      d: "Rota histórica de dependência externa (1960–2005): petróleo saudita, iraquiano e iraniano contornando a África pelo Cabo até os terminais de São Sebastião (TEBAR) e Angra (TEBIG).",
      L: [
        [50.8, 26.5], [53.0, 26.0], [56.5, 26.55], [57.0, 25.4], [59.8, 24.0],
        [62.0, 16.0], [54.0, 4.0], [41.8, -14.0], [37.0, -27.0], [28.0, -35.5],
        [18.5, -35.8], [5.0, -33.0], [-18.0, -29.0], [-36.5, -25.2], [-42.2, -23.9],
        [-43.95, -23.3], [-44.236, -23.058]
      ]
    },
    {
      n: "GNL (EUA / Trinidad / Catar) → Costa Brasileira", t: "gas", y: 2009,
      d: "Importação flexível de GNL em navios metaneiros para os terminais de regaseificação da Bahia, Sergipe, Açu, Guanabara, Santos, Barcarena e São Francisco do Sul (e Pecém até 2023) durante secas hidrelétricas.",
      L: [
        [-93.8, 29.3], [-88.0, 26.0], [-85.6, 20.4], [-76.0, 16.5], [-63.0, 13.5],
        [-52.0, 10.0], [-37.0, 2.0], [-33.8, -5.8], [-34.6, -9.8], [-37.2, -14.2],
        [-39.2, -19.8], [-40.6, -22.5], [-42.2, -23.3], [-43.1, -23.02], [-43.153, -22.805]
      ]
    },
    {
      n: "Diesel (Rússia / Báltico) → Brasil (2023+)", t: "ref", y: 2023,
      d: "A partir de 2023, após o teto de preços do G7 e embargo da UE, a Rússia tornou-se a principal fornecedora de diesel importado ao Brasil pelos portos de Paranaguá, Santos e Itaqui.",
      L: [
        [28.6, 60.35], [25.5, 59.9], [22.9, 59.5], [20.7, 58.6], [19.0, 56.5],
        [16.2, 55.3], [15.1, 54.57], [14.17, 54.82], [13.18, 54.98], [12.778, 55.3],
        [12.734, 55.734], [12.68, 55.92], [12.65, 56.04], [12.50, 56.15], [12.313, 56.288],
        [11.58, 56.54], [11.1, 56.25], [10.9, 56.25],
        [11.06, 56.37], [11.44, 57.17], [10.72, 58.04], [8.92, 57.82], [4.97, 55.13], [2.5, 52.8],
        [1.4, 50.9], [-1.5, 50.0], [-5.2, 49.0], [-11.0, 43.0], [-14.0, 32.0],
        [-23.0, 15.0], [-30.0, 0.0], [-31.4, -6.5], [-34.8, -16.2], [-38.8, -22.8],
        [-42.5, -24.3], [-45.5, -24.45], [-46.15, -24.15], [-46.342, -23.952]
      ]
    },
    {
      n: "Pré-Sal → Chile / Cone Sul (petróleo)", t: "oil", y: 2015,
      d: "Exportação de petróleo leve brasileiro ao Chile (ENAP, Quintero/San Vicente) e ao Cone Sul pelo Atlântico Sul e Cabo Horn.",
      L: [
        [-44.236, -23.058], [-44.32, -23.38], [-45.3, -25.2], [-47.8, -28.2],
        [-52.0, -35.0], [-60.0, -44.0], [-63.0, -52.0],
        [-66.5, -56.5], [-72.0, -56.5], [-77.0, -53.0], [-77.0, -45.0], [-74.5, -36.0],
        [-72.0, -33.0]
      ]
    }
  ];
  return routes.map(r => ({ ...r, L: smoothChaikin(r.L, 2) }));
}

// ---------- 8. CITIES (~28 key energy cities) ----------
function buildCities() {
  return [
    { n: "Rio de Janeiro", c: [-43.17, -22.91], f: 1565, t: 1, h: [] },
    { n: "São Paulo", c: [-46.63, -23.55], f: 1554, t: 1, h: [] },
    { n: "Brasília", c: [-47.88, -15.79], f: 1960, t: 1, h: [] },
    { n: "Salvador", c: [-38.50, -12.97], f: 1549, t: 1, h: [] },
    { n: "Macaé", c: [-41.79, -22.37], f: 1813, t: 2, h: [] },
    { n: "Santos", c: [-46.33, -23.96], f: 1546, t: 2, h: [] },
    { n: "Vitória", c: [-40.31, -20.32], f: 1551, t: 1, h: [] },
    { n: "Manaus", c: [-60.02, -3.12], f: 1669, t: 1, h: [] },
    { n: "Coari", c: [-63.14, -4.08], f: 1932, t: 2, h: [] },
    { n: "Aracaju", c: [-37.07, -10.91], f: 1855, t: 1, h: [] },
    { n: "Natal", c: [-35.21, -5.79], f: 1599, t: 1, h: [] },
    { n: "Fortaleza", c: [-38.54, -3.72], f: 1726, t: 1, h: [] },
    { n: "Recife", c: [-34.88, -8.05], f: 1537, t: 1, h: [] },
    { n: "São Luís", c: [-44.30, -2.53], f: 1612, t: 1, h: [] },
    { n: "Belém", c: [-48.50, -1.46], f: 1616, t: 1, h: [] },
    { n: "Belo Horizonte", c: [-43.94, -19.92], f: 1897, t: 1, h: [] },
    { n: "Curitiba", c: [-49.27, -25.43], f: 1693, t: 1, h: [] },
    { n: "Porto Alegre", c: [-51.23, -30.03], f: 1772, t: 1, h: [] },
    { n: "Paulínia", c: [-47.15, -22.76], f: 1964, t: 2, h: [] },
    { n: "Duque de Caxias", c: [-43.31, -22.79], f: 1943, t: 2, h: [] },
    { n: "Cubatão", c: [-46.42, -23.89], f: 1949, t: 2, h: [] },
    { n: "São Sebastião", c: [-45.41, -23.80], f: 1636, t: 2, h: [] },
    { n: "Itaboraí", c: [-42.86, -22.74], f: 1833, t: 2, h: [] },
    { n: "São João da Barra", c: [-41.05, -21.64], f: 1677, t: 2, h: [] },
    { n: "Santa Cruz de la Sierra", c: [-63.18, -17.78], f: 1561, t: 2, h: [] },
    { n: "Buenos Aires", c: [-58.38, -34.60], f: 1536, t: 1, h: [] },
    { n: "Montevidéu", c: [-56.16, -34.90], f: 1724, t: 1, h: [] },
    { n: "Georgetown", c: [-58.16, 6.80], f: 1781, t: 1, h: [] }
  ];
}

// ---------- 9. rel.json from world_hi.json ----------
function buildRelJson() {
  const { toGeo } = decodeTopo(worldHi, 4);
  const ptToWorldHi = {
    "Estados Unidos": "United States of America",
    "Iraque": "Iraq",
    "Arábia Saudita": "Saudi Arabia",
    "Irã": "Iran",
    "Bolívia": "Bolivia",
    "China": "China",
    "Argentina": "Argentina",
    "Venezuela": "Venezuela",
    "Nigéria": "Nigeria",
    "Argélia": "Algeria",
    "Angola": "Angola",
    "Noruega": "Norway",
    "Portugal": "Portugal",
    "Espanha": "Spain",
    "Países Baixos": "Netherlands",
    "Catar": "Qatar",
    "Trinidad e Tobago": "Trinidad and Tobago",
    "Rússia": "Russia",
    "Guiana": "Guyana",
    "Suriname": "Suriname",
    "Chile": "Chile",
    "Uruguai": "Uruguay",
    "Reino Unido": "United Kingdom",
    "Índia": "India",
    "França": "France",
    "Itália": "Italy",
    "Singapura": "Singapore",
    "Coreia do Sul": "South Korea",
    "Colômbia": "Colombia",
    "Peru": "Peru",
    "Paraguai": "Paraguay"
  };

  const modern = {};
  for (const [ptName, enName] of Object.entries(ptToWorldHi)) {
    const geomObj = worldHi.objects.countries.geometries.find(g => g.properties?.n === enName);
    assert(geomObj, `Country not found in world_hi.json: ${enName}`);
    const geo = toGeo(geomObj);
    const rawPolys = geo.type === "Polygon" ? [geo.coordinates] : geo.coordinates;

    // Sort by outer ring area descending; always keep the largest polygon + any > 0.025 sq deg
    const scored = rawPolys
      .map(poly => ({ poly, area: ringArea(poly[0]) }))
      .sort((a, b) => b.area - a.area);

    const kept = scored
      .filter((item, idx) => idx === 0 || item.area > 0.025)
      .map(item => item.poly.map(ring => simplifyRing(ring, 0.04, 2)))
      .filter(poly => poly[0] && poly[0].length >= 4);

    modern[ptName] = { type: "MultiPolygon", coordinates: kept };
  }

  return { "": modern };
}

// ---------- 10. Missing SVG flags ----------
function buildMissingFlags() {
  const star5 = (cx, cy, r, fill = "#fff") => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r : r * 0.382;
      pts.push(`${(cx + Math.cos(ang) * rad).toFixed(1)},${(cy + Math.sin(ang) * rad).toFixed(1)}`);
    }
    return `<polygon fill="${fill}" points="${pts.join(" ")}"/>`;
  };

  const svgWrap = (id, body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" id="flag-icons-${id}" viewBox="0 0 640 480">\n  ${body}\n</svg>\n`;

  const flags = {
    ar: svgWrap("ar", [
      `<path fill="#74acdf" d="M0 0h640v480H0z"/>`,
      `<path fill="#fff" d="M0 160h640v160H0z"/>`,
      `<circle cx="320" cy="240" r="44" fill="#f6b40e" stroke="#85340a" stroke-width="3"/>`
    ].join("\n  ")),

    ao: svgWrap("ao", [
      `<path fill="#cc092f" d="M0 0h640v240H0z"/>`,
      `<path fill="#000" d="M0 240h640v240H0z"/>`,
      `<path fill="none" stroke="#ffcb00" stroke-width="22" stroke-dasharray="18 14" d="M320 148a92 92 0 1 1-65 157"/>`,
      star5(320, 224, 30, "#ffcb00")
    ].join("\n  ")),

    bo: svgWrap("bo", [
      `<path fill="#d52b1e" d="M0 0h640v160H0z"/>`,
      `<path fill="#f9e300" d="M0 160h640v160H0z"/>`,
      `<path fill="#007934" d="M0 320h640v160H0z"/>`
    ].join("\n  ")),

    cl: svgWrap("cl", [
      `<path fill="#fff" d="M0 0h640v240H0z"/>`,
      `<path fill="#d52b1e" d="M0 240h640v240H0z"/>`,
      `<path fill="#0039a6" d="M0 0h240v240H0z"/>`,
      star5(120, 120, 56, "#fff")
    ].join("\n  ")),

    co: svgWrap("co", [
      `<path fill="#fcd116" d="M0 0h640v240H0z"/>`,
      `<path fill="#003893" d="M0 240h640v120H0z"/>`,
      `<path fill="#ce1126" d="M0 360h640v120H0z"/>`
    ].join("\n  ")),

    dz: svgWrap("dz", [
      `<path fill="#006633" d="M0 0h320v480H0z"/>`,
      `<path fill="#fff" d="M320 0h320v480H320z"/>`,
      `<circle cx="320" cy="240" r="110" fill="#d21034"/>`,
      `<circle cx="348" cy="240" r="88" fill="#fff"/>`,
      `<path fill="#006633" d="M320 130a110 110 0 0 0 0 220 88 88 0 0 1 0-220z"/>`,
      star5(362, 240, 38, "#d21034")
    ].join("\n  ")),

    gy: svgWrap("gy", [
      `<path fill="#009e49" d="M0 0h640v480H0z"/>`,
      `<path fill="#fff" d="M0 0l640 240L0 480z"/>`,
      `<path fill="#fcd116" d="M0 24l580 216L0 456z"/>`,
      `<path fill="#000" d="M0 0l320 240L0 480z"/>`,
      `<path fill="#ce1126" d="M0 32l278 208L0 448z"/>`
    ].join("\n  ")),

    iq: svgWrap("iq", [
      `<path fill="#ce1126" d="M0 0h640v160H0z"/>`,
      `<path fill="#fff" d="M0 160h640v160H0z"/>`,
      `<path fill="#000" d="M0 320h640v160H0z"/>`,
      `<path fill="#007a3d" d="M210 218h46v44h-46zm88 0h46v44h-46zm88 0h46v44h-46z"/>`
    ].join("\n  ")),

    ng: svgWrap("ng", [
      `<path fill="#008751" d="M0 0h640v480H0z"/>`,
      `<path fill="#fff" d="M213.3 0h213.4v480H213.3z"/>`
    ].join("\n  ")),

    no: svgWrap("no", [
      `<path fill="#ba0c2f" d="M0 0h640v480H0z"/>`,
      `<path fill="#fff" d="M180 0h120v480H180zM0 180h640v120H0z"/>`,
      `<path fill="#00205b" d="M210 0h60v480h-60zM0 210h640v60H0z"/>`
    ].join("\n  ")),

    pe: svgWrap("pe", [
      `<path fill="#d91023" d="M0 0h640v480H0z"/>`,
      `<path fill="#fff" d="M213.3 0h213.4v480H213.3z"/>`
    ].join("\n  ")),

    pt: svgWrap("pt", [
      `<path fill="#006600" d="M0 0h256v480H0z"/>`,
      `<path fill="#ff0000" d="M256 0h384v480H256z"/>`,
      `<circle cx="256" cy="240" r="80" fill="#ff0"/>`,
      `<path fill="#fff" stroke="#da291c" stroke-width="14" d="M226 206h60v46a30 30 0 0 1-60 0z"/>`
    ].join("\n  ")),

    py: svgWrap("py", [
      `<path fill="#d52b1e" d="M0 0h640v160H0z"/>`,
      `<path fill="#fff" d="M0 160h640v160H0z"/>`,
      `<path fill="#0038a8" d="M0 320h640v160H0z"/>`,
      `<circle cx="320" cy="240" r="46" fill="none" stroke="#009b3a" stroke-width="6"/>`,
      star5(320, 240, 22, "#f6d000")
    ].join("\n  ")),

    qa: svgWrap("qa", [
      `<path fill="#8d1b3d" d="M0 0h640v480H0z"/>`,
      `<path fill="#fff" d="M0 0h180l50 26.7-50 26.6 50 26.7-50 26.7 50 26.6-50 26.7 50 26.7-50 26.6 50 26.7-50 26.7 50 26.6-50 26.7 50 26.7-50 26.6 50 26.7-50 26.7 50 26.6L180 480H0z"/>`
    ].join("\n  ")),

    sr: svgWrap("sr", [
      `<path fill="#377e3f" d="M0 0h640v480H0z"/>`,
      `<path fill="#fff" d="M0 96h640v288H0z"/>`,
      `<path fill="#b40a2d" d="M0 144h640v192H0z"/>`,
      star5(320, 240, 74, "#ecc81d")
    ].join("\n  ")),

    tt: svgWrap("tt", [
      `<path fill="#ce1126" d="M0 0h640v480H0z"/>`,
      `<path fill="#fff" d="M0 0h140L640 480H500z"/>`,
      `<path fill="#000" d="M26 0h88L614 480h-88z"/>`
    ].join("\n  ")),

    uy: svgWrap("uy", [
      `<path fill="#fff" d="M0 0h640v480H0z"/>`,
      `<path fill="#0038a8" d="M0 53.3h640v53.3H0zm0 106.7h640v53.3H0zm0 106.7h640v53.3H0zm0 106.6h640v53.4H0z"/>`,
      `<path fill="#fff" d="M0 0h266.7v266.7H0z"/>`,
      `<circle cx="133.3" cy="133.3" r="56" fill="#fcd116" stroke="#85340a" stroke-width="3"/>`
    ].join("\n  ")),

    ve: svgWrap("ve", [
      `<path fill="#ffcc00" d="M0 0h640v160H0z"/>`,
      `<path fill="#00247d" d="M0 160h640v160H0z"/>`,
      `<path fill="#cf142b" d="M0 320h640v160H0z"/>`,
      ...[-3, -2, -1, 0, 1, 2, 3, 4].map(i => {
        const ang = (-90 + i * 16 - 8) * Math.PI / 180;
        return star5(320 + Math.cos(ang) * 105, 290 + Math.sin(ang) * 75, 11, "#fff");
      })
    ].join("\n  "))
  };

  fs.mkdirSync(OUT_FLAGS_DIR, { recursive: true });
  for (const [iso, svg] of Object.entries(flags)) {
    fs.writeFileSync(path.join(OUT_FLAGS_DIR, `${iso}.svg`), svg, "utf8");
  }
  return Object.keys(flags);
}

// ---------- Verification Helpers ----------
function pointInRing(pt, ring) {
  let inside = false;
  const [x, y] = pt;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

function segIntersects(a, b, c, d) {
  const ccw = (p1, p2, p3) => (p3[1] - p1[1]) * (p2[0] - p1[0]) > (p2[1] - p1[1]) * (p3[0] - p1[0]);
  return ccw(a, c, d) !== ccw(b, c, d) && ccw(a, b, c) !== ccw(a, b, d);
}

function verifySeaRoutesOverWater(seaRoutes) {
  const { toGeo } = decodeTopo(worldHi, 4);
  const landPolys = [];
  for (const g of worldHi.objects.countries.geometries) {
    const geo = toGeo(g);
    if (!geo) continue;
    const polys = geo.type === "Polygon" ? [geo.coordinates] : geo.coordinates;
    for (const poly of polys) {
      const outer = poly[0];
      let minX = 180, maxX = -180, minY = 90, maxY = -90;
      for (const [x, y] of outer) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
      landPolys.push({ name: g.properties?.n, outer, bbox: [minX, minY, maxX, maxY] });
    }
  }

  for (const route of seaRoutes) {
    for (let i = 0; i < route.L.length; i++) {
      const pt = route.L[i];
      // Allow port/terminal docking endpoints (first & last) to sit on coastal hub coordinates
      if (i > 0 && i < route.L.length - 1) {
        for (const lp of landPolys) {
          const [minX, minY, maxX, maxY] = lp.bbox;
          if (pt[0] >= minX && pt[0] <= maxX && pt[1] >= minY && pt[1] <= maxY) {
            assert(!pointInRing(pt, lp.outer), `SEA route "${route.n}" point ${i} ${JSON.stringify(pt)} falls on land (${lp.name})`);
          }
        }
      }
      if (i > 0) {
        const a = route.L[i - 1], b = route.L[i];
        const segLen = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const isDockSeg = (i === 1 || i === route.L.length - 1) && segLen < 1.2;
        if (!isDockSeg) {
          const sMinX = Math.min(a[0], b[0]), sMaxX = Math.max(a[0], b[0]);
          const sMinY = Math.min(a[1], b[1]), sMaxY = Math.max(a[1], b[1]);
          for (const lp of landPolys) {
            const [minX, minY, maxX, maxY] = lp.bbox;
            if (sMaxX < minX || sMinX > maxX || sMaxY < minY || sMinY > maxY) continue;
            const r = lp.outer;
            for (let k = 0; k < r.length - 1; k++) {
              assert(!segIntersects(a, b, r[k], r[k + 1]), `SEA route "${route.n}" segment ${i - 1}->${i} crosses land (${lp.name})`);
            }
          }
        }
      }
    }
  }
}

function assertValidCoords(val, ctx) {
  if (Array.isArray(val) && typeof val[0] === "number" && typeof val[1] === "number" && val.length === 2) {
    assert(Number.isFinite(val[0]) && val[0] >= -180 && val[0] <= 180, `${ctx}: invalid lon ${val[0]}`);
    assert(Number.isFinite(val[1]) && val[1] >= -90 && val[1] <= 90, `${ctx}: invalid lat ${val[1]}`);
    return;
  }
  if (Array.isArray(val)) {
    for (const item of val) assertValidCoords(item, ctx);
  }
}

// ---------- Main Execution ----------
function main() {
  const BASINS = buildBasins();
  const PRESAL_POLY = buildPresalPoly();
  const { fields: FIELDS, DISC } = buildFields();
  // traçados revisados (refinamento ANP, ligações e dutos incluídos à mão): pipes.json é a fonte
  // buildPipes() fica como registro de como os primeiros traçados foram extraídos
  const PIPES = JSON.parse(fs.readFileSync(path.join(BUILD_DIR, "pipes.json"), "utf8"));
  const HUBS = buildHubs();
  const LNG = buildLng();
  const SEA = buildSea();
  const CITIES = buildCities();
  const REL_GEO = buildRelJson();
  const flagList = buildMissingFlags();

  const outGeo = { BASINS, PRESAL_POLY, FIELDS, DISC, PIPES, HUBS, LNG, SEA, CITIES };

  // Assertions against contract.json
  const basinNames = new Set(contract.basins.map(b => b.n));
  const pipeNames = new Set(contract.pipes);
  const regimeKeys = new Set(Object.keys(contract.regimes));

  assert.deepEqual(BASINS.map(b => b.n), contract.basins.map(b => b.n), "BASINS canonical names mismatch");
  assert.deepEqual(FIELDS.map(f => f.n), contract.fields, "FIELDS canonical names mismatch");
  assert.deepEqual(PIPES.map(p => p.n), contract.pipes, "PIPES canonical names mismatch");
  assert.deepEqual(HUBS.map(h => h.n), contract.hubs, "HUBS canonical names mismatch");
  assert.deepEqual(LNG.map(l => l.n), contract.lng, "LNG canonical names mismatch");

  for (const f of FIELDS) {
    assert(basinNames.has(f.b), `Field "${f.n}" has invalid basin "${f.b}"`);
    assertValidCoords(f.c, `Field ${f.n}`);
    assert(Array.isArray(f.ops) && f.ops.length > 0, `Field "${f.n}" missing ops`);
    for (const op of f.ops) {
      assert(regimeKeys.has(op[3]), `Field "${f.n}" has invalid regime key "${op[3]}"`);
    }
  }
  for (const h of HUBS) {
    assertValidCoords(h.c, `Hub ${h.n}`);
    for (const pn of h.p) {
      assert(pipeNames.has(pn), `Hub "${h.n}" references non-canonical pipe "${pn}"`);
    }
  }
  for (const p of PIPES) assertValidCoords(p.L, `Pipe ${p.n}`);
  for (const b of BASINS) assertValidCoords(b.g.coordinates, `Basin ${b.n}`);
  assertValidCoords(PRESAL_POLY.coordinates, "PRESAL_POLY");
  for (const l of LNG) assertValidCoords(l.c, `LNG ${l.n}`);
  for (const s of SEA) assertValidCoords(s.L, `SEA ${s.n}`);
  for (const c of CITIES) assertValidCoords(c.c, `City ${c.n}`);

  // Verify sea routes never cross land
  verifySeaRoutesOverWater(SEA);

  // Write outputs
  fs.mkdirSync(path.dirname(OUT_REL), { recursive: true });
  fs.writeFileSync(OUT_GEO, JSON.stringify(outGeo), "utf8");
  fs.writeFileSync(OUT_REL, JSON.stringify(REL_GEO), "utf8");

  const geoKb = (fs.statSync(OUT_GEO).size / 1024).toFixed(1);
  const relKb = (fs.statSync(OUT_REL).size / 1024).toFixed(1);

  console.log(`OK out_geo.json: ${geoKb} KB`);
  console.log(`  BASINS=${BASINS.length}, FIELDS=${FIELDS.length}, PIPES=${PIPES.length}, HUBS=${HUBS.length}, LNG=${LNG.length}, SEA=${SEA.length}, CITIES=${CITIES.length}`);
  console.log(`OK rel.json: ${relKb} KB (${Object.keys(REL_GEO[""]).length} countries)`);
  console.log(`OK flags: ${flagList.length} SVGs written (${flagList.join(", ")})`);
}

main();
