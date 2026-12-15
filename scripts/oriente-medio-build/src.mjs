// Fonte do conteúdo do Atlas do Oriente Médio. Edite AQUI e rode: node scripts/oriente-medio-build/build.mjs
// (public/atlas-oriente-medio/data.js é gerado; não editar à mão.)
// Coordenadas [lon, lat] e volumes marcados com ≈ são aproximações para estudo.

export const PAISES = [
  { k: "sa", iso: "682", n: "Arábia Saudita", cor: "#1b7f4b", v: [45.0, 24.2, 4.6] },
  { k: "ir", iso: "364", n: "Irã", cor: "#c0392b", v: [53.7, 32.4, 4.5] },
  { k: "iq", iso: "368", n: "Iraque", cor: "#b9770e", v: [43.7, 33.0, 5.2] },
  { k: "kw", iso: "414", n: "Kuwait", cor: "#2471a3", v: [47.6, 29.3, 7.2] },
  { k: "ae", iso: "784", n: "Emirados Árabes", cor: "#7d3c98", v: [54.2, 24.2, 6.2] },
  { k: "qa", iso: "634", n: "Catar", cor: "#8e2442", v: [51.3, 25.5, 6.8] },
  { k: "om", iso: "512", n: "Omã", cor: "#117a65", v: [56.0, 21.0, 5.4] },
  { k: "bh", iso: "048", n: "Bahrein", cor: "#7f8c8d", v: [50.55, 26.05, 8] },
];

export const PAISES_EXTRA = {
  eg: "Egito",
  il: "Israel",
  sy: "Síria",
  ye: "Iêmen",
};

// Omã (petróleo e gás) e Bahrein (gás) estão no Statistical Review 2026 do EI e vêm de scripts/world-build/ei_prod.json (ver build.mjs).
// Aqui ficam só o que o EI não traz: o petróleo do Bahrein (estimativa por pontos, em kbpd; EIA International Energy Statistics e relatórios da Bapco)
// e o valor de 2026 de Omã e do Bahrein (projeção, kbpd e Mm³/d), já que o EI termina em 2025.
export const PROD_EXTRA = {
  om: { o: [[2026, 990]], g: [[2026, 124]] },
  bh: { o: [[1933, 1], [1938, 23], [1950, 30], [1960, 45], [1970, 77], [1980, 49], [1990, 42], [2000, 38], [2010, 45], [2020, 45], [2025, 40], [2026, 39]],
        g: [[2026, 49]] },
};

// Projeção 2026 pelo EIA STEO de dezembro de 2026 (modelagem de 03/12/2026), líquidos totais, aplicada como variação sobre o valor do EI de 2025.
// https://www.eia.gov/outlooks/steo/pdf/steo_full.pdf · sha256 c7ae559c6b1793a3e39ed30a0ffae867df4e5b56a705239eb51d8c2d7adfe2d5
// Catar: Table 3b, 0,83 (2026) / 1,88 (2025) × 1.838 kbpd (EI 2025).
// Golfo: 24,38 / 30,515 (= 0,799) × 30.895 kbpd (soma 2025 do atlas). 24,38 = Arábia Saudita, Irã, Iraque e Kuwait 18,27
// (Table 3c, 1º–3º tri; 4º tri = total OPEP menos os demais membros no nível do 3º tri) + Emirados 4,18 + Catar 0,83 + Omã 1,10 (Table 3b);
// o Bahrein fica fora da razão. O total NÃO é a soma dos países: o 2026 dos outros países ainda é estimativa anterior à guerra.
export const PROJ_STEO_2026 = { paises: { qa: 811 }, regiao: 24680 };

// Governantes: [nome, início, fim, título]. Anos fracionários = meados do ano.
export const LIDERES = {
  "": [ // visão Região: a potência/ordem dominante
    ["Impérios otomano e safávida", 1299, 1798, "Ordem imperial"],
    ["Penetração europeia", 1798, 1918, "Declínio otomano"],
    ["Mandatos e protetorados", 1918, 1946, "Ordem britânica e francesa"],
    ["Hegemonia britânica", 1946, 1971, "Retirada gradual do Reino Unido"],
    ["Guerra Fria e revoluções", 1971, 1991, "EUA × URSS"],
    ["Ordem norte-americana", 1991, 2011, "Unipolaridade"],
    ["Ordem multipolar", 2011, 2027, "EUA, China, Rússia e potências regionais"],
  ],
  sa: [
    ["Sob influência otomana", 1299, 1744, "Emirados locais"],
    ["1º Estado saudita", 1744, 1818, "Pacto Al Saud–Wahhab"],
    ["2º Estado e rivais", 1818, 1902, "Al Saud e Al Rashid"],
    ["Abdulaziz (Ibn Saud)", 1902, 1953.85, "Fundador; rei desde 1932"],
    ["Saud", 1953.85, 1964.85, "Rei"],
    ["Faisal", 1964.85, 1975.2, "Rei"],
    ["Khalid", 1975.2, 1982.45, "Rei"],
    ["Fahd", 1982.45, 2005.6, "Rei"],
    ["Abdullah", 2005.6, 2015.05, "Rei"],
    ["Salman / MBS", 2015.05, 2027, "Rei Salman; Mohammed bin Salman governa de fato desde 2017"],
  ],
  ir: [
    ["Antes dos safávidas", 1299, 1501, "Ilcanato e timúridas"],
    ["Safávidas", 1501, 1736, "O xiismo duodecimano vira religião de Estado"],
    ["Afsháridas e Zand", 1736, 1789, "Nader Xá e sucessores"],
    ["Qajar", 1789, 1925, "Xás"],
    ["Reza Xá", 1925, 1941.7, "Pahlavi"],
    ["Mohammad Reza Xá", 1941.7, 1979.1, "Pahlavi"],
    ["Khomeini", 1979.1, 1989.45, "Líder Supremo"],
    ["Ali Khamenei", 1989.45, 2026.16, "Líder Supremo; morto no ataque de 28/2/2026"],
    ["Mojtaba Khamenei", 2026.18, 2027, "Líder Supremo desde março de 2026"],
  ],
  iq: [
    ["Domínio otomano", 1299, 1918, "Províncias de Mossul, Bagdá e Basra"],
    ["Mandato britânico", 1918, 1932, "Faisal I rei desde 1921"],
    ["Monarquia hachemita", 1932, 1958.55, "Reis"],
    ["Qasim", 1958.55, 1963.1, "República"],
    ["Instabilidade e 1º Baath", 1963.1, 1968.55, "Irmãos Arif"],
    ["al-Bakr", 1968.55, 1979.55, "Partido Baath"],
    ["Saddam Hussein", 1979.55, 2003.3, "Ditadura"],
    ["Ocupação e transição", 2003.3, 2006.4, "Coalizão liderada pelos EUA"],
    ["República parlamentar", 2006.4, 2027, "Partilha de cargos entre xiitas, sunitas e curdos"],
  ],
  kw: [
    ["Xeicado (Al Sabah)", 1299, 1899, "Al Sabah governam desde o séc. XVIII"],
    ["Protetorado britânico", 1899, 1961.45, "Al Sabah"],
    ["Abdullah III", 1961.45, 1965.9, "1º emir independente"],
    ["Sabah III", 1965.9, 1977.99, "Emir"],
    ["Jaber III", 1977.99, 2006.05, "Emir; exílio em 1990–91"],
    ["Sabah IV", 2006.05, 2020.75, "Emir"],
    ["Nawaf / Meshal", 2020.75, 2027, "Emires"],
  ],
  ae: [
    ["Xeicados da costa", 1299, 1820, "Qawasim e Bani Yas"],
    ["Estados da Trégua", 1820, 1971.9, "Proteção britânica"],
    ["Zayed", 1971.9, 2004.85, "1º presidente da federação"],
    ["Khalifa", 2004.85, 2022.4, "Presidente"],
    ["Mohamed bin Zayed", 2022.4, 2027, "Presidente"],
  ],
  qa: [
    ["Domínios regionais", 1299, 1868, "Al Khalifa e outros"],
    ["Al Thani sob otomanos", 1868, 1916, "Xeiques"],
    ["Protetorado britânico", 1916, 1971.7, "Al Thani"],
    ["Ahmad bin Ali", 1971.7, 1972.15, "Emir; independência em 3/9/1971, deposto por Khalifa em 22/2/1972"],
    ["Khalifa bin Hamad", 1972.15, 1995.5, "Emir"],
    ["Hamad bin Khalifa", 1995.5, 2013.5, "Emir"],
    ["Tamim", 2013.5, 2027, "Emir"],
  ],
  om: [
    ["Imamato ibadita", 1299, 1507, "Imãs eleitos"],
    ["Domínio português em Mascate", 1507, 1650, "Portugal"],
    ["Imamato e Al Said", 1650, 1891, "Império marítimo até Zanzibar"],
    ["Sultanato sob proteção britânica", 1891, 1970.55, "Al Said"],
    ["Qaboos", 1970.55, 2020.05, "Sultão"],
    ["Haitham", 2020.05, 2027, "Sultão"],
  ],
  bh: [
    ["Domínios persas e portugueses", 1299, 1783, "Ilhas disputadas"],
    ["Al Khalifa", 1783, 1971.6, "Proteção britânica desde 1861"],
    ["Isa bin Salman", 1971.6, 1999.2, "Emir"],
    ["Hamad", 1999.2, 2027, "Emir; rei desde 2002"],
  ],
};

export const REGIMES = {
  pre: { n: "Antes do petróleo", c: "#8d8d8d", dono: "Governantes locais e impérios.", risco: "—", renda: "Tributos, comércio, pérolas e peregrinação.", pro: "—", con: "—" },
  conc: { n: "Concessões a companhias estrangeiras", c: "#8d6e63", dono: "O Estado, mas a concessionária controla a produção e o preço por 60 a 75 anos.", risco: "Da companhia.", renda: "Royalty fixo por tonelada (cerca de 4 xelins-ouro).", pro: "Capital e tecnologia sem risco para o governo.", con: "Renda pequena e nenhum controle sobre volumes." },
  meio: { n: "Divisão 50/50 e criação da OPEP", c: "#2471a3", dono: "Concessionárias, com lucro repartido ao meio.", risco: "Da companhia.", renda: "Imposto de 50% sobre o lucro, calculado sobre o preço publicado pelas companhias.", pro: "Salto de receita a partir de 1950.", con: "Preço ainda decidido pelas companhias (Sete Irmãs)." },
  nac: { n: "Participação e nacionalização", c: "#b03a2e", dono: "Estatais nacionais (NIOC, INOC, KPC, Aramco, ADNOC, QGPC).", risco: "Do Estado ou de parceiras minoritárias.", renda: "Quase toda a renda petrolífera.", pro: "Controle de volumes, preços e investimento.", con: "O orçamento passa a depender do preço do barril (Estado rentista)." },
  opep: { n: "Cotas da OPEP", c: "#1b7f4b", dono: "Estatais nacionais.", risco: "Estatais e sócias (contratos de serviço ou partilha).", renda: "Do Estado.", pro: "Coordenação para sustentar preços.", con: "Desrespeito frequente às cotas; guerras de preço." },
  opp: { n: "OPEP+ e diversificação", c: "#7d3c98", dono: "Estatais, algumas com ações em bolsa (Aramco, 2019).", risco: "Estatais e parceiras.", renda: "Estado; fundos soberanos.", pro: "Aliança com a Rússia desde 2016 e expansão em gás.", con: "Concorrência do xisto e transição energética." },
};

// Régua de regimes: [de, até, chave, texto]
export const REGL = {
  "": [[1299, 1900, "pre", "Economia pré-petróleo"], [1901, 1949, "conc", "D'Arcy (1901) inaugura a era das concessões"], [1950, 1971, "meio", "Acordo 50/50 (1950) e OPEP (1960)"], [1972, 1981, "nac", "Nacionalizações e choques do petróleo"], [1982, 2015, "opep", "Sistema de cotas da OPEP"], [2016, 2026, "opp", "OPEP+ com a Rússia"]],
  sa: [[1299, 1932, "pre", "Antes da concessão"], [1933, 1949, "conc", "Concessão à SOCAL (1933), depois Aramco"], [1950, 1972, "meio", "50/50 em dezembro de 1950"], [1973, 1981, "nac", "Participação gradual até 100% da Aramco (1980)"], [1982, 2015, "opep", "Arábia Saudita como produtor de ajuste"], [2016, 2026, "opp", "OPEP+, IPO da Aramco (2019)"]],
  ir: [[1299, 1900, "pre", "Antes da concessão"], [1901, 1950, "conc", "Concessão D'Arcy / APOC / AIOC"], [1951, 1953, "nac", "Nacionalização de Mossadegh"], [1954, 1972, "meio", "Consórcio internacional de 1954"], [1973, 1981, "nac", "NIOC assume; revolução de 1979"], [1982, 2015, "opep", "Guerra, sanções e cotas"], [2016, 2026, "opp", "Sanções e exportação para a China"]],
  iq: [[1299, 1924, "pre", "Antes da concessão"], [1925, 1949, "conc", "Concessão à Turkish / Iraq Petroleum Company"], [1950, 1971, "meio", "50/50 (1952) e Lei 80 (1961)"], [1972, 1981, "nac", "IPC nacionalizada em 1972"], [1982, 2015, "opep", "Guerras, embargo e contratos de serviço"], [2016, 2026, "opp", "OPEP+ com cumprimento irregular"]],
  kw: [[1299, 1933, "pre", "Antes da concessão"], [1934, 1950, "conc", "Kuwait Oil Company (BP + Gulf)"], [1951, 1974, "meio", "50/50 em 1951"], [1975, 1981, "nac", "Nacionalização total em 1975"], [1982, 2015, "opep", "KPC e cotas"], [2016, 2026, "opp", "OPEP+"]],
  ae: [[1299, 1938, "pre", "Antes da concessão"], [1939, 1965, "conc", "Concessões à IPC (ADPC) e ADMA"], [1966, 1972, "meio", "50/50 em Abu Dhabi"], [1973, 1981, "nac", "ADNOC (1971) chega a 60% em 1974"], [1982, 2015, "opep", "Participação minoritária estrangeira mantida"], [2016, 2026, "opp", "OPEP+ e expansão de capacidade"]],
  qa: [[1299, 1934, "pre", "Economia de pérolas"], [1935, 1951, "conc", "Concessão à Anglo-Persian/IPC"], [1952, 1973, "meio", "50/50 em 1952"], [1974, 1981, "nac", "QGPC assume 100% (1976–77)"], [1982, 2015, "opep", "North Field e GNL"], [2016, 2026, "opp", "Saída da OPEP (2019); líder em GNL"]],
  om: [[1299, 1924, "pre", "Antes das concessões"], [1925, 1966, "conc", "Concessões e exploração (PDO)"], [1967, 1973, "meio", "Primeira exportação em 1967"], [1974, 1981, "nac", "Estado com 60% da PDO"], [1982, 2015, "opep", "Fora da OPEP"], [2016, 2026, "opp", "Membro não OPEP da OPEP+"]],
  bh: [[1299, 1929, "pre", "Economia de pérolas"], [1930, 1951, "conc", "Bapco (SOCAL): 1º petróleo árabe do Golfo"], [1952, 1974, "meio", "50/50 em 1952"], [1975, 1981, "nac", "Estado assume a produção"], [1982, 2015, "opep", "Fora da OPEP"], [2016, 2026, "opp", "Membro não OPEP da OPEP+"]],
};

// Campos: [nome, t, país, lon, lat, descoberta, produção, resumo, [ops: [de, até, operadora, regime]]]
export const CAMPOS = [
  ["Ghawar", "oil", "sa", 49.4, 25.4, 1948, 1951, "maior campo convencional de petróleo do mundo (≈ 280 km de comprimento); por décadas respondeu por cerca de metade da produção saudita", [[1948, 1980, "Aramco (SOCAL, Texaco, Exxon, Mobil)", "conc"], [1980, null, "Saudi Aramco (estatal)", "nac"]]],
  ["Abqaiq", "oil", "sa", 49.68, 25.95, 1940, 1946, "campo gigante e sede da maior usina de estabilização de petróleo do mundo, onde o óleo cru perde o gás e o enxofre dissolvidos antes de ser exportado", [[1940, 1980, "Aramco", "conc"], [1980, null, "Saudi Aramco", "nac"]]],
  ["Dammam (poço nº 7)", "oil", "sa", 50.13, 26.32, 1938, 1938, "o \"Poço da Prosperidade\": primeiro petróleo comercial saudita", [[1933, 1944, "CASOC (SOCAL e Texaco)", "conc"], [1944, 1980, "Aramco", "conc"], [1980, null, "Saudi Aramco", "nac"]]],
  ["Safaniya", "oil", "sa", 49.0, 28.2, 1951, 1957, "maior campo marítimo de petróleo do mundo", [[1951, 1980, "Aramco", "conc"], [1980, null, "Saudi Aramco", "nac"]]],
  ["Khurais", "oil", "sa", 48.1, 25.1, 1957, 1963, "reativado em 2009 com injeção de água; atacado em 2019", [[1957, 1980, "Aramco", "conc"], [1980, null, "Saudi Aramco", "nac"]]],
  ["Shaybah", "oil", "sa", 54.0, 22.5, 1968, 1998, "no meio das dunas do Rub' al-Khali, junto à fronteira com os Emirados; tão isolado que só entrou em produção 30 anos depois da descoberta", [[1968, 1980, "Aramco", "conc"], [1980, null, "Saudi Aramco", "nac"]]],
  ["Jafurah", "gas", "sa", 49.8, 24.6, 2014, 2025, "maior reserva de gás de xisto do Oriente Médio; o gás deve substituir o petróleo queimado nas usinas elétricas sauditas e liberar mais óleo para exportar", [[2014, null, "Saudi Aramco", "opp"]]],
  ["Khafji", "oil", "kw", 49.0, 28.55, 1960, 1961, "campo marítimo da Zona Neutra, cuja produção é dividida meio a meio entre Arábia Saudita e Kuwait; ficou parado de 2014 a 2020 por desacordo entre os dois países", [[1960, 2000, "Arabian Oil Co. (Japão)", "conc"], [2000, null, "Saudi Aramco e KOC (operação conjunta)", "opep"]]],
  ["Masjed Soleyman", "oil", "ir", 49.3, 31.95, 1908, 1912, "primeiro grande petróleo do Oriente Médio (26 de maio de 1908)", [[1908, 1951, "APOC / AIOC (britânica)", "conc"], [1951, 1954, "NIOC", "nac"], [1954, 1973, "Consórcio iraniano (BP, Shell e majors)", "meio"], [1973, null, "NIOC", "nac"]]],
  ["Gachsaran", "oil", "ir", 50.8, 30.35, 1928, 1940, "um dos maiores campos do Irã, nas dobras dos montes Zagros", [[1928, 1951, "AIOC", "conc"], [1951, 1954, "NIOC", "nac"], [1954, 1973, "Consórcio iraniano", "meio"], [1973, null, "NIOC", "nac"]]],
  ["Agha Jari", "oil", "ir", 49.83, 30.7, 1938, 1944, "um dos campos gigantes que fizeram da província do Khuzistão o centro do petróleo iraniano", [[1938, 1951, "AIOC", "conc"], [1951, 1954, "NIOC", "nac"], [1954, 1973, "Consórcio iraniano", "meio"], [1973, null, "NIOC", "nac"]]],
  ["Ahvaz", "oil", "ir", 48.7, 31.35, 1958, 1959, "maior campo de petróleo do Irã", [[1958, 1973, "Consórcio iraniano", "meio"], [1973, null, "NIOC", "nac"]]],
  ["South Pars", "gas", "ir", 52.5, 26.8, 1990, 2002, "lado iraniano do maior campo de gás do mundo, compartilhado com o Catar (que o chama de North Field); sob sanções, o Irã o desenvolveu mais devagar que o vizinho", [[1990, null, "NIOC / Pars Oil & Gas", "opep"]]],
  ["Azadegan", "oil", "ir", 47.9, 31.3, 1999, 2008, "gigante na fronteira com o Iraque", [[1999, null, "NIOC", "opep"]]],
  ["Kirkuk", "oil", "iq", 44.35, 35.55, 1927, 1934, "o jorro de Baba Gurgur (1927) abre o petróleo iraquiano; a cidade é disputada entre o governo de Bagdá e os curdos", [[1927, 1972, "IPC (BP, Shell, CFP, Exxon, Mobil e Gulbenkian)", "conc"], [1972, null, "INOC / North Oil Co.", "nac"]]],
  ["Rumaila", "oil", "iq", 47.35, 30.2, 1953, 1954, "maior campo produtor do Iraque; avança sob a fronteira com o Kuwait, e a acusação de que o Kuwait o explorava pelo seu lado foi um dos pretextos da invasão de 1990", [[1953, 1961, "Basrah Petroleum (IPC)", "conc"], [1961, 2009, "INOC / Basra Oil", "nac"], [2009, null, "BP e CNPC em contrato de serviço com a Basra Oil", "opep"]]],
  ["Zubair", "oil", "iq", 47.7, 30.4, 1949, 1951, "primeiro campo produtor do sul do Iraque", [[1949, 1973, "Basrah Petroleum (IPC)", "conc"], [1973, 2010, "INOC / Basra Oil", "nac"], [2010, null, "Eni com a Basra Oil", "opep"]]],
  ["West Qurna", "oil", "iq", 47.3, 31.0, 1973, 1999, "extensão norte de Rumaila, uma das maiores reservas do mundo", [[1973, 2010, "INOC / Basra Oil", "nac"], [2010, null, "Basra Oil com ExxonMobil, Lukoil e PetroChina", "opep"]]],
  ["Majnoon", "oil", "iq", 47.6, 31.05, 1976, 2013, "descoberto pela Braspetro (Petrobras) em 1976, num pântano junto à fronteira com o Irã; foi frente de batalha na guerra Irã–Iraque", [[1976, 1980, "Braspetro (contrato de serviço com a INOC)", "nac"], [1980, null, "INOC / Basra Oil", "opep"]]],
  ["Burgan", "oil", "kw", 47.95, 29.0, 1938, 1946, "segundo maior campo convencional do mundo; tropas iraquianas incendiaram centenas de seus poços na retirada de 1991", [[1938, 1975, "KOC (BP e Gulf)", "conc"], [1975, null, "KOC / KPC (estatal)", "nac"]]],
  ["Raudhatain", "oil", "kw", 47.7, 29.85, 1955, 1959, "principal campo do norte do Kuwait", [[1955, 1975, "KOC (BP e Gulf)", "conc"], [1975, null, "KOC / KPC", "nac"]]],
  ["Bab (Murban)", "oil", "ae", 53.8, 23.9, 1954, 1963, "primeira produção em terra de Abu Dhabi; dá nome ao petróleo Murban", [[1954, 1974, "ADPC (grupo IPC)", "conc"], [1974, null, "ADNOC (com sócias minoritárias)", "nac"]]],
  ["Bu Hasa", "oil", "ae", 53.1, 23.5, 1962, 1965, "maior campo terrestre dos Emirados em produção", [[1962, 1974, "ADPC", "conc"], [1974, null, "ADNOC (com sócias)", "nac"]]],
  ["Zakum", "oil", "ae", 53.7, 24.9, 1963, 1967, "um dos maiores campos marítimos do mundo", [[1963, 1974, "ADMA (BP e CFP)", "conc"], [1974, null, "ADNOC (com sócias)", "nac"]]],
  ["Umm Shaif", "oil", "ae", 53.1, 25.15, 1958, 1962, "primeiro petróleo de Abu Dhabi, no mar", [[1958, 1974, "ADMA (BP e CFP)", "conc"], [1974, null, "ADNOC (com sócias)", "nac"]]],
  ["Fateh", "oil", "ae", 54.6, 25.6, 1966, 1969, "deu a Dubai renda de petróleo a partir de 1969; a produção hoje é pequena, e a economia do emirado vive de porto, comércio e finanças", [[1966, 2007, "Dubai Petroleum (Conoco e sócias)", "conc"], [2007, null, "Dubai Petroleum (estatal)", "opep"]]],
  ["Dukhan", "oil", "qa", 50.8, 25.4, 1939, 1949, "primeiro campo do Catar, descoberto quando a pesca de pérolas, base da economia, quebrava com a concorrência das pérolas cultivadas japonesas", [[1939, 1976, "Petroleum Development Qatar (IPC)", "conc"], [1976, null, "QGPC / QatarEnergy", "nac"]]],
  ["North Field", "gas", "qa", 52.0, 26.3, 1971, 1991, "maior reservatório do mundo de gás não associado (que não sai junto com o petróleo); base do GNL do Catar e também de ≈ 750–800 kbpd de condensados e LGN contabilizados na produção líquida do país", [[1971, 1976, "Shell", "conc"], [1976, null, "QGPC / QatarEnergy (sócias no GNL)", "nac"]]],
  ["Fahud", "oil", "om", 56.5, 22.35, 1964, 1967, "primeira grande produção de Omã", [[1964, 1974, "PDO (Shell e sócias)", "conc"], [1974, null, "PDO (Estado 60%, Shell 34%)", "nac"]]],
  ["Marmul", "oil", "om", 55.2, 18.15, 1956, 1980, "óleo pesado do sul, que só flui com técnicas de recuperação avançada, como injeção de vapor e de polímeros", [[1956, 1974, "Dhofar Cities Service e PDO", "conc"], [1974, null, "PDO", "nac"]]],
  ["Khazzan", "gas", "om", 56.0, 22.0, 2000, 2017, "gás de reservatório fechado (Bloco 61, ampliado com a fase Ghazeer em 2020), em rocha pouco permeável que exige poços horizontais e fraturamento; abastece o GNL e a indústria de Omã", [[2000, null, "BP e OQ", "opep"]]],
  ["Awali (Jebel Dukhan)", "oil", "bh", 50.55, 26.03, 1932, 1933, "primeiro petróleo da costa árabe do Golfo (1932), descoberto quando a pesca de pérolas entrava em crise", [[1930, 1975, "Bapco (SOCAL/Caltex)", "conc"], [1975, null, "Bapco (estatal)", "nac"]]],
  ["Wafra", "oil", "kw", 47.9, 28.62, 1954, 1954, "campo terrestre da Zona Neutra, operado pela Getty Oil desde 1954 e hoje pela Chevron; parado de 2015 a 2020 por desacordo entre Arábia Saudita e Kuwait", [[1954, null, "Chevron (operadora; Zona Neutra)", "opep"]]],
  ["Manifa", "oil", "sa", 48.98, 27.72, 1957, 1964, "campo de óleo pesado em águas rasas; produziu pouco a partir de 1964, foi fechado nos anos 1980 e voltou em 2013, com dezenas de ilhas artificiais ligadas por aterros", [[1957, 1980, "Aramco", "conc"], [1980, null, "Saudi Aramco", "nac"]]],
  ["Al Shaheen", "oil", "qa", 51.93, 26.6, 1992, 1994, "maior campo de petróleo do Catar, a cerca de 80 km ao norte de Doha; a descoberta formal foi em 1992", [[1992, 2017, "Maersk Oil (partilha com a QP)", "opep"], [2017, null, "North Oil Company (QatarEnergy 70%, TotalEnergies 30%)", "opp"]]],
  ["Yibal", "oil", "om", 56.0, 22.17, 1962, 1969, "descoberto pela Shell no interior de Omã; teve pico de 225 mil bpd em 1997 após poços horizontais e depois declinou", [[1962, 1974, "PDO (Shell e sócias)", "conc"], [1974, null, "PDO (Estado omani e Shell)", "nac"]]],
  // --- Arábia Saudita (óleo offshore/costeiro e gás não associado) ---
  ["Qatif", "oil", "sa", 49.95, 26.62, 1945, 1945, "grande campo costeiro ao norte de Dammam, modernizado em 2004 num megaprojeto de ≈ 500 kbpd de petróleo Arab Light e Medium", [[1945, 1980, "Aramco", "conc"], [1980, null, "Saudi Aramco", "nac"]]],
  ["Abu Safah", "oil", "sa", 50.52, 26.95, 1963, 1966, "campo marítimo entre a Arábia Saudita e o Bahrein, operado pela Aramco (≈ 300 kbpd); metade da receita sustenta o orçamento público do Bahrein, superando em várias vezes a produção terrestre bareinita", [[1963, 1980, "Aramco", "meio"], [1980, null, "Saudi Aramco (partilha com o Bahrein)", "nac"]]],
  ["Berri", "oil", "sa", 49.72, 27.08, 1964, 1967, "campo costeiro e marítimo vizinho ao polo petroquímico de Jubail, produtor de óleo leve e objeto de expansão para ≈ 500 kbpd", [[1964, 1980, "Aramco", "meio"], [1980, null, "Saudi Aramco", "nac"]]],
  ["Zuluf", "oil", "sa", 49.25, 28.40, 1965, 1973, "supergigante marítimo no norte do Golfo Pérsico (≈ 800 kbpd, em expansão para ≈ 1,4 Mb/d), um dos cinco maiores campos offshore do planeta", [[1965, 1980, "Aramco", "meio"], [1980, null, "Saudi Aramco", "nac"]]],
  ["Marjan", "oil", "sa", 49.62, 28.45, 1967, 1973, "supergigante offshore saudita (≈ 500 kbpd, em ampliação para 800 kbpd) que compartilha a mesma estrutura geológica com o campo iraniano de Forouzan", [[1967, 1980, "Aramco", "meio"], [1980, null, "Saudi Aramco", "nac"]]],
  ["Ghawar Khuff (Hawiyah e Haradh)", "gas", "sa", 49.15, 24.45, 1975, 2001, "reservatórios profundos de gás não associado (formação Khuff) sob o sul de Ghawar; viabilizaram as grandes usinas de gás de Hawiyah (2001) e Haradh (2003) no Master Gas System", [[1975, 1980, "Aramco", "nac"], [1980, null, "Saudi Aramco", "opep"]]],
  ["Karan", "gas", "sa", 49.85, 27.75, 2006, 2011, "primeiro campo marítimo de gás não associado desenvolvido pela Arábia Saudita, processado em Khursaniyah para geração elétrica e petroquímica", [[2006, null, "Saudi Aramco", "opep"]]],
  ["Hasbah e Arabiyah", "gas", "sa", 49.78, 28.12, 2008, 2016, "campos gigantes marítimos de gás ácido no norte do Golfo que abastecem os complexos de tratamento de Wasit e Fadhili", [[2008, null, "Saudi Aramco", "opp"]]],
  ["Midyan", "gas", "sa", 35.15, 28.45, 1992, 2016, "único campo comercial de gás em produção na costa saudita do Mar Vermelho e Golfo de Aqaba, abastecendo termelétricas no noroeste (região de Tabuk e NEOM)", [[1992, null, "Saudi Aramco", "opp"]]],
  // --- Irã (supergigantes do Khuzistão, offshore completo e gás pré-South Pars) ---
  ["Marun", "oil", "ir", 49.18, 31.15, 1963, 1966, "segundo maior campo produtor histórico do Khuzistão (superou 1,3 Mb/d nos anos 1970 e ainda produz ≈ 500 kbpd), com importante capa profunda de gás", [[1963, 1973, "Consórcio iraniano", "meio"], [1973, null, "NIOC", "nac"]]],
  ["Karanj e Parsi", "oil", "ir", 49.65, 30.95, 1963, 1964, "par de campos gigantes nos contrafortes do Zagros cuja pressão é sustentada por reinjeção maciça de gás natural", [[1963, 1973, "Consórcio iraniano", "meio"], [1973, null, "NIOC", "nac"]]],
  ["Rag Sefid", "oil", "ir", 49.68, 30.40, 1964, 1966, "grande campo de petróleo e gás entre Agha Jari e o Golfo Pérsico", [[1964, 1973, "Consórcio iraniano", "meio"], [1973, null, "NIOC", "nac"]]],
  ["Dorood e Soroush", "oil", "ir", 50.18, 29.28, 1961, 1964, "principais campos marítimos do norte do Golfo iraniano, junto à Ilha de Kharg; bombardeados na guerra Irã–Iraque e reabilitados nos anos 2000 em contratos com Total e Shell", [[1961, 1979, "NIOC e IPAC (Pan American)", "meio"], [1979, null, "NIOC / IOOC", "opep"]]],
  ["Salman", "oil", "ir", 53.15, 25.55, 1965, 1968, "campo offshore na linha mediana do Golfo, contínuo ao campo de Abu Al Bukhoosh (Abu Dhabi); suas plataformas foram atingidas pela Marinha dos EUA na Operação Praying Mantis (1988)", [[1965, 1979, "NIOC e LAPCO", "meio"], [1979, null, "NIOC / IOOC", "opep"]]],
  ["Forouzan", "oil", "ir", 49.75, 28.52, 1966, 1974, "campo marítimo iraniano que divide o mesmo reservatório com o supergigante saudita Marjan, no meio do Golfo", [[1966, 1979, "NIOC e IPAC (Pan American)", "meio"], [1979, null, "NIOC / IOOC", "opep"]]],
  ["Yadavaran", "oil", "ir", 48.03, 30.85, 2000, 2012, "supergigante da bacia de West Karun junto à fronteira do Iraque, desenvolvido em parceria com a estatal chinesa Sinopec sob sanções ocidentais", [[2000, 2007, "NIOC", "opep"], [2007, null, "Sinopec e NIOC", "opp"]]],
  ["Khangiran (Sarakhs)", "gas", "ir", 60.80, 36.45, 1968, 1983, "principal polo de gás do nordeste do Irã (Khorasan), responsável pelo abastecimento de Mashhad e integrado ao nó fronteiriço com o Turcomenistão", [[1968, null, "NIOC", "opep"]]],
  ["Kangan e Nar", "gas", "ir", 52.15, 27.85, 1973, 1984, "campos gigantes terrestres na província de Bushehr que sustentaram a expansão da rede iraniana de gás (IGAT-2) por quase duas décadas antes de South Pars", [[1973, null, "NIOC", "opep"]]],
  ["Tabnak", "gas", "ir", 53.15, 27.60, 1999, 2003, "maior campo terrestre de gás doce (sem enxofre) do sul do Irã, nas dobras do Zagros ao norte de Assaluyeh", [[1999, null, "NIOC", "opep"]]],
  ["Kish", "gas", "ir", 54.00, 26.53, 1968, 2028, "reserva gigante de gás sob a Ilha de Kish, perto do Estreito de Ormuz, cujo desenvolvimento em grande escala permaneceu travado por falta de financiamento externo", [[1968, null, "NIOC", "opp"]], { st: "dev" }],
  // --- Iraque (Maysan, centro, Curdistão e campos de gás) ---
  ["Buzurgan (Maysan)", "oil", "iq", 47.45, 32.15, 1969, 1976, "complexo de campos na fronteira com o Irã (Buzurgan, Fakka e Abu Ghirab), descoberto pela francesa Elf/ERAP e hoje operado pela estatal chinesa CNOOC", [[1969, 1977, "INOC e ERAP / Elf", "nac"], [1977, 2010, "INOC / Maysan Oil", "opep"], [2010, null, "CNOOC com a Maysan Oil", "opp"]]],
  ["East Baghdad", "oil", "iq", 44.52, 33.42, 1976, 1989, "gigante alongado sob a periferia leste e norte de Bagdá, cuja produção saltou na década de 2020 sob operação da chinesa ZhenHua", [[1976, 2018, "INOC / Midland Oil", "opep"], [2018, null, "ZhenHua (CNPC) com a Midland Oil", "opp"]]],
  ["Halfaya", "oil", "iq", 47.42, 31.66, 1976, 2012, "supergigante da província de Maysan operado pela PetroChina (CNPC); tornou-se um dos quatro maiores campos produtores do Iraque (≈ 380 kbpd)", [[1976, 2010, "INOC / Maysan Oil", "opep"], [2010, null, "PetroChina (CNPC), TotalEnergies e Petronas com a Maysan Oil", "opp"]]],
  ["Gharraf", "oil", "iq", 46.12, 31.52, 1984, 2013, "principal campo em produção na província de Dhi Qar (entre o Tigre e o Eufrates), desenvolvido por Petronas e JAPEX", [[1984, 2010, "INOC", "opep"], [2010, null, "Dhi Qar Oil com Petronas e JAPEX", "opp"]]],
  ["Khurmala (Curdistão)", "oil", "iq", 44.12, 35.98, 1935, 2008, "domo noroeste da grande estrutura de Kirkuk administrado pelo Governo Regional do Curdistão; ponto inicial do oleoduto curdo até Fishkhabur", [[1935, 1972, "IPC", "conc"], [1972, 2008, "INOC / North Oil Co.", "nac"], [2008, null, "KAR Group (KRG)", "opp"]]],
  ["Tawke e Shaikan (Curdistão)", "oil", "iq", 42.95, 37.02, 2006, 2007, "principais campos descobertos após 2003 no Curdistão iraquiano, operados por companhias independentes em contratos de partilha com Erbil", [[2006, null, "DNO e Gulf Keystone (KRG)", "opp"]]],
  ["Khor Mor (Curdistão)", "gas", "iq", 44.82, 35.16, 1928, 2008, "principal campo de gás e condensado em operação no Iraque, responsável por ≈ 75% da geração elétrica do Curdistão; sofreu repetidos ataques de drones e foguetes entre 2022 e 2026", [[2007, null, "Dana Gas e Crescent Petroleum (KRG)", "opp"]]],
  ["Siba", "gas", "iq", 48.05, 30.30, 1968, 2018, "campo de gás não associado e condensado ao sul de Basra, junto ao Shatt al-Arab", [[2011, null, "Basra Oil e Kuwait Energy", "opp"]]],
  ["Akkas", "gas", "iq", 41.12, 34.18, 1992, 2027, "maior reserva de gás livre do Iraque federal, no deserto ocidental de Anbar perto da fronteira síria; teve obras interrompidas pelo Estado Islâmico em 2014 e retomadas em 2024", [[1992, null, "Midland Oil (INOC)", "opp"]], { st: "dev" }],
  // --- Kuwait (norte/oeste e gás jurássico + Dorra/Arash) ---
  ["Sabriyah e Bahrah", "oil", "kw", 47.88, 29.80, 1957, 1962, "grande complexo petrolífero do norte do Kuwait, vizinho a Raudhatain", [[1957, 1975, "KOC (BP e Gulf)", "meio"], [1975, null, "KOC / KPC", "nac"]]],
  ["Minagish e Umm Gudair", "oil", "kw", 47.56, 29.02, 1959, 1960, "principais campos do oeste e sudoeste do Kuwait, mantidos por projetos de injeção de água e recuperação secundária", [[1959, 1975, "KOC (BP e Gulf)", "meio"], [1975, null, "KOC / KPC", "nac"]]],
  ["Jurássico Norte (Kuwait)", "gas", "kw", 47.80, 29.92, 2006, 2008, "reservatórios profundos, quentes e ácidos (Sabriyah, Umm Niqa e Dhabi) que deram ao Kuwait sua primeira produção expressiva de gás não associado", [[2006, null, "KOC / KPC", "opp"]]],
  ["Dorra (Arash)", "gas", "kw", 49.45, 28.80, 1967, 2029, "campo marítimo de gás e condensado na Zona Neutra offshore desenvolvido por Kuwait e Arábia Saudita, mas reivindicado pelo Irã como Arash, foco de tensão diplomática no norte do Golfo", [[1967, 2000, "Arabian Oil Co.", "conc"], [2022, null, "KPC e Saudi Aramco (disputado pelo Irã)", "opp"]], { st: "dev" }],
  // --- Emirados Árabes Unidos (Asab, offshore recente e campos de gás ácido) ---
  ["Asab", "oil", "ae", 54.35, 23.30, 1965, 1973, "um dos três pilares terrestres históricos do petróleo Murban em Abu Dhabi, ao lado de Bu Hasa e Bab", [[1965, 1974, "ADPC (grupo IPC)", "meio"], [1974, null, "ADNOC (com sócias)", "nac"]]],
  ["Al Dabb'iya e Rumaitha", "oil", "ae", 54.12, 24.22, 1969, 2006, "polo costeiro e de recifes rasos a sudoeste da cidade de Abu Dhabi, operado com poços horizontais a partir de ilhas e aterros ambientalmente sensíveis", [[1969, 1974, "ADPC", "meio"], [1974, null, "ADNOC Onshore (com sócias)", "opp"]]],
  ["SARB e Umm Lulu", "oil", "ae", 53.05, 24.92, 1969, 2018, "campos offshore desenvolvidos com ilhas artificiais para elevar a capacidade de produção dos Emirados rumo a 5 Mb/d", [[2013, null, "ADNOC Offshore (com sócias)", "opp"]]],
  ["Sajaa (Sharjah)", "gas", "ae", 55.73, 25.31, 1980, 1982, "maior campo de gás e condensado dos Emirados do Norte, descoberto pela Amoco no interior de Sharjah", [[1980, 2010, "BP / Amoco Sharjah", "opep"], [2010, null, "ADNOC / SNOC (Sharjah)", "opp"]]],
  ["Habshan e Bab (Gás)", "gas", "ae", 53.65, 23.80, 1954, 1984, "reservatórios profundos Thamama e Khuff sob Bab e Habshan, principal base terrestre histórica do gás natural de Abu Dhabi", [[1974, null, "ADNOC Gas (ex-GASCO)", "nac"]]],
  ["Shah (Al Hosn)", "gas", "ae", 53.85, 22.88, 1966, 2015, "megaprojeto no deserto ao sul de Liwa que processa gás ultra-ácido (23% de gás sulfídrico), transformando os Emirados também num dos maiores exportadores mundiais de enxofre", [[2011, null, "ADNOC e Occidental (Al Hosn Gas)", "opp"]]],
  ["Hail e Ghasha", "gas", "ae", 52.75, 24.50, 1969, 2028, "megaprojeto marítimo de gás ácido de Abu Dhabi (com captura de carbono), peça central para eliminar a necessidade de importar gás nos Emirados", [[2023, null, "ADNOC com Eni, TotalEnergies, PTTEP e Lukoil", "opp"]], { st: "dev" }],
  // --- Catar (campos marítimos históricos da Shell) ---
  ["Idd El Shargi", "oil", "qa", 52.38, 25.48, 1960, 1964, "primeiro campo marítimo de petróleo do Catar, descoberto pela Shell em 1960, revitalizado pela Occidental a partir de 1994 e retomado pela QatarEnergy em 2019", [[1960, 1977, "Shell Company of Qatar", "conc"], [1977, 1994, "QGPC", "nac"], [1994, 2019, "Occidental Petroleum (partilha com a QP)", "opep"], [2019, null, "QatarEnergy", "opp"]]],
  ["Bul Hanine e Maydan Mahzam", "oil", "qa", 52.62, 25.50, 1963, 1965, "campos marítimos descobertos pela Shell nos anos 1960 e 1970 a leste da península catari, escoados pelo terminal da Ilha de Halul", [[1963, 1977, "Shell Company of Qatar", "conc"], [1977, null, "QGPC / QatarEnergy", "nac"]]],
  // --- Omã (gigantes de EOR a vapor/solar e campos centrais de gás) ---
  ["Qarn Alam", "oil", "om", 57.08, 21.38, 1972, 1975, "polo petrolífero do centro de Omã célebre pelo primeiro grande projeto mundial de drenagem gravitacional assistida por injeção de vapor em carbonatos fraturados", [[1972, 1974, "PDO (Shell e sócias)", "conc"], [1974, null, "PDO (Estado 60%, Shell 34%)", "nac"]]],
  ["Lekhwair", "oil", "om", 55.38, 23.70, 1968, 1976, "principal campo produtor do noroeste de Omã, junto à fronteira com Abu Dhabi, expandido com injeção de água nos anos 1990", [[1968, 1974, "PDO (Shell e sócias)", "conc"], [1974, null, "PDO", "nac"]]],
  ["Nimr e Amal", "oil", "om", 55.72, 18.62, 1980, 1986, "polo de óleo pesado no sul de Omã onde funciona a usina solar térmica gigante Miraah, que usa espelhos no deserto para gerar o vapor injetado nos poços", [[1980, null, "PDO", "opep"]]],
  ["Mukhaizna", "oil", "om", 56.38, 19.34, 1975, 2000, "campo gigante de óleo pesado no centro-sul de Omã; após injeção maciça de vapor com a Occidental (2005), tornou-se o maior produtor individual de petróleo do país", [[1975, 2005, "PDO", "opep"], [2005, null, "Occidental Petroleum e OQ", "opp"]]],
  ["Saih Rawl e Saih Nihayda", "gas", "om", 57.20, 21.65, 1972, 1999, "principais campos profundos de gás e condensado da bacia central omani, desenvolvidos no fim dos anos 1990 para viabilizar o terminal exportador de GNL de Qalhat", [[1972, null, "PDO (Estado omani e Shell)", "opep"]]],
  ["Mabrouk (Bloco 10)", "gas", "om", 56.55, 21.85, 1979, 2023, "grande reserva profunda de gás natural desenvolvida pela Shell com a estatal OQ para suprir a indústria nacional e o bunkering de GNL em Sohar", [[1979, 2021, "PDO", "opep"], [2021, null, "Shell, OQ e Marsa", "opp"]]],
  // --- Bahrein (gás profundo Khuff e descoberta offshore) ---
  ["Awali Khuff (Gás do Bahrein)", "gas", "bh", 50.56, 25.97, 1949, 1970, "reservatório profundo de gás não associado sob a ilha do Bahrein; sustenta desde 1970 a geração elétrica, o refino e a grande fundição de alumínio Alba", [[1949, 1975, "Bapco", "meio"], [1975, null, "Bapco Energies (estatal)", "nac"]]],
  ["Khalij al-Bahrain", "oil", "bh", 50.32, 26.25, 2018, 2029, "grande recurso marítimo de óleo de xisto e gás profundo anunciado em 2018 a oeste da ilha, ainda sem produção comercial pelo alto custo de extração", [[2018, null, "Bapco Energies", "opp"]], { st: "und" }],
  // --- Entorno do Oriente Médio no mapa (Mediterrâneo Oriental, Golfo de Suez, Síria e Iêmen) ---
  ["Belayim e El Morgan", "oil", "eg", 33.30, 28.45, 1955, 1957, "principal província petrolífera histórica do Egito, no Golfo de Suez, operada em parcerias com a italiana Eni (Petrobel) e a BP/Amoco (GUPCO)", [[1955, null, "Eni (Petrobel) e BP (GUPCO) com a EGPC", "nac"]]],
  ["Zohr", "gas", "eg", 31.82, 33.43, 2015, 2017, "maior campo de gás natural já descoberto no Mar Mediterrâneo, operado pela Eni; transformou o balanço elétrico egípcio e reativou as plantas de GNL do Nilo", [[2015, null, "Eni, BP e EGAS (Petrobel)", "opp"]]],
  ["Tamar", "gas", "il", 34.25, 32.98, 2009, 2013, "campo em águas profundas do Mediterrâneo Oriental que deu a Israel autossuficiência em gás natural após o colapso das entregas egípcias pelo Sinai", [[2009, 2020, "Chevron / Noble Energy e sócias", "opp"], [2020, null, "Chevron, Isramco e Mubadala", "opp"]]],
  ["Leviathan", "gas", "il", 34.02, 33.03, 2010, 2019, "maior campo de gás de Israel; abastece o mercado interno e sustenta as exportações por gasoduto para o Egito (via EMG) e a Jordânia (via Gasoduto Árabe)", [[2010, 2020, "Chevron / Noble Energy, NewMed e Ratio", "opp"], [2020, null, "Chevron, NewMed e Ratio", "opp"]]],
  ["Suwaydiyah (Rumeilan)", "oil", "sy", 42.15, 36.96, 1959, 1968, "maior campo do extremo nordeste da Síria, junto à fronteira iraquiana e turca; permaneceu sob controle curdo (SDF) durante a guerra civil síria", [[1959, 2012, "SPC (estatal síria)", "nac"], [2012, null, "SPC / Administração curda do nordeste sírio", "opp"]]],
  ["Al-Omar (Deir ez-Zor)", "oil", "sy", 40.62, 35.08, 1987, 1989, "principal polo de óleo leve do vale do Eufrates na Síria, descoberto pela Shell; foi tomado pelo Estado Islâmico (2014–2017) e depois ocupado por forças curdas e dos EUA", [[1987, 2012, "Shell e SPC (Al-Furat)", "opep"], [2012, null, "SPC / Forças locais (SDF)", "opp"]]],
  ["Marib (Alif)", "oil", "ye", 45.75, 15.55, 1984, 1986, "primeiro petróleo comercial do Iêmen, descoberto pela Hunt Oil no interior; a província de Marib tornou-se a principal frente estratégica da guerra civil desde 2015", [[1984, 2005, "Hunt Oil", "opep"], [2005, null, "SEPOC (estatal iemenita)", "opp"]]],
  ["Masila", "oil", "ye", 49.15, 15.65, 1990, 1993, "maior bacia produtora do leste do Iêmen (Hadramaute); suas exportações marítimas pararam após ataques de drones houthis aos portos do sul em 2022", [[1990, 2011, "Nexen (Canadá)", "opep"], [2011, null, "PetroMasila (estatal iemenita)", "opp"]]],
];

// Dutos: {n, t, y, yEnd?, st?, yp?, ops, desc, L}
// Rotas detalhadas seguindo estações de bombeamento, vales, passos de montanha e travessias submarinas reais.
export const DUTOS = [
  // ---------- OLEODUTOS HISTÓRICOS E ATIVOS ----------
  {
    n: "Masjed Soleyman – Abadan",
    t: "oil",
    y: 1912,
    ops: [[1912, 1951, "APOC / AIOC"], [1951, null, "NIOC"]],
    desc: "Primeiro oleoduto da região (≈ 210 km), descendo os contrafortes do Zagros pelo vale do Karun até a refinaria de Abadan.",
    L: [[
      [49.30, 31.94], [49.14, 31.78], [48.96, 31.62], [48.84, 31.50], [48.70, 31.34],
      [48.57, 31.05], [48.44, 30.76], [48.35, 30.52], [48.28, 30.34],
    ]],
  },
  {
    n: "Kirkuk – Haifa (IPC)",
    t: "oil",
    y: 1934,
    st: "destruido",
    yEnd: 1948,
    ops: [[1934, 1948, "IPC"]],
    desc: "Ramal sul da IPC (≈ 1.000 km), de K1 (Kirkuk) por K2–K3 e estações H1–H5 pelo deserto da Jordânia até Haifa; O Iraque parou de bombear em 1948, com a guerra árabe-israelense, e o ramal nunca mais funcionou.",
    L: [[
      [44.31, 35.52], [43.92, 35.24], [43.41, 34.91], [42.90, 34.50], [42.37, 34.08],
      [41.44, 33.81], [40.62, 33.38], [39.67, 32.97], [38.92, 32.74], [38.20, 32.54],
      [37.13, 32.18], [36.55, 32.26], [36.21, 32.34], [35.85, 32.55], [35.56, 32.62],
      [35.30, 32.61], [35.06, 32.79],
    ]],
  },
  {
    n: "Kirkuk – Trípoli (IPC)",
    t: "oil",
    y: 1934,
    st: "destruido",
    yEnd: 1981,
    ops: [[1934, 1972, "IPC"], [1972, 1981, "INOC / Síria / Líbano"]],
    desc: "Ramal norte da IPC (≈ 856 km), seguindo K1–K3 e estações T1–T4 pelo deserto sírio (Palmira e corredor de Homs) até Trípoli, no Líbano. Parou no início dos anos 1980, quando a Síria, aliada do Irã na guerra Irã–Iraque, fechou a passagem do petróleo iraquiano.",
    L: [[
      [44.31, 35.52], [43.92, 35.24], [43.41, 34.91], [42.90, 34.50], [42.37, 34.08],
      [41.33, 34.23], [40.15, 34.38], [39.42, 34.46], [38.75, 34.53], [38.18, 34.52],
      [37.63, 34.52], [37.15, 34.62], [36.71, 34.73], [36.27, 34.63], [35.85, 34.45],
    ]],
  },
  {
    n: "Arábia Saudita – Bahrein (AB)",
    t: "oil",
    y: 1945,
    ops: [[1945, 1980, "Aramco / Bapco"], [1980, null, "Saudi Aramco / Bapco"]],
    desc: "Primeiro oleoduto internacional submarino do Golfo (112 km na linha modernizada AB-4 de 2018), levando óleo de Abqaiq à refinaria de Sitra, no Bahrein.",
    L: [[
      [49.68, 25.93], [49.90, 26.08], [50.10, 26.22], [50.21, 26.19],
      [50.35, 26.15], [50.48, 26.13], [50.62, 26.12],
    ]],
  },
  {
    n: "Abqaiq – Ras Tanura / Ju'aymah",
    t: "oil",
    y: 1945,
    ops: [[1945, 1980, "Aramco"], [1980, null, "Saudi Aramco"]],
    desc: "Liga Ghawar e o complexo de Abqaiq aos terminais de Ras Tanura e Ju'aymah, na costa do Golfo, por onde sai a maior parte do petróleo que a Arábia Saudita exporta.",
    L: [
      [[49.40, 25.40], [49.55, 25.68], [49.68, 25.93], [49.85, 26.15], [49.98, 26.36], [50.03, 26.54], [50.16, 26.64]],
      [[49.98, 26.36], [49.96, 26.58], [49.96, 26.80]],
    ],
  },
  {
    n: "Tapline (Trans-Arabian)",
    t: "oil",
    y: 1950,
    st: "destruido",
    yEnd: 1990,
    ops: [[1950, 1990, "Tapline (sócias da Aramco)"]],
    desc: [
      "1.660 km de Abqaiq ao terminal de Zahrani, perto de Sídon (Líbano), passando por Qaisumah, Rafha, Badanah, Turaif, Jordânia, Síria e Colinas de Golã. Levar o óleo por terra até o Mediterrâneo poupava a volta pela península e o pedágio do Canal de Suez.",
      "Depois de 1967, o trecho do Golã ficou em território ocupado por Israel, e o duto continuou funcionando. Com a guerra civil libanesa e o frete marítimo mais barato dos superpetroleiros, o trecho até o Líbano parou nos anos 1970 e 1980. O ramal até a Jordânia funcionou até 1990, quando os sauditas o cortaram porque a Jordânia apoiou o Iraque na invasão do Kuwait.",
    ],
    L: [[
      [49.68, 25.93], [49.42, 26.58], [48.88, 27.12], [48.10, 27.55], [47.12, 27.95],
      [46.12, 28.31], [44.82, 28.98], [43.51, 29.64], [42.26, 30.32], [41.02, 30.99],
      [39.84, 31.34], [38.66, 31.67], [37.55, 32.02], [36.65, 32.35], [36.22, 32.52],
      [35.82, 33.12], [35.58, 33.34], [35.34, 33.49],
    ]],
  },
  {
    n: "Kirkuk – Baniyas",
    t: "oil",
    y: 1952,
    st: "destruido",
    yEnd: 2003,
    ops: [[1952, 1972, "IPC"], [1972, 2003, "Iraque e Síria"]],
    desc: "Saída do petróleo iraquiano pela Síria (890 km, de K3 por T4 e Homs até Baniyas). Fechou em 1976, por briga sobre tarifas, e em 1982, quando a Síria apoiou o Irã na guerra; voltou a operar em 2000, à margem das sanções da ONU, e foi atingida na invasão de 2003.",
    L: [[
      [44.31, 35.52], [43.92, 35.24], [43.41, 34.91], [42.90, 34.50], [42.37, 34.08],
      [41.33, 34.23], [40.15, 34.38], [38.75, 34.53], [37.63, 34.52], [36.71, 34.73],
      [36.32, 34.88], [36.08, 35.04], [35.95, 35.19],
    ]],
  },
  {
    n: "Sistema Kharg (Khuzistão–Ilha de Kharg)",
    t: "oil",
    y: 1960,
    ops: [[1960, 1973, "Consórcio iraniano"], [1973, null, "NIOC"]],
    desc: "Principal via de exportação do Irã: reúne o óleo de Ahvaz, Agha Jari e Gachsaran em Goreh e Ganaveh e cruza sob o mar até a Ilha de Kharg, onde o fundo é profundo o bastante para receber superpetroleiros.",
    L: [
      [[48.70, 31.35], [49.25, 31.02], [49.83, 30.70], [50.15, 30.32], [50.41, 29.95], [50.52, 29.58], [50.42, 29.40], [50.32, 29.24]],
      [[50.80, 30.35], [50.62, 30.15], [50.41, 29.95]],
    ],
  },
  {
    n: "Omã: Linha Principal (Marmul–Fahud–Mina al-Fahal)",
    t: "oil",
    y: 1967,
    ops: [[1967, null, "PDO (Estado e Shell)"]],
    desc: "Eixo central do petróleo omani: liga Fahud (1967) e os campos pesados do sul em Marmul (1980) pelo passo de Sumail ao terminal de Mina al-Fahal, perto de Mascate. O terminal fica no Golfo de Omã, já fora do Estreito de Ormuz.",
    L: [[
      [55.20, 18.15], [55.78, 18.92], [56.25, 19.82], [56.72, 20.68], [57.05, 21.37],
      [56.82, 21.92], [56.50, 22.35], [57.05, 22.62], [57.58, 22.85], [57.92, 23.16],
      [58.18, 23.42], [58.53, 23.63],
    ]],
  },
  {
    n: "Eilat – Ashkelon (Trans-Israel)",
    t: "oil",
    y: 1968,
    ops: [[1968, 1979, "EAPC (Irã e Israel)"], [1979, null, "EAPC (Israel)"]],
    desc: "254 km do Mar Vermelho ao Mediterrâneo pelo vale de Arava e Negev; construído em segredo por Irã e Israel para levar o petróleo iraniano à Europa depois que Suez fechou, em 1967. Com a revolução de 1979, o Irã rompeu com Israel, e a sociedade terminou em décadas de disputa judicial. Hoje o duto também funciona no sentido inverso, do Mediterrâneo para o Mar Vermelho.",
    L: [[
      [34.94, 29.53], [35.02, 30.08], [35.15, 30.68], [34.98, 30.98],
      [34.78, 31.18], [34.65, 31.42], [34.54, 31.64],
    ]],
  },
  {
    n: "Oleoduto Estratégico (Iraque Norte–Sul)",
    t: "oil",
    y: 1975,
    ops: [[1975, null, "INOC / SOMO"]],
    desc: "Linha reversível de 655 km entre K3 (Haditha), Rumaila e Al Faw, criada para que o Iraque escolha a saída conforme a situação política: o óleo do norte pode descer para o Golfo, e o do sul pode subir até a linha da Turquia.",
    L: [[
      [42.37, 34.08], [42.83, 33.64], [43.30, 33.42], [43.75, 33.00], [44.02, 32.61],
      [44.34, 31.99], [44.82, 31.62], [45.28, 31.32], [46.25, 31.04], [46.88, 30.62],
      [47.35, 30.20], [47.92, 30.12], [48.48, 29.97],
    ]],
  },
  {
    n: "Kirkuk – Ceyhan",
    t: "oil",
    y: 1977,
    ops: [[1977, null, "SOMO (Iraque) e Botaş (Turquia)"]],
    desc: "970 km em duas linhas paralelas de Kirkuk por Baiji, Mossul, Fishkhabur e o sudeste da Turquia até o terminal de Ceyhan, no Mediterrâneo, principal saída do petróleo do norte do Iraque. O trecho iraquiano foi danificado em 2014, na guerra contra o Estado Islâmico, e daí em diante o óleo do norte chegou a Ceyhan sobretudo pela linha do Curdistão. Em novembro de 2026, com Ormuz fechado, o Iraque reabriu a linha federal, começando com ≈ 120 mil barris por dia.",
    L: [[
      [44.31, 35.52], [43.88, 35.22], [43.55, 35.03], [43.25, 35.42], [42.79, 36.07],
      [42.55, 36.61], [42.37, 36.97], [42.41, 37.26], [42.19, 37.34], [41.87, 37.34],
      [41.53, 37.27], [41.25, 37.40], [40.94, 37.46], [40.55, 37.48], [40.19, 37.44],
      [39.55, 37.44], [38.63, 37.37], [38.16, 37.46], [37.67, 37.46], [37.49, 37.43],
      [36.89, 37.24], [36.70, 37.16], [36.37, 37.23], [36.25, 37.14], [36.12, 36.97],
      [35.93, 36.88],
    ]],
  },
  {
    n: "SUMED (Suez–Mediterrâneo)",
    t: "oil",
    y: 1977,
    ops: [[1977, null, "SUMED (Egito, Aramco, ADNOC, Kuwait, Catar)"]],
    desc: [
      "Duas linhas paralelas de 42\" (320 km) ligam o terminal de Ain Sokhna, no Golfo de Suez (Mar Vermelho), ao de Sidi Kerir, perto de Alexandria (Mediterrâneo). Na prática, o oleoduto é um atalho por terra que corre ao lado do Canal de Suez.",
      "O problema que ele resolve é o **calado**, a profundidade que o navio ocupa abaixo da linha d'água. Enquanto o canal esteve fechado (1967–1975), os petroleiros passaram a contornar a África e cresceram até virar superpetroleiros (VLCC e ULCC); carregados, eles afundam mais do que o canal permite e não conseguem atravessá-lo.",
      "Com o SUMED, o superpetroleiro vindo do Golfo descarrega em Ain Sokhna, total ou parcialmente. O petróleo é bombeado até Sidi Kerir e lá embarca em outro navio rumo à Europa; se o navio descarregou só uma parte, segue mais leve pelo canal e recarrega no lado mediterrâneo. Assim se evita a volta pelo Cabo da Boa Esperança, que custa milhares de milhas e cerca de duas semanas a mais.",
      "Em 2026, com Ormuz fechado e ataques houthis no Mar Vermelho, a Arábia Saudita passou a mandar o óleo de Yanbu para Ain Sokhna e daí pelo SUMED até o Mediterrâneo. O fluxo subiu de menos de 0,7 Mb/d em junho para ≈ 1,9 Mb/d em agosto, perto do limite do duto.",
      "Construído e operado por um consórcio árabe (metade egípcia, o resto da Arábia Saudita, Kuwait, Emirados e Catar), o SUMED movimenta até ≈ 2,5 Mb/d. Junto com a Petroline, que leva o petróleo saudita até Yanbu, no próprio Mar Vermelho, forma uma rota até a Europa que não passa nem por Ormuz nem por Bab el-Mandeb.",
    ],
    L: [[
      [32.35, 29.60], [31.92, 29.66], [31.50, 29.74], [31.22, 29.78],
      [30.82, 30.04], [30.35, 30.38], [29.96, 30.72], [29.62, 31.02],
    ]],
  },
  {
    n: "Petroline (Leste–Oeste)",
    t: "oil",
    y: 1981,
    ops: [[1981, null, "Saudi Aramco"]],
    desc: "1.200 km (estações PS-1 a PS-11) de Abqaiq a Yanbu, no Mar Vermelho, para que a Arábia Saudita possa exportar sem passar por Ormuz. Inaugurada em 1981, foi ampliada durante a Guerra dos Petroleiros e, em 2019, chegou a ≈ 7 Mb/d com a conversão de dutos de gás. Na guerra de 2026, com Ormuz fechado, operou no limite pela primeira vez; ficou parada de 11 de setembro ao início de outubro, depois de um ataque a uma estação de bombeamento.",
    L: [[
      [49.68, 25.93], [49.40, 25.66], [48.75, 25.38], [48.10, 25.10], [47.55, 24.82],
      [47.05, 24.55], [46.20, 24.52], [45.30, 24.52], [44.39, 24.49], [43.65, 24.22],
      [42.92, 23.91], [41.90, 23.68], [40.86, 23.51], [40.15, 23.62], [39.50, 23.76],
      [38.75, 23.95], [38.22, 23.97],
    ]],
  },
  {
    n: "IPSA (Iraque–Arábia Saudita)",
    t: "oil",
    y: 1985,
    st: "destruido",
    yEnd: 1990,
    ops: [[1985, 1990, "INOC"]],
    desc: "Construído na guerra com o Irã, quando os terminais iraquianos no Golfo estavam bloqueados: 1.568 km de Zubair e Rumaila, pelo corredor da Petroline, até o terminal de Al-Mu'ajjiz, no Mar Vermelho. Parou em 1990, com a invasão do Kuwait; em 2001, a Arábia Saudita confiscou o trecho em seu território.",
    L: [[
      [47.40, 30.25], [47.25, 29.65], [47.15, 29.15], [46.96, 28.55], [46.74, 27.95],
      [46.02, 27.25], [45.20, 26.55], [44.45, 25.95], [43.75, 25.15], [43.15, 24.40],
      [42.85, 23.95], [41.88, 23.70], [40.85, 23.50], [39.50, 23.72], [38.80, 23.86],
      [38.41, 23.82],
    ]],
  },
  {
    n: "Shaybah – Abqaiq",
    t: "oil",
    y: 1998,
    ops: [[1998, null, "Saudi Aramco"]],
    desc: "645 km atravessando as dunas do Rub' al-Khali para escoar o petróleo extraleve de Shaybah até o complexo de estabilização de Abqaiq.",
    L: [[
      [53.95, 22.51], [53.45, 22.84], [52.95, 23.15], [52.42, 23.50], [51.90, 23.85],
      [51.40, 24.20], [50.90, 24.55], [50.25, 24.68], [49.65, 24.75], [49.45, 25.30],
      [49.68, 25.93],
    ]],
  },
  {
    n: "Habshan – Fujairah",
    t: "oil",
    y: 2012,
    ops: [[2012, null, "ADNOC"]],
    desc: "380 km (ADCOP) levando o petróleo Murban de Habshan através do deserto e dos montes Hajar (passo de Masafi) direto ao Golfo de Omã. Pode levar ≈ 1,5 a 1,8 Mb/d sem passar por Ormuz. Em 2026, com o estreito fechado, virou a principal saída do petróleo dos Emirados, e um segundo duto paralelo está previsto para 2027.",
    L: [[
      [53.63, 23.82], [54.05, 23.96], [54.45, 24.12], [54.92, 24.28], [55.33, 24.46],
      [55.64, 24.78], [55.88, 25.12], [56.16, 25.31], [56.36, 25.18],
    ]],
  },
  {
    n: "Curdistão Iraquiano – Fishkhabur (KRI)",
    t: "oil",
    y: 2013,
    ops: [[2013, null, "KRG / KAR Group"]],
    desc: "Oleoduto do governo regional do Curdistão (Khurmala–Erbil–Dohuk–Fishkhabur), ligado à linha de Ceyhan. Permitiu ao Curdistão vender petróleo sem passar por Bagdá, o que o governo central considera ilegal. Em 2023, uma corte de arbitragem condenou a Turquia por ter aceitado esse petróleo sem autorização de Bagdá, e as exportações pararam. Voltaram em 27 de setembro de 2025, com ≈ 190 mil barris por dia, depois de um acordo entre Bagdá, Erbil e as petroleiras. Com Ormuz fechado em 2026, virou uma das poucas saídas do petróleo iraquiano.",
    L: [[
      [44.58, 35.89], [44.20, 35.96], [43.82, 36.02], [43.75, 36.28],
      [43.42, 36.58], [43.00, 36.86], [42.68, 37.00], [42.38, 37.06],
    ]],
  },
  {
    n: "Goreh – Jask",
    t: "oil",
    y: 2021,
    ops: [[2021, null, "NIOC"]],
    desc: "1.100 km pelo sopé do Zagros e costa de Makran (Goreh–Borazjan–Jam–Lamerd–Bandar Abbas–Minab–Jask), dando ao Irã uma saída no Golfo de Omã, fora de Ormuz. A capacidade prevista é de 1 Mb/d, mas o duto quase não foi usado: mesmo na guerra de 2026, os embarques em Jask ficaram perto de 80 mil barris por dia, e o porto não tem estrutura para substituir Kharg.",
    L: [[
      [50.41, 29.95], [50.68, 29.55], [51.22, 29.26], [51.55, 28.60], [52.10, 28.05],
      [52.65, 27.62], [53.18, 27.33], [53.80, 27.24], [54.37, 27.20], [55.00, 27.12],
      [55.58, 27.05], [56.28, 27.26], [56.72, 27.22], [57.08, 27.14], [57.32, 26.68],
      [57.48, 26.22], [57.65, 25.85], [57.77, 25.65],
    ]],
  },

  // ---------- OLEODUTOS ADICIONAIS ----------
  {
    n: "Kuwait: Campos – Mina al-Ahmadi e Al-Zour",
    t: "oil",
    y: 1946,
    ops: [[1946, 1975, "KOC (BP e Gulf)"], [1975, null, "KOC / KPC"]],
    desc: "Rede tronco coletora que liga os campos do norte (Raudhatain e Sabriyah), do oeste (Minagish) e o supergigante Burgan aos complexos de exportação e refino de Mina al-Ahmadi, Mina Abdullah e Al-Zour.",
    L: [
      [[47.70, 29.85], [47.88, 29.80], [47.96, 29.42], [47.95, 29.00], [48.16, 29.07]],
      [[47.56, 29.02], [47.95, 29.00], [48.16, 29.01], [48.37, 28.73]],
    ],
  },
  {
    n: "Sul do Iraque – Terminais de Al Faw / Basra",
    t: "oil",
    y: 1951,
    ops: [[1951, 1973, "Basrah Petroleum (IPC)"], [1973, null, "INOC / Basra Oil / SOMO"]],
    desc: "Sistema coletor e submarino que reúne a produção dos gigantes do sul (Rumaila, West Qurna, Zubair, Majnoon e Maysan) em Fao e alimenta as plataformas e monoboias offshore de Basra (ABOT e SPMs), por onde saem mais de 90% das exportações iraquianas.",
    L: [
      [[47.42, 31.66], [47.60, 31.05], [47.30, 31.00], [47.35, 30.20], [47.70, 30.40], [48.12, 30.18], [48.48, 29.97], [48.80, 29.80]],
    ],
  },
  {
    n: "Irã: Tronco Interno (Ahvaz – Isfahan – Teerã – Tabriz)",
    t: "oil",
    y: 1975,
    ops: [[1975, null, "NIOC / NIORDC"]],
    desc: "Rede de oleodutos que bombeia mais de 1,3 Mb/d de petróleo cru dos campos do Khuzistão através da cordilheira do Zagros para abastecer as grandes refinarias do interior montanhoso do Irã (Isfahan, Arak, Teerã e Tabriz).",
    L: [
      [[48.70, 31.35], [49.18, 31.15], [50.15, 31.75], [51.05, 32.35], [51.52, 32.79], [51.18, 33.95], [50.95, 34.72], [51.42, 35.53]],
      [[50.95, 34.72], [50.00, 36.25], [48.50, 36.70], [47.15, 37.45], [46.29, 38.08]],
    ],
  },
  {
    n: "Marib – Ras Isa (Iêmen)",
    t: "oil",
    y: 1986,
    st: "destruido",
    yEnd: 2015,
    ops: [[1986, 2005, "Hunt Oil"], [2005, 2015, "SEPOC (Iêmen)"]],
    desc: "438 km dos campos de Marib, no deserto interior, atravessando as montanhas do norte do Iêmen até o terminal de Ras Isa (e o navio-tanque ancorado FSO Safer), no Mar Vermelho. Parou em 2015 com a guerra civil.",
    L: [[
      [45.75, 15.55], [45.05, 15.48], [44.35, 15.35], [43.65, 15.22], [43.05, 15.18], [42.62, 15.18],
    ]],
  },
  {
    n: "Omã: Tronco Central – Ras Markaz e Duqm",
    t: "oil",
    y: 2022,
    ops: [[2022, null, "OQ / OTTCO"]],
    desc: "Oleoduto de 440 km que desce da rede central de Omã até o novo megaterminal de estocagem de Ras Markaz e a refinaria omani-kuwaitiana de Duqm, diretamente na costa aberta do Mar Arábico, centenas de quilômetros fora de Ormuz.",
    L: [[
      [57.05, 21.37], [57.22, 20.92], [57.40, 20.48], [57.58, 20.05], [57.73, 19.66],
    ]],
  },
  {
    n: "Iraque – Jordânia (Basra – Haditha – Aqaba)",
    t: "oil",
    y: 2028,
    st: "plan",
    yp: 2013,
    ops: [[2013, null, "SOMO (Iraque) e MEMR (Jordânia)"]],
    desc: "Projeto estratégico de ≈ 1.700 km e 1 Mb/d ligando o sul do Iraque (via Haditha) ao porto jordaniano de Aqaba, no Mar Vermelho, para criar uma saída fora de Ormuz sem depender da Turquia nem da Síria.",
    L: [[
      [42.37, 34.08], [40.95, 33.45], [39.20, 32.70], [37.40, 31.85], [36.25, 30.95], [35.55, 30.05], [34.98, 29.42],
    ]],
  },

  // ---------- GASODUTOS ----------
  {
    n: "IGAT-1 (Irã–Azerbaijão / URSS)",
    t: "gas",
    y: 1970,
    ops: [[1970, null, "NIGC / NIOC"]],
    desc: "Primeiro grande gasoduto tronco do Irã (1.106 km), construído com cooperação soviética de Bid Boland (Khuzistão) via Isfahan, Qom e Qazvin até Astara, no Cáspio. Pelo acordo de 1966, o gás exportado à URSS pagava a primeira usina siderúrgica do Irã, construída pelos soviéticos em Isfahan. As vendas pararam em 1980, numa disputa de preço após a revolução.",
    L: [[
      [49.85, 30.72], [50.35, 31.32], [50.86, 31.95], [51.32, 32.35], [51.67, 32.65],
      [51.55, 33.32], [51.43, 33.98], [50.88, 34.64], [50.36, 35.02], [50.18, 35.65],
      [50.00, 36.27], [49.75, 36.80], [49.58, 37.28], [49.18, 37.88], [48.87, 38.43],
    ]],
  },
  {
    n: "Master Gas System (Shedgum – Yanbu)",
    t: "gas",
    y: 1981,
    ops: [[1981, null, "Saudi Aramco"]],
    desc: "Rede nacional de gás e LGN saudita (eixo Leste–Oeste de 1.170 km paralelo à Petroline), abastecendo Riad, centrais elétricas e polos petroquímicos até Yanbu. Antes dela, quase todo o gás que saía junto com o petróleo era queimado em tochas nos campos.",
    L: [
      [[49.80, 24.60], [49.40, 25.15], [49.40, 25.66], [48.75, 25.38], [48.10, 25.10], [47.35, 24.85], [46.72, 24.69], [45.55, 24.58], [44.39, 24.49], [43.65, 24.22], [42.92, 23.91], [41.90, 23.68], [40.86, 23.51], [39.65, 23.75], [38.75, 23.95], [38.06, 24.09]],
      [[49.40, 25.66], [49.68, 26.35], [49.66, 27.00]],
    ],
  },
  {
    n: "Omã: Rede de Gás (Khazzan – Qalhat e Sohar)",
    t: "gas",
    y: 2000,
    ops: [[2000, null, "OQ Gas Networks / PDO"]],
    desc: "Espinha de gás do interior de Omã (Saih Nihayda e Khazzan), alimentando o terminal de GNL de Qalhat (Sur) e o polo industrial de Sohar.",
    L: [
      [[56.00, 22.00], [56.55, 21.55], [57.10, 21.65], [57.82, 22.15], [58.53, 22.69], [59.02, 22.72], [59.42, 22.67]],
      [[56.00, 22.00], [56.50, 22.35], [56.51, 23.22], [56.60, 23.82], [56.74, 24.36]],
    ],
  },
  {
    n: "Tabriz – Ancara (Irã–Turquia)",
    t: "gas",
    y: 2001,
    ops: [[2001, null, "NIGC (Irã) e Botaş (Turquia)"]],
    desc: "2.577 km ligando o noroeste do Irã (Tabriz–Bazargan) à Anatólia (Erzurum–Sivas–Ancara), principal rota de exportação de gás iraniano para a Turquia.",
    L: [[
      [46.29, 38.08], [45.60, 38.30], [44.95, 38.55], [44.62, 39.02], [44.38, 39.39],
      [44.08, 39.55], [43.05, 39.72], [42.15, 39.85], [41.27, 39.90], [40.20, 39.82],
      [39.50, 39.75], [38.25, 39.78], [37.01, 39.75], [35.49, 38.73], [34.25, 39.35],
      [32.86, 39.93],
    ]],
  },
  {
    n: "Rede IGAT (South Pars – Teerã / Noroeste)",
    t: "gas",
    y: 2002,
    ops: [[2002, null, "NIGC / NIOC"]],
    desc: "Eixos IGAT-3, 4, 6 e 8 que levam o gás de South Pars (Assaluyeh) pelo centro (Shiraz–Isfahan–Teerã) e pelo oeste (Ahvaz–Kermanshah–Tabriz).",
    L: [
      [[52.50, 26.80], [52.61, 27.47], [52.75, 28.45], [52.53, 29.59], [52.35, 30.85], [51.95, 31.85], [51.67, 32.65], [51.35, 33.75], [50.88, 34.64], [51.39, 35.69]],
      [[52.61, 27.47], [51.95, 28.20], [51.20, 28.95], [50.45, 29.95], [49.55, 30.72], [48.70, 31.35], [48.48, 32.42], [48.35, 33.49], [47.06, 34.31], [46.98, 35.32], [46.30, 36.68], [46.29, 38.08]],
    ],
  },
  {
    n: "Gasoduto Árabe (Egito–Jordânia–Síria–Líbano)",
    t: "gas",
    y: 2003,
    ops: [[2003, null, "EGAS / Fajr / SGC"]],
    desc: "1.200 km de El Arish (Sinai) por Aqaba, Amã, Damasco e Homs até Trípoli, para levar gás egípcio à Jordânia, à Síria e ao Líbano. A partir de 2011, ataques repetidos no Sinai cortaram o fornecimento. Desde 2020, o trecho jordaniano leva gás israelense às usinas da Jordânia; ao Egito, o gás israelense chega por outro duto, submarino (EMG).",
    L: [
      [[33.80, 31.13], [34.25, 30.55], [34.65, 29.95], [34.89, 29.49], [35.01, 29.53], [35.42, 29.88], [35.73, 30.19], [35.95, 30.75], [36.05, 31.25], [36.10, 32.00], [36.12, 32.35], [36.15, 32.85], [36.29, 33.51], [36.52, 34.15], [36.71, 34.73], [36.27, 34.63], [35.85, 34.45]],
      [[36.71, 34.73], [36.75, 35.14], [36.92, 35.68], [37.16, 36.20]],
    ],
  },
  {
    n: "Dolphin (Catar–Emirados–Omã)",
    t: "gas",
    y: 2007,
    ops: [[2007, null, "Dolphin Energy (Mubadala, TotalEnergies, Occidental)"]],
    desc: "Primeiro gasoduto internacional do Golfo: 364 km submarinos de Ras Laffan a Taweelah, seguindo em terra até Al Ain, Sohar (Omã) e Fujairah; operou mesmo no bloqueio de 2017–2021.",
    L: [
      [[52.00, 26.30], [51.55, 25.92], [52.05, 25.80], [52.68, 25.55], [53.30, 25.25], [53.95, 25.00], [54.45, 24.82], [54.68, 24.75], [55.15, 24.48], [55.75, 24.22], [56.25, 24.30], [56.74, 24.36]],
      [[54.68, 24.75], [55.25, 24.86], [55.82, 25.08], [56.14, 25.28], [56.35, 25.24]],
    ],
  },
  {
    n: "Irã – Iraque (Bagdá e Basra)",
    t: "gas",
    y: 2017,
    ops: [[2017, null, "NIGC (Irã) / Ministério da Eletricidade (Iraque)"]],
    desc: "Dois ramais de exportação ligados ao IGAT-6 (via Naft Shahr para Bagdá em 2017 e via Shalamcheh para Basra em 2018), vitais para a geração elétrica iraquiana. O Iraque queima boa parte do gás dos próprios campos e depende do gás iraniano para parte da eletricidade, o que o deixa entre o vizinho e as sanções americanas.",
    L: [
      [[47.06, 34.31], [46.28, 34.15], [45.55, 33.98], [45.05, 33.86], [44.65, 33.75], [44.37, 33.31]],
      [[48.70, 31.35], [48.42, 30.88], [48.18, 30.52], [48.03, 30.50], [47.82, 30.50]],
    ],
  },
  {
    n: "Turcomenistão – Irã (Korpeje–Kordkuy e Dauletabad–Khangiran)",
    t: "gas",
    y: 1997,
    ops: [[1997, null, "Turkmengaz e NIGC"]],
    desc: "Duas conexões fronteiriças no norte do Irã (Korpeje–Kordkuy junto ao Cáspio em 1997 e Dauletabad–Sarakhs–Khangiran no nordeste em 2010), criadas para abastecer as províncias iranianas do norte longe do Golfo e hoje usadas também em acordos de troca (swap) de gás turcomeno com o Azerbaijão.",
    L: [
      [[54.22, 38.55], [54.18, 37.75], [54.12, 36.80]],
      [[61.85, 36.52], [61.22, 36.53], [60.80, 36.45]],
    ],
  },
  {
    n: "EMG (Ashkelon – El Arish, Israel–Egito)",
    t: "gas",
    y: 2008,
    ops: [[2008, 2019, "EMG"], [2019, null, "Chevron, NewMed e EGAS"]],
    desc: "Gasoduto submarino de 90 km entre Ashkelon e o Sinai: inaugurado em 2008 para levar gás egípcio a Israel, parou após os atentados de 2011–2012 e teve o sentido invertido em 2020, passando a exportar gás dos campos israelenses de Leviathan e Tamar para o Egito (e para liquefação no Nilo rumo à Europa).",
    L: [[
      [34.53, 31.63], [34.25, 31.52], [33.98, 31.34], [33.80, 31.13],
    ]],
  },
  {
    n: "Poliduto Abadan – Ahvaz – Teerã",
    t: "ref",
    y: 1957,
    ops: [[1957, 1979, "NIOC"], [1979, null, "NIORDC / NIOPDC"]],
    desc: "Inaugurado em 1957 (≈ 950 km), foi o primeiro grande poliduto de derivados do Oriente Médio, bombeando gasolina, querosene e diesel da refinaria de Abadan através das montanhas de Lorestão até Teerã; é a espinha dorsal da rede nacional iraniana de distribuição de combustíveis.",
    L: [[
      [48.30, 30.34], [48.70, 31.35], [48.48, 32.42], [48.35, 33.49], [49.70, 34.09], [50.88, 34.64], [51.42, 35.53],
    ]],
  },
  {
    n: "Duto de LGN Shedgum – Yanbu",
    t: "ref",
    y: 1981,
    ops: [[1981, null, "Saudi Aramco"]],
    desc: "Linha transpeninsular de 1.170 km paralela à Petroline que transporta líquidos de gás natural (etano, propano, butano e gasolina natural) de Shedgum e Abqaiq até o complexo de fracionamento, exportação de GLP e petroquímica de Yanbu, no Mar Vermelho.",
    L: [[
      [49.40, 25.66], [48.75, 25.38], [48.10, 25.10], [47.05, 24.65], [45.55, 24.55], [44.39, 24.49], [42.92, 23.91], [40.86, 23.51], [39.50, 23.76], [38.06, 24.09],
    ]],
  },
  {
    n: "Poliduto Dhahran – Riad",
    t: "ref",
    y: 1981,
    ops: [[1981, null, "Saudi Aramco"]],
    desc: "Corredor de derivados limpos (gasolina, diesel e querosene de aviação) que liga as refinarias da costa do Golfo (Ras Tanura e Jubail) aos terminais de abastecimento da Grande Riad.",
    L: [[
      [50.16, 26.64], [49.85, 26.25], [49.10, 25.65], [48.15, 25.18], [47.45, 24.82], [46.88, 24.53],
    ]],
  },
  {
    n: "Poliduto Yanbu – Medina – Jeddah",
    t: "ref",
    y: 1985,
    ops: [[1985, null, "Saudi Aramco"]],
    desc: "Rede de derivados limpos na costa ocidental saudita (Hejaz), levando combustíveis das megarrefinarias de Yanbu e Rabigh para Medina e para o porto e aeroporto internacional de Jeddah.",
    L: [
      [[38.06, 24.09], [38.85, 24.30], [39.61, 24.47]],
      [[38.06, 24.09], [38.75, 23.35], [39.01, 22.77], [39.12, 22.10], [39.19, 21.49]],
    ],
  },
  {
    n: "Irã – Paquistão (Gasoduto da Paz)",
    t: "gas",
    y: 2026,
    st: "plan",
    yp: 2013,
    ops: [[2013, null, "NIGC (Irã) / ISGS (Paquistão)"]],
    desc: "Projeto de 2.775 km de South Pars ao Paquistão: o trecho iraniano (IGAT-7) chegou a Iranshahr e à fronteira, mas o lado paquistanês segue paralisado por sanções dos EUA.",
    L: [[
      [52.61, 27.47], [53.65, 27.35], [54.95, 27.22], [56.28, 27.25], [57.10, 27.18],
      [57.70, 27.95], [58.95, 27.68], [60.05, 27.42], [60.68, 27.20], [61.22, 26.35],
      [61.75, 25.45], [62.32, 25.13], [63.85, 25.28], [65.50, 25.45],
    ]],
  },
];

// Instalações em terra: [nome, lon, lat, t, tipo, ano, texto]
export const HUBS = [
  ["Refinaria de Abadan", 48.3, 30.34, "both", "Refinaria", 1912, "Construída pela Anglo-Persian, foi por décadas a maior refinaria do mundo (hoje ≈ 450–500 kbpd). Ficou parada no boicote de 1951–53, foi destruída na guerra Irã–Iraque e reconstruída.", { p: ["Masjed Soleyman – Abadan", "Poliduto Abadan – Ahvaz – Teerã"] }],
  ["Terminal de Kharg", 50.32, 29.24, "oil", "Terminal", 1960, "Ilha onde fica o principal terminal de exportação do Irã (capacidade > 5 Mb/d), por onde sai a maior parte do petróleo do país. Foi bombardeada repetidamente na Guerra dos Petroleiros. Em 2026, sob bloqueio naval americano, as exportações por Kharg caíram a quase zero.", { p: ["Sistema Kharg (Khuzistão–Ilha de Kharg)"] }],
  ["Ras Tanura", 50.16, 26.64, "both", "Refinaria e terminal", 1945, "Maior terminal de exportação saudita, na costa do Golfo; abriga também uma das maiores e mais antigas refinarias da Aramco (≈ 550 kbpd).", { p: ["Abqaiq – Ras Tanura / Ju'aymah", "Poliduto Dhahran – Riad"] }],
  ["Complexo de Abqaiq", 49.68, 25.93, "oil", "Processamento", 1949, "Maior usina de estabilização de petróleo do mundo (capacidade > 7 Mb/d): ali o óleo cru perde o gás e o enxofre dissolvidos antes de seguir para exportação. O ataque de 2019 tirou ≈ 5,7 Mb/d do mercado por cerca de duas semanas.", { p: ["Abqaiq – Ras Tanura / Ju'aymah", "Arábia Saudita – Bahrein (AB)", "Tapline (Trans-Arabian)", "Petroline (Leste–Oeste)", "Shaybah – Abqaiq"] }],
  ["Yanbu", 38.06, 24.09, "both", "Refinaria e terminal", 1981, "Grande porto saudita no Mar Vermelho onde terminam a Petroline, o Master Gas System e o duto de LGN; reúne três grandes refinarias (Aramco Yanbu, SAMREF com ExxonMobil e YASREF com Sinopec, somando > 1,05 Mb/d) e permite exportar óleo e derivados sem passar por Ormuz.", { p: ["Petroline (Leste–Oeste)", "Master Gas System (Shedgum – Yanbu)", "Duto de LGN Shedgum – Yanbu", "Poliduto Yanbu – Medina – Jeddah"] }],
  ["Jubail", 49.66, 27.0, "both", "Refinaria e polo petroquímico", 1983, "Maior cidade industrial petroquímica do Oriente Médio, planejada nos anos 1970 para converter gás, etano e petróleo em químicos, fertilizantes e combustíveis; abriga duas megarrefinarias de exportação (SASREF, 305 kbpd, e SATORP, 460 kbpd com a TotalEnergies).", { p: ["Master Gas System (Shedgum – Yanbu)"] }],
  ["Al Faw / Basra", 48.8, 29.8, "oil", "Terminal", 1951, "Plataformas e monoboias marítimas (ABOT e KAAOT) ao largo da península de Al Faw, por onde saem mais de 3,3 Mb/d — mais de 90% do petróleo exportado pelo Iraque.", { p: ["Sul do Iraque – Terminais de Al Faw / Basra", "Oleoduto Estratégico (Iraque Norte–Sul)"] }],
  ["Mina al-Ahmadi", 48.16, 29.07, "both", "Refinaria e terminal", 1949, "Principal porto petrolífero e refinaria histórica do Kuwait (≈ 346 kbpd após modernização de combustíveis limpos; forma com a vizinha Mina Abdullah um polo de 800 kbpd).", { p: ["Kuwait: Campos – Mina al-Ahmadi e Al-Zour"] }],
  ["Refinaria de Sitra", 50.62, 26.12, "both", "Refinaria", 1936, "Primeira grande refinaria da costa árabe do Golfo (1936), ampliada na década de 2020 para ≈ 380 kbpd; processa a pequena produção local de Awali e sobretudo petróleo saudita importado pelo oleoduto submarino AB-4.", { p: ["Arábia Saudita – Bahrein (AB)"] }],
  ["Ruwais", 52.73, 24.12, "both", "Refinaria e petroquímica", 1981, "Quarta maior refinaria individual do mundo (≈ 837–922 kbpd de óleo e condensado), integrada ao complexo de fracionamento de LGN e ao polo petroquímico Borouge da ADNOC."],
  ["Fujairah", 56.36, 25.18, "both", "Refinaria, terminal e bunkering", 2012, "Ponto final do oleoduto de Habshan no Golfo de Omã, fora de Ormuz, e um dos três maiores centros mundiais de abastecimento de navios (bunkering), com ≈ 180 kbpd de refino dedicado a óleo combustível marítimo de baixo enxofre (IMO 2020). Foi atingido várias vezes na guerra de 2026.", { p: ["Habshan – Fujairah", "Dolphin (Catar–Emirados–Omã)"] }],
  ["Ras Laffan", 51.55, 25.92, "both", "Refinaria, GTL e complexo de GNL", 1996, "Maior polo mundial de liquefação de gás e também de conversão de gás em derivados líquidos (Pearl GTL com a Shell, 140 kbpd, e Oryx GTL, 34 kbpd), além das refinarias de condensado Laffan 1 e 2 (292 kbpd). Atacado pelo Irã em março de 2026, teve ≈ 17% da capacidade de GNL danificada.", { p: ["Dolphin (Catar–Emirados–Omã)"] }],
  ["Mina al-Fahal", 58.53, 23.63, "both", "Refinaria e terminal", 1967, "Principal terminal histórico de exportação de Omã e sede de sua primeira refinaria (1982, ≈ 106 kbpd), perto de Mascate, já no Golfo de Omã fora de Ormuz.", { p: ["Omã: Linha Principal (Marmul–Fahud–Mina al-Fahal)"] }],
  // Terminais do Golfo, Irã, Omã e Iraque
  ["Assaluyeh", 52.61, 27.47, "gas", "Processamento", 2002, "Maior complexo em terra de processamento de gás do Irã, onde o gás offshore de South Pars entra na rede tronco IGAT e no projeto para o Paquistão.", {"pipes":["Rede IGAT (South Pars – Teerã / Noroeste)","Irã – Paquistão (Gasoduto da Paz)"]}],
  ["Jask", 57.77, 25.65, "oil", "Terminal", 2021, "Terminal iraniano na costa de Makran (Golfo de Omã), ponto final do oleoduto Goreh–Jask para contornar o Estreito de Ormuz.", {"pipes":["Goreh – Jask"]}],
  ["Sohar", 56.74, 24.36, "both", "Refinaria e polo industrial", 2000, "Grande polo portuário, petroquímico e metalúrgico no norte de Omã (fora de Ormuz), sede da refinaria de Sohar (2006, expandida para ≈ 198 kbpd em 2017) e abastecido pela rede omani de gás e pelo gasoduto Dolphin.", {"pipes":["Omã: Rede de Gás (Khazzan – Qalhat e Sohar)","Dolphin (Catar–Emirados–Omã)"]}],
  ["Haditha (K3)", 42.37, 34.08, "oil", "Estação de bombeamento", 1934, "Nó histórico de bombeamento no oeste do Iraque onde se bifurcam os antigos ramais da IPC (Haifa, Trípoli e Baniyas), o Oleoduto Estratégico Norte–Sul e o projeto para Aqaba.", {"pipes":["Kirkuk – Haifa (IPC)","Kirkuk – Trípoli (IPC)","Kirkuk – Baniyas","Oleoduto Estratégico (Iraque Norte–Sul)","Iraque – Jordânia (Basra – Haditha – Aqaba)"]}],
  // Novas megarrefinarias, polos de gás/LGN e terminais do Golfo
  ["Refinaria de Al-Zour", 48.37, 28.73, "both", "Refinaria e complexo", 2022, "Com 615 kbpd, é uma das maiores megarrefinarias construídas do zero no mundo nas últimas décadas; produz óleo combustível limpo para as usinas do Kuwait e exporta grandes volumes de diesel e querosene de aviação para a Europa.", { p: ["Kuwait: Campos – Mina al-Ahmadi e Al-Zour"] }],
  ["Refinaria de Mina Abdullah", 48.16, 29.01, "both", "Refinaria", 1958, "Refinaria kuwaitiana ampliada para ≈ 454 kbpd no projeto Clean Fuels (2021), operando de forma integrada com Mina al-Ahmadi.", { p: ["Kuwait: Campos – Mina al-Ahmadi e Al-Zour"] }],
  ["Refinaria de Jazan", 42.42, 17.27, "both", "Refinaria e complexo", 2021, "Megarrefinaria saudita de 400 kbpd no extremo sul do Mar Vermelho, perto da fronteira com o Iêmen, acoplada à maior termelétrica de gaseificação integrada (IGCC) do mundo; sofreu ataques houthis durante a guerra no Iêmen."],
  ["Petro Rabigh", 39.01, 22.77, "both", "Refinaria e petroquímica", 1990, "Complexo integrado de refino (400 kbpd) e petroquímica na costa saudita do Mar Vermelho, expandido pela Saudi Aramco com a japonesa Sumitomo em 2009.", { p: ["Poliduto Yanbu – Medina – Jeddah"] }],
  ["Refinaria de Riad", 46.88, 24.53, "both", "Refinaria", 1974, "Refinaria interiorana (≈ 130 kbpd) e principal terminal receptor de derivados que abastece a região metropolitana da capital saudita.", { p: ["Petroline (Leste–Oeste)", "Poliduto Dhahran – Riad"] }],
  ["Terminal de Ju'aymah", 50.02, 26.83, "both", "Terminal de óleo e GLP", 1974, "Terminal saudita de monoboias em águas profundas (capacidade > 3 Mb/d para superpetroleiros) e maior complexo mundial de fracionamento e exportação marítima de GLP.", { p: ["Abqaiq – Ras Tanura / Ju'aymah"] }],
  ["Complexo de Shedgum", 49.40, 25.66, "gas", "Processamento de gás e LGN", 1980, "Usina pioneira de tratamento de gás sobre o campo de Ghawar, ponto inicial do Master Gas System e do duto transpeninsular de LGN até Yanbu.", { p: ["Master Gas System (Shedgum – Yanbu)", "Duto de LGN Shedgum – Yanbu"] }],
  ["Bandar Abbas e Persian Gulf Star", 56.12, 27.16, "both", "Refinaria", 1997, "Polo de ≈ 800 kbpd bem na entrada do Estreito de Ormuz: reúne a refinaria de óleo pesado de Bandar Abbas (350 kbpd, 1997) e a megarrefinaria de condensado Persian Gulf Star (420–450 kbpd, 2017–2019), que encerrou o déficit histórico de gasolina do Irã sob sanções."],
  ["Refinaria de Isfahan", 51.52, 32.79, "both", "Refinaria", 1979, "Complexo de ≈ 375 kbpd no coração industrial do planalto iraniano, abastecido por oleoduto desde os campos do Khuzistão.", { p: ["Irã: Tronco Interno (Ahvaz – Isfahan – Teerã – Tabriz)"] }],
  ["Refinaria de Teerã (Rey)", 51.42, 35.53, "both", "Refinaria", 1968, "Refinaria estratégica de ≈ 250 kbpd no sul da capital iraniana, ponto de chegada do primeiro poliduto vindo de Abadan (1957) e do tronco de óleo bruto de Ahvaz.", { p: ["Irã: Tronco Interno (Ahvaz – Isfahan – Teerã – Tabriz)", "Poliduto Abadan – Ahvaz – Teerã"] }],
  ["Bandar Mahshahr", 49.14, 30.46, "both", "Porto petroquímico e derivados", 1945, "Principal porto iraniano de exportação de derivados, LGN e produtos petroquímicos no fundo do Golfo Pérsico, assumindo parte das funções que Abadan perdeu na guerra de 1980–88."],
  ["Terminais de Lavan e Sirri", 53.36, 26.80, "oil", "Refinaria e terminal insular", 1968, "Ilhas iranianas de exportação e refino (Lavan, ≈ 55 kbpd) no sul do Golfo; serviram de refúgio de transbordo quando a aviação iraquiana bombardeava Kharg nos anos 1980."],
  ["Refinaria de Baiji", 43.51, 34.99, "both", "Refinaria", 1978, "Maior complexo de refino do Iraque (≈ 300 kbpd), entre Bagdá e Mossul; foi palco de longos combates e destruição na guerra contra o Estado Islâmico (2014–2015) antes de ser reativado integralmente em 2024.", { p: ["Kirkuk – Ceyhan"] }],
  ["Refinaria de Karbala", 44.14, 32.42, "both", "Refinaria", 2023, "Primeira grande refinaria moderna construída no Iraque em décadas (140 kbpd), inaugurada em 2023 para reduzir o paradoxo de um grande exportador de óleo cru precisar importar gasolina e diesel.", { p: ["Oleoduto Estratégico (Iraque Norte–Sul)"] }],
  ["Refinaria de Basra (Shuaiba)", 47.66, 30.43, "both", "Refinaria", 1974, "Principal refinaria do sul do Iraque (≈ 210–280 kbpd com nova unidade de conversão de 2025), junto aos supergigantes Zubair e Rumaila.", { p: ["Sul do Iraque – Terminais de Al Faw / Basra"] }],
  ["Refinaria de Duqm e Ras Markaz", 57.73, 19.66, "both", "Refinaria e terminal", 2023, "Megarrefinaria de exportação de 230 kbpd (OQ8, sociedade 50/50 entre Omã e Kuwait) e parque gigante de tancagem de Ras Markaz na costa aberta do Mar Arábico, desenhados para operar totalmente fora do Estreito de Ormuz.", { p: ["Omã: Tronco Central – Ras Markaz e Duqm"] }],
  ["Mesaieed (Umm Said)", 51.56, 24.98, "both", "Refinaria e polo petroquímico", 1958, "Berço industrial do Catar ao sul de Doha: foi o primeiro terminal de exportação do óleo de Dukhan e concentra hoje refino (≈ 137 kbpd), fertilizantes, polímeros e alumínio."],
  ["Ilha de Halul", 52.41, 25.67, "oil", "Terminal offshore", 1965, "Ilha que reúne tanques e monoboias para estocar e exportar o petróleo dos campos marítimos do Catar."],
  ["Refinaria de Jebel Ali (Dubai)", 55.06, 24.99, "both", "Refinaria e porto", 1999, "Refinaria de condensados da ENOC (expandida para ≈ 210 kbpd em 2020) junto ao maior porto comercial do Golfo, suprindo querosene de aviação para o hub aéreo de Dubai."],
  ["Jebel Dhanna e Ilha de Zirku", 52.62, 24.18, "oil", "Terminal", 1963, "Terminais históricos por onde Abu Dhabi embarcou seu petróleo terrestre (Murban em Jebel Dhanna, 1963) e marítimo (Upper Zakum em Zirku) dentro do Golfo antes de abrir o desvio para Fujairah em 2012."],
  ["Complexo de Habshan", 53.63, 23.82, "both", "Processamento de gás e óleo", 1984, "Um dos maiores complexos integrados de processamento de gás e recuperação de enxofre do planeta e estação inicial do oleoduto estratégico Habshan–Fujairah.", { p: ["Habshan – Fujairah"] }],
  // Terminais do Mediterrâneo e Mar Vermelho
  ["Haifa", 35.02, 32.81, "oil", "Refinaria e terminal", 1934, "Terminal mediterrâneo e refinaria do ramal sul da IPC vindo de Kirkuk (1934–1948).", {"pipes":["Kirkuk – Haifa (IPC)"]}],
  ["Trípoli (Líbano)", 35.85, 34.45, "both", "Terminal", 1934, "Terminal mediterrâneo do ramal norte da IPC vindo de Kirkuk (1934–1981) e ponta libanesa do Gasoduto Árabe.", {"pipes":["Kirkuk – Trípoli (IPC)","Gasoduto Árabe (Egito–Jordânia–Síria–Líbano)"]}],
  ["Zahrani (Sídon)", 35.34, 33.49, "oil", "Terminal", 1950, "Terminal mediterrâneo no sul do Líbano que recebeu o petróleo saudita pelo Tapline de 1950 até os anos 1980.", {"pipes":["Tapline (Trans-Arabian)"]}],
  ["Baniyas", 35.95, 35.19, "oil", "Terminal", 1952, "Terminal sírio no Mediterrâneo que recebia o oleoduto Kirkuk–Baniyas (1952–2003).", {"pipes":["Kirkuk – Baniyas"]}],
  ["Eilat", 34.95, 29.51, "oil", "Terminal", 1968, "Terminal israelense no Golfo de Aqaba (Mar Vermelho), extremidade sul do oleoduto Eilat–Ashkelon.", {"pipes":["Eilat – Ashkelon (Trans-Israel)"]}],
  ["Ashkelon", 34.53, 31.63, "both", "Terminal", 1968, "Terminal israelense no Mediterrâneo: extremidade norte do oleoduto Eilat–Ashkelon e ponto de partida do gasoduto submarino EMG para o Egito.", {"pipes":["Eilat – Ashkelon (Trans-Israel)","EMG (Ashkelon – El Arish, Israel–Egito)"]}],
  ["Ceyhan", 35.93, 36.88, "oil", "Terminal", 1977, "Grande terminal turco no Mediterrâneo que recebe o petróleo do norte do Iraque e do Curdistão pelo oleoduto Kirkuk–Ceyhan.", {"pipes":["Kirkuk – Ceyhan"]}],
  ["Ain Sokhna", 32.32, 29.61, "oil", "Terminal", 1977, "Terminal egípcio no Golfo de Suez onde superpetroleiros descarregam petróleo no oleoduto SUMED.", {"pipes":["SUMED (Suez–Mediterrâneo)"]}],
  ["Sidi Kerir (Alexandria)", 29.68, 31.05, "oil", "Terminal", 1977, "Terminal egípcio no Mediterrâneo, perto de Alexandria, onde o petróleo transportado pelo SUMED volta a embarcar para a Europa.", {"pipes":["SUMED (Suez–Mediterrâneo)"]}],
  // Entroncamentos e extremos de gasodutos
  ["Astara", 48.86, 38.44, "gas", "Fronteira / compressão", 1970, "Ponto de fronteira entre Irã e Azerbaijão no Cáspio onde o gasoduto IGAT-1 entregava gás iraniano à URSS.", {"pipes":["IGAT-1 (Irã–Azerbaijão / URSS)"]}],
  ["Tabriz", 46.29, 38.08, "both", "Refinaria e entroncamento", 1978, "Refinaria (≈ 110 kbpd) e nó estratégico do noroeste do Irã que recebe petróleo do Khuzistão e conecta a rede IGAT ao gasoduto de exportação para a Turquia.", {"pipes":["Tabriz – Ancara (Irã–Turquia)","Rede IGAT (South Pars – Teerã / Noroeste)","Irã: Tronco Interno (Ahvaz – Isfahan – Teerã – Tabriz)"]}],
  ["Ancara", 32.86, 39.93, "gas", "Entroncamento", 2001, "Ponto de ligação do gasoduto Tabriz–Ancara à rede nacional turca da Botaş.", {"pipes":["Tabriz – Ancara (Irã–Turquia)"]}],
  ["El Arish", 33.80, 31.13, "gas", "Estação / entroncamento", 2003, "Estação no norte do Sinai onde se encontram o Gasoduto Árabe (rumo à Jordânia, Síria e Líbano) e o gasoduto submarino EMG vindo de Ashkelon.", {"pipes":["Gasoduto Árabe (Egito–Jordânia–Síria–Líbano)","EMG (Ashkelon – El Arish, Israel–Egito)"]}],
  ["Aleppo", 37.16, 36.20, "gas", "Entroncamento", 2003, "Extremidade norte do Gasoduto Árabe na Síria.", {"pipes":["Gasoduto Árabe (Egito–Jordânia–Síria–Líbano)"]}],
  ["Nawabshah", 68.39, 26.25, "gas", "Destino planejado", 2026, "Ponto previsto no Paquistão para a chegada do gasoduto Irã–Paquistão (Gasoduto da Paz), ainda paralisado do lado paquistanês.", {"pipes":["Irã – Paquistão (Gasoduto da Paz)"]}],
  ["Ras Isa (Hodeida)", 42.62, 15.18, "oil", "Terminal", 1986, "Terminal marítimo iemenita no Mar Vermelho onde terminava o oleoduto de Marib (e onde ficou ancorado por décadas o petroleiro FSO Safer); paralisado desde 2015 e bombardeado repetidamente nos conflitos do Mar Vermelho.", {"pipes":["Marib – Ras Isa (Iêmen)"]}],
  // Destinos principais das rotas marítimas
  ["Roterdã", 4.0, 51.95, "both", "Refino e terminal de importação", 1950, "Maior porto petrolífero e de derivados da Europa, destino das rotas do Golfo e do Mar Vermelho via Canal de Suez e Cabo da Boa Esperança.", {"sea":["Golfo → Europa por Suez (petróleo)","Golfo → Europa pelo Cabo da Boa Esperança (petróleo)","Yanbu → SUMED e Suez → Europa (petróleo)","Golfo e Mar Vermelho → Europa (diesel e QAV)"]}],
  ["Qingdao", 120.4, 36.0, "both", "Refino e terminal de importação", 1970, "Grande porta de entrada de petróleo bruto, GLP e nafta petroquímica do Golfo na costa leste da China.", {"sea":["Golfo → Ásia por Ormuz (petróleo)","Golfo de Omã → Ásia (petróleo fora de Ormuz)","Golfo → Ásia Oriental (nafta e GLP)"]}],
  ["Jamnagar / Vadinar", 69.7, 22.45, "oil", "Refinaria e terminal", 1975, "Maior complexo de refino do mundo (≈ 1,4 Mb/d em Jamnagar + Vadinar), na costa oeste da Índia, principal destino da rota curta pelo Mar Arábico.", {"sea":["Golfo → Índia (petróleo)"]}],
  ["Baía de Tóquio", 139.8, 35.4, "both", "Terminais de GNL e petroquímica", 1985, "Conjunto de terminais de regaseificação e polos petroquímicos no Japão, destino histórico do GNL catari e da nafta/GLP do Golfo pelo Estreito de Malaca.", {"sea":["Catar → Ásia (GNL)","Golfo → Ásia Oriental (nafta e GLP)"]}],
  ["Milford Haven", -5.05, 51.7, "gas", "Terminal de GNL", 2009, "Principal terminal britânico de recepção de GNL do Catar (South Hook e Dragon), destino das rotas via Suez e pelo Cabo da Boa Esperança.", {"sea":["Catar → Europa por Suez (GNL)","Catar e Omã → Europa pelo Cabo da Boa Esperança (GNL)"]}],
  ["Trieste", 13.78, 45.61, "oil", "Terminal de importação", 1977, "Principal porto petrolífero do norte do Adriático (início do oleoduto Transalpino para Áustria e Alemanha), receptor do óleo embarcado em Ceyhan e no SUMED.", {"sea":["Mediterrâneo Oriental (Ceyhan e SUMED) → Europa (petróleo)"]}],
  ["Houston (Costa do Golfo, EUA)", -94.80, 29.32, "oil", "Refinaria e terminal", 1970, "Maior concentração de refinarias das Américas, destino histórico dos superpetroleiros (VLCC) do Golfo Pérsico pela rota do Cabo da Boa Esperança.", {"sea":["Golfo → Estados Unidos e Brasil pelo Cabo (petróleo)"]}],
];

export const GNL = [
  ["GNL de Das Island", 52.87, 25.15, 1977, "Exportação", "5,8 Mt/ano", [[1977, null, "ADNOC LNG (ex-ADGAS)"]], "Primeira usina de liquefação do Golfo Pérsico, inaugurada por Abu Dhabi em 1977 para aproveitar o gás associado offshore e vendê-lo ao Japão."],
  ["GNL de Ras Laffan", 51.6, 25.95, 1996, "Exportação", "77 Mt/ano (exp. 142 Mt/ano)", [[1996, null, "QatarEnergy LNG (ex-Qatargas e RasGas)"]], "Maior complexo exportador de GNL do planeta (77 Mt/ano, em expansão com os projetos North Field East, South e West para ≈ 142 Mt/ano). Parado em março de 2026 após ataques iranianos, retomou embarques graduais a partir de junho."],
  ["GNL de Qalhat (Sur)", 59.42, 22.67, 2000, "Exportação", "11,4 Mt/ano", [[2000, null, "Oman LNG / Qalhat LNG"]], "Três trens de liquefação na costa leste de Omã (Mar Arábico), única planta exportadora de GNL da península Arábica situada fora do Estreito de Ormuz."],
  ["GNL de Idku e Damietta", 30.36, 31.36, 2005, "Exportação", "12,2 Mt/ano", [[2005, null, "Egyptian LNG (Shell) e SEGAS (Eni)"]], "Duas plantas egípcias de liquefação no delta do Nilo (Idku e Damietta); além do gás de Zohr, liquefazem parte do gás israelense recebido via EMG para exportação à Europa."],
  ["GNL de Balhaf", 48.18, 13.98, 2009, "Exportação", "6,7 Mt/ano", [[2009, null, "Yemen LNG (TotalEnergies)"]], "Maior investimento industrial da história do Iêmen, alimentado pelo gás de Marib no Golfo de Áden; operou de 2009 até ser paralisado pela guerra civil em abril de 2015."],
  ["GNL de Jebel Ali (Dubai)", 55.03, 25.01, 2010, "Importação", "7,7 Mt/ano", [[2010, null, "DUSUP (Dubai) / Excelerate"]], "Terminal flutuante de regaseificação (FSRU) no porto de Jebel Ali, criado para complementar o gasoduto Dolphin nos picos de geração elétrica e dessalinização do verão em Dubai."],
  ["GNL de Aqaba", 34.97, 29.38, 2015, "Importação", "5,0 Mt/ano", [[2015, null, "NEPCO (Jordânia)"]], "Terminal de regaseificação no Golfo de Aqaba construído emergencialmente pela Jordânia após os ataques no Sinai interromperem o gás egípcio."],
  ["GNL do Bahrein (Hidd)", 50.69, 26.21, 2019, "Importação", "6,0 Mt/ano", [[2019, null, "Bahrain LNG (Nogaholding)"]], "Terminal marítimo de regaseificação em quebra-mar ao largo de Hidd, garantindo reserva de oferta de gás para a indústria e as termelétricas bareinitas."],
  ["GNL de Al-Zour (Kuwait)", 48.39, 28.75, 2021, "Importação", "22 Mt/ano", [[2009, 2021, "KPC (FSRU Mina al-Ahmadi)"], [2021, null, "KIPIC (Al-Zour)"]], "Um dos maiores terminais terrestres permanentes de importação de GNL do mundo (sucedendo o navio regaseificador de 2009), vital para suprir o salto de consumo elétrico dos aparelhos de ar-condicionado no verão kuwaitiano."],
  ["GNL de Ruwais", 52.70, 24.14, 2028, "Exportação", "9,6 Mt/ano", [[2024, null, "ADNOC, BP, Shell, TotalEnergies e Mitsui"]], "Nova planta de liquefação de dois trens em construção em Abu Dhabi (decisão final de investimento em 2024), projetada com compressores elétricos de baixa emissão.", { st: "plan" }],
];

export const ROTAS = [
  {
    n: "Golfo → Ásia por Ormuz (petróleo)",
    t: "oil",
    y: 1970,
    d: "Principal rota do petróleo do Golfo: cruza o Estreito de Ormuz, o Oceano Índico e o Estreito de Malaca rumo à China, Coreia e Japão.",
    L: [[50.16,26.64], [51.4,26.55], [53.2,26.05], [55.2,26.05], [56.45,26.55], [57.2,25.6], [59.2,24.4], [62.5,22], [66.5,18.2], [70.5,13.5], [74.2,8.8], [77.5,6.4], [80.8,5.4], [86.5,5.8], [93,6.2], [97.4,5.8], [99.8,3.6], [101.6,2.3], [103.5,1.2], [104.3,1.35], [106.2,3.2], [109.5,7.8], [113.5,13.8], [117.5,20.2], [119.9,23.8], [121.4,26.8], [122.4,30.2], [122.2,33.8], [120.4,36]],
  },
  {
    n: "Golfo → Índia (petróleo)",
    t: "oil",
    y: 1975,
    d: "Rota curta pelo Mar Arábico até os grandes complexos de refino da costa oeste da Índia (Jamnagar e Vadinar).",
    L: [[50.16,26.64], [51.4,26.55], [53.2,26.05], [55.2,26.05], [56.45,26.55], [57.2,25.6], [59.2,24.4], [63.5,23.2], [67,22.6], [69.7,22.45]],
  },
  {
    n: "Golfo → Europa por Suez (petróleo)",
    t: "oil",
    y: 1950,
    d: "Passa por Ormuz, Bab el-Mandeb, Canal de Suez, Mediterrâneo e Gibraltar até Roterdã (fechada em 1956–57 e 1967–75; sob ataques houthis desde o fim de 2023).",
    L: [[50.16,26.64], [51.4,26.55], [53.2,26.05], [55.2,26.05], [56.45,26.55], [57.2,25.6], [59.2,24.4], [59.9,22.8], [59.6,20], [56.8,16.5], [52.5,13.8], [48,12.6], [44.8,12.35], [43.35,12.65], [42.6,14], [40.8,16.8], [38.9,20.5], [36.8,24.4], [34.4,27.2], [33.85,27.7], [33.2,28.45], [32.72,29.25], [32.55,29.95], [32.35,30.65], [32.31,31.26], [29.8,32.8], [25.2,34.4], [19.8,35.8], [15.4,36.4], [11.2,37.5], [5.2,38.1], [0.2,36.8], [-3.8,36.1], [-5.6,35.95], [-8,36.4], [-9.5,37.1], [-9.7,41], [-9.4,43.5], [-6,48.5], [-2,50], [1.4,51], [4,51.95]],
  },
  {
    n: "Golfo → Europa pelo Cabo da Boa Esperança (petróleo)",
    t: "oil",
    y: 1967,
    d: "Contorno da África usado por superpetroleiros (VLCC), durante o fechamento de Suez (1967–75) e desde os ataques no Mar Vermelho (2023).",
    L: [[50.16,26.64], [51.4,26.55], [53.2,26.05], [55.2,26.05], [56.45,26.55], [57.2,25.6], [59.2,24.4], [59.9,22.8], [58,15.5], [53,6.5], [47.5,-2], [43.5,-10.5], [41.5,-17.5], [38.5,-24.5], [32.5,-31.2], [26,-34.8], [20,-35.6], [17.4,-34.4], [10,-25], [0,-12], [-10,0], [-17.5,11], [-18.5,18.5], [-17.2,28], [-10.5,36.8], [-9.7,41], [-9.4,43.5], [-6,48.5], [-2,50], [1.4,51], [4,51.95]],
  },
  {
    n: "Catar → Ásia (GNL)",
    t: "gas",
    y: 1997,
    d: "Rota do GNL de Ras Laffan para Japão, Coreia e China, inteiramente dependente de Ormuz e do Estreito de Malaca.",
    L: [[51.55,25.92], [53.2,26.05], [55.2,26.05], [56.45,26.55], [57.2,25.6], [59.2,24.4], [62.5,22], [66.5,18.2], [70.5,13.5], [74.2,8.8], [77.5,6.4], [80.8,5.4], [86.5,5.8], [93,6.2], [97.4,5.8], [99.8,3.6], [101.6,2.3], [103.5,1.2], [104.3,1.35], [106.2,3.2], [109.5,7.8], [113.5,13.8], [117.5,20.2], [119.9,23.8], [123.2,24.2], [127.8,27.6], [133.5,31.4], [138,33.8], [139.8,35.4]],
  },
  {
    n: "Catar → Europa por Suez (GNL)",
    t: "gas",
    y: 2009,
    d: "Exportação de GNL catari para terminais europeus (Reino Unido, Bélgica e Itália) via Ormuz, Bab el-Mandeb e Canal de Suez.",
    L: [[51.55,25.92], [53.2,26.05], [55.2,26.05], [56.45,26.55], [57.2,25.6], [59.2,24.4], [59.9,22.8], [59.6,20], [56.8,16.5], [52.5,13.8], [48,12.6], [44.8,12.35], [43.35,12.65], [42.6,14], [40.8,16.8], [38.9,20.5], [36.8,24.4], [34.4,27.2], [33.85,27.7], [33.2,28.45], [32.72,29.25], [32.55,29.95], [32.35,30.65], [32.31,31.26], [29.8,32.8], [25.2,34.4], [19.8,35.8], [15.4,36.4], [11.2,37.5], [5.2,38.1], [0.2,36.8], [-3.8,36.1], [-5.6,35.95], [-8,36.4], [-9.5,37.1], [-9.7,41], [-9.4,43.5], [-6,48.5], [-5.6,50.8], [-5.05,51.7]],
  },
  {
    n: "Golfo de Omã → Ásia (petróleo fora de Ormuz)",
    t: "oil",
    y: 1967,
    d: "Corredor marítimo que parte diretamente de Fujairah (Emirados), Mina al-Fahal e Duqm (Omã), no Golfo de Omã e Mar Arábico, rumo à Ásia sem cruzar o Estreito de Ormuz.",
    L: [[56.36,25.18], [57.4,24.7], [59.2,24.4], [62.5,22], [66.5,18.2], [70.5,13.5], [74.2,8.8], [77.5,6.4], [80.8,5.4], [86.5,5.8], [93,6.2], [97.4,5.8], [99.8,3.6], [101.6,2.3], [103.5,1.2], [104.3,1.35], [106.2,3.2], [109.5,7.8], [113.5,13.8], [117.5,20.2], [119.9,23.8], [121.4,26.8], [122.4,30.2], [122.2,33.8], [120.4,36]],
  },
  {
    n: "Golfo → Estados Unidos e Brasil pelo Cabo (petróleo)",
    t: "oil",
    y: 1970,
    d: "Rota transatlântica de superpetroleiros (VLCC) contornando o Cabo da Boa Esperança rumo às refinarias do Golfo do México (EUA) e da costa brasileira — vital nos anos 1970–2000, antes do salto do Pré-Sal e do xisto americano.",
    L: [[50.16,26.64], [51.4,26.55], [53.2,26.05], [55.2,26.05], [56.45,26.55], [57.2,25.6], [59.2,24.4], [59.9,22.8], [58,15.5], [53,6.5], [47.5,-2], [43.5,-10.5], [41.5,-17.5], [38.5,-24.5], [32.5,-31.2], [26,-34.8], [20,-35.6], [17.4,-34.4], [5,-29], [-10,-21], [-24,-12], [-33,-5], [-45,4], [-56,16], [-67.5,22.2], [-77.5,23.2], [-84.5,24.2], [-90,26.8], [-94.8,29.32]],
  },
  {
    n: "Mediterrâneo Oriental (Ceyhan e SUMED) → Europa (petróleo)",
    t: "oil",
    y: 1977,
    d: "Escoamento marítimo a partir dos terminais mediterrâneos de Ceyhan (Turquia, saída do norte do Iraque) e Sidi Kerir (Egito, saída do SUMED) até Trieste e os portos do sul da Europa, sem depender de Suez.",
    L: [
      [35.93, 36.88], [35.0, 35.3], [33.8, 34.0], [31.5, 33.0], [29.68, 31.35], [26.0, 33.8],
      [21.5, 35.8], [18.8, 38.8], [18.4, 40.4], [16.8, 42.4], [14.8, 44.3],
      [13.78, 45.61],
    ],
  },
  {
    n: "Yanbu → SUMED e Suez → Europa (petróleo)",
    t: "oil",
    y: 1981,
    d: "Corredor estratégico saudita que embarca o óleo trazido pela Petroline em Yanbu (Mar Vermelho), segue ao norte até o Canal de Suez e o oleoduto SUMED e alcança a Europa contornando tanto Ormuz quanto Bab el-Mandeb.",
    L: [[38.06,24.09], [36.8,24.4], [34.4,27.2], [33.85,27.7], [33.2,28.45], [32.72,29.25], [32.55,29.95], [32.35,30.65], [32.31,31.26], [29.8,32.8], [25.2,34.4], [19.8,35.8], [15.4,36.4], [11.2,37.5], [5.2,38.1], [0.2,36.8], [-3.8,36.1], [-5.6,35.95], [-8,36.4], [-9.5,37.1], [-9.7,41], [-9.4,43.5], [-6,48.5], [-2,50], [1.4,51], [4,51.95]],
  },
  {
    n: "Catar e Omã → Europa pelo Cabo da Boa Esperança (GNL)",
    t: "gas",
    y: 2023,
    d: "Desvio oceânico dos navios metaneiros de Ras Laffan e Qalhat contornando a África rumo à Europa Atlântica, adotado a partir do fim de 2023 para evitar os ataques houthis em Bab el-Mandeb e no Mar Vermelho.",
    L: [[51.55,25.92], [53.2,26.05], [55.2,26.05], [56.45,26.55], [57.2,25.6], [59.2,24.4], [59.9,22.8], [58,15.5], [53,6.5], [47.5,-2], [43.5,-10.5], [41.5,-17.5], [38.5,-24.5], [32.5,-31.2], [26,-34.8], [20,-35.6], [17.4,-34.4], [10,-25], [0,-12], [-10,0], [-17.5,11], [-18.5,18.5], [-17.2,28], [-10.5,36.8], [-9.7,41], [-9.4,43.5], [-6,48.5], [-5.6,50.8], [-5.05,51.7]],
  },
  {
    n: "Golfo → Ásia Oriental (nafta e GLP)",
    t: "ref",
    y: 1985,
    d: "Exportação de derivados leves, GLP (propano e butano) e nafta petroquímica de Ju'aymah, Ras Tanura, Jubail, Ruwais, Sitra e Ras Laffan para abastecer os grandes polos químicos da China, Coreia do Sul e Japão.",
    L: [[50.02,26.83], [51.4,26.55], [53.2,26.05], [55.2,26.05], [56.45,26.55], [57.2,25.6], [59.2,24.4], [62.5,22], [66.5,18.2], [70.5,13.5], [74.2,8.8], [77.5,6.4], [80.8,5.4], [86.5,5.8], [93,6.2], [97.4,5.8], [99.8,3.6], [101.6,2.3], [103.5,1.2], [104.3,1.35], [106.2,3.2], [109.5,7.8], [113.5,13.8], [117.5,20.2], [119.9,23.8], [121.4,26.8], [122.4,30.2], [122.2,33.8], [120.4,36]],
  },
  {
    n: "Golfo e Mar Vermelho → Europa (diesel e QAV)",
    t: "ref",
    y: 2022,
    d: "Exportação de óleo diesel e querosene de aviação (QAV) das novas megarrefinarias do Golfo e do Mar Vermelho (Al-Zour, Jubail/SATORP, Ruwais, Duqm, Yanbu e Jazan) para substituir o diesel russo na Europa após o embargo de 2022.",
    L: [[48.37,28.73], [50.2,27.3], [51.4,26.55], [53.2,26.05], [55.2,26.05], [56.45,26.55], [57.2,25.6], [59.2,24.4], [59.9,22.8], [59.6,20], [56.8,16.5], [52.5,13.8], [48,12.6], [44.8,12.35], [43.35,12.65], [42.6,14], [40.8,16.8], [38.9,20.5], [36.8,24.4], [34.4,27.2], [33.85,27.7], [33.2,28.45], [32.72,29.25], [32.55,29.95], [32.35,30.65], [32.31,31.26], [29.8,32.8], [25.2,34.4], [19.8,35.8], [15.4,36.4], [11.2,37.5], [5.2,38.1], [0.2,36.8], [-3.8,36.1], [-5.6,35.95], [-8,36.4], [-9.5,37.1], [-9.7,41], [-9.4,43.5], [-6,48.5], [-2,50], [1.4,51], [4,51.95]],
  },
  {
    n: "Irã (Kharg) → Ásia (petróleo)",
    t: "oil",
    y: 1960,
    d: "Sai da Ilha de Kharg, principal terminal de exportação do Irã, e precisa atravessar o Golfo e o Estreito de Ormuz para chegar à Ásia.",
    L: [[50.32,29.24], [50.5,28.4], [51.5,27.2], [53.2,26.05], [55.2,26.05], [56.45,26.55], [57.2,25.6], [59.2,24.4], [62.5,22], [66.5,18.2], [70.5,13.5], [74.2,8.8], [77.5,6.4], [80.8,5.4], [86.5,5.8], [93,6.2], [97.4,5.8], [99.8,3.6], [101.6,2.3], [103.5,1.2], [104.3,1.35], [106.2,3.2], [109.5,7.8], [113.5,13.8], [117.5,20.2], [119.9,23.8], [121.4,26.8], [122.4,30.2], [122.2,33.8], [120.4,36]],
  },
  {
    n: "Iraque (Basra) → Ásia (petróleo)",
    t: "oil",
    y: 1951,
    d: "Sai dos terminais ao largo de Al Faw e Basra, no fundo do Golfo, por onde o Iraque embarca a maior parte do seu petróleo.",
    L: [[48.8,29.8], [49.5,29.1], [50.5,28.1], [51.5,27.2], [53.2,26.05], [55.2,26.05], [56.45,26.55], [57.2,25.6], [59.2,24.4], [62.5,22], [66.5,18.2], [70.5,13.5], [74.2,8.8], [77.5,6.4], [80.8,5.4], [86.5,5.8], [93,6.2], [97.4,5.8], [99.8,3.6], [101.6,2.3], [103.5,1.2], [104.3,1.35], [106.2,3.2], [109.5,7.8], [113.5,13.8], [117.5,20.2], [119.9,23.8], [121.4,26.8], [122.4,30.2], [122.2,33.8], [120.4,36]],
  },
  {
    n: "Kuwait (Mina al-Ahmadi) → Ásia (petróleo)",
    t: "oil",
    y: 1949,
    d: "Sai de Mina al-Ahmadi. O Kuwait não tem saída para o mar fora do Golfo: todo o embarque passa por Ormuz.",
    L: [[48.16,29.07], [49.2,28.8], [50.5,28.1], [51.5,27.2], [53.2,26.05], [55.2,26.05], [56.45,26.55], [57.2,25.6], [59.2,24.4], [62.5,22], [66.5,18.2], [70.5,13.5], [74.2,8.8], [77.5,6.4], [80.8,5.4], [86.5,5.8], [93,6.2], [97.4,5.8], [99.8,3.6], [101.6,2.3], [103.5,1.2], [104.3,1.35], [106.2,3.2], [109.5,7.8], [113.5,13.8], [117.5,20.2], [119.9,23.8], [121.4,26.8], [122.4,30.2], [122.2,33.8], [120.4,36]],
  },
  {
    n: "Emirados (Jebel Dhanna) → Ásia (petróleo)",
    t: "oil",
    y: 1963,
    d: "Sai de Jebel Dhanna e da Ilha de Zirku, em Abu Dhabi, com o Japão entre os principais compradores.",
    L: [[52.62,24.18], [52.85,24.75], [53.6,25.6], [55.2,26.05], [56.45,26.55], [57.2,25.6], [59.2,24.4], [62.5,22], [66.5,18.2], [70.5,13.5], [74.2,8.8], [77.5,6.4], [80.8,5.4], [86.5,5.8], [93,6.2], [97.4,5.8], [99.8,3.6], [101.6,2.3], [103.5,1.2], [104.3,1.35], [106.2,3.2], [109.5,7.8], [113.5,13.8], [117.5,20.2], [119.9,23.8], [123.2,24.2], [127.8,27.6], [133.5,31.4], [138,33.8], [139.8,35.4]],
  },
  {
    n: "Emirados (Das Island) → Ásia (GNL)",
    t: "gas",
    y: 1977,
    d: "Sai da Ilha de Das, onde funciona a primeira usina de GNL do Golfo, rumo principalmente ao Japão.",
    L: [[52.87,25.15], [53.7,25.7], [55.2,26.05], [56.45,26.55], [57.2,25.6], [59.2,24.4], [62.5,22], [66.5,18.2], [70.5,13.5], [74.2,8.8], [77.5,6.4], [80.8,5.4], [86.5,5.8], [93,6.2], [97.4,5.8], [99.8,3.6], [101.6,2.3], [103.5,1.2], [104.3,1.35], [106.2,3.2], [109.5,7.8], [113.5,13.8], [117.5,20.2], [119.9,23.8], [123.2,24.2], [127.8,27.6], [133.5,31.4], [138,33.8], [139.8,35.4]],
  },
  {
    n: "Omã (Qalhat) → Ásia (GNL)",
    t: "gas",
    y: 2000,
    d: "Sai de Qalhat, perto de Sur, já no Mar da Arábia: o gás de Omã não precisa passar por Ormuz.",
    L: [[59.42,22.67], [60.6,22.6], [62.5,22], [66.5,18.2], [70.5,13.5], [74.2,8.8], [77.5,6.4], [80.8,5.4], [86.5,5.8], [93,6.2], [97.4,5.8], [99.8,3.6], [101.6,2.3], [103.5,1.2], [104.3,1.35], [106.2,3.2], [109.5,7.8], [113.5,13.8], [117.5,20.2], [119.9,23.8], [123.2,24.2], [127.8,27.6], [133.5,31.4], [138,33.8], [139.8,35.4]],
  },
  {
    n: "Omã (Mina al-Fahal) → Ásia (petróleo)",
    t: "oil",
    y: 1967,
    d: "Sai de Mina al-Fahal, perto de Mascate, principal terminal de Omã. Fica fora do Estreito de Ormuz.",
    L: [[58.53,23.63], [58.9,23.95], [60.1,22.7], [62.5,22], [66.5,18.2], [70.5,13.5], [74.2,8.8], [77.5,6.4], [80.8,5.4], [86.5,5.8], [93,6.2], [97.4,5.8], [99.8,3.6], [101.6,2.3], [103.5,1.2], [104.3,1.35], [106.2,3.2], [109.5,7.8], [113.5,13.8], [117.5,20.2], [119.9,23.8], [121.4,26.8], [122.4,30.2], [122.2,33.8], [120.4,36]],
  },
  {
    n: "Catar (Ilha de Halul) → Ásia (petróleo)",
    t: "oil",
    y: 1965,
    d: "Sai da Ilha de Halul, que recebe e embarca o petróleo dos campos marítimos do Catar.",
    L: [[52.41,25.67], [53.2,26.05], [55.2,26.05], [56.45,26.55], [57.2,25.6], [59.2,24.4], [62.5,22], [66.5,18.2], [70.5,13.5], [74.2,8.8], [77.5,6.4], [80.8,5.4], [86.5,5.8], [93,6.2], [97.4,5.8], [99.8,3.6], [101.6,2.3], [103.5,1.2], [104.3,1.35], [106.2,3.2], [109.5,7.8], [113.5,13.8], [117.5,20.2], [119.9,23.8], [121.4,26.8], [122.4,30.2], [122.2,33.8], [120.4,36]],
  },
  {
    n: "Irã (Lavan e Sirri) → Ásia (petróleo)",
    t: "oil",
    y: 1968,
    d: "Sai das ilhas de Lavan e Sirri, no sul do Golfo, que serviram de apoio quando Kharg era bombardeada nos anos 1980.",
    L: [[53.36,26.8], [53.7,26.3], [55.2,26.05], [56.45,26.55], [57.2,25.6], [59.2,24.4], [62.5,22], [66.5,18.2], [70.5,13.5], [74.2,8.8], [77.5,6.4], [80.8,5.4], [86.5,5.8], [93,6.2], [97.4,5.8], [99.8,3.6], [101.6,2.3], [103.5,1.2], [104.3,1.35], [106.2,3.2], [109.5,7.8], [113.5,13.8], [117.5,20.2], [119.9,23.8], [121.4,26.8], [122.4,30.2], [122.2,33.8], [120.4,36]],
  },
  {
    n: "Irã (Jask) → Ásia (petróleo fora de Ormuz)",
    t: "oil",
    y: 2021,
    d: "Sai de Jask, no Golfo de Omã, ponto final do oleoduto Goreh–Jask. Os embarques ainda são pequenos.",
    L: [[57.77,25.65], [58.1,25.2], [59.2,24.4], [62.5,22], [66.5,18.2], [70.5,13.5], [74.2,8.8], [77.5,6.4], [80.8,5.4], [86.5,5.8], [93,6.2], [97.4,5.8], [99.8,3.6], [101.6,2.3], [103.5,1.2], [104.3,1.35], [106.2,3.2], [109.5,7.8], [113.5,13.8], [117.5,20.2], [119.9,23.8], [121.4,26.8], [122.4,30.2], [122.2,33.8], [120.4,36]],
  },
  {
    n: "Irã (Assaluyeh) → Ásia (condensado)",
    t: "oil",
    y: 2002,
    d: "Sai de Assaluyeh o condensado, um petróleo muito leve que sobe junto com o gás do campo de South Pars.",
    L: [[52.61,27.47], [52.7,26.8], [53.2,26.05], [55.2,26.05], [56.45,26.55], [57.2,25.6], [59.2,24.4], [62.5,22], [66.5,18.2], [70.5,13.5], [74.2,8.8], [77.5,6.4], [80.8,5.4], [86.5,5.8], [93,6.2], [97.4,5.8], [99.8,3.6], [101.6,2.3], [103.5,1.2], [104.3,1.35], [106.2,3.2], [109.5,7.8], [113.5,13.8], [117.5,20.2], [119.9,23.8], [121.4,26.8], [122.4,30.2], [122.2,33.8], [120.4,36]],
  },
  {
    n: "Catar (Mesaieed) → Ásia (derivados e petroquímicos)",
    t: "ref",
    y: 1958,
    d: "Sai de Mesaieed, polo de refino e petroquímica ao sul de Doha.",
    L: [[51.56,24.98], [52.1,25.3], [53.2,26.05], [55.2,26.05], [56.45,26.55], [57.2,25.6], [59.2,24.4], [62.5,22], [66.5,18.2], [70.5,13.5], [74.2,8.8], [77.5,6.4], [80.8,5.4], [86.5,5.8], [93,6.2], [97.4,5.8], [99.8,3.6], [101.6,2.3], [103.5,1.2], [104.3,1.35], [106.2,3.2], [109.5,7.8], [113.5,13.8], [117.5,20.2], [119.9,23.8], [121.4,26.8], [122.4,30.2], [122.2,33.8], [120.4,36]],
  },
  {
    n: "Bahrein (Sitra) → Ásia (derivados)",
    t: "ref",
    y: 1936,
    d: "Sai da refinaria de Sitra, a primeira grande refinaria do lado árabe do Golfo.",
    L: [[50.62,26.12], [50.95,26.45], [51.4,26.55], [53.2,26.05], [55.2,26.05], [56.45,26.55], [57.2,25.6], [59.2,24.4], [62.5,22], [66.5,18.2], [70.5,13.5], [74.2,8.8], [77.5,6.4], [80.8,5.4], [86.5,5.8], [93,6.2], [97.4,5.8], [99.8,3.6], [101.6,2.3], [103.5,1.2], [104.3,1.35], [106.2,3.2], [109.5,7.8], [113.5,13.8], [117.5,20.2], [119.9,23.8], [121.4,26.8], [122.4,30.2], [122.2,33.8], [120.4,36]],
  },
  {
    n: "Irã (Bandar Mahshahr) → Ásia (derivados e petroquímicos)",
    t: "ref",
    y: 1945,
    d: "Sai de Bandar Mahshahr, principal porto iraniano de derivados e petroquímicos, no fundo do Golfo.",
    L: [[49.14,30.46], [49.2,30], [49.5,29.1], [50.5,28.1], [51.5,27.2], [53.2,26.05], [55.2,26.05], [56.45,26.55], [57.2,25.6], [59.2,24.4], [62.5,22], [66.5,18.2], [70.5,13.5], [74.2,8.8], [77.5,6.4], [80.8,5.4], [86.5,5.8], [93,6.2], [97.4,5.8], [99.8,3.6], [101.6,2.3], [103.5,1.2], [104.3,1.35], [106.2,3.2], [109.5,7.8], [113.5,13.8], [117.5,20.2], [119.9,23.8], [121.4,26.8], [122.4,30.2], [122.2,33.8], [120.4,36]],
  },
  {
    n: "Omã (Sohar) → Ásia (derivados e petroquímicos)",
    t: "ref",
    y: 2006,
    d: "Sai do polo industrial de Sohar, fora do Estreito de Ormuz.",
    L: [[56.74,24.36], [57.3,24.6], [59.2,24.4], [62.5,22], [66.5,18.2], [70.5,13.5], [74.2,8.8], [77.5,6.4], [80.8,5.4], [86.5,5.8], [93,6.2], [97.4,5.8], [99.8,3.6], [101.6,2.3], [103.5,1.2], [104.3,1.35], [106.2,3.2], [109.5,7.8], [113.5,13.8], [117.5,20.2], [119.9,23.8], [121.4,26.8], [122.4,30.2], [122.2,33.8], [120.4,36]],
  },
];

// Empresas: chave, nome, regex do operador, resumo, tipo, papel, período, texto
export const EMPRESAS = [
  ["aramco", "Saudi Aramco (ex-CASOC)", "Aramco|CASOC", "Nasce como filial da SOCAL e vira a maior petroleira estatal do mundo.", "estatal saudita", "produção, refino e exportação", "1933–hoje", "Criada como CASOC (SOCAL, 1933), ganha a Texaco como sócia em 1936 e o nome Aramco em 1944; Exxon e Mobil entram em 1948. O Estado saudita compra o controle entre 1973 e 1980 e abre capital em 2019."],
  ["aioc", "Anglo-Persian / Anglo-Iranian (BP)", "APOC|AIOC|\\bBP\\b|ADMA", "Companhia britânica que abriu o petróleo da região; o governo de Londres foi seu sócio majoritário a partir de 1914.", "companhia britânica", "exploração e refino", "1909–hoje", "Fundada após a descoberta de Masjed Soleyman; o governo britânico torna-se sócio majoritário em 1914. Nacionalizada no Irã em 1951, vira British Petroleum em 1954."],
  ["ipc", "Iraq Petroleum Company (IPC)", "IPC|Iraq Petroleum|Basrah Petroleum|ADPC", "O cartel das concessões: BP, Shell, CFP, Exxon, Mobil e Gulbenkian.", "consórcio", "Iraque, Catar, Emirados e Omã", "1928–1970s", "Herdeira da Turkish Petroleum Company. Pelo Acordo da Linha Vermelha (1928), os sócios só podiam explorar juntos dentro do antigo território otomano."],
  ["nioc", "NIOC (Irã)", "NIOC|Pars", "Estatal iraniana criada na nacionalização.", "estatal iraniana", "todo o petróleo e gás do Irã", "1951–hoje", "Criada em 1951 com a nacionalização; após o golpe de 1953 divide o setor com o consórcio de 1954 e retoma o controle total em 1973 e 1979."],
  ["koc", "KOC / KPC (Kuwait)", "KOC|KPC", "De sociedade BP–Gulf a estatal integrada.", "estatal kuwaitiana", "produção e exportação", "1934–hoje", "A KOC nasce em 1934 como sociedade entre a Anglo-Persian e a Gulf; é nacionalizada em 1975 e integrada à KPC em 1980."],
  ["inoc", "INOC / SOMO (Iraque)", "INOC|Basra Oil|North Oil Co|Maysan Oil|Midland Oil|Dhi Qar Oil|SOMO", "Estatal iraquiana e suas operadoras regionais.", "estatal iraquiana", "produção e comercialização", "1964–hoje", "A INOC é criada em 1964 e assume a IPC em 1972. Depois de 2009, suas subsidiárias regionais (Basra Oil, Maysan Oil, Dhi Qar Oil, Midland Oil, North Oil Co.) firmam contratos de serviço com companhias estrangeiras, enquanto a SOMO comercializa as exportações."],
  ["adnoc", "ADNOC (Abu Dhabi)", "ADNOC", "Estatal de Abu Dhabi com sócias estrangeiras minoritárias.", "estatal emiradense", "produção e refino", "1971–hoje", "Criada em 1971, mantém a participação de companhias internacionais nas concessões, diferente da nacionalização total dos vizinhos."],
  ["qe", "QatarEnergy", "QatarEnergy|QGPC", "Estatal de gás do Catar; o país disputa com EUA e Austrália o posto de maior exportador de GNL.", "estatal catari", "gás e GNL", "1974–hoje", "Nasce como QGPC em 1974 e passa a se chamar Qatar Petroleum (2001) e QatarEnergy (2021)."],
  ["pdo", "PDO (Omã)", "PDO", "Sociedade entre o Estado omani e a Shell.", "mista", "produção", "1937–hoje", "Herdeira de concessão da IPC, tem o Estado com 60% e a Shell com 34%."],
  ["aoc", "Arabian Oil Company (Japão)", "Arabian Oil Co", "Empresa japonesa que explorou o mar da Zona Neutra Saudita–Kuwaitiana.", "companhia japonesa", "exploração offshore (Khafji)", "1957–2000", "Obteve concessões offshore da Arábia Saudita (1957) e do Kuwait (1958), descobriu Khafji em 1960 e saiu quando a concessão expirou, em 2000."],
  ["iop", "Consórcio iraniano (1954)", "Consórcio iraniano", "Grupo de companhias estrangeiras que operou o petróleo do Irã após Mossadegh.", "consórcio", "produção e refino no Irã", "1954–1973", "Criado em 1954: BP 40%, Shell 14%, CFP 6% e cinco americanas (Exxon, Mobil, Socal, Texaco e Gulf) com 40% juntas. Em 1973 um novo acordo dá à NIOC a operação e o consórcio vira apenas comprador de petróleo."],
  ["dubaip", "Dubai Petroleum", "Dubai Petroleum", "Operadora dos campos offshore de Dubai, de Conoco ao Estado.", "companhia privada, depois estatal", "produção offshore", "1963–hoje", "Dubai concede a área à Continental Oil (Conoco) em 1963; Fateh é descoberto em 1966 e exporta desde 1969. Em 2006 o governo cria a Dubai Petroleum Establishment, que assume o controle em 2007."],
  ["shell", "Shell (Catar, Omã e região)", "\\bShell\\b", "Pioneira offshore no Catar, sócia histórica da PDO em Omã e do GTL em Ras Laffan.", "companhia anglo-holandesa", "exploração offshore, gás e GTL", "1952–hoje", "Recebe a concessão offshore do Catar em 1952, descobre Idd El Shargi (1960) e o supergigante North Field (1971) antes da nacionalização em 1977; volta ao Catar com a megaplanta Pearl GTL (2011) e mantém participação histórica no petróleo e no gás de Omã."],
  ["bapco", "Bapco (Bahrein)", "Bapco", "Pioneira do petróleo árabe no Golfo.", "estatal bareinita", "produção e refino", "1929–hoje", "Fundada pela SOCAL no Canadá para contornar as restrições britânicas, descobriu petróleo em 1932."],
  ["chevron", "Chevron (ex-SOCAL e Texaco)", "Chevron", "Herdeira das duas sócias americanas que fundaram a Aramco.", "companhia americana", "operadora na Zona Neutra", "1933–hoje", "A Standard Oil of California (SOCAL) obteve a concessão saudita em 1933 e virou Chevron em 1984; incorporou a Texaco, sua sócia desde 1936, em 2001. Opera hoje o campo de Wafra, na Zona Neutra Arábia Saudita–Kuwait."],
  ["north", "Maersk Oil / North Oil Company (Catar)", "Maersk|North Oil Company", "Da dinamarquesa Maersk à sociedade da QatarEnergy com a TotalEnergies.", "estrangeira e mista", "operadora de Al Shaheen", "1992–hoje", "A dinamarquesa Maersk Oil operou o campo marítimo de Al Shaheen por contrato de partilha de 1992 a 2017. A North Oil Company, formada em 2016 pela QatarEnergy (70%) e pela TotalEnergies (30%), venceu a licitação e assumiu a operação em julho de 2017."],
  ["cnpc", "Estatais chinesas (CNPC / Sinopec / CNOOC)", "CNPC|PetroChina|Sinopec|CNOOC|ZhenHua", "Principais parceiras estrangeiras na expansão recente do Iraque e do Irã.", "estatais chinesas", "contratos de serviço e refino", "2007–hoje", "A partir dos leilões iraquianos de 2009, CNPC/PetroChina (Rumaila, Halfaya, West Qurna-1), CNOOC (Maysan) e ZhenHua (East Baghdad) tornaram-se os maiores operadores estrangeiros no Iraque, enquanto a Sinopec desenvolveu Yadavaran no Irã e associou-se à Aramco na megarrefinaria YASREF em Yanbu."],
  ["eni", "Eni (ex-Agip)", "\\bEni\\b|Agip|Petrobel", "Estatal/mista italiana que desafiou o 50/50 no Irã (1957) e descobriu Zohr no Egito.", "companhia italiana", "exploração e produção", "1955–hoje", "Sob Enrico Mattei, rompeu o padrão 50/50 das Sete Irmãs em acordo com a NIOC (1957) e abriu o campo de Belayim no Egito (1955); hoje opera Zubair no Iraque, Zohr no Mediterrâneo egípcio e participa do projeto de gás ácido Hail e Ghasha em Abu Dhabi."],
  ["oxy", "Occidental Petroleum (Oxy)", "Occidental", "Companhia americana líder em recuperação avançada em Omã e gás ácido em Abu Dhabi.", "companhia americana", "recuperação avançada e gás ácido", "1984–hoje", "Revitalizou Idd El Shargi no Catar (1994–2019), transformou o campo pesado de Mukhaizna no maior produtor de Omã por injeção de vapor (2005), participa do gasoduto Dolphin e desenvolveu com a ADNOC o megaprojeto de gás ácido de Shah (2015)."],
  ["krg", "Operadoras do Curdistão (KAR / DNO / Dana Gas)", "KAR Group|\\bDNO\\b|Dana Gas|Gulf Keystone|\\bKRG\\b", "Empresas privadas e regionais sob contratos de partilha com Erbil.", "privadas / regionais", "petróleo e gás no Curdistão iraquiano", "2006–hoje", "Após 2006, o Governo Regional do Curdistão assinou contratos próprios com independentes como DNO (Tawke), KAR Group (Khurmala e oleoduto curdo), Gulf Keystone (Shaikan) e Dana Gas/Crescent (gás de Khor Mor), gerando longa disputa jurídica com Bagdá."],
];

export const CIDADES = [
  ["Riad", 46.72, 24.69], ["Jeddah", 39.19, 21.49], ["Meca", 39.83, 21.42], ["Medina", 39.61, 24.47], ["Dammam", 50.1, 26.43],
  ["Teerã", 51.39, 35.69], ["Isfahan", 51.67, 32.65], ["Abadan", 48.28, 30.36], ["Bagdá", 44.37, 33.31], ["Basra", 47.82, 30.5], ["Mossul", 43.13, 36.34], ["Kirkuk", 44.39, 35.47], ["Erbil", 44.01, 36.19],
  ["Cidade do Kuwait", 47.98, 29.37], ["Abu Dhabi", 54.37, 24.45], ["Dubai", 55.3, 25.2], ["Doha", 51.53, 25.29], ["Manama", 50.58, 26.22], ["Mascate", 58.4, 23.6],
  ["Istambul", 28.98, 41.01], ["Damasco", 36.29, 33.51], ["Jerusalém", 35.22, 31.78],
];

// Relações: [[países], "a" parceria | "e" tensão, de, até, título, texto]
export const RELACOES = [
  [["Reino Unido"], "a", 1820, 1971, "Protetorados britânicos no Golfo", "**1820–1971**: tratados de trégua e proteção põem a costa árabe do Golfo sob tutela britânica, para resguardar a rota da Índia."],
  [["Rússia"], "e", 1907, 1946, "Disputa russo-britânica e soviética pelo Irã", "**1907**: russos e britânicos dividem a Pérsia em zonas de influência. **1941–1946**: ocupação conjunta e crise do Azerbaijão."],
  [["Estados Unidos"], "a", 1945, 2026, "Petróleo por segurança", "**1945**: o encontro de Roosevelt e Ibn Saud no USS Quincy sela a aliança entre EUA e Arábia Saudita."],
  [["Egito"], "e", 1958, 1967, "Nasserismo contra as monarquias", "**1962–1967**: na guerra civil do Iêmen, Egito e Arábia Saudita apoiam lados opostos."],
  [["Israel"], "e", 1948, 2026, "Conflito árabe-israelense", "**1948, 1956, 1967, 1973** e as guerras seguintes; o embargo de 1973 usa o petróleo como arma política."],
  [["China"], "a", 2004, 2026, "Ásia vira o principal mercado", "A China torna-se o maior comprador do óleo do Golfo e, em **2023**, media a retomada de relações entre Irã e Arábia Saudita."],
  [["Iêmen"], "e", 2015, 2026, "Guerra do Iêmen", "**2015**: coalizão liderada pelos sauditas intervém contra os houthis, apoiados pelo Irã; desde **2023** há ataques a navios no Mar Vermelho."],
];

export const GLOSSARIO = [
  ["opep", "OPEP", "OPEP", "Organização dos Países Exportadores de Petróleo, fundada em Bagdá em 1960 por Arábia Saudita, Irã, Iraque, Kuwait e Venezuela."],
  ["sunita", "Sunitas", "sunitas?", "Ramo majoritário do islã (≈ 85%). Reconhece a sucessão dos primeiros califas escolhidos pela comunidade."],
  ["xiita", "Xiitas", "xiitas?|xiismo", "Ramo do islã que defende a sucessão pela família do Profeta, a partir de Ali. Maioria no Irã, no Iraque e no Bahrein."],
  ["ibadi", "Ibaditas", "ibaditas?", "Corrente distinta de sunitas e xiitas, predominante no interior de Omã."],
  ["wahhab", "Wahabismo", "wahab\\w*|wahhab\\w*", "Movimento reformista sunita de Muhammad ibn Abd al-Wahhab (séc. XVIII), aliado à família Al Saud."],
  ["linha", "Linha Vermelha", "Linha Vermelha", "Acordo de 1928 pelo qual os sócios da IPC só podiam explorar em conjunto dentro do antigo Império Otomano."],
  ["sete", "Sete Irmãs", "Sete Irmãs", "As sete companhias que dominaram o mercado até os anos 1970: Exxon, Mobil, SOCAL, Texaco, Gulf, Shell e BP."],
  ["golfo", "Golfo Pérsico", "Golfo Pérsico", "Nome tradicional em português. Os países árabes usam \"Golfo Arábico\", e a denominação é ela mesma um tema de disputa."],
  ["ormuz", "Estreito de Ormuz", "Ormuz|Hormuz", "Passagem entre o Golfo Pérsico e o Golfo de Omã, com cerca de 39 km no ponto mais estreito. Antes da guerra de 2026, passava por ela cerca de um quinto do petróleo consumido no mundo e quase todo o GNL do Catar. Desde 28 de fevereiro de 2026, o Irã mantém o estreito fechado ou com passagem restrita."],
  ["babel", "Bab el-Mandeb", "Bab el-Mandeb", "Estreito de cerca de 30 km entre o Iêmen e o Chifre da África, que liga o Mar Vermelho ao Golfo de Áden e leva ao Canal de Suez."],
  ["suez", "Canal de Suez", "Canal de Suez|Suez", "Canal egípcio aberto em 1869 entre o Mediterrâneo e o Mar Vermelho. Nasser o nacionalizou em 1956."],
  ["gnl", "GNL", "GNL", "Gás natural liquefeito: resfriado a cerca de −162 °C, ocupa cerca de 1/600 do volume e pode ir de navio onde não há gasoduto."],
  ["opepmais", "OPEP+", "OPEP\\+", "Aliança de 2016 entre a OPEP e produtores de fora dela, liderados pela Rússia, para coordenar cortes e aumentos de produção."],
  ["cotas", "Cotas da OPEP", "cotas?", "Limites de produção por país, adotados pela OPEP a partir de 1982 para sustentar o preço."],
  ["royalty", "Royalties", "royalt\\w+", "Pagamento ao Estado proporcional ao que a concessionária produz, em geral um percentual fixo do valor ou do volume."],
  ["cinq", "50/50", "50/50", "Divisão do lucro entre Estado e companhia, adotada na Arábia Saudita em 1950 e logo copiada pelos vizinhos. Aumentou muito a renda dos produtores sem tirar o controle das concessionárias."],
  ["concessao", "Concessão", "concess\\w+", "Contrato em que o Estado cede a uma companhia, por décadas, o direito de explorar e vender o petróleo em troca de royalties. A saudita de 1933 durava 60 anos."],
  ["nacionaliz", "Nacionalização", "nacionaliz\\w+", "Passagem do controle do petróleo das companhias estrangeiras para o Estado, total ou por participação. No Golfo ocorreu sobretudo entre 1951 e 1980."],
  ["xeique", "Xeique", "xeiques?", "Título de chefe tribal e de governante de pequenos Estados do Golfo, como Kuwait, Catar e os emirados."],
  ["tregua", "Estados da Trégua", "Estados da Trégua|Trucial", "Xeicados da costa árabe do Golfo que assinaram tratados de proteção com o Reino Unido a partir de 1820. Em 1971 formaram os Emirados Árabes Unidos."],
  ["sykes", "Sykes–Picot", "Sykes[–-]Picot", "Acordo secreto de 1916 entre Reino Unido e França para dividir as províncias árabes do Império Otomano."],
  ["mandato", "Mandatos", "mandatos?", "Tutela concedida pela Liga das Nações a Reino Unido e França sobre os territórios árabes otomanos, definida em San Remo em 1920."],
  ["balfour", "Declaração Balfour", "Balfour", "Carta de 1917 em que o governo britânico apoiou um \"lar nacional judaico\" na Palestina."],
  ["mossadegh", "Mossadegh", "Mossadegh", "Primeiro-ministro iraniano que nacionalizou a Anglo-Iranian em 1951. Foi derrubado em 1953 por um golpe apoiado por EUA e Reino Unido."],
  ["shatt", "Shatt al-Arab", "Shatt al-Arab", "Rio formado pela junção do Tigre e do Eufrates, com fronteira entre Irã e Iraque. A disputa sobre ele foi uma das causas da guerra de 1980."],
  ["zonaneutra", "Zona Neutra", "Zona Neutra", "Faixa entre a Arábia Saudita e o Kuwait, definida em 1922 e explorada em conjunto. Inclui os campos de Wafra e Khafji."],
  ["jcpoa", "JCPOA", "JCPOA", "Acordo nuclear de 2015 entre o Irã e as grandes potências, que trocava limites ao programa nuclear por alívio de sanções. Os EUA saíram dele em 2018."],
  ["houthis", "Houthis", "houthis?", "Movimento xiita zaidita do Iêmen, apoiado pelo Irã, que controla a capital Saná desde 2014 e ataca navios no Mar Vermelho desde 2023."],
  ["ociosa", "Capacidade ociosa", "capacidade ociosa", "Produção que um país pode ligar em poucos meses. A Arábia Saudita guarda a maior parte da reserva mundial, o que a torna produtora de última instância."],
  ["brent", "Brent e Dubai", "Brent|Dubai/Omã", "Referências de preço do petróleo: o Brent, do Mar do Norte, para o Atlântico, e o Dubai/Omã, que guia as vendas do Golfo para a Ásia."],
  ["fundosob", "Fundo soberano", "fundos? soberanos?", "Fundo estatal que investe a renda do petróleo no exterior. O do Kuwait, criado em 1953, é considerado o primeiro."],
  ["bpd", "Barril por dia", "bpd|mb/d|kbpd", "Unidade de produção: 1 barril = cerca de 159 litros. \"Mb/d\" é milhão de barris por dia; \"kbpd\", mil barris por dia."],
  ["calado", "Calado", "calado", "Profundidade que a parte submersa de um navio ocupa na água. Quanto mais carregado, maior o calado; um superpetroleiro cheio passa dos 20 metros."],
  ["vlcc", "Superpetroleiro (VLCC)", "superpetroleiros?|VLCC|ULCC", "Navio-tanque gigante, com capacidade para cerca de 2 milhões de barris (VLCC) ou mais (ULCC). Surgiram nos anos 1960 e 1970, quando Suez fechou e as viagens pelo sul da África ficaram longas."],
  ["gasassoc", "Gás associado", "gás associado", "Gás que sai do poço junto com o petróleo. Por muito tempo foi queimado em tochas por falta de dutos e de clientes."],
  ["preco", "Preço publicado", "preço publicado", "Preço de referência anunciado pelas companhias, sobre o qual elas calculavam os impostos e royalties devidos aos governos até os anos 1970."],
  ["servico", "Contrato de serviço", "contratos? de serviço", "Contrato em que a companhia estrangeira investe e opera o campo, mas recebe uma taxa por barril, sem se tornar dona do petróleo."],
  ["rentista", "Estado rentista", "Estado rentista", "Estado que vive sobretudo da renda de um recurso natural, e não de impostos sobre a população. Isso reduz a pressão por representação política."],
  ["estab", "Estabilização", "estabilização", "Processo que retira do petróleo cru o gás e o enxofre (gás sulfídrico) dissolvidos, para que possa ser armazenado e transportado com segurança."],
  ["derivados", "Derivados e polidutos", "derivados|polidutos?|nafta|querosene de aviação|\\bQAV\\b", "Produtos obtidos no refino do petróleo ou do condensado: gasolina, óleo diesel, querosene de aviação (QAV), óleo combustível marítimo e nafta petroquímica. Polidutos são dutos que transportam esses combustíveis já prontos."],
  ["lgn", "LGN e GLP", "\\bLGN\\b|\\bGLP\\b", "Líquidos de gás natural (etano, propano, butano e gasolina natural) separados do gás úmido. Propano e butano formam o GLP (gás de cozinha e insumo industrial); etano e nafta alimentam a petroquímica."],
  ["condensado", "Condensado", "condensados?", "Hidrocarboneto muito leve que permanece gasoso no reservatório profundo e condensa como líquido claro ao subir à superfície. Campos gigantes como North Field e South Pars rendem centenas de milhares de barris diários de condensado."],
  ["gtl", "GTL (Gas-to-Liquids)", "\\bGTL\\b", "Síntese química (Fischer–Tropsch) que transforma gás natural diretamente em diesel, querosene de aviação e nafta sintéticos ultralimpos, sem usar petróleo bruto. Ras Laffan, no Catar, abriga o maior complexo GTL do mundo."],
  ["bunkering", "Bunkering", "bunkering|bunker", "Abastecimento de combustível para navios mercantes. Fujairah, nos Emirados Árabes (fora de Ormuz), tornou-se um dos três maiores polos mundiais de bunkering, ao lado de Singapura e Roterdã."],
];

// ---------- camadas históricas e de povos (polígonos de base; scripts/oriente-medio-build/areas.mjs recorta na linha de costa e suaviza) ----------
export const AREAS = [
  // Pérsia antiga: só aparecem no passo do capítulo que os pede (campo ant)
  { g: "ant", n: "Império Persa Aquemênida (c. 500 a.C.)", c: "#8e44ad", l: [56.0, 34.0], p: [
    // Cirenaica e Egito (costa mediterrânea, oásis do deserto ocidental e vale do Nilo até Assuã)
    [19.8, 32.5], [20.2, 30.8], [22.0, 30.2], [24.5, 29.5], [25.8, 28.5], [27.2, 27.4], [28.6, 26.1], [29.9, 24.9], [31.3, 23.8], [32.9, 23.5], [34.6, 23.8], [36.2, 24.5],
    // Mar Vermelho, Sinai e franja norte do deserto árabe
    [34.6, 27.6], [34.9, 29.4], [36.2, 29.5], [37.8, 30.0], [39.6, 30.4], [41.8, 30.6], [44.0, 30.3], [46.2, 29.9], [47.8, 29.6],
    // Costa iraniana do Golfo Pérsico, Ormuz e Makran até o delta do Indo
    [48.6, 29.7], [50.0, 29.1], [51.2, 27.8], [53.2, 26.6], [55.2, 26.5], [56.6, 26.4], [58.0, 25.1], [61.5, 24.7], [65.0, 24.7], [67.8, 23.7],
    // Vale do Indo (Sindh, Punjab, Gandhara)
    [69.2, 24.5], [70.2, 26.2], [70.8, 27.8], [71.8, 29.3], [73.0, 30.8], [73.8, 32.3], [74.2, 33.8], [73.5, 35.2], [72.2, 36.4], [71.0, 37.3],
    // Sogdiana, Fergana e Corásmia (ao longo do Sir Dária e sul do Aral)
    [70.8, 38.6], [71.5, 40.2], [70.5, 41.2], [68.8, 41.8], [66.5, 42.2], [64.0, 42.6], [61.5, 43.2], [59.5, 43.3], [57.5, 42.5], [55.8, 41.6], [54.2, 40.6], [52.5, 40.0],
    // Cáspio e Cáucaso
    [50.2, 41.2], [48.8, 41.8], [47.0, 42.2], [45.0, 42.4], [43.0, 42.6], [41.4, 42.2],
    // Mar Negro, Trácia e Macedônia
    [39.5, 42.5], [35.0, 42.8], [30.0, 42.6], [28.0, 42.8], [26.5, 42.6], [24.8, 42.1], [23.2, 41.6], [21.8, 40.8], [21.8, 39.9],
    // Egeu e Mediterrâneo Oriental (inclui Chipre, exclui Grécia continental)
    [23.2, 39.8], [25.2, 39.2], [25.6, 37.8], [26.8, 36.2], [28.8, 35.8], [31.8, 34.4], [34.2, 34.4], [34.0, 32.5], [31.5, 32.2], [26.0, 32.6], [22.0, 33.4]
  ] },
  { g: "ant", n: "Império Persa Sassânida (c. 600)", c: "#8e44ad", l: [56.0, 34.0], p: [
    // Armênia e Cáucaso até Derbent
    [40.4, 39.4], [41.2, 40.8], [42.5, 41.6], [44.5, 42.1], [46.8, 42.2], [48.6, 42.0],
    // Mar Cáspio e nordeste (Gorgan, Merv, Bactria, Herat)
    [49.5, 41.5], [52.0, 39.5], [54.2, 39.5], [55.8, 39.8], [58.0, 40.2], [60.5, 40.2], [63.0, 39.6], [65.2, 38.6], [67.0, 37.2], [68.2, 35.6],
    // Leste (Hindu Kush, Sistão, Aracósia, Makran)
    [68.0, 33.8], [67.4, 31.8], [67.0, 29.8], [66.6, 27.8], [66.5, 25.0],
    // Costa de Makran e margem norte do Golfo Pérsico
    [63.0, 24.8], [59.5, 24.8], [56.8, 26.3], [55.2, 26.65], [53.0, 26.7], [50.8, 28.2], [48.6, 29.4],
    // Mesopotâmia e fronteira do Eufrates com Bizâncio
    [47.2, 29.4], [45.6, 30.2], [44.0, 31.2], [42.4, 32.5], [41.0, 33.8], [40.0, 35.2], [39.6, 36.6], [39.8, 38.0]
  ] },
  // povos e religiões (predomínio aproximado)
  { g: "povo", n: "Árabes sunitas", c: "#d4a017", l: [45.0, 23.0], p: [
    // Costa do Levante e fronteira norte da Síria
    [34.2, 31.2], [34.8, 33.5], [35.4, 35.8], [36.6, 36.7], [38.2, 36.8], [40.0, 36.6], [41.5, 36.3], [42.8, 36.0],
    // Iraque ocidental/central (contornando Curdistão e sul xiita)
    [43.5, 35.2], [44.1, 34.2], [44.2, 33.2], [44.0, 32.2], [44.6, 31.1], [45.8, 30.2], [47.2, 29.6], [48.3, 29.2],
    // Golfo Pérsico (contornando a faixa xiita do leste saudita) até Catar e Emirados
    [49.1, 27.1], [48.9, 26.2], [49.0, 25.2], [50.6, 24.5], [51.6, 26.5], [53.5, 25.0], [56.5, 26.3],
    // Fronteira com ibaditas de Omã e costa sul do Iêmen
    [56.0, 24.4], [55.3, 23.2], [55.4, 21.8], [56.2, 20.4], [55.8, 18.8], [54.0, 16.5], [50.0, 14.0], [45.0, 12.2], [43.0, 12.6],
    // Contornando o planalto zaidita do norte do Iêmen até o Mar Vermelho e Hejaz
    [42.6, 14.5], [42.8, 16.5], [42.2, 17.6], [39.5, 20.0], [37.5, 24.0], [34.5, 28.5], [34.2, 29.6]
  ] },
  { g: "povo", n: "Árabes xiitas", c: "#1b7f4b", l: [46.4, 31.3], p: [
    [43.8, 32.6], [44.4, 33.3], [45.2, 33.4], [46.2, 33.0], [47.2, 32.3], [48.2, 31.6],
    [49.0, 30.8], [49.0, 29.8], [48.0, 29.6], [46.6, 30.0], [45.2, 30.7], [44.2, 31.6]
  ] },
  { g: "povo", n: "Xiitas do leste saudita", c: "#1b7f4b", l: [49.6, 26.3], p: [
    [49.1, 27.15], [49.65, 27.1], [50.3, 26.6], [50.3, 25.9], [50.15, 25.3], [49.55, 25.05], [49.05, 25.35], [49.0, 26.1], [49.0, 26.75]
  ] },
  { g: "povo", n: "Xiitas do Bahrein", c: "#1b7f4b", l: [50.7, 26.2], suave: false, iso: ["048"], p: [
    [50.35, 26.35], [50.75, 26.35], [50.75, 25.75], [50.35, 25.75]
  ] },
  { g: "povo", n: "Persas (xiitas)", c: "#c0392b", l: [54.0, 32.5], p: [
    [48.5, 34.4], [49.0, 35.8], [49.4, 37.6], [51.5, 37.2], [54.2, 37.5], [56.8, 37.8], [59.2, 37.6],
    [61.0, 36.2], [60.8, 34.2], [60.6, 31.8], [60.4, 29.2], [58.8, 27.6], [56.8, 26.8], [54.5, 26.4],
    [52.0, 27.4], [50.2, 29.2], [49.2, 30.8], [48.7, 32.6]
  ] },
  { g: "povo", n: "Curdos", c: "#2471a3", l: [43.3, 37.0], p: [
    [37.8, 38.0], [39.0, 39.2], [40.8, 39.9], [42.6, 40.0], [44.2, 39.6], [45.0, 38.4], [45.6, 37.0],
    [46.6, 35.8], [47.4, 34.5], [46.8, 33.6], [45.6, 33.8], [44.7, 34.8], [43.8, 35.8], [42.5, 36.6],
    [40.8, 36.9], [39.2, 37.0], [38.0, 37.2]
  ] },
  { g: "povo", n: "Turcos (sunitas)", c: "#7d3c98", l: [33.0, 39.0], iso: ["792"], p: [
    [25.5, 42.2], [29.0, 42.0], [33.5, 42.5], [37.5, 41.8], [41.5, 41.6], [41.4, 40.2],
    [39.8, 39.4], [38.2, 38.4], [37.8, 37.2], [36.5, 36.5], [35.5, 35.8], [32.5, 35.8], [28.5, 36.0], [26.0, 37.0], [25.5, 40.0]
  ] },
  { g: "povo", n: "Ibaditas", c: "#117a65", l: [57.2, 22.8], p: [
    [55.9, 24.1], [56.8, 24.4], [58.0, 23.9], [59.8, 22.8], [59.6, 21.8], [58.6, 21.2], [57.2, 21.3], [56.1, 22.1], [55.7, 23.2]
  ] },
  { g: "povo", n: "Zaiditas (xiitas)", c: "#6e8b3d", l: [44.0, 16.2], p: [
    [43.1, 17.2], [44.2, 17.4], [45.0, 16.8], [45.1, 15.8], [44.8, 14.8], [44.1, 14.3], [43.5, 14.6], [43.2, 15.6], [43.0, 16.5]
  ] },
  // Sykes–Picot (1916): linhas retas de tratado no interior, recortadas na costa real
  { g: "hist", n: "Zona francesa (Sykes-Picot)", c: "#2471a3", de: 1916, ate: 1919, l: [38.5, 36.3], suave: false, p: [
    [34.5, 36.8], [34.8, 33.1], [35.6, 33.1], [38.5, 33.0], [41.2, 34.4], [43.6, 35.3], [45.4, 35.8],
    [44.9, 37.3], [44.0, 38.0], [41.5, 38.2], [38.5, 38.3], [36.2, 38.0], [34.5, 37.2]
  ] },
  { g: "hist", n: "Zona britânica (Sykes-Picot)", c: "#c0392b", de: 1916, ate: 1919, l: [43.5, 31.8], suave: false, p: [
    [35.5, 31.3], [35.6, 33.1], [38.5, 33.0], [41.2, 34.4], [43.6, 35.3], [45.4, 35.8],
    [45.6, 34.2], [46.3, 32.8], [47.4, 31.2], [48.2, 30.0], [48.0, 29.0], [46.5, 29.1], [42.5, 29.8], [38.5, 30.2], [35.0, 29.3]
  ] },
  { g: "hist", n: "Palestina internacional", c: "#d4a017", de: 1916, ate: 1919, l: [34.0, 32.0], suave: false, p: [
    [34.6, 33.1], [35.6, 33.1], [35.5, 31.3], [34.1, 31.3], [34.1, 32.2]
  ] },
];

export const EVENTOS = {
  1299: "Osman I funda o principado que dará origem ao Império Otomano",
  1453: "Os otomanos tomam Constantinopla",
  1501: "Os safávidas fazem do xiismo a religião do Estado no Irã",
  1514: "Batalha de Chaldiran fixa a fronteira entre otomanos e safávidas",
  1517: "Os otomanos tomam o Egito e assumem a tutela de Meca e Medina",
  1639: "Tratado de Zuhab: a fronteira otomano-persa divide árabes, curdos e persas",
  1744: "Pacto entre Al Saud e Abd al-Wahhab em Diriyah",
  1901: "Concessão D'Arcy na Pérsia",
  1908: "Primeiro grande petróleo em Masjed Soleyman",
  1914: "Londres compra o controle da Anglo-Persian para abastecer a Marinha",
  1916: "Acordo secreto Sykes–Picot",
  1917: "Declaração Balfour",
  1920: "Conferência de San Remo distribui os mandatos",
  1923: "Tratado de Lausanne: a Turquia nasce e o Curdistão fica sem Estado",
  1928: "Acordo da Linha Vermelha",
  1932: "Fundação do Reino da Arábia Saudita; petróleo no Bahrein",
  1933: "Arábia Saudita concede o petróleo à SOCAL",
  1938: "Petróleo em Dammam (Arábia Saudita) e Burgan (Kuwait)",
  1945: "Encontro de Roosevelt e Ibn Saud",
  1948: "Criação de Israel; descoberta de Ghawar",
  1951: "Irã nacionaliza o petróleo",
  1953: "Golpe derruba Mossadegh",
  1956: "Crise de Suez",
  1960: "Fundação da OPEP em Bagdá",
  1971: "Reino Unido deixa o Golfo; nascem os Emirados",
  1973: "Embargo árabe e primeiro choque do petróleo",
  1979: "Revolução Islâmica no Irã; segundo choque",
  1980: "Começa a guerra Irã–Iraque",
  1984: "Guerra dos Petroleiros no Golfo",
  1990: "Iraque invade o Kuwait",
  1991: "Guerra do Golfo e poços em chamas no Kuwait",
  2003: "Invasão do Iraque",
  2016: "Nasce a OPEP+ com a Rússia",
  2017: "Bloqueio ao Catar",
  2019: "Ataque a Abqaiq e Khurais",
  2023: "Guerra em Gaza e ataques houthis no Mar Vermelho",
  2025: "Israel e EUA bombardeiam instalações nucleares do Irã",
  2026: "Guerra entre EUA, Israel e Irã; Khamenei é morto e Ormuz fecha",
};

// Blocos da linha do tempo: [de, até, título, [itens "ícone.tema.escopo|texto|@ano;lon,lat,zoom"]]
export const ERAS = [
  [1299, 1913, "Impérios, fé e povos", [
    "p.P.B|1501: **Sunitas e xiitas viram fronteira política**. Os safávidas adotam o xiismo no Irã, enquanto os otomanos lideram o mundo sunita.|@1501;51,33,4.2",
    "w.P.B|1514–1639: **Guerras otomano-persas** desenham a linha que ainda separa Iraque e Irã, cortando o território curdo.|@1639;45,34,4.8",
    "p.P.B|1744: **Aliança de Diriyah** entre a família Al Saud e o pregador Muhammad ibn Abd al-Wahhab, base do futuro Estado saudita.|@1744;46.6,24.7,5",
    "p.O.B|1901–1908: **Concessão D'Arcy** e descoberta em Masjed Soleyman abrem a era do petróleo.|@1908;49.3,31.9,6",
  ]],
  [1914, 1932, "Sykes–Picot e o novo mapa", [
    "w.P.W|1914–1918: o Império Otomano entra na **Primeira Guerra** ao lado da Alemanha e é derrotado.|@1915;40,34,4.2",
    "p.P.B|1916: **Sykes–Picot** divide em segredo as províncias árabes entre França e Reino Unido.|@1916;40,34,4.6",
    "p.P.B|1917–1923: **Balfour, San Remo e Lausanne**: os vencedores da guerra traçam fronteiras que dividem os curdos e põem grupos rivais no mesmo país.|@1923;41,35,4.6",
    "p.O.B|1928: **Linha Vermelha**: as companhias ocidentais partilham o petróleo do antigo território otomano.|@1928;44,33,4.2",
  ]],
  [1933, 1949, "A era das concessões", [
    "o.O.B|1933: a Arábia Saudita entrega a concessão à **SOCAL**, rompendo o monopólio britânico.|@1933;50,26,5.6",
    "o.O.B|1938: **Dammam** e **Burgan** revelam o potencial da costa do Golfo.|@1938;49,28,5.2",
    "p.P.B|1945: **Roosevelt e Ibn Saud** iniciam a aliança petróleo por segurança.|@1945;45,25,4.2",
  ]],
  [1950, 1971, "50/50, nacionalismo e OPEP", [
    "p.O.B|1950: a Aramco aceita dividir o lucro **meio a meio**.|@1950;49,26,5",
    "w.P.B|1951–1953: o Irã **nacionaliza** o petróleo e um golpe apoiado por EUA e Reino Unido derruba Mossadegh.|@1953;50,31,4.8",
    "p.O.B|1960: nasce a **OPEP**.|@1960;44.4,33.3,4.6",
  ]],
  [1972, 1989, "Nacionalizações, choques e revolução", [
    "m.M.B|1973: **embargo árabe**: o preço do barril quadruplica.|@1973;46,27,4.2",
    "w.P.B|1979: **Revolução Iraniana** e segundo choque.|@1979;53,32,4.4",
    "w.PO.B|1980–1988: **guerra Irã–Iraque** e ataques a petroleiros.|@1984;50,29,5",
  ]],
  [1990, 2026, "Guerras do Golfo, xisto e OPEP+", [
    "w.PO.B|1990–1991: invasão e libertação do **Kuwait**.|@1991;47.8,29.3,6",
    "w.P.B|2003: a invasão do **Iraque** reacende a disputa entre xiitas, sunitas e curdos.|@2003;44,33,5",
    "m.OM.B|2016: **OPEP+** une o cartel à Rússia.|@2016;48,26,4",
    "w.P.B|2019–2025: ataque a **Abqaiq**, ataques houthis no Mar Vermelho e bombardeio das instalações nucleares do **Irã**.|@2023;48,22,3.8",
    "w.PO.B|2026: guerra entre EUA, Israel e Irã. **Ormuz** fica fechado ou restrito por meses, e o petróleo do Golfo depende dos dutos que contornam o estreito.|@2026;53,26,3.6",
  ]],
];
