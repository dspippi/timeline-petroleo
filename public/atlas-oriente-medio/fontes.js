/* GERADO por scripts/build-fontes.mjs a partir de data/canonical/registry.json. Não edite: mude o registro e rode o gerador.
   De onde vem cada número: Atlas do Oriente Médio. Lido por dados.html, pelo selo de cobertura dos gráficos e pelo ⓘ do celular.
   SERIES_SRC: série → [[desde, até, código da fonte, tipo, nível], ...]
   tipo: "of" oficial · "esp" oficial por espelho · "est" estimativa (≈) · "conf" fonte exata a registrar. Nível: A–D. */
var FONTES={
 "GEM":{"n":"Global Energy Monitor — Global Oil Infrastructure Tracker e Global Gas Infrastructure Tracker","d":"Capacidade nominal, extensão, países, proprietários e operador de dutos e terminais de GNL (campo gem de PIPES e LNG; nível A). GOIT, oleodutos de petróleo e LGN, edição de jun/2026; GGIT, gasodutos e terminais de GNL, edição de out/2026. Licença CC BY 4.0. O GEM não publica vazão: o fluxo médio anual (FLOW) segue sendo estimativa do atlas (nível C), salvo as séries marcadas m:d. Correspondência entre nomes: scripts/gem-build/mapa.mjs."},
 "FMI":{"n":"FMI, série “Natural gas, EU” (via FRED)","d":"Preço de importação na fronteira alemã, indexado ao petróleo, 1992–2015; desde 2016 vale o TTF (Energy Institute).","s":"FMI"},
 "EIA":{"n":"U.S. Energy Information Administration (EIA) — Spot Prices, Brent (RBRTE)","d":"Preço spot do Brent, série mensal; vale desde maio de 1987. Antes disso, a série emendada do Energy Institute (até 1986). A média de 1987 usa só maio a dezembro.","s":"EIA"},
 "EI":{"n":"Energy Institute, Statistical Review of World Energy 2026","d":"Arábia Saudita, Irã, Iraque, Kuwait, Emirados, Catar e Omã (petróleo e gás) e Bahrein (gás): Produção em barris/dia (aba Oil Production - barrels: petróleo bruto, condensado e LGN) e gás natural comercializado em bcm (Gas Production - Bcm), convertido em Mm³/d (× 1000/365); biocombustíveis em kboed; preços internacionais (Brent emendado) e gás (TTF/UE e JKM). O petróleo do Bahrein não consta do EI: estimativa por pontos (EIA International Energy Statistics e relatórios da Bapco).","s":"EI"},
 "OWID":{"n":"The Shift Data Portal (antes de 1965 para petróleo e de 1970 para gás); Energy Institute depois","d":"Usado no gráfico Mundo: antes do início da série do Energy Institute, vem em Mtep (TWh) e foi convertido uma vez para kbpd (× 20,08) e Mm³/d (× 3,1863). Na troca de fonte (1965 e 1970) há um aviso no gráfico.","s":"Shift"},
 "STEO":{"n":"EIA, Short-Term Energy Outlook, dezembro de 2026 (projeção)","d":"Petróleo em 2026, os oito países: valor de 2025 do atlas vezes a variação 2025→2026 dos líquidos totais de cada país no STEO (Arábia Saudita 9.548 kbpd, Irã 4.091, Iraque 3.160, Kuwait 1.893, Emirados 4.052, Catar 811, Omã 1.091, Bahrein 23). O total do Golfo (24.669 kbpd) é a soma dos oito. Emirados, Catar e Omã: Table 3b; Bahrein: Table 3c. Arábia Saudita, Irã, Iraque e Kuwait: o STEO publica só os três primeiros trimestres por país; o 4º foi derivado do total da OPEP, repartido pelo peso de cada um no 3º. Modelagem de 03/12/2026, https://www.eia.gov/outlooks/steo/pdf/steo_full.pdf, sha256 c7ae559c6b1793a3.","s":"EIA"},
 "SEM26":{"n":"Gás em 2026: sem projeção do EIA","d":"O Short-Term Energy Outlook não traz produção de gás por país do Golfo. O Catar fica sem valor em 2026 (a estimativa anterior era de antes da guerra) e, por isso, o Golfo fica sem total de gás. Os demais países mantêm a estimativa anterior do atlas, feita antes da guerra.","s":"Atlas"},
 "OPEC":{"n":"OPEP — Annual Statistical Bulletin","d":"Histórico de produção, exportações e capacidade dos países membros do Golfo Pérsico. Exportações de petróleo bruto 1980–2025: Annual Statistical Bulletin 2026, Table 5.2 (kbpd; pode incluir condensado de campo e volumes em trânsito); Omã, que não é membro, consta da mesma tabela. Os parceiros do UN Comtrade dividem esse total; a diferença é \"outros/não informado\".","s":"OPEP"},
 "JODI":{"n":"Joint Organisations Data Initiative (JODI Oil & Gas)","d":"Exportações, importações e refino mensais/anuais reportados pelos países do Golfo."},
 "GIIGNL":{"n":"GIIGNL — The LNG Industry (relatórios anuais)","d":"Fluxos anuais de GNL por país exportador (Catar, Omã, Emirados) e importador (Kuwait, Ásia, Europa).","s":"GIIGNL"},
 "IMF":{"n":"FMI / bancos centrais locais / taxas de referência","d":"Taxas de câmbio médias anuais aproximadas (moeda local por dólar) para cada país do Golfo.","s":"FMI"},
 "REL":{"n":"Relatórios das estatais e operadoras (Saudi Aramco, NIOC, INOC/SOMO, KPC, ADNOC, QatarEnergy, PDO, Bapco)","d":"Âncoras de produção aproximada por campo e participação por empresa, reconciliadas ao total nacional.","s":"Relatórios"},
 "CAP":{"n":"Estimativa do atlas pela capacidade dos dutos e balanço regional","d":"Fluxo médio anual aproximado para oleodutos e gasodutos (Dolphin usa dado publicado/EI)."},
 "BACI":{"n":"CEPII — BACI, versão 202601 (HS92)","d":"Comércio bilateral 1995–2024, conciliado pelo CEPII a partir das declarações de exportadores e importadores ao UN Comtrade. Petróleo bruto HS 2709 (7,33 barris/t), derivados HS 2710 (7,63 barris/t) e GNL HS 271111. O atlas usa o BACI para dividir por país; onde há total oficial, o total é o oficial. Método: docs/comercio-baci.md.","s":"BACI"},
 "TRD":{"n":"Comércio por país: BACI 202601 (1995–2024), Energy Institute 2026 e estimativas","d":"Petróleo bruto: total nacional da OPEP (ASB 2026, Table 5.2) dividido por país com o BACI; nos anos em que o BACI soma menos de 60% ou mais de 120% desse total, vale a série anterior (UN Comtrade ou estimativa) ou fica só o total. GNL: total do EI dividido com o BACI. 2025: por região, do EI. A coluna “Fonte do ano” e o botão ⓘ do quadro de comércio dizem qual vale em cada ano."},
 "COMTRADE":{"n":"UN Comtrade (Divisão de Estatística da ONU), comtradeplus.un.org","d":"Petróleo bruto (HS 2709) e gás natural e GNL (HS 271111, 271121), em toneladas, 1988–2024. Exportação declarada pelo país ou, no espelho, importação declarada pelos parceiros. Conversão a 7,33 barris por t e ≈1,36 bcm por Mt de GNL. Não inclui triangulação nem contrabando."},
 "ATL":{"n":"Estimativa do atlas","d":"Valor calculado pelo atlas, sem série oficial por trás. O texto \"Como estimamos\" de cada trecho diz como foi feito.","s":"Atlas"}
};
var SERIES_SRC={
 "OIL":[[1912,1964,"OWID","of","B"],[1965,2025,"EI","of","A"],[2026,2026,"STEO","est","C"]],
 "GAS":[[1955,1969,"OWID","est","C"],[1970,2025,"EI","of","A"],[2026,2026,"SEM26","est","C"]],
 "PRICE":[[1900,1986,"EI","of","A"],[1987,2025,"EIA","of","A"],[2026,2026,"EIA","est","C"]],
 "FX":[[1970,2025,"IMF","est","C"]],
 "GASEU":[[1992,2015,"FMI","of","A"],[2016,2025,"EI","of","A"]],
 "JKM":[[2009,2025,"EI","of","A"]],
 "TTOTO":[[1950,1979,"OPEC","est","C"],[1980,2025,"OPEC","of","A"]],
 "TTOTG":[[1970,2025,"GIIGNL","est","C"]],
 "COMP":[[1912,2025,"REL","est","C"]],
 "BAS":[[1912,2025,"EI","of","A"]],
 "FLD":[[1912,2025,"REL","est","C"]],
 "WORLD":[[1900,1964,"OWID","of","B"],[1965,2025,"EI","of","A"],[2026,2026,"EI","est","C"]],
 "TPAIS":[[1950,1994,"ATL","est","C"],[1995,2024,"BACI","of","A"],[2025,2025,"EI","of","A"]]
};
/* SERIES_TXT: série → { primeiro ano do trecho: explicação em linguagem corrente, mostrada na faixa de cobertura } */
var SERIES_TXT={
 "OIL":{"2026":"Projeção para o ano. Partimos da produção de 2025 de cada país e aplicamos a variação que a agência de energia dos EUA (EIA) prevê para 2026, já com a guerra e o fechamento de Ormuz. Para Arábia Saudita, Irã, Iraque e Kuwait, o 4º trimestre foi calculado por nós. O total do Golfo é a soma dos oito países."},
 "GAS":{"1955":"Não há série oficial por país para esses anos. Os valores vêm de uma compilação histórica (The Shift Data Portal), publicada em toneladas equivalentes de petróleo e convertida por nós para m³/dia.","2026":"Não há previsão oficial de gás por país do Golfo para 2026. Mantivemos as projeções que o atlas já tinha, feitas antes da guerra, então podem estar altas. O Catar ficou sem valor e, por isso, não há total do Golfo."},
 "PRICE":{"2026":"O ano não fechou. É a média dos preços mensais do Brent em 2026 já publicados, de janeiro a novembro."},
 "FX":{"1970":"Taxas médias anuais aproximadas, da moeda de cada país por dólar, a partir do FMI e dos bancos centrais."},
 "TTOTO":{"1950":"Antes de 1980 não usamos o total oficial da OPEP. São valores aproximados do atlas."},
 "TTOTG":{"1970":"Valores aproximados das exportações de gás, montados a partir dos relatórios anuais do GIIGNL (associação dos importadores de GNL)."},
 "COMP":{"1912":"Não há série oficial por empresa. Partimos de valores conhecidos em alguns anos (relatórios das estatais e operadoras), interpolamos os anos do meio e ajustamos ao total nacional. “Outras” completa o total."},
 "FLD":{"1912":"Não há série oficial completa para esses anos. Partimos de valores conhecidos em alguns anos (relatórios das estatais e operadoras) e interpolamos os anos do meio."},
 "WORLD":{"2026":"Projeção para o ano. O petróleo do total mundial, dos blocos, do Brasil e dos países do Golfo segue a previsão da EIA de dezembro de 2026. Os demais valores são o dado de 2025 vezes a variação de uma estimativa antiga do atlas, e alguns países ficam sem valor."},
 "TPAIS":{"1950":"A base por país (BACI) começa em 1995. Antes disso, a divisão entre países parceiros é uma estimativa do atlas, sem série oficial por país."}
};
function srcAt(key,y){var a=SERIES_SRC[key]||[];for(var i=0;i<a.length;i++)if(y>=a[i][0]&&y<=a[i][1])return {k:a[i][2],t:a[i][3],n:a[i][4]};return null;}
