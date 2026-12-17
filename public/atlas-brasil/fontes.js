/* GERADO por scripts/build-fontes.mjs a partir de data/canonical/registry.json. Não edite: mude o registro e rode o gerador.
   De onde vem cada número: Atlas do Brasil. Lido por dados.html, pelo selo de cobertura dos gráficos e pelo ⓘ do celular.
   SERIES_SRC: série → [[desde, até, código da fonte, tipo, nível], ...]
   tipo: "of" oficial · "esp" oficial por espelho · "est" estimativa (≈) · "conf" fonte exata a registrar. Nível: A–D. */
var FONTES={
 "GEM":{"n":"Global Energy Monitor — Global Oil Infrastructure Tracker e Global Gas Infrastructure Tracker","d":"Capacidade nominal, extensão, países, proprietários e operador de dutos e terminais de GNL (campo gem de PIPES e LNG; nível A). GOIT, oleodutos de petróleo e LGN, edição de jun/2026; GGIT, gasodutos e terminais de GNL, edição de out/2026. Licença CC BY 4.0. O GEM não publica vazão: o fluxo médio anual (FLOW) segue sendo estimativa do atlas (nível C), salvo as séries marcadas m:d. Correspondência entre nomes: scripts/gem-build/mapa.mjs."},
 "FMI":{"n":"FMI, série “Natural gas, EU” (via FRED)","d":"Preço de importação na fronteira alemã, indexado ao petróleo, 1992–2015; desde 2016 vale o TTF (Energy Institute).","s":"FMI"},
 "EIA":{"n":"U.S. Energy Information Administration (EIA) — Spot Prices, Brent (RBRTE)","d":"Preço spot do Brent, série mensal; vale desde maio de 1987. Antes disso, a série emendada do Energy Institute (até 1986). A média de 1987 usa só maio a dezembro.","s":"EIA"},
 "EI":{"n":"Energy Institute, Statistical Review of World Energy 2026","d":"Planilha oficial. Brasil: Produção em barris/dia (aba Oil Production - barrels: petróleo bruto, condensado e LGN) e gás natural comercializado em bcm (Gas Production - Bcm), convertido em Mm³/d (× 1000/365); biocombustíveis em kboed; preços internacionais (Brent emendado) e gás (TTF/UE e JKM). O EI cobre 1965–2025 (2025 já publicado; as estimativas anteriores da ANP foram substituídas).","s":"EI"},
 "ANP":{"n":"Agência Nacional do Petróleo, Gás Natural e Biocombustíveis (ANP) — Painel Dinâmico e Anuário Estatístico","d":"Produção histórica de petróleo (1939–1964) e gás natural (1955–1969), séries por bacia, campo e concessionário e fechamentos de 2025 (liderança de Búzios acima de 1.000 kbpd, entrada de Bacalhau e rampa da Rota 3).","s":"ANP"},
 "ANPPOCO":{"n":"ANP, dados abertos — produção de petróleo e gás natural por poço (baixado em 15/12/2026)","d":"Petróleo por campo e por bacia desde 1941: óleo + condensado de cada poço, somados por campo e por bacia da ANP por scripts/brasil-build/anp_pocos.mjs (2026: média jan–set). Agrupamentos do atlas: Ceará entra em Potiguar; Alagoas e Sergipe formam Sergipe-Alagoas; Tucano Sul entra no Recôncavo; Mucuri no Espírito Santo; Jequitinhonha em Camamu-Almada; Amazonas em Solimões. LGN e óleo de xisto, que não estão nos poços, vêm dos dados abertos da ANP por estado (1997 em diante) e ficam em linha própria. Nada é ajustado ao total do Energy Institute: em 2025 as bacias somam 97,1% dele e, com LGN e xisto, 99,3%. Gás por campo e por bacia desde 2006: produção associada + não associada menos a injeção de gás nos poços. Queima e consumo próprio não estão nesses dados, por isso a soma das bacias fica acima do gás comercializado do Energy Institute (114% em 2025). Antes de 2006 o gás por campo e por bacia continua estimado.","s":"ANP"},
 "EPE":{"n":"Empresa de Pesquisa Energética (EPE) — Balanço Energético Nacional (BEN) e Plano Decenal de Expansão de Energia (PDE)","d":"Consolidação energética nacional, malha de gasodutos e oleodutos de transporte, balanço de gás natural disponível e biocombustíveis (etanol e biodiesel).","s":"EPE"},
 "MDIC":{"n":"MDIC — Comex Stat (Estatísticas de Comércio Exterior do Brasil)","d":"Exportações totais de petróleo bruto e derivados e importações por país de origem (óleo leve e óleo diesel, incluindo o salto das compras da Rússia em 2023–2025)."},
 "BCB":{"n":"Banco Central do Brasil (BCB) — Série PTAX (média anual R$/US$)","d":"Taxa de câmbio média anual de venda, de 1994 (Plano Real) a 2025. 1994: média jul–dez (Plano Real).","s":"BCB"},
 "PETRO":{"n":"Petrobras — Relatórios Anuais, Form 20-F e Acervo Histórico","d":"Produção de petróleo no período do monopólio (1953–1997) e transição (1998–2002), marcos de descoberta e produção dos grandes campos de Campos e Santos e infraestrutura de escoamento.","s":"Petrobras"},
 "IBGE":{"n":"IBGE — Estatísticas do Século XX / Anuários Estatísticos do Brasil","d":"Série histórica de extração de petróleo bruto na Bahia (Lobato, Candeias, Dom João e Água Grande) de 1939 a 1964.","s":"IBGE"},
 "OWID":{"n":"The Shift Data Portal (antes de 1965 para petróleo e de 1970 para gás); Energy Institute depois","d":"Usado no gráfico Mundo (menos para o Brasil, que antes do Energy Institute usa as mesmas séries deste atlas): antes do início da série do Energy Institute, vem em Mtep (TWh) e foi convertido uma vez para kbpd (× 20,08) e Mm³/d (× 3,1863). Na troca de fonte (1965 e 1970) há um aviso no gráfico.","s":"Shift"},
 "STEO":{"n":"EIA, Short-Term Energy Outlook, dezembro de 2026 (projeção)","d":"Petróleo em 2026 (4.532 kbpd): valor do Energy Institute de 2025 (3.881 kbpd, com condensado e LGN) vezes a variação 2025→2026 dos líquidos totais do Brasil na Table 3b (4,65 → 5,43 Mb/d; a conta do EIA inclui biocombustíveis, aqui ela entra só como variação). Modelagem de 03/12/2026, https://www.eia.gov/outlooks/steo/pdf/steo_full.pdf, sha256 c7ae559c6b1793a3. Substitui a média jan–jul/2026 da ANP, que não incluía LGN.","s":"EIA"},
 "REL":{"n":"Relatórios anuais das operadoras (Petrobras, Shell, Equinor, TotalEnergies, PRIO, Brava, Eneva, Galp, Repsol, CNOOC, CNPC) e boletins da ANP","d":"Âncoras de produção por bacia, campo e empresa; anos intermediários interpolados e reconciliados ao total nacional.","s":"Relatórios"},
 "CAP":{"n":"Estimativa do atlas pela capacidade nominal do duto, balanço regional e publicações das transportadoras (TBG, TAG, NTS, Transpetro)","d":"Fluxo médio anual estimado para dutos sem série pública completa (GASBOL usa dado publicado/EI)."},
 "BACI":{"n":"CEPII — BACI, versão 202601 (HS92)","d":"Comércio bilateral 1995–2024, conciliado pelo CEPII a partir das declarações de exportadores e importadores ao UN Comtrade. Petróleo bruto HS 2709 (7,33 barris/t), derivados HS 2710 (7,63 barris/t) e GNL HS 271111. O atlas usa o BACI para dividir por país; onde há total oficial, o total é o oficial. Método: docs/comercio-baci.md.","s":"BACI"},
 "TRD":{"n":"Comércio por país: fonte do ano no quadro TSRC de data.js","d":"Veja a coluna “Fonte do ano”."},
 "ATL":{"n":"Estimativa do atlas","d":"Valor calculado pelo atlas, sem série oficial por trás. O texto \"Como estimamos\" de cada trecho diz como foi feito.","s":"Atlas"}
};
var SERIES_SRC={
 "OIL":[[1939,1952,"IBGE","of","A"],[1953,1964,"PETRO","of","A"],[1965,2025,"EI","of","A"],[2026,2026,"STEO","est","C"]],
 "GAS":[[1955,1969,"PETRO","est","C"],[1970,2025,"EI","of","A"],[2026,2026,"ANP","est","C"]],
 "BIOFUELS":[[1990,2025,"EI","of","A"],[2026,2026,"EPE","est","C"]],
 "PRICE":[[1900,1986,"EI","of","A"],[1987,2025,"EIA","of","A"],[2026,2026,"EIA","est","C"]],
 "FX":[[1994,2025,"BCB","of","A"]],
 "FX94":[[1994,1994,"BCB","est","C"]],
 "GASEU":[[1992,2015,"FMI","of","A"],[2016,2025,"EI","of","A"]],
 "JKM":[[2009,2025,"EI","of","A"]],
 "TTOTO":[[1960,1994,"PETRO","est","C"],[1995,1999,"BACI","of","A"],[2000,2025,"ANP","of","A"]],
 "TTOTG":[[2000,2024,"EI","of","A"],[2025,2025,"EPE","est","C"]],
 "COMP":[[1953,2002,"PETRO","of","A"],[2003,2025,"REL","est","C"]],
 "BAS":[[1939,1940,"REL","est","C"],[1941,1996,"ANPPOCO","of","A"],[1997,2025,"ANPPOCO","of","A"],[2026,2026,"ANPPOCO","est","C"]],
 "FLD":[[1939,1940,"REL","est","C"],[1941,2025,"ANPPOCO","of","A"],[2026,2026,"ANPPOCO","est","C"]],
 "BASG":[[1939,2005,"REL","est","C"],[2006,2025,"ANPPOCO","of","A"],[2026,2026,"ANPPOCO","est","C"]],
 "FLDG":[[1939,2005,"REL","est","C"],[2006,2025,"ANPPOCO","of","A"],[2026,2026,"ANPPOCO","est","C"]],
 "WORLD":[[1900,1964,"OWID","of","B"],[1965,2025,"EI","of","A"],[2026,2026,"EI","est","C"]],
 "TPAIS":[[1960,1994,"ATL","est","C"],[1995,2024,"BACI","of","A"],[2025,2025,"EI","of","A"]]
};
/* SERIES_TXT: série → { primeiro ano do trecho: explicação em linguagem corrente, mostrada na faixa de cobertura } */
var SERIES_TXT={
 "OIL":{"2026":"Projeção para o ano. Partimos da produção oficial de 2025 (3,88 milhões de barris/dia) e aplicamos o crescimento que a agência de energia dos EUA (EIA) prevê para o Brasil em 2026, de 17%. Resultado: 4,53 milhões de barris/dia."},
 "GAS":{"1955":"Não há série oficial para esses anos. São valores aproximados do gás aproveitado no Recôncavo Baiano, crescendo de 0,04 para 0,21 milhão de m³/dia. Servem para dar a ordem de grandeza.","2026":"Projeção para o ano. Supusemos o gasoduto Rota 3, do pré-sal, operando a plena carga, o que leva a produção de 73 (2025) para 78 milhões de m³/dia, alta de 7%. É uma conta do atlas, não uma previsão oficial."},
 "PRICE":{"2026":"O ano não fechou. É a média dos preços mensais do Brent em 2026 já publicados, de janeiro a novembro."},
 "TTOTO":{"1960":"Não há série oficial fechada para esses anos. São valores aproximados, montados a partir de relatórios e do acervo da Petrobras."},
 "TTOTG":{"2025":"Depois do fim da série do Energy Institute, o valor do ano é uma estimativa do atlas com base nos balanços da EPE."},
 "COMP":{"2003":"Não há série oficial por empresa. Partimos de valores conhecidos em alguns anos (relatórios anuais das operadoras e boletins da ANP), interpolamos os anos do meio e ajustamos ao total nacional. “Outras” completa o total."},
 "BAS":{"1939":"Não há série oficial completa para esses anos. Partimos de valores conhecidos em alguns anos (relatórios da época) e interpolamos os anos do meio.","2026":"O ano não fechou. É a média de janeiro a setembro de 2026 dos dados por poço da ANP."},
 "FLD":{"1939":"Não há série oficial completa para esses anos. Partimos de valores conhecidos em alguns anos (relatórios da época) e interpolamos os anos do meio.","2026":"O ano não fechou. É a média de janeiro a setembro de 2026 dos dados por poço da ANP."},
 "BASG":{"1939":"Não há série oficial completa para esses anos. Partimos de valores conhecidos em alguns anos (relatórios das operadoras e boletins da ANP) e interpolamos os anos do meio.","2026":"O ano não fechou. É a média dos meses de 2026 já publicados pela ANP, por poço."},
 "FLDG":{"1939":"Não há série oficial completa para esses anos. Partimos de valores conhecidos em alguns anos (relatórios das operadoras e boletins da ANP) e interpolamos os anos do meio.","2026":"O ano não fechou. É a média dos meses de 2026 já publicados pela ANP, por poço."},
 "WORLD":{"2026":"Projeção para o ano. O petróleo do total mundial, dos blocos, do Brasil e dos países do Golfo segue a previsão da EIA de dezembro de 2026. Os demais valores são o dado de 2025 vezes a variação de uma estimativa antiga do atlas, e alguns países ficam sem valor."},
 "TPAIS":{"1960":"A base por país (BACI) começa em 1995. Antes disso, a divisão entre países parceiros é uma estimativa do atlas, sem série oficial por país."}
};
function srcAt(key,y){var a=SERIES_SRC[key]||[];for(var i=0;i<a.length;i++)if(y>=a[i][0]&&y<=a[i][1])return {k:a[i][2],t:a[i][3],n:a[i][4]};return null;}
