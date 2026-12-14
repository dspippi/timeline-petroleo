// Captura os prints do atlas (mapa, texto e gráfico) de cada parada com Chrome headless.
// Uso: servir public/ em http://localhost:8765 e rodar: node prints_atlas.mjs '["c1-1","c1-2"]' pasta_saida [espera_ms]
import { spawn } from "node:child_process";
import fs from "node:fs";
const targets = JSON.parse(process.argv[2]); // [["c1-1"],...]
const out = process.argv[3];
const chrome = spawn("google-chrome", ["--headless=new","--no-sandbox","--disable-gpu","--use-gl=swiftshader","--enable-unsafe-swiftshader","--remote-debugging-port=9333","--window-size=1600,1000","--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost","--user-data-dir=/tmp/chprof","about:blank"],{stdio:"ignore"});
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
let list; for(let i=0;i<40;i++){try{list=await (await fetch("http://127.0.0.1:9333/json")).json();break}catch{await sleep(500)}}
const page=list.find(t=>t.type==="page");
const ws=new WebSocket(page.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
let id=0; const pend=new Map(); const logs=[];
ws.onmessage=(m)=>{const d=JSON.parse(m.data); if(d.id&&pend.has(d.id)){pend.get(d.id)(d);pend.delete(d.id)} else if(d.method==="Runtime.exceptionThrown")logs.push(d.params.exceptionDetails.text+" "+(d.params.exceptionDetails.exception?.description||"").slice(0,200))};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method,params}))});
await send("Page.enable");await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride",{width:1600,height:1000,deviceScaleFactor:1,mobile:false});
await send("Page.navigate",{url:"http://localhost:8765/atlas-eua/index.html"});await sleep(2500);
await send("Runtime.evaluate",{expression:'localStorage.setItem("atlasEuaBoasVindas","1")'});
await send("Page.reload");await sleep(7000);
const ev=(e)=>send("Runtime.evaluate",{expression:e,returnByValue:true});
for(const t of targets){
  const [c,n]=t.split("-");
  const rr=await ev(`(()=>{try{ if(typeof TRL!=="undefined"&&TRL){} trStart("${c}",${+n-1});return "ok"}catch(e){return String(e)}})()`);
  await sleep(+(process.argv[4]||6500));
  const r=await send("Page.captureScreenshot",{format:"png"});
  fs.writeFileSync(`${out}/${t}.png`,Buffer.from(r.result.data,"base64"));
  console.log(t,rr.result.result.value);
}
console.log("errors:",logs.slice(0,5));
ws.close();chrome.kill();process.exit(0);
