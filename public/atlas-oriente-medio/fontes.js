/* GERADO por scripts/build-fontes.mjs a partir de data/canonical/registry.json. Não edite: mude o registro e rode o gerador.
   De onde vem cada número: Atlas do Oriente Médio. Lido por dados.html, pelo selo de cobertura dos gráficos e pelo ⓘ do celular.
   SERIES_SRC: série → [[desde, até, código da fonte, tipo, nível], ...]
   tipo: "of" oficial · "esp" oficial por espelho · "est" estimativa (≈) · "conf" fonte exata a registrar. Nível: A–D. */
var FONTES={
 "FMI":{"n":"FMI, série “Natural gas, EU” (via FRED)","d":"Preço de importação na fronteira alemã, indexado ao petróleo, 1992–2015; desde 2016 vale o TTF (Energy Institute)."},
 "EIA":{"n":"U.S. Energy Information Administration (EIA) — Spot Prices, Brent (RBRTE)","d":"Preço spot do Brent, série mensal; vale desde maio de 1987. Antes disso, a série emendada do Energy Institute (até 1986). A média de 1987 usa só maio a dezembro."},
 "EI":{"n":"Energy Institute, Statistical Review of World Energy 2026","d":"Arábia Saudita, Irã, Iraque, Kuwait, Emirados, Catar e Omã (petróleo e gás) e Bahrein (gás): Produção em barris/dia (aba Oil Production - barrels: petróleo bruto, condensado e LGN) e gás natural comercializado em bcm (Gas Production - Bcm), convertido em Mm³/d (× 1000/365); biocombustíveis em kboed; preços internacionais (Brent emendado) e gás (TTF/UE e JKM). O petróleo do Bahrein não consta do EI: estimativa por pontos (EIA International Energy Statistics e relatórios da Bapco)."},
 "OWID":{"n":"The Shift Data Portal (antes de 1965 para petróleo e de 1970 para gás); Energy Institute depois","d":"Usado no gráfico Mundo: antes do início da série do Energy Institute, vem em Mtep (TWh) e foi convertido uma vez para kbpd (× 20,08) e Mm³/d (× 3,1863). Na troca de fonte (1965 e 1970) há um aviso no gráfico."},
 "OPEC":{"n":"OPEP — Annual Statistical Bulletin","d":"Histórico de produção, exportações e capacidade dos países membros do Golfo Pérsico. Exportações de petróleo bruto 1980–2025: Annual Statistical Bulletin 2026, Table 5.2 (kbpd; pode incluir condensado de campo e volumes em trânsito); Omã, que não é membro, consta da mesma tabela. Os parceiros do UN Comtrade dividem esse total; a diferença é \"outros/não informado\"."},
 "JODI":{"n":"Joint Organisations Data Initiative (JODI Oil & Gas)","d":"Exportações, importações e refino mensais/anuais reportados pelos países do Golfo."},
 "GIIGNL":{"n":"GIIGNL — The LNG Industry (relatórios anuais)","d":"Fluxos anuais de GNL por país exportador (Catar, Omã, Emirados) e importador (Kuwait, Ásia, Europa)."},
 "IMF":{"n":"FMI / bancos centrais locais / taxas de referência","d":"Taxas de câmbio médias anuais aproximadas (moeda local por dólar) para cada país do Golfo."},
 "REL":{"n":"Relatórios das estatais e operadoras (Saudi Aramco, NIOC, INOC/SOMO, KPC, ADNOC, QatarEnergy, PDO, Bapco)","d":"Âncoras de produção aproximada por campo e participação por empresa, reconciliadas ao total nacional."},
 "CAP":{"n":"Estimativa do atlas pela capacidade dos dutos e balanço regional","d":"Fluxo médio anual aproximado para oleodutos e gasodutos (Dolphin usa dado publicado/EI)."},
 "TRD":{"n":"Comércio por país: UN Comtrade (1988–2024), Energy Institute (gás, 2025) e estimativas","d":"Cada ano é de uma origem: dado do UN Comtrade aprovado pela regra de cobertura (80–130% do total declarado pelo país), matriz de gás do Energy Institute 2025, ou estimativa do atlas (≈). A coluna “Fonte do ano” e o botão ⓘ do quadro de comércio dizem qual, com o texto completo. Detalhes na aba de fontes."},
 "COMTRADE":{"n":"UN Comtrade (Divisão de Estatística da ONU), comtradeplus.un.org","d":"Petróleo bruto (HS 2709) e gás natural e GNL (HS 271111, 271121), em toneladas, 1988–2024. Exportação declarada pelo país ou, no espelho, importação declarada pelos parceiros. Conversão a 7,33 barris por t e ≈1,36 bcm por Mt de GNL. Não inclui triangulação nem contrabando."}
};
var SERIES_SRC={
 "OIL":[[1912,1964,"OWID","of","B"],[1965,2025,"EI","of","A"],[2026,2026,"EI","est","C"]],
 "GAS":[[1955,1969,"OPEC","est","C"],[1970,2025,"EI","of","A"],[2026,2026,"EI","est","C"]],
 "PRICE":[[1900,1986,"EI","of","A"],[1987,2025,"EIA","of","A"],[2026,2026,"EIA","est","C"]],
 "FX":[[1970,2025,"IMF","est","C"]],
 "GASEU":[[1992,2015,"FMI","of","A"],[2016,2025,"EI","of","A"]],
 "JKM":[[2009,2025,"EI","of","A"]],
 "TTOTO":[[1950,1979,"OPEC","est","C"],[1980,2025,"OPEC","of","A"]],
 "TTOTG":[[1970,2025,"GIIGNL","est","C"]],
 "COMP":[[1912,2025,"REL","est","C"]],
 "BAS":[[1912,2025,"EI","of","A"]],
 "FLD":[[1912,2025,"REL","est","C"]],
 "WORLD":[[1900,1964,"OWID","of","B"],[1965,2025,"EI","of","A"],[2026,2026,"EI","est","C"]]
};
function srcAt(key,y){var a=SERIES_SRC[key]||[];for(var i=0;i<a.length;i++)if(y>=a[i][0]&&y<=a[i][1])return {k:a[i][2],t:a[i][3],n:a[i][4]};return null;}
