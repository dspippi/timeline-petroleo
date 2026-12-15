/* GERADO por scripts/build-fontes.mjs a partir de data/canonical/registry.json. Não edite: mude o registro e rode o gerador.
   De onde vem cada número: Atlas do Brasil. Lido por dados.html, pelo selo de cobertura dos gráficos e pelo ⓘ do celular.
   SERIES_SRC: série → [[desde, até, código da fonte, tipo, nível], ...]
   tipo: "of" oficial · "esp" oficial por espelho · "est" estimativa (≈) · "conf" fonte exata a registrar. Nível: A–D. */
var FONTES={
 "FMI":{"n":"FMI, série “Natural gas, EU” (via FRED)","d":"Preço de importação na fronteira alemã, indexado ao petróleo, 1992–2015; desde 2016 vale o TTF (Energy Institute)."},
 "EIA":{"n":"U.S. Energy Information Administration (EIA) — Spot Prices, Brent (RBRTE)","d":"Preço spot do Brent, série mensal; vale desde maio de 1987. Antes disso, a série emendada do Energy Institute (até 1986). A média de 1987 usa só maio a dezembro."},
 "EI":{"n":"Energy Institute, Statistical Review of World Energy 2026","d":"Planilha oficial. Brasil: Produção em barris/dia (aba Oil Production - barrels: petróleo bruto, condensado e LGN) e gás natural comercializado em bcm (Gas Production - Bcm), convertido em Mm³/d (× 1000/365); biocombustíveis em kboed; preços internacionais (Brent emendado) e gás (TTF/UE e JKM). O EI cobre 1965–2025 (2025 já publicado; as estimativas anteriores da ANP foram substituídas)."},
 "ANP":{"n":"Agência Nacional do Petróleo, Gás Natural e Biocombustíveis (ANP) — Painel Dinâmico e Anuário Estatístico","d":"Produção histórica de petróleo (1939–1964) e gás natural (1955–1969), séries por bacia, campo e concessionário e fechamentos de 2025 (liderança de Búzios acima de 1.000 kbpd, entrada de Bacalhau e rampa da Rota 3)."},
 "EPE":{"n":"Empresa de Pesquisa Energética (EPE) — Balanço Energético Nacional (BEN) e Plano Decenal de Expansão de Energia (PDE)","d":"Consolidação energética nacional, malha de gasodutos e oleodutos de transporte, balanço de gás natural disponível e biocombustíveis (etanol e biodiesel)."},
 "MDIC":{"n":"MDIC — Comex Stat (Estatísticas de Comércio Exterior do Brasil)","d":"Exportações totais de petróleo bruto e derivados e importações por país de origem (óleo leve e óleo diesel, incluindo o salto das compras da Rússia em 2023–2025)."},
 "BCB":{"n":"Banco Central do Brasil (BCB) — Série PTAX (média anual R$/US$)","d":"Taxa de câmbio média anual de venda, de 1994 (Plano Real) a 2025. 1994: média jul–dez (Plano Real)."},
 "PETRO":{"n":"Petrobras — Relatórios Anuais, Form 20-F e Acervo Histórico","d":"Produção de petróleo no período do monopólio (1953–1997) e transição (1998–2002), marcos de descoberta e produção dos grandes campos de Campos e Santos e infraestrutura de escoamento."},
 "IBGE":{"n":"IBGE — Estatísticas do Século XX / Anuários Estatísticos do Brasil","d":"Série histórica de extração de petróleo bruto na Bahia (Lobato, Candeias, Dom João e Água Grande) de 1939 a 1964."},
 "OWID":{"n":"The Shift Data Portal (antes de 1965 para petróleo e de 1970 para gás); Energy Institute depois","d":"Usado no gráfico Mundo: antes do início da série do Energy Institute, vem em Mtep (TWh) e foi convertido uma vez para kbpd (× 20,08) e Mm³/d (× 3,1863). Na troca de fonte (1965 e 1970) há um aviso no gráfico."},
 "REL":{"n":"Relatórios anuais das operadoras (Petrobras, Shell, Equinor, TotalEnergies, PRIO, Brava, Eneva, Galp, Repsol, CNOOC, CNPC) e boletins da ANP","d":"Âncoras de produção por bacia, campo e empresa; anos intermediários interpolados e reconciliados ao total nacional."},
 "CAP":{"n":"Estimativa do atlas pela capacidade nominal do duto, balanço regional e publicações das transportadoras (TBG, TAG, NTS, Transpetro)","d":"Fluxo médio anual estimado para dutos sem série pública completa (GASBOL usa dado publicado/EI)."},
 "TRD":{"n":"Comércio por país: fonte do ano no quadro TSRC de data.js","d":"Veja a coluna “Fonte do ano”."}
};
var SERIES_SRC={
 "OIL":[[1939,1952,"IBGE","of","A"],[1953,1964,"PETRO","of","A"],[1965,2025,"EI","of","A"],[2026,2026,"ANP","est","C"]],
 "GAS":[[1955,1969,"PETRO","est","C"],[1970,2025,"EI","of","A"],[2026,2026,"ANP","est","C"]],
 "BIOFUELS":[[1990,2025,"EI","of","A"],[2026,2026,"EPE","est","C"]],
 "PRICE":[[1900,1986,"EI","of","A"],[1987,2025,"EIA","of","A"],[2026,2026,"EIA","est","C"]],
 "FX":[[1994,2025,"BCB","of","A"]],
 "FX94":[[1994,1994,"BCB","est","C"]],
 "GASEU":[[1992,2015,"FMI","of","A"],[2016,2025,"EI","of","A"]],
 "JKM":[[2009,2025,"EI","of","A"]],
 "TTOTO":[[1960,1996,"PETRO","est","C"],[1997,2024,"MDIC","of","A"],[2025,2025,"MDIC","est","C"]],
 "TTOTG":[[2000,2024,"EI","of","A"],[2025,2025,"EPE","est","C"]],
 "COMP":[[1953,2002,"PETRO","of","A"],[2003,2025,"REL","est","C"]],
 "BAS":[[1939,2025,"REL","est","C"]],
 "FLD":[[1939,2026,"REL","est","C"]],
 "WORLD":[[1900,1964,"OWID","of","B"],[1965,2025,"EI","of","A"],[2026,2026,"EI","est","C"]]
};
function srcAt(key,y){var a=SERIES_SRC[key]||[];for(var i=0;i<a.length;i++)if(y>=a[i][0]&&y<=a[i][1])return {k:a[i][2],t:a[i][3],n:a[i][4]};return null;}
