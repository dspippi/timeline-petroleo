# Comércio por país nos atlas (BACI)

As constantes `TRADE`, `TTOT` e `TSRC` dos atlas do Brasil, dos EUA e da Rússia, e `TRADES`, `TTOTS` e `TSRCS` do Oriente Médio, são geradas por `scripts/ingest/baci/`. Não as edite à mão: `npm run test:dados` falha.

## Como refazer

1. `python -I scripts/ingest/baci/extrai.py "<pasta Fontes de Dados>"` grava `dados.json` (só é preciso se a fonte congelada mudar; o arquivo traz versão e SHA-256 de cada origem).
2. `node scripts/ingest/baci/aplica.mjs` reescreve as linhas dos quatro `data.js`.
3. `node scripts/mundo-build/build.mjs` regenera o atlas integrado.
4. `node scripts/ingest/baci/valida.mjs` refaz [o relatório de validação](comercio-validacao.md).

`base.json` guarda as séries anteriores à troca (commit 81207bb): estimativas antes de 1995, gás por duto, notas e os totais oficiais já adotados.

## Conversões

| Produto | HS92 | Fator |
|---|---|---|
| Petróleo bruto (com condensado) | 270900 | kbpd = t × 7,33 / 365 / 1000 |
| Derivados | 271000 | kbpd = t × 7,63 / 365 / 1000 (fator da cesta de derivados nas tabelas de comércio do EI 2026: 1.236,4 Mt = 25.774 kbpd em 2024) |
| GNL | 271111 | bcm = t × 1,36 / 1.000.000 |
| ANP (m³) | | kbpd = m³ × 6,2898 / 365 / 1000 |

## De onde vem o total e de onde vem a divisão por país

Cada parceiro fica com o valor do BACI (parceiros pequenos somados em "Outros"), **sem ajuste ao total oficial**. O total vem da fonte da coluna "Total". Se o total oficial é maior que a soma por país, a diferença aparece no quadro como "não discriminado" (nas exportações, `TTOT` menos a soma; nas importações, o campo `nd` do ano). Se a soma por país se afasta mais de 5% do total oficial, o ano leva uma nota com os dois números e o motivo (campo `dv`), ou "causa não identificada" quando não há explicação verificável. As notas estão listadas em `comercio-validacao.md`.

| Atlas | Total de bruto exportado, 1995–2024 | 2025 |
|---|---|---|
| Brasil | ANP (2000+); BACI em 1995–99 | ANP, sem detalhe por país |
| EUA | BACI; 2015–23 o total da EIA já adotado; 2024 EI | EI, por região |
| Rússia | BACI; 2024 EI | EI, por região |
| Oriente Médio (países) | OPEP ASB 2026, Table 5.2 (já adotado) | OPEP; divisão por região do EI para Arábia Saudita, Iraque, Kuwait e Emirados |

Importação de bruto: ANP no Brasil (2000+), EI nos EUA em 2024–25, BACI nos demais casos. Derivados: BACI; em 2024 o total é o do EI onde o EI tem o país. Em 2025 os valores por região são os do EI, também sem ajuste.

Exceções, sempre ditas na fonte do ano (`TSRC`):

- Países do Golfo (menos o Catar, por causa do condensado): se o BACI soma menos de 60% ou mais de 120% do total da OPEP, não divide por país. Vale a série anterior daquele ano, se houver, ou "Sem detalhe por país".
- Irã desde 2020: estimativa do atlas (o BACI quase não registra o óleo sob sanções).
- Exportação de bruto do Bahrein: estimativa do atlas (o óleo de Abu Safah é vendido pela Aramco).
- 2026: nenhuma série por país. Nada é copiado de 2025.
- Antes de 1995: a série anterior, rotulada como estimativa (nível C). Um ano sem dado próprio repete o último ano de referência; a interface só interpola entre anos a até 2 de distância.

## Gás

O BACI para gás por duto (HS 271121) não passa na validação (exportação dos EUA por duto em 2024: cerca de 19 bcm no BACI contra 91 no EI). Por isso:

- GNL: total do EI; por país, a quantidade do BACI quando ela fica entre 60% e 130% do total do EI (fora disso, só o total). EUA, Catar, Omã, Emirados; importação do Brasil e dos EUA; 2000–2024.
- Duto: totais do EI no Brasil e nos EUA; nos demais casos continua a série anterior (nível C).
- 2025: matrizes de duto e de GNL do EI, por país ou região.
- Rússia, Irã e a visão Região do Oriente Médio até 2024: série anterior (nível C).

## Testes

`npm run test:dados` confere que os `data.js` batem com o gerador, que 2026 está vazio e roda o teste de espelho (`espelho.mjs`): o fluxo A→B no atlas de A contra B←A no atlas de B, 50 kbpd ou mais, tolerância de 15%, com as divergências conhecidas em `espelho-conhecidas.json`.
