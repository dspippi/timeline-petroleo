// Presidentes da Petrobras e retratos (extraídos de https://pt.wikipedia.org/wiki/Lista_de_presidentes_da_Petrobras)
const PETRO_LEADERS = [
  [
    "Juracy Magalhães",
    1954.253,
    1954.669,
    ""
  ],
  [
    "Artur Levy",
    1954.694,
    1956.083,
    ""
  ],
  [
    "Janary Gentil Nunes",
    1956.089,
    1958.938,
    ""
  ],
  [
    "Idálio Sardenberg",
    1958.944,
    1961.086,
    ""
  ],
  [
    "Geonísio Carvalho Barroso",
    1961.134,
    1962.011,
    ""
  ],
  [
    "Francisco Mangabeira",
    1962.043,
    1963.43,
    ""
  ],
  [
    "Albino Silva",
    1963.444,
    1964.073,
    ""
  ],
  [
    "Osvino Ferreira Alves",
    1964.073,
    1964.255,
    ""
  ],
  [
    "Ademar de Queirós",
    1964.266,
    1966.495,
    ""
  ],
  [
    "Irnack Carvalho do Amaral",
    1966.495,
    1967.237,
    ""
  ],
  [
    "Arthur Duarte Candal da Fonseca",
    1967.237,
    1969.228,
    ""
  ],
  [
    "Waldemar Levy Cardoso",
    1969.239,
    1969.828,
    ""
  ],
  [
    "Ernesto Geisel",
    1969.847,
    1973.513,
    ""
  ],
  [
    "Floriano Peixoto Faria Lima",
    1973.543,
    1974.75,
    ""
  ],
  [
    "Araken de Oliveira",
    1974.755,
    1979.202,
    ""
  ],
  [
    "Shigeaki Ueki",
    1979.234,
    1984.656,
    ""
  ],
  [
    "Thelmo Dutra de Rezende",
    1984.656,
    1985.215,
    ""
  ],
  [
    "Hélio Beltrão",
    1985.215,
    1986.371,
    ""
  ],
  [
    "Ozires Silva",
    1986.382,
    1988.47,
    ""
  ],
  [
    "Armando Guedes Coelho",
    1988.47,
    1989.059,
    ""
  ],
  [
    "Orlando Galvão Filho",
    1989.059,
    1989.298,
    ""
  ],
  [
    "Carlos Sant'Anna",
    1989.298,
    1990.226,
    ""
  ],
  [
    "Luís Octavio Carvalho da Motta Veiga",
    1990.226,
    1990.798,
    ""
  ],
  [
    "Eduardo de Freitas Teixeira",
    1990.798,
    1991.237,
    ""
  ],
  [
    "Alfeu de Melo Valença",
    1991.253,
    1991.637,
    ""
  ],
  [
    "Ernesto Weber",
    1991.637,
    1992.341,
    ""
  ],
  [
    "Benedicto Fonseca Moreira",
    1992.341,
    1992.879,
    ""
  ],
  [
    "Joel Mendes Rennó",
    1992.879,
    1999.185,
    ""
  ],
  [
    "José Coutinho Barbosa",
    1999.185,
    1999.228,
    ""
  ],
  [
    "Henri Philippe Reichstul",
    1999.228,
    2001.97,
    ""
  ],
  [
    "Francisco Gros",
    2002.003,
    2003.003,
    ""
  ],
  [
    "José Eduardo Dutra",
    2003.003,
    2005.556,
    ""
  ],
  [
    "Sergio Gabrielli",
    2005.556,
    2012.116,
    ""
  ],
  [
    "Graça Foster",
    2012.116,
    2015.091,
    ""
  ],
  [
    "Aldemir Bendine",
    2015.097,
    2016.411,
    ""
  ],
  [
    "Pedro Parente",
    2016.411,
    2018.417,
    ""
  ],
  [
    "Ivan Monteiro",
    2018.417,
    2019.005,
    ""
  ],
  [
    "Roberto Castello Branco",
    2019.005,
    2021.282,
    ""
  ],
  [
    "Joaquim Silva e Luna",
    2021.29,
    2022.282,
    ""
  ],
  [
    "José Mauro Ferreira Coelho",
    2022.285,
    2022.468,
    ""
  ],
  [
    "Caio Paes de Andrade",
    2022.489,
    2023.008,
    ""
  ],
  [
    "João Henrique Rittershaussen",
    2023.008,
    2023.067,
    "interino"
  ],
  [
    "Jean Paul Prates",
    2023.067,
    2024.368,
    ""
  ],
  [
    "Clarice Coppetti",
    2024.371,
    2024.395,
    "interina"
  ],
  [
    "Magda Chambriard",
    2024.395,
    2028,
    ""
  ]
];
const PETRO_PORTRAITS = {
  "Juracy Magalhães": "portraits/pb-juracy-magalhaes.jpg",
  "Janary Gentil Nunes": "portraits/pb-janary-gentil-nunes.jpg",
  "Idálio Sardenberg": "portraits/pb-idalio-sardenberg.png",
  "Francisco Mangabeira": "portraits/pb-francisco-mangabeira.jpg",
  "Osvino Ferreira Alves": "portraits/pb-osvino-ferreira-alves.jpg",
  "Ademar de Queirós": "portraits/pb-ademar-de-queiros.jpg",
  "Arthur Duarte Candal da Fonseca": "portraits/pb-arthur-duarte-candal-da-fonseca.jpg",
  "Waldemar Levy Cardoso": "portraits/pb-waldemar-levy-cardoso.jpg",
  "Ernesto Geisel": "portraits/pb-ernesto-geisel.png",
  "Floriano Peixoto Faria Lima": "portraits/pb-floriano-peixoto-faria-lima.jpg",
  "Araken de Oliveira": "portraits/pb-araken-de-oliveira.jpg",
  "Shigeaki Ueki": "portraits/pb-shigeaki-ueki.jpg",
  "Hélio Beltrão": "portraits/pb-helio-beltrao.jpg",
  "Ozires Silva": "portraits/pb-ozires-silva.jpg",
  "Joel Mendes Rennó": "portraits/pb-joel-mendes-renno.jpg",
  "Francisco Gros": "portraits/pb-francisco-gros.jpg",
  "José Eduardo Dutra": "portraits/pb-jose-eduardo-dutra.jpg",
  "Sergio Gabrielli": "portraits/pb-sergio-gabrielli.jpg",
  "Graça Foster": "portraits/pb-graca-foster.jpg",
  "Aldemir Bendine": "portraits/pb-aldemir-bendine.jpg",
  "Pedro Parente": "portraits/pb-pedro-parente.jpg",
  "Ivan Monteiro": "portraits/pb-ivan-monteiro.jpg",
  "Roberto Castello Branco": "portraits/pb-roberto-castello-branco.jpg",
  "Joaquim Silva e Luna": "portraits/pb-joaquim-silva-e-luna.jpg",
  "Caio Paes de Andrade": "portraits/pb-caio-paes-de-andrade.jpg",
  "Jean Paul Prates": "portraits/pb-jean-paul-prates.jpg",
  "Clarice Coppetti": "portraits/pb-clarice-coppetti.jpg",
  "Magda Chambriard": "portraits/pb-magda-chambriard.jpg"
};
const PETRO_PORTRAIT_SRC = {
  "Juracy Magalhães": "Wikipédia / Wikimedia Commons (Juracy_Magalhães.jpg)",
  "Janary Gentil Nunes": "Wikipédia / Wikimedia Commons (Janary_Nunes_AP.jpg)",
  "Idálio Sardenberg": "Wikipédia / Wikimedia Commons (IdalioSardenberg.png)",
  "Francisco Mangabeira": "Wikipédia / Wikimedia Commons (lossy-page1-120px-Francisco_Mangabeira,_presidente_da_Petrobras..tif.jpg)",
  "Osvino Ferreira Alves": "Wikipédia / Wikimedia Commons (lossy-page1-120px-Osvino_Ferreira_Alves,_General..tif.jpg)",
  "Ademar de Queirós": "Wikipédia / Wikimedia Commons (MalAdhemarQueiroz.jpg)",
  "Arthur Duarte Candal da Fonseca": "Wikipédia / Wikimedia Commons (Gen_div_arthur_duarte_candal_fonseca_01.07.69_a_17.09.69.jpg)",
  "Waldemar Levy Cardoso": "Wikipédia / Wikimedia Commons (MalLevyCardoso.jpg)",
  "Ernesto Geisel": "Wikipédia / Wikimedia Commons (Foto_oficial_do_presidente_Ernesto_Geisel.png)",
  "Floriano Peixoto Faria Lima": "Wikipédia / Wikimedia Commons (lossy-page1-120px-Floriano_Peixoto_Faria_Lima,_Governador_do_Rio_de_Janeiro.tiff.jpg)",
  "Araken de Oliveira": "Wikipédia / Wikimedia Commons (ArakendeOliveira.jpg)",
  "Shigeaki Ueki": "Wikipédia / Wikimedia Commons (lossy-page1-120px-Shigeaki_Ueki.tif.jpg)",
  "Hélio Beltrão": "Wikipédia / Wikimedia Commons (lossy-page1-120px-Hélio_Marcos_Pena_Beltrão,_Ministro_Extraordinário_da_Desburocratização.tif.jpg)",
  "Ozires Silva": "Wikipédia / Wikimedia Commons (Ozires_Silva.jpg)",
  "Joel Mendes Rennó": "Wikipédia / Wikimedia Commons (Joel_Mendes_Rennó.jpg)",
  "Francisco Gros": "Wikipédia / Wikimedia Commons (Francisco_Gros.jpg)",
  "José Eduardo Dutra": "Wikipédia / Wikimedia Commons (José_Eduardo_Dutra_presidente_PT.jpg)",
  "Sergio Gabrielli": "Wikipédia / Wikimedia Commons (Jose_Sergio_Gabrielli_2011.jpg)",
  "Graça Foster": "Wikipédia / Wikimedia Commons (Maria_das_Graças_Foster_2012-02-10_002.jpg)",
  "Aldemir Bendine": "Wikipédia / Wikimedia Commons (Aldemir_Bendine.jpg)",
  "Pedro Parente": "Wikipédia / Wikimedia Commons (Pedro_Parente_2016.jpg)",
  "Ivan Monteiro": "Wikipédia / Wikimedia Commons (Entrevistas_Diversas_(28885222088).jpg)",
  "Roberto Castello Branco": "Wikipédia / Wikimedia Commons (Roberto_Castello_Branco_(cropped).jpg)",
  "Joaquim Silva e Luna": "Wikipédia / Wikimedia Commons (Transmissão_de_Cargo_Secretaria_Geral_do_Ministério_da_Defesa_(22188730203).jpg)",
  "Caio Paes de Andrade": "Wikipédia / Wikimedia Commons (Caiomarioccjc.jpg)",
  "Jean Paul Prates": "Wikipédia / Wikimedia Commons (Foto_Oficial_de_Jean_Paul_Prates_como_Senador.jpg)",
  "Clarice Coppetti": "Wikipédia / Wikimedia Commons (Senado_Petrobras_70_anos_01.jpg)",
  "Magda Chambriard": "Wikipédia / Wikimedia Commons (Magda_Chambriard,_June_2024.jpg)"
};
