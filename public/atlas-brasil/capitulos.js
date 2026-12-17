/* capitulos.js — conteúdo do modo Estudar para o Atlas Geopolítico do Brasil (1858–2026).
   Cada capítulo usa o mesmo formato das trilhas (TRAILS, em data.js) e é tocado pelo mesmo motor:
     id, t (título), sub (período · resumo), ideia (ideia central, 1 frase), L (camadas), s (passos).
   Passo: y (ano), v [lon, lat, zoom], t (título), x (parágrafos, **negrito**), o (Observe no mapa/gráfico),
     hl (destaques: f campos, p dutos, h nós, s rotas marítimas, l GNL, c países, b bacias, m marcadores [lon,lat,"nome"]),
     ch (gráfico: m modo "", "b" bacias, "e" empresas, "t" comércio, "w" mundo; f produto; r janela; b faixa; a anotações; k série em foco),
     hc (empresa em destaque).
   Textos: cada parada diz o contexto (por que aconteceu), o fato (data e número) e a consequência.
   O título (t) é a chave da foto em fotos.js: não alterar sem atualizar fotos.js e quadros.js.
*/
var CAPITULOS = [
  {
    id: "c1",
    t: "Das concessões à Petrobras",
    sub: "1858–1953 · buscas pioneiras, Lobato e monopólio estatal",
    ideia: "Do Império até 1953, a busca por petróleo no Brasil foi feita por particulares, com pouco dinheiro e pouca técnica, e sem regra clara sobre a quem pertencia o subsolo. A Lei nº 2.004 passou tudo para as mãos do Estado e criou a Petrobras.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lBas", "lExp"], exp: "all", city: "main", names: 1 },
    s: [
      {
        y: 1858,
        v: [-39.0, -13.9, 5.2],
        t: "Primeiras concessões na Bahia",
        x: [
          "Antes do automóvel, o petróleo servia sobretudo para fazer **querosene de iluminação**, que começava a substituir o óleo de baleia e as velas. Nos Estados Unidos, o primeiro poço comercial só seria aberto em 1859, na Pensilvânia.",
          "Um ano antes, em **1858**, o Decreto nº 2.266 deu a José de Barros Pimentel o direito de extrair **betume** e carvão às margens do rio Maraú, na Baía de Camamu (BA), para produzir querosene. Em 1864, o inglês Thomas Denny Sargent recebeu uma concessão parecida em Camamu e Ilhéus.",
          "Essas iniciativas aproveitavam apenas o material que aflorava na superfície. Ninguém tinha sondas nem capital para ir mais fundo, e o país continuou importando o querosene que usava."
        ],
        o: "as primeiras concessões ficam no litoral sul da Bahia, perto de bacias que só começariam a produzir petróleo cerca de cem anos depois.",
        hl: { m: [[-39.02, -13.94, "Camamu / Maraú (1858)"]] }
      },
      {
        y: 1897,
        v: [-48.2, -23.1, 5.2],
        t: "Primeira perfuração profunda em SP",
        x: [
          "No fim do século XIX, fazendeiros paulistas enriquecidos com o café começaram a financiar sondagens na Bacia do Paraná, onde havia rochas com manchas de óleo.",
          "Entre **1892 e 1897**, **Eugênio Ferreira de Camargo** trouxe dos Estados Unidos uma sonda a vapor e perfurou até ≈ 488 m em **Bofete** (SP), a primeira sondagem profunda do país. Encontrou água sulfurosa com vestígios de óleo, mas nada que pudesse ser explorado.",
          "Sem conhecer a geologia, perfurar era quase uma aposta. Em 1907 o governo criou o **Serviço Geológico e Mineralógico do Brasil (SGMB)** para mapear as bacias sedimentares, e o Estado foi ganhando um papel cada vez maior na pesquisa."
        ],
        o: "boa parte da Bacia do Paraná é coberta por camadas grossas de basalto, de antigos derrames vulcânicos. Com a técnica da época, era difícil atravessá-las e mais difícil ainda saber o que havia por baixo.",
        hl: { m: [[-48.26, -23.10, "Bofete (1892–1897)"]] }
      },
      {
        y: 1934,
        v: [-41.6, -16.2, 3.0],
        t: "Subsolo separado do solo e Monteiro Lobato",
        x: [
          "Pela Constituição de 1891, o dono da terra também era dono do que houvesse no subsolo. Cada proprietário decidia quem podia perfurar, e o governo tinha pouco controle sobre a exploração mineral.",
          "Isso mudou em **1934**, quando a nova Constituição e o **Código de Minas** separaram a propriedade do solo da do **subsolo** e passaram a exigir autorização federal para a lavra. Em 1941, o Decreto-Lei nº 3.236 declarou as jazidas de petróleo propriedade da União. Foi essa mudança que deu base legal, mais tarde, ao monopólio estatal e à cobrança de royalties.",
          "Na mesma época, o escritor **Monteiro Lobato** fundou empresas de prospecção, perfurou em São Paulo e em Riacho Doce (AL) e publicou *O Escândalo do Petróleo* (1936), em que acusava o governo e as petroleiras estrangeiras de impedir que o Brasil achasse petróleo. As empresas dele não encontraram óleo comercial, mas o livro teve muitos leitores e ajudou a fazer do petróleo uma causa nacional."
        ],
        o: "nos anos 1930 aumenta o número de carros, caminhões e aviões, inclusive militares, e o abastecimento de combustível passa a ser visto como assunto de defesa.",
        hl: { m: [[-35.65, -9.58, "Riacho Doce (AL)"], [-47.65, -22.72, "São Pedro / Piracicaba (SP)"]] }
      },
      {
        y: 1938,
        v: [-50.1, -27.5, 2.9],
        t: "CNP assume a pesquisa e controla o refino",
        x: [
          "Em 1938 o Brasil importava todo o combustível que consumia, e uma nova guerra na Europa parecia próxima. A Bolívia (1937) e o México (março de 1938) tinham acabado de nacionalizar as petroleiras estrangeiras que atuavam em seus territórios.",
          "Em **29 de abril de 1938**, já no Estado Novo, Getúlio Vargas assinou o Decreto-Lei nº 395, que criou o **Conselho Nacional do Petróleo (CNP)** e **nacionalizou o refino**. As refinarias continuaram privadas, mas só brasileiros natos podiam ser sócios e dirigentes, o que deixava de fora a Standard Oil e a Shell.",
          "Como ainda não havia petróleo nacional, o controle do governo recaiu sobre o refino e o abastecimento. As três pequenas refinarias da época (**Destilaria Rio-Grandense**, em Uruguaiana, de 1933; **Matarazzo**, em São Caetano, de 1936; e **Ipiranga**, em Rio Grande, de 1937) passaram a depender de autorização, cotas e preços definidos pelo CNP, presidido pelo general Horta Barbosa. O conselho também assumiu as perfurações."
        ],
        o: "em 1938, todo o refino do país se resumia a três unidades privadas no Sul e em São Paulo, que processavam óleo importado.",
        hl: {
          m: [
            [-43.2, -22.9, "Rio de Janeiro (sede do CNP)"],
            [-46.55, -23.62, "Refinaria Matarazzo (SP, 1936)"],
            [-52.10, -32.03, "Refinaria Ipiranga (RS, 1937)"],
            [-57.09, -29.75, "Destilaria Rio-Grandense (RS, 1933)"]
          ]
        },
        hc: "cnp"
      },
      {
        y: 1939,
        v: [-38.49, -12.92, 6.2],
        t: "Primeiro petróleo na Bahia",
        x: [
          "No fim dos anos 1930, muitos técnicos do governo duvidavam que o Brasil tivesse petróleo em quantidade que valesse a pena explorar.",
          "Em **21 de janeiro de 1939**, o poço DNPM-163 encontrou óleo leve em **Lobato**, bairro de Salvador. A vazão era pequena e o poço nunca foi comercial, mas ficou provado que havia petróleo na Bacia do **Recôncavo**. O CNP descobriu ali **Candeias** em 1941, o primeiro campo comercial do país, e **Dom João** em 1947.",
          "Para processar esse óleo, o governo construiu a **Refinaria de Mataripe** (1950), às margens da Baía de Todos os Santos, a primeira refinaria estatal. Até os anos 1960, quase todo o petróleo brasileiro sairia da Bahia."
        ],
        o: "os primeiros campos ficam em volta da Baía de Todos os Santos, perto do porto e da cidade de Salvador, o que facilitava levar o óleo adiante.",
        hl: { b: ["Recôncavo"], f: ["Lobato", "Candeias", "Dom João"] },
        hc: "cnp",
        ch: { m: "b", f: "o", r: [1938, 1955], k: "Recôncavo" }
      },
      {
        y: 1953,
        v: [-43.2, -22.9, 4.6],
        t: "Nasce a Petrobras e o monopólio",
        x: [
          "Depois da descoberta na Bahia, o debate passou a ser quem deveria explorar o petróleo. Em 1948, o governo Dutra mandou ao Congresso o **Estatuto do Petróleo**, que abria espaço para empresas privadas e estrangeiras. Contra ele surgiu a campanha **“O Petróleo é Nosso”** (1947–1953), com militares nacionalistas, estudantes, sindicatos e parte da imprensa.",
          "De volta à presidência, Vargas enviou em 1951 um projeto que criava a Petrobras como empresa de economia mista, sem monopólio. O monopólio entrou no texto por uma emenda do deputado Bilac Pinto, da UDN, partido de oposição. Em **3 de outubro de 1953**, a **Lei nº 2.004** deu à União, por meio da **Petrobras**, o monopólio da pesquisa, da lavra, do refino e do transporte de petróleo por navio e por duto.",
          "A venda nos postos continuou com Esso, Shell, Texaco e outras distribuidoras. Quem defendia o monopólio argumentava que as multinacionais, que tinham petróleo barato no Oriente Médio, não iriam gastar dinheiro procurando óleo no Brasil."
        ],
        o: "a Petrobras recebe do CNP os campos do Recôncavo, a Refinaria de Mataripe e a Frota Nacional de Petroleiros. Em 1951, a produção nacional atendia a apenas 2,5% do consumo.",
        hl: { b: ["Recôncavo"], f: ["Candeias", "Dom João"], h: ["RLAM / Mataripe (BA)"] },
        hc: "petrobras",
        ch: { m: "e", f: "o", r: [1940, 1965], a: [[1953, "Lei 2.004"]], k: "petrobras" }
      }
    ]
  },

  {
    id: "c2",
    t: "Petróleo baiano, refino e ida ao mar",
    sub: "1953–1968 · Recôncavo, Relatório Link, refinarias e Guaricema",
    ideia: "Nos primeiros anos, a Petrobras produz pouco e o consumo cresce depressa. A empresa investe primeiro em refinarias, que reduzem o gasto com importação, e, sem grandes achados em terra, começa a perfurar no mar.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lHub", "lPip", "lBas"] },
    s: [
      {
        y: 1955,
        v: [-38.4, -12.6, 5.5],
        t: "Formação técnica e Missão Link",
        x: [
          "Quando a Petrobras foi criada, quase não havia geólogos de petróleo no Brasil, porque nenhuma universidade formava esse profissional.",
          "No fim de **1954**, a empresa contratou o geólogo americano **Walter K. Link**, que havia chefiado a exploração da Standard Oil of New Jersey, para dirigir sua área de exploração. Em 1955 criou o **CENAP**, centro que, em convênio com universidades, formou as primeiras turmas de geólogos e engenheiros de petróleo brasileiros.",
          "A produção crescia com **Água Grande**, descoberto em 1951, e passou de 2,5 mil barris por dia em 1953 para mais de 80 mil em 1960. Mesmo assim o país continuava importando a maior parte do que consumia, porque o consumo subia mais depressa."
        ],
        o: "no gráfico de bacias, toda a produção brasileira dos anos 1950 vem do Recôncavo Baiano.",
        hl: { b: ["Recôncavo"], f: ["Água Grande", "Candeias", "Dom João"] },
        ch: { m: "b", f: "o", r: [1950, 1968], k: "Recôncavo" }
      },
      {
        y: 1960,
        v: [-46.0, -14.0, 3.0],
        t: "Limites em terra e criação da OPEP",
        x: [
          "Entre 1955 e 1960, a Petrobras perfurou bacias do interior, como as da Amazônia e do Paraná, e encontrou muito pouco. Em **agosto de 1960**, o [**Relatório Link**](https://pt.wikipedia.org/wiki/Relat%C3%B3rio_Link) concluiu que essas bacias tinham baixo potencial e recomendou concentrar a busca nas **bacias costeiras**, na **plataforma continental** e em contratos no exterior.",
          "O relatório foi muito atacado. Para boa parte dos nacionalistas, um geólogo americano estava tentando convencer o país de que não tinha petróleo, o que interessaria às petroleiras estrangeiras. Décadas depois, as grandes reservas brasileiras apareceram justamente no mar, como Link havia sugerido, embora só tenham sido alcançadas com uma tecnologia que não existia em 1960.",
          "Em **setembro de 1960**, Arábia Saudita, Irã, Iraque, Kuwait e Venezuela fundaram a **OPEP** em Bagdá. Os cinco países reagiam aos cortes que as grandes petroleiras tinham feito, por conta própria, no preço de referência usado para calcular os impostos pagos aos produtores. O barril continuou barato nos anos 1960, o que ajudava um importador como o Brasil."
        ],
        o: "no gráfico, a produção brasileira fica abaixo de 100 mil barris por dia até meados dos anos 1960, enquanto o consumo cresce com a industrialização e as importações vêm sobretudo do Oriente Médio e da Venezuela.",
        hl: { b: ["Recôncavo"], m: [[44.4, 33.3, "Bagdá (fundação da OPEP, 1960)"]] },
        ch: { m: "", r: [1953, 1973], a: [[1960, "Relatório Link / OPEP"]] }
      },
      {
        y: 1963,
        v: [-36.96, -10.65, 6.0],
        t: "Carmópolis: maior campo terrestre",
        x: [
          "Depois do Relatório Link, a exploração se concentrou nas bacias da costa do Nordeste.",
          "Em **outubro de 1963**, a Petrobras descobriu **Carmópolis** (SE), com ≈ 1,76 bilhão de barris de óleo equivalente *in place* (ANP). Até hoje é o maior campo já encontrado em terra no Brasil.",
          "Com Carmópolis, a Bahia deixou de ser a única região produtora. A descoberta também indicou que as rochas com petróleo de Sergipe se estendiam para baixo do mar, e foi na costa sergipana que a Petrobras fez sua primeira descoberta marítima, em 1968."
        ],
        o: "a produção chega à Bacia de Sergipe-Alagoas, que continua no mar, além da linha da costa.",
        hl: { b: ["Sergipe-Alagoas", "Recôncavo"], f: ["Carmópolis"] },
        ch: { m: "b", f: "o", r: [1955, 1975], k: "Sergipe-Alagoas" }
      },
      {
        y: 1968,
        v: [-44.8, -21.3, 2.8],
        t: "Parque estatal de refino",
        x: [
          "Importar petróleo bruto custava bem menos, em dólares, do que importar gasolina e diesel prontos. Por isso a Petrobras investiu cedo em refinarias, antes mesmo de ter uma produção grande.",
          "Depois de **Mataripe** (BA, 1950), vieram a **Refinaria Presidente Bernardes (RPBC)**, em Cubatão (SP, 1955), a **REDUC** (RJ, 1961), a **REGAP** (MG, 1968) e a **REFAP** (RS, 1968). Elas acompanharam a instalação das montadoras de automóveis e a construção de rodovias, que fizeram crescer o consumo de gasolina e diesel. Em dezembro de 1963, um decreto de João Goulart passou também a importação de petróleo e derivados para a Petrobras.",
          "As refinarias foram projetadas para processar o **óleo leve** que o país importava do Oriente Médio e da Venezuela. Décadas depois, quando a produção nacional passou a ser sobretudo de óleo pesado, essa escolha se tornou um problema."
        ],
        o: "as refinarias ficam perto dos portos e das grandes cidades do Sudeste e do Sul, longe dos poços. No gráfico de comércio, veja o aumento das importações de petróleo bruto (sobretudo de Venezuela, Arábia Saudita e Iraque) para abastecê-las.",
        hl: {
          h: [
            "RLAM / Mataripe (BA)",
            "RPBC (Cubatão, SP)",
            "REDUC (Duque de Caxias, RJ)",
            "REGAP (Betim, MG)",
            "REFAP (Canoas, RS)"
          ]
        },
        hc: "petrobras",
        ch: { m: "t", f: "o", r: [1953, 1970], b: [1955, 1968], a: [[1955, "RPBC"], [1961, "REDUC"], [1968, "REGAP / REFAP"]] }
      },
      {
        y: 1968,
        v: [-36.8, -11.1, 6.2],
        t: "Guaricema: primeiro petróleo no mar",
        x: [
          "Em terra, a Petrobras encontrava cada vez menos petróleo novo, e a plataforma continental de Sergipe era o próximo lugar a investigar depois de Carmópolis.",
          "Em **setembro de 1968**, a plataforma autoelevatória *Petrobras I*, construída no Brasil, descobriu **Guaricema**, a ≈ 30 m de profundidade. Esse tipo de plataforma se apoia no fundo do mar com pernas metálicas e, por isso, só opera em águas rasas.",
          "Guaricema era um campo pequeno, mas foi o primeiro campo comercial no mar brasileiro. A experiência adquirida ali foi usada poucos anos depois na Bacia de Campos."
        ],
        o: "pela primeira vez aparece um campo produtor no mar, ainda bem perto da praia.",
        hl: { b: ["Sergipe-Alagoas"], f: ["Guaricema", "Carmópolis"] },
        ch: { m: "", r: [1960, 1975], a: [[1968, "Guaricema (1º mar)"]] }
      }
    ]
  },

  {
    id: "c3",
    t: "Choques externos, Campos e Proálcool",
    sub: "1968–1984 · crise de importação, Garoupa e etanol",
    ideia: "Em 1973 o Brasil importava cerca de 80% do petróleo que usava, e o preço do barril quadruplicou. O governo reagiu de várias formas ao mesmo tempo: criou o Proálcool, buscou petróleo no exterior, permitiu contratos com petroleiras estrangeiras e acelerou a produção no mar.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lHub", "lPip", "lBas", "lRel"] },
    s: [
      {
        y: 1973,
        v: [41.5, 28.5, 3.0],
        t: "Choque de 1973 e dependência externa",
        x: [
          "O crescimento do “Milagre Econômico” (1968–1973) dependia de petróleo barato. A indústria e as frotas de caminhões e carros aumentavam rápido, e o combustível vinha quase todo de fora. Em 1973, o Brasil importava **≈ 80%** do petróleo que consumia, principalmente da **Arábia Saudita** e do **Iraque**. A **REPLAN**, em Paulínia, tinha sido inaugurada em 1972.",
          "Em **outubro de 1973**, durante a Guerra do Yom Kippur, os países árabes reduziram a produção e suspenderam as vendas aos países que apoiavam Israel. Em poucos meses, o barril passou de ≈ US$ 3 para US$ 12, e o gasto brasileiro com importação de petróleo subiu na mesma proporção.",
          "O governo Geisel decidiu manter os investimentos em vez de desacelerar a economia, e cobriu a diferença com empréstimos no exterior. O crédito estava barato porque os bancos internacionais recebiam muitos depósitos dos países exportadores de petróleo. O país continuou crescendo, mas a dívida externa aumentou muito e, em 1982, o Brasil já não conseguia pagá-la."
        ],
        o: "no gráfico, o preço do barril dá um salto em 1973, quando a produção brasileira mal passava de 170 mil barris por dia.",
        hl: {
          c: ["Israel", "Arábia Saudita", "Iraque"],
          m: [
            [34.85, 31.2, "Israel (Guerra do Yom Kippur, 1973)"],
            [45.0, 24.5, "Arábia Saudita (OPEP)"],
            [44.4, 33.3, "Iraque (fornecedor do Brasil)"]
          ]
        },
        ch: { m: "", r: [1965, 1986], b: [1973, 1974], a: [[1973, "1º choque OPEP"]], big: 1 }
      },
      {
        y: 1974,
        v: [-40.2, -22.3, 5.5],
        t: "Garoupa abre a Bacia de Campos",
        x: [
          "Com o petróleo caro, aumentar a produção nacional virou prioridade. A Petrobras já perfurava o mar do Espírito Santo (1969) e do Rio Grande do Norte (1973), com resultados pequenos.",
          "Em **novembro de 1974**, o poço 1-RJS-9A descobriu **Garoupa**, a ≈ 120 m de profundidade, no litoral norte do estado do Rio. Foi a primeira descoberta da **Bacia de Campos**, que lideraria a produção nacional por mais de três décadas.",
          "Construir plataformas fixas levava anos. Para começar a produzir mais cedo, a Petrobras instalou em **Enchova**, em 1977, um **sistema de produção antecipada** com uma plataforma flutuante adaptada. O uso de unidades flutuantes se tornou uma característica da empresa e mais tarde levou aos FPSOs."
        ],
        o: "a exploração se desloca do Nordeste para o Sudeste, perto das maiores refinarias e dos maiores centros consumidores do país.",
        hl: { b: ["Campos", "Espírito Santo", "Potiguar"], f: ["Garoupa", "Enchova", "Namorado"] },
        ch: { m: "b", f: "o", r: [1970, 1986], k: "Campos", a: [[1974, "Garoupa"]] }
      },
      {
        y: 1975,
        v: [-46.4, -23.9, 4.3],
        t: "Proálcool e contratos de risco",
        x: [
          "Além do petróleo caro, o setor de açúcar estava em crise: o preço internacional tinha caído depois do pico de 1974, e as usinas tinham cana sobrando. Transformar parte dessa cana em combustível atendia aos dois problemas.",
          "Em **novembro de 1975**, o Decreto nº 76.593 criou o **Proálcool**, com crédito para destilarias produzirem **etanol anidro**, que seria misturado à gasolina. Cada litro de álcool na mistura reduzia a gasolina que o país precisava importar.",
          "Um mês antes, em **outubro de 1975**, Geisel tinha autorizado os **contratos de risco**, sem revogar a Lei nº 2.004. Petroleiras estrangeiras podiam explorar áreas brasileiras pagando todos os custos e só eram remuneradas se encontrassem petróleo, que continuava sendo da Petrobras. A medida foi polêmica num governo militar nacionalista e deu poucos resultados. A principal descoberta foi o campo de gás de **Merluza** (Pecten/Shell, 1979), o primeiro da Bacia de Santos."
        ],
        o: "no mapa, o polo canavieiro do interior paulista e a área de Merluza, na Bacia de Santos, mostram as duas frentes abertas em 1975.",
        hl: {
          b: ["Santos"],
          f: ["Merluza"],
          h: ["REPLAN (Paulínia, SP)"],
          m: [
            [-47.65, -22.72, "Piracicaba (polo canavieiro)"],
            [-45.26, -25.27, "Merluza · Bacia de Santos (descoberta em 1979)"]
          ]
        },
        ch: { m: "", r: [1970, 1988], b: [1975, 1980], a: [[1975, "Proálcool e risco"]] }
      },
      {
        y: 1976,
        v: [47.6, 30.9, 4.0],
        t: "Braspetro descobre Majnoon no Iraque",
        x: [
          "Sem petróleo suficiente no país, a Petrobras também foi procurá-lo fora. A **Braspetro**, subsidiária criada em 1972 para atuar no exterior, conseguiu um contrato de exploração no Iraque, que era o principal fornecedor do Brasil.",
          "Em **1976**, a Braspetro descobriu **Majnoon**, no sul do Iraque, um dos maiores campos de petróleo do mundo, com bilhões de barris.",
          "O Brasil não chegou a produzir ali. Em 1979, com o petróleo iraquiano já nacionalizado e a guerra com o Irã se aproximando, o governo de Bagdá retomou o campo e compensou a Petrobras com garantia de fornecimento de óleo. O Brasil ficou ainda mais dependente do Iraque, o que pesou quando a guerra começou, em 1980."
        ],
        o: "Majnoon fica junto à fronteira com o Irã, na região onde houve combates entre 1980 e 1988.",
        hl: { c: ["Iraque"], m: [[47.6, 30.9, "Majnoon (Iraque, 1976)"]] }
      },
      {
        y: 1979,
        v: [8.0, 9.0, 0.68],
        t: "Segundo choque e carro a álcool",
        x: [
          "Em **1979**, a Revolução Iraniana derrubou a produção do Irã. Em 1980 começou a guerra entre Irã e Iraque, que interrompeu os embarques iraquianos, então quase metade do óleo importado pelo Brasil. O preço do barril mais que dobrou, numa época em que o país importava **≈ 85%** do petróleo que consumia.",
          "O governo lançou a **Fase II do Proálcool**, que, além da mistura, passou a incentivar carros movidos apenas a **etanol hidratado**. O primeiro modelo saiu em 1979 e, em 1985, cerca de 95% dos carros novos vendidos no país eram a álcool. Em 1980 começou a operar a **REVAP**, em São José dos Campos.",
          "Também em 1979, os Estados Unidos elevaram fortemente os juros. O Brasil, que tinha dívida em dólar e pagava mais caro pelo petróleo, entrou na crise da dívida de 1982 e teve crescimento baixo durante quase toda a década de 1980."
        ],
        o: "no gráfico, o barril atinge em 1979–1980 o maior preço real do século XX, no mesmo período em que crescem o etanol e a produção da Bacia de Campos.",
        hl: { c: ["Irã", "Iraque"], h: ["REVAP (São José dos Campos, SP)"] },
        ch: { m: "", r: [1973, 1988], b: [1979, 1981], a: [[1979, "2º choque / carro a álcool"]], big: 1 }
      },
      {
        y: 1981,
        v: [-41.8, -22.4, 5.2],
        t: "Campos supera a produção baiana",
        x: [
          "A Bacia de Campos ficava no mar, mas perto do maior mercado consumidor do país, e a Petrobras já tinha experiência com produção em plataformas flutuantes.",
          "Entre **1981 e 1985**, com **Garoupa**, **Enchova** e **Namorado** ligados ao **Terminal de Cabiúnas** (Macaé, 1982), Campos ultrapassou o Recôncavo, e a produção brasileira passou de **500 mil barris por dia** em 1985. Em terra, **Fazenda Belém** (1980) e **Canto do Amaro** (1985) fizeram da Bacia Potiguar o segundo polo produtor do Nordeste.",
          "Com mais petróleo nacional e o álcool no lugar de parte da gasolina, a fatia importada do consumo caiu de ≈ 85% em 1979 para ≈ 45% em 1985. Macaé, até então uma cidade de pescadores, virou a base de apoio das operações no mar."
        ],
        o: "no gráfico de bacias, a curva de Campos passa a do Recôncavo e fica na liderança até 2017, quando é superada pela de Santos.",
        hl: { b: ["Campos", "Potiguar", "Recôncavo"], f: ["Garoupa", "Enchova", "Namorado", "Canto do Amaro", "Fazenda Belém"], h: ["Terminal de Cabiúnas (Macaé, RJ)"] },
        ch: { m: "b", f: "o", r: [1974, 1990], k: "Campos" }
      }
    ]
  },

  {
    id: "c4",
    t: "Salto para águas profundas",
    sub: "1984–1997 · Albacora, Marlim, Urucu e Roncador",
    ideia: "As maiores reservas de Campos estavam a profundidades em que nenhuma empresa produzia petróleo. A Petrobras teve de desenvolver os equipamentos necessários, e com eles a produção brasileira cresceu muito nos anos 1990.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lHub", "lPip", "lBas"] },
    s: [
      {
        y: 1984,
        v: [-40.0, -22.1, 5.8],
        t: "Albacora abre as águas profundas",
        x: [
          "No início dos anos 1980, as plataformas de petróleo ficavam apoiadas no fundo do mar, e os equipamentos submarinos eram instalados por mergulhadores. Os dois métodos tinham um limite em torno de 300 a 400 m de profundidade.",
          "Em **setembro de 1984**, a Petrobras descobriu **Albacora**, na parte mais afastada da Bacia de Campos. O campo vai de 250 m a mais de 1.000 m de lâmina d'água, e boa parte dele estava fora do alcance da tecnologia existente.",
          "Em **1986**, a Arábia Saudita aumentou a produção para recuperar mercado, e o barril caiu para cerca de US$ 10, episódio conhecido como **contrachoque**. O Brasil passou a gastar menos com importação, mas o álcool perdeu competitividade. O governo reduziu os incentivos, a produção de álcool não acompanhou o crescimento da frota e, em 1989, faltou álcool nos postos. Depois disso, as vendas de carro a álcool despencaram."
        ],
        o: "no gráfico, a queda do barril em 1986 vem logo depois da descoberta de Albacora, num momento em que desenvolver campos tão profundos tinha ficado menos atraente.",
        hl: { b: ["Campos"], f: ["Albacora"] },
        ch: { m: "", r: [1980, 1995], a: [[1984, "Albacora"], [1986, "contrachoque"]] }
      },
      {
        y: 1985,
        v: [-40.1, -22.4, 5.8],
        t: "Marlim e engenharia submarina própria",
        x: [
          "Em **fevereiro de 1985**, o poço 1-RJS-219 encontrou **Marlim**, entre 600 m e 1.000 m de profundidade. Em 1987 vieram **Marlim Sul** e **Marlim Leste**. Era a maior descoberta já feita no país.",
          "Nenhuma empresa produzia petróleo a essa profundidade, porque os campos do Golfo do México e do Mar do Norte ficavam em águas mais rasas. Em **1986**, o CENPES, centro de pesquisa da Petrobras, criou o **PROCAP**, programa que desenvolveu com fornecedores as **árvores de natal molhadas**, as **linhas flexíveis** e o uso de navios adaptados como plataformas de produção, os **FPSOs**.",
          "Marlim começou a produzir em 1991. Em 1992, a Petrobras recebeu o prêmio da Offshore Technology Conference (OTC), o mais importante da indústria de petróleo no mar, e voltou a recebê-lo em 2001 pelos projetos de Marlim e Roncador."
        ],
        o: "no gráfico de bacias, depois do período de desenvolvimento (1985–1991), a entrada de Marlim ajuda a quase dobrar a produção nacional nos anos 1990, de ≈ 650 para 1.275 mil barris por dia em 2000.",
        hl: { b: ["Campos"], f: ["Marlim", "Marlim Sul", "Marlim Leste", "Albacora"] },
        ch: { m: "b", f: "o", r: [1984, 2000], b: [1991, 2000], a: [[1985, "descoberta"], [1991, "Marlim produz"]], k: "Campos", big: 1 }
      },
      {
        y: 1986,
        v: [-65.3, -4.85, 4.8],
        t: "Urucu: óleo e gás na Amazônia",
        x: [
          "Mesmo depois do Relatório Link, a Petrobras continuou perfurando na Amazônia. Em **outubro de 1986**, em Coari (AM), na **Bacia do Solimões**, descobriu **Urucu**, a maior reserva em terra de petróleo leve e gás natural do país.",
          "O campo fica no meio da floresta, longe de qualquer cidade. O óleo segue por duto até o rio Solimões e depois em balsas até a refinaria de Manaus (**REMAN**). Para o gás não havia saída, e a maior parte era **reinjetada** no reservatório.",
          "Só em **2009**, com o gasoduto **Urucu–Coari–Manaus**, o gás de Urucu passou a abastecer usinas de Manaus, que antes geravam eletricidade queimando derivados de petróleo, mais caros e mais poluentes."
        ],
        o: "Urucu aparece isolado no interior da Amazônia, longe da malha de dutos da costa. Compare a distância até Manaus com a que separa os campos de Campos do Rio de Janeiro.",
        hl: { b: ["Solimões"], f: ["Urucu (Rio Urucu / Leste)"], h: ["REMAN (Manaus, AM)"] }
      },
      {
        y: 1994,
        p: "a",
        v: [-42.6, -23.5, 4.6],
        t: "Campos em produção e gás em Santos",
        x: [
          "Entre a descoberta e o início da produção de um campo em águas profundas passavam vários anos. **Albacora** começou a produzir em 1987 e **Marlim** em 1991, e o mar passou a responder pela maior parte do petróleo brasileiro. **Barracuda / Caratinga** só entraria em 1997.",
          "Entre **1992 e 1993** começou a produção de gás de **Merluza**, descoberto em 1979 num contrato de risco. Foi a primeira produção comercial da **Bacia de Santos**, onde, quinze anos depois, seria encontrado o Pré-Sal.",
          "A conta de importação diminuía, mas cada campo novo exigia mais investimento. Em meados dos anos 1990, o governo federal enfrentava uma crise fiscal e tinha dificuldade para sustentar sozinho esse ritmo."
        ],
        o: "no mapa, a produção no mar está concentrada em Campos. Em Santos há apenas o campo de gás de Merluza.",
        hl: { b: ["Campos", "Santos"], f: ["Marlim", "Albacora", "Merluza"] },
        ch: { m: "b", f: "o", r: [1985, 1998], k: "Campos" }
      },
      {
        y: 1995,
        v: [-47.9, -15.8, 4.2],
        t: "Quebra do monopólio (EC nº 9)",
        x: [
          "O governo Fernando Henrique Cardoso começou em 1995 com dívida pública alta e com o Plano Real ainda recente. Os campos em águas profundas custavam bilhões de dólares, dinheiro que o Tesouro também precisava para outras áreas. Em vários países, governos abriam o setor de energia a empresas privadas.",
          "Em **9 de novembro de 1995**, o Congresso promulgou a **Emenda Constitucional nº 9**, que flexibilizou o monopólio de 1953. O **subsolo** continuou pertencendo à União, mas a pesquisa, a lavra, o refino e o transporte passaram a poder ser contratados com empresas privadas e estrangeiras. Para garantir a aprovação no Senado, o presidente enviou uma carta em que se comprometia a não privatizar a Petrobras.",
          "A emenda permitiu a abertura, mas não definiu como ela seria feita. As regras para leilões, pagamentos e fiscalização vieram em 1997, com a Lei do Petróleo."
        ],
        o: "no gráfico, a produção se aproxima de 1 milhão de barris por dia no momento em que termina a exclusividade da Petrobras.",
        hl: { m: [[-47.88, -15.79, "Brasília (Congresso · EC nº 9, 1995)"]] },
        ch: { m: "", r: [1985, 2000], b: [1995, 1997], a: [[1995, "EC nº 9"]] }
      },
      {
        y: 1996,
        v: [-39.9, -21.9, 5.8],
        t: "Roncador chega às águas ultraprofundas",
        x: [
          "Em **outubro de 1996**, a Petrobras descobriu **Roncador**, no norte da Bacia de Campos, entre 1.500 m e 1.900 m de lâmina d'água. A partir de cerca de 1.500 m, os campos são classificados como de **águas ultraprofundas**.",
          "Quanto mais fundo o campo, maiores e mais caros precisam ser as plataformas, as linhas e os poços. Roncador mostrou que havia reservas grandes cada vez mais longe da costa, e que explorá-las custaria mais.",
          "Esses custos reforçaram a defesa da abertura do setor, para que outras empresas dividissem os investimentos e os riscos. A plataforma P-36, que afundou em 2001, estava instalada em Roncador."
        ],
        o: "Roncador fica na parte mais profunda da Bacia de Campos. Compare sua distância da costa com a de Garoupa (1974).",
        hl: { b: ["Campos"], f: ["Roncador", "Marlim"] },
        ch: { m: "b", f: "o", r: [1988, 2002], k: "Campos" }
      }
    ]
  },

  {
    id: "c5",
    t: "Abertura, gás boliviano e autossuficiência",
    sub: "1997–2006 · Lei do Petróleo, GASBOL e plataforma P-50",
    ideia: "Com a Lei do Petróleo, outras empresas passam a investir ao lado da Petrobras. O gás da Bolívia chega à indústria do Sudeste e do Sul, e em 2006 o Brasil passa a produzir tanto petróleo quanto consome, embora continue importando o óleo leve e o diesel de que precisa.",
    L: { p: "a", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lBas", "lFlow"] },
    s: [
      {
        y: 1997,
        v: [-43.2, -22.9, 4.4],
        t: "Lei do Petróleo, ANP e concessões",
        x: [
          "Para que empresas privadas investissem, faltava uma lei que dissesse como seriam os contratos, quem fiscalizaria e quanto se pagaria ao governo. Em **6 de agosto de 1997**, a **Lei nº 9.478 (Lei do Petróleo)** criou o **CNPE**, que define a política do setor, e a **ANP**, que regula, fiscaliza e organiza os leilões.",
          "No regime de **concessão**, a empresa que vence o leilão assume o risco de não achar nada. Se encontrar petróleo, fica com ele e paga **royalties** (em geral 10% do valor da produção) e, nos campos muito grandes, **participação especial**. Na “Rodada Zero”, em 1998, a Petrobras manteve os campos que já operava. Os leilões abertos a outras empresas começaram em 1999.",
          "A arrecadação cresceu muito, e municípios como **Macaé** e **Campos dos Goytacazes** passaram a ter orçamentos bem acima da média do país. A Petrobras criou a **Transpetro** (1998), passou a negociar ações na Bolsa de Nova York (2000) e começou a dividir blocos com Shell, Chevron, Statoil (hoje Equinor), Repsol e Galp."
        ],
        o: "no gráfico de empresas, a primeira operadora privada (Shell) só aparece em 2003. Entre o leilão de um bloco no mar e o primeiro óleo costumam passar vários anos.",
        hl: { b: ["Campos", "Santos", "Espírito Santo"] },
        hc: "petrobras",
        ch: { m: "e", f: "o", r: [1995, 2025], b: [1997, 2025], a: [[1997, "Lei do Petróleo"], [2003, "1ª privada (Shell)"]] }
      },
      {
        y: 1999,
        v: [-55.0, -23.6, 2.2],
        t: "GASBOL traz o gás da Bolívia",
        x: [
          "Nos anos 1990, o gás natural tinha pouco peso na energia usada no Brasil. A produção nacional era pequena e vinha quase toda junto com o petróleo, no mar. A Bolívia, vizinha, tinha reservas grandes e poucos compradores.",
          "Em **julho de 1999** começou a operar o **GASBOL**, com ≈ 3.150 km entre Santa Cruz de la Sierra, Paulínia (SP) e Canoas (RS) e capacidade de ≈ 30 milhões de m³ por dia. A **TBG** opera o trecho brasileiro. O contrato era ***take-or-pay***: a Petrobras pagava por um volume mínimo mesmo que não o usasse, e por isso precisou encontrar clientes depressa.",
          "Os primeiros compradores foram indústrias de São Paulo e do Sul. Depois do **racionamento de energia de 2001**, o gás passou a abastecer também termelétricas, usadas quando falta chuva para as hidrelétricas. O país ficou dependente de um único fornecedor externo de gás."
        ],
        o: "no gráfico de comércio, o GASBOL dá início à importação de gás em grande volume. Até 2009, todo o gás importado chegava por esse duto.",
        hl: { p: ["GASBOL (Bolívia–Brasil)"], c: ["Bolívia"], h: ["REPLAN (Paulínia, SP)", "REFAP (Canoas, RS)"] },
        hc: "tbg",
        ch: { m: "t", f: "g", r: [1995, 2010], a: [[1999, "GASBOL"]] },
        tr: 1
      },
      {
        y: 2001,
        v: [-39.9, -21.9, 5.8],
        t: "Naufrágio da P-36 muda a segurança",
        x: [
          "Em 2000, a Petrobras teve dois grandes vazamentos de óleo: na **Baía de Guanabara**, em janeiro (≈ 1,3 milhão de litros), e num oleoduto ligado à refinaria de **Araucária** (PR), em julho (≈ 4 milhões de litros). Em março daquele ano, a empresa havia lançado um programa de segurança, o **PEGASO**.",
          "Em **15 de março de 2001**, explosões em uma das colunas da **P-36**, em **Roncador**, mataram 11 trabalhadores. A P-36 era a maior plataforma semissubmersível de produção do mundo e afundou cinco dias depois.",
          "Depois desses acidentes, a Petrobras investiu bilhões em segurança operacional e ambiental, e a ANP aumentou a fiscalização. O naufrágio também chamou atenção para o risco de concentrar muita produção numa só unidade."
        ],
        o: "no gráfico, a perda da P-36 interrompe por algum tempo o crescimento da produção de Roncador em 2001.",
        hl: { f: ["Roncador"], b: ["Campos"] },
        ch: { m: "", r: [1997, 2007], a: [[2001, "naufrágio P-36"]] }
      },
      {
        y: 2002,
        v: [-40.0, -21.3, 5.6],
        t: "Espírito Santo, privadas e carro flex",
        x: [
          "Entre **2001 e 2004**, a descoberta de **Jubarte** deu início ao **Parque das Baleias**, na parte capixaba da Bacia de Campos, e o campo de **Golfinho** avançou no Espírito Santo. Campos descobertos pela Petrobras passaram a ser desenvolvidos por empresas estrangeiras, como **Frade** (Chevron), o Parque das Conchas (Shell) e **Peregrino** (Statoil).",
          "O etanol ainda sofria com a falta de 1989, e poucos queriam um carro que dependesse só de álcool. Em **2003**, as montadoras lançaram o motor **flex fuel**, que funciona com gasolina, com álcool ou com qualquer mistura dos dois.",
          "Com o carro flex, o motorista passou a escolher o combustível pelo preço na bomba, sem risco de ficar sem abastecimento. Em poucos anos a maioria dos carros novos era flex, e o consumo de etanol voltou a crescer."
        ],
        o: "os campos no mar se espalham do Rio de Janeiro em direção ao Espírito Santo.",
        hl: { b: ["Campos", "Espírito Santo"], f: ["Jubarte (Parque das Baleias)", "Frade", "Golfinho", "Peregrino"] }
      },
      {
        y: 2006,
        v: [-61.0, -18.5, 4.0],
        t: "Crise na Bolívia e aposta no GNL",
        x: [
          "Na Bolívia, protestos contra a forma como o gás era explorado e exportado derrubaram dois presidentes entre 2003 e 2005. Evo Morales foi eleito prometendo devolver ao Estado o controle do petróleo e do gás.",
          "Em **1º de maio de 2006**, Morales decretou a nacionalização do setor, e soldados ocuparam campos de gás, inclusive os operados pela Petrobras. A Petrobras aceitou pagar mais pelo gás do GASBOL e, em 2007, vendeu ao governo boliviano, por US$ 112 milhões, as refinarias de Cochabamba e Santa Cruz, que havia comprado em 1999.",
          "Para não depender de um só fornecedor, o Brasil contratou navios de regaseificação, que recebem **GNL** de qualquer país e o devolvem ao estado gasoso, e acelerou o gasoduto **GASENE**, para levar gás do Sudeste ao Nordeste."
        ],
        o: "no gráfico de comércio, a Bolívia responde por todo o gás importado até a chegada do GNL, em 2009.",
        hl: { c: ["Bolívia"], p: ["GASBOL (Bolívia–Brasil)", "GASENE (Cacimbas–Catu)"] },
        ch: { m: "t", f: "g", r: [1999, 2012], a: [[2006, "nacionalização Bolívia"]] }
      },
      {
        y: 2006,
        v: [-39.8, -22.1, 5.6],
        t: "P-50: autossuficiência em óleo bruto",
        x: [
          "Em **21 de abril de 2006**, o FPSO **P-50** começou a produzir em **Albacora Leste**, e a produção nacional chegou a ≈ 1.800 mil barris por dia, o mesmo volume do consumo. O governo anunciou que o país era **autossuficiente** em petróleo.",
          "Essa autossuficiência era só de volume. Boa parte do óleo de Campos é **pesado**, e as refinarias construídas entre os anos 1950 e 1970 tinham sido projetadas para o óleo **leve** importado. Por isso o Brasil continuou importando óleo leve e diesel e exportando parte do óleo pesado.",
          "Como o consumo seguiu crescendo, o saldo voltou a ficar negativo em alguns anos, como em 2014. Só com o Pré-Sal, de óleo mais leve e produção muito maior, o país passou a exportar mais do que importa de forma contínua. O diesel ainda é importado, porque a capacidade de refino não acompanhou o consumo."
        ],
        o: "no gráfico de comércio, a linha tracejada do saldo (exportação menos importação) cruza o zero em 2006–2007, quando a exportação de petróleo bruto (≈ 370 → 420 mil barris por dia) empata com a importação (≈ 360 → 440 mil). Nos anos seguintes ela oscila.",
        hl: { f: ["Albacora Leste", "Marlim", "Roncador"], b: ["Campos"] },
        ch: { m: "t", f: "o", r: [1995, 2016], b: [2006, 2007], a: [[2006, "P-50 (autossuficiência)"]], net: 1, big: 1 }
      }
    ]
  },

  {
    id: "c6",
    t: "Descoberta e partilha do Pré-Sal",
    sub: "2006–2014 · Tupi, Cessão Onerosa (Búzios), partilha e royalties",
    ideia: "No Pré-Sal, o petróleo está sob uma camada de sal de até dois quilômetros. Como quase todos os poços perfurados ali encontravam óleo, o governo decidiu que o Estado devia ficar com uma parte maior da renda e criou regras próprias para a região.",
    L: { p: "a", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lBas", "lPresal", "lLng", "lFlow"] },
    s: [
      {
        y: 2007,
        v: [-42.8, -25.4, 5.3],
        t: "Tupi revela o Pré-Sal em Santos",
        x: [
          "Há ≈ 120 milhões de anos, a América do Sul e a África começaram a se separar. Nos lagos que se formaram na abertura entre os continentes, acumularam-se rochas carbonáticas e matéria orgânica. Depois o mar invadiu a região e evaporou várias vezes, deixando uma camada de **sal** de até 2 km que impediu o petróleo de escapar.",
          "Perfurar o sal é caro e difícil, porque ele se deforma e pode fechar o poço. Em **2006**, o consórcio formado por Petrobras (65%), **BG** (25%, hoje da Shell) e **Galp** (10%) encontrou óleo leve em **Tupi**, a quase 300 km da costa e a mais de 5.000 m abaixo do nível do mar. Em **novembro de 2007** foi anunciada uma estimativa de 5 a 8 bilhões de barris recuperáveis.",
          "No dia 8 daquele mês, o CNPE retirou 41 blocos da área do Pré-Sal do leilão marcado para o fim de novembro, e começou a discussão sobre um novo modelo de contrato. O campo se chamou **Lula** entre 2010 e 2020."
        ],
        o: "no gráfico de bacias, a produção de Santos começa a subir com Tupi e passa a de Campos em 2017.",
        hl: { b: ["Santos"], f: ["Tupi (Lula)", "Sapinhoá"] },
        hc: "galp",
        ch: { m: "b", f: "o", r: [2005, 2022], b: [2010, 2022], a: [[2007, "Tupi / Pré-Sal"]], k: "Santos" }
      },
      {
        y: 2010,
        v: [-46.0, -14.0, 3.3],
        t: "Primeiros terminais de GNL e malha unificada",
        x: [
          "A crise na Bolívia e os anos de pouca chuva nas hidrelétricas mostraram que o país precisava de outras fontes de gás, que pudessem ser acionadas com rapidez.",
          "Em **2009** começaram a operar os terminais flutuantes de regaseificação de **Pecém (CE)** e da **Baía de Guanabara (RJ)**. Os navios chegam com gás liquefeito, que é aquecido, volta ao estado gasoso e entra na rede. No mesmo ano ficou pronto o gasoduto **Urucu–Coari–Manaus**, e em **2010** o **GASENE** (≈ 1.387 km) ligou pela primeira vez as redes de gás do Sudeste e do Nordeste.",
          "O GNL permite comprar de muitos países, mas seu preço varia muito. O Brasil passou a disputar cargas com compradores da Ásia e da Europa e, nos anos secos, paga caro por elas."
        ],
        o: "no gráfico de comércio de gás, aparecem Catar, Trinidad e Tobago, Nigéria e Estados Unidos ao lado da Bolívia. No mapa, os terminais de GNL ficam no litoral, perto das termelétricas.",
        hl: { p: ["Urucu–Coari–Manaus", "GASENE (Cacimbas–Catu)"], l: ["GNL Baía de Guanabara (RJ)", "GNL Pecém (CE)"], f: ["Urucu (Rio Urucu / Leste)", "Manati"] },
        ch: { m: "t", f: "g", r: [2005, 2016], b: [2009, 2015], a: [[2009, "GNL / Urucu"], [2010, "GASENE"]] }
      },
      {
        y: 2010,
        v: [-42.5, -24.7, 5.3],
        t: "Cessão Onerosa, Búzios e capitalização",
        x: [
          "A Petrobras precisaria de centenas de bilhões de dólares para desenvolver o Pré-Sal e não tinha esse dinheiro. Vender muitas ações a investidores privados reduziria a participação do governo na empresa. Em **maio de 2010**, um poço perfurado pela ANP encontrou o gigante de **Franco**, hoje **Búzios**.",
          "Em **setembro de 2010**, a União cedeu à Petrobras, sem leilão, o direito de produzir até 5 bilhões de barris em áreas do Pré-Sal, a chamada **Cessão Onerosa** (**Búzios**, **Atapu**, **Sépia**, **Itapu** e outras), por R$ 74,8 bilhões (≈ US$ 42,5 bilhões). Ao mesmo tempo, a Petrobras emitiu novas ações. A União pagou sua parte com títulos do Tesouro, e a Petrobras usou esses títulos para pagar a cessão. Com a parte dos investidores privados, a operação somou ≈ **US$ 70 bilhões**, a maior oferta de ações feita até então, e a participação do governo na empresa aumentou.",
          "Em 2009, o Banco de Desenvolvimento da **China** havia emprestado US$ 10 bilhões à Petrobras, a serem pagos com petróleo, e a China se tornou o principal comprador do óleo brasileiro. Mais tarde ficou claro que as áreas da Cessão Onerosa tinham bem mais de 5 bilhões de barris, e esse **excedente** foi leiloado em 2019."
        ],
        o: "no gráfico de comércio, a China passa os Estados Unidos em 2010 como principal destino do petróleo brasileiro.",
        hl: { b: ["Santos"], f: ["Búzios", "Atapu", "Sépia", "Itapu"], c: ["China"] },
        ch: { m: "t", f: "o", r: [2007, 2016], k: "China", a: [[2010, "Cessão Onerosa / Búzios"]] },
        tr: 1
      },
      {
        y: 2010,
        v: [-42.2, -24.5, 5.2],
        t: "Regime de partilha e Fundo Social",
        x: [
          "Na **concessão**, a empresa corre o risco de gastar e não encontrar nada, e por isso fica com o petróleo que achar. No **Polígono do Pré-Sal**, quase todos os poços encontravam óleo. Com um risco tão baixo, o governo concluiu que podia exigir uma parte maior para o Estado.",
          "A **Lei nº 12.351**, de **dezembro de 2010**, criou a **Partilha de Produção** para as áreas do Pré-Sal ainda não leiloadas. A empresa recupera em petróleo o que gastou (**óleo-custo**) e divide o restante (**óleo-lucro**) com a União. Vence o leilão quem oferece à União a maior parte do óleo-lucro. A **PPSA**, instalada em 2013, representa a União nos contratos e vende o petróleo que cabe a ela. A Petrobras passou a ser **operadora obrigatória** de todos os blocos, com pelo menos 30%.",
          "A lei também criou o **Fundo Social**, inspirado no fundo da Noruega, para aplicar parte da renda do petróleo em educação e saúde e evitar que uma receita tão instável desorganize as contas públicas. A obrigação de operar todos os blocos pesou sobre a Petrobras quando a empresa entrou em crise, a partir de 2014."
        ],
        o: "três regimes convivem em Santos: concessão (Tupi), Cessão Onerosa (Búzios) e partilha (Mero). Depois dos leilões do excedente (2019–2021), um mesmo campo pode ter partes em regimes diferentes, como Búzios, Atapu e Sépia.",
        hl: { b: ["Santos", "Campos"], f: ["Búzios", "Tupi (Lula)", "Mero (Libra)"] },
        hc: "petrobras"
      },
      {
        y: 2011,
        v: [-44.0, -24.0, 5.0],
        t: "Rota 1 e reinjeção do gás",
        x: [
          "O óleo do Pré-Sal sai do poço com muito gás e, em alguns campos, com muito **CO₂**. Os campos ficam a quase 300 km da costa, e no início não havia dutos para trazer esse gás para terra.",
          "Em **2011** começaram a operar o campo de **Mexilhão** e o gasoduto submarino **Rota 1**, que leva o gás de Tupi e Sapinhoá até Caraguatatuba (SP). Mesmo assim, cerca de metade do gás produzido passou a ser **reinjetada** nos reservatórios. A reinjeção mantém a pressão e aumenta a quantidade de óleo extraída, e também devolve o CO₂ ao subsolo em vez de lançá-lo na atmosfera.",
          "Desde então, o Brasil reinjeta boa parte do gás que produz enquanto importa GNL. As Rotas 2 (2016) e 3 (2024) foram construídas para trazer mais desse gás para terra."
        ],
        o: "no gráfico de bacias, em gás, a oferta líquida de Santos sobe com a Rota 1, mas fica bem abaixo da produção bruta por causa da reinjeção.",
        hl: { p: ["Rota 1 (Pré-Sal–Caraguatatuba)", "Gasoduto Mexilhão"], f: ["Mexilhão", "Tupi (Lula)", "Sapinhoá"] },
        ch: { m: "b", f: "g", r: [2009, 2018], k: "Santos" }
      },
      {
        y: 2012,
        v: [-43.0, -22.6, 4.4],
        t: "A disputa dos royalties",
        x: [
          "Com o Pré-Sal, a arrecadação de royalties ia crescer muito. Pelas regras de 1997, a maior parte ficava com os estados e municípios considerados **produtores**, os que ficam em frente aos campos no mar, sobretudo Rio de Janeiro e Espírito Santo. Os outros estados queriam uma parte maior.",
          "Em **30 de novembro de 2012**, a **Lei nº 12.734** aumentou a fatia dos estados e municípios **não produtores**. A presidente Dilma Rousseff vetou a aplicação da lei aos contratos já assinados, mas o Congresso derrubou o veto em **7 de março de 2013**. No dia 18, a ministra **Cármen Lúcia**, do STF, suspendeu a nova divisão a pedido do governo do Rio de Janeiro.",
          "O julgamento do caso só começou em maio de 2026 e foi interrompido por um pedido de vista. No fim de 2026 ainda valia a divisão antiga, mais favorável aos estados produtores."
        ],
        o: "no mapa, as bacias de Campos e Santos ficam em frente ao Espírito Santo, ao Rio e a São Paulo. É essa posição que define quem recebe como “produtor”.",
        hl: {
          b: ["Campos", "Santos", "Espírito Santo"],
          m: [[-43.2, -22.9, "Rio de Janeiro (autor da ação no STF)"], [-40.34, -20.32, "Vitória (ES)"], [-47.88, -15.79, "Brasília (Congresso e STF)"]]
        }
      },
      {
        y: 2013,
        v: [-43.8, -16.0, 3.6],
        t: "Leilão de Mero e gás no Maranhão",
        x: [
          "Em **21 de outubro de 2013**, o primeiro leilão de partilha ofereceu **Libra**, hoje campo de **Mero**, uma das maiores áreas do Pré-Sal. Só um consórcio apresentou oferta: Petrobras (40%), **Shell** (20%), **TotalEnergies** (20%), **CNOOC** (10%) e **CNPC** (10%). Ele ofereceu à União o mínimo previsto no edital, 41,65% do óleo-lucro.",
          "A pouca concorrência teve várias causas: a Petrobras seria a operadora de qualquer jeito, o bônus de assinatura era alto (R$ 15 bilhões) e o modelo de partilha ainda era novo. A participação de duas estatais chinesas mostrou o interesse da China pelo petróleo brasileiro.",
          "No mesmo ano, no Maranhão, o campo de **Gavião Real** começou a produzir na **Bacia do Parnaíba**. Como não havia gasodutos na região para levar o gás até os clientes, a **Eneva** construiu termelétricas ao lado dos poços e vende eletricidade em vez de gás, modelo chamado *reservoir-to-wire*."
        ],
        o: "Mero reúne estatais chinesas e petroleiras europeias no Pré-Sal. No Parnaíba, o gás vira eletricidade ali mesmo, longe de qualquer duto.",
        hl: { f: ["Mero (Libra)", "Parque dos Gaviões (Gavião Real)"], b: ["Santos", "Parnaíba"], c: ["China", "França", "Reino Unido"] },
        hc: "eneva"
      }
    ]
  },

  {
    id: "c7",
    t: "Crise, venda de ativos e novos atores",
    sub: "2014–2022 · Lava Jato, desinvestimentos, majors e independentes",
    ideia: "Entre 2014 e 2016, a Petrobras perdeu dinheiro com o controle dos preços dos combustíveis, com a corrupção em obras e com a queda do barril. Para reduzir a dívida, vendeu gasodutos, refinarias e campos, e outras empresas ganharam espaço no setor.",
    L: { p: "a", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lBas", "lPresal", "lLng", "lFlow"] },
    s: [
      {
        y: 2014,
        v: [-43.2, -22.9, 4.6],
        t: "Lava Jato e queda do barril",
        x: [
          "Entre 2007 e 2014, a Petrobras fez investimentos muito grandes: o Pré-Sal, novas refinarias (**RNEST** e **Comperj**) e navios e sondas encomendados a estaleiros brasileiros. No mesmo período, o governo manteve a gasolina e o diesel abaixo do preço internacional para segurar a inflação, e a empresa chegou a importar combustível mais caro do que o preço pelo qual o vendia.",
          "Em **março de 2014**, a **Operação Lava Jato** revelou um cartel de empreiteiras e o pagamento de propinas em grandes obras da Petrobras. A empresa registrou perdas bilionárias com a corrupção e com projetos que não dariam retorno.",
          "Entre **2014 e 2016**, o aumento da produção de *shale* nos Estados Unidos ampliou a oferta mundial, e em novembro de 2014 a OPEP decidiu não cortar a produção. O Brent caiu de mais de US$ 100 para ≈ US$ 27 em janeiro de 2016. Com receita menor e a dívida em dólar, que a alta do câmbio levou a ≈ US$ 127 bilhões em 2015, a Petrobras passou a ser citada como a petroleira mais endividada do mundo."
        ],
        o: "no gráfico, o Brent despenca entre 2014 e 2016, mas a produção continua subindo, porque os poços do Pré-Sal seguiam rentáveis mesmo com o barril barato.",
        hl: { h: ["RNEST (Ipojuca/Suape, PE)", "Complexo Boaventura / Itaboraí (RJ)"] },
        ch: { m: "", r: [2010, 2020], b: [2014, 2016], a: [[2014, "Lava Jato e queda do Brent"]], big: 1 }
      },
      {
        y: 2016,
        v: [-42.5, -24.8, 5.2],
        t: "Fim da operação única e paridade de preços",
        x: [
          "Endividada, a Petrobras não tinha como operar todos os blocos de partilha, e os leilões do Pré-Sal ficaram parados.",
          "Em **novembro de 2016**, a **Lei nº 13.365** acabou com essa obrigação. A Petrobras manteve o **direito de preferência**: antes de cada leilão, escolhe em quais blocos quer ser operadora, com 30%. Um mês antes, em **outubro**, a empresa tinha adotado o **PPI (Preço de Paridade de Importação)**, pelo qual o preço nas refinarias acompanha o custo de importar o combustível, somando Brent, câmbio e frete.",
          "Com o PPI, a Petrobras parou de perder dinheiro com combustível, e outras empresas passaram a ter condições de importar. Em compensação, as oscilações do mercado internacional chegavam direto às bombas. Em **maio de 2018**, depois de reajustes quase diários no diesel, os caminhoneiros fizeram uma greve que parou o país por cerca de dez dias."
        ],
        o: "no gráfico, a alta do Brent depois de 2016 passa a chegar aos postos pelo PPI.",
        hl: { b: ["Santos"] },
        ch: { m: "", r: [2012, 2022], a: [[2016, "Lei 13.365 / PPI"]] }
      },
      {
        y: 2017,
        v: [-41.0, -14.5, 3.9],
        t: "Venda dos gasodutos e Rota 2",
        x: [
          "Esta parada mostra dois tipos de gasoduto. Os de **escoamento**, como as **Rotas**, trazem o gás bruto das plataformas até a costa, onde ele é tratado. Os de **transporte** levam o gás já tratado, por terra, até as distribuidoras e os grandes consumidores.",
          "Entre **2016 e 2019**, para reduzir a dívida, a Petrobras vendeu suas duas transportadoras de gás. A **NTS** (em azul), com a rede de Rio, São Paulo e Minas Gerais, como o GASCAR, foi vendida à Brookfield e à Itaúsa em 2017. A **TAG** (em roxo), com a rede que vai de Macaé (RJ) ao Ceará, incluindo o GASENE e o duto Urucu–Manaus, foi vendida à Engie e ao fundo CDPQ em 2019.",
          "Enquanto a Petrobras era dona dos dutos, cabia a ela decidir quem podia usá-los. A venda abriu caminho para que outros fornecedores de gás chegassem aos clientes.",
          "Em **2016** começou a operar a **Rota 2** (em laranja, ≈ 400 km), que leva gás do Pré-Sal de Santos até Cabiúnas, em Macaé."
        ],
        o: "o transporte em terra passa para empresas privadas, com a NTS no Sudeste e a TAG do norte do Rio até o Ceará. A Rota 2, de escoamento, continua com a Petrobras e seus sócios.",
        hl: { p: ["Rota 2 (Pré-Sal–Cabiúnas)", "GASCAR (Campinas–Rio)", "GASBEL (Rio–Belo Horizonte)", "GASPAL (Volta Redonda–SP)", "GASDUC (Cabiúnas–REDUC)", "GASAN (Cubatão–São Bernardo)", "GASPAJ (Paulínia–Jacutinga)", "GASENE (Cacimbas–Catu)", "GASCAV (Cabiúnas–Vitória)", "Nordestão (Guamaré–Cabo)", "GASFOR (Guamaré–Pecém)", "GASEB / GASALP (Sergipe–PE)"], h: ["Terminal de Cabiúnas (Macaé, RJ)"], pk: { "Rota 2 (Pré-Sal–Cabiúnas)": ["#c2410c", "Rota 2 · escoamento"], "GASCAR (Campinas–Rio)": ["#1463c4", "GASCAR · NTS"], "GASBEL (Rio–Belo Horizonte)": ["#1463c4", ""], "GASPAL (Volta Redonda–SP)": ["#1463c4", ""], "GASDUC (Cabiúnas–REDUC)": ["#1463c4", ""], "GASAN (Cubatão–São Bernardo)": ["#1463c4", ""], "GASPAJ (Paulínia–Jacutinga)": ["#1463c4", ""], "GASENE (Cacimbas–Catu)": ["#7b2d8e", "GASENE · TAG"], "GASCAV (Cabiúnas–Vitória)": ["#7b2d8e", ""], "Nordestão (Guamaré–Cabo)": ["#7b2d8e", "Nordestão · TAG"], "GASFOR (Guamaré–Pecém)": ["#7b2d8e", ""], "GASEB / GASALP (Sergipe–PE)": ["#7b2d8e", ""] } }
      },
      {
        y: 2019,
        v: [-42.5, -24.6, 5.2],
        t: "Megaleilão de Búzios e avanço estrangeiro",
        x: [
          "A Cessão Onerosa de 2010 garantia à Petrobras 5 bilhões de barris, mas as áreas tinham muito mais. Antes de leiloar o **excedente**, União e Petrobras precisaram rever o contrato de 2010, o que levou anos.",
          "No leilão de **novembro de 2019**, **Búzios**, que produzia desde abril de 2018, foi arrematado pela Petrobras em consórcio com as chinesas **CNOOC** e **CNPC**, com bônus recorde de R$ 68,2 bilhões. As grandes petroleiras estrangeiras não fizeram ofertas, e Sépia e Atapu ficaram sem comprador. As duas áreas voltaram a leilão em 2021, com regras mais simples, e foram arrematadas com participação de TotalEnergies, Shell, Petronas e QatarEnergy.",
          "As estrangeiras também cresceram por outros caminhos. A **Shell** comprou o BG Group em 2016, ficou com a participação dele em Tupi e se tornou a maior sócia privada da Petrobras. A **Equinor** passou a liderar **Bacalhau** (com ExxonMobil e Galp) e o projeto de gás **Raia (BM-C-33)** (com Repsol Sinopec e Petrobras)."
        ],
        o: "no gráfico de empresas, crescem as fatias de Shell, TotalEnergies, Equinor, Galp, CNOOC e CNPC no Pré-Sal.",
        hl: { f: ["Búzios", "Bacalhau", "Raia (BM-C-33)", "Sépia", "Atapu", "Mero (Libra)"], c: ["Noruega", "China", "Portugal", "Reino Unido", "Estados Unidos"] },
        hc: "equinor",
        ch: { m: "e", f: "o", r: [2014, 2024], k: ["shell", "equinor", "galp"] }
      },
      {
        y: 2021,
        v: [-41.0, -18.0, 3.8],
        t: "Nova Lei do Gás e venda de refinarias",
        x: [
          "Até a década de 2010, a Petrobras produzia, importava, transportava e vendia quase todo o gás do país. Um concorrente dificilmente conseguia usar os dutos e as unidades de tratamento para chegar aos clientes. A lei do gás de 2009 não mudou essa situação, e o gás continuou caro para a indústria.",
          "Com o Pré-Sal, a oferta de gás aumentou. Em 2019, a Petrobras assinou um acordo com o **Cade**, órgão de defesa da concorrência, em que se comprometia a abrir o mercado e a sair do transporte.",
          "A **Nova Lei do Gás** (Lei nº 14.134, de abril de 2021) tinha como objetivo aumentar a concorrência e o investimento privado e baixar os preços. Novos gasodutos passaram a depender apenas de **autorização** da ANP, sem leilão de concessão. Empresas de transporte ficaram proibidas de produzir ou vender gás, e outras empresas ganharam o direito de usar gasodutos de escoamento, unidades de tratamento e terminais de **GNL**, pagando ao dono.",
          "Também em 2019, outro acordo com o Cade obrigou a Petrobras a vender oito refinarias. Foram vendidas três: a **RLAM / Mataripe** (BA), à Acelen, do fundo Mubadala, em 2021; a **REMAN** (AM), ao Grupo Atem, em 2022; e a usina de xisto SIX (PR). Em 2023 o governo suspendeu as vendas, e em 2024 o Cade liberou a empresa de vender as demais."
        ],
        o: "a concorrência ainda é pequena. No mapa, os terminais privados de GNL de Sergipe e do Açu já oferecem gás que não vem da Petrobras.",
        hl: { h: ["RLAM / Mataripe (BA)", "REMAN (Manaus, AM)"], l: ["GNL Porto de Sergipe (SE)", "GNL Porto do Açu (RJ)"] },
        ch: { m: "", f: "g", r: [2016, 2024], a: [[2021, "Nova Lei do Gás"]] }
      },
      {
        y: 2022,
        v: [-40.2, -22.2, 5.4],
        t: "Independentes revitalizam campos maduros",
        x: [
          "Um campo **maduro** já passou do pico de produção e produz cada vez menos. Para a Petrobras, investir no Pré-Sal rendia mais do que manter campos antigos, onde cada barril custa mais caro.",
          "Empresas menores, com estrutura enxuta e poucos campos, conseguem lucrar perfurando poços novos, fazendo manutenção e usando **recuperação secundária** para reduzir a queda da produção. Na Bacia de Campos, a **PRIO** reuniu **Polvo / Tubarão Martelo**, **Frade**, **Albacora Leste** (2023) e **Peregrino** (2024–2025).",
          "A **3R Petroleum** e a **Enauta**, que se uniram em 2024 na **Brava Energia**, assumiram campos no Potiguar, no Recôncavo, no Espírito Santo e em **Papa-Terra**. A **Karoon** opera Baúna, em Santos, e a **Eneva** desenvolve **Azulão**, no Amazonas. Assim, regiões que dependiam da Petrobras mantiveram produção, empregos e royalties."
        ],
        o: "no gráfico de empresas, cresce a parte da produção das bacias maduras feita por operadoras independentes brasileiras.",
        hl: { f: ["Polvo / Tubarão Martelo", "Frade", "Albacora Leste", "Peregrino", "Papa-Terra", "Azulão", "Canto do Amaro"], b: ["Campos", "Potiguar", "Recôncavo"] },
        hc: "prio",
        ch: { m: "e", f: "o", r: [2016, 2025], k: "prio" }
      }
    ]
  },

  {
    id: "c8",
    t: "Exportação recorde, Búzios e novas fronteiras",
    sub: "2022–hoje · China e Rússia, Rota 3 e Foz do Amazonas",
    ideia: "Com o Pré-Sal, o Brasil se tornou um grande exportador de petróleo bruto, mas continua importando diesel. As discussões agora envolvem para quem vender, como aproveitar o gás e onde procurar novas reservas para quando a produção do Pré-Sal começar a cair.",
    L: { p: "a", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lBas", "lLng", "lFlow", "lSea"] },
    s: [
      {
        y: 2023,
        v: [-35.0, 5.0, 1.4],
        t: "Óleo para a China e diesel da Rússia",
        x: [
          "O petróleo do Pré-Sal tem pouco enxofre, característica valorizada pelas refinarias chinesas, e a **China** passou a comprar quase metade do petróleo bruto exportado pelo Brasil.",
          "O país, por outro lado, importa cerca de um quarto do diesel que consome, porque suas refinarias não produzem o suficiente. Em fevereiro de 2023, a União Europeia proibiu a compra de derivados russos, e a Rússia passou a vender **diesel** com desconto em outros mercados. Os russos forneceram metade do diesel importado pelo Brasil em 2023 e ≈ 65% em 2024.",
          "Em maio de **2023**, a Petrobras deixou o PPI e adotou uma política de preços própria, que segue o mercado internacional, mas com reajustes menos frequentes. Em novembro, o Brasil foi convidado para a Carta de Cooperação da **OPEP+**, que permite participar das discussões sem a obrigação de cortar a produção. A adesão foi aprovada pelo CNPE em fevereiro de 2025."
        ],
        o: "no gráfico de comércio, aparecem ao mesmo tempo o aumento da exportação de óleo bruto para a Ásia e a chegada do diesel russo.",
        hl: { c: ["China", "Rússia", "Estados Unidos", "Países Baixos"], h: ["Porto do Açu (T-OIL, RJ)", "TEBAR (São Sebastião, SP)"], s: ["Diesel (Rússia / Báltico) → Brasil (2023+)"] },
        ch: { m: "t", f: "o", r: [2018, 2025], k: ["China", "Rússia"], a: [[2023, "diesel russo / fim PPI"]], big: 1 },
        tr: 1
      },
      {
        y: 2023,
        v: [-49.5, -20.0, 3.5],
        t: "Leilão de Pelotas no extremo sul",
        x: [
          "Antes da separação entre a América do Sul e a África, a costa do Rio Grande do Sul ficava ao lado da costa da **Namíbia**. Em 2022, TotalEnergies e Shell anunciaram grandes descobertas de petróleo na Namíbia, e as petroleiras passaram a procurar rochas parecidas do lado brasileiro.",
          "Em **dezembro de 2023**, no 4º Ciclo da Oferta Permanente da ANP, **Petrobras**, **Shell**, **Chevron** e **CNOOC** arremataram 44 blocos na **Bacia de Pelotas** (RS/SC).",
          "Ainda não se sabe se há petróleo comercial em Pelotas, e os primeiros poços devem levar anos. As empresas procuram reservas para o período em que o Pré-Sal estiver em declínio. A EPE prevê que a produção brasileira atinja o pico por volta de 2030 e diminua depois disso."
        ],
        o: "Pelotas fica longe de Campos e Santos. Afastando o mapa para leste, do outro lado do Atlântico, está a costa da Namíbia, que antes ficava encostada a esta.",
        hl: { b: ["Pelotas"], c: ["Namíbia"] }
      },
      {
        y: 2024,
        v: [-42.6, -23.1, 5.8],
        t: "Rota 3 amplia escoamento do gás",
        x: [
          "Faltavam dutos para trazer o gás do Pré-Sal até a costa e unidades para tratá-lo em terra, e por isso boa parte dele era reinjetada nos reservatórios.",
          "Entre **setembro e novembro de 2024** entraram em operação o gasoduto **Rota 3** (≈ 355 km, até 18 milhões de m³ por dia) e a unidade de processamento de gás natural (**UPGN**) do **Complexo de Energias Boaventura**, o antigo Comperj, em Itaboraí (RJ), que estava parado desde a Lava Jato. A UPGN começou processando 10,5 milhões de m³ por dia e chegou a 21 milhões em maio de 2025.",
          "No mesmo ano começaram a funcionar os terminais privados de GNL **TRSP**, em Santos (SP), e **GNL Barcarena** (PA), o primeiro da Amazônia Oriental. Com mais gás nacional e mais terminais de importação, aumenta o número de fornecedores, de que a Nova Lei do Gás depende para trazer concorrência."
        ],
        o: "com a Rota 3, são três os gasodutos submarinos que ligam a Bacia de Santos ao continente. Veja onde cada um chega à costa.",
        hl: { p: ["Rota 3 (Pré-Sal–Itaboraí)", "Rota 1 (Pré-Sal–Caraguatatuba)", "Rota 2 (Pré-Sal–Cabiúnas)"], h: ["Complexo Boaventura / Itaboraí (RJ)"], l: ["TRSP (Santos, SP)", "GNL Barcarena (PA)"] },
        ch: { m: "", f: "g", r: [2018, 2025], a: [[2024, "Rota 3 e Boaventura"]] }
      },
      {
        y: 2025,
        v: [-42.4, -24.6, 5.5],
        t: "Búzios lidera produção acima de 1 milhão bpd",
        x: [
          "Os reservatórios de Búzios são espessos e de rocha de ótima qualidade, e seus poços são os mais produtivos do país. O FPSO *Almirante Tamandaré* chegou a 225 mil barris por dia com apenas cinco poços conectados. A Petrobras instalou no campo várias plataformas de projeto parecido, o que reduziu o tempo de construção.",
          "Em **agosto de 2025**, **Búzios** ultrapassou **Tupi** como maior campo produtor do Brasil e maior campo de águas profundas do mundo. Em outubro passou de **1 milhão de barris por dia**, e em dezembro recebeu a **P-78**. Também em **outubro**, a **Equinor** começou a produzir em **Bacalhau** (capacidade de 220 mil barris por dia), o primeiro campo do Pré-Sal operado por uma empresa estrangeira.",
          "O Brasil bateu recorde de exportação em 2025, com a produção cada vez mais concentrada em poucos campos de uma única bacia."
        ],
        o: "no gráfico de bacias, Búzios, Tupi e Mero mantêm a Bacia de Santos acima de 80% do petróleo produzido no país.",
        hl: { b: ["Santos"], f: ["Búzios", "Tupi (Lula)", "Mero (Libra)", "Bacalhau"], c: ["China"] },
        ch: { m: "b", f: "o", r: [2015, 2025], k: "Santos", a: [[2025, "Búzios 1 Mbpd / Bacalhau"]], big: 1 }
      },
      {
        y: 2025,
        v: [-45.0, -10.0, 3.6],
        t: "Novos projetos de gás e conexão argentina",
        x: [
          "Desde 2006 o Brasil procura depender menos do gás boliviano. Hoje a própria Bolívia tem menos gás para vender, porque seus campos estão em declínio e o país tem dificuldade para atender ao consumo interno e aos contratos.",
          "Em **2025 e 2026** avançaram os dois maiores projetos de **gás não associado** (que não vem misturado ao petróleo) em águas ultraprofundas: **Raia (BM-C-33)**, em Campos, da Equinor, Repsol Sinopec e Petrobras, com até 16 milhões de m³ por dia, e **Sergipe Águas Profundas (SEAP)**, no Nordeste.",
          "A Argentina é outra opção. O gás de xisto de **Vaca Muerta** começou a chegar ao Brasil em **2025**, em pequenos volumes, passando pela rede boliviana e pelo **GASBOL**. Os dois governos estudam como ampliar essa rota."
        ],
        o: "Raia, SEAP e o gás argentino podem substituir aos poucos o gás boliviano. Siga no mapa o GASBOL, da Bolívia até São Paulo.",
        hl: { f: ["Raia (BM-C-33)", "Sergipe Águas Profundas (SEAP)"], p: ["Raia (BM-C-33–Cabiúnas)", "GASBOL (Bolívia–Brasil)"], c: ["Argentina", "Bolívia"] },
        hc: "equinor"
      },
      {
        y: 2026,
        v: [-49.4, 2.5, 5.0],
        t: "Poço Morpho abre a Foz do Amazonas",
        x: [
          "Na Guiana, as descobertas feitas a partir de 2015 transformaram o país em grande exportador de petróleo em menos de dez anos, e o Suriname também encontrou petróleo. As mesmas formações geológicas seguem em direção à costa do Amapá, na **Margem Equatorial** brasileira.",
          "A perfuração na região gerou muita controvérsia por causa dos manguezais, dos recifes e das correntes fortes, que dificultariam conter um vazamento. O Ibama negou a licença em maio de 2023 e só a concedeu em **20 de outubro de 2025**, com 28 condições, depois que a Petrobras montou uma base de atendimento à fauna em Oiapoque e refez a simulação de emergência.",
          "Entre **agosto e outubro de 2026**, a Petrobras encontrou três intervalos com petróleo de boa qualidade no poço pioneiro **Morpho** (bloco FZA-M-59), a 2.886 m de lâmina d'água e ≈ 175 km da costa do Amapá. Agora começa a avaliação, que vai dizer se há petróleo em quantidade comercial. Em Santos, com a entrada da **P-79**, Búzios chegou a ≈ 1,19 milhão de barris por dia em setembro de 2026 (ANP)."
        ],
        o: "Morpho fica na mesma faixa de margem continental que os campos da Guiana e do Suriname. Compare a distância da costa e a profundidade da água com as de Garoupa (1974) e Tupi (2007).",
        hl: { b: ["Margem Equatorial", "Santos"], f: ["Poço Morpho (Foz do Amazonas)", "Búzios"], c: ["Guiana", "Suriname"] },
        hc: "petrobras",
        ch: { m: "", r: [2016, 2025], a: [[2025, "Búzios 1 Mbpd"]] }
      }
    ]
  }
];

/* os capítulos entram na lista de trilhas, para usar o mesmo motor (trStart / trGo) */
if (typeof TRAILS !== "undefined" && Array.isArray(TRAILS)) {
  CAPITULOS.forEach(function (c) {
    c.cap = 1;
    TRAILS.push(c);
  });
}
