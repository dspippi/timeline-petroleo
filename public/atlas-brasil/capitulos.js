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
    ideia: "Durante quase um século o Brasil procurou petróleo sem técnica, sem capital e sem regras claras sobre quem era dono do subsolo. A Lei nº 2.004 (1953) resolve as três faltas de uma vez, entregando ao Estado a busca, a propriedade e a empresa.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lBas", "lExp"], exp: "all", city: "main", names: 1 },
    s: [
      {
        y: 1858,
        v: [-39.0, -13.9, 5.2],
        t: "Primeiras concessões na Bahia",
        x: [
          "Em meados do século XIX, o que se queria do petróleo era **querosene para iluminação**, que substituía o óleo de baleia e as velas. A indústria moderna nem existia: o primeiro poço comercial dos EUA, na Pensilvânia, é de 1859.",
          "**1858**: pelo Decreto nº 2.266, o Império concede a José de Barros Pimentel o direito de extrair **betume** e carvão às margens do rio Maraú, na Baía de Camamu (BA), para fabricar querosene. Em **1864**, o inglês Thomas Denny Sargent recebe concessão parecida em Camamu e Ilhéus.",
          "Essas concessões exploravam apenas o que aflorava na superfície. Sem sondas e sem capital, nenhuma virou indústria, e o Brasil continuou importando todo o querosene que consumia."
        ],
        o: "as primeiras buscas ficam no litoral sul da Bahia, a poucos quilômetros de bacias que só produziriam comercialmente um século depois. O petróleo estava perto; faltava como chegar a ele.",
        hl: { m: [[-39.02, -13.94, "Camamu / Maraú (1858)"]] }
      },
      {
        y: 1897,
        v: [-48.2, -23.1, 5.2],
        t: "Primeira perfuração profunda em SP",
        x: [
          "No fim do século XIX, São Paulo tinha o capital do café e algumas manchas de óleo em rochas da Bacia do Paraná, o que bastou para atrair investidores particulares.",
          "**1892–1897**: o fazendeiro **Eugênio Ferreira de Camargo** importa uma sonda a vapor dos EUA e perfura até ≈ 488 m em **Bofete** (SP), a primeira sondagem profunda do país. Encontra água sulfurosa e vestígios de óleo, sem volume comercial.",
          "O fracasso mostrou que perfurar ao acaso não bastava: era preciso conhecer a geologia. Em **1907** o governo cria o **Serviço Geológico e Mineralógico do Brasil (SGMB)** para mapear as bacias sedimentares, e a busca passa aos poucos das mãos de particulares para as do Estado."
        ],
        o: "a Bacia do Paraná está coberta por camadas espessas de basalto, restos de derrames vulcânicos. Com a tecnologia da época, atravessá-las era caro e enxergar o que havia embaixo era quase impossível.",
        hl: { m: [[-48.26, -23.10, "Bofete (1892–1897)"]] }
      },
      {
        y: 1934,
        v: [-41.6, -16.2, 3.0],
        t: "Subsolo separado do solo e Monteiro Lobato",
        x: [
          "Até 1934 valia a regra da Constituição de 1891: **quem era dono da terra era dono do que estava embaixo dela**. Cada fazendeiro podia autorizar quem quisesse a perfurar, e o governo não tinha como planejar a exploração nem cobrar por ela.",
          "**1934**: a nova Constituição e o **Código de Minas** separam a propriedade do solo da do **subsolo** e exigem autorização federal para a lavra. Em **1941**, o Decreto-Lei nº 3.236 declara as jazidas de petróleo propriedade da União. É essa regra que permite, depois, criar um monopólio estatal e cobrar royalties.",
          "No mesmo período, o escritor **Monteiro Lobato** abre empresas de prospecção, perfura em São Paulo e em Riacho Doce (AL) e publica *O Escândalo do Petróleo* (1936), acusando o governo e as petroleiras estrangeiras de esconderem o petróleo brasileiro. As empresas dele não acharam óleo comercial, mas o livro fez do petróleo um tema popular e preparou a campanha nacionalista dos anos 1940."
        ],
        o: "com carros, caminhões e aviões militares se espalhando nos anos 1930, o combustível deixa de ser assunto de geólogos e passa a ser tratado como questão de defesa.",
        hl: { m: [[-35.65, -9.58, "Riacho Doce (AL)"], [-47.65, -22.72, "São Pedro / Piracicaba (SP)"]] }
      },
      {
        y: 1938,
        v: [-50.1, -27.5, 2.9],
        t: "CNP assume a pesquisa e controla o refino",
        x: [
          "O contexto de 1938 explica a decisão. A guerra na Europa se aproximava e o Brasil importava todo o combustível que usava. Na vizinhança, a **Bolívia (1937)** e o **México (março de 1938)** tinham acabado de nacionalizar as petroleiras estrangeiras.",
          "**29 de abril de 1938**: no Estado Novo, Getúlio Vargas edita o Decreto-Lei nº 395, cria o **Conselho Nacional do Petróleo (CNP)** e **nacionaliza o refino**. Não houve estatização: as refinarias continuam privadas, mas o capital e a direção passam a ser restritos a brasileiros natos, o que barra Standard Oil e Shell.",
          "Sem petróleo próprio, o que o Estado podia controlar era o refino e o abastecimento. As três pequenas refinarias existentes (**Destilaria Rio-Grandense**, Uruguaiana, 1933; **Matarazzo**, São Caetano, 1936; **Ipiranga**, Rio Grande, 1937) passam a depender de autorização, cotas e preços fixados pelo CNP, presidido pelo general Horta Barbosa. O CNP também assume a perfuração, que dá resultado no ano seguinte."
        ],
        o: "em 1938 o refino brasileiro eram três unidades privadas no Sul e em São Paulo, todas processando óleo importado. O país ainda não produzia petróleo.",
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
          "Depois de décadas de buscas frustradas, a posição oficial era cética: muitos técnicos duvidavam que houvesse petróleo em quantidade no Brasil.",
          "**21 de janeiro de 1939**: o poço DNPM-163 encontra óleo leve em **Lobato**, subúrbio de Salvador. A vazão era pequena demais para ser comercial, mas provava que a Bacia do **Recôncavo** tinha petróleo. Em **1941** o CNP descobre **Candeias**, o primeiro campo comercial do país, e em **1947**, **Dom João**.",
          "Com óleo próprio, fazia sentido refiná-lo perto dos poços: a **Refinaria de Mataripe** (1950), na Baía de Todos os Santos, foi a primeira construída pelo Estado. A Bahia seria a única região produtora do Brasil até os anos 1960."
        ],
        o: "os primeiros campos produtores aparecem às margens da Baía de Todos os Santos, perto de um porto e de uma cidade grande, o que barateava o escoamento.",
        hl: { b: ["Recôncavo"], f: ["Lobato", "Candeias", "Dom João"] },
        hc: "cnp",
        ch: { m: "b", f: "o", r: [1938, 1955], k: "Recôncavo" }
      },
      {
        y: 1953,
        v: [-43.2, -22.9, 4.6],
        t: "Nasce a Petrobras e o monopólio",
        x: [
          "Com petróleo achado, a questão passa a ser **quem vai explorá-lo**. Em 1948, o governo Dutra propõe o **Estatuto do Petróleo**, que abriria a exploração a empresas privadas e estrangeiras. A reação é a campanha **“O Petróleo é Nosso”** (1947–1953), que reúne militares nacionalistas, estudantes, sindicatos e parte da imprensa.",
          "O projeto que Vargas envia em 1951 criava a Petrobras como empresa de economia mista, **sem monopólio**. Foi o Congresso, por emenda do deputado Bilac Pinto, da oposição (UDN), que acrescentou o monopólio. Em **3 de outubro de 1953**, a **Lei nº 2.004** reserva à União, por meio da **Petrobras**, a pesquisa, a lavra, o refino e o transporte de petróleo por navio e por duto.",
          "A distribuição ficou de fora: os postos continuaram com Esso, Shell, Texaco e outras. O argumento central dos defensores do monopólio era que uma multinacional com petróleo barato no Oriente Médio não teria interesse em investir no Brasil, um país de geologia ainda desconhecida que importava quase todo o combustível."
        ],
        o: "a Petrobras começa pequena: herda do CNP os campos do Recôncavo, a Refinaria de Mataripe e a Frota Nacional de Petroleiros. Em 1951, o petróleo nacional atendia a só 2,5% do consumo.",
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
    ideia: "A Petrobras nasce com pouco petróleo e muito consumo para atender. Primeiro, constrói refinarias para gastar menos dólares; depois, ao constatar que em terra há pouco óleo, começa a procurá-lo no mar.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lHub", "lPip", "lBas"] },
    s: [
      {
        y: 1955,
        v: [-38.4, -12.6, 5.5],
        t: "Formação técnica e Missão Link",
        x: [
          "A Petrobras tinha o monopólio, mas quase nenhum geólogo de petróleo: o Brasil não formava esses profissionais.",
          "A solução foi importar quem sabia e ensinar quem ficaria. No fim de **1954**, a empresa contrata o geólogo americano **Walter K. Link**, ex-chefe de exploração da Standard Oil of New Jersey, para dirigir a exploração. Em **1955** cria o **CENAP**, que, com universidades, forma as primeiras turmas de geólogos e engenheiros brasileiros.",
          "Enquanto isso, a produção cresce graças a **Água Grande** (descoberto em 1951): de 2,5 mil barris por dia em 1953 para mais de 80 mil em 1960. Ainda assim, o país importava a maior parte do que consumia, e o consumo crescia mais rápido do que a produção."
        ],
        o: "no gráfico de bacias, toda a produção brasileira dos anos 1950 vem de uma única região, o Recôncavo Baiano.",
        hl: { b: ["Recôncavo"], f: ["Água Grande", "Candeias", "Dom João"] },
        ch: { m: "b", f: "o", r: [1950, 1968], k: "Recôncavo" }
      },
      {
        y: 1960,
        v: [-46.0, -14.0, 3.0],
        t: "Limites em terra e criação da OPEP",
        x: [
          "Depois de cinco anos perfurando a Amazônia, o Paraná e outras bacias do interior, a Petrobras tinha pouco a mostrar. Em **agosto de 1960**, o [**Relatório Link**](https://pt.wikipedia.org/wiki/Relat%C3%B3rio_Link) conclui que essas bacias têm baixo potencial e recomenda concentrar o esforço nas **bacias costeiras**, na **plataforma continental** e em contratos no exterior.",
          "A reação foi dura: para muitos nacionalistas, um americano estava dizendo que o Brasil não tinha petróleo, o que serviria às petroleiras estrangeiras. A história deu razão a Link no essencial: as grandes reservas brasileiras estavam de fato no mar, mas só seriam achadas com tecnologia que ainda não existia.",
          "**Setembro de 1960**: em Bagdá, Arábia Saudita, Irã, Iraque, Kuwait e Venezuela fundam a **OPEP**, depois que as grandes petroleiras cortaram por conta própria o preço de referência sobre o qual pagavam impostos. Nos anos 1960 o barril seguiu barato, o que facilitava a vida de um importador como o Brasil. Isso muda em 1973."
        ],
        o: "no gráfico, a produção brasileira fica abaixo de 100 mil barris por dia até meados dos anos 1960, enquanto o consumo cresce com a industrialização e passa a depender do óleo do Oriente Médio e da Venezuela.",
        hl: { b: ["Recôncavo"], m: [[44.4, 33.3, "Bagdá (fundação da OPEP, 1960)"]] },
        ch: { m: "", r: [1953, 1973], a: [[1960, "Relatório Link / OPEP"]] }
      },
      {
        y: 1963,
        v: [-36.96, -10.65, 6.0],
        t: "Carmópolis: maior campo terrestre",
        x: [
          "Seguindo a recomendação de procurar nas bacias costeiras, os geólogos da Petrobras voltam-se para o Nordeste.",
          "**Outubro de 1963**: descobrem **Carmópolis** (SE), com ≈ 1,15 bilhão de barris de óleo pesado no reservatório. Até hoje é o maior campo já achado em terra no Brasil.",
          "Carmópolis fez duas coisas: acabou com a exclusividade da Bahia e mostrou que as rochas produtoras de Sergipe continuavam em direção ao mar. Foi ali, na costa sergipana, que a Petrobras fez sua primeira descoberta marítima, cinco anos depois."
        ],
        o: "a fronteira produtora sobe do Recôncavo para a Bacia de Sergipe-Alagoas, e a bacia continua mar adentro.",
        hl: { b: ["Sergipe-Alagoas", "Recôncavo"], f: ["Carmópolis"] },
        ch: { m: "b", f: "o", r: [1955, 1975], k: "Sergipe-Alagoas" }
      },
      {
        y: 1968,
        v: [-44.8, -21.3, 2.8],
        t: "Parque estatal de refino",
        x: [
          "Para um país sem dólares, a conta era simples: **importar petróleo bruto custava bem menos do que importar gasolina e diesel prontos**. Por isso a primeira prioridade da Petrobras foi refinar, antes mesmo de produzir muito.",
          "Depois de **Mataripe (BA, 1950)**, vêm a **Refinaria Presidente Bernardes (RPBC)**, em Cubatão (SP, 1955), a **REDUC** (RJ, 1961), a **REGAP** (MG, 1968) e a **REFAP** (RS, 1968). Elas acompanham a chegada das montadoras e a abertura de rodovias, que multiplicam a demanda por gasolina e diesel. Em dezembro de 1963, um decreto de João Goulart entrega também a importação de petróleo e derivados à Petrobras.",
          "Essas refinarias foram projetadas para o **óleo leve importado** do Oriente Médio e da Venezuela. A escolha fazia sentido na época, mas criou um descompasso: quando o Brasil passar a produzir muito óleo pesado em Campos, as refinarias não estarão preparadas para ele. Isso volta em 2006."
        ],
        o: "as refinarias ficam perto dos portos e dos grandes centros consumidores do Sudeste e do Sul, e não perto dos poços. No gráfico de comércio, veja o salto das importações de petróleo bruto (sobretudo da Venezuela, Arábia Saudita e Iraque) para abastecê-las.",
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
          "Em terra, o petróleo fácil estava acabando, e a plataforma continental de Sergipe era a continuação natural de Carmópolis.",
          "**Setembro de 1968**: a plataforma autoelevatória *Petrobras I*, construída no Brasil, descobre **Guaricema**, a ≈ 30 m de lâmina d'água. Uma autoelevatória apoia pernas no fundo do mar e por isso só funciona em águas rasas.",
          "Guaricema era pequeno, mas foi o primeiro campo comercial marítimo do país e deu à Petrobras a primeira experiência de produzir no mar. É essa experiência que ela usa, seis anos depois, na Bacia de Campos."
        ],
        o: "pela primeira vez um campo produtor aparece fora do continente, ainda muito perto da praia.",
        hl: { b: ["Sergipe-Alagoas"], f: ["Guaricema", "Carmópolis"] },
        ch: { m: "", r: [1960, 1975], a: [[1968, "Guaricema (1º mar)"]] }
      }
    ]
  },

  {
    id: "c3",
    t: "Choques externos, Campos e Proálcool",
    sub: "1968–1984 · crise de importação, Garoupa e etanol",
    ideia: "Em 1973 o Brasil importava cerca de 80% do petróleo que consumia, e o preço quadruplicou. Para não parar de crescer, o governo combinou quatro saídas: substituir gasolina por álcool, buscar óleo no exterior, abrir uma fresta para estrangeiras e acelerar a produção no mar.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lHub", "lPip", "lBas", "lRel"] },
    s: [
      {
        y: 1973,
        v: [41.5, 28.5, 3.0],
        t: "Choque de 1973 e dependência externa",
        x: [
          "O “Milagre Econômico” (1968–1973) foi movido a petróleo barato: indústria, caminhões e carros cresciam rápido, e quase todo o combustível vinha de fora. Em 1973 o Brasil importava **≈ 80%** do petróleo que consumia, sobretudo da **Arábia Saudita** e do **Iraque**, e acabava de inaugurar a **REPLAN** (1972).",
          "**Outubro de 1973**: durante a Guerra do Yom Kippur, os países árabes cortam a produção e embargam quem apoiava Israel. O barril sobe de ≈ US$ 3 para US$ 12 em poucos meses, e a conta de importação brasileira sobe na mesma proporção.",
          "O governo Geisel escolhe **não frear a economia**: segue investindo, com empréstimos externos, que estavam baratos porque os bancos tinham muitos petrodólares para emprestar. A decisão manteve o crescimento nos anos 1970, mas aumentou muito a dívida externa, que vai estourar em 1982."
        ],
        o: "no gráfico, o preço internacional salta em 1973 enquanto a produção brasileira mal chegava a 170 mil barris por dia. O país não tinha como compensar com óleo próprio.",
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
          "Depois do choque, achar petróleo no Brasil virou questão de dinheiro e de segurança. A Petrobras já perfurava a plataforma continental do Espírito Santo (1969) e do Rio Grande do Norte (1973), com resultados modestos.",
          "**Novembro de 1974**: o poço 1-RJS-9A descobre **Garoupa**, a ≈ 120 m de profundidade, no litoral norte fluminense. É a primeira descoberta da **Bacia de Campos**, que liderará a produção brasileira por mais de 30 anos.",
          "Plataformas fixas levavam anos para ser construídas. Para começar a produzir antes, a Petrobras instala em **Enchova** (1977) um **sistema de produção antecipada** com uma plataforma flutuante adaptada. Produzir com unidades flutuantes, em vez de esperar estruturas fixas, vira a marca da empresa e prepara o caminho para os FPSOs."
        ],
        o: "o centro da exploração passa do Nordeste para o Sudeste, a poucas centenas de quilômetros das maiores refinarias e do maior mercado do país.",
        hl: { b: ["Campos", "Espírito Santo", "Potiguar"], f: ["Garoupa", "Enchova", "Namorado"] },
        ch: { m: "b", f: "o", r: [1970, 1986], k: "Campos", a: [[1974, "Garoupa"]] }
      },
      {
        y: 1975,
        v: [-46.4, -23.9, 4.3],
        t: "Proálcool e contratos de risco",
        x: [
          "O Brasil precisava gastar menos dólares com petróleo. Ao mesmo tempo, o preço do **açúcar** havia despencado depois do pico de 1974, deixando usinas com cana sobrando. As duas crises tinham uma solução em comum.",
          "**Novembro de 1975**: o Decreto nº 76.593 cria o **Proálcool**, que financia destilarias para produzir **etanol anidro** e misturá-lo à gasolina. Cada litro de álcool na mistura era um litro de gasolina a menos para importar.",
          "**Outubro de 1975**: sem revogar a Lei nº 2.004, Geisel autoriza **contratos de risco**: a empresa estrangeira pagava toda a exploração e só seria remunerada se achasse petróleo, que continuava sendo da Petrobras. Foi uma decisão polêmica para um governo nacionalista e trouxe pouco resultado: a principal descoberta foi o gás de **Merluza** (Pecten/Shell, 1979), o primeiro campo comercial da Bacia de Santos."
        ],
        o: "o país ataca o problema por duas frentes ao mesmo tempo: substitui gasolina por álcool no interior paulista e abre a costa a sondas estrangeiras.",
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
          "Se o petróleo não estava no Brasil, a alternativa era ir buscá-lo fora. A **Braspetro**, subsidiária criada em 1972 para atuar no exterior, consegue um contrato de exploração no Iraque, então o maior fornecedor do Brasil.",
          "**1976**: a Braspetro descobre **Majnoon**, no sul do Iraque, um dos maiores campos do mundo, com bilhões de barris.",
          "O achado não ficou com o Brasil. Em **1979**, com o petróleo iraquiano já nacionalizado e a guerra com o Irã se aproximando, Bagdá retoma o campo e indeniza a Petrobras com fornecimento garantido de óleo. A relação com o Iraque se estreitou, o que deixou o abastecimento brasileiro ainda mais exposto quando a guerra começou."
        ],
        o: "Majnoon fica ao lado da fronteira com o Irã, exatamente na zona que seria campo de batalha entre 1980 e 1988.",
        hl: { c: ["Iraque"], m: [[47.6, 30.9, "Majnoon (Iraque, 1976)"]] }
      },
      {
        y: 1979,
        v: [8.0, 9.0, 0.68],
        t: "Segundo choque e carro a álcool",
        x: [
          "**1979–1980**: a Revolução Iraniana derruba a produção do Irã e, em 1980, a guerra com o Iraque interrompe embarques iraquianos, que respondiam por quase metade do óleo importado pelo Brasil. O barril mais que dobra. Nessa altura, o país importava **≈ 85%** do petróleo que consumia.",
          "O governo responde com a **Fase II do Proálcool**: além de misturar álcool à gasolina, incentiva o **carro movido só a etanol hidratado** (o primeiro sai em 1979). Em 1985, cerca de 95% dos carros novos vendidos no país eram a álcool. Em 1980 entra em operação a **REVAP**, no Vale do Paraíba.",
          "O segundo choque coincidiu com a alta brusca dos juros nos EUA (1979). Para o Brasil, endividado em dólar e pagando mais por petróleo, a combinação levou à crise da dívida de 1982 e à década de baixo crescimento que se seguiu."
        ],
        o: "no gráfico, o maior pico real do barril do século XX (1979–1980) coincide com a arrancada do etanol e da Bacia de Campos. As duas respostas nascem da mesma pressão.",
        hl: { c: ["Irã", "Iraque"], h: ["REVAP (São José dos Campos, SP)"] },
        ch: { m: "", r: [1973, 1988], b: [1979, 1981], a: [[1979, "2º choque / carro a álcool"]], big: 1 }
      },
      {
        y: 1981,
        v: [-41.8, -22.4, 5.2],
        t: "Campos supera a produção baiana",
        x: [
          "O petróleo de Campos estava no mar, mas perto do maior mercado do país, e a Petrobras já sabia produzir com unidades flutuantes.",
          "**1981–1985**: com **Garoupa**, **Enchova** e **Namorado** ligados ao **Terminal de Cabiúnas** (Macaé, 1982), a Bacia de Campos ultrapassa o Recôncavo e leva o Brasil a passar de **500 mil barris por dia** em 1985. Em terra, **Fazenda Belém** (1980) e **Canto do Amaro** (1985) firmam a Bacia Potiguar como segundo polo do Nordeste.",
          "Somando mais óleo nacional e álcool no lugar da gasolina, a dependência de importação cai de ≈ 85% (1979) para ≈ 45% (1985). Macaé deixa de ser uma cidade de pesca e vira a base de apoio da indústria no mar."
        ],
        o: "no gráfico de bacias, a curva de Campos cruza a do Recôncavo e assume a liderança nacional, que só perderia para Santos em 2017.",
        hl: { b: ["Campos", "Potiguar", "Recôncavo"], f: ["Garoupa", "Enchova", "Namorado", "Canto do Amaro", "Fazenda Belém"], h: ["Terminal de Cabiúnas (Macaé, RJ)"] },
        ch: { m: "b", f: "o", r: [1974, 1990], k: "Campos" }
      }
    ]
  },

  {
    id: "c4",
    t: "Salto para águas profundas",
    sub: "1984–1997 · Albacora, Marlim, Urucu e Roncador",
    ideia: "As maiores reservas de Campos estavam em profundidades onde ninguém no mundo produzia. Como não havia tecnologia para comprar, a Petrobras teve de desenvolvê-la, e foi isso que mudou a escala da produção brasileira.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lHub", "lPip", "lBas"] },
    s: [
      {
        y: 1984,
        v: [-40.0, -22.1, 5.8],
        t: "Albacora abre as águas profundas",
        x: [
          "Até o início dos anos 1980, produzir petróleo no mar significava apoiar a plataforma no fundo e mandar mergulhadores instalar os equipamentos. Os dois métodos tinham um limite, por volta de 300 a 400 m.",
          "**Setembro de 1984**: na borda externa de Campos, a Petrobras descobre **Albacora**, um campo gigante que vai de 250 m a mais de 1.000 m de lâmina d'água. O petróleo existia, mas parte dele estava fora do alcance de qualquer técnica disponível.",
          "**1986**: a Arábia Saudita abre as torneiras para recuperar mercado e o barril cai para cerca de US$ 10 (**contrachoque**). Para o Brasil, a conta de importação diminui. Para o etanol, o efeito é o oposto: com gasolina barata, o álcool deixa de compensar, o governo corta incentivos e, em 1989, falta álcool nos postos. A confiança no carro a álcool desaba."
        ],
        o: "no gráfico, o barril despenca em 1986 justamente quando o Brasil descobre reservas gigantes no mar profundo. Com petróleo barato, desenvolver esses campos ficaria ainda mais difícil de justificar.",
        hl: { b: ["Campos"], f: ["Albacora"] },
        ch: { m: "", r: [1980, 1995], a: [[1984, "Albacora"], [1986, "contrachoque"]] }
      },
      {
        y: 1985,
        v: [-40.1, -22.4, 5.8],
        t: "Marlim e engenharia submarina própria",
        x: [
          "**Fevereiro de 1985**: o poço 1-RJS-219 revela **Marlim**, entre 600 m e 1.000 m de profundidade, seguido por **Marlim Sul** e **Marlim Leste** (1987). Era a maior descoberta do país até então.",
          "Nenhuma petroleira produzia nessa profundidade, porque nenhuma precisava: os campos do Golfo do México e do Mar do Norte ainda estavam em águas mais rasas. Em **1986**, o CENPES, centro de pesquisa da Petrobras, lança o **PROCAP**, que desenvolve com fornecedores **árvores de natal molhadas**, **linhas flexíveis** e o uso de navios adaptados como plataformas, os **FPSOs**.",
          "O resultado foi uma vantagem técnica que a Petrobras manteve por décadas. Marlim começa a produzir em 1991, e a empresa recebe em 1992 o principal prêmio da indústria offshore, o da OTC, que voltaria a ganhar em 2001 por Marlim e Roncador."
        ],
        o: "no gráfico de bacias, depois da fase de desenvolvimento (1985–1991), Marlim praticamente dobra a produção brasileira nos anos 1990 (de ≈ 650 para 1.275 mil barris por dia em 2000).",
        hl: { b: ["Campos"], f: ["Marlim", "Marlim Sul", "Marlim Leste", "Albacora"] },
        ch: { m: "b", f: "o", r: [1984, 2000], b: [1991, 2000], a: [[1985, "descoberta"], [1991, "Marlim produz"]], k: "Campos", big: 1 }
      },
      {
        y: 1986,
        v: [-65.3, -4.85, 4.8],
        t: "Urucu: óleo e gás na Amazônia",
        x: [
          "Mesmo depois do Relatório Link, a Petrobras não abandonou a Amazônia. A persistência deu resultado em **outubro de 1986**, em Coari (AM), na **Bacia do Solimões**: **Urucu**, a maior reserva terrestre de petróleo leve e gás natural do Brasil.",
          "O problema era tirar a produção do meio da floresta, a centenas de quilômetros de qualquer cidade. O óleo segue por duto até o rio Solimões e de balsa até a refinaria de Manaus (**REMAN**). O gás não tinha como sair: a maior parte era **reinjetada** no reservatório.",
          "Só em **2009**, com o gasoduto **Urucu–Coari–Manaus**, esse gás passa a gerar eletricidade em Manaus, que até então dependia de usinas a óleo, caras e poluentes."
        ],
        o: "Urucu é um ponto isolado no interior da Amazônia, longe de toda a malha de dutos da costa. Compare a distância até Manaus com a dos campos de Campos até o Rio.",
        hl: { b: ["Solimões"], f: ["Urucu (Rio Urucu / Leste)"], h: ["REMAN (Manaus, AM)"] }
      },
      {
        y: 1994,
        p: "a",
        v: [-42.6, -23.5, 4.6],
        t: "Campos em produção e gás em Santos",
        x: [
          "Descobrir era a primeira etapa; produzir levava anos de engenharia. Entre **1987** e **1994**, os gigantes de águas profundas entram em operação: **Albacora** (1987) e **Marlim** (1991). O mar passa a responder pela maior parte do petróleo brasileiro. **Barracuda / Caratinga** só entraria em 1997.",
          "**1992–1993**: na **Bacia de Santos**, começa a produção de gás de **Merluza**, descoberto num contrato de risco de 1979. É a primeira produção comercial da bacia que, 15 anos depois, revelaria o Pré-Sal.",
          "Com mais óleo nacional, a conta de importação cai, mas cada novo campo exigia investimentos maiores. Em meados dos anos 1990, isso esbarra na crise fiscal do Estado, tema da parada seguinte."
        ],
        o: "no mapa, a produção marítima concentra-se em Campos, enquanto Santos aparece com um único campo de gás.",
        hl: { b: ["Campos", "Santos"], f: ["Marlim", "Albacora", "Merluza"] },
        ch: { m: "b", f: "o", r: [1985, 1998], k: "Campos" }
      },
      {
        y: 1995,
        v: [-47.9, -15.8, 4.2],
        t: "Quebra do monopólio (EC nº 9)",
        x: [
          "Em meados dos anos 1990, o governo Fernando Henrique Cardoso enfrentava dívida alta e controlava a inflação com o Plano Real. Investir sozinho em campos que custavam bilhões competia com saúde, educação e com o próprio ajuste fiscal. No mundo, vários países abriam seus setores de energia.",
          "**9 de novembro de 1995**: a **Emenda Constitucional nº 9** flexibiliza o monopólio de 1953. O **subsolo** continua sendo da União, mas a pesquisa, a lavra, o refino e o transporte podem ser contratados com empresas privadas e estrangeiras. Para aprovar a emenda no Senado, o presidente enviou uma carta comprometendo-se a não privatizar a Petrobras.",
          "A emenda só abriu a possibilidade. As regras de como contratar, cobrar e fiscalizar vieram dois anos depois, com a Lei do Petróleo."
        ],
        o: "no gráfico, a produção caminha para 1 milhão de barris por dia quando acabam as quatro décadas de exclusividade da Petrobras.",
        hl: { m: [[-47.88, -15.79, "Brasília (Congresso · EC nº 9, 1995)"]] },
        ch: { m: "", r: [1985, 2000], b: [1995, 1997], a: [[1995, "EC nº 9"]] }
      },
      {
        y: 1996,
        v: [-39.9, -21.9, 5.8],
        t: "Roncador chega às águas ultraprofundas",
        x: [
          "**Outubro de 1996**: a Petrobras descobre **Roncador**, entre 1.500 m e 1.900 m de lâmina d'água no norte de Campos. A partir de ≈ 1.500 m, fala-se em **águas ultraprofundas**.",
          "Cada metro a mais de profundidade exige plataformas maiores, linhas mais resistentes e poços mais caros. Roncador mostrou que as reservas continuavam a crescer na direção do oceano, e o custo também.",
          "Essa conta reforçou o argumento da abertura: dividir o risco e o investimento com outras empresas. Em Roncador seria instalada a P-36, cujo naufrágio em 2001 mostraria o custo de operar nesse limite."
        ],
        o: "Roncador ocupa a borda mais profunda de Campos. Compare sua distância da costa com a de Garoupa (1974).",
        hl: { b: ["Campos"], f: ["Roncador", "Marlim"] },
        ch: { m: "b", f: "o", r: [1988, 2002], k: "Campos" }
      }
    ]
  },

  {
    id: "c5",
    t: "Abertura, gás boliviano e autossuficiência",
    sub: "1997–2006 · Lei do Petróleo, GASBOL e plataforma P-50",
    ideia: "A Lei do Petróleo cria regras para que outras empresas invistam ao lado da Petrobras; o gás da Bolívia entra na indústria e mostra o risco de depender de um só fornecedor; e em 2006 o país passa a produzir tanto petróleo quanto consome, mas não o tipo de petróleo que suas refinarias precisam.",
    L: { p: "a", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lBas", "lFlow"] },
    s: [
      {
        y: 1997,
        v: [-43.2, -22.9, 4.4],
        t: "Lei do Petróleo, ANP e concessões",
        x: [
          "Para atrair investimento privado era preciso dizer quem decide, quem fiscaliza e quanto se paga. **6 de agosto de 1997**: a **Lei nº 9.478 (Lei do Petróleo)** cria o **CNPE**, que define a política, e a **ANP**, que regula, fiscaliza e organiza leilões.",
          "No regime de **concessão**, a empresa que vence o leilão assume o risco e, se achar petróleo, ele é dela. Em troca, paga **royalties** (em geral 10% do valor produzido) e, nos campos muito grandes, **participação especial**. Na “Rodada Zero” (1998), a Petrobras fica com os campos que já operava; os leilões abertos começam em 1999.",
          "A arrecadação dispara, e cidades como **Macaé** e **Campos dos Goytacazes** passam a ter orçamentos muito acima da média. A Petrobras se adapta à concorrência: cria a **Transpetro** (1998), lista ações em Nova York (2000) e passa a dividir blocos com Shell, Chevron, Statoil (hoje Equinor), Repsol e Galp."
        ],
        o: "no gráfico de empresas, a primeira operadora privada (Shell) só aparece em 2003. A abertura legal foi rápida; a produção privada demorou, porque um campo marítimo leva anos entre o leilão e o primeiro óleo.",
        hl: { b: ["Campos", "Santos", "Espírito Santo"] },
        hc: "petrobras",
        ch: { m: "e", f: "o", r: [1995, 2025], b: [1997, 2025], a: [[1997, "Lei do Petróleo"], [2003, "1ª privada (Shell)"]] }
      },
      {
        y: 1999,
        v: [-55.0, -23.6, 2.2],
        t: "GASBOL traz o gás da Bolívia",
        x: [
          "Nos anos 1990, o gás natural tinha participação muito pequena na energia consumida no Brasil. O país tinha pouco gás próprio, e quase todo ele saía junto com o petróleo no mar. A Bolívia, vizinha, tinha muito gás e pouco mercado.",
          "**Julho de 1999**: entra em operação o **GASBOL**, com ≈ 3.150 km entre Santa Cruz de la Sierra, Paulínia (SP) e Canoas (RS), operado no lado brasileiro pela **TBG**, com capacidade de ≈ 30 milhões de m³ por dia. O contrato era do tipo ***take-or-pay***: a Petrobras pagava por um volume mínimo mesmo que não o usasse, o que a obrigou a criar mercado rapidamente.",
          "O mercado veio da indústria paulista e sulista e, depois do **racionamento de eletricidade de 2001**, das usinas termelétricas, que dão segurança ao sistema quando falta chuva nos reservatórios das hidrelétricas. O Brasil passa a depender de um único fornecedor estrangeiro de gás. Isso volta em 2006."
        ],
        o: "no gráfico de comércio, o GASBOL inaugura a importação de gás em larga escala. Até 2009, todo o gás importado vinha por esse duto.",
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
          "Em 2000, a Petrobras teve dois grandes vazamentos: na **Baía de Guanabara** (janeiro, ≈ 1,3 milhão de litros) e no oleoduto da refinaria de **Araucária** (PR, julho, ≈ 4 milhões de litros). Em março de 2000 lançou o programa de segurança **PEGASO**, mas o pior acidente ainda viria.",
          "**15 de março de 2001**: explosões numa coluna da **P-36**, então a maior plataforma semissubmersível de produção do mundo, em **Roncador**, matam 11 trabalhadores. A unidade afunda cinco dias depois.",
          "A sequência levou a Petrobras a investir bilhões em segurança operacional e ambiental, e a ANP a endurecer a fiscalização. O acidente também mostrou o risco de concentrar muita produção numa única unidade gigante."
        ],
        o: "no gráfico, a perda da P-36 interrompe por algum tempo o crescimento de Roncador em 2001.",
        hl: { f: ["Roncador"], b: ["Campos"] },
        ch: { m: "", r: [1997, 2007], a: [[2001, "naufrágio P-36"]] }
      },
      {
        y: 2002,
        v: [-40.0, -21.3, 5.6],
        t: "Espírito Santo, privadas e carro flex",
        x: [
          "**2001–2004**: a descoberta de **Jubarte** abre o **Parque das Baleias**, no trecho capixaba de Campos, e **Golfinho** avança no Espírito Santo. Campos achados antes pela Petrobras passam a ser desenvolvidos por estrangeiras: **Frade** (Chevron), Parque das Conchas (Shell) e **Peregrino** (Statoil). É o efeito prático da abertura de 1997.",
          "Em terra, o etanol ainda sofria com a falta de 1989: ninguém queria comprar um carro que podia ficar sem combustível. Em **2003** as montadoras lançam o motor **flex fuel**, que aceita gasolina, álcool ou qualquer mistura dos dois.",
          "Com o flex, o motorista escolhe na bomba conforme o preço, e o risco de ficar sem combustível deixa de existir. Em poucos anos, a maioria dos carros novos passa a ser flex, e o etanol volta a crescer sem subsídio direto ao veículo."
        ],
        o: "a mancha de campos marítimos avança do Rio de Janeiro para a costa do Espírito Santo.",
        hl: { b: ["Campos", "Espírito Santo"], f: ["Jubarte (Parque das Baleias)", "Frade", "Golfinho", "Peregrino"] }
      },
      {
        y: 2006,
        v: [-61.0, -18.5, 4.0],
        t: "Crise na Bolívia e aposta no GNL",
        x: [
          "Na Bolívia, a disputa sobre quem lucrava com o gás derrubou dois presidentes entre 2003 e 2005 e levou ao poder Evo Morales, que prometia recuperar os hidrocarbonetos para o Estado.",
          "**1º de maio de 2006**: Morales decreta a nacionalização do setor, e soldados ocupam campos de gás, inclusive os operados pela Petrobras. A estatal aceita pagar mais pelo gás do GASBOL e, em 2007, vende ao Estado boliviano por US$ 112 milhões as duas refinarias que havia comprado em 1999 (Cochabamba e Santa Cruz).",
          "A lição foi a do risco de um único fornecedor. O Brasil passa a contratar navios que transformam **GNL** de volta em gás (**regaseificação**), o que permite comprar de qualquer país, e acelera o gasoduto **GASENE**, que levaria gás do Sudeste ao Nordeste."
        ],
        o: "no gráfico de comércio, a Bolívia responde por 100% do gás importado até a chegada do GNL, em 2009.",
        hl: { c: ["Bolívia"], p: ["GASBOL (Bolívia–Brasil)", "GASENE (Cacimbas–Catu)"] },
        ch: { m: "t", f: "g", r: [1999, 2012], a: [[2006, "nacionalização Bolívia"]] }
      },
      {
        y: 2006,
        v: [-39.8, -22.1, 5.6],
        t: "P-50: autossuficiência em óleo bruto",
        x: [
          "**21 de abril de 2006**: a entrada do FPSO **P-50** em **Albacora Leste** leva a produção a ≈ 1.800 mil barris por dia, o mesmo volume que o país consumia. O governo anuncia a **autossuficiência**.",
          "A palavra vale para o volume, não para o tipo de petróleo. O óleo de Campos é em grande parte **pesado**, e as refinarias construídas entre os anos 1950 e 1970 foram feitas para o óleo **leve** importado. Por isso o Brasil continua importando óleo leve e diesel, e exporta parte do óleo pesado.",
          "A autossuficiência também não se manteve: com o consumo crescendo, o saldo voltou a ficar negativo em alguns anos (como 2014), até que o Pré-Sal, mais leve e muito mais volumoso, tornasse o Brasil exportador de forma estável. A falta de diesel, por falta de capacidade de refino, continua até hoje."
        ],
        o: "no gráfico de comércio, a linha tracejada de saldo líquido (exportação − importação) cruza o zero em 2006–2007, quando a exportação (≈ 370 → 420 mil barris por dia) iguala e supera a importação (≈ 395 → 412 mil). Veja como ela oscila nos anos seguintes.",
        hl: { f: ["Albacora Leste", "Marlim", "Roncador"], b: ["Campos"] },
        ch: { m: "t", f: "o", r: [1995, 2016], b: [2006, 2007], a: [[2006, "P-50 (autossuficiência)"]], net: 1, big: 1 }
      }
    ]
  },

  {
    id: "c6",
    t: "Descoberta e partilha do Pré-Sal",
    sub: "2006–2014 · Tupi, Cessão Onerosa (Búzios), partilha e royalties",
    ideia: "Sob uma camada de sal de até dois quilômetros, estavam reservatórios gigantes de óleo leve. Como o risco de não achar nada era baixo, o governo concluiu que o Estado devia ficar com uma parte maior da renda, e mudou as regras.",
    L: { p: "a", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lBas", "lPresal", "lLng", "lFlow"] },
    s: [
      {
        y: 2007,
        v: [-42.8, -25.4, 5.3],
        t: "Tupi revela o Pré-Sal em Santos",
        x: [
          "Há ≈ 120 milhões de anos, a América do Sul e a África começaram a se separar. Nos lagos que se formaram na fenda, acumularam-se rochas carbonáticas e matéria orgânica. Depois o mar invadiu a região, evaporou repetidas vezes e deixou uma camada de **sal** de até 2 km, que funcionou como tampa e impediu o óleo de escapar.",
          "Perfurar sal é difícil e caro: ele se deforma e tende a fechar o poço. A Petrobras arriscou, e em **2006** o consórcio Petrobras (65%), **BG** (25%, hoje Shell) e **Galp** (10%) encontrou óleo leve em **Tupi**, a quase 300 km da costa e mais de 5.000 m abaixo do nível do mar. O anúncio, em **novembro de 2007**, estimou 5 a 8 bilhões de barris recuperáveis.",
          "O efeito foi imediato: em 8 de novembro de 2007, o CNPE retira 41 blocos da área do Pré-Sal do leilão marcado para aquele mês, e começa o debate sobre um novo modelo de contrato. (O campo chamou-se **Lula** entre 2010 e 2020.)"
        ],
        o: "no gráfico de bacias, Santos começa em Tupi a subida que vai tirar de Campos a liderança e torná-la a maior região produtora do Atlântico Sul.",
        hl: { b: ["Santos"], f: ["Tupi (Lula)", "Sapinhoá"] },
        hc: "galp",
        ch: { m: "b", f: "o", r: [2005, 2022], b: [2010, 2022], a: [[2007, "Tupi / Pré-Sal"]], k: "Santos" }
      },
      {
        y: 2010,
        v: [-46.0, -14.0, 3.3],
        t: "Primeiros terminais de GNL e malha unificada",
        x: [
          "A crise boliviana e os anos de seca nas hidrelétricas mostravam a mesma coisa: o país precisava de gás que pudesse chegar rápido, de mais de uma origem.",
          "**2009**: entram em operação os terminais flutuantes de regaseificação de **Pecém (CE)** e **Baía de Guanabara (RJ)**. Navios com gás liquefeito atracam, o gás volta ao estado gasoso e entra na rede. No mesmo ano fica pronto o gasoduto **Urucu–Coari–Manaus**. Em **2010**, o **GASENE** (≈ 1.387 km) liga pela primeira vez as redes de gás do Sudeste e do Nordeste.",
          "O GNL deu flexibilidade, mas a preço variável: o país passa a disputar cargas com Ásia e Europa e, em anos secos, paga caro por elas."
        ],
        o: "no gráfico de comércio de gás, além da Bolívia aparecem Catar, Trinidad e Tobago, Nigéria e EUA. No mapa, os terminais de GNL ficam na costa, perto das termelétricas.",
        hl: { p: ["Urucu–Coari–Manaus", "GASENE (Cacimbas–Catu)"], l: ["GNL Baía de Guanabara (RJ)", "GNL Pecém (CE)"], f: ["Urucu (Rio Urucu / Leste)", "Manati"] },
        ch: { m: "t", f: "g", r: [2005, 2016], b: [2009, 2015], a: [[2009, "GNL / Urucu"], [2010, "GASENE"]] }
      },
      {
        y: 2010,
        v: [-42.5, -24.7, 5.3],
        t: "Cessão Onerosa, Búzios e capitalização",
        x: [
          "O Pré-Sal exigiria centenas de bilhões de dólares, e a Petrobras não tinha esse dinheiro. Vender ações a investidores privados diluiria o controle do Estado. Em **maio de 2010**, um poço perfurado pela ANP revela o gigante de **Franco** (hoje **Búzios**), e o governo monta uma operação para resolver os dois problemas ao mesmo tempo.",
          "**Setembro de 2010**: a União cede à Petrobras, sem leilão, o direito de produzir até 5 bilhões de barris em áreas do Pré-Sal, a **Cessão Onerosa** (**Búzios**, **Atapu**, **Sépia**, **Itapu** e outras), por R$ 74,8 bilhões (≈ US$ 42,5 bilhões). Na mesma semana, a Petrobras emite ações: a União as compra com títulos do Tesouro, e a Petrobras usa esses mesmos títulos para pagar a cessão. Com os investidores privados, a oferta soma ≈ **US$ 70 bilhões**, a maior da história até então, e a fatia do Estado na empresa aumenta.",
          "Em 2009, um empréstimo de US$ 10 bilhões do Banco de Desenvolvimento da **China**, pago com petróleo, abre o canal que faria da China o principal comprador do óleo brasileiro. Mais tarde se verificou que as áreas da Cessão Onerosa tinham muito mais do que 5 bilhões de barris. Esse **excedente** foi leiloado em 2019."
        ],
        o: "no gráfico de comércio, a China ultrapassa os EUA em 2010 como principal destino do petróleo brasileiro.",
        hl: { b: ["Santos"], f: ["Búzios", "Atapu", "Sépia", "Itapu"], c: ["China"] },
        ch: { m: "t", f: "o", r: [2007, 2016], k: "China", a: [[2010, "Cessão Onerosa / Búzios"]] },
        tr: 1
      },
      {
        y: 2010,
        v: [-42.2, -24.5, 5.2],
        t: "Regime de partilha e Fundo Social",
        x: [
          "Na **concessão**, a empresa assume o risco de não achar nada e, por isso, fica com o petróleo. No **Polígono do Pré-Sal**, quase todo poço achava óleo. O governo entendeu que, com risco tão baixo, o Estado podia ficar com uma parcela maior.",
          "**Dezembro de 2010**: a **Lei nº 12.351** cria a **Partilha de Produção** para as áreas ainda não leiloadas. A empresa recupera em petróleo o que gastou (**óleo-custo**), e o restante (**óleo-lucro**) é dividido com a União. Ganha o leilão quem oferece a maior fatia à União. A **PPSA** (instalada em 2013) representa a União nos contratos e vende o óleo dela. A Petrobras passa a ser **operadora obrigatória** de todos os blocos, com pelo menos 30%.",
          "A lei cria também o **Fundo Social**, inspirado no da Noruega, para aplicar parte da renda em educação e saúde e evitar que uma receita instável desorganize a economia. A obrigação de a Petrobras operar tudo vai pesar quando a empresa entrar em crise, em 2014."
        ],
        o: "três regimes convivem em Santos: Concessão (Tupi), Cessão Onerosa (Búzios) e Partilha (Mero). Depois dos leilões do excedente (2019–2021), regimes diferentes passam a conviver dentro do mesmo campo, como em Búzios, Atapu e Sépia.",
        hl: { b: ["Santos", "Campos"], f: ["Búzios", "Tupi (Lula)", "Mero (Libra)"] },
        hc: "petrobras"
      },
      {
        y: 2011,
        v: [-44.0, -24.0, 5.0],
        t: "Rota 1 e reinjeção do gás",
        x: [
          "O óleo do Pré-Sal sai do poço com muito gás e, em alguns campos, com muito **CO₂**. Esse gás está a quase 300 km da costa, e no começo não havia dutos para trazê-lo.",
          "**2011**: entram em operação o campo de **Mexilhão** e o gasoduto submarino **Rota 1**, que leva a Caraguatatuba (SP) o gás de Tupi e Sapinhoá. Ainda assim, cerca de metade do gás passa a ser **reinjetada** nos reservatórios. A reinjeção mantém a pressão e aumenta o óleo extraído, e é também a forma de devolver o CO₂ ao subsolo em vez de soltá-lo no ar.",
          "O resultado é um paradoxo que dura até hoje: o país reinjeta grande parte do gás que produz enquanto importa GNL. Ampliar o escoamento é o tema das Rotas 2 (2016) e 3 (2024)."
        ],
        o: "no gráfico de bacias em gás, a oferta líquida de Santos sobe com a Rota 1, mas fica bem abaixo da produção bruta por causa da reinjeção.",
        hl: { p: ["Rota 1 (Pré-Sal–Caraguatatuba)", "Gasoduto Mexilhão"], f: ["Mexilhão", "Tupi (Lula)", "Sapinhoá"] },
        ch: { m: "b", f: "g", r: [2009, 2018], k: "Santos" }
      },
      {
        y: 2012,
        v: [-43.0, -22.6, 4.4],
        t: "A disputa dos royalties",
        x: [
          "Com o Pré-Sal, os royalties prometiam crescer muito. Pela regra de 1997, a maior parte ia para os estados e municípios **“produtores”**, definidos pela posição em frente aos campos no mar, sobretudo o Rio de Janeiro e o Espírito Santo. Os demais estados queriam dividir esse dinheiro.",
          "**30 de novembro de 2012**: a **Lei nº 12.734** aumenta a fatia dos **não produtores**. A presidente Dilma Rousseff veta a aplicação aos contratos já assinados; em **7 de março de 2013** o Congresso derruba o veto e, em 18 de março, a ministra **Cármen Lúcia**, do STF, suspende a nova divisão a pedido do Rio de Janeiro.",
          "O julgamento do mérito só começou em maio de 2026 e, após pedido de vista, seguia sem decisão no fim do ano. Enquanto isso vale a divisão antiga, mais favorável aos produtores. O petróleo no mar divide não apenas empresas e governo, mas também os estados entre si."
        ],
        o: "no mapa, as bacias de Campos e Santos ficam em frente ao Espírito Santo, ao Rio e a São Paulo. É essa vizinhança que define quem recebe como “produtor”.",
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
          "**21 de outubro de 2013**: o primeiro leilão de partilha oferece **Libra** (hoje campo de **Mero**), um dos maiores blocos do Pré-Sal. Houve um único consórcio: Petrobras (40%), **Shell** (20%), **TotalEnergies** (20%), **CNOOC** (10%) e **CNPC** (10%), que ofereceu à União o mínimo exigido, 41,65% do óleo-lucro.",
          "A falta de disputa refletia as regras: a Petrobras seria operadora de qualquer forma, o bônus de assinatura era alto (R$ 15 bilhões) e o modelo era novo. A presença de duas estatais chinesas confirma o interesse da China pelo óleo brasileiro.",
          "No mesmo ano, no Maranhão, **Gavião Real** inaugura a produção na **Bacia do Parnaíba**. Sem gasodutos na região para levar o gás a clientes, a **Eneva** construiu termelétricas ao lado dos poços e vende eletricidade em vez de gás, o modelo *reservoir-to-wire*."
        ],
        o: "Mero reúne estatais chinesas e grandes petroleiras europeias no Pré-Sal, enquanto no Parnaíba surge um polo de gás longe de qualquer duto.",
        hl: { f: ["Mero (Libra)", "Parque dos Gaviões (Gavião Real)"], b: ["Santos", "Parnaíba"], c: ["China", "França", "Reino Unido"] },
        hc: "eneva"
      }
    ]
  },

  {
    id: "c7",
    t: "Crise, venda de ativos e novos atores",
    sub: "2014–2022 · Lava Jato, desinvestimentos, majors e independentes",
    ideia: "Entre 2014 e 2016, a Petrobras perde dinheiro em três frentes ao mesmo tempo: preços de combustível controlados, corrupção em obras e queda do barril. Para pagar a dívida, vende dutos, refinarias e campos, e o setor passa a ter muitos donos.",
    L: { p: "a", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lBas", "lPresal", "lLng", "lFlow"] },
    s: [
      {
        y: 2014,
        v: [-43.2, -22.9, 4.6],
        t: "Lava Jato e queda do barril",
        x: [
          "Entre 2007 e 2014 a Petrobras investiu como nunca: Pré-Sal, novas refinarias (**RNEST**, **Comperj**), navios e sondas encomendados no Brasil. Ao mesmo tempo, o governo segurou o preço da gasolina e do diesel abaixo do internacional para conter a inflação, e a empresa importava caro para vender barato.",
          "**Março de 2014**: a **Operação Lava Jato** revela um cartel de empreiteiras e o pagamento de propina em grandes obras da empresa. A Petrobras reconhece perdas bilionárias com corrupção e com projetos que não se pagariam.",
          "**2014–2016**: o *shale* americano aumenta a oferta mundial, a OPEP decide em novembro de 2014 não cortar a produção, e o Brent cai de mais de US$ 100 para ≈ US$ 27 em janeiro de 2016. Com receita menor e a dívida em dólar inflada pelo câmbio (≈ US$ 127 bilhões em 2015), a Petrobras passa a ser apontada como a petroleira mais endividada do mundo."
        ],
        o: "no gráfico, o Brent desaba em 2014–2016, mas a produção física continua subindo. Os poços do Pré-Sal eram produtivos o bastante para continuar operando mesmo com o barril barato.",
        hl: { h: ["RNEST (Ipojuca/Suape, PE)", "Complexo Boaventura / Itaboraí (RJ)"] },
        ch: { m: "", r: [2010, 2020], b: [2014, 2016], a: [[2014, "Lava Jato e queda do Brent"]], big: 1 }
      },
      {
        y: 2016,
        v: [-42.5, -24.8, 5.2],
        t: "Fim da operação única e paridade de preços",
        x: [
          "Em crise, a Petrobras não tinha como ser operadora de todos os blocos da partilha. Sem ela, os leilões do Pré-Sal ficavam parados.",
          "**Novembro de 2016**: a **Lei nº 13.365** acaba com a operação obrigatória. A Petrobras mantém o **direito de preferência**: escolhe antes de cada leilão em quais blocos quer ser operadora com 30%. Em **outubro**, a empresa adota o **PPI (Preço de Paridade de Importação)**: o preço nas refinarias passa a acompanhar o que custaria importar o combustível, somando Brent, câmbio e frete.",
          "O PPI acabou com as perdas da Petrobras e permitiu que outras empresas importassem combustível, mas transferiu as oscilações do mercado mundial para o consumidor. Em **maio de 2018**, com reajustes quase diários do diesel, os caminhoneiros fazem uma greve que para o país por cerca de dez dias."
        ],
        o: "no gráfico, a recuperação do Brent depois de 2016 passa a chegar diretamente à bomba via PPI.",
        hl: { b: ["Santos"] },
        ch: { m: "", r: [2012, 2022], a: [[2016, "Lei 13.365 / PPI"]] }
      },
      {
        y: 2017,
        v: [-41.0, -14.5, 3.9],
        t: "Venda dos gasodutos e Rota 2",
        x: [
          "Há dois tipos de gasoduto nesta parada. O de **escoamento** (como as **Rotas**) traz o gás bruto das plataformas até a costa, onde ele é tratado. O de **transporte** leva o gás já tratado, por terra, até as distribuidoras e os grandes consumidores.",
          "**Transporte à venda (2016–2019)**: para reduzir a dívida, a Petrobras vende suas duas transportadoras. A **NTS** (em azul) reúne a rede de Rio, São Paulo e Minas, como o GASCAR, e vai para a Brookfield e a Itaúsa em 2017. A **TAG** (em roxo) reúne a rede de Macaé (RJ) ao Ceará, com o GASENE, além do duto Urucu–Manaus, e vai para a Engie e o fundo CDPQ em 2019.",
          "A venda tinha também um efeito sobre a concorrência: enquanto a Petrobras fosse dona dos dutos, era ela quem decidia quem podia usá-los.",
          "**Escoamento em expansão (2016)**: a **Rota 2** (em laranja, ≈ 400 km) começa a levar o gás do Pré-Sal de Santos até Cabiúnas, em Macaé."
        ],
        o: "o transporte em terra passa a ser privado, com a NTS no Sudeste e a TAG do norte do Rio até o Ceará. A Rota 2, de escoamento, segue com a Petrobras e seus sócios.",
        hl: { p: ["Rota 2 (Pré-Sal–Cabiúnas)", "GASCAR (Campinas–Rio)", "GASBEL (Rio–Belo Horizonte)", "GASPAL (Volta Redonda–SP)", "GASDUC (Cabiúnas–REDUC)", "GASAN (Cubatão–São Bernardo)", "GASPAJ (Paulínia–Jacutinga)", "GASENE (Cacimbas–Catu)", "GASCAV (Cabiúnas–Vitória)", "Nordestão (Guamaré–Cabo)", "GASFOR (Guamaré–Pecém)", "GASEB / GASALP (Sergipe–PE)"], h: ["Terminal de Cabiúnas (Macaé, RJ)"], pk: { "Rota 2 (Pré-Sal–Cabiúnas)": ["#c2410c", "Rota 2 · escoamento"], "GASCAR (Campinas–Rio)": ["#1463c4", "GASCAR · NTS"], "GASBEL (Rio–Belo Horizonte)": ["#1463c4", ""], "GASPAL (Volta Redonda–SP)": ["#1463c4", ""], "GASDUC (Cabiúnas–REDUC)": ["#1463c4", ""], "GASAN (Cubatão–São Bernardo)": ["#1463c4", ""], "GASPAJ (Paulínia–Jacutinga)": ["#1463c4", ""], "GASENE (Cacimbas–Catu)": ["#7b2d8e", "GASENE · TAG"], "GASCAV (Cabiúnas–Vitória)": ["#7b2d8e", ""], "Nordestão (Guamaré–Cabo)": ["#7b2d8e", "Nordestão · TAG"], "GASFOR (Guamaré–Pecém)": ["#7b2d8e", ""], "GASEB / GASALP (Sergipe–PE)": ["#7b2d8e", ""] } }
      },
      {
        y: 2019,
        v: [-42.5, -24.6, 5.2],
        t: "Megaleilão de Búzios e avanço estrangeiro",
        x: [
          "A Cessão Onerosa de 2010 dava à Petrobras 5 bilhões de barris, mas as áreas tinham muito mais. Para leiloar o **excedente**, União e Petrobras precisaram antes rever o contrato de 2010, o que levou anos.",
          "**Novembro de 2019**: no leilão, **Búzios**, em produção desde abril de 2018, sai por um bônus recorde de R$ 68,2 bilhões para a Petrobras com as chinesas **CNOOC** e **CNPC**. As grandes petroleiras estrangeiras não fizeram oferta, e Sépia e Atapu ficaram sem comprador. Relançadas em 2021 com regras mais simples, atraíram TotalEnergies, Shell, Petronas e QatarEnergy.",
          "Enquanto isso, as estrangeiras cresciam por outros caminhos. A **Shell**, ao comprar o BG Group (2016), herda as fatias em Tupi e vira a maior parceira privada do país. A **Equinor** lidera **Bacalhau** (com ExxonMobil e Galp) e o projeto de gás **Raia (BM-C-33)** (com Repsol Sinopec e Petrobras)."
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
          "**O problema**: a Petrobras produzia, importava, transportava e vendia quase todo o gás do país. Sem acesso aos dutos e às unidades de tratamento, um concorrente mal conseguia chegar ao cliente. A lei de 2009 não mudou esse quadro, e o gás seguia caro para a indústria.",
          "**O momento**: o Pré-Sal aumentava a oferta, e em 2019 a Petrobras se comprometeu com o **Cade**, o órgão de defesa da concorrência, a abrir o mercado e sair do transporte.",
          "**A Nova Lei do Gás (Lei nº 14.134, abril de 2021)** buscava concorrência, investimento privado e preços menores. Para isso, um novo gasoduto passa a exigir só **autorização** da ANP, sem leilão de concessão. Quem transporta não pode produzir nem vender gás. E terceiros ganham direito de usar gasodutos de escoamento, unidades de tratamento e terminais de **GNL**, mediante pagamento ao dono.",
          "**Refino**: no mesmo ano de 2019, outro acordo com o Cade obrigou a Petrobras a vender oito refinarias. Só três foram vendidas: **RLAM / Mataripe** (BA, para a Acelen/Mubadala, 2021), **REMAN** (AM, para o Grupo Atem, 2022) e a usina de xisto SIX (PR). Em 2023 o governo suspendeu as vendas, e em 2024 o Cade dispensou a empresa das demais."
        ],
        o: "a lei abre a porta, mas a concorrência chega aos poucos. No mapa, os terminais privados de GNL de Sergipe e do Açu já dão ao país outras fontes de gás, fora da Petrobras.",
        hl: { h: ["RLAM / Mataripe (BA)", "REMAN (Manaus, AM)"], l: ["GNL Porto de Sergipe (SE)", "GNL Porto do Açu (RJ)"] },
        ch: { m: "", f: "g", r: [2016, 2024], a: [[2021, "Nova Lei do Gás"]] }
      },
      {
        y: 2022,
        v: [-40.2, -22.2, 5.4],
        t: "Independentes revitalizam campos maduros",
        x: [
          "Um campo **maduro** já passou do pico e produz cada vez menos. Para a Petrobras, cada dólar rendia mais no Pré-Sal; manter campos antigos, com custo alto por barril, deixou de valer a pena.",
          "Para empresas menores, a conta é outra: com estrutura enxuta e foco em poucos campos, elas investem em novos poços, manutenção e **recuperação secundária** e freiam a queda. Em Campos, a **PRIO** reúne **Polvo / Tubarão Martelo**, **Frade**, **Albacora Leste** (2023) e **Peregrino** (2024–2025).",
          "**3R Petroleum** e **Enauta**, unidas na **Brava Energia** em 2024, assumem polos em Potiguar, Recôncavo, Espírito Santo e **Papa-Terra**; a **Karoon** opera Baúna (Santos) e a **Eneva** desenvolve **Azulão** (AM). Isso mantém empregos e royalties em regiões que dependiam da Petrobras."
        ],
        o: "no gráfico de empresas, operadoras independentes brasileiras passam a responder por uma parte crescente da produção das bacias maduras.",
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
    ideia: "Com o Pré-Sal, o Brasil vira um grande exportador de petróleo bruto, mas continua importando diesel. As decisões agora são sobre para quem vender, como aproveitar o gás e onde procurar o petróleo que substituirá o Pré-Sal quando ele começar a declinar.",
    L: { p: "a", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lBas", "lLng", "lFlow", "lSea"] },
    s: [
      {
        y: 2023,
        v: [-35.0, 5.0, 1.4],
        t: "Óleo para a China e diesel da Rússia",
        x: [
          "O óleo do Pré-Sal tem pouco enxofre, o tipo que as refinarias chinesas procuram. A **China** passa a absorver quase metade das exportações brasileiras de petróleo bruto.",
          "Ao mesmo tempo, o Brasil importa cerca de um quarto do diesel que consome, porque suas refinarias não dão conta. Quando a União Europeia proíbe a compra de derivados russos (fevereiro de 2023), a Rússia passa a vender **diesel** com desconto a outros mercados. Ela fornece metade do diesel importado pelo Brasil em 2023 e ≈ 65% em 2024.",
          "**2023**: em maio, a Petrobras abandona o PPI e adota uma política própria, que acompanha o mercado internacional com reajustes menos frequentes. Em novembro, o Brasil é convidado para a Carta de Cooperação da **OPEP+**, que dá voz nas discussões sem obrigar a cortar produção (adesão aprovada pelo CNPE em fevereiro de 2025)."
        ],
        o: "no gráfico de comércio, dois movimentos ao mesmo tempo: superávit crescente de óleo bruto rumo à Ásia e entrada de diesel russo.",
        hl: { c: ["China", "Rússia", "Estados Unidos", "Países Baixos"], h: ["Porto do Açu (T-OIL, RJ)", "TEBAR (São Sebastião, SP)"], s: ["Diesel (Rússia / Báltico) → Brasil (2023+)"] },
        ch: { m: "t", f: "o", r: [2018, 2025], k: ["China", "Rússia"], a: [[2023, "diesel russo / fim PPI"]], big: 1 },
        tr: 1
      },
      {
        y: 2023,
        v: [-49.5, -20.0, 3.5],
        t: "Leilão de Pelotas no extremo sul",
        x: [
          "Antes de a América do Sul e a África se separarem, a costa do Rio Grande do Sul e a da **Namíbia** eram vizinhas. Em 2022, TotalEnergies e Shell anunciaram grandes descobertas na Namíbia, e as petroleiras passaram a procurar rochas parecidas do lado brasileiro.",
          "**Dezembro de 2023**: no 4º Ciclo da Oferta Permanente da ANP, 44 blocos da **Bacia de Pelotas** (RS/SC) são arrematados por **Petrobras**, **Shell**, **Chevron** e **CNOOC**.",
          "Ainda não se sabe se há petróleo comercial em Pelotas: os primeiros poços levam anos para ser perfurados. O leilão mostra que o setor já procura reservas para depois do Pré-Sal. A EPE prevê que a produção brasileira chegue ao pico por volta de 2030 e comece a cair em seguida."
        ],
        o: "Pelotas fica fora do eixo Campos–Santos. Afaste o mapa e olhe para leste: do outro lado do Atlântico está a costa da Namíbia, que se encaixava nesta margem.",
        hl: { b: ["Pelotas"], c: ["Namíbia"] }
      },
      {
        y: 2024,
        v: [-42.6, -23.1, 5.8],
        t: "Rota 3 amplia escoamento do gás",
        x: [
          "O gargalo do gás do Pré-Sal não era a falta de gás, e sim a falta de caminho até a costa e de unidades para tratá-lo (veja a Rota 1, de 2011).",
          "**Setembro–novembro de 2024**: entram em operação o gasoduto **Rota 3** (≈ 355 km, até 18 milhões de m³ por dia) e a unidade de processamento de gás natural (**UPGN**) do **Complexo de Energias Boaventura** (antigo Comperj, em Itaboraí, RJ). A UPGN começa com 10,5 milhões de m³ por dia e chega a 21 milhões em maio de 2025. O Comperj, parado desde a Lava Jato, ganha uma função.",
          "No mesmo ano estreiam os terminais privados de GNL **TRSP (Santos, SP)** e **GNL Barcarena (PA)**, este o primeiro na Amazônia Oriental. Mais gás nacional e mais portas de entrada para o importado são as condições para que a Nova Lei do Gás produza concorrência de fato."
        ],
        o: "a Rota 3 completa, com as Rotas 1 e 2, os três corredores submarinos que ligam a Bacia de Santos ao continente. Veja onde cada um chega à costa.",
        hl: { p: ["Rota 3 (Pré-Sal–Itaboraí)", "Rota 1 (Pré-Sal–Caraguatatuba)", "Rota 2 (Pré-Sal–Cabiúnas)"], h: ["Complexo Boaventura / Itaboraí (RJ)"], l: ["TRSP (Santos, SP)", "GNL Barcarena (PA)"] },
        ch: { m: "", f: "g", r: [2018, 2025], a: [[2024, "Rota 3 e Boaventura"]] }
      },
      {
        y: 2025,
        v: [-42.4, -24.6, 5.5],
        t: "Búzios lidera produção acima de 1 milhão bpd",
        x: [
          "Búzios tem reservatórios espessos e de rocha de ótima qualidade, e seus poços são os mais produtivos do país: o FPSO *Almirante Tamandaré* chegou a 225 mil barris por dia com apenas cinco poços ligados. A Petrobras instala ali uma série de plataformas parecidas entre si, o que encurta o prazo de construção.",
          "**Agosto–dezembro de 2025**: **Búzios** supera **Tupi** em agosto como maior campo produtor do Brasil (e maior de águas profundas do mundo), passa de **1 milhão de barris por dia** em outubro e recebe a **P-78** em dezembro. Também em **outubro**, a **Equinor** inicia **Bacalhau** (220 mil barris por dia de capacidade), o primeiro campo do Pré-Sal operado por uma estrangeira.",
          "O país bate recorde de exportação, mas a produção fica concentrada: poucos campos de uma única bacia sustentam a maior parte do petróleo nacional."
        ],
        o: "no gráfico de bacias, Búzios, Tupi e Mero sustentam a Bacia de Santos acima de 80% do petróleo extraído no Brasil.",
        hl: { b: ["Santos"], f: ["Búzios", "Tupi (Lula)", "Mero (Libra)", "Bacalhau"], c: ["China"] },
        ch: { m: "b", f: "o", r: [2015, 2025], k: "Santos", a: [[2025, "Búzios 1 Mbpd / Bacalhau"]], big: 1 }
      },
      {
        y: 2025,
        v: [-45.0, -10.0, 3.6],
        t: "Novos projetos de gás e conexão argentina",
        x: [
          "Desde 2006, o Brasil busca reduzir a dependência do gás boliviano. Agora é a própria Bolívia que tem menos para vender: seus campos estão em declínio e o país tem dificuldade para atender ao próprio consumo e aos contratos.",
          "**2025–2026**: avançam os dois maiores projetos de **gás não associado** (que sai sem petróleo e pode ser todo vendido) em águas ultraprofundas: **Raia (BM-C-33)**, em Campos (Equinor/Repsol Sinopec/Petrobras, até 16 milhões de m³ por dia), e **Sergipe Águas Profundas (SEAP)**, no Nordeste.",
          "Do sul vem outra opção: o gás de xisto de **Vaca Muerta**, na **Argentina**, começou em **2025** a chegar ao Brasil em pequenos volumes, pela rede boliviana e pelo **GASBOL**. Os dois países estudam como ampliar essa rota."
        ],
        o: "Raia, SEAP e o gás argentino podem substituir aos poucos o gás boliviano. Siga no mapa o caminho do GASBOL desde a Bolívia até São Paulo.",
        hl: { f: ["Raia (BM-C-33)", "Sergipe Águas Profundas (SEAP)"], p: ["Raia (BM-C-33–Cabiúnas)", "GASBOL (Bolívia–Brasil)"], c: ["Argentina", "Bolívia"] },
        hc: "equinor"
      },
      {
        y: 2026,
        v: [-49.4, 2.5, 5.0],
        t: "Poço Morpho abre a Foz do Amazonas",
        x: [
          "Do outro lado da fronteira, a Guiana descobriu em 2015 reservas que a transformaram em grande exportadora em menos de uma década, e o Suriname seguiu o mesmo caminho. As rochas continuam na direção da costa do Amapá, a **Margem Equatorial** brasileira.",
          "Perfurar ali era controverso: a região tem manguezais extensos, recifes e correntes fortes que dificultariam conter um vazamento. O Ibama negou a licença em maio de 2023 e só a concedeu em **20 de outubro de 2025**, com 28 condições, depois que a Petrobras montou uma base de resgate de fauna em Oiapoque e refez a simulação de emergência.",
          "**Agosto–outubro de 2026**: a Petrobras identifica três intervalos com petróleo de boa qualidade no poço pioneiro **Morpho (bloco FZA-M-59)**, a 2.886 m de lâmina d'água e ≈ 175 km do Amapá. Começa a fase de avaliação, que dirá se há volume comercial. Enquanto isso, em Santos, a **P-79** leva **Búzios** além de 1,1 milhão de barris diários."
        ],
        o: "o Poço Morpho fica na mesma faixa de margem que os campos da Guiana e do Suriname. Compare sua distância da costa e a profundidade da água com as de Garoupa (1974) e Tupi (2007).",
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
