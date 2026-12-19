# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server at localhost:3000
npm run build    # Production build (roda antes o build:mundo; Next checa tipos e lint)
npm run lint     # ESLint (next/core-web-vitals, config em .eslintrc.json)
npm test         # test:unit + test:atlas + test:mundo
npm run admin    # Open admin panel at localhost:3000/admin + start dev server
npm run test:geografico  # Chrome headless contra o Atlas Geográfico (30 casos; sobe servidor na porta 8099 e Chrome na 9355)
```

`npm test` reúne três verificações:
- `test:unit` — `tests/*.test.ts`, apenas sobre `lib/` (timeline e autenticação do admin).
- `test:atlas` — `scripts/test-atlas.mjs`: sintaxe do JS e dos scripts inline dos atlas, referências a `atlas-shared/`, ausência de imports entre atlas de países, bandeiras, paradas/fotos/destaques e `fronteiras.json`. Não testa o comportamento no navegador.
- `test:mundo` — falha se `public/atlas-mundo` estiver desatualizado em relação aos atlas de origem.

Valide com `npm test` e `npm run build` antes de dar push. `next build` precisa do binário SWC da plataforma (pode não rodar em ambientes sem acesso ao npm).

## Architecture

**Next.js 14 App Router** — TypeScript, Tailwind CSS, no database. A home (`app/page.tsx`) é o índice dos estudos; a timeline fica em `/timeline`. URL pública em `lib/siteUrl.ts` (`NEXT_PUBLIC_SITE_URL`), usada pelos metadados, `app/sitemap.ts` e `app/robots.ts` (rota nova entra no sitemap à mão).

### Fontes dos dados numéricos

A tabela de quais fontes valem em cada situação está em `data/fontes-por-situacao.json` (mostrada em `/sources`) e em `docs/fontes-de-dados.md`. Origem congelada: pasta `Fontes de Dados` (Energy Institute 2026, BACI 202601, JODI, EIA, ANP, Global Energy Monitor); não altere números nos `data.js` sem registrar a fonte em `fontes.js`. A fonte de tudo isso é `data/canonical/registry.json` (versões e hashes das bases em `manifest.json`): os `fontes.js`, `breaks.js`, a tabela por situação, o `.md`, o bloco "Dados" do botão Fontes e o `SRC` do celular são **gerados** por `node scripts/build-fontes.mjs` e conferidos por `npm run test:dados`. **Regra para qualquer thread: nunca edite `fontes.js`, `breaks.js` nem o bloco "Dados"/`SRC` à mão, e nunca escreva ano, fonte ou texto de origem no código dos atlas ou em `public/atlas-shared/fontes_ui.js`.** Mudar a fonte de uma série é editar o trecho em `data/canonical/registry.json` (com `texto` = "Como estimamos" se for estimativa, e sigla `s` na fonte) e rodar `node scripts/build-fontes.mjs`: a flag de origem, a faixa de cobertura, as quebras de fonte, `/sources` e a documentação se atualizam sozinhas. O fluxo completo e o que continua manual estão em `docs/fontes-de-dados.md`. Se editou um `fontes.js` à mão por engano, rode `node scripts/build-fontes.mjs --importar` antes.

### Data layer

Timeline data lives in JSON files:
- `data/events.json` — array of oil events (sorted by `start_date`)
- `data/categories.json` — array of `{ id, label, color }` category objects
- `data/sources.json` — fontes da página `/sources`
- `data/oil-prices-owid-historical.json` e `oil-prices-fallback.json` — preços (até 1986 e de 1987 em diante)

`lib/oilPrice.ts` (só no servidor, via `/api/oil-prices`) complementa os preços pela EIA se houver `EIA_API_KEY` (o nome antigo `NEXT_PUBLIC_EIA_API_KEY` é aceito como reserva). No navegador, `hooks/useOilPrices.ts` usa os JSON e essa rota.

**Server reads/writes** go through:
- `lib/adminEvents.ts` — CRUD for events (exports `listEvents`, `addEvent`, `updateEvent`, `deleteEvent`)
- `lib/categories.ts` — `listCategories()` and `saveCategories()`

`lib/parseEvents.ts` is just a re-export of `listEvents` used by the home and timeline pages.

**Important**: Writes to JSON only work locally. On Vercel the filesystem is read-only — the admin panel shows a warning and changes are lost. The workflow is: edit locally → git commit → git push.

### Server / Client boundary

`app/timeline/page.tsx` (server) calls `parseEvents()`, serializes `Date` objects to ISO strings (`SerializedOilEvent`), and passes them to `TimelineClientWrapper` as props. The client re-hydrates them with `parseISO()` from date-fns.

`app/layout.tsx` (server) calls `listCategories()` and injects the result into `CategoriesProvider` as `initialCategories`.

### Category system

`EventType` is an **open string** (not a union type) — the valid types are whatever is in `data/categories.json`.

- **Client components**: use `useCategories()` → `getColor(type)`, `getLabel(type)`
- **Server components**: use `listCategories()` from `lib/categories.ts`

### Contexts

| Context | Purpose |
|---|---|
| `CategoriesContext` | Dynamic category list, `getColor()`, `getLabel()` |
| `SettingsContext` | User preferences (show labels, etc.) |
| `TimelineSyncContext` | Shared `pxPerDay` zoom level across components |

### Timeline rendering

`TimelineClientWrapper` owns all state: zoom (`pxPerDay`), filters, selected event, scroll sync between chart and timeline rows.

The coordinate system is `TimelineScale` (`lib/timelineScale.ts`): converts between `Date ↔ pixel` using `pxPerDay`. Range: `MIN_PX_PER_DAY = 0.04` to `MAX_PX_PER_DAY = 25`.

Events are laid out in lanes (`EventMarker`) to avoid vertical overlap. The `OilPriceChart` (Recharts) and the timeline rows scroll in sync via DOM `scrollLeft` — no React state is involved in the scroll sync to avoid re-renders.

### Admin panel

Routes under `app/admin/` — protected by an HMAC cookie (`admin_token`).

Em desenvolvimento (`next dev`) o middleware não exige login. Fora dele, `/admin` e `/api/admin/*` respondem 404 a menos que `ALLOW_ADMIN_ONLINE=1`.

Env vars (obrigatórias quando o admin é exposto online; **sem valor padrão**):
- `ADMIN_PASSWORD` — senha de login
- `ADMIN_SECRET` — segredo HMAC que assina o cookie

Se `ALLOW_ADMIN_ONLINE=1` mas qualquer uma das duas faltar, o middleware responde 503 e o login retorna 500. Em desenvolvimento, o login usa `dev-secret` se `ADMIN_SECRET` faltar. Autenticação em `lib/adminAuth.ts` (HMAC via Web Crypto, comparação em tempo constante), usada por `middleware.ts` e `app/api/admin/login/route.ts`.

Admin pages: **Eventos** (`/admin`) · **Novo evento** (`/admin/events/new`) · **Editar** (`/admin/events/[id]`) · **Categorias** (`/admin/categories`) · **Fontes** (`/admin/sources`) · **Tema** (`/admin/theme`, grava em `app/globals.css`) · **Editor de Texto/Raw** (`/admin/raw`)

### Date handling

**Always parse `"YYYY-MM-DD"` strings with `parseLocalDate()`** (defined in `lib/adminEvents.ts`) or `parseISO()` from date-fns — never `new Date("YYYY-MM-DD")`. The bare constructor treats the string as UTC midnight, which shifts the day back by one in timezones behind UTC (e.g. Brazil UTC-3).

```typescript
// ✅ correct
function parseLocalDate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

// ❌ wrong — UTC timezone shift
new Date("2023-05-15");
```

## Atlas (painéis estáticos)

Os atlas **não** usam o código da timeline. São páginas estáticas em `public/atlas-*`, embutidas por iframe em componentes `components/*Frame.tsx` (todos sobre `AtlasFrame.tsx`) e rotas `app/<atlas>/page.tsx`. Cada atlas de país tem `index.html` (~2.400 linhas, motor + interface), `ml.js` (MapLibre + d3), `data.js`, `capitulos.js` (modo Estudar), `modo_simples.*`, `boas_vindas.*` e extras opcionais (`fotos.js`, `fluxos.js`, `quadros.js`, `dados.html`).

| Atlas | Pasta | Dados | Motor |
|---|---|---|---|
| Rússia | `public/atlas-russia/` (+ `-mobile`) | `data.js` editado à mão, sem script de build | próprio, divergiu muito (~1.300 linhas de diferença do Brasil no `index.html`) |
| Brasil | `public/atlas-brasil/` (+ `-mobile`) | `scripts/brasil-build/` (editorial, geo, estatísticas) | próprio; é a **referência** do Oriente Médio |
| Oriente Médio | `public/atlas-oriente-medio/` (+ `-mobile`) | `scripts/oriente-medio-build/src.mjs` | **derivado do Brasil** por `engine.cjs` |
| EUA | `public/atlas-eua/` (+ `-mobile`) | `scripts/eua-build/` | **derivado do Brasil** por `engine.cjs` |
| Mundo (Integrado) | `public/atlas-mundo/` (Explorar + Análise, sem capítulos) | **gerado** de `atlas-brasil/eua/oriente-medio/russia` por `scripts/mundo-build/build.mjs` | próprio (`ml.js`, `index.html`, `extras.js`) |
| Geográfico | `public/atlas-geografico/` | `geo_data.js` (eras, relevo, estreitos) e `tim_marshall.js`, editados à mão; `nomes_pt.json` (`names.mjs`) e `hidro_data.js` com rios e lagos e `hidro_detalhe.json` com afluentes (`hidro.mjs`), `rotas_data.js` com o traçado das linhas dos capítulos (`rotas.mjs`; linha nova em `tim_marshall.js` precisa de entrada no `SPEC`, pelo `label`) gerados em `scripts/geografico-build/` | próprio (`index.html`, `ml.js`, `tema.css`) |

O **Atlas Geográfico** (`/geografico`) não trata de petróleo: relevo hipsométrico, terreno 3D, acidentes físicos, fronteiras atuais e clima. O modo histórico (Cliopatria, seletor de ano) foi retirado do Geográfico: não há `state.year`, `#rTop` nem eras; os `fronteiras_clio.json` seguem em `atlas-shared/` só para os outros atlas. **Clima:** `clima_mensal.bin.gz` (normais mensais 1981–2010 da University of Delaware v5.01, grade de 0,5°, só continentes) é gerado por `node scripts/geografico-build/clima.mjs` a partir de `Fontes de Dados/clima-udel-v501/` (`netcdf3.mjs` lê o netCDF sem dependências); `clima.js` (`window.GeoClima`) decodifica o arquivo, calcula Köppen-Geiger (Peel et al., 2007), desenha o climograma e pinta o mapa por um protocolo de mosaicos `clima://<temp|chuva|koppen>/<mês 0–11, 12 = ano>/{z}/{x}/{y}` (camadas `clima-l` e `clima-mar`, esta repinta o mar sobre o clima pela elevação). `lugar.js` (`window.GeoLugar`) monta a **ficha do lugar** aberta por qualquer clique no mapa (callback `onPlace` do `ml.js`): altitude lida dos mosaicos Terrarium, horas de luz, clima e climograma. Ao mudar a codificação do arquivo, suba o `?v=` de `ARQ` em `clima.js`. `lugar.js` também traz o **perfil topográfico** (`perfil`/`perfilSVG`, botão 📈 Perfil do modo Medir). O `ml.js` tem o **filtro de altitude** (`state.altFiltro`, camada `alt-filter`), o céu do 3D e o realce ao passar o mouse (`hover-hl`). `estudo_paradas.js` (`window.GEO_ESTUDO`, chave `"<capítulo>:<parada>"`) liga clima, perfil e filtro de altitude às paradas de `tim_marshall.js`, sem mexer nos textos. `camadas.js` (`window.GeoCamadas`) liga placas, terremotos, vulcões, geleiras, portos e cidades a partir de `camadas_data.js`, gerado por `node scripts/geografico-build/camadas.mjs` com os arquivos de `Fontes de Dados/geografico-camadas/` (carregado só quando a primeira camada é ligada). Mais camadas: **gelo marinho em % do ano** (`gelo_ano.bin.gz`, grade 0,25°, e `gelo_portos.js` com 20 portos da Rússia, gerados por `node scripts/geografico-build/gelo_ano.mjs` a partir dos GeoTIFF mensais de extensão NSIDC G02135 v4.0, 1981–2010, em `Fontes de Dados/gelo-marinho-nsidc-g02135-mensal/`; protocolo `geloano://`; as notas por porto são editoriais, escritas à mão no script), **altitude em níveis pré-calculada** (`alt_niveis.pack` + `alt_niveis_idx.bin`, mosaicos PNG já pintados do zoom 0 a 6, gerados por `node scripts/geografico-build/alt_niveis.mjs` a partir dos mosaicos Terrarium baixados para `Fontes de Dados/relevo-terrarium-z0-6/`; protocolo `altn://` lê o pacote por Range; acima do zoom 6,5 ou sem Range volta o cálculo ao vivo; se mudar as faixas, altere `FAIXAS` do script e `ALT_NIVEIS` do `ml.js` juntos), **altitude em cores ou em níveis** (sobreposição `alt-ov` do `ml.js`, `state.altOv`, sobre qualquer mapa-base; o padrão ao abrir é o mapa-base Esri "Atlas físico"), biomas (`bioma.bin.gz`, grade 0,1° de `scripts/geografico-build/bioma.mjs`, protocolo `bioma://` e bioma na ficha do lugar), gelo marinho por mês (`gelo_marinho.js`, `gelo.mjs`, NSIDC G02135), ZEE (`zee_data.js`, `zee.mjs`, Marine Regions), luzes noturnas (mosaicos NASA GIBS) e traçados didáticos de correntes, rotas e monções (`esquemas.js`, escritos à mão). O fundo do mar fica oculto por padrão (`state.hideSeabed`, opção na aba Camadas). **Regiões** (estado, província…): `regioes.json.gz` (Natural Earth Admin 1, 1:10m, gerado por `node scripts/geografico-build/regioes.mjs`) e `regioes.js` (`window.GeoRegioes.em(lon, lat)`, busca em memória) alimentam a segunda linha do balão do país e a linha "Região" da ficha do lugar. Botões 📷 Imagem (PNG com título e fontes) e 🎞 Apresentar (`body.presenting`, setas trocam de parada). `tim_marshall.js` (`window.TIM_MARSHALL_BOOKS`) traz 20 capítulos com paradas, baseados em *Prisioneiros da Geografia* e *O Poder da Geografia*; não há afiliação com o autor. Preferências em `atlasGeo_*`. Se `fronteiras_clio.json` for regerado, rode depois `node scripts/geografico-build/patch_clio.mjs` (fecha lacunas) e suba o `?v=` dos `ml.js` dos outros atlas que o carregam.

**Conteúdo dos capítulos (`tim_marshall.js`)**: cada parada pode ter `fontes: [{ t: "Veículo, data (o quê)", u: "https://…" }]`, mostradas como linha "Fontes" no painel; toda parada com fato datado de 2025 ou 2026 deve citar a fonte e o que não foi confirmado fica de fora ou vai à revisão do autor. O texto "Observe no mapa" (`observe`) não pode mandar mudar o ano, pois o seletor não existe mais. As alternativas do quiz (`didatica.js`, a certa sempre primeira) devem ter tamanho parecido (a certa ≤ 30% maior que a maior errada; o `test:geografico` confere). O endereço compartilhável é `#<capítulo>-<parada>` ou `#mapa-<região>` (o antigo `#mapa-<região>-<ano>` ainda é aceito). `rotas_data.js` só é carregado ao abrir a primeira parada com linhas.

**Interface do Geográfico**: no celular (≤ 700 px) a gaveta é uma folha inferior com 3 alturas (`body.sheet-peek|half|full`, `#sheetGrip`); com capítulo aberto, clicar no mapa mostra o cartão `#placeCard` em vez de trocar a gaveta; a altitude em cores ou níveis (`state.altOv`) faz parte do mapa-base e não conta como camada; a legenda (`legendaDados()`) alimenta a pilha do mapa e a coluna de legenda do PNG exportado; `window.geoFonteTexto()` devolve a linha de fontes; a largura mínima da gaveta é 340 px.

- Cores: Rússia vermelho, Brasil amarelo, Oriente Médio verde (`engine.cjs`, função `VERDE`, converte as cores herdadas do Brasil), EUA azul (`engine.cjs`, `AZUL`). No integrado (`/mundo`), ativos mantêm cor por produto e países exibem as cores dos respectivos atlas locais.
- **Regra do Atlas Integrado (`/mundo`)**: **nunca editar `public/atlas-mundo/data.js` ou `subbacias.js` manualmente.** Toda edição de conteúdo vai nos atlas originais (`public/atlas-brasil/`, `atlas-eua/`, `atlas-oriente-medio/`, `atlas-russia/`). O `npm run build` roda `prebuild` (`npm run build:mundo`) automaticamente e o `npm test` falha (`test:mundo`) se `atlas-mundo` estiver desatualizado ou editado à mão. Regras de composição/fusão ficam em `scripts/mundo-build/manifest.mjs`.
- **Brent (fonte única)**: vem de `data/oil-prices-*.json`, a mesma série da timeline. `node scripts/preco-build/build.mjs` (`npm run build:preco`) gera `public/atlas-shared/brent.js` (`window.Brent`: média anual desde 1900 e preço mensal desde 1987) e reescreve `PRICE`/`PR` dos `data.js` (Brasil, EUA, Oriente Médio, Rússia) e de `scripts/{brasil,eua}-build/out_stats.json`. **Não edite esses valores à mão**; `npm test` falha (`test:preco`) se saírem de sincronia. Depois rode `npm run build:mundo`. Os gráficos desktop, mobile e do Mundo desenham a linha pelo `Brent.path`/`Brent.points` (cada mês no centro do seu intervalo, então a média anual cai sobre o ano); marcadores e tooltips seguem anuais.
- Ativos compartilhados ficam em `public/atlas-shared/`: `vendor/` (d3, maplibre, topojson), `world_hi.json`, `world_prod.json`, `sea_mask.json`, `ml_fonts.js`, `base_AAAA.json`, `flags/`, `interface2.*`, `mobile-core.js` e outros. `vendor/` e `flags/` têm cache imutável (`next.config.mjs`); o resto é revalidado.
- `public/atlas-shared/chart_style.js` (bloco `CFG`) define a aparência do gráfico.
- Pontos de contato com o app Next: `app/{geografico,mundo,russia,brasil,oriente-medio,eua}/` (os quatro de país com `mobile/`), os cards em `app/page.tsx` e o seletor/`ALLOWED_NAV` em `AtlasFrame.tsx`. `AtlasFrame` roteia para a versão celular (≤ 700 px, salvo `?desktop=1`) quando há `mobileBase` e sincroniza o link por capítulo (`#c1-2`).
- Ao trabalhar só na timeline, não leia nem edite `public/atlas-*`.

### Oriente Médio: ordem de build (importante)

`index.html`, `ml.js`, `modo_simples.*` e `boas_vindas.js` do Oriente Médio são **gerados**; não edite à mão. Mudança de motor vai em `scripts/oriente-medio-build/engine.cjs`, conteúdo em `src.mjs`. Ordem segura:

1. `node scripts/oriente-medio-build/fronteiras.mjs` — gera `fronteiras.json`; precisa do GeoJSON bruto do Cliopatria (não versionado).
2. `node scripts/oriente-medio-build/engine.cjs` — sobrescreve `index.html`, `ml.js`, `modo_simples.*` e `boas_vindas.js` a partir do motor do Brasil. As substituições (`rep`) são por texto: se uma âncora sumir, o script só avisa "não encontrados"; leia a saída.
3. `node scripts/oriente-medio-build/build.mjs` — gera `data.js` e `rel.json`; imprime avisos de operadores sem empresa cadastrada.

Rodar o `engine.cjs` sem refazer `fronteiras.json` deixa `ml.js` esperando o formato novo (`FR.st`, `prot`, `hk`) e o JSON antigo sem ele. Qualquer mudança no motor do Brasil precisa ser repetida/regerada no Oriente Médio e conferida no navegador.

### Convenções dos atlas

- Chaves de armazenamento por atlas (`atlasBr`, `atlasOM`, …) evitam colisão de preferências no mesmo navegador.
- No Oriente Médio, `TRADE`/`TTOT`/`TSRC` **não** são vazios: vêm de `TRADES`/`TTOTS`/`TSRCS` indexados por país em foco (`FOCO`; sem país = a região). Só `EXP`, `TRAILS` e `READ` ficam vazios.
- **Comércio por país (os 4 atlas).** `TRADE`/`TTOT`/`TSRC` (no Oriente Médio `TRADES`/`TTOTS`/`TSRCS`) são gerados por `node scripts/ingest/baci/aplica.mjs` a partir do BACI 202601, do Energy Institute e da ANP; método em `docs/comercio-baci.md`. Não edite essas linhas à mão (`npm run test:dados` falha) e rode o `aplica.mjs` depois de qualquer build que regrave um `data.js`. O caminho Comtrade (`comtrade-aplica.mjs`) está aposentado. Atenção: `scripts/oriente-medio-build/build.mjs` hoje gera 4 hubs a menos que o `data.js` versionado (Bazargan, Dauletabad, Kordkuy, Korpeje existem só no `data.js`); depois de rodá-lo, preserve a linha `const HUBS=` anterior ou leve esses hubs para `src.mjs`.
- `COMPPROD` vazio no Oriente Médio desliga a camada de produção por empresa.
- Além do `test:atlas`, o comportamento dos atlas se confere no navegador (Chrome headless); o Brasil tem `assemble_and_validate.mjs`, o Oriente Médio só validações simples no `build.mjs`.
