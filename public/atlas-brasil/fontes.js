/* fontes.js — de onde vem cada número do Atlas Geopolítico do Brasil. Lido por dados.html (página de auditoria).
   Cada fonte tem um código curto (k), usado nas células da tabela. Cada série diz, por intervalo de anos, qual fonte vale.
   tipo: "of" = dado oficial publicado; "est" = estimativa (≈); "conf" = valor oficial, mas a fonte exata ainda não foi registrada.
   Ao mudar um número em data.js, atualize aqui o intervalo e a fonte. */
var FONTES={
 GEM:{n:"Global Energy Monitor — Global Oil Infrastructure Tracker e Global Gas Infrastructure Tracker",d:"Capacidade nominal, extensão, países, proprietários e operador de dutos e terminais de GNL (campo gem de PIPES e LNG; nível A). GOIT, oleodutos de petróleo e LGN, edição de jun/2026; GGIT, gasodutos e terminais de GNL, edição de out/2026. Licença CC BY 4.0. O GEM não publica vazão: o fluxo médio anual (FLOW) segue sendo estimativa do atlas (nível C), salvo as séries marcadas m:d. Correspondência entre nomes: scripts/gem-build/mapa.mjs."},
 FMI:{n:"FMI, série “Natural gas, EU” (via FRED)",d:"Preço de importação na fronteira alemã, indexado ao petróleo, 1992–2015; desde 2016 vale o TTF (Energy Institute)."},
 EIA:{n:"U.S. Energy Information Administration (EIA) — Spot Prices, Brent (RBRTE)",d:"Preço spot do Brent, série mensal; vale desde maio de 1987. Antes disso, a série emendada do Energy Institute (até 1986). A média de 1987 usa só maio a dezembro."},
 EI:{n:"Energy Institute, Statistical Review of World Energy 2026",d:"Planilha oficial. Brasil: Produção em barris/dia (aba Oil Production - barrels: petróleo bruto, condensado e LGN) e gás natural comercializado em bcm (Gas Production - Bcm), convertido em Mm³/d (× 1000/365); biocombustíveis em kboed; preços internacionais (Brent emendado) e gás (TTF/UE e JKM). O EI cobre 1965–2025 (2025 já publicado; as estimativas anteriores da ANP foram substituídas)."},
 ANP:{n:"Agência Nacional do Petróleo, Gás Natural e Biocombustíveis (ANP) — Painel Dinâmico e Anuário Estatístico",d:"Produção histórica de petróleo (1939–1964) e gás natural (1955–1969), séries por bacia, campo e concessionário e fechamentos de 2025 (liderança de Búzios acima de 1.000 kbpd, entrada de Bacalhau e rampa da Rota 3)."},
 ANPUF:{n:"ANP, dados abertos — produção de petróleo e LGN por estado e localização (baixado em 15/12/2026)",d:"Petróleo por bacia de 1997 a 2025 (2026: média jan–out, parcial), calculado por scripts/brasil-build/anp_bacias.mjs. Vêm direto da ANP: Recôncavo (BA em terra, e no mar até 2006), Camamu-Almada (BA no mar desde 2007), Sergipe-Alagoas (SE e AL), Potiguar (RN e CE, inclusive o Ceará em águas rasas), Solimões (AM), Parnaíba (MA) e o total de Santos + Campos + Espírito Santo (ES, RJ, SP e PR no mar, mais o ES em terra). A divisão desse total do Sudeste entre as três bacias é estimativa do atlas, porque o arquivo não traz a bacia. LGN (só por estado) e óleo de xisto do Paraná ficam em linha própria. Nada é ajustado ao total do Energy Institute: a soma das bacias fica cerca de 3–4% abaixo dele e, com LGN e xisto, a ±1%. O gás por bacia não vem daqui (a ANP publica produção bruta, com reinjeção; o atlas mostra gás comercializado) e continua estimado."},
 EPE:{n:"Empresa de Pesquisa Energética (EPE) — Balanço Energético Nacional (BEN) e Plano Decenal de Expansão de Energia (PDE)",d:"Consolidação energética nacional, malha de gasodutos e oleodutos de transporte, balanço de gás natural disponível e biocombustíveis (etanol e biodiesel)."},
 MDIC:{n:"MDIC — Comex Stat (Estatísticas de Comércio Exterior do Brasil)",d:"Exportações totais de petróleo bruto e derivados e importações por país de origem (óleo leve e óleo diesel, incluindo o salto das compras da Rússia em 2023–2025)."},
 BCB:{n:"Banco Central do Brasil (BCB) — Série PTAX (média anual R$/US$)",d:"Taxa de câmbio média anual de venda, de 1994 (Plano Real) a 2025. 1994: média jul–dez (Plano Real)."},
 PETRO:{n:"Petrobras — Relatórios Anuais, Form 20-F e Acervo Histórico",d:"Produção de petróleo no período do monopólio (1953–1997) e transição (1998–2002), marcos de descoberta e produção dos grandes campos de Campos e Santos e infraestrutura de escoamento."},
 IBGE:{n:"IBGE — Estatísticas do Século XX / Anuários Estatísticos do Brasil",d:"Série histórica de extração de petróleo bruto na Bahia (Lobato, Candeias, Dom João e Água Grande) de 1939 a 1964."},
 OWID:{n:"The Shift Data Portal (antes de 1965 para petróleo e de 1970 para gás); Energy Institute depois",d:"Usado no gráfico Mundo (menos para o Brasil, que antes do Energy Institute usa as mesmas séries deste atlas): antes do início da série do Energy Institute, vem em Mtep (TWh) e foi convertido uma vez para kbpd (× 20,08) e Mm³/d (× 3,1863). Na troca de fonte (1965 e 1970) há um aviso no gráfico."},
 STEO:{n:"EIA, Short-Term Energy Outlook, dezembro de 2026 (projeção)",d:"Petróleo em 2026 (4.532 kbpd): valor do Energy Institute de 2025 (3.881 kbpd, com condensado e LGN) vezes a variação 2025→2026 dos líquidos totais do Brasil na Table 3b (4,65 → 5,43 Mb/d; a conta do EIA inclui biocombustíveis, aqui ela entra só como variação). Modelagem de 03/12/2026, https://www.eia.gov/outlooks/steo/pdf/steo_full.pdf, sha256 c7ae559c6b1793a3. Substitui a média jan–jul/2026 da ANP, que não incluía LGN."},
 REL:{n:"Relatórios anuais das operadoras (Petrobras, Shell, Equinor, TotalEnergies, PRIO, Brava, Eneva, Galp, Repsol, CNOOC, CNPC) e boletins da ANP",d:"Âncoras de produção por bacia, campo e empresa; anos intermediários interpolados e reconciliados ao total nacional. Urucu (campo de gás): gás comercializado da bacia do Solimões menos Azulão, estimativa."},
 CAP:{n:"Estimativa do atlas pela capacidade nominal do duto, balanço regional e publicações das transportadoras (TBG, TAG, NTS, Transpetro)",d:"Fluxo médio anual estimado para dutos sem série pública completa (GASBOL usa dado publicado/EI)."},
 BACI:{n:"CEPII — BACI, versão 202601 (HS92)",d:"Comércio bilateral 1995–2024, conciliado pelo CEPII a partir das declarações de exportadores e importadores ao UN Comtrade. Petróleo bruto HS 2709 (7,33 barris/t), derivados HS 2710 (7,63 barris/t) e GNL HS 271111. O atlas usa o BACI para dividir por país; onde há total oficial, o total é o oficial. Método: docs/comercio-baci.md."},
 TRD:{n:"Comércio por país: fonte do ano no quadro TSRC de data.js",d:"Veja a coluna “Fonte do ano”."}
};
/* série → [[desde, até, código da fonte, tipo], ...] */
var SERIES_SRC={
 OIL:[[1939,1952,"IBGE","of"],[1953,1964,"PETRO","of"],[1965,2025,"EI","of"],[2026,2026,"STEO","est"]],
 GAS:[[1955,1969,"PETRO","est"],[1970,2025,"EI","of"],[2026,2026,"ANP","est"]],
 BIOFUELS:[[1990,2025,"EI","of"],[2026,2026,"EPE","est"]],
 PRICE:[[1900,1986,"EI","of"],[1987,2025,"EIA","of"],[2026,2026,"EIA","est"]],
 FX:[[1994,2025,"BCB","of"]],
 FX94:[[1994,1994,"BCB","est"]],
 GASEU: [[1992, 2015, "FMI", "of"],[2016,2025,"EI","of"]],
 JKM:[[2009,2025,"EI","of"]],
 TTOTO:[[1960,1994,"PETRO","est"],[1995,1999,"BACI","of"],[2000,2025,"ANP","of"]],
 TTOTG:[[2000,2024,"EI","of"],[2025,2025,"EPE","est"]],
 COMP:[[1953,2002,"PETRO","of"],[2003,2025,"REL","est"]],
 BAS:[[1939,1996,"REL","est"],[1997,2026,"ANPUF","est"]],
 FLD:[[1939,2026,"REL","est"]],
 WORLD:[[1900, 1964, "OWID", "of"], [1965, 2025, "EI", "of"], [2026, 2026, "EI", "est"]]
};
function srcAt(key,y){var a=SERIES_SRC[key]||[];for(var i=0;i<a.length;i++)if(y>=a[i][0]&&y<=a[i][1])return {k:a[i][2],t:a[i][3]};return null;}
