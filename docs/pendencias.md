# Pendências dos atlas

Registradas em 17/12/2026, para fechar quando os créditos voltarem. Ao concluir um item, marque a caixa e anote o commit.

## Gráficos

- [x] **Flag com a origem do dado no gráfico.** Publicada em 17/12/2026 (b6fe8cb). Ficaram de fora Fluxos (Sankey), mapas e o atlas Mundial. Selo discreto no canto ("EI", "ANP", "Estimativa"...), com a explicação da fonte ao passar o mouse ou clicar. A flag convive com a faixa de cobertura, não a substitui. Diogo pediu primeiro um modelo, para validar antes de implementar nos atlas.
  - Ponto de partida: `public/atlas-shared/fontes_ui.js` (faixa e texto do tooltip) e `texto` das séries em `data/canonical/registry.json`.

## Dados

- [ ] **Projeção de 2026 dos EUA e da Rússia (petróleo e gás).** Hoje é o 2025 do Energy Institute vezes um percentual de uma versão antiga do atlas, sem a previsão de origem registrada (EUA: petróleo +1,5%, gás +2%; Rússia: petróleo −1,5%, gás +1,5%). Trocar por uma projeção atual da EIA, como no petróleo do Brasil, e atualizar o texto "Como estimamos". A planilha já está baixada: `Fontes de Dados/eia/steo-projecoes/STEO_m.xlsx`. Conferir se cobre também o gás dos dois países.
- [ ] **Brasil: produção por empresa (`COMPPROD`) com os dados da ANP.** Os arquivos já estão baixados em `Fontes de Dados/anp/campos/` (campos, concessionários e devolvidos); o de concessionários sustenta a série. Não depende de download.
- [ ] **Brasil: data de descoberta dos campos (`DISC`).** Os CSVs da ANP já baixados não trazem a data de descoberta. Achar outra fonte para ela.

## Fontes

- [ ] **Gás dos EUA de 1882 a 1899 sem fonte no registro.** São 18 anos com valor (rampa em `scripts/eua-build/build_stats.mjs`, `HIST_GAS_BCM`). Achar a fonte ou marcar como estimativa, com o "como estimamos".
- [ ] **Rússia: números ainda não conferidos no original (nível D).** Petróleo e gás da RSFSR de 1960 a 1984 (anuário da RSFSR) e petróleo do Império Russo/URSS de 1914 a 1964 (anuários soviéticos): conferir valores, edição e página.

## Testes

- [ ] **`npm run test:preco` falha na main.** `scripts/brasil-build/out_stats.json` está fora de sincronia com `data/oil-prices-*.json`. Rodar `npm run build:preco`, revisar o diff e conferir `npm test`. Faz o `npm test` falhar.
