/* capitulos.js — conteúdo do modo Estudar para o Atlas Geopolítico do Brasil (1858–2026).
   Cada capítulo usa o mesmo formato das trilhas (TRAILS, em data.js) e é tocado pelo mesmo motor:
     id, t (título), sub (período · resumo), ideia (ideia central, 1 frase), L (camadas), s (passos).
   Passo: y (ano), v [lon, lat, zoom], t (título), x (parágrafos, **negrito**), o (Observe no mapa/gráfico),
     hl (destaques: f campos, p dutos, h nós, s rotas marítimas, l GNL, c países, b bacias, m marcadores [lon,lat,"nome"]),
     ch (gráfico: m modo "", "b" bacias, "e" empresas, "t" comércio, "w" mundo; f produto; r janela; b faixa; a anotações; k série em foco),
     hc (empresa em destaque).
*/
var CAPITULOS = [
  {
    id: "c1",
    t: "Das concessões à Petrobras",
    sub: "1858–1953 · buscas pioneiras, Lobato e monopólio estatal",
    ideia: "De concessões isoladas no Império à Lei nº 2.004: quase um século até o petróleo deixar de ser busca privada dispersa e virar questão de soberania nacional.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lBas", "lExp"], exp: "all", city: "main", names: 1 },
    s: [
      {
        y: 1858,
        v: [-39.0, -13.9, 5.2],
        t: "Primeiras concessões na Bahia",
        x: [
          "**1858**: pelo Decreto nº 2.266, o Império concede a José de Barros Pimentel o direito de extrair **betume** e carvão às margens do rio Maraú, na Baía de Camamu (BA), para fabricar querosene de iluminação.",
          "**1864**: o inglês Thomas Denny Sargent obtém concessão em Camamu e Ilhéus. Sem sondas profundas nem escala financeira, as iniciativas do século XIX limitam-se ao xisto e ao betume aflorantes."
        ],
        o: "as primeiras buscas nascem no litoral sul da Bahia, perto de bacias costeiras que só produziriam comercialmente um século depois.",
        hl: { m: [[-39.02, -13.94, "Camamu / Maraú (1858)"]] }
      },
      {
        y: 1897,
        v: [-48.2, -23.1, 5.2],
        t: "Primeira perfuração profunda em SP",
        x: [
          "**1892–1897**: o fazendeiro **Eugênio Ferreira de Camargo** importa uma sonda a vapor dos Estados Unidos e perfura até ≈ 488 m em **Bofete** (SP), na Bacia do Paraná — a primeira sondagem profunda em busca de petróleo no país, que encontra apenas água sulfurosa e vestígios de óleo.",
          "**1907**: o governo federal cria o Serviço Geológico e Mineralógico do Brasil (SGMB) para mapear sistematicamente as bacias sedimentares."
        ],
        o: "na Bacia do Paraná, espessos derrames de basalto vulcânico dificultavam a prospecção com a tecnologia da época.",
        hl: { m: [[-48.26, -23.10, "Bofete (1892–1897)"]] }
      },
      {
        y: 1934,
        v: [-41.6, -16.2, 3.0],
        t: "Subsolo separado do solo e Monteiro Lobato",
        x: [
          "**1932–1936**: o escritor **Monteiro Lobato** abre empresas de prospecção, perfura em São Paulo e em Riacho Doce (AL) e publica *O Escândalo do Petróleo* (1936), acusando burocracia oficial e grupos estrangeiros de travarem a descoberta nacional.",
          "**1934**: a nova Constituição e o **Código de Minas** separam a propriedade do solo da do **subsolo** e condicionam a lavra à autorização federal; em **1941**, o Decreto-Lei nº 3.236 declara as jazidas de petróleo propriedade da União — base jurídica de toda a regulação futura."
        ],
        o: "com a motorização urbana e militar dos anos 1930, o petróleo sai das notas geológicas e entra no centro da política brasileira.",
        hl: { m: [[-35.65, -9.58, "Riacho Doce (AL)"], [-47.65, -22.72, "São Pedro / Piracicaba (SP)"]] }
      },
      {
        y: 1938,
        v: [-50.1, -27.5, 2.9],
        t: "CNP assume a pesquisa e controla o refino",
        x: [
          "**29 de abril de 1938**: no Estado Novo, Getúlio Vargas edita o Decreto-Lei nº 395, declara de utilidade pública o abastecimento de petróleo, cria o **Conselho Nacional do Petróleo (CNP)** e **nacionaliza o refino** — não estatizando usinas, mas restringindo o capital e a direção de refinarias a brasileiros natos (barrando multinacionais como Standard Oil e Shell).",
          "Naquele momento só existiam **três pequenas refinarias privadas** operando com óleo importado — **Destilaria Rio-Grandense** (Uruguaiana, RS, 1933), **Matarazzo** (São Caetano do Sul, SP, 1936) e **Ipiranga** (Rio Grande, RS, 1937) —, que continuaram privadas, porém submetidas a autorização, cotas e controle de preços do CNP, presidido pelo general Júlio Caetano Horta Barbosa."
        ],
        o: "em 1938 o refino no Brasil resumia-se a três pequenas unidades privadas no Sul e em São Paulo, antes mesmo de existir produção comercial de petróleo no país.",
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
          "**21 de janeiro de 1939**: o poço DNPM-163 jorra óleo leve em **Lobato** (subúrbio de Salvador, BA). Embora subcomercial, o achado encerra o ceticismo sobre a existência de petróleo no Brasil.",
          "**1941–1947**: o CNP descobre **Candeias** (1941), primeiro campo comercial do país, e **Dom João** (1947), consolidando a **Bacia do Recôncavo** e viabilizando a Refinaria de Mataripe (1950)."
        ],
        o: "pela primeira vez acendem campos produtores no mapa do Brasil, às margens da Baía de Todos os Santos.",
        hl: { b: ["Recôncavo"], f: ["Lobato", "Candeias", "Dom João"] },
        hc: "cnp",
        ch: { m: "b", f: "o", r: [1938, 1955], k: "Recôncavo" }
      },
      {
        y: 1953,
        v: [-43.2, -22.9, 4.6],
        t: "Nasce a Petrobras e o monopólio",
        x: [
          "**1947–1953**: a campanha **“O Petróleo é Nosso”** une militares nacionalistas, estudantes e imprensa contra o Estatuto do Petróleo, que previa concessões a empresas privadas e estrangeiras.",
          "**3 de outubro de 1953**: Vargas sanciona a **Lei nº 2.004**, instituindo o monopólio da União — exercido pela **Petrobras** — sobre pesquisa, lavra, refino e transporte (marítimo e por dutos) de petróleo."
        ],
        o: "a Petrobras herda do CNP os campos do Recôncavo, a Refinaria de Mataripe e a Frota Nacional de Petroleiros.",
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
    ideia: "Enquanto o Recôncavo e as refinarias costeiras estruturam a Petrobras, a escassez de reservas em terra empurra a exploração para a plataforma marítima.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lHub", "lPip", "lBas"] },
    s: [
      {
        y: 1955,
        v: [-38.4, -12.6, 5.5],
        t: "Formação técnica e Missão Link",
        x: [
          "**1955**: sem cursos de geologia de petróleo no Brasil, a Petrobras contrata o geólogo americano **Walter K. Link** (ex-chefe de exploração da Standard Oil of New Jersey) e cria o CENAP em convênio com universidades para formar geólogos e engenheiros brasileiros.",
          "**1951–1959**: o campo de **Água Grande** multiplica a extração baiana, que salta de 2,5 kbpd (1953) para mais de 80 kbpd (1960), ainda distante do consumo nacional."
        ],
        o: "no gráfico de bacias, toda a curva brasileira dos anos 1950 vem de uma única província: o Recôncavo Baiano.",
        hl: { b: ["Recôncavo"], f: ["Água Grande", "Candeias", "Dom João"] },
        ch: { m: "b", f: "o", r: [1950, 1968], k: "Recôncavo" }
      },
      {
        y: 1960,
        v: [-46.0, -14.0, 3.0],
        t: "Limites em terra e criação da OPEP",
        x: [
          "**Agosto de 1960**: após cinco anos de sondagens na Amazônia e no Paraná, o [**Relatório Link**](https://pt.wikipedia.org/wiki/Relat%C3%B3rio_Link) avalia como baixo o potencial das bacias terrestres interiores e recomenda focar nas bacias costeiras, na **plataforma continental** e no exterior — gerando forte polêmica nacionalista.",
          "**Setembro de 1960**: em Bagdá, Arábia Saudita, Irã, Iraque, Kuwait e Venezuela fundam a **OPEP** para defender a renda dos países exportadores frente às grandes petroleiras."
        ],
        o: "no gráfico, a produção doméstica fica abaixo de 100 kbpd até meados da década de 1960 enquanto o país depende cada vez mais do óleo do Oriente Médio e da Venezuela.",
        hl: { b: ["Recôncavo"], m: [[44.4, 33.3, "Bagdá (fundação da OPEP, 1960)"]] },
        ch: { m: "", r: [1953, 1973], a: [[1960, "Relatório Link / OPEP"]] }
      },
      {
        y: 1963,
        v: [-36.96, -10.65, 6.0],
        t: "Carmópolis: maior campo terrestre",
        x: [
          "**Outubro de 1963**: concentrando esforços nas bacias costeiras do Nordeste, geólogos brasileiros descobrem **Carmópolis** (SE), com volume original de ≈ 1,15 bilhão de barris de óleo pesado.",
          "Maior campo em terra já achado no Brasil, Carmópolis rompe a exclusividade baiana e aponta a continuidade geológica rumo ao mar raso adjacente."
        ],
        o: "a fronteira produtora sobe do Recôncavo para a Bacia de Sergipe-Alagoas.",
        hl: { b: ["Sergipe-Alagoas", "Recôncavo"], f: ["Carmópolis"] },
        ch: { m: "b", f: "o", r: [1955, 1975], k: "Sergipe-Alagoas" }
      },
      {
        y: 1968,
        v: [-44.8, -21.3, 2.8],
        t: "Parque estatal de refino",
        x: [
          "**1950–1955**: como importar petróleo bruto custava bem menos divisas do que importar gasolina e diesel prontos, a prioridade inicial foi refinar no país: após **Mataripe (BA, 1950)**, entra em operação em 1955 a **Refinaria Presidente Bernardes (RPBC)**, em Cubatão (SP).",
          "**1961–1968**: a Petrobras inaugura **REDUC** (RJ, 1961), **REGAP** (MG, 1968) e **REFAP** (RS, 1968), acompanhando a industrialização e a expansão rodoviária."
        ],
        o: "as refinarias instalam-se perto dos grandes centros consumidores e portos do Sudeste e Sul; no gráfico de comércio, veja o salto das importações de petróleo bruto (sobretudo da Venezuela, Arábia Saudita e Iraque) para abastecê-las.",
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
          "**Setembro de 1968**: a plataforma autoelevatória *Petrobras I* — construída no Brasil — descobre **Guaricema**, a ≈ 30 metros de lâmina d'água na costa de Sergipe.",
          "Primeira jazida comercial marítima do país, Guaricema confirma o potencial da plataforma continental apontado por Link e inicia a trajetória offshore nacional."
        ],
        o: "pela primeira vez um campo produtor surge fora do continente, abrindo o ciclo marítimo que redefiniria a geografia energética do Brasil.",
        hl: { b: ["Sergipe-Alagoas"], f: ["Guaricema", "Carmópolis"] },
        ch: { m: "", r: [1960, 1975], a: [[1968, "Guaricema (1º mar)"]] }
      }
    ]
  },

  {
    id: "c3",
    t: "Choques externos, Campos e Proálcool",
    sub: "1968–1984 · crise de importação, Garoupa e etanol",
    ideia: "Importando cerca de 80% do petróleo consumido quando explode o choque de 1973, o Brasil responde com o Proálcool, contratos de risco, a Braspetro e a Bacia de Campos.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lHub", "lPip", "lBas", "lRel"] },
    s: [
      {
        y: 1973,
        v: [41.5, 28.5, 3.0],
        t: "Choque de 1973 e dependência externa",
        x: [
          "**Outubro de 1973**: na Guerra do Yom Kippur, o embargo árabe e os cortes da OPEP quadruplicam o barril (de ≈ US$ 3 para US$ 12). Em pleno “Milagre Econômico” e com a **REPLAN** recém-inaugurada (1972), o Brasil importava **≈ 80%** do petróleo que consumia.",
          "A fatura de óleo vindo da **Arábia Saudita** e do **Iraque** pressiona severamente as reservas cambiais e o endividamento externo."
        ],
        o: "no gráfico, o preço internacional dispara em 1973 enquanto a produção brasileira mal chegava a 170 kbpd.",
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
          "**Novembro de 1974**: após achados modestos no Espírito Santo (1969) e na Bacia Potiguar (1973), o poço 1-RJS-9A descobre **Garoupa** a ≈ 120 m de profundidade no litoral norte fluminense, inaugurando a **Bacia de Campos**.",
          "Para ganhar tempo e economizar divisas, a Petrobras implanta em **Enchova** (1977) sistemas antecipados de produção flutuante em vez de aguardar plataformas fixas."
        ],
        o: "o eixo exploratório transfere-se do Nordeste para o Sudeste, próximo às maiores refinarias e mercados do país.",
        hl: { b: ["Campos", "Espírito Santo", "Potiguar"], f: ["Garoupa", "Enchova", "Namorado"] },
        ch: { m: "b", f: "o", r: [1970, 1986], k: "Campos", a: [[1974, "Garoupa"]] }
      },
      {
        y: 1975,
        v: [-46.4, -23.9, 4.3],
        t: "Proálcool e contratos de risco",
        x: [
          "**Outubro de 1975**: sem revogar a Lei nº 2.004, o presidente Ernesto Geisel autoriza **contratos de risco** com petroleiras estrangeiras; em 1979, a Pecten (Shell) descobre gás em **Merluza**, primeiro campo comercial da Bacia de Santos.",
          "**Novembro de 1975**: o Decreto nº 76.593 cria o **Proálcool**, financiando destilarias de cana-de-açúcar para misturar etanol anidro à gasolina e reduzir a importação de derivados."
        ],
        o: "o Brasil combina substituição agrícola de gasolina em terra com abertura seletiva de sísmica e perfuração na costa.",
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
          "**1972–1976**: criada em 1972 para obter óleo próprio no exterior, a subsidiária **Braspetro** descobre em 1976 o supergigante de **Majnoon**, no sul do Iraque, com bilhões de barris em reserva.",
          "**1979**: diante da nacionalização plena iraquiana e da iminência da guerra com o Irã, Bagdá renegocia o contrato, indenizando os investimentos brasileiros com fornecimento garantido de óleo bruto."
        ],
        o: "a vulnerabilidade externa levou a estatal brasileira a prospectar diretamente no Golfo Pérsico, então seu maior fornecedor.",
        hl: { c: ["Iraque"], m: [[47.6, 30.9, "Majnoon (Iraque, 1976)"]] }
      },
      {
        y: 1979,
        v: [8.0, 9.0, 0.68],
        t: "Segundo choque e carro a álcool",
        x: [
          "**1979–1980**: a Revolução Iraniana e a Guerra Irã-Iraque dobram novamente a cotação do barril e interrompem embarques iraquianos, que respondiam por quase metade do óleo importado pelo Brasil.",
          "O governo lança a **Fase II do Proálcool**, com incentivos fiscais ao automóvel 100% movido a etanol hidratado, e inaugura em 1980 a refinaria **REVAP** no Vale do Paraíba."
        ],
        o: "no gráfico, o maior pico real do barril do século XX, em 1979–1980, coincide com a arrancada simultânea do etanol e da Bacia de Campos.",
        hl: { c: ["Irã", "Iraque"], h: ["REVAP (São José dos Campos, SP)"] },
        ch: { m: "", r: [1973, 1988], b: [1979, 1981], a: [[1979, "2º choque / carro a álcool"]], big: 1 }
      },
      {
        y: 1981,
        v: [-41.8, -22.4, 5.2],
        t: "Campos supera a produção baiana",
        x: [
          "**1981–1985**: com Garoupa, Enchova e Namorado conectados ao **Terminal de Cabiúnas** (Macaé, 1982), a **Bacia de Campos** ultrapassa o Recôncavo e leva o Brasil a romper a marca de **500 kbpd** em 1985.",
          "Em terra, **Fazenda Belém** (1980) e **Canto do Amaro** (1985) firmam a Bacia Potiguar como segundo polo onshore do Nordeste."
        ],
        o: "no gráfico de bacias, a curva azul de Campos cruza a do Recôncavo e assume a liderança nacional por mais de três décadas.",
        hl: { b: ["Campos", "Potiguar", "Recôncavo"], f: ["Garoupa", "Enchova", "Namorado", "Canto do Amaro", "Fazenda Belém"], h: ["Terminal de Cabiúnas (Macaé, RJ)"] },
        ch: { m: "b", f: "o", r: [1974, 1990], k: "Campos" }
      }
    ]
  },

  {
    id: "c4",
    t: "Salto para águas profundas",
    sub: "1984–1997 · Albacora, Marlim, Urucu e Roncador",
    ideia: "Sem tecnologia disponível no mercado mundial para produzir além de 400 metros no mar, a Petrobras desenvolve engenharia submarina própria e muda de escala.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lHub", "lPip", "lBas"] },
    s: [
      {
        y: 1984,
        v: [-40.0, -22.1, 5.8],
        t: "Albacora abre as águas profundas",
        x: [
          "**Setembro de 1984**: na borda mais afastada de Campos, a Petrobras descobre o campo gigante de **Albacora**, estendendo-se de 250 m a mais de 1.000 m de lâmina d'água — além do alcance dos mergulhadores e das plataformas fixas.",
          "**1986**: o contrachoque promovido pela Arábia Saudita derruba o Brent abaixo de US$ 15, aliviando o balanço externo brasileiro, mas reduzindo a vantagem econômica do Proálcool."
        ],
        o: "no gráfico, o tombo internacional do barril em 1986 ocorre justamente quando o Brasil descobre reservas gigantes no mar profundo.",
        hl: { b: ["Campos"], f: ["Albacora"] },
        ch: { m: "", r: [1980, 1995], a: [[1984, "Albacora"], [1986, "contrachoque"]] }
      },
      {
        y: 1985,
        v: [-40.1, -22.4, 5.8],
        t: "Marlim e engenharia submarina própria",
        x: [
          "**Fevereiro de 1985**: o poço 1-RJS-219 revela o supergigante de **Marlim** entre 600 m e 1.000 m de profundidade, seguido por **Marlim Sul** e **Marlim Leste** (1987).",
          "**1986**: coordenado pelo CENPES, nasce o **PROCAP**, viabilizando árvores de natal molhadas operadas por robôs, linhas flexíveis e navios-plataforma **FPSO**."
        ],
        o: "no gráfico de bacias, após a fase de engenharia submarina (1985–1991), a entrada do complexo de Marlim dobra a produção brasileira ao longo dos anos 1990 (de ≈ 650 para 1.275 kbpd em 2000).",
        hl: { b: ["Campos"], f: ["Marlim", "Marlim Sul", "Marlim Leste", "Albacora"] },
        ch: { m: "b", f: "o", r: [1984, 2000], b: [1991, 2000], a: [[1985, "descoberta"], [1991, "Marlim produz"]], k: "Campos", big: 1 }
      },
      {
        y: 1986,
        v: [-65.3, -4.85, 4.8],
        t: "Urucu: óleo e gás na Amazônia",
        x: [
          "**Outubro de 1986**: em Coari (AM), na **Bacia do Solimões**, a Petrobras descobre **Urucu** — maior reserva terrestre provada de petróleo leve e gás natural do Brasil.",
          "Em plena floresta amazônica, o óleo passa a descer por duto e balsas até a refinaria de Manaus (**REMAN**), enquanto o gás aguarda até 2009 por um gasoduto tronco."
        ],
        o: "Urucu destaca-se no interior da Amazônia como polo isolado de óleo leve de alta qualidade, distante da malha costeira.",
        hl: { b: ["Solimões"], f: ["Urucu (Rio Urucu / Leste)"], h: ["REMAN (Manaus, AM)"] }
      },
      {
        y: 1994,
        p: "a",
        v: [-42.6, -23.5, 4.6],
        t: "Campos em produção e gás em Santos",
        x: [
          "**1987–1994**: os gigantes de águas profundas da **Bacia de Campos** passam a produzir — **Albacora** (1987) e **Marlim** (1991) —, consolidando o mar como motor da produção nacional; **Barracuda / Caratinga** só entraria em 1997.",
          "**1992–1993**: na **Bacia de Santos**, entra em operação o campo de gás de **Merluza** (herdado dos contratos de risco), inaugurando a produção comercial da bacia que depois lideraria o Pré-Sal."
        ],
        o: "no mapa, a produção offshore consolida-se na Bacia de Campos enquanto Santos dá seus primeiros passos com o gás de Merluza.",
        hl: { b: ["Campos", "Santos"], f: ["Marlim", "Albacora", "Merluza"] },
        ch: { m: "b", f: "o", r: [1985, 1998], k: "Campos" }
      },
      {
        y: 1995,
        v: [-47.9, -15.8, 4.2],
        t: "Quebra do monopólio (EC nº 9)",
        x: [
          "**9 de novembro de 1995**: o Congresso promulga a **Emenda Constitucional nº 9**, flexibilizando o monopólio instituído em 1953: o **subsolo** segue sob domínio da União, mas a pesquisa, a lavra e o refino deixam de ser exclusividade da Petrobras.",
          "A União passa a poder contratar empresas privadas e estrangeiras para dividir investimentos bilionários em águas profundas, preparando o terreno para a Lei do Petróleo de 1997."
        ],
        o: "no gráfico, a produção nacional caminha rumo a 1.000 kbpd na virada institucional que encerra quatro décadas de exclusividade da Petrobras.",
        hl: { m: [[-47.88, -15.79, "Brasília (Congresso · EC nº 9, 1995)"]] },
        ch: { m: "", r: [1985, 2000], b: [1995, 1997], a: [[1995, "EC nº 9"]] }
      },
      {
        y: 1996,
        v: [-39.9, -21.9, 5.8],
        t: "Roncador chega às águas ultraprofundas",
        x: [
          "**Outubro de 1996**: a Petrobras descobre o gigante de **Roncador**, entre 1.500 m e 1.900 m de lâmina d'água no norte da Bacia de Campos, levando a engenharia submarina brasileira às **águas ultraprofundas**.",
          "A escala bilionária de capital exigida por campos cada vez mais profundos acelera o desenho do novo modelo regulatório de concessões."
        ],
        o: "Roncador ocupa a borda mais profunda de Campos às vésperas da abertura do mercado em 1997.",
        hl: { b: ["Campos"], f: ["Roncador", "Marlim"] },
        ch: { m: "b", f: "o", r: [1988, 2002], k: "Campos" }
      }
    ]
  },

  {
    id: "c5",
    t: "Abertura, gás boliviano e autossuficiência",
    sub: "1997–2006 · Lei do Petróleo, GASBOL e plataforma P-50",
    ideia: "A Lei do Petróleo cria a ANP e atrai concorrentes, o GASBOL incorpora o gás andino à indústria e a P-50 iguala a produção nacional ao consumo de óleo bruto.",
    L: { p: "a", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lBas", "lFlow"] },
    s: [
      {
        y: 1997,
        v: [-43.2, -22.9, 4.4],
        t: "Lei do Petróleo, ANP e concessões",
        x: [
          "**6 de agosto de 1997**: a **Lei nº 9.478 (Lei do Petróleo)** cria o **CNPE** e a agência reguladora **ANP**, instituindo leilões competitivos sob regime de **concessão** e cobrança de royalties e participação especial.",
          "**1998–2000**: a Petrobras cria a subsidiária logística **Transpetro** (1998), lista suas ações na Bolsa de Nova York (2000) e passa a disputar e dividir blocos com Shell, Chevron, Equinor, Repsol e Galp."
        ],
        o: "no gráfico de empresas, a abertura de 1997 prepara a entrada gradual de operadoras privadas ao lado da Petrobras.",
        hl: { b: ["Campos", "Santos", "Espírito Santo"] },
        hc: "petrobras",
        ch: { m: "e", f: "o", r: [1995, 2025], b: [1997, 2025], a: [[1997, "Lei do Petróleo"], [2003, "1ª privada (Shell)"]] }
      },
      {
        y: 1999,
        v: [-55.0, -23.6, 2.2],
        t: "GASBOL traz o gás da Bolívia",
        x: [
          "**Julho de 1999**: entra em operação o **GASBOL (Bolívia–Brasil)**, com ≈ 3.150 km entre Santa Cruz de la Sierra, Paulínia (SP) e Canoas (RS), operado no trecho brasileiro pela **TBG**.",
          "Com capacidade de ≈ 30 Mm³/d, o duto eleva a fatia do gás natural na indústria paulista e sulista e viabiliza usinas termelétricas após o racionamento elétrico de 2001."
        ],
        o: "no gráfico de comércio, o GASBOL inaugura as importações em larga escala de gás natural por gasoduto.",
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
          "**15–20 de março de 2001**: explosões em uma coluna da **P-36** — então a maior plataforma semissubmersível de produção do mundo, instalada em **Roncador** — matam 11 petroleiros e levam ao naufrágio da unidade.",
          "O desastre leva a uma ampla reforma de segurança operacional e consolida a preferência por navios-plataforma **FPSO** nos grandes projetos em águas ultraprofundas."
        ],
        o: "no gráfico, o acidente da P-36 freia temporariamente a rampa de produção de Roncador em 2001.",
        hl: { f: ["Roncador"], b: ["Campos"] },
        ch: { m: "", r: [1997, 2007], a: [[2001, "naufrágio P-36"]] }
      },
      {
        y: 2002,
        v: [-40.0, -21.3, 5.6],
        t: "Espírito Santo, privadas e carro flex",
        x: [
          "**2001–2004**: a descoberta de **Jubarte** abre o **Parque das Baleias** na porção capixaba de Campos, enquanto **Golfinho** avança no Espírito Santo e estrangeiras desenvolvem **Frade** (Chevron), Parque das Conchas (Shell) e **Peregrino**.",
          "**2003**: a indústria automobilística lança no Brasil o motor **flex fuel** (gasolina e etanol em qualquer proporção), revitalizando a cadeia canavieira sem subsídios diretos."
        ],
        o: "a mancha produtora offshore expande-se continuamente do Rio de Janeiro para a costa do Espírito Santo.",
        hl: { b: ["Campos", "Espírito Santo"], f: ["Jubarte (Parque das Baleias)", "Frade", "Golfinho", "Peregrino"] }
      },
      {
        y: 2006,
        v: [-61.0, -18.5, 4.0],
        t: "Crise na Bolívia e aposta no GNL",
        x: [
          "**1º de maio de 2006**: o presidente Evo Morales decreta a nacionalização dos hidrocarbonetos na **Bolívia** e ocupa instalações da Petrobras — que havia comprado duas refinarias locais em 1999 (Cochabamba e Santa Cruz) —, forçando a venda dessas unidades ao Estado boliviano e o reajuste no gás do GASBOL.",
          "A exposição a um único fornecedor externo leva o Brasil a contratar navios regaseificadores de **GNL** e a acelerar o gasoduto **GASENE** para integrar Sudeste e Nordeste."
        ],
        o: "no gráfico de comércio, a Bolívia concentra 100% do gás importado pelo Brasil até a estreia do GNL em 2009.",
        hl: { c: ["Bolívia"], p: ["GASBOL (Bolívia–Brasil)", "GASENE (Cacimbas–Catu)"] },
        ch: { m: "t", f: "g", r: [1999, 2012], a: [[2006, "nacionalização Bolívia"]] }
      },
      {
        y: 2006,
        v: [-39.8, -22.1, 5.6],
        t: "P-50: autossuficiência em óleo bruto",
        x: [
          "**21 de abril de 2006**: a entrada em operação do FPSO **P-50** em **Albacora Leste** faz a produção nacional superar ≈ 1.800 kbpd, igualando em volume o consumo interno de petróleo.",
          "Como a maior parte do óleo de Campos era pesada e parte das refinarias precisava de frações leves, o país passa a exportar petróleo pesado e importar óleo leve e diesel."
        ],
        o: "no gráfico de comércio, a linha tracejada de saldo líquido (exportação − importação) cruza o zero em 2006–2007: quando a exportação (≈ 370 → 420 kbpd) iguala e supera a importação (≈ 395 → 412 kbpd), a produção nacional iguala e supera o consumo interno.",
        hl: { f: ["Albacora Leste", "Marlim", "Roncador"], b: ["Campos"] },
        ch: { m: "t", f: "o", r: [1995, 2012], b: [2006, 2007], a: [[2006, "P-50 (autossuficiência)"]], net: 1, big: 1 }
      }
    ]
  },

  {
    id: "c6",
    t: "Descoberta e partilha do Pré-Sal",
    sub: "2006–2014 · Tupi, Cessão Onerosa (Búzios), partilha e royalties",
    ideia: "Abaixo de dois mil metros de mar e dois mil metros de sal, reservatórios carbonáticos gigantes levam o Brasil ao primeiro escalão mundial e motivam o regime de partilha.",
    L: { p: "a", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lBas", "lPresal", "lLng", "lFlow"] },
    s: [
      {
        y: 2007,
        v: [-42.8, -25.4, 5.3],
        t: "Tupi revela o Pré-Sal em Santos",
        x: [
          "**2006–2007**: perfurando a quase 300 km da costa e mais de 5.000 metros abaixo do nível do mar, o consórcio Petrobras (65%), **BG/Shell** (25%) e **Galp** (10%) descobre **Tupi (Lula)**, anunciado em novembro de 2007 com 5 a 8 bilhões de boe recuperáveis.",
          "Sob uma muralha de sal que preservou óleo leve de alta produtividade, Tupi e **Sapinhoá** (2008) irão deslocar o eixo nacional de Campos para a **Bacia de Santos**."
        ],
        o: "no gráfico de produção de petróleo por bacia, Santos inicia em Tupi a escalada que irá deslocar o eixo nacional de Campos para Santos, tornando-a a maior província petrolífera do Atlântico Sul.",
        hl: { b: ["Santos"], f: ["Tupi (Lula)", "Sapinhoá"] },
        hc: "galp",
        ch: { m: "b", f: "o", r: [2005, 2022], b: [2010, 2022], a: [[2007, "Tupi / Pré-Sal"]], k: "Santos" }
      },
      {
        y: 2010,
        v: [-46.0, -14.0, 3.3],
        t: "Primeiros terminais de GNL e malha unificada",
        x: [
          "**2009**: entram em operação os terminais flutuantes de regaseificação de **Pecém (CE)** e **Baía de Guanabara (RJ)**, garantindo gás flexível para termelétricas em anos de seca, além do gasoduto amazônico **Urucu–Coari–Manaus**.",
          "**2010**: o gasoduto **GASENE** (Cacimbas–Catu, ≈ 1.387 km) conecta pela primeira vez a malha de gás do Sudeste à do Nordeste."
        ],
        o: "no mapa, os terminais de GNL na costa e o GASENE integram Sudeste e Nordeste; no gráfico de comércio de gás, veja a diversificação das importações — além da Bolívia, o Brasil passa a receber GNL de Catar, Trinidad e Tobago, Nigéria e EUA.",
        hl: { p: ["Urucu–Coari–Manaus", "GASENE (Cacimbas–Catu)"], l: ["GNL Baía de Guanabara (RJ)", "GNL Pecém (CE)"], f: ["Urucu (Rio Urucu / Leste)", "Manati"] },
        ch: { m: "t", f: "g", r: [2005, 2016], b: [2009, 2015], a: [[2009, "GNL / Urucu"], [2010, "GASENE"]] }
      },
      {
        y: 2010,
        v: [-42.5, -24.7, 5.3],
        t: "Cessão Onerosa, Búzios e capitalização",
        x: [
          "**Maio–setembro de 2010**: logo após a descoberta do gigante de **Búzios** (poço Franco), a Petrobras realiza oferta recorde de ações de **US$ 70 bilhões** e paga US$ 42,5 bilhões à União pelo direito de extrair 5 bilhões de barris na **Cessão Onerosa** (**Búzios**, **Atapu**, **Sépia** e **Itapu**).",
          "Em paralelo, empréstimo de US$ 10 bilhões do Banco de Desenvolvimento da **China** (2009) vincula financiamento a embarques de longo prazo para refinarias chinesas."
        ],
        o: "no gráfico de comércio, a China ultrapassa os Estados Unidos em 2010 como principal destino do petróleo brasileiro.",
        hl: { b: ["Santos"], f: ["Búzios", "Atapu", "Sépia", "Itapu"], c: ["China"] },
        ch: { m: "t", f: "o", r: [2007, 2016], k: "China", a: [[2010, "Cessão Onerosa / Búzios"]] },
        tr: 1
      },
      {
        y: 2010,
        v: [-42.2, -24.5, 5.2],
        t: "Regime de partilha e Fundo Social",
        x: [
          "**Dezembro de 2010**: diante do baixíssimo risco exploratório no **Polígono do Pré-Sal**, a **Lei nº 12.351** institui a **Partilha de Produção** para áreas ainda não licitadas: após descontar o custo, o excedente em óleo é dividido com a União.",
          "A lei cria o **Fundo Social**, a estatal **PPSA** (instalada em 2013) para gerir o óleo da União e define a Petrobras como operadora obrigatória com mínimo de 30%."
        ],
        o: "três regimes passam a coexistir lado a lado em Santos: Concessão (Tupi), Cessão Onerosa (Búzios) e Partilha (Mero) — e, a partir dos leilões de volumes excedentes (2019–2021) e acordos de coparticipação/unitização, regimes diferentes passariam a conviver até dentro do mesmo campo (como Cessão Onerosa e Partilha em Búzios, Atapu e Sépia).",
        hl: { b: ["Santos", "Campos"], f: ["Búzios", "Tupi (Lula)", "Mero (Libra)"] },
        hc: "petrobras"
      },
      {
        y: 2011,
        v: [-44.0, -24.0, 5.0],
        t: "Rota 1 e reinjeção do gás",
        x: [
          "**2011**: entram em operação o campo de **Mexilhão** e o gasoduto submarino **Rota 1 (Pré-Sal–Caraguatatuba)**, levando o gás associado de Tupi e Sapinhoá ao mercado paulista.",
          "Como o óleo do Pré-Sal traz elevado teor de gás e CO₂ a grande distância da costa, cerca de metade do gás bruto passa a ser **reinjetada** nos reservatórios para manter a pressão e elevar a extração de petróleo."
        ],
        o: "no gráfico de bacias em gás, a oferta líquida de Santos sobe com a Rota 1, mas fica aquém da produção bruta devido à reinjeção.",
        hl: { p: ["Rota 1 (Pré-Sal–Caraguatatuba)", "Gasoduto Mexilhão"], f: ["Mexilhão", "Tupi (Lula)", "Sapinhoá"] },
        ch: { m: "b", f: "g", r: [2009, 2018], k: "Santos" }
      },
      {
        y: 2012,
        v: [-43.0, -22.6, 4.4],
        t: "A disputa dos royalties",
        x: [
          "**30 de novembro de 2012**: a **Lei nº 12.734** redistribui os royalties e a participação especial do petróleo extraído no mar, ampliando a fatia de estados e municípios **não produtores**; a presidente Dilma Rousseff veta a aplicação às concessões já em vigor.",
          "**Março de 2013**: o Congresso derruba os vetos (7 de março) e, em 18 de março, a ministra **Cármen Lúcia**, do STF, suspende a nova divisão em liminar, em ação do governo do **Rio de Janeiro**. O mérito só começou a ser julgado em maio de 2026 e, após pedido de vista, seguia sem decisão final no fim de 2026: até lá vale a divisão anterior, mais favorável aos produtores."
        ],
        o: "no mapa, as bacias de Campos e Santos ficam em frente ao Espírito Santo, ao Rio e a São Paulo — é essa vizinhança que define quem é tratado como “produtor” na divisão dos royalties.",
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
          "**Outubro de 2013**: o primeiro leilão de partilha outorga o supergigante de **Mero (bloco de Libra)** ao consórcio Petrobras (40%), **Shell** (20%), **TotalEnergies** (20%), **CNOOC** (10%) e **CNPC** (10%).",
          "No mesmo ano, **Gavião Real** inaugura a produção na **Bacia do Parnaíba** (MA), firmando o modelo *reservoir-to-wire* da **Eneva**: gás terrestre gerando eletricidade na boca do poço."
        ],
        o: "Mero reúne estatais chinesas e majors europeias no Pré-Sal, enquanto o Parnaíba abre um polo termelétrico no interior do Nordeste.",
        hl: { f: ["Mero (Libra)", "Parque dos Gaviões (Gavião Real)"], b: ["Santos", "Parnaíba"], c: ["China", "França", "Reino Unido"] },
        hc: "eneva"
      }
    ]
  },

  {
    id: "c7",
    t: "Crise, venda de ativos e novos atores",
    sub: "2014–2022 · Lava Jato, desinvestimentos, majors e independentes",
    ideia: "A queda do barril e a Lava Jato forçam a Petrobras a vender dutos, refinarias e campos maduros e encerram sua operação obrigatória na partilha, pluralizando o setor.",
    L: { p: "a", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lBas", "lPresal", "lLng", "lFlow"] },
    s: [
      {
        y: 2014,
        v: [-43.2, -22.9, 4.6],
        t: "Lava Jato e queda do barril",
        x: [
          "**Março de 2014**: a **Operação Lava Jato** revela cartel e corrupção em grandes obras de refino (**RNEST**, Comperj) e encomendas de sondas, provocando baixas contábeis bilionárias na Petrobras.",
          "**2014–2016**: a expansão do *shale* nos EUA e a disputa de mercado da OPEP derrubam o Brent de mais de US$ 100 para abaixo de US$ 40, agravando a dívida líquida da estatal, então superior a US$ 100 bilhões."
        ],
        o: "no gráfico, o preço do Brent desaba em 2014–2016 enquanto a curva física de petróleo continua subindo graças aos poços altamente produtivos do Pré-Sal.",
        hl: { h: ["RNEST (Ipojuca/Suape, PE)", "Complexo Boaventura / Itaboraí (RJ)"] },
        ch: { m: "", r: [2010, 2020], b: [2014, 2016], a: [[2014, "Lava Jato e queda do Brent"]], big: 1 }
      },
      {
        y: 2016,
        v: [-42.5, -24.8, 5.2],
        t: "Fim da operação única e paridade de preços",
        x: [
          "**Novembro de 2016**: a **Lei nº 13.365** retira a obrigação de a Petrobras operar todos os blocos de partilha (garantindo-lhe direito de preferência), destravando novos leilões com liderança estrangeira.",
          "**2016**: em fevereiro parte do terminal de Sabine Pass a primeira carga de GNL de *shale* exportada pelos EUA, que chega ao Brasil em março; em outubro, a Petrobras adota o **PPI (Preço de Paridade de Importação)** nas refinarias."
        ],
        o: "no gráfico, a recuperação gradual do Brent após 2016 passa a ser repassada diretamente aos combustíveis domésticos via PPI.",
        hl: { b: ["Santos"], l: ["GNL Baía de Guanabara (RJ)"], c: ["Estados Unidos"] },
        ch: { m: "", r: [2012, 2022], a: [[2016, "Lei 13.365 / PPI"]] }
      },
      {
        y: 2017,
        v: [-41.0, -14.5, 3.9],
        t: "Venda dos gasodutos e Rota 2",
        x: [
          "Há dois tipos de gasoduto nesta parada. O de **escoamento** (como as **Rotas**) traz o gás bruto das plataformas até a costa, onde ele é tratado. O de **transporte** leva o gás já tratado, por terra, até as distribuidoras e os grandes consumidores.",
          "**Transporte à venda (2016–2019)**: para reduzir a dívida, a Petrobras vende suas duas transportadoras. A **NTS** (em azul) reúne a rede de Rio, São Paulo e Minas, como o GASCAR, e vai para a Brookfield e a Itaúsa em 2017. A **TAG** (em roxo) reúne a rede de Macaé (RJ) ao Ceará, com o GASENE, além do duto Urucu–Manaus, e vai para a Engie e o fundo CDPQ em 2019.",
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
          "**2018–2021**: após iniciar produção em abril de 2018, **Búzios** protagoniza em novembro de 2019 o leilão do excedente da Cessão Onerosa (bônus recorde de R$ 68,2 bilhões), vencido pela Petrobras com **CNOOC** e **CNPC**; em 2021, **Sépia** e **Atapu** atraem TotalEnergies, Shell, Petronas e QatarEnergy.",
          "Após comprar o BG Group (2016), a **Shell** consolida-se como maior parceira privada no país, e a **Equinor** lidera o campo de **Bacalhau** (com **ExxonMobil** e **Galp**) e o projeto de gás **Raia (BM-C-33)** (com **Repsol Sinopec** e **Petrobras**)."
        ],
        o: "no gráfico de empresas, crescem rapidamente as fatias de Shell, TotalEnergies, Equinor, Galp, CNOOC e CNPC no Pré-Sal.",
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
          "Em paralelo, em **2021–2022**, a Petrobras vende as refinarias **RLAM / Mataripe** (BA, para a Acelen/Mubadala) e **REMAN** (AM, para o Grupo Atem)."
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
          "**2019–2025**: petroleiras independentes compram campos pós-sal e terrestres desinvestidos para frear seu declínio natural: na Bacia de Campos, a **PRIO** reúne **Polvo / Tubarão Martelo**, **Frade**, **Albacora Leste** (2023) e **Peregrino** (2024–2025).",
          "**3R Petroleum** e **Enauta** — unidas na **Brava Energia** em 2024 — assumem polos em Potiguar, Recôncavo, Espírito Santo e **Papa-Terra**, enquanto **Karoon** opera Baúna (Santos) e **Eneva** desenvolve **Azulão** (AM)."
        ],
        o: "no gráfico de empresas, operadoras independentes brasileiras passam a sustentar a sobrevida das bacias maduras.",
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
    ideia: "Consolidado entre os oito maiores produtores globais, o Brasil bate recordes puxado por Búzios, amplia o gás pela Rota 3 e confirma petróleo na Foz do Amazonas.",
    L: { p: "a", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lBas", "lLng", "lFlow", "lSea"] },
    s: [
      {
        y: 2023,
        v: [-35.0, 5.0, 1.4],
        t: "Óleo para a China e diesel da Rússia",
        x: [
          "**2023–2024**: após o embargo europeu aos derivados russos, o Brasil passa a comprar **óleo diesel da Rússia** com desconto (≈ 60%–65% do diesel importado em 2024), enquanto a **China** absorve quase metade das exportações brasileiras de óleo bruto.",
          "**2023**: em maio a Petrobras substitui o PPI estrito por política comercial própria; em novembro, o país é convidado a aderir à Carta de Cooperação da **OPEP+** (adesão aprovada pelo CNPE em fevereiro de 2025), sem cotas de corte."
        ],
        o: "no gráfico de comércio, destaca-se o duplo movimento: superávit crescente de óleo bruto rumo à Ásia e entrada de diesel russo.",
        hl: { c: ["China", "Rússia", "Estados Unidos", "Países Baixos"], h: ["Porto do Açu (T-OIL, RJ)", "TEBAR (São Sebastião, SP)"], s: ["Diesel (Rússia / Báltico) → Brasil (2023+)"] },
        ch: { m: "t", f: "o", r: [2018, 2025], k: ["China", "Rússia"], a: [[2023, "diesel russo / fim PPI"]], big: 1 },
        tr: 1
      },
      {
        y: 2023,
        v: [-49.5, -20.0, 3.5],
        t: "Leilão de Pelotas no extremo sul",
        x: [
          "**Dezembro de 2023**: no 4º Ciclo da Oferta Permanente da ANP, a **Bacia de Pelotas** (RS/SC) registra 44 blocos arrematados por **Petrobras**, **Shell**, **Chevron** e **CNOOC**, atraídas pela semelhança geológica com as megadescobertas da Namíbia na margem africana oposta.",
          "**2024**: no segmento de campos maduros, consolida-se a fusão entre 3R Petroleum e Enauta na **Brava Energia**."
        ],
        o: "Pelotas abre uma fronteira exploratória em águas profundas no extremo sul, fora do eixo tradicional Campos–Santos.",
        hl: { b: ["Pelotas"], f: ["Papa-Terra", "Peroá / Cangoá"] },
        hc: "brava"
      },
      {
        y: 2024,
        v: [-42.6, -23.1, 5.8],
        t: "Rota 3 amplia escoamento do gás",
        x: [
          "**Setembro–novembro de 2024**: entram em operação o gasoduto **Rota 3** (~355 km) e a UPGN do **Complexo de Energias Boaventura** (antigo Comperj, em Itaboraí, RJ), acrescentando até ≈ 21 Mm³/d de processamento para o gás do Pré-Sal.",
          "No mesmo ano estreiam os terminais privados de regaseificação **TRSP (Santos, SP)** e **GNL Barcarena (PA)**, levando GNL pela primeira vez à Amazônia Oriental e à rede paulista."
        ],
        o: "a Rota 3 completa com as Rotas 1 e 2 os três corredores submarinos que ligam a Bacia de Santos ao continente.",
        hl: { p: ["Rota 3 (Pré-Sal–Itaboraí)", "Rota 1 (Pré-Sal–Caraguatatuba)", "Rota 2 (Pré-Sal–Cabiúnas)"], h: ["Complexo Boaventura / Itaboraí (RJ)"], l: ["TRSP (Santos, SP)", "GNL Barcarena (PA)"] },
        ch: { m: "", f: "g", r: [2018, 2025], a: [[2024, "Rota 3 e Boaventura"]] }
      },
      {
        y: 2025,
        v: [-42.4, -24.6, 5.5],
        t: "Búzios lidera produção acima de 1 milhão bpd",
        x: [
          "**Agosto–dezembro de 2025**: impulsionado pelo FPSO *Almirante Tamandaré* (225 kbpd nominais), **Búzios** supera **Tupi** em agosto como maior campo produtor do Brasil — e maior de águas profundas do mundo —, ultrapassa **1.000 kbpd** em outubro e recebe a plataforma **P-78** em dezembro.",
          "**Outubro de 2025**: na mesma bacia, a **Equinor** inicia a produção de **Bacalhau** (220 kbpd de capacidade), primeiro campo do Pré-Sal operado por estrangeira, ajudando o país a bater recorde anual de exportação."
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
          "**2025–2026**: avançam os dois maiores projetos domésticos de gás não associado em águas ultraprofundas: **Raia (BM-C-33)** em Campos (Equinor/Repsol/Petrobras, até 16 Mm³/d) e **Sergipe Águas Profundas (SEAP)** no Nordeste.",
          "Enquanto a produção da **Bolívia** encolhe, o gás de xisto de **Vaca Muerta**, na **Argentina**, começou em **2025** a chegar ao Brasil em pequenos volumes, pela rede boliviana e pelo **GASBOL**. Os dois países estudam como ampliar essa rota."
        ],
        o: "Raia, SEAP e o gás argentino desenham a substituição gradual do suprimento boliviano no Cone Sul.",
        hl: { f: ["Raia (BM-C-33)", "Sergipe Águas Profundas (SEAP)"], p: ["Raia (BM-C-33–Cabiúnas)", "GASBOL (Bolívia–Brasil)"], c: ["Argentina", "Bolívia"] },
        hc: "equinor"
      },
      {
        y: 2026,
        v: [-49.4, 2.5, 5.0],
        t: "Poço Morpho abre a Foz do Amazonas",
        x: [
          "**2026**: enquanto em Santos a entrada da **P-79** e o topo da P-78 levam **Búzios** além de 1,1 milhão de barris diários, a exploração volta-se para o extremo norte após licença ambiental concedida pelo Ibama (out. 2025).",
          "**Agosto–outubro de 2026**: a Petrobras identifica três intervalos com petróleo de boa qualidade no poço pioneiro **Morpho (bloco FZA-M-59)**, a 2.886 m de lâmina d'água e ≈ 175 km do Amapá, abrindo a avaliação da **Margem Equatorial** ao lado de **Guiana** e **Suriname**."
        ],
        o: "o Poço Morpho testa a continuidade geológica do corredor equatorial que transformou a Guiana em potência petrolífera.",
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
