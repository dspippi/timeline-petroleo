# Fontes de dados por situação

<!-- Gerado por scripts/build-fontes.mjs a partir de data/canonical/registry.json. Não edite à mão. -->

Atualizado em 18/12/2026. Mesmo conteúdo da página `/sources` e da aba "Fontes" das páginas `dados.html` dos atlas. Regra: poucas fontes, versão congelada; cada arquivo de origem fica na pasta `Fontes de Dados` (versões e hashes em `data/canonical/manifest.json`) e só muda por decisão explícita.

Bases congeladas: Energy Institute Statistical Review 2026; CEPII BACI 202601; JODI-Oil Extended Primary (baixado em 15/12/2026); EIA (preços diários, baixado em 15/12/2026); ANP dados abertos (baixado em 15/12/2026); Global Energy Monitor GOIT 2026-06 e GGIT 2026-10; University of Delaware Air Temperature & Precipitation v5.01, normais 1981–2010 (NOAA PSL, baixado em 18/12/2026); Placas PB2002 (Bird 2003), USGS Earthquake Catalog, Smithsonian GVP e Natural Earth (baixados em 18/12/2026); RESOLVE Ecoregions 2017, NSIDC Sea Ice Index G02135 v4 e Marine Regions Maritime Boundaries v12 (baixados em 18/12/2026).

| Situação | Fonte | Validação | Estado | Nível |
| --- | --- | --- | --- | --- |
| Produção de petróleo e gás por país, 1965 (petróleo) e 1970 (gás) a 2025 | Energy Institute, Statistical Review 2026 | JODI (mensal, 2002 em diante) | Em uso | Oficial |
| Produção antes de 1965 (petróleo) e 1970 (gás) | The Shift Data Portal (convertido de Mtep); EIA e Census nos EUA; IBGE e Petrobras no Brasil | — | Em uso, com aviso de quebra de série; Brasil e Rússia antes de 1970 ainda divergem entre atlas e Mundo | Oficial, histórico misto |
| Produção de 2026 | Projeção rotulada (EIA STEO, ANP, OPEP); sem cópia do ano anterior | — | Em uso | Estimativa |
| Preço do petróleo, média anual | Energy Institute até 1986; EIA Brent spot desde maio de 1987 | — | Em uso | Oficial |
| Preço do petróleo, mensal e diário (Brent, WTI) | EIA | Energy Institute (anual) | Em uso (mensal); diário adotado, migração pendente | Oficial |
| Preço do gás natural | Energy Institute (TTF, JKM) e EIA (Henry Hub) | — | Em uso parcial; FMI/FRED 1992–2015 a substituir | Oficial |
| Comércio entre países, 1995–2024 | CEPII BACI, versão 202601 (HS 2709 bruto, 2710 derivados, 2711 gás) | Energy Institute (por região) e JODI; alerta acima de 15% de divergência | Adotada; migração pendente (hoje estimativas do atlas e UN Comtrade no Oriente Médio) | Oficial, espelho |
| Comércio em 2025 | Energy Institute, por região de destino | — | Adotada; migração pendente | Oficial |
| Brasil: produção e comércio detalhados | ANP, dados abertos | Energy Institute | Em uso parcial | Oficial |
| Dutos e terminais de GNL: capacidade e traçado | Global Energy Monitor (GOIT jun/2026, GGIT out/2026) | — | Adotada; fluxos médios anuais continuam estimados | Oficial (capacidade); estimativa (fluxo) |
| Produção por bacia, campo e empresa fora do Brasil e dos EUA | Relatórios anuais das operadoras e das estatais | — | Em uso | Estimativa, interpolada entre âncoras |
| Câmbio | Banco Central do Brasil, OECD e FMI; série única a definir | — | Pendente | Oficial / estimativa |
| Atlas Geográfico: placas tectônicas | Bird (2003), modelo PB2002 (GeoJSON de fraxen/tectonicplates) | — | Em uso | Oficial (modelo publicado) |
| Atlas Geográfico: terremotos de magnitude 6,5 ou mais, 1900 a 2026 | USGS Earthquake Catalog (consulta de 18/12/2026); catálogo antigo menos completo antes de 1960 | — | Em uso | Oficial |
| Atlas Geográfico: vulcões do Holoceno | Smithsonian Institution, Global Volcanism Program, Volcanoes of the World | — | Em uso | Oficial |
| Atlas Geográfico: geleiras, portos e cidades com 1 milhão ou mais | Natural Earth (50m geleiras; 10m portos e localidades), domínio público | — | Em uso | Referência |
| Atlas Geográfico: temperatura e chuva médias de cada mês e tipo de clima (Köppen) | University of Delaware Air Temperature & Precipitation v5.01 (NOAA PSL), médias de 1981–2010, grade de 0,5°; tipo de clima calculado pelos critérios de Peel et al. (2007) | — | Em uso | Oficial (normal climatológica); Köppen calculado |
| Atlas Geográfico: biomas do mundo | RESOLVE Ecoregions 2017 (Dinerstein et al., 2017, BioScience), CC BY 4.0, rasterizado em grade de 0,1° | — | Em uso | Oficial (base científica publicada) |
| Atlas Geográfico: borda mediana do gelo marinho por mês | NSIDC Sea Ice Index G02135 v4 (Fetterer et al.), mediana 1981–2010, concentração ≥ 15% | — | Em uso | Oficial |
| Atlas Geográfico: zonas econômicas exclusivas e disputas marítimas | Marine Regions (VLIZ), Maritime Boundaries v12, CC BY 4.0; linhas simplificadas a 0,03° | — | Em uso | Oficial (compilação de terceiro) |
| Atlas Geográfico: luzes noturnas | NASA GIBS, VIIRS Black Marble (2016), servido por mosaicos da NASA em tempo de uso | — | Em uso | Oficial |
| Atlas Geográfico: correntes oceânicas, rotas marítimas e monções | Traçados esquemáticos desenhados pelo atlas, sem arquivo de dados; só ilustram o caminho geral | — | Em uso | Estimativa do atlas |
| Eventos da timeline | Link da Wikipedia por evento; fonte por evento a registrar | — | Pendente | Referência |

Não há fonte pública na base para: fluxo médio anual de dutos (o GEM dá capacidade), produção por campo e empresa fora do Brasil e dos EUA, e comércio por país antes de 1995 (estimativa rotulada). Reservas: decisão adiada.

## Níveis

- **A**: oficial, da fonte primária da base, sem transformação além de unidade
- **B**: oficial por via indireta: espelho do parceiro, compilação de terceiro ou conversão de outra medida
- **C**: estimativa ou projeção do atlas, sempre marcada com ≈ e ocultável
- **D**: valor em uso cuja fonte exata (edição, página) ainda não foi registrada

## Fonte de cada série, por atlas

### Atlas do Brasil

| Série | Unidade | Anos | Fonte | Nível |
| --- | --- | --- | --- | --- |
| Produção de petróleo | kbpd | 1939–1952 | IBGE — Estatísticas do Século XX / Anuários Estatísticos do Brasil | A |
| Produção de petróleo | kbpd | 1953–1964 | Petrobras — Relatórios Anuais, Form 20-F e Acervo Histórico | A |
| Produção de petróleo | kbpd | 1965–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Produção de petróleo | kbpd | 2026 | EIA, Short-Term Energy Outlook, dezembro de 2026 (projeção) | C |
| Produção de gás | Mm³/d | 1955–1969 | Petrobras — Relatórios Anuais, Form 20-F e Acervo Histórico | C |
| Produção de gás | Mm³/d | 1970–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Produção de gás | Mm³/d | 2026 | Agência Nacional do Petróleo, Gás Natural e Biocombustíveis (ANP) — Painel Dinâmico e Anuário Estatístico | C |
| Biocombustíveis | kboed | 1990–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Biocombustíveis | kboed | 2026 | Empresa de Pesquisa Energética (EPE) — Balanço Energético Nacional (BEN) e Plano Decenal de Expansão de Energia (PDE) | C |
| Preço do petróleo | US$/barril | 1900–1986 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Preço do petróleo | US$/barril | 1987–2025 | U.S. Energy Information Administration (EIA) — Spot Prices, Brent (RBRTE) | A |
| Preço do petróleo | US$/barril | 2026 | U.S. Energy Information Administration (EIA) — Spot Prices, Brent (RBRTE) | C |
| Câmbio | R$/US$ | 1994–2025 | Banco Central do Brasil (BCB) — Série PTAX (média anual R$/US$) | A |
| Câmbio de 1994 (jul–dez) | R$/US$ | 1994 | Banco Central do Brasil (BCB) — Série PTAX (média anual R$/US$) | C |
| Gás Europa | US$/MMBtu | 1992–2015 | FMI, série “Natural gas, EU” (via FRED) | A |
| Gás Europa | US$/MMBtu | 2016–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| GNL Ásia (JKM) | US$/MMBtu | 2009–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Exportação total de petróleo | kbpd | 1960–1994 | Petrobras — Relatórios Anuais, Form 20-F e Acervo Histórico | C |
| Exportação total de petróleo | kbpd | 1995–1999 | CEPII — BACI, versão 202601 (HS92) | A |
| Exportação total de petróleo | kbpd | 2000–2025 | Agência Nacional do Petróleo, Gás Natural e Biocombustíveis (ANP) — Painel Dinâmico e Anuário Estatístico | A |
| Exportação total de gás | bcm/ano | 2000–2024 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Exportação total de gás | bcm/ano | 2025 | Empresa de Pesquisa Energética (EPE) — Balanço Energético Nacional (BEN) e Plano Decenal de Expansão de Energia (PDE) | C |
| Produção por empresa | kbpd | 1953–2002 | Petrobras — Relatórios Anuais, Form 20-F e Acervo Histórico | A |
| Produção por empresa | kbpd | 2003–2025 | Relatórios anuais das operadoras (Petrobras, Shell, Equinor, TotalEnergies, PRIO, Brava, Eneva, Galp, Repsol, CNOOC, CNPC) e boletins da ANP | C |
| Produção por bacia | kbpd e Mm³/d | 1939–1940 | Relatórios anuais das operadoras (Petrobras, Shell, Equinor, TotalEnergies, PRIO, Brava, Eneva, Galp, Repsol, CNOOC, CNPC) e boletins da ANP | C |
| Produção por bacia | kbpd e Mm³/d | 1941–1996 | ANP, dados abertos — produção de petróleo e gás natural por poço (baixado em 15/12/2026) | A |
| Produção por bacia | kbpd e Mm³/d | 1997–2025 | ANP, dados abertos — produção de petróleo e gás natural por poço (baixado em 15/12/2026) | A |
| Produção por bacia | kbpd e Mm³/d | 2026 | ANP, dados abertos — produção de petróleo e gás natural por poço (baixado em 15/12/2026) | C |
| Produção por campo | kbpd e Mm³/d | 1939–1940 | Relatórios anuais das operadoras (Petrobras, Shell, Equinor, TotalEnergies, PRIO, Brava, Eneva, Galp, Repsol, CNOOC, CNPC) e boletins da ANP | C |
| Produção por campo | kbpd e Mm³/d | 1941–2025 | ANP, dados abertos — produção de petróleo e gás natural por poço (baixado em 15/12/2026) | A |
| Produção por campo | kbpd e Mm³/d | 2026 | ANP, dados abertos — produção de petróleo e gás natural por poço (baixado em 15/12/2026) | C |
| Produção de gás por bacia | Mm³/d | 1939–2005 | Relatórios anuais das operadoras (Petrobras, Shell, Equinor, TotalEnergies, PRIO, Brava, Eneva, Galp, Repsol, CNOOC, CNPC) e boletins da ANP | C |
| Produção de gás por bacia | Mm³/d | 2006–2025 | ANP, dados abertos — produção de petróleo e gás natural por poço (baixado em 15/12/2026) | A |
| Produção de gás por bacia | Mm³/d | 2026 | ANP, dados abertos — produção de petróleo e gás natural por poço (baixado em 15/12/2026) | C |
| Produção de gás por campo | Mm³/d | 1939–2005 | Relatórios anuais das operadoras (Petrobras, Shell, Equinor, TotalEnergies, PRIO, Brava, Eneva, Galp, Repsol, CNOOC, CNPC) e boletins da ANP | C |
| Produção de gás por campo | Mm³/d | 2006–2025 | ANP, dados abertos — produção de petróleo e gás natural por poço (baixado em 15/12/2026) | A |
| Produção de gás por campo | Mm³/d | 2026 | ANP, dados abertos — produção de petróleo e gás natural por poço (baixado em 15/12/2026) | C |
| Produção mundial e por país | kbpd e Mm³/d | 1900–1964 | The Shift Data Portal (antes de 1965 para petróleo e de 1970 para gás); Energy Institute depois | B |
| Produção mundial e por país | kbpd e Mm³/d | 1965–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Produção mundial e por país | kbpd e Mm³/d | 2026 | Energy Institute, Statistical Review of World Energy 2026 | C |
| Divisão do comércio por país | kbpd e Mm³/d | 1960–1994 | Estimativa do atlas | C |
| Divisão do comércio por país | kbpd e Mm³/d | 1995–2024 | CEPII — BACI, versão 202601 (HS92) | A |
| Divisão do comércio por país | kbpd e Mm³/d | 2025 | Energy Institute, Statistical Review of World Energy 2026 | A |

### Atlas dos Estados Unidos

| Série | Unidade | Anos | Fonte | Nível |
| --- | --- | --- | --- | --- |
| Produção de petróleo | kbpd | 1859–1919 | U.S. Census Bureau — Historical Statistics of the United States & USA Trade Online | A |
| Produção de petróleo | kbpd | 1920–1964 | U.S. Energy Information Administration (EIA) — Monthly Energy Review, Petroleum Supply Annual, Natural Gas Annual & Drilling Productivity Report | A |
| Produção de petróleo | kbpd | 1965–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Produção de petróleo | kbpd | 2026 | U.S. Energy Information Administration (EIA) — Monthly Energy Review, Petroleum Supply Annual, Natural Gas Annual & Drilling Productivity Report | C |
| Produção de gás | Mm³/d | 1882–1899 | U.S. Energy Information Administration (EIA) — Monthly Energy Review, Petroleum Supply Annual, Natural Gas Annual & Drilling Productivity Report | C |
| Produção de gás | Mm³/d | 1900–1969 | U.S. Energy Information Administration (EIA) — Monthly Energy Review, Petroleum Supply Annual, Natural Gas Annual & Drilling Productivity Report | A |
| Produção de gás | Mm³/d | 1970–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Produção de gás | Mm³/d | 2026 | U.S. Energy Information Administration (EIA) — Monthly Energy Review, Petroleum Supply Annual, Natural Gas Annual & Drilling Productivity Report | C |
| Biocombustíveis | kboed | 1990–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Biocombustíveis | kboed | 2026 | U.S. Energy Information Administration (EIA) — Monthly Energy Review, Petroleum Supply Annual, Natural Gas Annual & Drilling Productivity Report | C |
| Preço do petróleo | US$/barril | 1859–1899 | U.S. Census Bureau — Historical Statistics of the United States & USA Trade Online | C |
| Preço do petróleo | US$/barril | 1900–1986 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Preço do petróleo | US$/barril | 1987–2025 | U.S. Energy Information Administration (EIA) — Monthly Energy Review, Petroleum Supply Annual, Natural Gas Annual & Drilling Productivity Report | A |
| Preço do petróleo | US$/barril | 2026 | U.S. Energy Information Administration (EIA) — Monthly Energy Review, Petroleum Supply Annual, Natural Gas Annual & Drilling Productivity Report | C |
| Gás Henry Hub | US$/MMBtu | 1990–1996 | Energy Institute, Statistical Review of World Energy 2026 | D |
| Gás Henry Hub | US$/MMBtu | 1997–2024 | U.S. Energy Information Administration (EIA) — Monthly Energy Review, Petroleum Supply Annual, Natural Gas Annual & Drilling Productivity Report | A |
| Gás Henry Hub | US$/MMBtu | 2025 | U.S. Energy Information Administration (EIA) — Monthly Energy Review, Petroleum Supply Annual, Natural Gas Annual & Drilling Productivity Report | C |
| Gás Europa | US$/MMBtu | 1992–2015 | FMI, série “Natural gas, EU” (via FRED) | A |
| Gás Europa | US$/MMBtu | 2016–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| GNL Ásia (JKM) | US$/MMBtu | 2009–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Exportação total de petróleo | kbpd | 1949–1994 | U.S. Energy Information Administration (EIA) — Monthly Energy Review, Petroleum Supply Annual, Natural Gas Annual & Drilling Productivity Report | A |
| Exportação total de petróleo | kbpd | 1995–2014 | CEPII — BACI, versão 202601 (HS92) | A |
| Exportação total de petróleo | kbpd | 2015–2023 | U.S. Energy Information Administration (EIA) — Monthly Energy Review, Petroleum Supply Annual, Natural Gas Annual & Drilling Productivity Report | A |
| Exportação total de petróleo | kbpd | 2024–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Exportação total de gás | bcm/ano | 1973–1999 | U.S. Energy Information Administration (EIA) — Monthly Energy Review, Petroleum Supply Annual, Natural Gas Annual & Drilling Productivity Report | A |
| Exportação total de gás | bcm/ano | 2000–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Produção por empresa | kbpd | 1870–1911 | Relatórios anuais (Form 10-K) das operadoras (ExxonMobil, Chevron, ConocoPhillips, Oxy, EOG, EQT, Expand Energy, Cheniere, Devon, Diamondback, Shell, BP, Venture Global) e boletins estaduais | C |
| Produção por empresa | kbpd | 1912–2025 | Relatórios anuais (Form 10-K) das operadoras (ExxonMobil, Chevron, ConocoPhillips, Oxy, EOG, EQT, Expand Energy, Cheniere, Devon, Diamondback, Shell, BP, Venture Global) e boletins estaduais | C |
| Produção por bacia | kbpd e Mm³/d | 1859–2026 | Relatórios anuais (Form 10-K) das operadoras (ExxonMobil, Chevron, ConocoPhillips, Oxy, EOG, EQT, Expand Energy, Cheniere, Devon, Diamondback, Shell, BP, Venture Global) e boletins estaduais | C |
| Produção de gás, Apalaches (Marcellus / Utica) | Mm³/d | 2007–2023 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | A |
| Produção de gás, Apalaches (Marcellus / Utica) | Mm³/d | 2024 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | C |
| Produção de gás, Apalaches (Marcellus / Utica) | Mm³/d | 2025–2026 | Estimativa do atlas a partir do último dado da EIA por bacia | C |
| Produção de petróleo, Apalaches (Marcellus / Utica) | kbpd | 2007–2023 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | A |
| Produção de petróleo, Apalaches (Marcellus / Utica) | kbpd | 2024 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | C |
| Produção de petróleo, Apalaches (Marcellus / Utica) | kbpd | 2025–2026 | Estimativa do atlas a partir do último dado da EIA por bacia | C |
| Produção de gás, Haynesville | Mm³/d | 2007–2023 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | A |
| Produção de gás, Haynesville | Mm³/d | 2024 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | C |
| Produção de gás, Haynesville | Mm³/d | 2025–2026 | Estimativa do atlas a partir do último dado da EIA por bacia | C |
| Produção de petróleo, Haynesville | kbpd | 2007–2023 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | A |
| Produção de petróleo, Haynesville | kbpd | 2024 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | C |
| Produção de petróleo, Haynesville | kbpd | 2025–2026 | Estimativa do atlas a partir do último dado da EIA por bacia | C |
| Produção de gás, Permian (Midland / Delaware) | Mm³/d | 2007–2023 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | A |
| Produção de gás, Permian (Midland / Delaware) | Mm³/d | 2024 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | C |
| Produção de gás, Permian (Midland / Delaware) | Mm³/d | 2025–2026 | Estimativa do atlas a partir do último dado da EIA por bacia | C |
| Produção de petróleo, Permian (Midland / Delaware) | kbpd | 2007–2023 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | A |
| Produção de petróleo, Permian (Midland / Delaware) | kbpd | 2024 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | C |
| Produção de petróleo, Permian (Midland / Delaware) | kbpd | 2025–2026 | Estimativa do atlas a partir do último dado da EIA por bacia | C |
| Produção de gás, Eagle Ford | Mm³/d | 2007–2023 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | A |
| Produção de gás, Eagle Ford | Mm³/d | 2024 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | C |
| Produção de gás, Eagle Ford | Mm³/d | 2025–2026 | Estimativa do atlas a partir do último dado da EIA por bacia | C |
| Produção de petróleo, Eagle Ford | kbpd | 2007–2023 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | A |
| Produção de petróleo, Eagle Ford | kbpd | 2024 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | C |
| Produção de petróleo, Eagle Ford | kbpd | 2025–2026 | Estimativa do atlas a partir do último dado da EIA por bacia | C |
| Produção de gás, Williston (Bakken) | Mm³/d | 2007–2023 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | A |
| Produção de gás, Williston (Bakken) | Mm³/d | 2024 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | C |
| Produção de gás, Williston (Bakken) | Mm³/d | 2025–2026 | Estimativa do atlas a partir do último dado da EIA por bacia | C |
| Produção de petróleo, Williston (Bakken) | kbpd | 2007–2023 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | A |
| Produção de petróleo, Williston (Bakken) | kbpd | 2024 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | C |
| Produção de petróleo, Williston (Bakken) | kbpd | 2025–2026 | Estimativa do atlas a partir do último dado da EIA por bacia | C |
| Produção de gás, Anadarko / Mid-Continent | Mm³/d | 2007–2023 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | A |
| Produção de gás, Anadarko / Mid-Continent | Mm³/d | 2024 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | C |
| Produção de gás, Anadarko / Mid-Continent | Mm³/d | 2025–2026 | Estimativa do atlas a partir do último dado da EIA por bacia | C |
| Produção de petróleo, Anadarko / Mid-Continent | kbpd | 2007–2023 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | A |
| Produção de petróleo, Anadarko / Mid-Continent | kbpd | 2024 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | C |
| Produção de petróleo, Anadarko / Mid-Continent | kbpd | 2025–2026 | Estimativa do atlas a partir do último dado da EIA por bacia | C |
| Produção de gás, Denver–Julesburg / Niobrara | Mm³/d | 2007–2023 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | A |
| Produção de gás, Denver–Julesburg / Niobrara | Mm³/d | 2024 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | C |
| Produção de gás, Denver–Julesburg / Niobrara | Mm³/d | 2025–2026 | Estimativa do atlas a partir do último dado da EIA por bacia | C |
| Produção de petróleo, Denver–Julesburg / Niobrara | kbpd | 2007–2023 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | A |
| Produção de petróleo, Denver–Julesburg / Niobrara | kbpd | 2024 | EIA — Drilling Productivity Report, produção por região (dpr-data.xlsx) | C |
| Produção de petróleo, Denver–Julesburg / Niobrara | kbpd | 2025–2026 | Estimativa do atlas a partir do último dado da EIA por bacia | C |
| Produção de petróleo, Golfo do México (Offshore) | kbpd | 1981–2025 | EIA — produção anual por estado e área (PET_CRD_CRPDN_ADC e NG_PROD_SUM_A, retiradas brutas) | A |
| Produção de petróleo, Golfo do México (Offshore) | kbpd | 2026 | Estimativa do atlas a partir do último dado da EIA por bacia | C |
| Produção de gás, Golfo do México (Offshore) | Mm³/d | 1997–2025 | EIA — produção anual por estado e área (PET_CRD_CRPDN_ADC e NG_PROD_SUM_A, retiradas brutas) | A |
| Produção de gás, Golfo do México (Offshore) | Mm³/d | 2026 | Estimativa do atlas a partir do último dado da EIA por bacia | C |
| Produção de petróleo, North Slope (Alasca) | kbpd | 1981–2025 | EIA — produção anual por estado e área (PET_CRD_CRPDN_ADC e NG_PROD_SUM_A, retiradas brutas) | A |
| Produção de petróleo, North Slope (Alasca) | kbpd | 2026 | Estimativa do atlas a partir do último dado da EIA por bacia | C |
| Produção de petróleo, Califórnia (San Joaquin / LA) | kbpd | 1981–2025 | EIA — produção anual por estado e área (PET_CRD_CRPDN_ADC e NG_PROD_SUM_A, retiradas brutas) | A |
| Produção de petróleo, Califórnia (San Joaquin / LA) | kbpd | 2026 | Estimativa do atlas a partir do último dado da EIA por bacia | C |
| Produção de gás, Califórnia (San Joaquin / LA) | Mm³/d | 1967–2025 | EIA — produção anual por estado e área (PET_CRD_CRPDN_ADC e NG_PROD_SUM_A, retiradas brutas) | A |
| Produção de gás, Califórnia (San Joaquin / LA) | Mm³/d | 2026 | Estimativa do atlas a partir do último dado da EIA por bacia | C |
| Produção por campo | kbpd e Mm³/d | 1859–2026 | Relatórios anuais (Form 10-K) das operadoras (ExxonMobil, Chevron, ConocoPhillips, Oxy, EOG, EQT, Expand Energy, Cheniere, Devon, Diamondback, Shell, BP, Venture Global) e boletins estaduais | C |
| Produção mundial e por país | kbpd e Mm³/d | 1900–1964 | The Shift Data Portal (antes de 1965 para petróleo e de 1970 para gás); Energy Institute depois | B |
| Produção mundial e por país | kbpd e Mm³/d | 1965–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Produção mundial e por país | kbpd e Mm³/d | 2026 | Energy Institute, Statistical Review of World Energy 2026 | C |
| Divisão do comércio por país | kbpd e Mm³/d | 1949–1994 | Estimativa do atlas | C |
| Divisão do comércio por país | kbpd e Mm³/d | 1995–2024 | CEPII — BACI, versão 202601 (HS92) | A |
| Divisão do comércio por país | kbpd e Mm³/d | 2025 | Energy Institute, Statistical Review of World Energy 2026 | A |

### Atlas do Oriente Médio

| Série | Unidade | Anos | Fonte | Nível |
| --- | --- | --- | --- | --- |
| Produção de petróleo | kbpd | 1912–1964 | The Shift Data Portal (antes de 1965 para petróleo e de 1970 para gás); Energy Institute depois | B |
| Produção de petróleo | kbpd | 1965–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Produção de petróleo | kbpd | 2026 | EIA, Short-Term Energy Outlook, dezembro de 2026 (projeção) | C |
| Produção de gás | Mm³/d | 1955–1969 | The Shift Data Portal (antes de 1965 para petróleo e de 1970 para gás); Energy Institute depois | C |
| Produção de gás | Mm³/d | 1970–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Produção de gás | Mm³/d | 2026 | Gás em 2026: sem projeção do EIA | C |
| Preço do petróleo | US$/barril | 1900–1986 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Preço do petróleo | US$/barril | 1987–2025 | U.S. Energy Information Administration (EIA) — Spot Prices, Brent (RBRTE) | A |
| Preço do petróleo | US$/barril | 2026 | U.S. Energy Information Administration (EIA) — Spot Prices, Brent (RBRTE) | C |
| Câmbio | moeda local por US$ | 1970–2025 | FMI / bancos centrais locais / taxas de referência | C |
| Gás Europa | US$/MMBtu | 1992–2015 | FMI, série “Natural gas, EU” (via FRED) | A |
| Gás Europa | US$/MMBtu | 2016–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| GNL Ásia (JKM) | US$/MMBtu | 2009–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Exportação total de petróleo | kbpd | 1950–1979 | OPEP — Annual Statistical Bulletin | C |
| Exportação total de petróleo | kbpd | 1980–2025 | OPEP — Annual Statistical Bulletin | A |
| Exportação total de gás | bcm/ano | 1970–2025 | GIIGNL — The LNG Industry (relatórios anuais) | C |
| Produção por empresa | kbpd | 1912–2025 | Relatórios das estatais e operadoras (Saudi Aramco, NIOC, INOC/SOMO, KPC, ADNOC, QatarEnergy, PDO, Bapco) | C |
| Produção por bacia | kbpd e Mm³/d | 1912–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Produção por campo | kbpd e Mm³/d | 1912–2025 | Relatórios das estatais e operadoras (Saudi Aramco, NIOC, INOC/SOMO, KPC, ADNOC, QatarEnergy, PDO, Bapco) | C |
| Produção mundial e por país | kbpd e Mm³/d | 1900–1964 | The Shift Data Portal (antes de 1965 para petróleo e de 1970 para gás); Energy Institute depois | B |
| Produção mundial e por país | kbpd e Mm³/d | 1965–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Produção mundial e por país | kbpd e Mm³/d | 2026 | Energy Institute, Statistical Review of World Energy 2026 | C |
| Divisão do comércio por país | kbpd e Mm³/d | 1950–1994 | Estimativa do atlas | C |
| Divisão do comércio por país | kbpd e Mm³/d | 1995–2024 | CEPII — BACI, versão 202601 (HS92) | A |
| Divisão do comércio por país | kbpd e Mm³/d | 2025 | Energy Institute, Statistical Review of World Energy 2026 | A |

### Atlas da Rússia

| Série | Unidade | Anos | Fonte | Nível |
| --- | --- | --- | --- | --- |
| Produção de petróleo | kbpd | 1960–1984 | Народное хозяйство РСФСР за 70 лет: статистический ежегодник (Москва: Финансы и статистика, 1987) | D |
| Produção de petróleo | kbpd | 1985–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Produção de petróleo | kbpd | 2026 | Energy Institute, Statistical Review of World Energy 2026 | C |
| Produção de petróleo, Império/URSS | kbpd | 1895–1913 | Народное хозяйство в 1913 году (Petrogrado, 1914), p. 337–338 | A |
| Produção de petróleo, Império/URSS | kbpd | 1914–1964 | Narodnoe khozyaistvo SSSR (anuários estatísticos da URSS) | D |
| Produção de petróleo, Império/URSS | kbpd | 1965–1991 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Produção de gás | Mm³/d | 1960–1984 | Народное хозяйство РСФСР за 70 лет: статистический ежегодник (Москва: Финансы и статистика, 1987) | D |
| Produção de gás | Mm³/d | 1985–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Produção de gás | Mm³/d | 2026 | Energy Institute, Statistical Review of World Energy 2026 | C |
| Produção de gás, URSS | Mm³/d | 1960–1969 | Narodnoe khozyaistvo SSSR (anuários estatísticos da URSS) | A |
| Produção de gás, URSS | Mm³/d | 1970–1991 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Preço do petróleo | US$/barril | 1900–1986 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Preço do petróleo | US$/barril | 1987–2025 | U.S. Energy Information Administration (EIA) — Spot Prices, Brent (RBRTE) | A |
| Preço do petróleo | US$/barril | 2026 | U.S. Energy Information Administration (EIA) — Spot Prices, Brent (RBRTE) | C |
| Câmbio | rublos por US$ | 1993–2025 | OECD, câmbio médio anual rublo/dólar (FRED CCUSMA02RUA618N) | A |
| Gás Europa | US$/MMBtu | 1992–2015 | FMI, série “Natural gas, EU” (via FRED) | A |
| Gás Europa | US$/MMBtu | 2016–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| GNL Ásia (JKM) | US$/MMBtu | 2009–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Exportação total de petróleo | kbpd | 1955–1991 | Vneshnyaya torgovlya SSSR (anuários do comércio exterior da URSS) | A |
| Exportação total de petróleo | kbpd | 1992 | Rosstat ≈ (1992) | C |
| Exportação total de petróleo | kbpd | 1993–1994 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Exportação total de petróleo | kbpd | 1995–2023 | CEPII — BACI, versão 202601 (HS92) | A |
| Exportação total de petróleo | kbpd | 2024–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Exportação total de gás | bcm/ano | 1970–1991 | Vneshnyaya torgovlya SSSR (anuários do comércio exterior da URSS) | A |
| Exportação total de gás | bcm/ano | 1992 | Rosstat ≈ (1992) | C |
| Exportação total de gás | bcm/ano | 1993–1999 | Fonte não registrada no código | D |
| Exportação total de gás | bcm/ano | 2000–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Produção por empresa | kbpd | 1879–1920 | Literatura sobre os Nobel em Baku | C |
| Produção por empresa | kbpd | 1993–2025 | Relatórios anuais das empresas e imprensa especializada | C |
| Produção por bacia | kbpd e Mm³/d | 1871–2025 | Relatórios anuais das empresas e imprensa especializada | C |
| Produção por campo | kbpd e Mm³/d | 1806–2026 | Relatórios anuais das empresas e imprensa especializada | C |
| Produção mundial e por país | kbpd e Mm³/d | 1900–1964 | The Shift Data Portal (antes de 1965 para petróleo e de 1970 para gás); Energy Institute depois | B |
| Produção mundial e por país | kbpd e Mm³/d | 1965–2025 | Energy Institute, Statistical Review of World Energy 2026 | A |
| Produção mundial e por país | kbpd e Mm³/d | 2026 | Energy Institute, Statistical Review of World Energy 2026 | C |
| Divisão do comércio por país | kbpd e Mm³/d | 1955–1994 | Estimativa do atlas | C |
| Divisão do comércio por país | kbpd e Mm³/d | 1995–2024 | CEPII — BACI, versão 202601 (HS92) | A |
| Divisão do comércio por país | kbpd e Mm³/d | 2025 | Energy Institute, Statistical Review of World Energy 2026 | A |

## Como atualizar (a flag, a faixa e as quebras seguem sozinhas)

A fonte de cada número vive em um só lugar: `data/canonical/registry.json`. A flag de origem do gráfico, a faixa de cobertura, as quebras de fonte, os textos "Como estimamos", a página `/sources`, o botão Fontes dos atlas, o ⓘ do celular e este documento são lidos ou gerados dele. Nenhum ano, fonte ou texto fica escrito no código dos atlas.

1. Mude `data/canonical/registry.json` (uma fonte ou uma série por linha). Em `anos`, cada intervalo é `[desde, até, código, tipo]`, com um quinto item opcional para forçar o nível. Trocar a fonte de uma série é editar o trecho: o ano de corte e o código novo.
2. Todo trecho `est` (estimativa) ou `conf` (a conferir) precisa de um texto em `texto`, indexado pelo primeiro ano do trecho: é o "Como estimamos" mostrado na flag. Toda fonte usada em série de gráfico precisa de uma sigla `s` (aparece na flag).
3. Rode `node scripts/build-fontes.mjs`. Ele regenera os `fontes.js`, os `breaks.js`, a tabela por situação, este `.md`, o bloco "Dados" do botão Fontes e o `SRC` do celular. A faixa de cobertura, a flag e os traços de mudança de fonte são desenhados a partir disso.
4. Rode `npm run test:dados`. Ele falha se algum arquivo gerado estiver fora de sincronia com o registro, se um ano com valor em `data.js` não tiver fonte no registro, se um trecho estimado não tiver "Como estimamos", se uma fonte de gráfico não tiver sigla, ou se o código da flag voltar a ter ano ou fonte escritos à mão.
5. Nunca edite um `fontes.js` à mão. Se editou, `node scripts/build-fontes.mjs --importar` traz a edição para o registro (só fontes e séries; quebras, resumo e celular se editam no registro).

### O que continua manual

- Decidir e registrar a fonte de um número novo no registro, e o texto "Como estimamos" quando for estimativa.
- O texto das quebras de série (`quebras`), do resumo do botão Fontes (`resumo`) e do ⓘ do celular (`celular`): são prosa escrita à mão no registro.
- Os valores em si nos `data.js` (o gerador não calcula números) e os hashes das bases em `manifest.json` (`--manifest`).
- Gráficos novos: o componente `public/atlas-shared/fontes_ui.js` precisa saber quais séries do registro cada aba usa. Uma série nova só entra na flag depois de mapeada lá.
