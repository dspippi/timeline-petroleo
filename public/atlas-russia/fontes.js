/* GERADO por scripts/build-fontes.mjs a partir de data/canonical/registry.json. Não edite: mude o registro e rode o gerador.
   De onde vem cada número: Atlas da Rússia. Lido por dados.html, pelo selo de cobertura dos gráficos e pelo ⓘ do celular.
   SERIES_SRC: série → [[desde, até, código da fonte, tipo, nível], ...]
   tipo: "of" oficial · "esp" oficial por espelho · "est" estimativa (≈) · "conf" fonte exata a registrar. Nível: A–D. */
var FONTES={
 "GEM":{"n":"Global Energy Monitor — Global Oil Infrastructure Tracker e Global Gas Infrastructure Tracker","d":"Capacidade nominal, extensão, países, proprietários e operador de dutos e terminais de GNL (campo gem de PIPES e LNG; nível A). GOIT, oleodutos de petróleo e LGN, edição de jun/2026; GGIT, gasodutos e terminais de GNL, edição de out/2026. Licença CC BY 4.0. O GEM não publica vazão: o fluxo médio anual (FLOW) segue sendo estimativa do atlas (nível C), salvo as séries marcadas m:d. Correspondência entre nomes: scripts/gem-build/mapa.mjs."},
 "NK13":{"n":"Народное хозяйство в 1913 году (Petrogrado, 1914), p. 337–338","d":"Produção anual do Império em milhões de puds, convertida em toneladas.","s":"Anuário 1913"},
 "NKS":{"n":"Narodnoe khozyaistvo SSSR (anuários estatísticos da URSS)","d":"Produção de petróleo e gás da URSS e da RSFSR.","s":"Anuário URSS"},
 "SOV":{"n":"Narodnoe khozyaistvo SSSR (anuários estatísticos da URSS)","d":"Petróleo da URSS de 1914 a 1964. Pontos compatíveis com a série dos anuários; edição e página de cada ponto ainda não conferidas.","s":"Anuário URSS"},
 "NKR70":{"n":"Народное хозяйство РСФСР за 70 лет: статистический ежегодник (Москва: Финансы и статистика, 1987)","d":"Produção da RSFSR (a república russa dentro da URSS, não a URSS inteira) em 1960, 1965, 1970, 1975 e 1980: petróleo com condensado em toneladas (convertido a 7,33 barris/t) e gás natural em bcm. É o anuário retrospectivo da RSFSR que cobre esses anos; página e valores ainda não conferidos no exemplar. No gráfico Mundo, antes de 1985 aparece só a URSS.","s":"Anuário RSFSR"},
 "RS":{"n":"Rosstat / Ministério da Energia da Rússia (fonte exata não registrada)","d":"Valores no padrão russo (gás medido a 20 °C). Desde 30/11/2026 petróleo e gás usam o Energy Institute; Rosstat não é mais usado nas séries nacionais."},
 "EIA":{"n":"U.S. Energy Information Administration (EIA) — Spot Prices, Brent (RBRTE)","d":"Preço spot do Brent, série mensal; vale desde maio de 1987. Antes disso, a série emendada do Energy Institute (até 1986). A média de 1987 usa só maio a dezembro.","s":"EIA"},
 "EI":{"n":"Energy Institute, Statistical Review of World Energy 2026","d":"Planilha oficial. Produção em barris/dia (aba Oil Production - barrels: bruto, condensado e LGN) e gás em bcm × 1000/365 (Mm³/d), comércio (abas Oil trade movements e Gas - Trade movements) e preços (Brent emendado: EUA até 1944, Arabian Light 1945–1983, Brent desde 1984).","s":"EI"},
 "OWID":{"n":"The Shift Data Portal (antes de 1965 para petróleo e de 1970 para gás); Energy Institute depois","d":"Usado no gráfico Mundo: antes do início da série do Energy Institute, vem em Mtep (TWh) e foi convertido uma vez para kbpd (× 20,08) e Mm³/d (× 3,1863). Na troca de fonte (1965 e 1970) há um aviso no gráfico.","s":"Shift"},
 "FMI":{"n":"FMI, série “Natural gas, EU” (via FRED)","d":"Preço de importação na fronteira alemã, 1992–2015.","s":"FMI"},
 "OECD":{"n":"OECD, câmbio médio anual rublo/dólar (FRED CCUSMA02RUA618N)","d":"Rublos novos (1 novo = 1.000 antigos, 1998). Conferido em 30/11/2026: 1993–2025 iguais aos do FRED.","s":"OCDE"},
 "VT":{"n":"Vneshnyaya torgovlya SSSR (anuários do comércio exterior da URSS)","d":"Totais de exportação de 1955 a 1991.","s":"Anuário URSS"},
 "RS92":{"n":"Rosstat ≈ (1992)","d":"Ano de transição, aproximado.","s":"Rosstat"},
 "TIU":{"n":"“История тюменской нефти: добыча” (dados regionais de Tiumen) e Vestnik SurGPU","d":"Sibéria Ocidental, 1965–1985."},
 "CDU":{"n":"CDU TEK (central estatística do setor de energia) via TASS e Interfax","d":"Produção por empresa na Rússia; anos 2016 e 2021."},
 "GS":{"n":"GlobalSecurity (1997, 1999); Oil & Gas Journal (2000); Vahtra (2004) para 2002–2003","d":"Produção por empresa nos anos 1990 e início dos 2000."},
 "REL":{"n":"Relatórios anuais das empresas e imprensa especializada","d":"Âncoras por empresa, campo ou duto; anos intermediários interpolados.","s":"Relatórios"},
 "LIT":{"n":"Literatura sobre os Nobel em Baku","d":"Branobel ≈ 15–20% do petróleo do Império.","s":"Literatura"},
 "OPD":{"n":"Operadoras dos dutos (Nord Stream AG, Gazprom, GTSOU, ENTSOG, Transneft, CPC)","d":"Fluxo publicado."},
 "CAP":{"n":"Estimativa do atlas pela capacidade do duto e pelas exportações totais","d":"Sem série pública."},
 "NR":{"n":"Fonte não registrada no código","d":"Valor em uso no atlas sem a origem anotada; a conferir.","s":"Sem fonte"},
 "GZA":{"n":"Relatórios anuais do Grupo Gazprom; Interfax (2025)","d":"Campos da Gazprom em 2022–2025, ajustados à produção anual do grupo (514,8 bcm em 2021; 412,6 em 2022; 359,0 em 2023; 416,2 em 2024; ≈ 405 em 2025). Motivo: com o gás nacional na base do Energy Institute, a soma dos campos passava do total do país, porque esses campos não caíam após o corte das vendas à Europa. A proporção entre os campos foi mantida; Chayandinskoye, Kovykta e Kirinskoye ficaram fora do ajuste."},
 "BACI":{"n":"CEPII — BACI, versão 202601 (HS92)","d":"Comércio bilateral 1995–2024, conciliado pelo CEPII a partir das declarações de exportadores e importadores ao UN Comtrade. Petróleo bruto HS 2709 (7,33 barris/t), derivados HS 2710 (7,63 barris/t) e GNL HS 271111. O atlas usa o BACI para dividir por país; onde há total oficial, o total é o oficial. Método: docs/comercio-baci.md.","s":"BACI"},
 "TRD":{"n":"Comércio por país: fonte do ano no quadro TSRC de data.js","d":"Veja a coluna “Fonte do ano”."},
 "ATL":{"n":"Estimativa do atlas","d":"Valor calculado pelo atlas, sem série oficial por trás. O texto \"Como estimamos\" de cada trecho diz como foi feito.","s":"Atlas"}
};
var SERIES_SRC={
 "OIL":[[1960,1984,"NKR70","conf","D"],[1985,2025,"EI","of","A"],[2026,2026,"EI","est","C"]],
 "OILT":[[1895,1913,"NK13","of","A"],[1914,1964,"SOV","conf","D"],[1965,1991,"EI","of","A"]],
 "GAS":[[1960,1984,"NKR70","conf","D"],[1985,2025,"EI","of","A"],[2026,2026,"EI","est","C"]],
 "GAST":[[1960,1969,"NKS","of","A"],[1970,1991,"EI","of","A"]],
 "PRICE":[[1900,1986,"EI","of","A"],[1987,2025,"EIA","of","A"],[2026,2026,"EIA","est","C"]],
 "FX":[[1993,2025,"OECD","of","A"]],
 "GASEU":[[1992,2015,"FMI","of","A"],[2016,2025,"EI","of","A"]],
 "JKM":[[2009,2025,"EI","of","A"]],
 "TTOTO":[[1955,1991,"VT","of","A"],[1992,1992,"RS92","est","C"],[1993,1994,"EI","of","A"],[1995,2023,"BACI","of","A"],[2024,2025,"EI","of","A"]],
 "TTOTG":[[1970,1991,"VT","of","A"],[1992,1992,"RS92","est","C"],[1993,1999,"NR","conf","D"],[2000,2025,"EI","of","A"]],
 "COMP":[[1879,1920,"LIT","est","C"],[1993,2025,"REL","est","C"]],
 "BAS":[[1871,2025,"REL","est","C"]],
 "FLD":[[1806,2026,"REL","est","C"]],
 "WORLD":[[1900,1964,"OWID","of","B"],[1965,2025,"EI","of","A"],[2026,2026,"EI","est","C"]],
 "TPAIS":[[1955,1994,"ATL","est","C"],[1995,2024,"BACI","of","A"],[2025,2025,"EI","of","A"]]
};
/* SERIES_TXT: série → { primeiro ano do trecho: explicação em linguagem corrente, mostrada na faixa de cobertura } */
var SERIES_TXT={
 "OIL":{"1960":"Só há pontos de 5 em 5 anos, de 1960 a 1980, e só da Rússia (não da URSS inteira). São atribuídos ao anuário estatístico da república russa, mas ainda não conferimos os números no original.","2026":"Projeção para o ano. Partimos da produção oficial de 2025 (10,74 milhões de barris/dia) e aplicamos uma queda de 1,5%, o que dá 10,58. O percentual vem de uma versão anterior do atlas, e a previsão de onde ele saiu não ficou registrada."},
 "OILT":{"1914":"Produção do Império Russo e depois da URSS. Os números batem com a série dos anuários soviéticos, mas ainda não conferimos a edição e a página de cada um."},
 "GAS":{"1960":"Só há pontos de 5 em 5 anos, de 1960 a 1980, e só da Rússia (não da URSS inteira). São atribuídos ao anuário estatístico da república russa, mas ainda não conferimos os números no original.","2026":"Projeção para o ano. Partimos da produção oficial de 2025 (1.670 milhões de m³/dia) e aplicamos uma alta de 1,5%, o que dá 1.694. O percentual vem de uma versão anterior do atlas, e a previsão de onde ele saiu não ficou registrada."},
 "PRICE":{"2026":"O ano não fechou. É a média dos preços mensais do Brent em 2026 já publicados, de janeiro a novembro."},
 "TTOTO":{"1992":"1992 é o ano de transição entre a URSS e a Rússia, sem série comparável. O valor é aproximado."},
 "TTOTG":{"1992":"1992 é o ano de transição entre a URSS e a Rússia, sem série comparável. O valor é aproximado.","1993":"O número já estava no atlas sem a origem anotada. Falta achar a fonte."},
 "COMP":{"1879":"Não há série por empresa. A Branobel, dos irmãos Nobel, é estimada em cerca de 15% a 20% do petróleo do Império, conforme a literatura.","1993":"Não há série oficial por empresa. Partimos de valores conhecidos em alguns anos (relatórios das empresas e imprensa especializada), interpolamos os anos do meio e ajustamos ao total nacional. “Outras” completa o total."},
 "BAS":{"1871":"Não há série oficial completa para esses anos. Partimos de valores conhecidos em alguns anos (relatórios e literatura especializada) e interpolamos os anos do meio."},
 "FLD":{"1806":"Não há série oficial completa para esses anos. Partimos de valores conhecidos em alguns anos (relatórios e literatura especializada) e interpolamos os anos do meio."},
 "WORLD":{"2026":"Projeção para o ano. O petróleo do total mundial, dos blocos, do Brasil e dos países do Golfo segue a previsão da EIA de dezembro de 2026. Os demais valores são o dado de 2025 vezes a variação de uma estimativa antiga do atlas, e alguns países ficam sem valor."},
 "TPAIS":{"1955":"A base por país (BACI) começa em 1995. Antes disso, a divisão entre países parceiros é uma estimativa do atlas, sem série oficial por país."}
};
function srcAt(key,y){var a=SERIES_SRC[key]||[];for(var i=0;i<a.length;i++)if(y>=a[i][0]&&y<=a[i][1])return {k:a[i][2],t:a[i][3],n:a[i][4]};return null;}
