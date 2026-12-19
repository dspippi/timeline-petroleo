/* Capítulos e paradas interativas do Atlas Geográfico Mundial (/geografico),
   inspirados nos livros de geografia política de Tim Marshall:
   1. Prisioneiros da Geografia (2015), 10 capítulos
   2. O Poder da Geografia (2021), 10 capítulos

   Os textos são resumos próprios, escritos para o atlas. Eles seguem os temas e a
   ordem dos capítulos dos livros, não copiam trechos das obras e incluem fatos
   posteriores à publicação (atualizados até dezembro de 2026). O campo "ref" de
   cada capítulo indica o livro e o capítulo em que o tema é tratado. */
(function (global) {
  "use strict";

  const TIM_MARSHALL_BOOKS = {
    books: [
      {
        id: "prisoners",
        title: "Prisioneiros da Geografia",
        short: "Livro 1 · Prisioneiros",
        accent: "#0f766e",
        desc: "Resumos próprios inspirados no livro de Tim Marshall sobre como relevo, rios, mares e clima limitam as escolhas das grandes potências. Não reproduzem o texto da obra e incluem fatos até 2026.",
      },
      {
        id: "power",
        title: "O Poder da Geografia",
        short: "Livro 2 · O Poder",
        accent: "#b45309",
        desc: "Resumos próprios inspirados no livro de Tim Marshall sobre dez regiões que pesam na política do século XXI, da Austrália ao Sahel e ao Espaço. Não reproduzem o texto da obra e incluem fatos até 2026.",
      },
    ],

    chapters: [
      // =====================================================================
      // LIVRO 1: PRISIONEIROS DA GEOGRAFIA (2015)
      // =====================================================================
      {
        id: "p1-russia",
        bookId: "prisoners",
        num: 1,
        ref: "Tim Marshall, Prisioneiros da Geografia (2015), capítulo 1: Rússia",
        title: "Rússia",
        subtitle: "A planície aberta a oeste, os Urais e a busca por portos sem gelo",
        region: "Eurásia",
        thesis: "A Rússia não tem montanhas que protejam Moscou pelo oeste e boa parte de seu litoral congela no inverno. Por isso, seus governos procuraram manter territórios aliados ou controlados entre o país e a Europa e garantir portos abertos o ano todo.",
        center: [46, 56],
        zoom: 2.6,
        pitch: 0,
        proj: "mercator",
        terrain3D: false,
        baseMode: "esri-physical",
        summary: {
          barriers: ["Planície do Norte Europeu (sem barreira natural até Moscou)", "Montes Urais (limite entre a Rússia europeia e a asiática)", "Cáucaso ao sul"],
          lifelines: ["Rio Volga e bacia do Cáspio", "Ferrovia Transiberiana", "Rios siberianos (Obi, Ienissei)"],
          chokepoints: ["Bósforo e Dardanelos (saída do Mar Negro)", "Estreitos da Dinamarca (saída do Báltico)", "Passagem GIUK (Groenlândia, Islândia e Reino Unido)"],
          imperatives: ["Manter uma faixa de países-tampão a oeste", "Garantir portos sem gelo no Mar Negro e no Ártico", "Ligar a Rússia europeia aos recursos da Sibéria"],
        },
        stops: [
          {
            title: "A Planície do Norte Europeu",
            center: [28, 53],
            zoom: 3.6,
            pitch: 15,
            text: [
              "**A Planície do Norte Europeu vai do oeste da França aos Montes Urais**. Na Polônia ela é relativamente estreita, limitada pelo Mar Báltico ao norte e pelos Montes Cárpatos ao sul. Daí para leste, alarga-se até ocupar quase toda a Rússia europeia.",
              "**Como não há cadeia de montanhas entre a Polônia e Moscou**, exércitos da Polônia (1605), da Suécia (1708), da França (1812) e da Alemanha (1914 e 1941) avançaram por ali. **A resposta russa foi buscar profundidade estratégica**, ou seja, distância entre a fronteira e a capital, controlando os países do caminho. Depois de 1945, esse papel coube aos Estados do bloco soviético no Leste Europeu."
            ],
            observe: "Observe no relevo a faixa baixa contínua da Polônia até Moscou, comprimida entre o Mar Báltico e os Cárpatos antes de se alargar.",
            markers: [
              [21.0, 52.2, "Polônia (trecho estreito da planície)", "point"],
              [37.6, 55.75, "Moscou", "capital"],
              [24.5, 49.0, "Arco dos Cárpatos", "barrier"]
            ],
            lines: [
              { coords: [[10, 52.5], [21, 52.2], [27.5, 53.9], [37.6, 55.75]], label: "Rota de invasões pela planície europeia", kind: "corridor" }
            ]
          },
          {
            title: "Portos congelados e o Mar Negro",
            fontes: [{"t":"Meduza, 10 ago 2026","u":"https://meduza.io/en/news/2026/08/10/russia-and-syria-agree-to-turn-russian-military-bases-into-joint-training-centers"},{"t":"The Moscow Times, 11 ago 2026","u":"https://themoscowtimes.com/2026/08/11/russia-says-syria-base-deal-will-boost-ties-source-says-some-russian-forces-will-stay-a93444"}],
            center: [34, 43.5],
            zoom: 4.5,
            pitch: 28,
            text: [
              "A Rússia tem um dos litorais mais longos do mundo, mas **grande parte dele fica no Ártico e congela por meses**. Vladivostok, no Pacífico, precisa de quebra-gelos no inverno e dá para o Mar do Japão, cujas saídas passam junto ao Japão e à Coreia. Murmansk não congela porque recebe águas mornas vindas do Atlântico, porém seus navios precisam atravessar a passagem entre Groenlândia, Islândia e Reino Unido.",
              "No Mar Negro, a Rússia usa Sebastopol, na Crimeia (anexada em 2014 sem reconhecimento internacional), e Novorossiysk. Para chegar ao oceano, **os navios têm de passar pelo Bósforo e pelos Dardanelos, controlados pela Turquia**, e depois por Gibraltar ou Suez. Em 2022 a Turquia fechou os estreitos aos navios de guerra dos países em conflito, e os ataques da Ucrânia levaram a Rússia a retirar boa parte da frota de Sebastopol.",
              "A base naval de Tartus, na Síria, servia de apoio no Mediterrâneo. Com a queda do governo de Assad no fim de 2024, **sua posição ficou incerta**, e em agosto de 2026 os dois países acertaram transformar as bases russas na Síria em centros de treinamento conjunto."
            ],
            observe: "Acompanhe a saída da Frota do Mar Negro, de Sebastopol pelo Bósforo até o Mediterrâneo Oriental.",
            markers: [
              [33.52, 44.6, "Sebastopol (base naval na Crimeia)", "choke"],
              [29.05, 41.12, "Estreito do Bósforo (Turquia)", "choke"],
              [33.08, 68.97, "Murmansk (porto ártico sem gelo)", "point"]
            ],
            lines: [
              { coords: [[33.52, 44.6], [29.05, 41.12], [26.2, 40.0], [25.0, 36.5], [35.88, 34.89]], label: "Saída naval: Crimeia → Bósforo → Mediterrâneo", kind: "route" }
            ]
          },
          {
            title: "Urais, Sibéria e Cáucaso",
            center: [65, 57],
            zoom: 2.8,
            pitch: 35,
            terrain3D: true,
            text: [
              "A leste dos Montes Urais fica a Planície da Sibéria Ocidental, **de onde sai a maior parte do gás e do petróleo russos**. O clima é muito frio, o solo fica congelado em grandes áreas e os principais rios correm para o norte, rumo ao Ártico, o que dificulta usá-los para levar produtos aos mercados.",
              "Ao sul, a cordilheira do Cáucaso separa a Rússia da Geórgia, da Armênia e do Azerbaijão e abriga muitos povos diferentes, com guerras na Chechênia, na Geórgia e em Nagorno-Karabakh. Em 1991, **a dissolução da União Soviética criou 15 Estados** e afastou o território controlado por Moscou centenas de quilômetros para leste."
            ],
            observe: "Ligue o 3D e compare a planície baixa e plana da Sibéria Ocidental, a linha estreita dos Urais e o relevo alto do Cáucaso ao sul.",
            markers: [
              [59.8, 60.5, "Montes Urais", "barrier"],
              [42.44, 43.35, "Cáucaso (barreira ao sul)", "barrier"],
              [72.0, 61.0, "Sibéria Ocidental (gás e petróleo)", "point"]
            ],
            lines: [
              { coords: [[37.6, 55.75], [60.6, 56.8], [82.9, 55.0], [104.3, 52.3], [131.9, 43.1]], label: "Ferrovia Transiberiana", kind: "corridor" }
            ]
          }
        ]
      },

      {
        id: "p2-china",
        bookId: "prisoners",
        num: 2,
        ref: "Tim Marshall, Prisioneiros da Geografia (2015), capítulo 2: China",
        title: "China",
        subtitle: "As planícies do leste, o Tibete e a Primeira Cadeia de Ilhas",
        region: "Ásia Oriental",
        thesis: "Em terra, a China é protegida por desertos, selvas e pelo Planalto do Tibete. No mar, arquipélagos ligados aos Estados Unidos e estreitos como o de Malaca limitam sua saída para o oceano aberto.",
        center: [106, 33],
        zoom: 3.1,
        pitch: 15,
        proj: "mercator",
        terrain3D: false,
        baseMode: "esri-physical",
        summary: {
          barriers: ["Planalto do Tibete e Himalaia (oeste e sul)", "Deserto de Gobi e estepes (norte)", "Selvas montanhosas do Sudeste Asiático"],
          lifelines: ["Planície do Norte da China (Rio Amarelo)", "Vale do Rio Yangtzé", "Corredor de Hexi, antiga Rota da Seda"],
          chokepoints: ["Estreito de Malaca (passagem da maior parte do petróleo importado)", "Estreito de Taiwan", "Primeira Cadeia de Ilhas"],
          imperatives: ["Controlar o Tibete, onde nascem grandes rios", "Controlar Xinjiang, fronteira oeste e rota terrestre", "Ampliar a marinha e criar alternativas a Malaca"],
        },
        stops: [
          {
            title: "As planícies chinesas e o Planalto do Tibete",
            center: [96, 32],
            zoom: 3.8,
            pitch: 48,
            terrain3D: true,
            text: [
              "**A civilização chinesa se formou nas terras baixas e férteis dos rios Amarelo e Yangtzé**, habitadas principalmente pelo povo han, maioria étnica do país. Essa região ainda concentra a maior parte dos 1,4 bilhão de habitantes e da agricultura.",
              "A oeste está o Planalto do Tibete, com altitude média de cerca de 4.500 metros, que separa a China da Índia. Nele nascem o Amarelo, o Yangtzé e o Mekong, razão pela qual **quem governa o planalto influi no abastecimento de água de boa parte da Ásia**. Para Pequim, perder o Tibete exporia as planícies e as nascentes a uma potência rival."
            ],
            observe: "No terreno em 3D, compare a planície baixa do leste com a massa do Tibete e do Himalaia a oeste.",
            markers: [
              [116.4, 39.9, "Pequim (Planície do Norte)", "capital"],
              [88.5, 32.5, "Planalto do Tibete (nascentes dos grandes rios)", "barrier"],
              [87.6, 43.8, "Xinjiang (fronteira oeste)", "point"]
            ],
            lines: [
              { coords: [[103.8, 36.1], [98.5, 39.8], [87.6, 43.8], [76.0, 39.5]], label: "Corredor de Hexi → Ásia Central (Rota da Seda)", kind: "corridor" }
            ]
          },
          {
            title: "A Primeira Cadeia de Ilhas e Taiwan",
            center: [122, 26],
            zoom: 4.1,
            pitch: 15,
            text: [
              "A costa chinesa é extensa, mas entre ela e o Pacífico aberto há uma sequência de ilhas que vai do Japão a Okinawa, Taiwan, Filipinas e Bornéu. Vários desses territórios são aliados dos Estados Unidos ou abrigam bases americanas. **Os estrategistas chamam essa linha de Primeira Cadeia de Ilhas**, e os navios de guerra chineses precisam cruzar suas passagens sob vigilância.",
              "**Taiwan fica no meio da linha**. O governo chinês considera a ilha parte de seu território, e Taiwan se governa separadamente desde 1949. Se Pequim a controlasse, teria portos voltados diretamente para o Pacífico profundo. A ilha também **produz a maior parte dos chips mais avançados do mundo**, o que aumenta o interesse internacional por seu futuro."
            ],
            observe: "Siga a curva de ilhas de Kyushu (Japão) até as Filipinas, fechando os mares da China Oriental e Meridional.",
            markers: [
              [121.5, 25.0, "Taiwan (centro da cadeia)", "choke"],
              [127.8, 26.3, "Okinawa (estreito de Miyako)", "point"],
              [114.0, 14.0, "Mar da China Meridional", "point"]
            ],
            lines: [
              { coords: [[130.5, 31.5], [127.8, 26.3], [121.5, 25.0], [121.0, 18.5], [118.5, 10.0], [115.0, 5.0]], label: "Primeira Cadeia de Ilhas", kind: "barrier" }
            ]
          },
          {
            title: "Malaca e as rotas alternativas",
            fontes: [{"t":"RTÉ, 3 mar 2026 (fechamento declarado e alta do petróleo)","u":"https://www.rte.ie/news/business/2026/0303/1561366-world-oil-prices-jump"},{"t":"S&P Global, jul 2026 (petróleo, trégua e pico do Brent físico)","u":"https://www.spglobal.com/energy/en/news-research/latest-news/crude-oil/070826-factbox-oil-futures-pass-80b-as-us-iran-ceasefire-appears-to-collapse"}],
            center: [96, 12],
            zoom: 3.4,
            pitch: 10,
            text: [
              "**A maior parte do petróleo importado pela China atravessa o Estreito de Malaca**, entre a Indonésia e a Malásia, que tem menos de 3 km em seu ponto mais apertado. Uma marinha rival poderia interromper ali o abastecimento do país. Esse risco é chamado de **dilema de Malaca**.",
              "Para reduzi-lo, Pequim construiu com Mianmar um gasoduto e um oleoduto que ligam o porto de Kyaukpyu à província de Yunnan. No Paquistão, financia o porto de Gwadar e o corredor China-Paquistão, parte da Iniciativa Cinturão e Rota (um programa de obras de transporte e energia em outros países). **Esses caminhos levam apenas uma pequena parcela do que a China importa**.",
              "Em 2026, **o fechamento de Ormuz mostrou outro ponto fraco**, anterior a Malaca. Perto de metade do petróleo comprado pela China vinha do Golfo Pérsico, e os dutos por Mianmar não resolvem a falta de carga na origem."
            ],
            observe: "Veja como o Estreito de Malaca concentra a navegação entre o Oceano Índico e o Mar da China Meridional.",
            markers: [
              [101.2, 2.5, "Estreito de Malaca", "choke"],
              [62.3, 25.1, "Porto de Gwadar (Paquistão)", "point"],
              [93.5, 19.4, "Kyaukpyu (dutos para Yunnan)", "point"]
            ],
            lines: [
              { coords: [[56.25, 26.58], [75, 8], [95, 5.5], [101.2, 2.5], [104.0, 1.2], [114.0, 14.0], [121.5, 31.2]], label: "Rota marítima do petróleo via Malaca", kind: "route" },
              { coords: [[76.0, 39.5], [74.3, 31.5], [62.3, 25.1]], label: "Corredor China-Paquistão (CPEC)", kind: "corridor" }
            ]
          }
        ]
      },

      {
        id: "p3-usa",
        bookId: "prisoners",
        num: 3,
        ref: "Tim Marshall, Prisioneiros da Geografia (2015), capítulo 3: Estados Unidos",
        title: "Estados Unidos",
        subtitle: "Rios navegáveis, dois oceanos e vizinhos que não ameaçam",
        region: "América do Norte",
        thesis: "Os Estados Unidos reúnem uma extensa rede de rios navegáveis em terras férteis, dois oceanos que os separam de rivais e vizinhos mais fracos ao norte e ao sul. Isso barateou o transporte interno e reduziu o risco de invasão.",
        center: [-96, 38],
        zoom: 3.1,
        pitch: 0,
        proj: "mercator",
        terrain3D: false,
        baseMode: "esri-physical",
        summary: {
          barriers: ["Oceanos Atlântico e Pacífico", "Montanhas Rochosas (oeste) e Apalaches (leste)", "Desertos de Sonora e Chihuahua (sul)"],
          lifelines: ["Sistema Mississipi-Missouri-Ohio", "Canal Intracosteiro e Grandes Lagos", "Golfo do México"],
          chokepoints: ["Canal do Panamá", "Estreito da Flórida e Caribe", "Estreito de Bering"],
          imperatives: ["Manter o domínio naval nos dois oceanos", "Controlar as entradas do Golfo do México e do Caribe", "Impedir que uma potência rival domine a Europa ou a Ásia"],
        },
        stops: [
          {
            title: "A bacia do Mississipi",
            center: [-91, 38],
            zoom: 4.1,
            pitch: 15,
            text: [
              "As Grandes Planícies, principal área agrícola do país, são drenadas pelos rios Mississipi, Missouri e Ohio e por seus afluentes. Juntos, eles **formam milhares de quilômetros de vias navegáveis**.",
              "**Transportar grãos ou carvão em barcaças custa muito menos do que por caminhão ou trem**. Na Rússia, muitos rios correm para o Ártico congelado, e na África as cachoeiras interrompem a navegação. Aqui os rios atravessam terras planas e convergem para o Golfo do México, onde Nova Orleans funciona como porta de saída para o mercado mundial."
            ],
            observe: "Repare na grande planície do centro do país, cercada pelos Apalaches a leste e pelas Rochosas a oeste.",
            markers: [
              [-90.07, 29.95, "Nova Orleans (saída do Mississipi)", "choke"],
              [-90.2, 38.6, "St. Louis (encontro do Mississipi com o Missouri)", "point"],
              [-80.0, 38.5, "Montes Apalaches", "barrier"]
            ],
            lines: [
              { coords: [[-111, 46], [-94.5, 39], [-90.2, 38.6], [-90, 35], [-89.3, 29.1]], label: "Sistema fluvial Mississipi-Missouri", kind: "route" }
            ]
          },
          {
            title: "Da compra da Louisiana ao Pacífico",
            center: [-102, 39],
            zoom: 3.1,
            pitch: 32,
            terrain3D: true,
            text: [
              "Em 1803, os Estados Unidos compraram da França o território da Louisiana, que abrangia grande parte da bacia do Mississipi. **A compra dobrou a área do país** e deu a ele o controle do rio e do porto de Nova Orleans.",
              "A expansão continuou com a anexação do Texas (1845), o acordo sobre o Oregon (1846) e as terras tomadas do México em 1848, o que levou o país até o Pacífico. O Canadá tornou-se um vizinho pacífico, e o México é separado dos principais centros americanos por desertos. **Sem ameaça terrestre séria, o país pôde investir em poder naval nos dois oceanos**."
            ],
            observe: "Siga o Mississipi e seus afluentes até o Golfo do México e veja como a bacia do rio liga o interior do país ao porto de Nova Orleans; depois acompanhe a planície até as Montanhas Rochosas e o Pacífico.",
            markers: [
              [-111.0, 44.0, "Montanhas Rochosas", "barrier"],
              [-77.04, 38.9, "Washington, D.C.", "capital"],
              [-122.4, 37.8, "Costa do Pacífico (Baía de São Francisco)", "point"]
            ],
            lines: [
              { coords: [[-74.0, 40.7], [-87.6, 41.8], [-105.0, 39.7], [-122.4, 37.8]], label: "Ligação leste-oeste (Atlântico → Pacífico)", kind: "corridor" }
            ]
          },
          {
            title: "Caribe, Golfo e Canal do Panamá",
            fontes: [{"t":"Malay Mail/Reuters, 30 jan 2026","u":"https://www.malaymail.com/news/money/2026/01/30/panama-cancels-hutchisons-canal-concession-fuelling-uschina-battle-for-control-of-strategic-trade-routes/207401"},{"t":"RTÉ, 30 jan 2026","u":"https://www.rte.ie/news/2026/0130/1555898-panama-hong-kong"}],
            center: [-82, 18],
            zoom: 3.8,
            pitch: 10,
            text: [
              "As exportações que descem o Mississipi precisam sair do Golfo do México pelo Estreito da Flórida ou pelas passagens do Caribe. Por isso, desde a Doutrina Monroe (1823), que declarou o continente fechado a novas intervenções europeias, **os Estados Unidos tratam o Caribe como área de interesse direto de sua segurança**.",
              "O Canal do Panamá, aberto em 1914, **permitiu mover navios entre o Atlântico e o Pacífico sem contornar a América do Sul**. Construído e administrado pelos Estados Unidos, o canal passou ao Panamá no fim de 1999.",
              "**O interesse continua atual**. Em janeiro de 2026, a Suprema Corte do Panamá anulou a concessão que uma empresa de Hong Kong tinha sobre dois portos nas entradas do canal, depois de forte pressão americana. No mesmo mês, forças dos Estados Unidos capturaram o presidente venezuelano Nicolás Maduro, e a Venezuela voltou a exportar petróleo para o mercado americano."
            ],
            observe: "Observe o arco das ilhas do Caribe fechando o Golfo do México e o istmo estreito do Panamá.",
            markers: [
              [-79.68, 9.08, "Canal do Panamá", "choke"],
              [-81.5, 24.3, "Estreito da Flórida", "choke"],
              [-75.15, 19.9, "Passagem de Barlavento (Caribe)", "point"]
            ],
            lines: [
              { coords: [[-89.3, 29.1], [-83.0, 24.0], [-79.68, 9.08], [-88.0, 12.0], [-118.2, 33.7]], label: "Golfo do México → Canal do Panamá → Pacífico", kind: "route" }
            ]
          }
        ]
      },

      {
        id: "p4-europe",
        bookId: "prisoners",
        num: 4,
        ref: "Tim Marshall, Prisioneiros da Geografia (2015), capítulo 4: Europa Ocidental",
        title: "Europa Ocidental",
        subtitle: "Rios navegáveis, penínsulas e a divisão em muitos Estados",
        region: "Europa",
        thesis: "O clima temperado, o litoral recortado e os rios favoreceram o comércio, enquanto Alpes, Pirenéus e mares separaram povos e reinos. Surgiram vários centros de poder que nenhum império conseguiu reunir por muito tempo.",
        center: [10, 48],
        zoom: 3.9,
        pitch: 15,
        proj: "mercator",
        terrain3D: false,
        baseMode: "esri-physical",
        summary: {
          barriers: ["Alpes, Pirenéus e Cárpatos", "Canal da Mancha", "Planície do Norte Europeu (aberta, palco de muitas guerras)"],
          lifelines: ["Rios Reno, Danúbio, Sena, Elba e Pó", "Mar do Norte e Mar Mediterrâneo", "Corrente do Golfo e sua extensão no Atlântico Norte (clima ameno em altas latitudes)"],
          chokepoints: ["Estreito de Dover", "Estreito de Gibraltar", "Estreitos da Dinamarca (Skagerrak e Kattegat)"],
          imperatives: ["Manter a cooperação entre França e Alemanha", "Preservar a integração econômica para evitar novas rivalidades", "Reduzir as diferenças entre o norte e o sul do continente"],
        },
        stops: [
          {
            title: "Penínsulas, montanhas e muitas nações",
            center: [8, 46],
            zoom: 4.3,
            pitch: 42,
            terrain3D: true,
            text: [
              "A Europa Ocidental é recortada em penínsulas, como a Ibérica, a Itálica, a Balcânica e a Escandinava, e dividida por cadeias como os Pirenéus e os Alpes. **Cada área isolada tendeu a desenvolver governo, língua e costumes próprios**.",
              "Os grandes rios servem regiões diferentes: o Reno corre para o Mar do Norte e o Danúbio para o Mar Negro (um canal só os uniu em 1992). Em 1648, **a Paz de Westfália encerrou a Guerra dos Trinta Anos e reconheceu a autonomia de muitos Estados**, um marco na formação do sistema europeu de países soberanos."
            ],
            observe: "Em 3D, veja os Alpes separando a Itália do restante do continente e os Pirenéus entre a Península Ibérica e a França.",
            markers: [
              [1.5, 42.6, "Pirenéus (fronteira entre França e Espanha)", "barrier"],
              [10.5, 46.7, "Alpes", "barrier"],
              [7.6, 50.3, "Rio Reno (principal hidrovia industrial)", "point"]
            ],
            lines: [
              { coords: [[8.2, 47.5], [7.6, 50.3], [6.8, 51.4], [4.5, 51.9]], label: "Rio Reno até Roterdã", kind: "route" },
              { coords: [[8.5, 48], [16.4, 48.2], [20.5, 44.8], [28.8, 45.2]], label: "Rio Danúbio até o Mar Negro", kind: "route" }
            ]
          },
          {
            title: "França, Alemanha e o Passo de Fulda",
            center: [9, 50.5],
            zoom: 4.8,
            pitch: 15,
            text: [
              "A França tem montanhas e mares na maior parte de suas bordas, mas o nordeste se abre para a Planície do Norte Europeu. **A Alemanha ocupa o meio dessa planície, entre a França e a Rússia**, com poucas barreiras nos dois lados. As guerras de 1870, 1914 e 1939 opuseram franceses e alemães nesse terreno.",
              "Para tornar uma nova guerra muito difícil, França, Alemanha Ocidental e outros quatro países **puseram o carvão e o aço, matérias-primas dos armamentos, sob administração comum em 1951**. Dessa comunidade saiu, décadas depois, a União Europeia.",
              "Na Guerra Fria, a Alemanha ficou dividida em duas. O Passo de Fulda, uma passagem baixa a nordeste de Frankfurt, era considerado o **caminho mais provável de um ataque de tanques soviéticos**."
            ],
            observe: "Observe a posição da Alemanha no centro da planície europeia, com poucas barreiras naturais para a França a oeste e para a Rússia a leste.",
            markers: [
              [2.35, 48.85, "Paris (bacia do Sena)", "capital"],
              [13.4, 52.52, "Berlim", "capital"],
              [9.68, 50.55, "Passo de Fulda (Guerra Fria)", "choke"]
            ],
            lines: [
              { coords: [[2.35, 48.85], [6.1, 49.6], [9.68, 50.55], [13.4, 52.52], [21.0, 52.2]], label: "França, Alemanha e Polônia na planície", kind: "corridor" }
            ]
          },
          {
            title: "Norte plano e sul montanhoso",
            center: [12, 43],
            zoom: 4.0,
            pitch: 20,
            text: [
              "No norte, países como Alemanha, Países Baixos, França e Reino Unido têm extensas planícies férteis e rios navegáveis ligados aos portos do Atlântico e do Mar do Norte. **Isso facilitou a agricultura em grande escala e, mais tarde, a industrialização**.",
              "Espanha, Itália e Grécia têm mais montanhas, menos terras planas e obras de transporte mais caras. **A geografia é uma das causas das diferenças de renda dentro da União Europeia**, junto com a história política e as instituições de cada país."
            ],
            observe: "Compare as planícies do norte com o relevo da Península Ibérica, da Itália e dos Bálcãs.",
            markers: [
              [4.47, 51.92, "Roterdã (maior porto da Europa)", "choke"],
              [-5.6, 35.98, "Gibraltar (entrada do Mediterrâneo)", "choke"],
              [23.72, 37.98, "Grécia (relevo fragmentado)", "point"]
            ],
            lines: []
          }
        ]
      },

      {
        id: "p5-africa",
        bookId: "prisoners",
        num: 5,
        ref: "Tim Marshall, Prisioneiros da Geografia (2015), capítulo 5: África",
        title: "África",
        subtitle: "Rios com cachoeiras, desertos e fronteiras traçadas na era colonial",
        region: "África",
        thesis: "A África é enorme e rica em recursos, mas tem poucos portos naturais, rios interrompidos por cachoeiras, um deserto que separa o norte do restante e fronteiras coloniais que ignoraram povos e relevo.",
        center: [20, 3],
        zoom: 2.7,
        pitch: 0,
        proj: "mercator",
        terrain3D: false,
        baseMode: "esri-physical",
        summary: {
          barriers: ["Deserto do Saara", "Escarpas do planalto africano e Vale do Rift", "Floresta do Congo e áreas infestadas pela mosca tsé-tsé, que transmite a doença do sono"],
          lifelines: ["Rio Nilo", "Rios Congo e Níger (navegáveis em trechos separados)", "Grandes Lagos africanos"],
          chokepoints: ["Canal de Suez", "Bab el-Mandeb", "Cabo da Boa Esperança"],
          imperatives: ["Construir estradas e ferrovias entre países vizinhos", "Ampliar o comércio dentro do continente, além da exportação de matérias-primas", "Negociar o uso de rios compartilhados, como o Nilo"],
        },
        stops: [
          {
            title: "Planaltos, cachoeiras e litoral liso",
            center: [18, -3],
            zoom: 3.3,
            pitch: 22,
            text: [
              "Grande parte da África ao sul do Saara é um planalto elevado que desce em degraus perto do litoral. Os rios que saem dele formam cachoeiras e corredeiras. O Congo é navegável por longos trechos no interior, mas **uma série de quedas entre Kinshasa e o mar impede que navios subam do Atlântico**. Cargas precisam ser transferidas para trens ou caminhões.",
              "O litoral também tem poucas baías profundas e abrigadas, o que **limitou o número de bons portos naturais**. Juntas, essas condições dificultaram o comércio entre o interior e o mar e entre as regiões do próprio continente."
            ],
            observe: "Veja como a faixa baixa do litoral é estreita e logo sobe para o planalto, isolando a bacia do Congo.",
            markers: [
              [14.5, -5.0, "Cataratas de Livingstone (baixo Congo)", "barrier"],
              [11.0, 23.5, "Deserto do Saara", "barrier"],
              [36.5, -2.0, "Grande Vale do Rift", "barrier"]
            ],
            lines: [
              { coords: [[26.5, -10], [25.2, 0.5], [18, 0.2], [15.3, -4.3], [12.4, -6]], label: "Rio Congo (navegável por trechos, com quedas perto da foz)", kind: "route" }
            ]
          },
          {
            title: "A partilha colonial e as fronteiras",
            center: [18, 8],
            zoom: 3.0,
            pitch: 0,
            text: [
              "A Conferência de Berlim (1884-1885) reuniu potências europeias para combinar as regras de ocupação da África. **A maioria das fronteiras foi fixada nos anos seguintes**, em acordos entre essas potências, muitas vezes com linhas retas desenhadas sobre mapas pouco precisos e **sem consulta aos africanos**.",
              "Por volta de 1960, **os novos países independentes herdaram essas divisas**, e em 1964 a Organização da Unidade Africana decidiu mantê-las para evitar uma sucessão de guerras de fronteira. Povos ficaram repartidos entre vários Estados, e grupos rivais passaram a disputar o governo de um mesmo país."
            ],
            observe: "Observe nas fronteiras atuais da África quantas são linhas retas, traçadas sem acompanhar rios, montanhas ou áreas de cada povo.",
            markers: [
              [21.75, -4.3, "República Democrática do Congo (grandes reservas minerais)", "point"],
              [3.4, 6.45, "Nigéria (divisão entre norte e sul)", "point"],
              [27.5, -26.2, "África do Sul (principal polo industrial)", "point"]
            ],
            lines: []
          },
          {
            title: "O Nilo e o Chifre da África",
            fontes: [{"t":"NBC News, set 2025 (inauguração da Grande Represa do Renascimento)","u":"https://www.nbcnews.com/world/africa/ethiopia-launches-africas-largest-dam-neighbors-eye-power-imports-rcna230035"},{"t":"Al Jazeera, 12 set 2026 (ilha de Perim)","u":"https://www.aljazeera.com/news/2026/9/12/iran-backed-houthis-seize-strategic-mayun-island-can-they-hold-it"}],
            center: [35, 13],
            zoom: 3.9,
            pitch: 20,
            text: [
              "O Nilo atravessa o deserto e sustenta a agricultura do Egito há milhares de anos. **Quase toda a água vem de fora do país**: cerca de 85% nasce no Planalto Etíope e o restante vem sobretudo da região dos Grandes Lagos. Por isso, o Egito viu com preocupação a Grande Represa do Renascimento, inaugurada pela Etiópia em 2025.",
              "Na saída sul do Mar Vermelho está o Estreito de Bab el-Mandeb, **caminho dos navios entre o Índico e o Canal de Suez**. Estados Unidos, China, França e Japão mantêm bases em Djibuti, na margem africana. Em setembro de 2026, os houthis, grupo armado do Iêmen apoiado pelo Irã, tomaram a ilha de Perim, que divide o estreito em dois canais."
            ],
            observe: "Siga o Nilo do Lago Vitória e do Planalto Etíope até o delta e observe Bab el-Mandeb.",
            markers: [
              [31.2, 30.05, "Cairo e delta do Nilo", "capital"],
              [35.1, 11.2, "Grande Represa do Renascimento (Nilo Azul)", "choke"],
              [43.33, 12.58, "Bab el-Mandeb", "choke"]
            ],
            lines: [
              { coords: [[32.5, 0.5], [32.5, 15.6], [31.2, 30.1], [31.0, 31.4]], label: "Rio Nilo", kind: "route" }
            ]
          }
        ]
      },

      {
        id: "p6-middle-east",
        bookId: "prisoners",
        num: 6,
        ref: "Tim Marshall, Prisioneiros da Geografia (2015), capítulo 6: Oriente Médio",
        title: "Oriente Médio",
        subtitle: "Fronteiras pós-otomanas, os rios da Mesopotâmia e o Estreito de Ormuz",
        region: "Oriente Médio",
        thesis: "Fronteiras criadas depois da queda do Império Otomano reuniram povos e correntes religiosas com interesses distintos. Desertos, montanhas, rios compartilhados e estreitos como Ormuz ajudam a explicar as disputas por água, energia e influência.",
        center: [45, 29],
        zoom: 3.9,
        pitch: 12,
        proj: "mercator",
        terrain3D: false,
        baseMode: "esri-physical",
        summary: {
          barriers: ["Desertos da Arábia e da Síria", "Montes Zagros (entre o Irã e a planície do Iraque)", "Montes Tauro (Turquia)"],
          lifelines: ["Rios Tigre e Eufrates", "Rio Jordão", "Costa do Mediterrâneo Oriental (Levante)"],
          chokepoints: ["Estreito de Ormuz", "Canal de Suez", "Bab el-Mandeb"],
          imperatives: ["Repartir a água dos rios compartilhados", "Manter ou controlar o trânsito por Ormuz", "Conciliar governos nacionais com lealdades étnicas, tribais e religiosas"],
        },
        stops: [
          {
            title: "As fronteiras de Sykes-Picot",
            center: [41, 33],
            zoom: 4.5,
            pitch: 0,
            text: [
              "Antes da Primeira Guerra Mundial, a região fazia parte do Império Otomano, dividido em províncias administrativas. Em 1916, Reino Unido e França combinaram em segredo, **no acordo Sykes-Picot, como repartir essas terras**. Depois da derrota otomana, a Conferência de San Remo (1920) entregou os territórios aos dois países na forma de mandatos, uma administração autorizada pela Liga das Nações.",
              "As fronteiras finais diferem do acordo de 1916, mas seguiram os interesses europeus. O Iraque juntou três antigas províncias, com curdos nas montanhas do norte, árabes sunitas no centro e árabes xiitas no sul. Sunitas e xiitas são os dois principais ramos do Islã. **Manter esses grupos sob um mesmo governo foi uma dificuldade desde o começo**."
            ],
            observe: "Observe as fronteiras atuais do Iraque, da Síria, da Jordânia e do Líbano: muitas são linhas retas e cortam desertos e planícies de forma artificial, herança da divisão feita por Reino Unido e França.",
            markers: [
              [44.4, 33.3, "Bagdá (centro da Mesopotâmia)", "capital"],
              [36.3, 33.5, "Damasco (Levante)", "capital"],
              [44.0, 36.2, "Erbil (região curda)", "point"]
            ],
            lines: [
              { coords: [[35.1, 32.9], [39.5, 34.4], [42.0, 37.0]], label: "Traçado aproximado da linha Sykes-Picot", kind: "barrier" }
            ]
          },
          {
            title: "Os rios, os desertos e a água",
            center: [43, 33],
            zoom: 4.4,
            pitch: 30,
            terrain3D: true,
            text: [
              "O Deserto da Síria separa a costa do Mediterrâneo da bacia do Tigre e do Eufrates. Por isso, **população e lavouras se concentram nos vales dos rios e na faixa costeira**.",
              "Os dois rios nascem nas montanhas da Turquia. O Eufrates passa pela Síria antes de chegar ao Iraque, e o Tigre segue quase direto para o Iraque. **As barragens turcas, construídas rio acima, regulam quanta água chega aos vizinhos**, o que dá ao governo de Ancara grande influência sobre eles, sobretudo em anos de seca."
            ],
            observe: "Em 3D, veja as montanhas da Turquia e os Montes Zagros, no Irã, ao redor da planície da Mesopotâmia.",
            markers: [
              [49.5, 32.5, "Montes Zagros", "barrier"],
              [39.0, 38.5, "Nascentes do Tigre e do Eufrates (Turquia)", "point"],
              [35.48, 31.55, "Vale do Jordão e Mar Morto", "point"]
            ],
            lines: [
              { coords: [[39, 39], [38, 36.5], [44.4, 33.3], [48.5, 30]], label: "Tigre e Eufrates até o Golfo Pérsico", kind: "route" }
            ]
          },
          {
            title: "Ormuz e a crise de 2026",
            fontes: [{"t":"RTÉ, 3 mar 2026 (fechamento declarado e alta do petróleo)","u":"https://www.rte.ie/news/business/2026/0303/1561366-world-oil-prices-jump"},{"t":"S&P Global, jul 2026 (petróleo, trégua e pico do Brent físico)","u":"https://www.spglobal.com/energy/en/news-research/latest-news/crude-oil/070826-factbox-oil-futures-pass-80b-as-us-iran-ceasefire-appears-to-collapse"},{"t":"Al Jazeera, 13 jul 2026 (ataques e petróleo)","u":"https://www.aljazeera.com/news/2026/7/13/oil-prices-jump-as-us-and-iran-trade-attacks-over-strait-of-hormuz"}],
            center: [53, 26.5],
            zoom: 4.8,
            pitch: 15,
            text: [
              "**O Estreito de Ormuz é a única saída marítima do Golfo Pérsico**. Fica entre o Irã e Omã e tem menos de 40 km de largura no ponto mais apertado. Antes da guerra, passavam por ali cerca de 20 milhões de barris de petróleo por dia, **um quinto do consumo mundial**, e quase todo o gás natural liquefeito (GNL) exportado pelo Catar.",
              "Em 28 de fevereiro de 2026, **Estados Unidos e Israel atacaram o Irã, que praticamente fechou o estreito**. O barril do tipo Brent, referência internacional de preço, chegou a US$ 120 em março. Em abril, os Estados Unidos impuseram um bloqueio naval aos portos iranianos. Uma trégua assinada em junho reabriu a passagem, mas rompeu-se em 8 de julho.",
              "Em setembro houve nova escalada, com ataques e minas contra petroleiros, e o Brent passou de US$ 130 no começo de outubro. Em novembro, a Agência Internacional de Energia calculou em 2,8 bilhões de barris o petróleo que deixou de ser entregue desde o início da crise e a classificou como **a maior ameaça à segurança energética já registrada**."
            ],
            observe: "Aproxime-se de Ormuz e veja os Montes Zagros ao longo da margem norte do Golfo Pérsico.",
            markers: [
              [56.25, 26.58, "Estreito de Ormuz", "choke"],
              [51.4, 35.7, "Teerã (planalto iraniano)", "capital"],
              [46.7, 24.7, "Riade (interior da Arábia)", "capital"]
            ],
            lines: [
              { coords: [[49.5, 29.5], [52.0, 26.8], [56.25, 26.58], [60.0, 24.5]], label: "Rota de exportação do Golfo Pérsico", kind: "route" }
            ]
          }
        ]
      },

      {
        id: "p7-india-pakistan",
        bookId: "prisoners",
        num: 7,
        ref: "Tim Marshall, Prisioneiros da Geografia (2015), capítulo 7: Índia e Paquistão",
        title: "Índia e Paquistão",
        subtitle: "O Himalaia, a Partilha de 1947 e a disputa pela Caxemira",
        region: "Ásia Meridional",
        thesis: "O Himalaia e o Oceano Índico isolam o subcontinente indiano. A Partilha de 1947 criou dois Estados rivais que dividem a bacia do Rio Indo e disputam a Caxemira, região onde correm rios essenciais e que faz fronteira com a China.",
        center: [76, 25],
        zoom: 3.6,
        pitch: 18,
        proj: "mercator",
        terrain3D: false,
        baseMode: "esri-physical",
        summary: {
          barriers: ["Himalaia e Caracórum", "Deserto de Thar", "Selvas da fronteira com Mianmar"],
          lifelines: ["Planície do Ganges e do Brahmaputra", "Sistema do Rio Indo (principal fonte de água do Paquistão)", "Oceano Índico (rotas entre Ormuz e Malaca)"],
          chokepoints: ["Caxemira e Passo de Khyber", "Corredor de Siliguri", "Estreito de Malaca"],
          imperatives: ["Assegurar o acesso às águas do Indo e do Brahmaputra", "Proteger a faixa estreita que liga o nordeste indiano ao resto do país", "Acompanhar a presença naval chinesa no Índico"],
        },
        stops: [
          {
            title: "O subcontinente e o Himalaia",
            center: [81, 29],
            zoom: 4.3,
            pitch: 52,
            terrain3D: true,
            text: [
              "A placa tectônica que carrega a Índia empurra a Ásia há dezenas de milhões de anos e ergueu o Himalaia e o Caracórum, com picos acima de 8.000 metros. **Essa altitude torna muito difícil mover grandes exércitos entre a Índia e a China**, embora os dois países disputem trechos da fronteira.",
              "Ao pé das montanhas estende-se a planície do Ganges, uma das áreas mais povoadas do planeta. No nordeste, o Corredor de Siliguri, com pouco mais de 20 km de largura, **é a única ligação por terra entre o grosso da Índia e seus estados do extremo leste**."
            ],
            observe: "Em 3D, veja o contraste entre a planície do Ganges e o Planalto do Tibete.",
            markers: [
              [86.92, 27.99, "Monte Everest (Himalaia)", "barrier"],
              [77.2, 28.6, "Nova Délhi (planície do Ganges)", "capital"],
              [88.3, 26.7, "Corredor de Siliguri (cerca de 22 km)", "choke"]
            ],
            lines: []
          },
          {
            title: "A Partilha de 1947 e o Rio Indo",
            fontes: [{"t":"Al Jazeera, 24 abr 2025 (suspensão do Tratado das Águas do Indo)","u":"https://aljazeera.com/news/2025/4/24/kashmir-attack-does-indias-indus-waters-treaty-freeze-threaten-pakistan"}],
            center: [72, 31],
            zoom: 4.5,
            pitch: 20,
            text: [
              "Ao deixar a colônia em 1947, o Reino Unido a dividiu em Índia, de maioria hindu, e Paquistão, de maioria muçulmana, que incluía o atual Bangladesh até 1971. **A divisão provocou a fuga de mais de 10 milhões de pessoas** e centenas de milhares de mortes. O governante da Caxemira aderiu à Índia, e os dois países já guerrearam por esse território.",
              "**O Paquistão depende do Indo e de seus afluentes para irrigar as lavouras**, mas vários deles passam antes pela Índia ou pela parte indiana da Caxemira. O Tratado das Águas do Indo (1960) repartiu os rios. Em 2025, depois de um atentado na Caxemira, a Índia suspendeu o tratado, e os dois países travaram um confronto de quatro dias em maio.",
              "O Paquistão também é estreito no sentido leste-oeste. Cidades importantes como Lahore ficam perto da fronteira indiana, **o que deixa pouco espaço para recuar em caso de guerra**."
            ],
            observe: "Siga o Rio Indo desde o Tibete, pela Caxemira, até Carachi no Mar Arábico.",
            markers: [
              [74.8, 34.1, "Caxemira (território disputado)", "choke"],
              [71.15, 34.1, "Passo de Khyber (rumo ao Afeganistão)", "barrier"],
              [73.05, 33.7, "Islamabad", "capital"]
            ],
            lines: [
              { coords: [[81, 32], [75.5, 35.5], [72.5, 33.8], [71, 30], [67.8, 24]], label: "Rio Indo", kind: "route" }
            ]
          },
          {
            title: "Índia e China no Oceano Índico",
            fontes: [{"t":"RTÉ, 3 mar 2026 (fechamento declarado e alta do petróleo)","u":"https://www.rte.ie/news/business/2026/0303/1561366-world-oil-prices-jump"},{"t":"S&P Global, jul 2026 (petróleo, trégua e pico do Brent físico)","u":"https://www.spglobal.com/energy/en/news-research/latest-news/crude-oil/070826-factbox-oil-futures-pass-80b-as-us-iran-ceasefire-appears-to-collapse"}],
            center: [80, 13],
            zoom: 3.4,
            pitch: 0,
            text: [
              "A península indiana avança pelo oceano, **a meio caminho entre o Estreito de Ormuz e o de Malaca**, por onde passa boa parte do comércio de energia da Ásia. A própria Índia importa a maior parte do petróleo que consome e sofreu com o fechamento de Ormuz em 2026.",
              "**A China financiou portos ao redor**, como Gwadar, no Paquistão, e Hambantota, no Sri Lanka, arrendado a uma empresa chinesa por 99 anos. Nova Délhi teme que eles venham a ter uso militar e reforça sua presença nas ilhas Andaman e Nicobar, situadas na entrada ocidental de Malaca."
            ],
            observe: "Veja a posição da península indiana e das ilhas Andaman e Nicobar diante de Malaca.",
            markers: [
              [92.7, 11.6, "Ilhas Andaman e Nicobar (entrada de Malaca)", "choke"],
              [81.1, 6.1, "Hambantota (Sri Lanka)", "point"],
              [62.3, 25.1, "Gwadar (Paquistão)", "point"]
            ],
            lines: [
              { coords: [[62.3, 25.1], [72.8, 18.9], [81.1, 6.1], [92.7, 11.6], [101.2, 2.5]], label: "Rotas e portos do Oceano Índico", kind: "route" }
            ]
          }
        ]
      },

      {
        id: "p8-korea-japan",
        bookId: "prisoners",
        num: 8,
        ref: "Tim Marshall, Prisioneiros da Geografia (2015), capítulo 8: Coreia e Japão",
        title: "Coreia e Japão",
        subtitle: "Uma península dividida e um arquipélago com poucos recursos",
        region: "Ásia Oriental",
        thesis: "A Península Coreana liga o continente, onde estão China e Rússia, ao mar que a separa do Japão. O Japão, montanhoso e pobre em matérias-primas, depende de rotas marítimas abertas.",
        center: [132, 37],
        zoom: 4.3,
        pitch: 20,
        proj: "mercator",
        terrain3D: false,
        baseMode: "esri-physical",
        summary: {
          barriers: ["Rio Yalu (fronteira entre Coreia do Norte e China)", "Montanhas, que cobrem cerca de três quartos do Japão", "Mar do Japão e Estreito da Coreia"],
          lifelines: ["Planície do oeste da Coreia", "Baía de Tóquio e planície de Kanto", "Rotas marítimas para o Oriente Médio e a Austrália"],
          chokepoints: ["Zona Desmilitarizada", "Estreito da Coreia (Tsushima)", "Estreito de Malaca"],
          imperatives: ["Para a China: manter a Coreia do Norte como país-tampão", "Para Seul: defender uma capital próxima da fronteira", "Para o Japão: proteger as importações por mar, em aliança com os EUA"],
        },
        stops: [
          {
            title: "A Península Coreana dividida",
            center: [127.5, 38],
            zoom: 5.5,
            pitch: 25,
            text: [
              "Situada entre China, Rússia e Japão, **a península foi muitas vezes caminho de invasores**, tanto do continente para o arquipélago quanto no sentido contrário. O Japão a ocupou de 1910 a 1945.",
              "Ao fim da Segunda Guerra, **soviéticos e americanos a dividiram no Paralelo 38**. A Guerra da Coreia (1950-1953) terminou em armistício, sem tratado de paz, com uma Zona Desmilitarizada que segue aproximadamente esse paralelo. Seul fica a cerca de 50 km dela, ao alcance da artilharia do Norte.",
              "**A China sustenta o governo de Pyongyang** porque prefere ter a Coreia do Norte entre seu território e as tropas americanas instaladas no Sul. O Norte também se aproximou da Rússia e enviou soldados para ajudá-la contra a Ucrânia."
            ],
            observe: "Repare na proximidade entre Seul e a fronteira e no Rio Yalu, que separa a península da China.",
            markers: [
              [126.98, 37.57, "Seul (perto da Zona Desmilitarizada)", "capital"],
              [125.75, 39.03, "Pyongyang", "capital"],
              [126.5, 38.0, "Zona Desmilitarizada (perto do Paralelo 38)", "choke"]
            ],
            lines: [
              { coords: [[124.4, 40.1], [126.8, 41.5], [128.1, 42.0]], label: "Rio Yalu (China e Coreia do Norte)", kind: "barrier" }
            ]
          },
          {
            title: "Japão: montanhas e falta de recursos",
            fontes: [{"t":"Al Jazeera, 16 mar 2026 (Japão libera reservas)","u":"https://www.aljazeera.com/economy/2026/3/16/japan-begins-release-of-oil-reserves-as-iran-war-sparks-energy-crisis"},{"t":"CGTN, 20 mar 2026 (dependência do Golfo, dados do METI)","u":"https://news.cgtn.com/news/2026-03-20/Strait-of-Hormuz-crisis-tests-Japan-s-energy-strategy-US-alliance-1LFc28Bl4cw/p.html"}],
            center: [138, 36],
            zoom: 4.9,
            pitch: 42,
            terrain3D: true,
            text: [
              "O Japão tem quatro ilhas principais, em grande parte cobertas por montanhas e vulcões. **A população e a indústria se apertam em poucas planícies junto ao litoral**.",
              "**O país tem quase nenhum petróleo e pouco carvão e minério de ferro** para uma economia industrial. Na primeira metade do século XX, a busca desses recursos alimentou a expansão militar pela Manchúria (1931), pela China e, depois, pelo Sudeste Asiático.",
              "Hoje **o abastecimento depende do comércio marítimo e da aliança com os Estados Unidos**. Em 2026, a dependência ficou clara, pois mais de 90% do petróleo importado pelo Japão vinha do Oriente Médio, em grande parte pelo Estreito de Ormuz."
            ],
            observe: "Em 3D, veja como Tóquio (planície de Kanto) e Osaka ocupam estreitas faixas baixas junto ao mar.",
            markers: [
              [139.69, 35.69, "Tóquio (planície de Kanto)", "capital"],
              [138.73, 35.36, "Monte Fuji (vulcão)", "barrier"],
              [129.3, 34.4, "Estreito da Coreia (Tsushima)", "choke"]
            ],
            lines: [
              { coords: [[139.7, 35.6], [129.3, 34.4], [121.5, 25.0], [101.2, 2.5]], label: "Rota japonesa de energia e comércio", kind: "route" }
            ]
          }
        ]
      },

      {
        id: "p9-latin-america",
        bookId: "prisoners",
        num: 9,
        ref: "Tim Marshall, Prisioneiros da Geografia (2015), capítulo 9: América Latina",
        title: "América Latina",
        subtitle: "Andes, Amazônia e a distância entre os centros povoados",
        region: "América Latina",
        thesis: "Os Andes, a Amazônia e a concentração da população perto do litoral dificultaram a ligação por terra entre os países latino-americanos e favoreceram economias voltadas para a exportação por mar.",
        center: [-63, -15],
        zoom: 2.7,
        pitch: 10,
        proj: "mercator",
        terrain3D: false,
        baseMode: "esri-physical",
        summary: {
          barriers: ["Cordilheira dos Andes", "Floresta Amazônica", "Serras junto ao litoral do Brasil e montanhas da América Central"],
          lifelines: ["Bacia do Paraná-Prata", "Rio Amazonas (distante dos maiores mercados)", "Canal do Panamá"],
          chokepoints: ["Canal do Panamá", "Estreito de Magalhães e Passagem de Drake", "Foz do Rio da Prata"],
          imperatives: ["Construir ligações entre o Atlântico e o Pacífico", "Integrar o Cone Sul pela bacia do Prata", "Baratear o transporte do interior até os portos"],
        },
        stops: [
          {
            title: "Andes e Amazônia",
            center: [-66, -12],
            zoom: 3.3,
            pitch: 42,
            terrain3D: true,
            text: [
              "**Os Andes se estendem por cerca de 7.000 km ao longo do lado oeste da América do Sul**. No centro-norte, a bacia amazônica cobre uma área enorme de floresta, com rios que transbordam na época das chuvas e terrenos onde é caro abrir e manter estradas.",
              "**Por isso há poucas rodovias e ferrovias de costa a costa**. Os países andinos comerciam principalmente pelo Pacífico ou pelo Caribe, e o Brasil pelo Atlântico. O porto de Chancay, no Peru, construído com capital chinês e inaugurado em 2024, reacendeu os projetos de ligação com o interior brasileiro."
            ],
            observe: "Em 3D, observe a parede andina a oeste, a planície amazônica e as serras entre o Planalto Brasileiro e o litoral.",
            markers: [
              [-69.5, -20.0, "Cordilheira dos Andes", "barrier"],
              [-63.0, -4.0, "Bacia Amazônica", "barrier"],
              [-46.63, -23.55, "São Paulo (acima da Serra do Mar)", "point"]
            ],
            lines: [
              { coords: [[-77.0, -12.0], [-68.1, -16.5], [-56.1, -15.6], [-46.6, -23.5]], label: "Ligação possível entre Pacífico e Atlântico", kind: "corridor" }
            ]
          },
          {
            title: "A Bacia do Prata",
            center: [-58, -30],
            zoom: 4.1,
            pitch: 15,
            text: [
              "Os rios Paraná, Paraguai e Uruguai drenam o sul e o centro-oeste do Brasil, o Paraguai, o Uruguai e o norte da Argentina e deságuam no Rio da Prata. A região combina planícies férteis, clima favorável e hidrovias, e **por isso concentra grande parte da produção agrícola e industrial do Cone Sul**.",
              "Brasil e Argentina disputaram influência sobre a bacia por muito tempo, inclusive em torno da construção de Itaipu. A partir da década de 1980 passaram a cooperar, e **em 1991 criaram o Mercosul** com Paraguai e Uruguai."
            ],
            observe: "Veja os rios convergindo para o estuário do Prata, entre Buenos Aires e Montevidéu.",
            markers: [
              [-58.38, -34.6, "Buenos Aires (Rio da Prata)", "capital"],
              [-54.6, -25.5, "Tríplice Fronteira e Itaipu", "point"],
              [-70.5, -53.5, "Estreito de Magalhães", "choke"]
            ],
            lines: [
              { coords: [[-57.6, -25.3], [-58.8, -27.5], [-60.5, -32.9], [-56.2, -35.0]], label: "Hidrovia Paraguai-Paraná", kind: "route" }
            ]
          },
          {
            title: "México, América Central e o Panamá",
            center: [-88, 16],
            zoom: 3.7,
            pitch: 15,
            text: [
              "Do México ao Panamá, **montanhas e vulcões dividem o território em vales separados, o que encarece o transporte**. A América Central chegou a formar uma federação depois da independência, mas ela se desfez por volta de 1840.",
              "No istmo do Panamá, **a pouca largura e o relevo baixo permitiram abrir o canal que liga os dois oceanos**. A Nicarágua foi cogitada várias vezes para uma segunda travessia, inclusive em um projeto com investidor chinês que não saiu do papel. Estados Unidos e China seguem disputando influência sobre os portos e as obras da região."
            ],
            observe: "Note o estreitamento progressivo da terra entre o México e a Colômbia.",
            markers: [
              [-79.68, 9.08, "Canal do Panamá", "choke"],
              [-99.13, 19.43, "Cidade do México (vale em altitude)", "capital"],
              [-85.0, 12.0, "Nicarágua (rota cogitada para outro canal)", "point"]
            ],
            lines: []
          }
        ]
      },

      {
        id: "p10-arctic",
        bookId: "prisoners",
        num: 10,
        ref: "Tim Marshall, Prisioneiros da Geografia (2015), capítulo 10: O Ártico",
        title: "O Ártico",
        subtitle: "O degelo abre rotas marítimas e disputas sobre o fundo do mar",
        region: "Ártico",
        thesis: "Com o recuo do gelo marinho, navios passam a circular por mais tempo entre Ásia, Europa e América do Norte. Isso aumenta o interesse pelos recursos da região e as disputas sobre o leito submarino.",
        center: [20, 78],
        zoom: 2.2,
        pitch: 15,
        proj: "globe",
        terrain3D: false,
        baseMode: "esri-physical",
        summary: {
          barriers: ["Gelo marinho e longas noites polares", "Poucos portos e infraestrutura cara", "Clima extremo para operações navais"],
          lifelines: ["Rota do Mar do Norte (costa russa)", "Passagem do Noroeste (arquipélago canadense)", "Rota pelo meio do oceano polar, possível no futuro"],
          chokepoints: ["Estreito de Bering", "Mar de Barents e Cabo Norte", "Passagem GIUK (Groenlândia, Islândia e Reino Unido)"],
          imperatives: ["Rússia: militarizar e controlar a Rota do Mar do Norte", "Canadá, EUA e Dinamarca (com a Groenlândia): afirmar soberania e defesa aérea", "China: participar da região como \"Estado próximo do Ártico\""],
        },
        stops: [
          {
            title: "O Ártico visto do alto",
            fontes: [{"t":"OPB/AP, 14 jan 2026 (pressão dos EUA sobre a Groenlândia)","u":"https://www.opb.org/article/2026/01/14/trump-says-anything-less-than-having-greenland-in-us-hands-is-unacceptable"}],
            center: [30, 82],
            zoom: 2.3,
            pitch: 10,
            proj: "globe",
            text: [
              "Nos mapas planos mais comuns, na projeção de Mercator, o Ártico aparece deformado na borda superior. No globo, **vê-se um oceano cercado de terras, com cinco países costeiros**: Rússia, Canadá, Estados Unidos (Alasca), Noruega e Dinamarca (pela Groenlândia).",
              "Com o degelo, a Rota do Mar do Norte, junto à Sibéria, **pode encurtar de um quinto a um terço a viagem** entre o Leste Asiático e o norte da Europa em comparação com o Canal de Suez. A navegação ainda se concentra no verão e costuma exigir quebra-gelos.",
              "A Groenlândia abriga radares e uma base americana **no caminho mais curto de mísseis entre a Rússia e a América do Norte**. No começo de 2026, o governo dos Estados Unidos pressionou para obter o controle da ilha, o que abriu uma crise na OTAN, a aliança militar do Atlântico Norte. Em setembro, Estados Unidos, Dinamarca e Groenlândia assinaram um novo acordo de defesa que amplia a presença americana."
            ],
            observe: "No modo Globo, gire ao redor do Polo Norte para ver a proximidade entre Rússia, Alasca, Canadá e Groenlândia.",
            markers: [
              [-42.0, 72.0, "Groenlândia (território autônomo da Dinamarca)", "point"],
              [15.6, 78.2, "Svalbard (Noruega)", "point"],
              [-169.0, 65.8, "Estreito de Bering (ligação com o Pacífico)", "choke"]
            ],
            lines: [
              { coords: [[33.1, 69.0], [60.0, 73.0], [105.0, 77.5], [140.0, 73.5], [-169.0, 65.8]], label: "Rota do Mar do Norte (costa siberiana)", kind: "route" }
            ]
          },
          {
            title: "A Dorsal de Lomonossov e os recursos",
            center: [85, 76],
            zoom: 2.6,
            pitch: 15,
            proj: "globe",
            text: [
              "O Serviço Geológico dos Estados Unidos estimou em 2008 que o Ártico guarda **cerca de 13% do petróleo e 30% do gás natural ainda não descobertos no mundo**. A maior parte fica perto das costas, em áreas cuja soberania é pouco contestada.",
              "Pela Convenção da ONU sobre o Direito do Mar, **um país pode ter direitos sobre o leito além de 200 milhas náuticas** se provar que ele é continuação de seu território submerso (a plataforma continental). Rússia, Dinamarca e Canadá apresentaram dados para mostrar que a Dorsal de Lomonossov, uma cadeia submarina que passa perto do Polo, se liga a suas margens.",
              "**A Rússia tem quase metade do litoral ártico**, a única frota de quebra-gelos nucleares e várias bases militares reativadas."
            ],
            observe: "Observe a extensão da costa ártica russa e a foz dos grandes rios siberianos.",
            markers: [
              [72.0, 71.2, "Península de Yamal (GNL russo)", "point"],
              [-105.0, 71.0, "Passagem do Noroeste (Canadá)", "choke"],
              [-20.0, 65.0, "Passagem GIUK (Islândia)", "choke"]
            ],
            lines: [
              { coords: [[-65.0, 62.0], [-82.0, 74.0], [-105.0, 74.5], [-128.0, 70.5], [-169.0, 65.8]], label: "Passagem do Noroeste (Ártico canadense)", kind: "route" }
            ]
          }
        ]
      },

      // =====================================================================
      // LIVRO 2: O PODER DA GEOGRAFIA (2021)
      // =====================================================================
      {
        id: "w1-australia",
        bookId: "power",
        num: 1,
        ref: "Tim Marshall, O Poder da Geografia (2021), capítulo 1: Austrália",
        title: "Austrália",
        subtitle: "Um continente árido entre os oceanos Índico e Pacífico",
        region: "Oceania",
        thesis: "A maior parte da Austrália é árida, e a população vive sobretudo nas faixas férteis do litoral. Distante de outros continentes, o país depende de rotas marítimas que atravessam os arquipélagos do Sudeste Asiático.",
        center: [134, -24],
        zoom: 3.1,
        pitch: 10,
        proj: "mercator",
        terrain3D: false,
        baseMode: "esri-physical",
        summary: {
          barriers: ["Desertos do interior (Outback)", "Grande Cordilheira Divisória (leste)", "Grandes distâncias oceânicas"],
          lifelines: ["Bacia Murray-Darling (agricultura no sudeste)", "Faixa costeira de Brisbane a Melbourne", "Rotas de exportação de minérios e gás para a Ásia"],
          chokepoints: ["Estreitos da Indonésia (Malaca, Sunda, Lombok)", "Mar da China Meridional", "Passagens do Pacífico Sul"],
          imperatives: ["Conciliar o comércio com a China e a aliança militar com os EUA e o Reino Unido", "Cooperar com a Indonésia e a Papua-Nova Guiné, ao norte", "Administrar a escassez de água"],
        },
        stops: [
          {
            title: "Interior seco e litoral povoado",
            center: [136, -27],
            zoom: 3.4,
            pitch: 18,
            text: [
              "A Austrália tem área próxima à dos Estados Unidos sem o Alasca e cerca de 27 milhões de habitantes. **Cerca de 70% do território é árido ou semiárido**, e por isso a maioria das pessoas vive perto do mar, sobretudo no leste e no sudeste, onde chove mais.",
              "A região de Pilbara, no noroeste, pouco povoada, produz grandes volumes de minério de ferro, e a costa próxima exporta gás natural liquefeito. **Essas vendas, destinadas principalmente à Ásia, sustentam boa parte da economia do país**."
            ],
            observe: "Veja a extensa área seca do centro e a faixa estreita entre a cordilheira e o litoral leste.",
            markers: [
              [149.13, -35.28, "Canberra (sudeste povoado)", "capital"],
              [118.6, -20.3, "Pilbara (minério de ferro e gás)", "point"],
              [148.5, -28.0, "Grande Cordilheira Divisória", "barrier"]
            ],
            lines: [
              { coords: [[153.0, -27.5], [151.2, -33.8], [149.1, -35.3], [144.9, -37.8], [138.6, -34.9]], label: "Faixa mais povoada do sudeste e sul", kind: "corridor" }
            ]
          },
          {
            title: "Os estreitos ao norte",
            fontes: [{"t":"RTÉ, 3 mar 2026 (fechamento declarado e alta do petróleo)","u":"https://www.rte.ie/news/business/2026/0303/1561366-world-oil-prices-jump"},{"t":"S&P Global, jul 2026 (petróleo, trégua e pico do Brent físico)","u":"https://www.spglobal.com/energy/en/news-research/latest-news/crude-oil/070826-factbox-oil-futures-pass-80b-as-us-iran-ceasefire-appears-to-collapse"}],
            center: [125, -8],
            zoom: 3.3,
            pitch: 0,
            text: [
              "China, Japão e Coreia do Sul estão entre os maiores compradores da Austrália. Os navios que seguem para lá, e os que trazem combustíveis das refinarias asiáticas, **cruzam estreitos entre as ilhas da Indonésia**, como Lombok, Sunda e Malaca. **O país importa a maior parte da gasolina e do diesel que usa**, uma fragilidade exposta quando o fechamento de Ormuz reduziu o petróleo que chegava à Ásia em 2026.",
              "**Uma potência hostil que dominasse as ilhas ao norte poderia cortar essas ligações**. Daí a aliança com os Estados Unidos, o pacto AUKUS (2021), pelo qual a Austrália terá submarinos de propulsão nuclear com ajuda americana e britânica, e a atenção aos acordos da China com países do Pacífico Sul."
            ],
            observe: "Observe a Indonésia e a Papua-Nova Guiné entre a Ásia e o norte da Austrália.",
            markers: [
              [130.8, -12.46, "Darwin (base no norte)", "point"],
              [115.7, -8.5, "Estreito de Lombok (mais profundo que Malaca)", "choke"],
              [147.15, -9.45, "Port Moresby (Papua-Nova Guiné)", "point"]
            ],
            lines: [
              { coords: [[118.6, -20.3], [115.7, -8.5], [117.5, 5.0], [121.5, 31.2]], label: "Rota do minério da Austrália ao Leste Asiático", kind: "route" }
            ]
          }
        ]
      },

      {
        id: "w2-iran",
        bookId: "power",
        num: 2,
        ref: "Tim Marshall, O Poder da Geografia (2021), capítulo 2: Irã",
        title: "Irã",
        subtitle: "Um planalto cercado de montanhas à beira do Estreito de Ormuz",
        region: "Oriente Médio",
        thesis: "Os Montes Zagros e Elburz dificultam uma invasão do Irã, mas também encarecem as ligações internas. Fora de suas fronteiras, o país projeta força por meio de grupos aliados e de sua posição junto ao Estreito de Ormuz.",
        center: [53, 32],
        zoom: 4.3,
        pitch: 28,
        proj: "mercator",
        terrain3D: true,
        baseMode: "esri-physical",
        summary: {
          barriers: ["Montes Zagros (oeste e sudoeste)", "Montes Elburz (norte, junto ao Cáspio)", "Desertos centrais (Dasht-e Kavir e Dasht-e Lut)"],
          lifelines: ["Cidades e oásis ao pé das montanhas", "Costas do Golfo Pérsico e do Mar de Omã", "Ligação com o Levante pelo Iraque (interrompida na Síria desde 2024)"],
          chokepoints: ["Estreito de Ormuz", "Shatt al-Arab (encontro do Tigre e do Eufrates)", "Fronteira do Cáucaso"],
          imperatives: ["Manter aliados fora do território para afastar a guerra", "Usar a margem norte de Ormuz como instrumento de pressão", "Controlar as regiões de minorias nas bordas (curdos, azeris, balúchis e árabes)"],
        },
        stops: [
          {
            title: "O Planalto Iraniano",
            center: [52, 33],
            zoom: 4.6,
            pitch: 46,
            terrain3D: true,
            text: [
              "O Irã fica num planalto elevado, com os Montes Zagros a oeste, os Elburz ao norte e desertos de sal no centro. **Um exército vindo do Iraque sairia de uma planície e teria de subir por vales estreitos, fáceis de defender**.",
              "O mesmo relevo torna caras as estradas e ferrovias. Cerca de 60% da população é persa, e minorias como azeris, curdos, árabes e balúchis vivem principalmente junto às fronteiras, muitas vezes ao lado de parentes no país vizinho. **O governo central teme que rivais estrangeiros apoiem movimentos separatistas** nessas áreas."
            ],
            observe: "Gire o relevo em 3D para ver os Zagros acima da planície da Mesopotâmia e Teerã junto aos Elburz.",
            markers: [
              [51.39, 35.69, "Teerã (ao pé dos Montes Elburz)", "capital"],
              [49.5, 32.5, "Montes Zagros", "barrier"],
              [54.5, 34.0, "Deserto Dasht-e Kavir", "barrier"]
            ],
            lines: []
          },
          {
            title: "Ormuz e os aliados até o Mediterrâneo",
            fontes: [{"t":"Al Jazeera, 8 mar 2026 (Mojtaba Khamenei, novo líder supremo)","u":"https://www.aljazeera.com/news/2026/3/8/iran-names-khameneis-son-as-new-supreme-leader-after-fathers-killing-2"}],
            center: [48, 30],
            zoom: 4.1,
            pitch: 15,
            text: [
              "O Irã ocupa toda a margem norte do Golfo Pérsico e de Ormuz, por onde seus rivais árabes exportam petróleo e gás. Com mísseis, drones, minas e lanchas rápidas, **pode ameaçar a navegação mesmo sem uma grande marinha**.",
              "Por terra, **Teerã montou uma rede de aliados no Iraque, na Síria e no Líbano**, onde apoia o Hezbollah. Essa rede sofreu perdas graves em 2024, com os ataques de Israel ao Hezbollah e a queda de Assad na Síria, que cortou o caminho por terra até o Líbano.",
              "Na guerra iniciada em fevereiro de 2026, o líder supremo Ali Khamenei foi morto nos primeiros ataques e sucedido por seu filho Mojtaba. **O Irã respondeu fechando na prática o estreito**, o que elevou os preços da energia no mundo todo."
            ],
            observe: "Observe o Irã ao longo de toda a margem leste e norte do Golfo Pérsico e do Estreito de Ormuz.",
            markers: [
              [56.25, 26.58, "Estreito de Ormuz", "choke"],
              [48.7, 31.3, "Cuzistão (planície do petróleo)", "point"],
              [56.28, 27.18, "Bandar Abbas (principal base naval)", "point"]
            ],
            lines: [
              { coords: [[51.4, 35.7], [44.4, 33.3], [36.3, 33.5], [35.5, 33.9]], label: "Ligação terrestre com o Líbano (cortada em 2024)", kind: "corridor" }
            ]
          }
        ]
      },

      {
        id: "w3-saudi-arabia",
        bookId: "power",
        num: 3,
        ref: "Tim Marshall, O Poder da Geografia (2021), capítulo 3: Arábia Saudita",
        title: "Arábia Saudita",
        subtitle: "Um grande deserto entre dois mares e a economia do petróleo",
        region: "Oriente Médio",
        thesis: "Sem rios permanentes e em grande parte desértica, a Arábia Saudita apoia seu poder no petróleo do leste, na guarda de Meca e Medina, a oeste, e nas rotas marítimas do Golfo Pérsico e do Mar Vermelho.",
        center: [45, 23.5],
        zoom: 4.2,
        pitch: 10,
        proj: "mercator",
        terrain3D: false,
        baseMode: "esri-physical",
        summary: {
          barriers: ["Deserto Rub al-Khali (\"Quarto Vazio\") ao sul", "Deserto de Nefud ao norte", "Montes Hejaz e Asir ao longo do Mar Vermelho"],
          lifelines: ["Oleoduto Leste-Oeste até Yanbu", "Campos de petróleo da Província Oriental", "Usinas de dessalinização no litoral"],
          chokepoints: ["Estreito de Ormuz", "Bab el-Mandeb", "Canal de Suez"],
          imperatives: ["Exportar petróleo pelo Golfo e pelo Mar Vermelho", "Conter as ameaças vindas do Iêmen e do Iraque", "Diversificar a economia (plano Visão 2030)"],
        },
        stops: [
          {
            title: "Um país sem rios entre dois mares",
            fontes: [{"t":"Al Jazeera, 11 set 2026 (oleoduto Leste-Oeste atingido por drones)","u":"https://aljazeera.com/news/2026/9/11/saudi-arabia-says-east-west-pipeline-hit-by-drones-launched-from-iraq"}],
            center: [45, 23],
            zoom: 4.4,
            pitch: 18,
            text: [
              "**A Arábia Saudita é o maior país do mundo sem um rio permanente**. A população sempre se concentrou nas montanhas do oeste, onde estão as cidades sagradas de Meca e Medina, e em oásis como Riade. Hoje grande parte da água vem da dessalinização do mar.",
              "O petróleo fica no outro extremo, junto ao Golfo Pérsico. No começo dos anos 1980, o país construiu um oleoduto que atravessa a península até o porto de Yanbu, no Mar Vermelho, **para ter uma saída que não dependa de Ormuz**.",
              "Essa saída foi muito usada na crise de 2026. Em setembro, drones lançados do território iraquiano incendiaram estações de bombeamento e **pararam o oleoduto por 12 dias**. No mesmo ano, os Emirados Árabes Unidos deixaram a OPEP, organização de países exportadores na qual os sauditas têm o maior peso."
            ],
            observe: "Compare as montanhas do Hejaz, junto ao Mar Vermelho, com o vasto interior árido.",
            markers: [
              [46.72, 24.71, "Riade", "capital"],
              [39.82, 21.42, "Meca (cidade sagrada do Islã)", "point"],
              [49.6, 26.3, "Província Oriental (campos de petróleo)", "point"]
            ],
            lines: [
              { coords: [[49.6, 25.9], [46.7, 24.7], [38.06, 24.09]], label: "Oleoduto Leste-Oeste até o Mar Vermelho", kind: "corridor" }
            ]
          },
          {
            title: "Ormuz a leste, Bab el-Mandeb ao sul",
            fontes: [{"t":"Al Jazeera, 20 jul 2026 (bloqueio houthi aos navios sauditas)","u":"https://www.aljazeera.com/amp/news/2026/7/20/yemens-houthis-declare-naval-blockade-of-saudi-arabia-what-to-know"},{"t":"Euronews, 10 set 2026 (tomada de Mocha)","u":"https://euronews.com/2026/09/10/houthis-seize-red-sea-port-city-in-push-to-seize-bab-el-mandeb"},{"t":"Al Jazeera, 12 set 2026 (ilha de Perim)","u":"https://www.aljazeera.com/news/2026/9/12/iran-backed-houthis-seize-strategic-mayun-island-can-they-hold-it"}],
            center: [46, 19],
            zoom: 4.0,
            pitch: 0,
            text: [
              "**Os navios que carregam petróleo no Golfo precisam passar por Ormuz**. **Os que saem de Yanbu rumo à Ásia precisam passar por Bab el-Mandeb**, junto ao Iêmen, país montanhoso e dividido por uma guerra civil. Rumo à Europa, a saída é o Canal de Suez ou o duto egípcio SUMED.",
              "Os sauditas intervieram no Iêmen em 2015 contra os houthis e não conseguiram derrotá-los. Em julho de 2026, o grupo declarou um bloqueio aos navios sauditas no Mar Vermelho, e em setembro tomou o porto de Mocha e a ilha de Perim. **A rota alternativa a Ormuz passou, assim, a correr risco também**."
            ],
            observe: "Veja como o relevo do Iêmen domina a entrada sul do Mar Vermelho.",
            markers: [
              [56.25, 26.58, "Estreito de Ormuz", "choke"],
              [43.33, 12.58, "Bab el-Mandeb (junto ao Iêmen)", "choke"],
              [35.3, 28.0, "Neom (projeto no norte do Mar Vermelho)", "point"]
            ],
            lines: []
          }
        ]
      },

      {
        id: "w4-uk",
        bookId: "power",
        num: 4,
        ref: "Tim Marshall, O Poder da Geografia (2021), capítulo 4: Reino Unido",
        title: "Reino Unido",
        subtitle: "A posição insular, o Canal da Mancha e a passagem GIUK",
        region: "Europa",
        thesis: "Separada do continente pelos 33 km do Estreito de Dover, a Grã-Bretanha evitou invasões nos últimos séculos e voltou-se para o mar. Sua segurança continua ligada ao controle do Atlântico Norte e às alianças depois do Brexit, a saída da União Europeia.",
        center: [-3, 55],
        zoom: 4.3,
        pitch: 15,
        proj: "mercator",
        terrain3D: false,
        baseMode: "esri-physical",
        summary: {
          barriers: ["Canal da Mancha e Estreito de Dover", "Mar da Irlanda", "Terras Altas da Escócia"],
          lifelines: ["Rio Tâmisa e estuários navegáveis", "Mar do Norte (petróleo, gás e vento)", "Rotas para os Estados Unidos"],
          chokepoints: ["Estreito de Dover", "Passagem GIUK", "Gibraltar (território britânico)"],
          imperatives: ["Evitar que uma única potência domine o litoral europeu em frente", "Vigiar os submarinos russos na passagem GIUK", "Manter unidos Inglaterra, Escócia, Gales e Irlanda do Norte"],
        },
        stops: [
          {
            title: "O Estreito de Dover",
            center: [-1.5, 52],
            zoom: 5.0,
            pitch: 15,
            text: [
              "**Os 33 km de mar em Dover bastaram para deter os planos de invasão de Napoleão**, por volta de 1805, e de Hitler, em 1940. Protegido pela marinha, o país pôde manter um exército permanente menor do que os das potências do continente e investir no comércio e nas colônias ultramarinas.",
              "As melhores terras agrícolas e o centro financeiro, Londres, ficam nas planícies do sul e do leste da Inglaterra. **O relevo acidentado do País de Gales e da Escócia ajudou a preservar identidades próprias**, que aparecem hoje nas discussões sobre autonomia e independência."
            ],
            observe: "Observe a planície do sudeste inglês ao redor de Londres e a faixa de mar diante da França.",
            markers: [
              [-0.13, 51.51, "Londres (estuário do Tâmisa)", "capital"],
              [1.45, 51.05, "Estreito de Dover (33 km)", "choke"],
              [-3.19, 55.95, "Edimburgo (Escócia)", "point"]
            ],
            lines: [
              { coords: [[1.45, 51.05], [1.85, 50.95]], label: "Travessia do Canal da Mancha", kind: "corridor" }
            ]
          },
          {
            title: "A passagem GIUK e o Atlântico Norte",
            center: [-16, 61],
            zoom: 3.3,
            pitch: 10,
            text: [
              "Para chegar ao Atlântico partindo da península de Kola, onde fica Murmansk, **navios e submarinos russos precisam passar entre a Groenlândia, a Islândia e o Reino Unido**. Essa área é conhecida pela sigla inglesa GIUK e é vigiada com aviões, navios e sensores submarinos.",
              "**A posição explica a importância das bases na Escócia**, como Faslane, onde ficam os submarinos nucleares britânicos, e a parceria com a OTAN e os Estados Unidos, que não dependia da União Europeia. Cabos submarinos de dados e dutos de energia que cruzam essas águas também passaram a ser protegidos."
            ],
            observe: "Veja a linha formada por Groenlândia, Islândia e norte da Escócia no acesso ao Atlântico.",
            markers: [
              [-4.8, 56.06, "Faslane (base de submarinos)", "point"],
              [-21.9, 64.15, "Islândia (meio da passagem)", "choke"],
              [-5.6, 35.98, "Gibraltar (base no Mediterrâneo)", "choke"]
            ],
            lines: [
              { coords: [[-43.0, 60.0], [-21.9, 64.15], [-6.8, 62.0], [-5.0, 58.6]], label: "Linha de vigilância GIUK", kind: "barrier" }
            ]
          }
        ]
      },

      {
        id: "w5-greece",
        bookId: "power",
        num: 5,
        ref: "Tim Marshall, O Poder da Geografia (2021), capítulo 5: Grécia",
        title: "Grécia",
        subtitle: "Montanhas, milhares de ilhas e a disputa no Mar Egeu",
        region: "Europa / Mediterrâneo",
        thesis: "Com o território continental montanhoso e milhares de ilhas, a Grécia voltou-se para o mar. A proximidade das ilhas com a costa da Turquia faz do Egeu uma área de disputa entre os dois países.",
        center: [24, 38.5],
        zoom: 5.2,
        pitch: 24,
        proj: "mercator",
        terrain3D: true,
        baseMode: "esri-physical",
        summary: {
          barriers: ["Cordilheira do Pindo", "Mar Egeu, com muitas ilhas", "Distância dos grandes mercados da Europa Central"],
          lifelines: ["Mares Egeu e Jônico e a marinha mercante", "Planícies da Tessália e da Macedônia", "Portos do Pireu, Tessalônica e Alexandrópolis"],
          chokepoints: ["Saída dos Dardanelos para o Egeu", "Ilhas orientais do Egeu (Lesbos, Quios, Rodes)", "Mediterrâneo Oriental (gás e Chipre)"],
          imperatives: ["Defender a soberania sobre as ilhas e as zonas marítimas", "Melhorar as ligações terrestres com os Bálcãs", "Administrar a rivalidade com a Turquia, também membro da OTAN"],
        },
        stops: [
          {
            title: "Montanhas, ilhas e o Mar Egeu",
            center: [24.5, 38.5],
            zoom: 5.5,
            pitch: 38,
            terrain3D: true,
            text: [
              "A Cordilheira do Pindo divide a Grécia continental no sentido norte-sul e sobra pouca terra plana. **Durante a maior parte da história foi mais fácil ir de barco de um lugar a outro do que atravessar as montanhas**, e o país desenvolveu uma das maiores frotas mercantes do mundo.",
              "Lesbos, Quios, Samos e Rodes, gregas, ficam a poucos quilômetros da Turquia. **A Grécia sustenta que suas ilhas geram mar territorial e direitos sobre o fundo do mar ao redor, e a Turquia contesta**. O Parlamento turco declarou em 1995 que ampliar o mar territorial grego no Egeu de 6 para 12 milhas náuticas seria motivo de guerra."
            ],
            observe: "Em 3D, veja as montanhas que descem até o mar e as ilhas quase encostadas na Turquia.",
            markers: [
              [23.73, 37.98, "Atenas e porto do Pireu", "capital"],
              [26.3, 39.2, "Lesbos (junto à Turquia)", "choke"],
              [21.4, 39.8, "Cordilheira do Pindo", "barrier"]
            ],
            lines: [
              { coords: [[26.2, 40.0], [25.0, 38.5], [24.5, 36.8], [26.8, 35.5]], label: "Rota marítima do Egeu", kind: "route" }
            ]
          },
          {
            title: "Os portos e a entrada para os Bálcãs",
            center: [23.8, 39.8],
            zoom: 5.0,
            pitch: 20,
            terrain3D: false,
            text: [
              "O Pireu, ao lado de Atenas, é um dos primeiros portos europeus encontrados por navios que chegam da Ásia pelo Canal de Suez. A estatal chinesa COSCO assumiu seu controle em 2016 e hoje detém 67% da empresa que o administra, **o que dá à China um ponto de entrada no mercado europeu**.",
              "No nordeste, **Alexandrópolis ganhou importância porque permite levar tropas e combustível por terra até a Bulgária e a Romênia sem atravessar os estreitos turcos**. Um terminal flutuante ali recebe gás natural liquefeito desde 2024 e abastece países vizinhos, reduzindo a dependência do gás russo."
            ],
            observe: "Compare as duas rotas para os Bálcãs, uma pelo porto de Alexandrópolis e outra pelos Dardanelos e pelo Bósforo.",
            markers: [
              [23.63, 37.94, "Pireu (controle da chinesa COSCO)", "point"],
              [25.87, 40.85, "Alexandrópolis (GNL e logística militar)", "point"],
              [22.94, 40.64, "Tessalônica (porto dos Bálcãs)", "point"]
            ],
            lines: [
              { coords: [[25.87, 40.85], [24.75, 42.15], [23.32, 42.7], [26.1, 44.43]], label: "Ligação Alexandrópolis → Bulgária → Romênia", kind: "corridor" },
              { coords: [[32.3, 31.3], [26.0, 34.6], [23.63, 37.94]], label: "Rota do Canal de Suez ao Pireu", kind: "route" }
            ]
          }
        ]
      },

      {
        id: "w6-turkey",
        bookId: "power",
        num: 6,
        ref: "Tim Marshall, O Poder da Geografia (2021), capítulo 6: Turquia",
        title: "Turquia",
        subtitle: "Entre a Europa, o Oriente Médio, o Cáucaso e o Mar Negro",
        region: "Eurásia / Oriente Médio",
        thesis: "A Turquia ocupa o planalto da Anatólia, controla a saída do Mar Negro pelo Bósforo e pelos Dardanelos e abriga as nascentes do Tigre e do Eufrates. Essa posição lhe permite agir em várias regiões ao mesmo tempo.",
        center: [34, 39],
        zoom: 4.5,
        pitch: 20,
        proj: "mercator",
        terrain3D: false,
        baseMode: "esri-physical",
        summary: {
          barriers: ["Planalto da Anatólia", "Montes Pônticos (norte) e Tauro (sul)", "Montanhas do leste"],
          lifelines: ["Estreitos turcos (Bósforo, Mármara e Dardanelos)", "Dutos de energia do Cáspio ao Mediterrâneo", "Nascentes do Tigre e do Eufrates (projeto de barragens GAP)"],
          chokepoints: ["Bósforo e Dardanelos (Convenção de Montreux)", "Mediterrâneo Oriental e Chipre", "Fronteira com a Síria e passagem para a Europa"],
          imperatives: ["Controlar os estreitos equilibrando as relações com a Rússia e a OTAN", "Impedir forças curdas armadas nas fronteiras sul e leste", "Tornar-se centro regional de energia e poder militar"],
        },
        stops: [
          {
            title: "Os estreitos turcos e a Anatólia",
            center: [33, 40],
            zoom: 4.8,
            pitch: 32,
            terrain3D: true,
            text: [
              "Istambul fica às margens do Bósforo, que separa a Europa da Ásia e tem cerca de 700 metros no trecho mais estreito. Com o Mar de Mármara e os Dardanelos, **ele forma a única saída marítima do Mar Negro**.",
              "A Convenção de Montreux (1936) garante a passagem de navios mercantes em tempo de paz e **dá à Turquia poder de restringir navios de guerra**. Atrás dos estreitos está o planalto da Anatólia, cercado de montanhas e difícil de invadir, onde fica a capital, Ancara."
            ],
            observe: "Aproxime-se do Bósforo e do Mar de Mármara e veja em 3D as cadeias Pôntica e do Tauro.",
            markers: [
              [29.05, 41.12, "Bósforo (Istambul)", "choke"],
              [32.86, 39.93, "Ancara (planalto da Anatólia)", "capital"],
              [26.4, 40.15, "Dardanelos (saída para o Egeu)", "choke"]
            ],
            lines: [
              { coords: [[29.05, 41.12], [28.0, 40.7], [26.4, 40.15]], label: "Estreitos turcos (Mar Negro → Mármara → Egeu)", kind: "route" }
            ]
          },
          {
            title: "Água, energia e várias fronteiras",
            fontes: [{"t":"Al Jazeera, 12 mai 2025 (PKK anuncia dissolução)","u":"https://www.aljazeera.com/news/2025/5/12/kurdish-pkk-to-disband-potentially-ending-decades-of-conflict-turkey"}],
            center: [39, 38],
            zoom: 4.6,
            pitch: 20,
            text: [
              "No leste da Anatólia nascem o Tigre e o Eufrates, e **as barragens turcas influenciam a água que chega à Síria e ao Iraque**. Nas mesmas montanhas vive grande parte dos curdos da Turquia. O PKK, grupo armado curdo que lutava contra o Estado desde 1984, anunciou em 2025 sua dissolução, num processo ainda delicado.",
              "Desde 2006, o oleoduto Baku-Tbilisi-Ceyhan **leva petróleo do Azerbaijão ao Mediterrâneo sem passar pela Rússia nem pelo Irã**. Dutos de gás também cruzam o país, e a Turquia cobra por esse trânsito e ganha peso nas negociações com compradores europeus."
            ],
            observe: "Siga o caminho do Mar Cáspio até Ceyhan, no Mediterrâneo, ao sul da Rússia e ao norte do Irã.",
            markers: [
              [35.9, 36.9, "Ceyhan (terminal no Mediterrâneo)", "point"],
              [40.2, 37.9, "Diyarbakır (sudeste de maioria curda)", "point"],
              [33.36, 35.18, "Chipre (dividido desde 1974)", "choke"]
            ],
            lines: [
              { coords: [[49.8, 40.4], [44.8, 41.7], [41.3, 39.9], [35.9, 36.9]], label: "Oleoduto Baku-Tbilisi-Ceyhan", kind: "corridor" }
            ]
          }
        ]
      },

      {
        id: "w7-sahel",
        bookId: "power",
        num: 7,
        ref: "Tim Marshall, O Poder da Geografia (2021), capítulo 7: O Sahel",
        title: "O Sahel",
        subtitle: "A faixa semiárida entre o Saara e a savana",
        region: "África",
        thesis: "Do Atlântico ao Mar Vermelho, ao sul do Saara, o Sahel reúne fronteiras coloniais, solos degradados, população que cresce depressa e Estados com pouca presença em grandes áreas.",
        center: [5, 14.5],
        zoom: 3.4,
        pitch: 0,
        proj: "mercator",
        terrain3D: false,
        baseMode: "esri-physical",
        summary: {
          barriers: ["Deserto do Saara ao norte", "Grandes distâncias com poucas estradas e ferrovias", "Fronteiras que dividem povos nômades e sedentários"],
          lifelines: ["Rio Níger", "Lago Chade", "Nilo, no Sudão (extremo leste)"],
          chokepoints: ["Área da tríplice fronteira entre Mali, Burkina Faso e Níger", "Lago Chade", "Rotas de migração pelo Saara rumo à Líbia"],
          imperatives: ["Conter grupos armados que cruzam as fronteiras", "Mediar conflitos entre pastores e agricultores por terra e água", "Levar serviços públicos para além das capitais"],
        },
        stops: [
          {
            title: "A margem sul do Saara",
            center: [4, 15],
            zoom: 3.5,
            pitch: 10,
            text: [
              "A palavra Sahel vem do árabe e significa margem ou costa. **Designa a faixa semiárida entre o Saara, ao norte, e as savanas mais úmidas, ao sul**. As chuvas são curtas e irregulares, e secas prolongadas reduzem pastos e colheitas.",
              "As capitais de Mali e Níger, como a do Chade, ficam no sul, onde há mais água e gente. Ao norte, extensas áreas de fronteira têm pouca polícia, escola ou posto de saúde. **Traficantes e grupos armados usam esse vazio**, e alguns conquistam apoio ao arbitrar disputas entre pastores e agricultores."
            ],
            observe: "Acompanhe a faixa horizontal que atravessa mais de dez países, do Senegal à Eritreia.",
            markers: [
              [-8.0, 12.65, "Bamako (sul do Mali)", "capital"],
              [2.12, 13.51, "Niamey (às margens do Níger)", "capital"],
              [14.0, 13.0, "Lago Chade (encolheu muito desde os anos 1960)", "choke"]
            ],
            lines: [
              { coords: [[-17.4, 14.7], [-8.0, 14.5], [2.1, 14.5], [14.0, 13.5], [25.0, 13.5], [32.5, 15.6], [38.9, 15.3]], label: "Faixa do Sahel (Atlântico → Mar Vermelho)", kind: "corridor" }
            ]
          },
          {
            title: "Golpes militares e o cerco a Bamako",
            fontes: [{"t":"PBS/AP, abr 2026 (ministro da Defesa morto, cidades tomadas)","u":"https://www.pbs.org/newshour/world/malian-defense-minister-killed-in-attack-as-jihadi-and-rebel-forces-seized-towns-and-military-bases"},{"t":"Africanews, 27 abr 2026","u":"https://www.africanews.com/2026/04/27/mali-confirms-death-of-defence-minister-in-attack-in-kati/"}],
            center: [-4, 14],
            zoom: 4.3,
            pitch: 0,
            text: [
              "Entre 2020 e 2023, **militares tomaram o poder no Mali, em Burkina Faso e no Níger**, alegando que os governos não continham a insurgência. Os três romperam com a França, buscaram apoio militar russo e formaram a Aliança dos Estados do Sahel, deixando o bloco regional CEDEAO em 2025.",
              "O Mali não tem litoral e recebe combustível por caminhões vindos do Senegal e da Costa do Marfim. Em setembro de 2025, o JNIM, grupo ligado à Al-Qaeda, **passou a atacar esses comboios, e faltou combustível na capital**.",
              "Em abril de 2026, **o JNIM e separatistas tuaregues lançaram uma ofensiva conjunta**, mataram o ministro da Defesa e tomaram Kidal, no norte. O exército, com o Africa Corps russo, retomou a cidade em outubro."
            ],
            observe: "Siga as estradas que ligam os portos de Dacar e Abidjan a Bamako e compare sua extensão com a distância até Kidal.",
            markers: [
              [-8.0, 12.65, "Bamako (abastecida por estrada)", "capital"],
              [1.41, 18.44, "Kidal (norte do Mali)", "point"],
              [-1.52, 12.37, "Uagadugu (Burkina Faso)", "capital"]
            ],
            lines: [
              { coords: [[-17.45, 14.69], [-13.67, 13.77], [-11.44, 14.44], [-8.0, 12.65]], label: "Estrada de abastecimento Dacar → Bamako", kind: "route" },
              { coords: [[-4.02, 5.32], [-5.63, 9.46], [-5.67, 11.32], [-8.0, 12.65]], label: "Estrada de abastecimento Abidjan → Bamako", kind: "route" }
            ]
          }
        ]
      },

      {
        id: "w8-ethiopia",
        bookId: "power",
        num: 8,
        ref: "Tim Marshall, O Poder da Geografia (2021), capítulo 8: Etiópia",
        title: "Etiópia",
        subtitle: "A principal fonte de água do Nilo e a busca por saída para o mar",
        region: "África Oriental",
        thesis: "O Planalto Etíope dificulta invasões e fornece cerca de 85% da água do Nilo. Sem litoral desde 1993, o país depende dos portos dos vizinhos no Chifre da África.",
        center: [40, 9.5],
        zoom: 4.7,
        pitch: 34,
        proj: "mercator",
        terrain3D: true,
        baseMode: "esri-physical",
        summary: {
          barriers: ["Planalto Etíope (altitudes de 2.000 a mais de 4.000 m)", "Grande Vale do Rift, que divide o país", "Falta de litoral desde a independência da Eritreia"],
          lifelines: ["Nilo Azul, que sai do Lago Tana", "Ferrovia e porto de Djibuti", "Grande Represa do Renascimento (GERD)"],
          chokepoints: ["Porto de Djibuti e Bab el-Mandeb", "Represa do Renascimento (disputa com Egito e Sudão)", "Fronteiras com a Eritreia e a Somália"],
          imperatives: ["Ter alternativas ao porto de Djibuti", "Gerar eletricidade na represa sem conflito aberto com o Egito", "Manter a união entre as regiões e os povos do país"],
        },
        stops: [
          {
            title: "O planalto e o Nilo Azul",
            fontes: [{"t":"NBC News, set 2025 (inauguração da Grande Represa do Renascimento)","u":"https://www.nbcnews.com/world/africa/ethiopia-launches-africas-largest-dam-neighbors-eye-power-imports-rcna230035"}],
            center: [38.5, 10.5],
            zoom: 5.0,
            pitch: 44,
            terrain3D: true,
            text: [
              "O Planalto Etíope ergue-se bem acima das terras baixas do Sudão e da Somália. **Essa proteção ajudou o país a derrotar a Itália em 1896** e a manter a independência na época da partilha colonial, com exceção da ocupação italiana de 1936 a 1941.",
              "As chuvas de verão no planalto enchem o Lago Tana e o Nilo Azul. A Grande Represa do Renascimento, inaugurada em 2025 e capaz de gerar cerca de 5.000 megawatts, deve ampliar muito a oferta de eletricidade. **Egito e Sudão querem regras obrigatórias sobre a liberação de água em anos de seca, e não houve acordo**."
            ],
            observe: "No terreno em 3D, compare o planalto com os desertos baixos ao redor e o corte do Vale do Rift.",
            markers: [
              [38.74, 9.03, "Adis Abeba", "capital"],
              [35.09, 11.21, "Grande Represa do Renascimento (GERD)", "choke"],
              [43.15, 11.59, "Djibuti (principal porto usado pela Etiópia)", "choke"]
            ],
            lines: [
              { coords: [[37.4, 11.6], [35.09, 11.21], [32.5, 15.6], [31.2, 30.1]], label: "Nilo Azul: do Planalto Etíope ao Egito", kind: "route" },
              { coords: [[38.74, 9.03], [43.15, 11.59]], label: "Ferrovia até o porto de Djibuti", kind: "corridor" }
            ]
          },
          {
            title: "A disputa por uma saída para o mar",
            fontes: [{"t":"Al Jazeera, 9 out 2026 (Etiópia e Eritreia se acusam)","u":"https://www.aljazeera.com/news/2026/10/9/ethiopia-and-eritrea-accuse-one-another-of-launching-war"},{"t":"Chatham House, nov 2025 (disputa por Assab)","u":"https://www.chathamhouse.org/2025/11/de-escalation-needed-prevent-ethiopia-and-eritrea-going-war"}],
            center: [42, 11.5],
            zoom: 5.0,
            pitch: 20,
            text: [
              "Com mais de 120 milhões de habitantes, **a Etiópia é o país sem litoral mais populoso do mundo**. A maior parte de seu comércio exterior passa por Djibuti e paga taxas portuárias elevadas.",
              "O governo de Abiy Ahmed passou a afirmar que **o país precisa de acesso próprio ao mar**. Em 2024, assinou com a Somalilândia, região que se separou da Somália, um entendimento sobre um trecho de costa. A Somália protestou, e a Turquia mediou uma acomodação no fim do ano.",
              "**A atenção voltou-se para Assab**, porto da Eritreia a cerca de 60 km da fronteira. A Eritreia vê as declarações etíopes como ameaça à sua soberania. Em outubro de 2026, com combates na região etíope do Tigré, os dois governos se acusaram de ter iniciado uma guerra."
            ],
            observe: "Compare a distância do planalto até os portos de Djibuti, Assab e Berbera.",
            markers: [
              [42.74, 13.0, "Assab (porto da Eritreia)", "point"],
              [45.01, 10.44, "Berbera (porto da Somalilândia)", "point"],
              [39.48, 13.5, "Mekele (capital do Tigré)", "point"]
            ],
            lines: [
              { coords: [[38.74, 9.03], [40.0, 11.13], [42.74, 13.0]], label: "Caminho até Assab", kind: "corridor" },
              { coords: [[38.74, 9.03], [42.13, 9.31], [45.01, 10.44]], label: "Caminho até Berbera", kind: "corridor" }
            ]
          }
        ]
      },

      {
        id: "w9-spain",
        bookId: "power",
        num: 9,
        ref: "Tim Marshall, O Poder da Geografia (2021), capítulo 9: Espanha",
        title: "Espanha",
        subtitle: "A Meseta, os Pirenéus e o Estreito de Gibraltar",
        region: "Europa",
        thesis: "Um planalto central cercado de serras, separado do resto da Europa pelos Pirenéus, favoreceu fortes identidades regionais. Ao sul, a Espanha vigia a entrada do Mediterrâneo e faz fronteira com a África.",
        center: [-3.7, 40.2],
        zoom: 4.9,
        pitch: 24,
        proj: "mercator",
        terrain3D: true,
        baseMode: "esri-physical",
        summary: {
          barriers: ["Meseta Central", "Pirenéus (fronteira com a França)", "Cordilheiras Cantábrica, Ibérica e Bética"],
          lifelines: ["Vales do Ebro e do Guadalquivir", "Portos do Mediterrâneo e do Atlântico", "Ferrovias entre Madri e o litoral"],
          chokepoints: ["Estreito de Gibraltar (14 km entre Europa e África)", "Ceuta e Melilla (cidades espanholas no norte da África)", "Ilhas Canárias (rota atlântica)"],
          imperatives: ["Conciliar o governo central com a Catalunha e o País Basco", "Administrar a migração e a segurança no estreito", "Melhorar a ligação ferroviária com o resto da Europa"],
        },
        stops: [
          {
            title: "A Meseta e as regiões do litoral",
            center: [-3.7, 39.5],
            zoom: 5.1,
            pitch: 36,
            terrain3D: true,
            text: [
              "O centro da Espanha é a Meseta, um planalto de 600 a 800 metros de altitude cercado e cortado por serras. Os rios são pouco navegáveis, e **durante séculos o transporte entre o interior e o litoral foi lento e caro**.",
              "**Esse isolamento ajudou a manter diferenças entre Castela, no centro, e regiões com língua própria**, como a Catalunha, o País Basco e a Galícia. Em 2017, o governo catalão declarou a independência depois de um referendo considerado ilegal pela Justiça espanhola, e Madri suspendeu temporariamente a autonomia da região."
            ],
            observe: "No relevo em 3D, observe o planalto ao redor de Madri, os Pirenéus e a Serra Nevada.",
            markers: [
              [-3.7, 40.42, "Madri (centro da Meseta)", "capital"],
              [2.17, 41.38, "Barcelona (Catalunha)", "point"],
              [-5.6, 35.98, "Estreito de Gibraltar (14 km até a África)", "choke"]
            ],
            lines: [
              { coords: [[-1.8, 43.3], [0.5, 42.7], [3.1, 42.4]], label: "Pirenéus", kind: "barrier" }
            ]
          },
          {
            title: "Gibraltar, Ceuta, Melilla e Canárias",
            fontes: [{"t":"OPB/AP, 15 jul 2026 (cerca de Gibraltar removida)","u":"https://www.opb.org/article/2026/07/15/gibraltar-ushers-in-a-new-era-as-border-fence-with-spain-is-removed/"},{"t":"Al Jazeera, 15 jul 2026","u":"https://www.aljazeera.com/news/2026/7/15/gibraltar-border-controls-lifted-is-it-part-of-schengen-the-uk-or-both"}],
            center: [-8, 33],
            zoom: 4.4,
            pitch: 0,
            terrain3D: false,
            text: [
              "**O Estreito de Gibraltar é a ligação entre o Atlântico e o Mediterrâneo**, e os portos de Algeciras, na Espanha, e Tânger Med, no Marrocos, aproveitam esse fluxo. A rocha de Gibraltar é britânica desde o Tratado de Utrecht (1713), e a Espanha ainda reivindica sua soberania. Um acordo entre a União Europeia e o Reino Unido retirou a cerca da fronteira em julho de 2026, sem resolver a disputa.",
              "No lado africano, a Espanha mantém Ceuta e Melilla, reivindicadas pelo Marrocos. **Elas são a única fronteira terrestre da União Europeia com a África**, e por isso a cooperação marroquina pesa no controle da migração. No Atlântico, as Canárias recebem barcos vindos da África Ocidental numa travessia longa e perigosa."
            ],
            observe: "Localize Ceuta, Melilla e as Canárias em relação ao litoral do Marrocos.",
            markers: [
              [-5.32, 35.89, "Ceuta (cidade espanhola)", "point"],
              [-2.94, 35.29, "Melilla (cidade espanhola)", "point"],
              [-15.43, 28.12, "Las Palmas (Ilhas Canárias)", "point"],
              [-5.35, 36.14, "Gibraltar (território britânico)", "choke"]
            ],
            lines: [
              { coords: [[-10.0, 36.0], [-5.6, 35.95], [-2.0, 36.2]], label: "Rota marítima Atlântico → Mediterrâneo", kind: "route" }
            ]
          }
        ]
      },

      {
        id: "w10-space",
        bookId: "power",
        num: 10,
        ref: "Tim Marshall, O Poder da Geografia (2021), capítulo 10: Espaço",
        title: "O Espaço",
        subtitle: "Órbitas, locais de lançamento e a volta à Lua",
        region: "Global / Orbital",
        thesis: "A gravidade e a mecânica das órbitas tornam alguns lugares do espaço mais úteis do que outros. Países disputam posições para satélites, meios de lançamento e acesso aos polos da Lua.",
        center: [0, 15],
        zoom: 1.5,
        pitch: 0,
        proj: "globe",
        terrain3D: false,
        baseMode: "esri-physical",
        summary: {
          barriers: ["Gravidade da Terra, que encarece cada lançamento", "Cinturões de radiação de Van Allen", "Lixo espacial nas órbitas mais usadas"],
          lifelines: ["Órbita baixa (comunicações e observação)", "Órbita geoestacionária (35.786 km acima do Equador)", "Bases de lançamento de baixa latitude e junto ao mar"],
          chokepoints: ["Posições limitadas na órbita geoestacionária", "Polos da Lua (gelo de água)", "Pontos de Lagrange, onde as gravidades permitem estacionar sondas com pouco combustível"],
          imperatives: ["Ter capacidade própria de lançamento", "Proteger satélites de navegação, alerta e comunicação", "Negociar regras para o uso de recursos da Lua"],
        },
        stops: [
          {
            title: "Por que lançar perto do Equador",
            center: [-45, 5],
            zoom: 1.85,
            pitch: 10,
            proj: "globe",
            text: [
              "A Terra gira para leste, e a velocidade da superfície é maior no Equador, cerca de 1.670 km/h. **Um foguete lançado para leste perto dessa linha já parte com esse impulso e gasta menos combustível**, sobretudo para chegar à órbita geoestacionária. Ali o satélite dá uma volta por dia e parece parado sobre o mesmo ponto.",
              "Também convém ter mar a leste, para que os estágios descartados caiam longe de cidades. **Kourou, na Guiana Francesa, e Alcântara, no Maranhão, reúnem as duas vantagens**. Cabo Canaveral e Wenchang ficam mais longe do Equador, mas estão nas posições mais favoráveis dos Estados Unidos e da China."
            ],
            observe: "Com a grade ligada, observe a linha do Equador e a latitude de cada centro de lançamento.",
            markers: [
              [-52.77, 5.24, "Kourou (Guiana Francesa, Europa)", "point"],
              [-80.6, 28.57, "Cabo Canaveral (EUA)", "point"],
              [-44.39, -2.37, "Alcântara (Brasil, 2° ao sul do Equador)", "point"],
              [110.95, 19.61, "Wenchang (China, ilha de Hainan)", "point"]
            ],
            lines: [
              { coords: [[-180, 0], [-90, 0], [0, 0], [90, 0], [180, 0]], label: "Equador (a órbita geoestacionária fica sobre ele)", kind: "corridor" }
            ]
          },
          {
            title: "Satélites, armas e a Lua",
            fontes: [{"t":"OPB/AP, 7 abr 2026 (Artemis II)","u":"https://www.opb.org/article/2026/04/07/artemis-ii-astronauts-swung-by-the-moon-broke-an-apollo-record-and-saw-an-eclipse/"}],
            center: [25, 25],
            zoom: 1.55,
            pitch: 0,
            proj: "globe",
            text: [
              "Navegação por satélite, horário das transações bancárias, previsão do tempo, alerta de mísseis e internet em áreas remotas **dependem de equipamentos em órbita**. Destruir um satélite com míssil, como Estados Unidos, China, Rússia e Índia já fizeram em testes, espalha destroços que ameaçam todos os outros.",
              "O Tratado do Espaço (1967) proíbe armas nucleares em órbita e a apropriação nacional da Lua, mas é pouco claro sobre a extração de recursos. Os Estados Unidos promovem os Acordos Artemis, e China e Rússia planejam uma estação lunar própria. **O alvo principal é o polo sul, onde há gelo que pode virar água, oxigênio e combustível**. Em abril de 2026, a missão Artemis II levou astronautas ao redor da Lua pela primeira vez desde 1972."
            ],
            observe: "Veja no globo como os locais de lançamento se espalham por poucos países.",
            markers: [
              [63.3, 45.9, "Baikonur (Cazaquistão, usado pela Rússia)", "point"],
              [80.23, 13.72, "Sriharikota (Índia)", "point"],
              [-120.6, 34.7, "Vandenberg (órbitas polares, EUA)", "point"]
            ],
            lines: []
          }
        ]
      }
    ]
  };

  global.TIM_MARSHALL_BOOKS = TIM_MARSHALL_BOOKS;
})(window);
