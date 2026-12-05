/* capitulos.js — conteúdo do modo Estudar para o Atlas Geopolítico do Brasil (1858–2026).
   Cada capítulo usa o mesmo formato das trilhas (TRAILS, em data.js) e é tocado pelo mesmo motor:
     id, t (título), sub (período · resumo), ideia (ideia central, 1 frase), L (camadas), s (passos).
   Passo: y (ano), v [lon, lat, zoom], t (título), x (parágrafos, **negrito**), o (Observe no mapa),
     hl (destaques: f campos, p dutos, h nós, s rotas marítimas, l GNL, c países, b bacias, m marcadores [lon,lat,"nome"]),
     ch (gráfico: m modo "", "b" bacias, "e" empresas, "t" comércio, "w" mundo; f produto; r janela; b faixa; a anotações; k série em foco),
     hc (empresa em destaque).
*/
var CAPITULOS = [
  {
    id: "c1",
    t: "Antes da Petrobras",
    sub: "1858–1953 · concessões, CNP, Lobato e a campanha do monopólio",
    ideia: "Das concessões imperiais na Bahia à criação do CNP e da Petrobras: quase um século de buscas pontuais até o subsolo virar questão de soberania nacional.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lBas", "lExp"], exp: "all", city: "main", names: 1 },
    s: [
      {
        y: 1858,
        v: [-39.0, -13.9, 5.2],
        t: "Concessões imperiais em Camamu",
        x: [
          "**1858**: pelo Decreto nº 2.266, o Império concede a José de Barros Pimentel o direito de extrair **betume** às margens do rio Maraú, na Baía de Camamu (BA), visando produzir querosene iluminante.",
          "**1864**: o engenheiro inglês Thomas Denny Sargent obtém concessão em Camamu e Ilhéus. Sem capital nem técnica de perfuração profunda, os projetos do século XIX ficam restritos ao xisto e ao betume superficiais."
        ],
        o: "as primeiras tentativas ocorrem no litoral sul da Bahia, séculos antes da descoberta comercial de óleo na mesma costa.",
        hl: { m: [[-39.02, -13.94, "Camamu / Maraú (1858)"]] }
      },
      {
        y: 1897,
        v: [-48.2, -23.1, 5.2],
        t: "Bofete: a primeira perfuração profunda",
        x: [
          "**1892–1897**: o fazendeiro **Eugênio Ferreira de Camargo** importa uma sonda mecânica dos Estados Unidos e perfura em **Bofete** (SP), na Bacia do Paraná, atingindo ≈ 488 m — a primeira perfuração profunda em busca de petróleo no Brasil, que encontra apenas água sulfurosa e traços de óleo.",
          "**1907**: o governo federal cria o Serviço Geológico e Mineralógico do Brasil (SGMB) para mapear sistematicamente as bacias sedimentares do país."
        ],
        o: "o esforço privado migra para o interior de São Paulo, ainda sem escala financeira para vencer rochas basálticas espessas.",
        hl: { m: [[-48.26, -23.10, "Bofete (1892–1897)"]] }
      },
      {
        y: 1934,
        v: [-44.5, -16.5, 3.6],
        t: "Código de Minas e campanha de Monteiro Lobato",
        x: [
          "**1932–1936**: o escritor **Monteiro Lobato** funda a Companhia Petróleos do Brasil, perfura em São Paulo e em Riacho Doce (AL) e publica *O Escândalo do Petróleo* (1936), acusando o Estado e companhias estrangeiras de travarem a pesquisa nacional.",
          "**1934**: o **Código de Minas** separa a propriedade do solo da do **subsolo**, que passa ao domínio da União, abrindo caminho para o controle estatal."
        ],
        o: "o debate sobre o petróleo sai do campo técnico e entra no centro da política nacional.",
        hl: { m: [[-35.65, -9.58, "Riacho Doce (AL)"], [-47.65, -22.72, "Piracicaba / São Pedro (SP)"]] }
      },
      {
        y: 1938,
        v: [-43.2, -22.9, 5.0],
        t: "Criação do CNP e nacionalização do refino",
        x: [
          "**29 de abril de 1938**: Getúlio Vargas edita o Decreto-Lei nº 395, declarando de utilidade pública o abastecimento nacional de petróleo, nacionalizando a atividade de refino e criando o **Conselho Nacional do Petróleo (CNP)**.",
          "Sob a presidência do general Horta Barbosa, o CNP passa a concentrar o planejamento, as importações e as sondagens estatais."
        ],
        o: "a partir de 1938 o Estado assume o papel de condutor direto da pesquisa petrolífera.",
        hl: { m: [[-43.2, -22.9, "Rio de Janeiro (sede do CNP)"]] },
        hc: "cnp"
      },
      {
        y: 1939,
        v: [-38.49, -12.92, 6.2],
        t: "Lobato e Candeias: jorra petróleo na Bahia",
        x: [
          "**21 de janeiro de 1939**: o poço DNPM-163, em **Lobato** (Salvador, BA), jorra petróleo pela primeira vez em território brasileiro, confirmando as denúncias de Oscar Cordeiro e a tese de que havia hidrocarbonetos no subsolo nacional.",
          "**1941–1947**: o CNP descobre **Candeias** (1941), primeiro campo comercial do país, e **Dom João** (1947), inaugurando a província da **Bacia do Recôncavo**."
        ],
        o: "pela primeira vez um campo produtor acende no mapa do Brasil, na Baía de Todos os Santos.",
        hl: { b: ["Recôncavo"], f: ["Lobato", "Candeias", "Dom João"] },
        hc: "cnp",
        ch: { m: "b", f: "o", r: [1938, 1955], k: "Recôncavo" }
      },
      {
        y: 1953,
        v: [-43.2, -22.9, 4.6],
        t: "Lei 2.004: nasce a Petrobras",
        x: [
          "**1947–1953**: a campanha popular **“O Petróleo é Nosso”** mobiliza militares, estudantes e imprensa contra a abertura do setor ao capital estrangeiro.",
          "**3 de outubro de 1953**: Vargas sanciona a **Lei nº 2.004**, instituindo o monopólio estatal da pesquisa, lavra, refino e transporte marítimo e criando a **Petrobras**."
        ],
        o: "a Petrobras herda os campos baianos do CNP e a Refinaria de Mataripe para estruturar uma indústria integrada.",
        hl: { b: ["Recôncavo"], f: ["Candeias", "Dom João"], h: ["RLAM / Mataripe (BA)"] },
        hc: "petrobras",
        ch: { m: "e", f: "o", r: [1940, 1965], a: [[1953, "Lei 2.004"]], k: "petrobras" }
      }
    ]
  },

  {
    id: "c2",
    t: "Recôncavo, refino e Relatório Link",
    sub: "1953–1968 · o petróleo baiano, as refinarias e o salto para o mar",
    ideia: "Enquanto o Recôncavo Baiano e as novas refinarias estruturam a Petrobras, o Relatório Link aponta o limite em terra e antecipa o futuro no mar.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lHub", "lPip", "lBas"] },
    s: [
      {
        y: 1955,
        v: [-46.4, -23.88, 5.2],
        t: "Cubatão e Mataripe: a aposta no refino",
        x: [
          "**1950–1955**: enquanto **Mataripe (RLAM)** processa o óleo baiano desde 1950, a Petrobras inaugura em abril de 1955 a **Refinaria Presidente Bernardes (RPBC)** em Cubatão (SP), reduzindo a dependência de derivados importados.",
          "Nos anos seguintes, entram em operação a **REDUC** (Duque de Caxias, 1961) e **REGAP** e **REFAP** (1968), acompanhando o avanço rodoviário do país."
        ],
        o: "as refinarias concentram-se perto dos mercados consumidores do Sudeste e Sul, abastecidas por navios-tanque.",
        hl: { h: ["RPBC (Cubatão, SP)", "RLAM / Mataripe (BA)", "REDUC (Duque de Caxias, RJ)"] },
        hc: "petrobras"
      },
      {
        y: 1955,
        v: [-38.4, -12.6, 5.5],
        t: "Missão Walter Link e formação técnica",
        x: [
          "**1955**: diante da falta de cursos de geologia no Brasil, a Petrobras recruta o geólogo americano **Walter K. Link** (ex-Standard Oil of New Jersey) e firma parceria com a Universidade Stanford e o CENAP para formar quadros técnicos nacionais.",
          "**1951–1957**: no Recôncavo, a expansão de **Água Grande** eleva a produção baiana, mas o consumo cresce muito mais depressa."
        ],
        o: "o Recôncavo Baiano continua sendo a única província produtora em operação no país.",
        hl: { b: ["Recôncavo"], f: ["Água Grande", "Candeias", "Dom João"] },
        ch: { m: "b", f: "o", r: [1950, 1968], k: "Recôncavo" }
      },
      {
        y: 1960,
        v: [-46.0, -14.0, 3.0],
        t: "O Relatório Link e o choque da OPEP",
        x: [
          "**Agosto de 1960**: o **Relatório Link** conclui que as bacias terrestres brasileiras não guardam reservas suficientes para a autossuficiência e recomenda concentrar investimentos na **plataforma continental** e no exterior — diagnóstico atacado por setores nacionalistas.",
          "**Setembro de 1960**: em Bagdá, Arábia Saudita, Irã, Iraque, Kuwait e Venezuela fundam a **OPEP**, que mudará o preço mundial do petróleo nas décadas seguintes."
        ],
        o: "a distância entre a modesta produção do Recôncavo e a crescente demanda nacional de energia pressiona a balança comercial.",
        hl: { b: ["Recôncavo"], m: [[44.4, 33.3, "Bagdá (OPEP, 1960)"]] },
        ch: { m: "", r: [1953, 1973], a: [[1960, "Relatório Link / OPEP"]] }
      },
      {
        y: 1963,
        v: [-36.96, -10.65, 6.0],
        t: "Carmópolis abre Sergipe-Alagoas",
        x: [
          "**Novembro de 1963**: revisando prioridades após o Relatório Link, geólogos da Petrobras descobrem **Carmópolis** (SE), com volume de óleo *in place* estimado em ≈ 1,15 bilhão de barris.",
          "Maior campo terrestre do país até então, Carmópolis comprova o potencial das bacias marginais do Nordeste e antecipa a transição para a plataforma marítima."
        ],
        o: "a produção avança do Recôncavo para o litoral de Sergipe-Alagoas.",
        hl: { b: ["Sergipe-Alagoas", "Recôncavo"], f: ["Carmópolis"] },
        ch: { m: "b", f: "o", r: [1955, 1975], k: "Sergipe-Alagoas" }
      },
      {
        y: 1968,
        v: [-36.8, -11.1, 6.2],
        t: "Guaricema: o primeiro petróleo no mar",
        x: [
          "**Junho de 1968**: perfurado em águas rasas de Sergipe (≈ 30 m de profundidade), o campo de **Guaricema** torna-se a primeira descoberta comercial offshore do Brasil.",
          "Embora modesto em volume, Guaricema confirma a tese marítima de Link e inaugura a engenharia offshore da Petrobras."
        ],
        o: "pela primeira vez um campo aparece no mar fora da linha de costa.",
        hl: { b: ["Sergipe-Alagoas"], f: ["Guaricema", "Carmópolis"] },
        ch: { m: "", r: [1960, 1975], a: [[1968, "Guaricema (1º mar)"]] }
      }
    ]
  },

  {
    id: "c3",
    t: "Choques do petróleo, Campos e Proálcool",
    sub: "1968–1984 · a crise externa, Garoupa e a resposta energética",
    ideia: "Com mais de 80% do petróleo importado quando explode o choque de 1973, o Brasil reage com o Proálcool, contratos de risco, a Braspetro e a Bacia de Campos.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lHub", "lPip", "lBas", "lRel"] },
    s: [
      {
        y: 1973,
        v: [20.0, 10.0, 1.5],
        t: "O choque da OPEP expõe a vulnerabilidade",
        x: [
          "**Outubro de 1973**: a Guerra do Yom Kippur e o embargo árabe quadruplicam o preço do barril. Com a **REPLAN** inaugurada em 1972 e consumo acelerado, o Brasil importava ≈ 80% do petróleo que consumia.",
          "O salto da conta de importações provenientes da **Arábia Saudita** e do **Iraque** desequilibra o balanço de pagamentos e encerra a fase de energia barata."
        ],
        o: "no gráfico, o preço internacional dispara em 1973 enquanto a produção doméstica ainda é inferior a 200 kbpd.",
        hl: { c: ["Arábia Saudita", "Iraque"], h: ["REPLAN (Paulínia, SP)"] },
        ch: { m: "", r: [1965, 1986], b: [1973, 1974], a: [[1973, "1º choque OPEP"]], big: 1 }
      },
      {
        y: 1974,
        v: [-40.2, -22.3, 5.5],
        t: "Garoupa abre a Bacia de Campos",
        x: [
          "**Novembro de 1974**: após descobertas no Espírito Santo (1969) e na Bacia Potiguar (1973), a Petrobras encontra **Garoupa**, primeira jazida da **Bacia de Campos** (RJ).",
          "Seguida por **Namorado** (1975) e **Enchova** (1976), Campos entra em produção antecipada em 1977 usando sistemas flutuantes provisórios."
        ],
        o: "o eixo exploratório desloca-se para o litoral norte fluminense, em lâminas d'água de 100 a 200 metros.",
        hl: { b: ["Campos", "Espírito Santo", "Potiguar"], f: ["Garoupa", "Enchova", "Namorado"] },
        ch: { m: "b", f: "o", r: [1970, 1986], k: "Campos", a: [[1974, "Garoupa"]] }
      },
      {
        y: 1975,
        v: [-47.5, -21.8, 4.5],
        t: "Proálcool e contratos de risco",
        x: [
          "**Novembro de 1975**: o governo lança o **Proálcool** para produzir etanol de cana-de-açúcar em escala nacional e substituir gasolina importada; a Petrobras assume a logística e mistura.",
          "**Outubro de 1975**: sem revogar o monopólio da Lei 2.004, Geisel autoriza **contratos de risco** com estrangeiras (Shell, Exxon, BP), que realizam sísmica ampla e descobrem **Merluza** (Pecten/Shell) em Santos."
        ],
        o: "o interior paulista torna-se a base agroindustrial do etanol enquanto a costa recebe campanhas sísmicas estrangeiras.",
        hl: { f: ["Merluza"], h: ["REPLAN (Paulínia, SP)"], m: [[-47.65, -22.72, "Piracicaba (polo sucroalcooleiro)"]] },
        ch: { m: "", r: [1970, 1988], b: [1975, 1980], a: [[1975, "Proálcool e risco"]] }
      },
      {
        y: 1976,
        v: [47.6, 30.9, 4.0],
        t: "Braspetro no Iraque: Majnoon",
        x: [
          "**1972–1976**: criada em 1972 para buscar reservas no exterior, a **Braspetro** descobre em 1976 o megacampo de **Majnoon**, no sul do Iraque — um dos maiores reservatórios do mundo.",
          "Com a iminência da guerra Irã-Iraque, o contrato é renegociado em 1979 para prestação de serviços, encerrando a participação brasileira na concessão."
        ],
        o: "a busca por segurança energética levou a Petrobras até o Golfo Pérsico, principal fonte do óleo importado pelo país.",
        hl: { c: ["Iraque"], m: [[47.6, 30.9, "Majnoon (Iraque, 1976)"]] }
      },
      {
        y: 1979,
        v: [30.0, 12.0, 1.5],
        t: "Segundo choque do petróleo e carro a álcool",
        x: [
          "**1979–1980**: a Revolução Iraniana dobra o preço do petróleo e a Guerra Irã-Iraque reduz entregas iraquianas ao Brasil. O país responde com a **Fase II do Proálcool**, impulsionando veículos 100% movidos a etanol hidratado.",
          "Em 1980 entra em operação a **REVAP** (São José dos Campos), ampliando a capacidade nacional de refino no eixo Rio–São Paulo."
        ],
        o: "no gráfico, o novo salto de preços em 1979 pressiona o país a acelerar tanto o etanol quanto o offshore.",
        hl: { c: ["Irã", "Iraque"], h: ["REVAP (São José dos Campos, SP)"] },
        ch: { m: "", r: [1973, 1988], b: [1979, 1981], a: [[1979, "2º choque / Fase II Proálcool"]], big: 1 }
      },
      {
        y: 1981,
        v: [-41.8, -22.4, 5.2],
        t: "Campos vira o motor da produção nacional",
        x: [
          "**1981–1985**: a produção da **Bacia de Campos** ultrapassa o Recôncavo e passa a liderar o país, enquanto **Fazenda Belém** (1980) e **Canto do Amaro** (1985) consolidam a Bacia Potiguar em terra.",
          "A redução da dependência de petróleo importado começa a ganhar tração concreta."
        ],
        o: "no gráfico de bacias, a curva de Campos cruza a do Recôncavo e inicia escalada contínua.",
        hl: { b: ["Campos", "Potiguar", "Recôncavo"], f: ["Garoupa", "Enchova", "Namorado", "Canto do Amaro", "Fazenda Belém"], h: ["Terminal de Cabiúnas (Macaé, RJ)"] },
        ch: { m: "b", f: "o", r: [1974, 1990], k: "Campos" }
      }
    ]
  },

  {
    id: "c4",
    t: "A conquista das águas profundas",
    sub: "1984–1997 · Albacora, Marlim, Roncador e liderança tecnológica",
    ideia: "Com campos gigantes além dos 400 metros de lâmina d'água, a Petrobras cria tecnologia própria (PROCAP) e leva o Brasil da importação rumo à escala offshore.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lHub", "lPip", "lBas"] },
    s: [
      {
        y: 1984,
        v: [-40.0, -22.1, 5.8],
        t: "Albacora inaugura as águas profundas",
        x: [
          "**1984**: a Petrobras descobre **Albacora** na Bacia de Campos, em lâmina d'água superior a 400 metros — o primeiro campo gigante em águas profundas do mundo.",
          "Em **1986**, o contrachoque da Arábia Saudita derruba o barril abaixo de US$ 10, aliviando a fatura de importação mas enfraquecendo a competitividade do Proálcool."
        ],
        o: "os novos campos ficam cada vez mais afastados da costa, exigindo sistemas submarinos inéditos.",
        hl: { b: ["Campos"], f: ["Albacora"] },
        ch: { m: "", r: [1980, 1995], a: [[1984, "Albacora"], [1986, "queda do Brent"]] }
      },
      {
        y: 1985,
        v: [-40.1, -22.4, 5.8],
        t: "Marlim e o PROCAP",
        x: [
          "**1985**: descoberta do megacampo de **Marlim** (600 a 1.000 m de lâmina d'água), seguido por Marlim Sul e Marlim Leste.",
          "**1986**: o CENPES/Petrobras lança o **PROCAP** (Programa de Capacitação Tecnológica em Águas Profundas), desenvolvendo árvores de natal molhadas, dutos flexíveis e FPSOs capazes de operar sem plataformas fixas."
        ],
        o: "Marlim concentra reservatórios espessos que sustentam a duplicação da produção brasileira na década seguinte.",
        hl: { b: ["Campos"], f: ["Marlim", "Marlim Sul", "Marlim Leste", "Albacora"] },
        ch: { m: "b", f: "o", r: [1984, 2000], k: "Campos", big: 1 }
      },
      {
        y: 1986,
        v: [-65.3, -4.85, 4.8],
        t: "Urucu leva o petróleo à Amazônia",
        x: [
          "**1986**: na **Bacia do Solimões** (AM), a Petrobras descobre a província de **Urucu** — maior reserva terrestre provada de petróleo leve e gás natural do Brasil.",
          "Por décadas, a distância no interior da floresta restringiu o escoamento de gás até a construção do gasoduto para Manaus em 2009."
        ],
        o: "Urucu surge isolada no coração da Amazônia, abastecendo inicialmente a refinaria de Manaus por balsas.",
        hl: { b: ["Solimões"], f: ["Urucu (Rio Urucu / Leste)"], h: ["REMAN (Manaus, AM)"] }
      },
      {
        y: 1994,
        v: [-40.3, -22.4, 5.6],
        t: "De Marlim a Barracuda e Merluza",
        x: [
          "**1991–1995**: Marlim entra em produção comercial em escala e soma-se a **Barracuda / Caratinga**; em 1993, **Merluza** inaugura a produção de gás natural na Bacia de Santos.",
          "**1995**: a Emenda Constitucional nº 9 rompe a exclusividade do monopólio estatal da Petrobras na Constituição de 1988, abrindo caminho para a reforma regulatória."
        ],
        o: "no gráfico, a produção nacional passa de ≈ 650 kbpd para perto de 1.000 kbpd em meados da década.",
        hl: { b: ["Campos", "Santos"], f: ["Marlim", "Barracuda / Caratinga", "Merluza"], p: ["OSBRA (Paulínia–Brasília)"] },
        ch: { m: "", r: [1985, 2000], a: [[1995, "EC nº 9"]] }
      },
      {
        y: 1996,
        v: [-39.9, -21.9, 5.8],
        t: "Roncador supera os 1.800 metros",
        x: [
          "**1996**: descoberta de **Roncador** na borda leste de Campos, além de 1.800 m de lâmina d'água, coroando a marcha tecnológica para águas ultraprofundas.",
          "Com campos cada vez mais profundos e exigência de capital crescente, o Brasil prepara um novo marco legal para atrair parceiros."
        ],
        o: "Roncador marca o limite extremo da Bacia de Campos antes da abertura do setor em 1997.",
        hl: { b: ["Campos"], f: ["Roncador", "Marlim"] },
        ch: { m: "b", f: "o", r: [1988, 2002], k: "Campos" }
      }
    ]
  },

  {
    id: "c5",
    t: "Fim do monopólio, ANP e GASBOL",
    sub: "1997–2006 · abertura, gás boliviano e autossuficiência",
    ideia: "A Lei do Petróleo cria a ANP e abre as bacias à concorrência, o GASBOL traz o gás andino e a P-50 sela a autossuficiência em petróleo bruto.",
    L: { p: "a", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lBas", "lFlow"] },
    s: [
      {
        y: 1997,
        v: [-43.2, -22.9, 4.4],
        t: "Fim do monopólio e criação da ANP",
        x: [
          "**6 de agosto de 1997**: a **Lei do Petróleo (Lei nº 9.478)** regulamenta a EC nº 9, cria o **CNPE** e a **ANP** e institui o regime de **concessão** por rodadas de licitação.",
          "**1998**: nasce a **Transpetro** para operar dutos e terminais, enquanto majors como Shell, Equinor, Chevron e Repsol chegam às bacias brasileiras."
        ],
        o: "pela primeira vez após 44 anos de monopólio, novas operadoras entram em Campos, Santos e Espírito Santo.",
        hl: { b: ["Campos", "Santos", "Espírito Santo"] },
        hc: "petrobras",
        ch: { m: "e", f: "o", r: [1995, 2008], a: [[1997, "Lei do Petróleo"]] }
      },
      {
        y: 1999,
        v: [-54.0, -21.5, 3.6],
        t: "GASBOL: o gás da Bolívia chega ao Sudeste e Sul",
        x: [
          "**1999**: entra em operação o **GASBOL (Bolívia–Brasil)**, com ≈ 3.150 km ligando Santa Cruz de la Sierra a Paulínia (SP) e Canoas (RS), operado no Brasil pela **TBG**.",
          "Com capacidade de ≈ 30 Mm³/d, o gasoduto estrutura o mercado industrial e termelétrico de gás natural no Centro-Sul."
        ],
        o: "o GASBOL cruza o Pantanal e liga a bacia andina boliviana ao coração industrial paulista e gaúcho.",
        hl: { p: ["GASBOL (Bolívia–Brasil)", "Lateral Cuiabá"], c: ["Bolívia"], h: ["REPLAN (Paulínia, SP)", "REFAP (Canoas, RS)"] },
        hc: "tbg",
        ch: { m: "t", f: "g", r: [1995, 2010], a: [[1999, "GASBOL"]] },
        tr: 1
      },
      {
        y: 2001,
        v: [-39.9, -21.9, 5.8],
        t: "O naufrágio da P-36 em Roncador",
        x: [
          "**15 de março de 2001**: três explosões na plataforma **P-36**, então a maior semissubmersível do mundo operando em Roncador, matam 11 trabalhadores e levam ao naufrágio cinco dias depois.",
          "O acidente desencadeia o **Programa Pégaso** de segurança operacional e consolida o modelo de navios-plataforma **FPSO** nos grandes projetos offshore."
        ],
        o: "Roncador torna-se o divisor de águas da segurança industrial na engenharia offshore brasileira.",
        hl: { f: ["Roncador"], b: ["Campos"] },
        ch: { m: "", r: [1997, 2007], a: [[2001, "P-36"]] }
      },
      {
        y: 2002,
        v: [-40.0, -21.3, 5.6],
        t: "Jubarte e as primeiras descobertas no Espírito Santo",
        x: [
          "**2001–2003**: a descoberta de **Jubarte** inaugura o **Parque das Baleias**, na porção capixaba da Bacia de Campos, enquanto Shell (Parque das Conchas) e Chevron (**Frade**) desenvolvem os primeiros projetos operados por privadas.",
          "**2003**: o lançamento do **carro flex fuel** reativa o mercado de etanol hidratado, consolidando o legado industrial do Proálcool."
        ],
        o: "a fronteira produtora sobe da Bacia de Campos para o sul do Espírito Santo.",
        hl: { b: ["Campos", "Espírito Santo"], f: ["Jubarte (Parque das Baleias)", "Frade", "Golfinho"] }
      },
      {
        y: 2006,
        v: [-61.0, -18.5, 4.0],
        t: "Nacionalização na Bolívia e corrida pelo GNL",
        x: [
          "**1º de maio de 2006**: o presidente boliviano Evo Morales nacionaliza os hidrocarbonetos e ocupa refinarias da Petrobras, impondo venda de ativos e renegociação dos contratos do GASBOL.",
          "Para reduzir a vulnerabilidade a um único duto importador, o Brasil decide construir terminais de **GNL** e o gasoduto **GASENE**."
        ],
        o: "a Bolívia aparece destacada pela crise de suprimento que redirecionou a política brasileira de gás.",
        hl: { c: ["Bolívia"], p: ["GASBOL (Bolívia–Brasil)", "GASENE (Cacimbas–Catu)"] },
        ch: { m: "t", f: "g", r: [1999, 2012], a: [[2006, "nacionalização Bolívia"]] }
      },
      {
        y: 2006,
        v: [-39.8, -22.1, 5.6],
        t: "P-50: autossuficiência em petróleo bruto",
        x: [
          "**21 de abril de 2006**: com o início de operação da plataforma **P-50** em **Albacora Leste**, a produção nacional iguala o volume agregado consumido de petróleo bruto.",
          "Embora o Brasil ainda importe óleo leve e derivados como diesel para adequar a carga das refinarias, encerra-se décadas de déficit volumétrico crônico."
        ],
        o: "no gráfico, a produção ultrapassa ≈ 1.700 kbpd justamente às vésperas da revelação do Pré-Sal.",
        hl: { f: ["Albacora Leste", "Marlim", "Roncador"], b: ["Campos"] },
        ch: { m: "", r: [1997, 2010], a: [[2006, "P-50 autossuficiência"]], big: 1 }
      }
    ]
  },

  {
    id: "c6",
    t: "A revolução do Pré-Sal",
    sub: "2006–2014 · Tupi, Búzios, Lei de Partilha e capitalização",
    ideia: "Abaixo de dois mil metros de água e dois mil metros de sal, reservatórios gigantes colocam o Brasil entre as maiores potências petrolíferas do mundo.",
    L: { p: "a", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lBas", "lLng", "lFlow"] },
    s: [
      {
        y: 2007,
        v: [-42.8, -25.4, 5.3],
        t: "Tupi revela o Pré-Sal na Bacia de Santos",
        x: [
          "**2006–2007**: perfurado a mais de 5.000 metros abaixo do nível do mar, o poço pioneiro de **Tupi (Lula)** confirma reservas estimadas entre 5 e 8 bilhões de boe abaixo da espessa camada de sal da **Bacia de Santos**.",
          "Anunciada em novembro de 2007 pela Petrobras em parceria com **BG (Shell)** e **Galp**, a descoberta inaugura a maior fronteira marítima do século XXI até então."
        ],
        o: "Tupi fica a quase 300 km da costa, exigindo nova infraestrutura logística de escoamento e FPSOs de grande porte.",
        hl: { b: ["Santos"], f: ["Tupi (Lula)", "Sapinhoá"] },
        hc: "galp",
        ch: { m: "b", f: "o", r: [2005, 2016], a: [[2007, "Tupi / Pré-Sal"]], k: "Santos" }
      },
      {
        y: 2009,
        v: [-46.0, -14.0, 3.3],
        t: "GNL, Urucu–Manaus e GASENE fecham a malha",
        x: [
          "**2009**: entram em operação os primeiros terminais brasileiros de regaseificação de GNL — **Pecém (CE)** e **Baía de Guanabara (RJ)** — além do gasoduto amazônico **Urucu–Coari–Manaus**.",
          "**2010**: a conclusão do **GASENE** (Cacimbas–Catu) interliga pela primeira vez a malha de gás do Sudeste à do Nordeste."
        ],
        o: "pela primeira vez as malhas de gás do Norte, Nordeste e Sudeste-Sul ganham conexões ou suprimento marítimo por GNL.",
        hl: { p: ["Urucu–Coari–Manaus", "GASENE (Cacimbas–Catu)"], l: ["GNL Baía de Guanabara (RJ)", "GNL Pecém (CE)"], f: ["Urucu (Rio Urucu / Leste)", "Manati"] },
        ch: { m: "", f: "g", r: [2005, 2015], a: [[2009, "GNL / Urucu"], [2010, "GASENE"]] }
      },
      {
        y: 2010,
        v: [-42.5, -24.7, 5.3],
        t: "Cessão Onerosa e a capitalização de US$ 70 bi",
        x: [
          "**Setembro de 2010**: a Petrobras realiza a maior oferta de ações da história mundial até então, arrecadando **US$ 70 bilhões**, dos quais US$ 42,5 bilhões pagam à União o direito de produzir 5 bilhões de barris na **Cessão Onerosa** (**Búzios**, **Atapu**, **Sépia**, **Itapu**).",
          "Um ano antes (2009), bancos chineses haviam fechado empréstimo de US$ 10 bilhões à estatal garantido por exportações de petróleo à **China**."
        ],
        o: "os blocos da Cessão Onerosa formam o coração de maior produtividade do Pré-Sal em Santos.",
        hl: { b: ["Santos"], f: ["Búzios", "Atapu", "Sépia", "Itapu"], c: ["China"] },
        ch: { m: "t", f: "o", r: [2007, 2016], k: "China", a: [[2010, "capitalização US$ 70 bi"]] },
        tr: 1
      },
      {
        y: 2010,
        v: [-42.2, -24.5, 5.2],
        t: "Lei de Partilha e Fundo Social",
        x: [
          "**Dezembro de 2010**: diante do baixíssimo risco exploratório e do porte das jazidas, a **Lei nº 12.351** institui o regime de **Partilha de Produção** para o Polígono do Pré-Sal.",
          "A lei cria o **Fundo Social**, a estatal **PPSA** (em 2013) e define a Petrobras como operadora única obrigatória com no mínimo 30% em todos os novos blocos de partilha."
        ],
        o: "o Brasil passa a conviver com três modelos simultâneos: Concessão, Cessão Onerosa e Partilha.",
        hl: { b: ["Santos", "Campos"], f: ["Búzios", "Tupi (Lula)", "Mero (Libra)"] },
        hc: "petrobras"
      },
      {
        y: 2011,
        v: [-44.0, -24.0, 5.0],
        t: "Rota 1, Mexilhão e o gás do Pré-Sal",
        x: [
          "**2011**: entram em operação a plataforma de **Mexilhão** e o gasoduto **Rota 1 (Pré-Sal–Caraguatatuba)**, abrindo o escoamento do gás associado de Tupi e Sapinhoá para São Paulo.",
          "Ainda assim, a razão gás-óleo elevada dos reservatórios faz com que cerca de metade do gás bruto produzido no Pré-Sal seja reinjetada para ampliar a recuperação de óleo."
        ],
        o: "o gasoduto submarino liga o centro da Bacia de Santos ao litoral norte paulista.",
        hl: { p: ["Rota 1 (Pré-Sal–Caraguatatuba)", "Gasoduto Mexilhão"], f: ["Mexilhão", "Tupi (Lula)", "Sapinhoá"] },
        ch: { m: "b", f: "g", r: [2009, 2018], k: "Santos" }
      },
      {
        y: 2013,
        v: [-43.8, -16.0, 3.6],
        t: "Mero (Libra) e Gavião Real no Parnaíba",
        x: [
          "**Outubro de 2013**: o primeiro leilão de partilha concede **Mero (Libra)** ao consórcio formado por Petrobras (40%), **Shell** (20%), **TotalEnergies** (20%), **CNOOC** (10%) e **CNPC** (10%).",
          "No mesmo ano, **Gavião Real** (Bacia do Parnaíba, MA) entra em produção comercial, inaugurando o modelo *reservoir-to-wire* da **Eneva** com geração termelétrica no interior do Nordeste."
        ],
        o: "enquanto Mero consagra as gigantes asiáticas e europeias em Santos, o Parnaíba abre uma frente de gás terrestre no Maranhão.",
        hl: { f: ["Mero (Libra)", "Parque dos Gaviões (Gavião Real)"], b: ["Santos", "Parnaíba"], c: ["China", "França", "Reino Unido"] },
        hc: "eneva"
      }
    ]
  },

  {
    id: "c7",
    t: "Crise, Lava Jato e novas operadoras",
    sub: "2014–2022 · choque de preços, desinvestimentos e independentes",
    ideia: "A Lava Jato e a queda do Brent forçam a Petrobras a vender ativos e encerrar a exclusividade no Pré-Sal, abrindo espaço para majors e independentes.",
    L: { p: "a", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lBas", "lLng", "lFlow"] },
    s: [
      {
        y: 2014,
        v: [-43.2, -22.9, 4.6],
        t: "Lava Jato e tombo do petróleo",
        x: [
          "**Março de 2014**: a Polícia Federal deflagra a **Operação Lava Jato**, revelando cartelização e desvios em contratos de refino (como **RNEST** e Comperj) e sondas da Petrobras.",
          "**Fim de 2014**: a guerra de preços entre a OPEP e o *shale* americano derruba o Brent de mais de US$ 100 para menos de US$ 40 em 2015–2016, expondo o endividamento recorde da estatal."
        ],
        o: "no gráfico, o preço do Brent desaba enquanto o Pré-Sal segue subindo em volume e exigindo capital pesado.",
        hl: { h: ["RNEST (Ipojuca/Suape, PE)", "Complexo Boaventura / Itaboraí (RJ)"] },
        ch: { m: "", r: [2010, 2020], b: [2014, 2016], a: [[2014, "Lava Jato e tombo Brent"]], big: 1 }
      },
      {
        y: 2016,
        v: [-42.5, -24.8, 5.2],
        t: "Abertura do Pré-Sal e PPI",
        x: [
          "**Novembro de 2016**: a **Lei nº 13.365** retira a obrigatoriedade de a Petrobras operar todos os blocos de partilha (mantendo direito de preferência), permitindo consórcios liderados por estrangeiras.",
          "**2016**: em fevereiro chega à Baía de Guanabara a 1ª carga de GNL de *shale* exportada pelos EUA; em outubro, a Petrobras adota o **PPI (Preço de Paridade de Importação)** para combustíveis."
        ],
        o: "a abertura do Pré-Sal coincide com a entrada de GNL norte-americano no Atlântico Sul.",
        hl: { b: ["Santos"], l: ["GNL Baía de Guanabara (RJ)"], c: ["Estados Unidos"] },
        ch: { m: "", r: [2012, 2022], a: [[2016, "Lei 13.365 / PPI"]] }
      },
      {
        y: 2017,
        v: [-42.0, -22.5, 4.8],
        t: "Desinvestimentos: NTS, TAG e campos maduros",
        x: [
          "**2016–2019**: para reduzir a dívida e cumprir acordos com o CADE, a Petrobras foca no Pré-Sal e vende 90% da **NTS** (2017, Brookfield) e a **TAG** (2019, Engie/CDPQ).",
          "No escoamento offshore, entra em operação em 2016 o gasoduto **Rota 2 (Pré-Sal–Cabiúnas)**."
        ],
        o: "a malha de gasodutos terrestres do Sudeste e Nordeste deixa o controle da Petrobras, preparando a desverticalização.",
        hl: { p: ["Rota 2 (Pré-Sal–Cabiúnas)", "GASENE (Cacimbas–Catu)", "GASCAR (Campinas–Rio)", "GASBEL (Rio–Belo Horizonte)"], h: ["Terminal de Cabiúnas (Macaé, RJ)"] },
        hc: "tag"
      },
      {
        y: 2019,
        v: [-42.5, -24.6, 5.2],
        t: "Excedente da Cessão Onerosa e ascensão das majors",
        x: [
          "**2019–2021**: os leilões dos volumes excedentes da Cessão Onerosa em **Búzios**, **Itapu**, **Atapu** e **Sépia** atraem CNOOC, CNPC, TotalEnergies, Shell e Galp.",
          "Em paralelo, a norueguesa **Equinor** avança com **ExxonMobil** e **Galp** no megacampo de **Bacalhau** (Santos) e em **Raia (BM-C-33)** em Campos, enquanto a **Shell** consolida sua posição pós-compra da BG."
        ],
        o: "no gráfico de empresas, a participação de Shell, Equinor, Galp, CNOOC e CNPC cresce rapidamente.",
        hl: { f: ["Búzios", "Bacalhau", "Raia (BM-C-33)", "Sépia", "Atapu", "Mero (Libra)"], c: ["Noruega", "China", "Portugal", "Reino Unido", "Estados Unidos"] },
        hc: "equinor",
        ch: { m: "e", f: "o", r: [2014, 2024], k: ["shell", "equinor", "galp"] }
      },
      {
        y: 2021,
        v: [-41.0, -18.0, 3.8],
        t: "Nova Lei do Gás e venda de refinarias",
        x: [
          "**Abril de 2021**: a **Nova Lei do Gás (Lei nº 14.134)** substitui concessão por autorização nos gasodutos de transporte, exige desverticalização e impulsiona terminais privados de GNL (**Porto de Sergipe** 2020, **Porto do Açu** 2021).",
          "**2021–2022**: a Petrobras vende a Refinaria Landulpho Alves (**RLAM/Mataripe**) à Acelen (Mubadala) em novembro de 2021 e a **REMAN** (Manaus) ao grupo Atem em 2022."
        ],
        o: "pela primeira vez desde 1953, grandes refinarias deixam a órbita estatal e terminais privados de GNL se multiplicam na costa.",
        hl: { h: ["RLAM / Mataripe (BA)", "REMAN (Manaus, AM)"], l: ["GNL Porto de Sergipe (SE)", "GNL Porto do Açu (RJ)"] },
        ch: { m: "", f: "g", r: [2016, 2024], a: [[2021, "Nova Lei do Gás"]] }
      },
      {
        y: 2022,
        v: [-40.2, -22.2, 5.4],
        t: "PRIO, Brava e Eneva redesenham o mapa",
        x: [
          "**2019–2023**: independentes brasileiras revitalizam ativos maduros desinvestidos pela Petrobras: a **PRIO** assume **Polvo / Tubarão Martelo**, **Frade** e **Albacora Leste** (concluído em 2023) na Bacia de Campos.",
          "**3R Petroleum** e **Enauta** (que se fundirão na **Brava Energia** em 2024) assumem polos em Potiguar, Recôncavo, Espírito Santo e Papa-Terra, enquanto **Karoon** opera Baúna em Santos e **Eneva** expande **Azulão**."
        ],
        o: "campos maduros que estavam em declínio passam a receber campanhas de revitalização por operadoras independentes.",
        hl: { f: ["Polvo / Tubarão Martelo", "Frade", "Albacora Leste", "Papa-Terra", "Azulão", "Canto do Amaro"], b: ["Campos", "Potiguar", "Recôncavo"] },
        hc: "prio",
        ch: { m: "e", f: "o", r: [2016, 2025], k: "prio" }
      }
    ]
  },

  {
    id: "c8",
    t: "Potência exportadora, gás e Margem Equatorial",
    sub: "2022–hoje · Top 8 mundial, Rota 3 e Foz do Amazonas",
    ideia: "O Brasil vira grande exportador líquido para a China, amplia o escoamento de gás pela Rota 3 e abre a fronteira da Margem Equatorial.",
    L: { p: "a", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lBas", "lLng", "lFlow", "lSea"] },
    s: [
      {
        y: 2023,
        v: [-35.0, 5.0, 1.4],
        t: "China lidera compras e diesel vem da Rússia",
        x: [
          "**2023–2024**: com a guerra na Ucrânia e as sanções europeias ao refino russo, o Brasil torna-se grande importador de **óleo diesel da Rússia** com desconto (≈ 65% das importações em 2024), enquanto a **China** absorve cerca de metade do petróleo bruto exportado pelo país.",
          "**2023**: em maio a Petrobras substitui o PPI puro por estratégia comercial própria; em novembro, o Brasil é convidado à Carta de Cooperação da **OPEP+** (sem cotas de corte)."
        ],
        o: "observe no comércio exterior a assimetria: o Brasil exporta petróleo bruto para a Ásia e importa diesel russo.",
        hl: { c: ["China", "Rússia", "Estados Unidos", "Países Baixos"], h: ["Porto do Açu (T-OIL, RJ)", "TEBAR (São Sebastião, SP)"] },
        ch: { m: "t", f: "o", r: [2018, 2025], k: ["China", "Rússia"], a: [[2023, "diesel russo / fim PPI"]], big: 1 },
        tr: 1
      },
      {
        y: 2023,
        v: [-49.5, -20.0, 3.5],
        t: "Pelotas e a nova corrida exploratória",
        x: [
          "**Dezembro de 2023**: no 4º Ciclo da Oferta Permanente, a **Bacia de Pelotas** (RS/SC) atrai dezenas de arremates de **Petrobras**, **Shell**, **Chevron** e **CNOOC**, impulsionada pela correlação geológica com as descobertas gigantes da Namíbia na outra margem do Atlântico Sul.",
          "**2024**: conclui-se a fusão entre 3R Petroleum e Enauta, criando a **Brava Energia**."
        ],
        o: "Pelotas surge como nova fronteira marítima no extremo sul, simétrica à margem africana.",
        hl: { b: ["Pelotas"], f: ["Papa-Terra", "Peroá / Cangoá"] },
        hc: "brava"
      },
      {
        y: 2024,
        v: [-42.6, -23.1, 5.8],
        t: "Rota 3, Boaventura e novos terminais de GNL",
        x: [
          "**Setembro de 2024**: entram em operação o gasoduto **Rota 3** e o **Complexo de Energias Boaventura** (Itaboraí, RJ), adicionando até ≈ 21 Mm³/d de processamento de gás do Pré-Sal.",
          "No mesmo ano, entram em operação os terminais privados de regaseificação **TRSP (Santos)** e **GNL Barcarena (PA)**, ampliando a capilaridade costeira."
        ],
        o: "a Rota 3 soma-se às Rotas 1 e 2 e fecha o terceiro grande corredor submarino de gás de Santos até o continente.",
        hl: { p: ["Rota 3 (Pré-Sal–Itaboraí)", "Rota 1 (Pré-Sal–Caraguatatuba)", "Rota 2 (Pré-Sal–Cabiúnas)"], h: ["Complexo Boaventura / Itaboraí (RJ)"], l: ["TRSP (Santos, SP)", "GNL Barcarena (PA)"] },
        ch: { m: "", f: "g", r: [2018, 2025], a: [[2024, "Rota 3 e Boaventura"]] }
      },
      {
        y: 2025,
        v: [-42.4, -24.6, 5.5],
        t: "Búzios atinge 1 milhão de barris por dia",
        x: [
          "**Outubro de 2025**: o campo de **Búzios** (operado pela Petrobras em parceria com CNOOC e CNPC) atinge **1.000 kbpd**, tornando-se o segundo campo brasileiro — após Tupi — a superar esse marco produtivo.",
          "**Dezembro de 2025**: entra em operação a plataforma **P-78 (Búzios 6)**; no acumulado do ano, o Brasil bate recorde histórico com ≈ 726 milhões de barris exportados (≈ 1.980 kbpd) e consolida-se no Top 8 mundial."
        ],
        o: "Búzios e Tupi ancoram a Bacia de Santos acima de três quartos da produção brasileira.",
        hl: { b: ["Santos"], f: ["Búzios", "Tupi (Lula)", "Mero (Libra)"], c: ["China"] },
        ch: { m: "b", f: "o", r: [2015, 2025], k: "Santos", a: [[2025, "Búzios 1 Mbpd"]], big: 1 }
      },
      {
        y: 2025,
        v: [-45.0, -10.0, 3.6],
        t: "Fronteiras do gás: Sergipe e Raia",
        x: [
          "**2025–2026**: além de **Raia (BM-C-33)** em Campos (Equinor/Repsol/Petrobras, com escoamento previsto para Cabiúnas), avança o projeto **Sergipe Águas Profundas (SEAP)** para ampliar a oferta nacional de gás não associado.",
          "No Cone Sul, Brasil e **Argentina** estruturam rotas para escoar gás de Vaca Muerta aproveitando a capacidade ociosa do GASBOL diante do declínio boliviano."
        ],
        o: "novos projetos de gás não associado e a conexão com a Argentina buscam substituir a queda das entregas da Bolívia.",
        hl: { f: ["Raia (BM-C-33)", "Sergipe Águas Profundas (SEAP)"], p: ["Raia (BM-C-33–Cabiúnas)", "GASBOL (Bolívia–Brasil)"], c: ["Argentina", "Bolívia"] },
        hc: "equinor"
      },
      {
        y: 2026,
        v: [-49.4, 2.5, 5.0],
        t: "Poço Morpho abre a Foz do Amazonas",
        x: [
          "**Maio de 2026**: a plataforma **P-79 (Búzios 8)** entra em produção no Pré-Sal de Santos.",
          "**Agosto–outubro de 2026**: a Petrobras confirma petróleo de alta qualidade em três camadas no poço pioneiro **Morpho (bloco FZA-M-59)**, a 2.886 m de lâmina d'água e 175 km da costa do Amapá — consolidando a **Margem Equatorial** junto às províncias vizinhas de **Guiana** e **Suriname**."
        ],
        o: "o Poço Morpho abre um novo horizonte no Atlântico Equatorial brasileiro, próximo ao corredor petrolífero guianense.",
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
