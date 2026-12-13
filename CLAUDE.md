# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server at localhost:3000
npm run build    # Production build (runs TypeScript + lint checks)
npm run lint     # ESLint check
npm run admin    # Open admin panel at localhost:3000/admin + start dev server
```

No test suite exists. Validate changes with `npm run build` before pushing.

## Architecture

**Next.js 14 App Router** — TypeScript, Tailwind CSS, no database.

### Data layer

All data lives in two JSON files:
- `data/events.json` — array of oil events (sorted by `start_date`)
- `data/categories.json` — array of `{ id, label, color }` category objects

**Server reads/writes** go through:
- `lib/adminEvents.ts` — CRUD for events (exports `listEvents`, `addEvent`, `updateEvent`, `deleteEvent`)
- `lib/categories.ts` — `listCategories()` and `saveCategories()`

`lib/parseEvents.ts` is just a re-export of `listEvents` used by the public homepage.

**Important**: Writes to JSON only work locally. On Vercel the filesystem is read-only — the admin panel shows a warning and changes are lost. The workflow is: edit locally → git commit → git push.

### Server / Client boundary

`app/page.tsx` (server) calls `parseEvents()`, serializes `Date` objects to ISO strings (`SerializedOilEvent`), and passes them to `TimelineClientWrapper` as props. The client re-hydrates them with `parseISO()` from date-fns.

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

Required env vars:
- `ADMIN_PASSWORD` — login password
- `ADMIN_SECRET` — HMAC signing secret (defaults to `"dev-secret"` locally)

Admin pages: **Eventos** (`/admin`) · **Novo evento** (`/admin/events/new`) · **Editar** (`/admin/events/[id]`) · **Categorias** (`/admin/categories`) · **Editor de Texto/Raw** (`/admin/raw`)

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

## Atlas da Rússia e Atlas do Brasil (independentes)

`public/atlas-russia/` é um painel estático separado, sem relação com o código da timeline. **Esta pasta do repositório é a referência**: edite os arquivos diretamente nela (não há pasta externa nem script de sincronização). Não leia nem edite o painel da Rússia ao trabalhar apenas na timeline ou no Atlas do Brasil, salvo o que for compartilhado. O que é comum a todos os atlas mora em `public/atlas-shared/` (vendor, `world_hi.json`, `world_prod.json`, `sea_mask.json`, `ml_fonts.js`, os mapas-base históricos `base_AAAA.json`, bandeiras, `interface2.*`, `fluxos.css`, `boas_vindas.css`, `mobile.css` e `chart_style.js`, que define a aparência do gráfico; ajustes no bloco `CFG`). Os atlas referenciam essa pasta por caminho relativo (`../atlas-shared/`), para respeitar o `NEXT_PUBLIC_BASE_PATH`. Pontos de contato: `app/russia/page.tsx` e um link em `app/page.tsx`.

`public/atlas-brasil/` é o painel estático desktop do **Atlas Geopolítico do Brasil** (`/brasil`, `app/brasil/page.tsx` + `components/BrasilFrame.tsx`), e `public/atlas-brasil-mobile/` é a versão mobile (`/brasil/mobile`, `app/brasil/mobile/page.tsx`, com roteamento automático em telas ≤ 700 px via `BrasilFrame.tsx`). Usa os ativos comuns de `public/atlas-shared/` e tem seus dados gerados por `scripts/brasil-build/`.

`public/atlas-oriente-medio/` é o **Atlas do Oriente Médio** (`/oriente-medio`, 8 países do Golfo, ainda sem versão mobile). O conteúdo está em `scripts/oriente-medio-build/src.mjs`; `data.js` e `rel.json` são **gerados** por `node scripts/oriente-medio-build/build.mjs` (não editar à mão). `index.html`, `ml.js`, `modo_simples.*` e `boas_vindas.js` são derivados do motor do Brasil por `node scripts/oriente-medio-build/engine.cjs`, que **sobrescreve** esses arquivos: mudanças neles vão no `engine.cjs`. `capitulos.js` e `foco.js` são editados direto. O país em foco é escolhido por `?pais=sa` (a página recarrega).
As fronteiras históricas da região (1299–1991) ficam em `fronteiras.json`, **gerado** por `node scripts/oriente-medio-build/fronteiras.mjs <cliopatria.geojson>` (Cliopatria, CC BY 4.0; o GeoJSON bruto não é versionado). Fora da região valem os `base_AAAA.json` de `atlas-shared/`.

**Cor-tema por atlas:** Rússia é vermelho, Brasil é amarelo, Oriente Médio é verde (inclui o cartão na página inicial). No Brasil, textos e contornos usam dourado escuro e os fundos sólidos ficam amarelos via `public/atlas-brasil/tema.css`; cores de dados (bacias, empresas) não são tema. Como o motor do Oriente Médio é derivado do Brasil, `engine.cjs` (função `VERDE`) converte essas cores de volta ao verde: cor de tema nova no Brasil precisa entrar lá.
