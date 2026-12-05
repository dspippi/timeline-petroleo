/* fontes.js — de onde vem cada número do Atlas Geopolítico do Brasil. Lido por dados.html (página de auditoria).
   Cada fonte tem um código curto (k), usado nas células da tabela. Cada série diz, por intervalo de anos, qual fonte vale.
   tipo: "of" = dado oficial publicado; "est" = estimativa (≈); "conf" = valor oficial, mas a fonte exata ainda não foi registrada.
   Ao mudar um número em data.js, atualize aqui o intervalo e a fonte. */
var FONTES={
 EI:{n:"Energy Institute, Statistical Review of World Energy 2026",d:"Planilha oficial. Para o Brasil: produção de petróleo em barris/dia (1965–2024), convertida para Mt/ano pelo fator padrão do atlas (KO = 20,08, pois o óleo brasileiro médio na aba em toneladas é mais pesado, ≈ 19,06 bbl/t; dividir por 20,08 garante que OIL[ano] × 20,08 reproduza exatamente a série em kbpd); produção comercializada de gás natural (Gas Production - Bcm, 1970–2024, líquida de reinjeção e queima); biocombustíveis (kboed, 1990–2024); comércio de gás por duto e GNL (2000–2024); preços internacionais de petróleo (Brent emendado) e gás (TTF/UE e JKM)."},
 ANP:{n:"Agência Nacional do Petróleo, Gás Natural e Biocombustíveis (ANP) — Painel Dinâmico e Anuário Estatístico",d:"Produção histórica de petróleo (1939–1964) e gás natural (1955–1969), produção mensal e anual por bacia e campo, participação por operadora/concessionário e estimativas de 2025 (recorde nacional com Búzios atingindo 1 Mbpd e avanço da Rota 3)."},
 EPE:{n:"Empresa de Pesquisa Energética (EPE) — Balanço Energético Nacional (BEN) e Plano Decenal de Expansão de Energia (PDE)",d:"Consolidação energética nacional, malha de gasodutos e oleodutos de transporte, balanço de gás natural disponível e biocombustíveis (etanol e biodiesel)."},
 MDIC:{n:"MDIC — Comex Stat (Estatísticas de Comércio Exterior do Brasil)",d:"Exportações totais de petróleo bruto e derivados e importações por país de origem (óleo leve e óleo diesel, incluindo o salto das compras da Rússia em 2023–2025)."},
 BCB:{n:"Banco Central do Brasil (BCB) — Série PTAX (média anual R$/US$)",d:"Taxa de câmbio média anual de venda, de 1994 (Plano Real) a 2025."},
 PETRO:{n:"Petrobras — Relatórios Anuais, Form 20-F e Acervo Histórico",d:"Produção de petróleo no período do monopólio (1953–1997) e transição (1998–2002), marcos de descoberta e produção dos grandes campos de Campos e Santos e infraestrutura de escoamento."},
 IBGE:{n:"IBGE — Estatísticas do Século XX / Anuários Estatísticos do Brasil",d:"Série histórica de extração de petróleo bruto na Bahia (Lobato, Candeias, Dom João e Água Grande) de 1939 a 1964."},
 OWID:{n:"Energy Institute via Our World in Data (antes de 1965, The Shift Data Portal)",d:"Usado no gráfico Mundo; vem em TWh e é convertido para Mtep."},
 REL:{n:"Relatórios anuais das operadoras (Petrobras, Shell, Equinor, TotalEnergies, PRIO, Brava, Eneva, Galp, Repsol, CNOOC, CNPC) e boletins da ANP",d:"Âncoras de produção por bacia, campo e empresa; anos intermediários interpolados e reconciliados ao total nacional."},
 CAP:{n:"Estimativa do atlas pela capacidade nominal do duto, balanço regional e publicações das transportadoras (TBG, TAG, NTS, Transpetro)",d:"Fluxo médio anual estimado para dutos sem série pública completa (GASBOL usa dado publicado/EI)."},
 TRD:{n:"Comércio por país: fonte do ano no quadro TSRC de data.js",d:"Veja a coluna “Fonte do ano”."}
};
/* série → [[desde, até, código da fonte, tipo], ...] */
var SERIES_SRC={
 OIL:[[1939,1952,"IBGE","of"],[1953,1964,"PETRO","of"],[1965,2024,"EI","of"],[2025,2025,"ANP","est"]],
 GAS:[[1955,1969,"PETRO","est"],[1970,2024,"EI","of"],[2025,2025,"ANP","est"]],
 BIOFUELS:[[1990,2024,"EI","of"],[2025,2025,"EPE","est"]],
 PRICE:[[1900,2024,"EI","of"],[2025,2025,"EI","conf"]],
 FX:[[1994,2025,"BCB","of"]],
 GASEU:[[1992,2015,"EI","conf"],[2016,2025,"EI","of"]],
 JKM:[[2009,2025,"EI","of"]],
 TTOTO:[[1960,1996,"PETRO","est"],[1997,2024,"MDIC","of"],[2025,2025,"MDIC","est"]],
 TTOTG:[[2000,2024,"EI","of"],[2025,2025,"EPE","est"]],
 COMP:[[1953,2002,"PETRO","of"],[2003,2025,"REL","est"]],
 BAS:[[1939,2025,"REL","est"]],
 FLD:[[1939,2026,"REL","est"]],
 WORLD:[[1900,2024,"OWID","of"]]
};
function srcAt(key,y){var a=SERIES_SRC[key]||[];for(var i=0;i<a.length;i++)if(y>=a[i][0]&&y<=a[i][1])return {k:a[i][2],t:a[i][3]};return null;}
