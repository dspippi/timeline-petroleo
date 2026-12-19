// Verificação no navegador do Atlas Geográfico (Chrome headless + CDP, sem dependências).
// Uso: node scripts/geografico-build/verifica.mjs [--baseline] [--shots <pasta>]
//   --baseline  imprime o resultado mas não falha (estado anterior às correções)
//   --shots     salva capturas de tela em 3 tamanhos e 2 temas
// Chrome: variável CHROME ou os caminhos padrão do Windows/macOS/Linux.
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../public");
const args = process.argv.slice(2);
const BASELINE = args.includes("--baseline");
const SHOTS = args.includes("--shots") ? path.resolve(args[args.indexOf("--shots") + 1]) : null;
const PORT = 8099, DBG = 9355;

const chromePath = [process.env.CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => p && fs.existsSync(p));
if (!chromePath) { console.error("Chrome não encontrado (defina CHROME)."); process.exit(2); }

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  const st = fs.statSync(f), t = MIME[path.extname(f)] || "application/octet-stream", rg = /bytes=(\d+)-(\d*)/.exec(req.headers.range || "");
  if (rg) { const s = +rg[1], e = rg[2] ? +rg[2] : st.size - 1; res.writeHead(206, { "Content-Type": t, "Content-Range": `bytes ${s}-${e}/${st.size}`, "Accept-Ranges": "bytes", "Content-Length": e - s + 1 }); fs.createReadStream(f, { start: s, end: e }).pipe(res); return; }
  res.writeHead(200, { "Content-Type": t, "Content-Length": st.size, "Accept-Ranges": "bytes" }); fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(PORT, r));
const URL0 = `http://127.0.0.1:${PORT}/atlas-geografico/index.html`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function launch(w, h, mobile = false) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "geo-verif-"));
  const proc = spawn(chromePath, ["--headless=new", `--remote-debugging-port=${DBG}`, `--user-data-dir=${dir}`, "--no-first-run", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", `--window-size=${w},${h}`, "about:blank"], { stdio: "ignore" });
  let tgt;
  for (let i = 0; i < 60 && !tgt; i++) { try { tgt = (await (await fetch(`http://127.0.0.1:${DBG}/json`)).json()).find((t) => t.type === "page"); } catch { await sleep(200); } }
  const ws = new WebSocket(tgt.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map(); const logs = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); return; }
    if (m.method === "Runtime.exceptionThrown") logs.push("EXC " + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  await send("Runtime.enable"); await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile });
  return {
    logs,
    async goto(url, wait = 7000) { await send("Page.navigate", { url }); await sleep(wait); },
    async ev(expr) { const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) return { __err: r.exceptionDetails.exception?.description || r.exceptionDetails.text }; return r.result.value; },
    async shot(file) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64")); },
    async click(x, y) { for (const t of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type: t, x, y, button: "left", clickCount: 1 }); },
    async key(k) { await send("Input.dispatchKeyEvent", { type: "keyDown", key: k, code: k }); await send("Input.dispatchKeyEvent", { type: "keyUp", key: k, code: k }); },
    sleep,
    async close() { try { await send("Browser.close"); } catch {} ws.close(); proc.kill(); },
  };
}
async function fresh(b, hash = "", pre = "") {
  await b.goto("about:blank", 300);
  await b.goto(URL0, 1500);
  await b.ev(`localStorage.clear(); localStorage.setItem("atlasGeo_tourDone","true"); ${pre}`);
  await b.goto(URL0 + "?t=" + Date.now() + hash, 7500);
}
const q = (b, s) => b.ev(s);

// ---------- dados (sem navegador) ----------
function carregaDados() {
  const dir = path.join(ROOT, "atlas-geografico");
  const ctx = { console }; ctx.window = ctx; ctx.self = ctx; vm.createContext(ctx);
  for (const f of ["geo_data.js", "tim_marshall.js", "didatica.js"]) vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8"), ctx);
  return ctx;
}

const results = [];
const check = (id, desc, ok, nota = "") => { results.push({ id, desc, ok: !!ok, nota }); console.log(`${ok ? "PASS" : "FAIL"}  ${id.padEnd(4)} ${desc}${nota ? "  [" + nota + "]" : ""}`); };

// dados
{
  const D = carregaDados(), TM = D.TIM_MARSHALL_BOOKS;
  const obsoletas = []; let desiguais = 0, total = 0;
  for (const c of TM.chapters) (c.stops || []).forEach((s, i) => {
    if (/Mude o ano|No ano de \d{4}|mapa de \d{4}/.test(s.observe || "")) obsoletas.push(`${c.id}:${i}`);
    const d = D.GEO_DIDATICA[`${c.id}:${i}`]; if (!d) return; total++;
    if (d.o[0].length > Math.max(d.o[1].length, d.o[2].length) * 1.3) desiguais++;
  });
  check("C1", "nenhum 'Observe' manda mudar o ano", !obsoletas.length, obsoletas.join(" "));
  check("C2", "resposta certa do quiz não é bem mais longa (≤30%)", desiguais === 0, `${desiguais}/${total} desiguais`);
  const mm = D.GEO_DATA.peaks.find((p) => p.n === "Mar Morto");
  check("C5", "Mar Morto avisa que o nível continua caindo", mm && /continua caindo/.test(mm.desc || ""), `alt=${mm && mm.alt}`);
}

// ---------- navegador, desktop ----------
const b = await launch(1440, 900);
try {
  // B1 Limpar tudo
  await fresh(b);
  await q(b, `document.querySelector('[data-tab=layers]').click()`); await b.sleep(400);
  await q(b, `document.querySelector('#btnLimparTudo')?.click()`); await b.sleep(700);
  check("B1", "'Limpar tudo' zera as camadas ligadas", (await q(b, `document.querySelectorAll('.lay-chip').length`)) === 0);

  // B6 valores inválidos no localStorage
  await fresh(b, "", `localStorage.setItem('atlasGeo_baseMode6','"foo"'); localStorage.setItem('atlasGeo_altOv2','"xx"')`);
  const nb = await q(b, `document.querySelector('#nowBar').innerText`);
  check("B6", "valor inválido salvo não vira 'undefined'", !/undefined/.test(nb), nb.replace(/\n/g, " | "));

  // padrão do mapa ao abrir sem preferências salvas: Atlas físico com a altitude em níveis
  await fresh(b, "", `localStorage.clear()`);
  { const r = await q(b, `({base:document.querySelector('#nowBar').innerText.replace(/\\n/g,' | '), alt:document.querySelector('#altOvSeg .on')?.dataset.aov, camada:window.__geoMap.getLayoutProperty('alt-ov-px','visibility')})`);
    check("—", "padrão: Atlas físico com altitude em níveis", /Atlas físico/i.test(r.base) && /níveis/.test(r.base) && r.alt === "niveis" && r.camada === "visible", JSON.stringify(r)); }

  // B2 camada do leitor sobrevive à próxima parada; B4 clima; B3 clique no mapa; B5 Esc
  await fresh(b, "#p6-middle-east-1");
  await q(b, `document.querySelector('[data-tab=layers]').click()`); await b.sleep(300);
  await q(b, `document.querySelector('details[data-g=gSociedade] summary').click()`); await b.sleep(200);
  await q(b, `document.querySelector('input[data-cam=cidades]').click()`); await b.sleep(1500);
  await q(b, `document.querySelector('[data-tab=chapters]').click()`); await b.sleep(300);
  await q(b, `document.querySelector('#chNextStop').click()`); await b.sleep(7000);
  check("B2", "camada ligada pelo leitor continua na parada seguinte", /Cidades/.test(await q(b, `document.querySelector('#nowBar').innerText`)));
  check("B4", "barra de clima sem 'carregando…' com dados prontos", !/carregando/.test((await q(b, `document.querySelector('#climaTitle')?.innerText||''`))), "");
  await b.click(900, 500); await b.sleep(2500);
  check("B3", "clique no mapa não tira o capítulo da gaveta", (await q(b, `document.querySelector('#drTitle').innerText`)) === "Capítulos");
  check("B3", "clique no mapa mostra o cartão compacto junto ao ponto", await q(b, `(()=>{const c=document.querySelector('#placeCard');return !!c && !c.hidden && /Abrir ficha completa/.test(c.innerText)})()`));
  await q(b, `document.querySelector('#placeCard .pc-open')?.click()`); await b.sleep(600);
  check("B3", "'Abrir ficha completa' abre a ficha na gaveta e some o cartão", (await q(b, `document.querySelector('#drTitle').innerText`)) !== "Capítulos" && (await q(b, `document.querySelector('#placeCard').hidden`)));

  // B5 Esc fecha perfil
  await fresh(b);
  await q(b, `document.querySelector('#btnMeasure').click()`);
  await b.click(960, 300); await b.click(1060, 340); await b.sleep(400);
  await q(b, `document.querySelector('#btnProfile').click()`); await b.sleep(3500);
  await b.key("Escape"); await b.sleep(500);
  check("B5", "Esc fecha também o cartão de perfil", await q(b, `document.querySelector('#perfilCard').hidden`));

  // B7 transbordo: gaveta 340 px e fonte máxima
  await fresh(b, "#p10-arctic-2");
  const trans = [];
  for (const [w, fz] of [[340, 1.1], [400, 1.25], [340, 1.25]]) {
    await q(b, `document.documentElement.style.setProperty('--rightW','${w}px'); document.documentElement.style.setProperty('--fz','${fz}')`); await b.sleep(400);
    const quem = await q(b, `(()=>{const d=document.querySelector('#rightPanel .dr-body');if(d.scrollWidth<=d.clientWidth+1)return '';const R=d.getBoundingClientRect().right;return [...d.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>R+1&&e.getBoundingClientRect().width>0).slice(0,4).map(e=>e.tagName.toLowerCase()+(e.className&&e.className.baseVal===undefined?'.'+String(e.className).split(' ')[0]:'')).join(',')})()`);
    if (quem !== "") trans.push(`${w}px/fz${fz}: ${quem}`);
  }
  check("B7", "gaveta sem rolagem horizontal (340 px, fonte 1,25)", !trans.length, trans.join(" "));

  // B8 ticks da legenda de chuva
  await fresh(b);
  await q(b, `document.querySelector('[data-tab=base]').click()`); await b.sleep(300);
  await q(b, `document.querySelector('[data-ov=chuva]').click()`); await b.sleep(2500);
  const colide = await q(b, `(()=>{const t=[...document.querySelectorAll('#legDyn .hl-ticks')].pop();if(!t)return null;const r=[...t.children].map(e=>e.getBoundingClientRect());for(let i=1;i<r.length;i++)if(r[i].left<r[i-1].right+2)return true;return false})()`);
  check("B8", "números da legenda não se tocam", colide === false, String(colide));

  // C3 filtro de capítulos acha paradas e estreitos; C4 busca
  await q(b, `document.querySelector('[data-tab=chapters]').click()`); await b.sleep(300);
  await q(b, `(()=>{const s=document.querySelector('#chapSearch'); if(s){s.value='suez'; s.dispatchEvent(new Event('input'));}})()`); await b.sleep(300);
  check("C3", "filtro de capítulos encontra 'suez' no texto das paradas", (await q(b, `document.querySelectorAll('#chapList .ch-card').length`)) > 0);
  const busca = async (t) => { await q(b, `(()=>{const i=document.querySelector('#q'); i.focus(); i.value=${JSON.stringify(t)}; i.dispatchEvent(new Event('input'));})()`); await b.sleep(1800); return q(b, `[...document.querySelectorAll('#qres li')].map(l=>l.innerText)`); };
  for (const t of ["Deserto do Saara", "Cairo", "Vesúvio"]) check("C4", `busca acha '${t}'`, (await busca(t)).some((x) => !/Nenhum/.test(x) && new RegExp(t.split(" ").pop().normalize("NFD").replace(/[\u0300-\u036f]/g, "").slice(0, 5), "i").test(x.normalize("NFD").replace(/[\u0300-\u036f]/g, ""))));

  // A2 rádios com setas, A3 separador do painel, menus com Esc
  await fresh(b);
  await q(b, `document.querySelector('[data-tab=base]')?.click()`); await b.sleep(300);
  const antes = await q(b, `document.querySelector('#baseModeSeg [aria-checked=true]')?.dataset.base`);
  await q(b, `(()=>{const r=document.querySelector('#baseModeSeg [aria-checked=true]'); r.focus(); r.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}))})()`); await b.sleep(500);
  const depois = await q(b, `document.querySelector('#baseModeSeg [aria-checked=true]')?.dataset.base`);
  check("A2", "setas trocam o mapa-base (rádio com tabindex móvel)", antes && depois && antes !== depois && (await q(b, `document.querySelectorAll('#baseModeSeg [tabindex="0"]').length`)) === 1, `${antes} → ${depois}`);
  await q(b, `document.querySelector('#btnPaises').click()`); await b.sleep(200);
  await q(b, `document.querySelector('#btnPaises').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}))`); await b.sleep(100);
  const foco = await q(b, `!!document.activeElement.closest('#popPaises')`);
  await q(b, `document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`); await b.sleep(150);
  check("A2", "menu Estudos: ↓ entra nos itens, Esc fecha e devolve o foco", foco && (await q(b, `document.querySelector('#popPaises').hidden && document.activeElement.id==='btnPaises'`)));
  const w0 = await q(b, `document.querySelector('#splitR').getAttribute('aria-valuenow')`);
  await q(b, `(()=>{const s=document.querySelector('#splitR'); s.focus(); s.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))})()`); await b.sleep(200);
  const w1 = await q(b, `document.querySelector('#splitR').getAttribute('aria-valuenow')`);
  check("A3", "separador da gaveta: focável e as setas mudam a largura", (await q(b, `document.querySelector('#splitR').tabIndex`)) === 0 && Number(w1) > Number(w0), `${w0} → ${w1}`);

  // U3 desenhos no "No mapa agora"
  await fresh(b);
  await q(b, `document.querySelector('#btnDraw').click()`); await b.sleep(300);
  check("U3", "traços aparecem em 'No mapa agora'", await (async () => {
    await q(b, `(()=>{const cv=document.querySelector('#drawCv'); const r=cv.getBoundingClientRect(); const ev=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{clientX:r.left+x,clientY:r.top+y,pointerId:1,button:0,bubbles:true})); cv.setPointerCapture=()=>{}; ev('pointerdown',200,300); ev('pointermove',260,340); ev('pointermove',320,320); ev('pointerup',320,320);})()`);
    await b.sleep(300);
    return /desenh/i.test(await q(b, `document.querySelector('#nowBar').innerText`));
  })());

  // U4 ajuda cita Desenhar
  const ajuda = await q(b, `document.querySelector('#popHelp').innerText + document.querySelector('#popHelp').textContent`);
  check("U4", "ajuda explica Desenhar e o atalho D", /Desenhar/.test(ajuda) && /atalho/i.test(ajuda) && /\bD\b/.test(ajuda));

  // C8 exportação inclui legenda: texto de fontes com espaço
  await fresh(b);
  await q(b, `document.querySelector('#btnCredits').click()`); await b.sleep(300);
  { const t = await q(b, `window.geoFonteTexto()`); check("C8", "linha de fontes da imagem separada por ' · ' (sem '· ' colado)", /Esri.*·.*Natural Earth/.test(t) && !/\w·/.test(t), t.slice(0, 160)); }
  // exportar a imagem com a coluna de legenda não pode lançar exceção
  await q(b, `document.querySelector('[data-tab=layers]').click()`); await b.sleep(300);
  await q(b, `document.querySelector('#btnExport').click()`); await b.sleep(1500);

  // P3: o terreno 3D usa a fonte própria dem-3d (não a do relevo e do sombreado)
  await fresh(b);
  await q(b, `window.geoMap.setTerrain3D(true)`); await b.sleep(1200);
  { const t = await q(b, `(window.__geoMap.getTerrain()||{}).source||null`); check("P3", "terreno 3D usa a fonte raster-dem própria 'dem-3d'", t === "dem-3d", String(t));
    await q(b, `window.geoMap.setTerrain3D(false)`); await b.sleep(300); }
  // P4: o bioma de um ponto e o mosaico de biomas vêm do Worker (a grade não é baixada na thread principal)
  await fresh(b);
  { const r = await q(b, `(async()=>{const nome=await window.GeoCamadas.biomaEm(-60,-3);const n=performance.getEntriesByName(new URL('bioma.bin.gz?v=1',location.href).href).length;return {nome,principal:n}})()`);
    check("P4", "bioma do ponto (Amazônia) calculado pelo Worker, sem baixar a grade na thread principal", !!r.nome && r.principal === 0, JSON.stringify(r)); }
  { await q(b, `window.GeoCamadas.set('biomas', true)`); await b.sleep(3500);
    const r = await q(b, `(()=>{const m=window.__geoMap;const l=m.getLayer('cam-bioma');const c=document.createElement('canvas');return {camada:!!l, vis:l?m.getLayoutProperty('cam-bioma','visibility')!=='none':false, mosaicos:m.isSourceLoaded('cam-bioma')}})()`);
    check("P4", "camada de biomas desenha os mosaicos feitos no Worker", r.camada && r.vis && r.mosaicos, JSON.stringify(r));
    await q(b, `window.GeoCamadas.set('biomas', false)`);
    await q(b, `window.GeoCamadas.set('geloAno', true)`); await b.sleep(3500);
    const g = await q(b, `window.__geoMap.isSourceLoaded('cam-geloano')`);
    check("P4", "camada de gelo marinho em % do ano desenha os mosaicos feitos no Worker", g === true, String(g));
    await q(b, `window.GeoCamadas.set('geloAno', false)`); }
  // P1: hidro_data.js entra depois do primeiro desenho e o mapa passa a usar os rios completos e os lagos
  await fresh(b); await b.sleep(2500);
  { const r = await q(b, `({tag:!!document.querySelector('script[src^="hidro_data"]'), tem:!!window.GEO_HIDRO, lagos:(window.__geoMap.getSource('lakes')?._data?.features||[]).length})`);
    check("P1", "hidro_data.js carregado sob demanda (depois do mapa) e lagos desenhados", r.tem && r.lagos > 10, JSON.stringify(r)); }
  check("—", "sem exceções JavaScript no desktop", !b.logs.length, b.logs.slice(0, 2).join(" | "));

  if (SHOTS) {
    for (const tema of ["light", "dark"]) {
      await fresh(b, "", `localStorage.setItem('atlasGeo_Theme','"${tema}"')`);
      await b.shot(path.join(SHOTS, `desktop-${tema}-inicial.png`));
      await fresh(b, "#p6-middle-east-2", `localStorage.setItem('atlasGeo_Theme','"${tema}"')`);
      await b.shot(path.join(SHOTS, `desktop-${tema}-capitulo.png`));
    }
  }
} finally { await b.close(); }

// ---------- celular e tablet ----------
for (const [w, h, nome] of [[390, 844, "celular"], [820, 1180, "tablet"]]) {
  const m = await launch(w, h, true);
  try {
    await fresh(m, "#p1-russia-1");
    const r = await m.ev(`(()=>{const g=s=>{const e=document.querySelector(s);if(!e||e.hidden)return null;return e.getBoundingClientRect()};const d=g('#rightPanel'),p=g('#perfilCard'),mw=g('#mapWrap');const cobertas=[d&&d.top, p&&p.bottom];const lado=innerWidth>700;const livre=lado?Math.round(mw.width):(d?Math.max(0,(p?Math.min(p.top,d.top):d.top)-110):null);return {lado,drTop:d&&Math.round(d.top),perfilBottom:p&&Math.round(p.bottom),livre}})()`);
    check("U1", `${nome}: com capítulo aberto o mapa tem espaço livre (≥160 px de altura; ≥480 px de largura ao lado da gaveta)`, r.livre >= (r.lado ? 480 : 160), JSON.stringify(r));
    const peq = await m.ev(`[...document.querySelectorAll('.map-tools button,.nb-chip,#btnCredits,#rail button,.hdr-right button')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.height<40||r.width<40)}).length`);
    check("U2", `${nome}: alvos de toque ≥ 40 px nos controles principais`, peq === 0, `${peq} pequenos`);
    check("—", `${nome}: sem exceções JavaScript`, !m.logs.length, m.logs.slice(0, 2).join(" | "));
    if (SHOTS) {
      await m.shot(path.join(SHOTS, `${nome}-capitulo.png`));
      await fresh(m); await m.shot(path.join(SHOTS, `${nome}-inicial.png`));
    }
  } finally { await m.close(); }
}

server.close();
const falhas = results.filter((r) => !r.ok);
console.log(`\n${results.length - falhas.length} ok, ${falhas.length} com falha${BASELINE ? " (modo --baseline: não falha)" : ""}`);
process.exit(falhas.length && !BASELINE ? 1 : 0);
