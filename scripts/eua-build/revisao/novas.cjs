// Paradas novas do Atlas dos EUA (base: Yergin). "antes" = índice da parada ORIGINAL do capítulo diante da qual entra.
const P = (c, n) => ({ b: "The Prize", c, n, v: 1 });
const Q = (c, n) => ({ b: "The Quest", c, n, v: 1 });
module.exports = [
  {
    cap: "c2", antes: 0, q: [-122, 33, -102, 46],
    foto: { f: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Albert_B._Fall_c._1923.jpg/960px-Albert_B._Fall_c._1923.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail", c: "Albert B. Fall, secretário do Interior de Harding, que arrendou Teapot Dome e Elk Hills sem concorrência", a: "National Photo Company", l: "Domínio público", u: "https://commons.wikimedia.org/wiki/File:Albert_B._Fall_c._1923.jpg" },
    y: 1922, v: [-112.5, 39.5, 3.6], t: "Teapot Dome: o petróleo vira escândalo em Washington",
    x: [
      "Depois da Primeira Guerra, parte do petróleo americano ficava guardada como reserva naval: Teapot Dome, no Wyoming, e Elk Hills, na Califórnia. No governo de Warren Harding, o secretário do Interior, Albert Fall, um homem convencido de que as terras públicas deviam ser abertas aos negócios, conseguiu tirar as reservas das mãos da Marinha e passá-las ao seu ministério.",
      "Em **abril de 1922**, sem concorrência, Fall arrendou Teapot Dome a Harry Sinclair e Elk Hills a Edward Doheny, dois dos nomes mais conhecidos do petróleo, ambos homens que tinham se feito fora do mundo da Standard Oil. O negócio parecia bom demais. Walter Teagle, da Standard Oil de Nova Jersey, pediu a Albert Lasker, amigo do presidente, que avisasse Harding de que aquilo “cheirava mal”. Harding respondeu que, se Fall não fosse honesto, ele não servia para presidente.",
      "A prova veio devagar. Fall tinha reformado seu rancho no Novo México e comprado o vizinho com notas de cem dólares tiradas de uma latinha. Em **janeiro de 1924**, Doheny contou ao Senado que seu filho levara US$ 100 mil em dinheiro, “numa maletinha preta”, e insistiu que era um empréstimo a um velho amigo. A New Republic escreveu que Washington inteira andava com “óleo até os ombros”. Fall foi preso em **1931**, o primeiro ministro de Estado condenado e encarcerado por um crime cometido no cargo. Sinclair pegou seis meses e meio por desacato ao Senado, e Doheny foi absolvido."
    ],
    ref: [P("11", "From Shortage to Surplus: The Age of Gasoline")],
    fn: "Coordenadas aproximadas dos campos: USGS e BLM.",
    o: "Teapot Dome fica no centro do Wyoming, e Elk Hills, no Vale de San Joaquin, na Califórnia: as duas reservas navais que Fall arrendou.",
    hl: { m: [[-106.18, 43.27, "Teapot Dome (WY)"], [-119.5, 35.3, "Elk Hills (CA)"]] },
    ch: { m: "", f: "o", r: [1915, 1935], a: [[1922, "Teapot Dome"]] }
  },
  {
    cap: "c3", antes: 2, q: [-98, 12, 56, 46],
    foto: { f: "https://upload.wikimedia.org/wikipedia/commons/9/9b/Destruction_in_Port_Said.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled", c: "Destruição em Port Said depois da guerra de Suez de 1956", a: "Autor desconhecido", l: "Domínio público", u: "https://commons.wikimedia.org/wiki/File:Destruction_in_Port_Said.jpg" },
    y: 1956, v: [-35, 32, 2.3], t: "Suez: o Texas segura a oferta e nascem as cotas",
    x: [
      "Em julho de 1956, o Egito de Nasser nacionalizou o Canal de Suez, e em **29 de outubro** Israel invadiu o Sinai, seguido por britânicos e franceses. O petróleo do Oriente Médio, em grande parte, continuou a correr. O problema era o transporte: sem o canal, os petroleiros tinham de contornar o Cabo da Boa Esperança, e um navio levando óleo do hemisfério ocidental à Europa carregava o dobro do que levaria saindo do Golfo Pérsico. A saída foi redirecionar a frota e buscar petróleo na América.",
      "Os EUA tinham a folga que a Europa procurava, com muita capacidade parada nos poços. Mas a Texas Railroad Commission, o órgão de cotas do estado, quase não liberou aumento de produção no inverno de **1957**, temendo que estoques inchados derrubassem os preços. Eden e depois Macmillan protestaram pessoalmente, e o *Daily Express* estampou: “Sem petróleo extra, dizem os sábios do Texas”. O comissário Thompson respondeu que a Inglaterra ainda via os Estados Unidos como uma província.",
      "A crise deixou uma conta política em Washington. Com a queda de preços que veio depois, os produtores independentes intensificaram o lobby por proteção. Eisenhower, que preferia o livre comércio, tentou primeiro restrições “voluntárias” e chegou a sugerir que o governo estocasse óleo estrangeiro barato em poços esgotados, ideia que seu comitê rejeitou como impraticável. Em **10 de março de 1959**, ele afinal impôs cotas obrigatórias à importação, que durariam 14 anos e limitaram as compras externas a 9% do consumo."
    ],
    ref: [P("24", "The Suez Crisis"), P("26", "OPEC and the Surge Pot")],
    fn: "A data da nacionalização do canal (julho de 1956) é de referência geral; Yergin descreve o episódio no cap. 24.",
    o: "o canal de Suez liga o Mediterrâneo ao Mar Vermelho, e é por ele que o óleo do Golfo Pérsico chegava à Europa antes de a crise forçar o desvio pelo Cabo.",
    hl: { c: ["Egito", "Reino Unido", "França", "Israel"], s: ["Oriente Médio → EUA (importação histórica)"], m: [[32.3, 30.6, "Canal de Suez"]] },
    ch: { m: "", f: "o", r: [1948, 1972], a: [[1956, "Suez"], [1959, "Cotas de importação"]] }
  },
  {
    cap: "c4", antes: 2, q: [20, 14, 64, 42],
    foto: { f: "https://upload.wikimedia.org/wikipedia/commons/6/6e/Group_of_demonstrators_during_Iranian_Revolution.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled", c: "Manifestantes durante a Revolução Iraniana, em 1979", a: "iichs.ir (fotógrafo desconhecido)", l: "Domínio público", u: "https://commons.wikimedia.org/wiki/File:Group_of_demonstrators_during_Iranian_Revolution.jpg" },
    y: 1979, v: [50, 30, 3.0], t: "Revolução iraniana, filas nos postos e Doutrina Carter",
    x: [
      "No fim de 1978, as exportações do Irã, o segundo maior exportador do mundo, pararam por causa da revolução. Outros países aumentaram a produção, e a Arábia Saudita passou de 8,5 para 10,5 milhões de barris por dia, mas no primeiro trimestre de 1979 o mundo livre produzia cerca de 2 milhões a menos do que no fim do ano anterior. Para uma demanda de 50 milhões, a falta era pequena. O pânico fez o resto, e o preço foi de US$ 13 para US$ 34 o barril. Era o segundo choque do petróleo em menos de uma década.",
      "Nos EUA, o pânico tomou a forma de **filas nos postos** que davam a volta no quarteirão. As regras pioraram o quadro: o controle de preços limitava a economia de combustível, o sistema federal de alocação congelava a distribuição pelo padrão histórico, e alguns estados limitaram a compra a US$ 5 por vez, o que obrigava o motorista a voltar mais vezes. Na Califórnia, onde os estoques eram baixos, os 12 milhões de veículos pareciam ter ido encher o tanque ao mesmo tempo. Em **abril de 1979**, Carter anunciou a desregulamentação dos preços, acompanhada de um imposto sobre lucros extraordinários das petroleiras.",
      "Em dezembro, a União Soviética invadiu o Afeganistão, e a pergunta passou a ser se Moscou queria chegar ao Golfo. Em **janeiro de 1980**, Carter respondeu com a doutrina que leva seu nome: qualquer tentativa de uma força externa de controlar a região do Golfo Pérsico seria vista como ataque aos interesses vitais dos EUA e “repelida por todos os meios necessários, inclusive a força militar”. Yergin observa que a frase tornava explícito o que presidentes americanos vinham dizendo desde a promessa de Truman a Ibn Saud, em 1950."
    ],
    ref: [P("33", "The Second Shock: The Great Panic"), P("34", "“We’re Going Down”")],
    fn: "A série de preços usada é a do relato de Yergin (de US$ 13 a US$ 34); o atlas mostra o Brent emendado no gráfico.",
    o: "o Irã e a Arábia Saudita ficam nas duas margens do Golfo Pérsico, por onde passava então grande parte do petróleo exportado pelo mundo.",
    hl: { c: ["Irã", "Arábia Saudita"], m: [[51.4, 35.7, "Teerã"]] },
    ch: { m: "", f: "o", r: [1974, 1986], a: [[1979, "Segundo choque"]] }
  },
  {
    cap: "c4", antes: 5, q: [20, 14, 64, 42],
    foto: { f: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/F-14A_VF-114_over_burning_Kuwaiti_oil_wells_1991.JPEG/960px-F-14A_VF-114_over_burning_Kuwaiti_oil_wells_1991.JPEG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail", c: "Um F-14A da Marinha dos EUA sobrevoa poços de petróleo do Kuwait ainda em chamas após a Guerra do Golfo, em 1991", a: "Lt. Steve Gozzo, Marinha dos EUA", l: "Domínio público", u: "https://commons.wikimedia.org/wiki/File:F-14A_VF-114_over_burning_Kuwaiti_oil_wells_1991.JPEG" },
    y: 1991, v: [46, 29, 3.4], t: "Guerra do Golfo e o teste da Reserva Estratégica",
    x: [
      "Às 2 da manhã de **2 de agosto de 1990**, o Iraque invadiu o Kuwait. Em setembro, quando Saddam Hussein ameaçou destruir o sistema de petróleo da Arábia Saudita, o preço nos mercados futuros chegou perto de US$ 40 o barril, mais que o dobro do que era antes da crise.",
      "Dessa vez, porém, o sistema respondeu. Em dezembro a produção perdida já estava compensada: só a Arábia Saudita recolocou 3 milhões de barris por dia de capacidade parada, três quartos do que faltava, e Venezuela e Emirados Árabes completaram. Diferente de 1973 e 1979, os EUA não tinham controles de preço nem alocações, e não houve filas nem distorções importantes. A dúvida era a **Reserva Estratégica de Petróleo**, criada nos anos 1970, com cerca de 600 milhões de barris: ela serviria só para falta física ou também para conter uma disparada de preço? Em novembro, o debate se resolveu a favor da liberação antecipada.",
      "A guerra aérea começou em **17 de janeiro de 1991**, com 700 aviões da coalizão. O preço subiu US$ 10 de início, de US$ 30 para US$ 40, e em poucas horas caiu US$ 20, abaixo do nível anterior à invasão. O ataque mostrou que Saddam não conseguiria ferir o suprimento saudita, e a certeza de que a reserva seria usada, se preciso, tirou o medo do preço. Yergin vê aí o resultado do sistema de segurança montado depois de 1973, com a Agência Internacional de Energia e os estoques estratégicos."
    ],
    ref: [P("37", "Crisis in the Gulf")],
    fn: "Posição das cavernas da SPR: DOE.",
    o: "o Kuwait e o Iraque ficam no extremo norte do Golfo Pérsico, e as cavernas da Reserva Estratégica estão na costa do Texas e da Louisiana.",
    hl: { c: ["Kuwait", "Iraque", "Arábia Saudita"], h: ["Reserva Estratégica — SPR (TX/LA)"], m: [[47.9, 29.4, "Kuwait"]] },
    ch: { m: "", f: "o", r: [1985, 1998], a: [[1990, "Invasão do Kuwait"]] }
  },
  {
    cap: "c5", antes: 2, q: [-98.5, 25, -84, 32.5],
    foto: { f: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Katrina_2005-08-28_1702Z.jpg/960px-Katrina_2005-08-28_1702Z.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail", c: "O furacão Katrina sobre o Golfo do México, em 28 de agosto de 2005, em imagem do satélite MODIS da NASA", a: "Jeff Schmaltz, MODIS Rapid Response Team, NASA/GSFC", l: "Domínio público", u: "https://commons.wikimedia.org/wiki/File:Katrina_2005-08-28_1702Z.jpg" },
    y: 2005, v: [-90.5, 28.8, 4.8], t: "Katrina e Rita paralisam o Golfo",
    x: [
      "O Golfo do México é o maior complexo de energia dos EUA. Na época, quase 30% do petróleo e 20% do gás produzidos no país vinham de poços marítimos ali, e quase um terço de toda a capacidade de refino estendia-se pela costa. Em **28 de agosto de 2005**, o furacão Katrina, com ventos perto de 280 km/h, entrou direto nesse complexo. Os trabalhadores fecharam os poços e saíram de helicóptero antes da chegada da tempestade.",
      "Katrina e, semanas depois, Rita atingiram mais de 3 mil plataformas e cerca de 35 mil km de dutos submarinos. **115 plataformas** foram destruídas, na maioria antigas, que não seguiam o padrão de 1988, e outras 52 foram danificadas, mas as instalações não vazaram. No pior momento, os furacões tiraram do ar 29% da produção de petróleo e quase 30% da capacidade de refino dos EUA. Sem luz, os dutos que levam derivados à Costa Leste pararam, e a gasolina faltou no Sudeste e no Meio-Atlântico, mesmo com o combustível guardado nos tanques dos postos.",
      "Foi a maior interrupção da oferta de petróleo da história dos EUA, de até 1,5 milhão de barris por dia, e outros países mandaram estoques de emergência para o país. Para Yergin, Katrina e Rita se somaram a Venezuela, Nigéria e Iraque numa **perturbação agregada** que deixou o mercado sem folga, justamente quando o preço começava a subir."
    ],
    ref: [Q("6", "Aggregate Disruption")],
    fn: "A conversão de 175 milhas por hora para ≈ 280 km/h é do atlas.",
    o: "as plataformas e refinarias do Golfo, entre a Louisiana e o Texas, estavam todas na trajetória das tempestades.",
    hl: { b: ["Golfo do México (Offshore)"], h: ["Houston Ship Channel (TX)", "Motiva Port Arthur (TX)"] },
    ch: { m: "b", f: "o", r: [1995, 2012], k: "Golfo do México (Offshore)", a: [[2005, "Katrina e Rita"]] }
  },
  {
    cap: "c6", antes: 2, q: [-93, 26.5, -85, 31.5],
    foto: { f: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Deepwater_Horizon_fire_2010-04-21.jpg/960px-Deepwater_Horizon_fire_2010-04-21.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail", c: "Barcos de combate a incêndio diante da plataforma Deepwater Horizon em chamas, em 21 de abril de 2010", a: "Guarda Costeira dos EUA", l: "Domínio público", u: "https://commons.wikimedia.org/wiki/File:Deepwater_Horizon_fire_2010-04-21.jpg" },
    y: 2010, v: [-88.4, 28.7, 5.6], t: "Deepwater Horizon e o poço Macondo",
    x: [
      "Em 2009, o Golfo do México respondia por 30% do petróleo produzido nos EUA, e a produção americana subiu pela primeira vez desde 1991, puxada pelas águas profundas. Era a província petrolífera que mais crescia no mundo. Na manhã de **20 de abril de 2010**, um helicóptero levou executivos da Transocean e da BP à Deepwater Horizon, a 48 milhas (≈ 77 km) da costa da Louisiana, para homenagear a equipe pelo histórico de segurança. O poço, chamado Macondo, tinha descido por quase 1.500 metros de água e mais de 4 mil metros de rocha, e faltava só tampá-lo com cimento.",
      "Na véspera, decidira-se dispensar o teste de aderência do cimento, tido como desnecessário. Às 19h55 do dia 20, o teste de pressão foi considerado satisfatório, e a leitura estava errada: petróleo e gás subiam pelo cimento. Às 21h41, o capitão de um navio vizinho viu a lama jorrar sobre a plataforma. O preventor de explosões, de 450 toneladas, a última defesa, não cortou o tubo por 1,4 polegada. Às 21h49 vieram as explosões, e a plataforma afundou em 22 de abril. Morreram 11 dos 126 tripulantes.",
      "Não existia método para conter um vazamento daquele tamanho a não ser perfurar um poço de alívio, o que levaria três meses ou mais. O executivo-chefe da BP, Tony Hayward, disse que era um acidente que “todas as nossas deliberações corporativas diziam que não poderia acontecer”. Entre 1971 e 2009, segundo o Departamento do Interior, os vazamentos por explosão em águas federais somaram apenas 1.800 barris. Macondo mudou a conversa sobre risco, regulação e o custo de produzir em águas profundas."
    ],
    ref: [Q("12", "Unconventional")],
    fn: "A última frase do 3º parágrafo é leitura do atlas, não de Yergin. Conversões: 5.000 pés ≈ 1.500 m; 13.000 pés ≈ 4.000 m.",
    o: "o poço Macondo, no bloco Mississippi Canyon 252, fica a mais de 60 km da costa da Louisiana, no Golfo do México profundo.",
    hl: { b: ["Golfo do México (Offshore)"], m: [[-88.37, 28.74, "Macondo (MC 252)"]] },
    ch: { m: "b", f: "o", r: [2000, 2016], k: "Golfo do México (Offshore)", a: [[2010, "Macondo"]] }
  }
];
