# Fontes de dados por situação

Atualizado em 15/12/2026. Mesmo conteúdo da página `/sources` (`data/fontes-por-situacao.json`). Regra: poucas fontes, versão congelada; cada arquivo de origem fica na pasta `Fontes de Dados` e só muda por decisão explícita.

Bases congeladas: Energy Institute Statistical Review 2026; CEPII BACI 202601; JODI-Oil Extended Primary (baixado em 15/12/2026); EIA (preços diários, baixado em 15/12/2026); ANP dados abertos (baixado em 15/12/2026); Global Energy Monitor GOIT 2026-06 e GGIT 2026-10.

| Situação | Fonte | Validação | Estado | Nível |
| --- | --- | --- | --- | --- |
| Produção de petróleo e gás por país, 1965 (petróleo) e 1970 (gás) a 2025 | Energy Institute, Statistical Review 2026 | JODI (mensal, 2002 em diante) | Em uso | Oficial |
| Produção antes de 1965 (petróleo) e 1970 (gás) | The Shift Data Portal (convertido de Mtep); EIA e Census nos EUA; IBGE e Petrobras no Brasil | — | Em uso, com aviso de quebra de série; Brasil e Rússia antes de 1970 ainda divergem entre atlas e Mundo | Oficial, histórico misto |
| Produção de 2026 | Projeção rotulada (EIA STEO, ANP, OPEP); sem cópia do ano anterior | — | Em uso | Estimativa |
| Preço do petróleo, média anual | Energy Institute até 1986; EIA Brent spot desde maio de 1987 | — | Em uso | Oficial |
| Preço do petróleo, mensal e diário (Brent, WTI) | EIA | Energy Institute (anual) | Em uso (mensal); diário adotado, migração pendente | Oficial |
| Preço do gás natural | Energy Institute (TTF, JKM) e EIA (Henry Hub) | — | Em uso: TTF 2005–2025, JKM 2009–2025, Henry Hub 1997–2025 (2026 parcial). Gerado por `scripts/gas-preco-build/` | Oficial |
| Comércio entre países, 1995–2024 | CEPII BACI, versão 202601 (HS 2709 bruto, 2710 derivados, 2711 gás) | Energy Institute (por região) e JODI; alerta acima de 15% de divergência | Adotada; migração pendente (hoje estimativas do atlas e UN Comtrade no Oriente Médio) | Oficial, espelho |
| Comércio em 2025 | Energy Institute, por região de destino | — | Adotada; migração pendente | Oficial |
| Brasil: produção e comércio detalhados | ANP, dados abertos | Energy Institute | Em uso parcial | Oficial |
| Dutos e terminais de GNL: capacidade e traçado | Global Energy Monitor (GOIT jun/2026, GGIT out/2026) | — | Adotada; fluxos médios anuais continuam estimados | Oficial (capacidade); estimativa (fluxo) |
| Produção por bacia, campo e empresa fora do Brasil e dos EUA | Relatórios anuais das operadoras e das estatais | — | Em uso | Estimativa, interpolada entre âncoras |
| Câmbio | Banco Central do Brasil, OECD e FMI; série única a definir | — | Pendente | Oficial / estimativa |
| Eventos da timeline | Link da Wikipedia por evento; fonte por evento a registrar | — | Pendente | Referência |

Não há fonte pública na base para: fluxo médio anual de dutos (o GEM dá capacidade), produção por campo e empresa fora do Brasil e dos EUA, e comércio por país antes de 1995 (estimativa rotulada). Reservas: decisão adiada.
