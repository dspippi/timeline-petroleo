// Gera public/atlas-geografico/nomes_pt.json: id numérico (world_hi.json) -> nome do país em português.
// Casa os nomes em inglês de world_hi.json com Intl.DisplayNames (en) e traduz com Intl.DisplayNames (pt-BR).
// Uso: node scripts/geografico-build/names.mjs
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");
const topo = JSON.parse(fs.readFileSync(path.join(root, "public/atlas-shared/world_hi.json"), "utf8"));
const geoms = topo.objects.countries.geometries;

const en = new Intl.DisplayNames(["en"], { type: "region" });
const pt = new Intl.DisplayNames(["pt-BR"], { type: "region" });
const norm = (s) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\bst\.?\b/g, "saint").replace(/\bis\.?\b/g, "islands")
    .replace(/\bs\.\b/g, "south").replace(/\bn\.\b/g, "north").replace(/\be\.\b/g, "east").replace(/\bw\.\b/g, "west")
    .replace(/\bcent\.?\b/g, "central").replace(/\brep\.?\b/g, "republic").replace(/\bdem\.?\b/g, "democratic")
    .replace(/[^a-z0-9]+/g, " ").trim();

const byEn = new Map();
const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
for (const a of A) for (const b of A) {
  const code = a + b;
  let n;
  try { n = en.of(code); } catch { continue; }
  if (!n || n === code) continue;
  byEn.set(norm(n), code);
}

// Correções manuais: nome em world_hi -> alpha-2
const MANUAL = {
  "dem rep congo": "CD", "congo": "CG", "central african rep": "CF", "dominican rep": "DO", "eq guinea": "GQ",
  "bosnia and herz": "BA", "czechia": "CZ", "w sahara": "EH", "falkland is": "FK", "fr s antarctic lands": "TF",
  "n cyprus": "CY", "somaliland": "SO", "kosovo": "XK", "taiwan": "TW", "palestine": "PS", "s sudan": "SS",
  "cote d ivoire": "CI", "eswatini": "SZ", "macedonia": "MK", "north macedonia": "MK", "timor leste": "TL",
  "solomon is": "SB", "marshall is": "MH", "n mariana is": "MP", "cook is": "CK", "faeroe is": "FO",
  "st pierre and miquelon": "PM", "turks and caicos is": "TC", "u s virgin is": "VI", "british virgin is": "VG",
  "cayman is": "KY", "st vincent and gren": "VC", "st kitts and nevis": "KN", "antigua and barb": "AG",
  "sao tome and principe": "ST", "myanmar": "MM", "russia": "RU", "south korea": "KR", "north korea": "KP",
  "laos": "LA", "vietnam": "VN", "syria": "SY", "iran": "IR", "bolivia": "BO", "venezuela": "VE", "tanzania": "TZ",
  "moldova": "MD", "brunei": "BN", "turkey": "TR", "united states of america": "US", "united states": "US",
  "gambia": "GM", "the gambia": "GM", "bahamas": "BS", "the bahamas": "BS", "ivory coast": "CI", "swaziland": "SZ",
  "cabo verde": "CV", "cape verde": "CV", "micronesia": "FM", "fiji": "FJ", "vatican": "VA", "greenland": "GL",
  "antarctica": "AQ", "indian ocean ter": "IO", "siachen glacier": "", "br indian ocean ter": "IO",
  "fr polynesia": "PF", "new caledonia": "NC", "puerto rico": "PR", "guam": "GU", "american samoa": "AS",
  "wallis and futuna is": "WF", "st helena": "SH", "aland": "AX", "montenegro": "ME", "serbia": "RS",
};
// nomes que Intl.DisplayNames pt-BR devolve de forma pouco usual
const FIX_PT = { MM: "Mianmar", CD: "RD Congo", CG: "República do Congo", XK: "Kosovo", TW: "Taiwan", PS: "Palestina",
  SZ: "Essuatíni", MK: "Macedônia do Norte", CZ: "Tchéquia", CI: "Costa do Marfim", HK: "Hong Kong", MO: "Macau", TL: "Timor-Leste", CV: "Cabo Verde" };

// Entradas sem id ou com id repetido em world_hi (ex.: 036 = Austrália e dois territórios externos)
// recebem também uma chave com o nome em inglês de world_hi, que tem prioridade no ml.js.
const BY_NAME = { "Australia": "Austrália", "Indian Ocean Ter.": "Territórios Australianos do Índico",
  "Ashmore and Cartier Is.": "Ilhas Ashmore e Cartier", "Somaliland": "Somalilândia", "Kosovo": "Kosovo",
  "N. Cyprus": "Chipre do Norte", "Siachen Glacier": "Glaciar de Siachen" };
// nome que fica na chave do id repetido (quem lê apenas por id)
const PRIMARY = { "036": "Austrália" };

// por id numérico, quando a normalização do nome não casa
const BY_ID = { "580": "MP", "239": "GS", "796": "TC", "780": "TT", "670": "VC", "659": "KN", "666": "PM", "876": "WF",
  "234": "FO", "180": "CD", "446": "MO", "344": "HK", "334": "HM" };
const out = {};
const idCount = new Map();
for (const g of geoms) if (g.id !== undefined) idCount.set(g.id, (idCount.get(g.id) || 0) + 1);
const miss = [];
for (const g of geoms) {
  const n = g.properties?.n || "";
  const key = norm(n);
  const idk = String(g.id).padStart(3, "0");
  const code = BY_ID[String(+g.id)] ?? MANUAL[key] ?? byEn.get(key);
  const ambiguous = g.id === undefined || idCount.get(g.id) > 1;
  let nome = BY_NAME[n] || null;
  if (!nome && code) {
    try { nome = FIX_PT[code] || pt.of(code); } catch {}
    if (nome === code) nome = null;
  }
  if (!nome) { miss.push(`${g.id}:${n}`); nome = n; }
  if (ambiguous) out[n] = nome;
  if (g.id !== undefined) out[idk] = PRIMARY[idk] || nome;
}
const dest = path.join(root, "public/atlas-geografico/nomes_pt.json");
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, JSON.stringify(out));
console.log(`países: ${geoms.length}  sem tradução: ${miss.length}`);
if (miss.length) console.log(miss.join(" | "));
