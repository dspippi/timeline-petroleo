/* GERADO por scripts/build-fontes.mjs a partir de data/canonical/registry.json. Não edite: mude o registro e rode o gerador.
   De onde vem cada número: Atlas dos Estados Unidos. Lido por dados.html, pelo selo de cobertura dos gráficos e pelo ⓘ do celular.
   SERIES_SRC: série → [[desde, até, código da fonte, tipo, nível], ...]
   tipo: "of" oficial · "esp" oficial por espelho · "est" estimativa (≈) · "conf" fonte exata a registrar. Nível: A–D. */
var FONTES={
 "GEM":{"n":"Global Energy Monitor — Global Oil Infrastructure Tracker e Global Gas Infrastructure Tracker","d":"Capacidade nominal, extensão, países, proprietários e operador de dutos e terminais de GNL (campo gem de PIPES e LNG; nível A). GOIT, oleodutos de petróleo e LGN, edição de jun/2026; GGIT, gasodutos e terminais de GNL, edição de out/2026. Licença CC BY 4.0. O GEM não publica vazão: o fluxo médio anual (FLOW) segue sendo estimativa do atlas (nível C), salvo as séries marcadas m:d. Correspondência entre nomes: scripts/gem-build/mapa.mjs."},
 "EIA":{"n":"U.S. Energy Information Administration (EIA) — Monthly Energy Review, Petroleum Supply Annual, Natural Gas Annual & Drilling Productivity Report","d":"Séries oficiais de produção americana de petróleo bruto (field production of crude oil, desde 1859/1920), gás natural comercializado (marketed / dry production), biocombustíveis (etanol e biodiesel), preços spot Henry Hub (1997–2025) e WTI Cushing, estoques da SPR e balança de comércio exterior de óleo, derivados e GNL."},
 "FMI":{"n":"FMI, série “Natural gas, EU” (via FRED)","d":"Preço de importação na fronteira alemã, indexado ao petróleo, 1992–2015; desde 2016 vale o TTF (Energy Institute)."},
 "EI":{"n":"Energy Institute, Statistical Review of World Energy 2026","d":"Planilha oficial. Produção de petróleo dos EUA em barris/dia (aba Oil Production - barrels: bruto, condensado e LGN; 1965–2025), gás natural (Bcm × 1000/365 = Mm³/d, 1970–2025), biocombustíveis (kboed, 1990–2025), comércio de gás por duto e GNL (2000–2025) e preços internacionais de petróleo (Brent/WTI emendados) e gás (Henry Hub, TTF/UE e JKM)."},
 "FERC":{"n":"Federal Energy Regulatory Commission (FERC) — Natural Gas Pipelines & LNG Terminals","d":"Autorizações, capacidade nominal e entradas em operação de gasodutos interestaduais (Transco, TETCO, MVP, PHP, Matterhorn) e terminais de exportação de GNL (Sabine Pass, Corpus Christi, Cameron, Freeport, Calcasieu Pass, Plaquemines)."},
 "TRRC":{"n":"Railroad Commission of Texas (RRC) — Production Data & Prorationing Archives","d":"Registros históricos estaduais de produção no Texas (Spindletop, East Texas, Permian, Eagle Ford, Barnett) e séries das cotas de prorationing (1932–1972)."},
 "DOE":{"n":"U.S. Department of Energy (DOE) — Office of Fossil Energy & Strategic Petroleum Reserve","d":"Estatísticas da Reserva Estratégica de Petróleo (SPR desde 1977, incluindo a liberação de 180 milhões de barris em 2022) e autorizações de exportação de GNL."},
 "USGS":{"n":"U.S. Geological Survey (USGS) — Mineral Resources & National Oil and Gas Assessment","d":"Avaliações geológicas históricas e recursos recuperáveis das bacias sedimentares americanas (Apalaches, Permian, Williston/Bakken, Eagle Ford, North Slope)."},
 "USCENSUS":{"n":"U.S. Census Bureau — Historical Statistics of the United States & USA Trade Online","d":"Séries históricas de extração petrolífera no século XIX e início do século XX (1859–1919) e desagregação comercial por país parceiro."},
 "BHI":{"n":"Baker Hughes — North America Rotary Rig Count","d":"Contagem histórica de sondas de perfuração em atividade por bacia e por tipo de poço (horizontal/vertical, óleo/gás) nos Estados Unidos."},
 "OWID":{"n":"The Shift Data Portal (antes de 1965 para petróleo e de 1970 para gás); Energy Institute depois","d":"Usado no gráfico Mundo: antes do início da série do Energy Institute, vem em Mtep (TWh) e foi convertido uma vez para kbpd (× 20,08) e Mm³/d (× 3,1863). Na troca de fonte (1965 e 1970) há um aviso no gráfico."},
 "REL":{"n":"Relatórios anuais (Form 10-K) das operadoras (ExxonMobil, Chevron, ConocoPhillips, Oxy, EOG, EQT, Expand Energy, Cheniere, Devon, Diamondback, Shell, BP, Venture Global) e boletins estaduais","d":"Âncoras de produção por bacia, campo e empresa; anos intermediários interpolados e reconciliados ao total nacional."},
 "CAP":{"n":"Estimativa do atlas pela capacidade nominal do duto, balanço regional (EIA/FERC) e relatórios das transportadoras","d":"Fluxo médio anual estimado para oleodutos e gasodutos sem série pública contínua completa."},
 "TRD":{"n":"Comércio por país: fonte do ano no quadro TSRC de data.js","d":"Veja a coluna “Fonte do ano”."}
};
var SERIES_SRC={
 "OIL":[[1859,1919,"USCENSUS","of","A"],[1920,1964,"EIA","of","A"],[1965,2025,"EI","of","A"],[2026,2026,"EIA","est","C"]],
 "GAS":[[1900,1969,"EIA","of","A"],[1970,2025,"EI","of","A"],[2026,2026,"EIA","est","C"]],
 "BIOFUELS":[[1990,2025,"EI","of","A"],[2026,2026,"EIA","est","C"]],
 "PRICE":[[1859,1899,"USCENSUS","est","C"],[1900,1986,"EI","of","A"],[1987,2025,"EIA","of","A"],[2026,2026,"EIA","est","C"]],
 "GASHH":[[1990,1996,"EI","conf","D"],[1997,2024,"EIA","of","A"],[2025,2025,"EIA","est","C"]],
 "GASEU":[[1992,2015,"FMI","of","A"],[2016,2025,"EI","of","A"]],
 "JKM":[[2009,2025,"EI","of","A"]],
 "TTOTO":[[1949,2024,"EIA","of","A"],[2025,2025,"EIA","est","C"]],
 "TTOTG":[[1973,1999,"EIA","of","A"],[2000,2025,"EI","of","A"],[2026,2026,"EIA","est","C"]],
 "COMP":[[1870,1911,"REL","est","C"],[1912,2025,"REL","est","C"]],
 "BAS":[[1859,2025,"REL","est","C"]],
 "FLD":[[1859,2026,"REL","est","C"]],
 "WORLD":[[1900,1964,"OWID","of","B"],[1965,2025,"EI","of","A"],[2026,2026,"EI","est","C"]]
};
function srcAt(key,y){var a=SERIES_SRC[key]||[];for(var i=0;i<a.length;i++)if(y>=a[i][0]&&y<=a[i][1])return {k:a[i][2],t:a[i][3],n:a[i][4]};return null;}
