/* Camada didática das paradas dos capítulos (window.GEO_DIDATICA).
   Chave: "<id do capítulo>:<índice da parada>", igual à de estudo_paradas.js.
   p: pergunta-chave que a parada responde (aparece antes do texto).
   q: pergunta do "Confira"; o: opções, com a CORRETA SEMPRE PRIMEIRA (o atlas embaralha na tela);
   e: explicação mostrada ao acertar, baseada no texto da própria parada. */
(function (global) {
  "use strict";
  global.GEO_DIDATICA = {
    // ---- Livro 1: Prisioneiros da Geografia ----
    "p1-russia:0": {
      p: "Por que a Rússia sempre quis espaço entre Moscou e a Europa?",
      q: "Por que a Planície do Norte Europeu preocupa a Rússia?",
      o: ["Não há montanhas entre a Polônia e Moscou", "Fica coberta de gelo o ano todo", "Separa a Rússia do Mar Negro"],
      e: "Sem barreira natural, exércitos avançaram por ali em 1605, 1708, 1812, 1914 e 1941. A resposta russa foi buscar profundidade estratégica.",
    },
    "p1-russia:1": {
      p: "Como um país com tanto litoral tem tão poucos portos úteis?",
      q: "Quem controla a saída do Mar Negro para o Mediterrâneo?",
      o: ["A Turquia, no Bósforo e nos Dardanelos", "A Rússia", "A Ucrânia"],
      e: "Os navios de Sebastopol precisam passar pelos estreitos turcos. Em 2022 a Turquia os fechou aos navios de guerra dos países em conflito.",
    },
    "p1-russia:2": {
      p: "Por que o gás e o petróleo da Sibéria são tão difíceis de levar ao mercado?",
      q: "Por que os rios siberianos ajudam pouco no transporte?",
      o: ["Correm para o norte, rumo ao Ártico", "Secam todo verão", "Nascem no Cáucaso"],
      e: "Os principais rios correm para o Ártico, longe dos mercados, e o solo congelado e o frio dificultam tudo.",
    },
    "p2-china:0": {
      p: "Por que a maior parte dos chineses vive no leste?",
      q: "Onde se formou a civilização chinesa?",
      o: ["Nas terras baixas dos rios Amarelo e Yangtzé", "No Planalto do Tibete", "No deserto de Xinjiang"],
      e: "Essa região ainda concentra a maior parte dos 1,4 bilhão de habitantes e da agricultura.",
    },
    "p2-china:1": {
      p: "O que a China enxerga quando olha para o Pacífico?",
      q: "O que é a Primeira Cadeia de Ilhas?",
      o: ["Uma linha de ilhas, do Japão a Bornéu, com aliados e bases dos EUA", "Um arquipélago governado pela China", "Uma rota de gasodutos no Mar da China"],
      e: "Os navios de guerra chineses precisam cruzar as passagens dessa linha sob vigilância; Taiwan fica no meio dela.",
    },
    "p2-china:2": {
      p: "Qual é o ponto mais frágil do abastecimento de petróleo da China?",
      q: "O que é o dilema de Malaca?",
      o: ["O risco de uma marinha rival cortar o petróleo no Estreito de Malaca", "A disputa pelo Tibete", "O preço do petróleo no mercado"],
      e: "O estreito tem menos de 3 km no ponto mais apertado. Os dutos por Mianmar e o corredor pelo Paquistão levam só uma pequena parcela do que a China importa.",
    },
    "p3-usa:0": {
      p: "Por que os rios dão tanta vantagem econômica aos Estados Unidos?",
      q: "O que torna os rios americanos tão úteis?",
      o: ["Atravessam terras planas e convergem para o Golfo do México", "Correm para o Ártico congelado", "Têm cachoeiras que interrompem a navegação"],
      e: "Mississipi, Missouri e Ohio formam milhares de quilômetros de vias navegáveis, e a barcaça custa muito menos que o caminhão ou o trem.",
    },
    "p3-usa:1": {
      p: "Como um único negócio dobrou o tamanho do país?",
      q: "O que os Estados Unidos compraram da França em 1803?",
      o: ["O território da Louisiana, com grande parte da bacia do Mississipi", "O Texas", "O Alasca"],
      e: "A compra dobrou a área do país e deu a ele o controle do rio e do porto de Nova Orleans.",
    },
    "p3-usa:2": {
      p: "Por que o Caribe e o Panamá pesam tanto na segurança americana?",
      q: "O que declarou a Doutrina Monroe (1823)?",
      o: ["O continente fechado a novas intervenções europeias", "O fim da expansão para o oeste", "A compra da Louisiana"],
      e: "Desde então os Estados Unidos tratam o Caribe como área de interesse direto de sua segurança.",
    },
    "p4-europe:0": {
      p: "Por que a Europa se dividiu em tantos países?",
      q: "Por que a Europa desenvolveu tantos Estados diferentes?",
      o: ["Penínsulas e cadeias de montanhas isolaram áreas, que criaram governo, língua e costumes próprios", "Tem um único grande rio central", "Nunca teve litoral"],
      e: "Em 1648, a Paz de Westfália reconheceu a autonomia de muitos Estados, um marco do sistema europeu de países soberanos.",
    },
    "p4-europe:1": {
      p: "Como França e Alemanha, tão rivais, passaram a dividir o mesmo mercado?",
      q: "Como seis países buscaram evitar nova guerra em 1951?",
      o: ["Pondo o carvão e o aço sob administração comum", "Dividindo a Alemanha em duas", "Criando a OTAN"],
      e: "Carvão e aço eram as matérias-primas dos armamentos. Dessa comunidade saiu, décadas depois, a União Europeia.",
    },
    "p4-europe:2": {
      p: "O que a geografia explica sobre as diferenças de renda na Europa?",
      q: "Por que o norte europeu se industrializou antes?",
      o: ["Planícies férteis e rios navegáveis ligados a portos facilitaram agricultura e indústria", "Tinha mais montanhas do que o sul", "Não tinha litoral"],
      e: "A geografia é uma das causas, junto com a história política e as instituições de cada país.",
    },
    "p5-africa:0": {
      p: "Por que a África tem tantos rios e tão pouca navegação?",
      q: "O que impede navios de subir o Congo desde o Atlântico?",
      o: ["Uma série de quedas entre Kinshasa e o mar", "O gelo no inverno", "A falta de água na foz"],
      e: "O planalto desce em degraus perto do litoral e forma cachoeiras. As cargas precisam ser transferidas para trens ou caminhões.",
    },
    "p5-africa:1": {
      p: "Quem traçou as fronteiras africanas, e o que aconteceu depois?",
      q: "O que decidiu a Organização da Unidade Africana em 1964?",
      o: ["Manter as divisas herdadas, para evitar guerras de fronteira", "Redesenhar as fronteiras por povos", "Dissolver os Estados coloniais"],
      e: "Muitas linhas foram desenhadas por europeus em mapas imprecisos, sem consultar os africanos; povos ficaram repartidos entre vários Estados.",
    },
    "p5-africa:2": {
      p: "De onde vem a água do Egito, e quem a controla?",
      q: "De onde vem cerca de 85% da água do Nilo que chega ao Egito?",
      o: ["Do Planalto Etíope", "Dos Grandes Lagos", "Do Mar Vermelho"],
      e: "O restante vem sobretudo dos Grandes Lagos. Por isso o Egito vê com preocupação a Grande Represa do Renascimento, aberta pela Etiópia em 2025.",
    },
    "p6-middle-east:0": {
      p: "Quem desenhou o mapa do Oriente Médio?",
      q: "O que foi o acordo Sykes-Picot (1916)?",
      o: ["Um pacto secreto de Reino Unido e França para repartir terras otomanas", "Um tratado de paz entre árabes e turcos", "A fundação do Estado do Iraque"],
      e: "As fronteiras finais diferem do acordo, mas seguiram os interesses europeus. O Iraque juntou três antigas províncias.",
    },
    "p6-middle-east:1": {
      p: "Por que a Turquia tem tanto poder sobre a Síria e o Iraque?",
      q: "Quem regula a água do Tigre e do Eufrates que chega aos vizinhos?",
      o: ["As barragens turcas, construídas rio acima", "O Irã", "A Arábia Saudita"],
      e: "Os dois rios nascem nas montanhas da Turquia. Isso pesa sobretudo em anos de seca.",
    },
    "p6-middle-east:2": {
      p: "O que acontece com o mundo quando Ormuz fecha?",
      q: "Quanto do consumo mundial de petróleo passava por Ormuz antes da guerra?",
      o: ["Cerca de um quinto", "Cerca de um décimo", "Cerca de metade"],
      e: "Eram uns 20 milhões de barris por dia, além de quase todo o gás natural liquefeito exportado pelo Catar.",
    },
    "p7-india-pakistan:0": {
      p: "Por que nenhum exército atravessa o Himalaia com facilidade?",
      q: "O que torna difícil mover grandes exércitos entre Índia e China?",
      o: ["A altitude do Himalaia e do Caracórum, com picos acima de 8.000 m", "O deserto do Thar", "O Rio Indo"],
      e: "Mesmo assim os dois países disputam trechos da fronteira. O Corredor de Siliguri, com cerca de 20 km, é o ponto frágil da Índia.",
    },
    "p7-india-pakistan:1": {
      p: "O que dividiu o subcontinente em 1947, e por que a água virou disputa?",
      q: "De que depende o Paquistão para irrigar suas lavouras?",
      o: ["Do Indo e de seus afluentes, que passam antes pela Índia", "Do Ganges", "Só das chuvas de monção"],
      e: "O Tratado das Águas do Indo (1960) repartiu os rios; em 2025 a Índia o suspendeu depois de um atentado na Caxemira.",
    },
    "p7-india-pakistan:2": {
      p: "Quem controla as rotas de energia ao redor da Índia?",
      q: "Por que a Índia sofreu com o fechamento de Ormuz em 2026?",
      o: ["Importa a maior parte do petróleo que consome", "Exporta petróleo pelo estreito", "Perdeu o porto de Gwadar"],
      e: "A península indiana fica a meio caminho entre Ormuz e Malaca, e a China financiou portos ao redor dela.",
    },
    "p8-korea-japan:0": {
      p: "Por que a Coreia foi dividida, e por que o Norte sobrevive?",
      q: "Onde soviéticos e americanos dividiram a península ao fim da Segunda Guerra?",
      o: ["No Paralelo 38", "No Rio Yalu", "No Estreito da Coreia"],
      e: "A Zona Desmilitarizada segue aproximadamente esse paralelo, e Seul fica a cerca de 50 km dela.",
    },
    "p8-korea-japan:1": {
      p: "O que o Japão tem de forte e de frágil na geografia?",
      q: "Por que o abastecimento do Japão é frágil?",
      o: ["Quase não tem petróleo e depende do comércio marítimo", "Não tem montanhas", "Fica longe de qualquer mar"],
      e: "Em 2026, mais de 90% do petróleo importado pelo Japão vinha do Oriente Médio, em grande parte por Ormuz.",
    },
    "p9-latin-america:0": {
      p: "Por que é tão difícil ligar a América do Sul de costa a costa?",
      q: "Por que há poucas rodovias e ferrovias entre os dois oceanos?",
      o: ["Os Andes e a floresta amazônica encarecem as obras", "Os países se recusam a construir", "Os rios são fundos demais"],
      e: "Por isso comerciam principalmente pelo Pacífico, pelo Caribe ou pelo Atlântico. O porto de Chancay, de 2024, reacendeu projetos de ligação.",
    },
    "p9-latin-america:1": {
      p: "O que une Brasil, Argentina, Paraguai e Uruguai?",
      q: "Em que ano foi criado o Mercosul?",
      o: ["1991", "1964", "2008"],
      e: "Brasil e Argentina cooperam desde a década de 1980, depois de disputar influência sobre a bacia, inclusive em torno de Itaipu.",
    },
    "p9-latin-america:2": {
      p: "Por que existe um canal no Panamá?",
      q: "O que permitiu abrir o canal no istmo do Panamá?",
      o: ["A pouca largura e o relevo baixo", "Um rio navegável de um oceano ao outro", "Um vulcão extinto no meio do istmo"],
      e: "A Nicarágua chegou a ser cogitada para uma segunda travessia, mas o projeto não saiu do papel.",
    },
    "p10-arctic:0": {
      p: "O que o degelo muda para a navegação?",
      q: "Quanto a Rota do Mar do Norte pode encurtar a viagem entre Ásia e Europa, comparada a Suez?",
      o: ["De um quinto a um terço", "Pela metade", "Quase nada"],
      e: "A navegação ainda se concentra no verão e costuma exigir quebra-gelos.",
    },
    "p10-arctic:1": {
      p: "Quem pode reivindicar o fundo do Ártico?",
      q: "O que um país precisa provar para ter direitos além de 200 milhas náuticas?",
      o: ["Que o leito é continuação de seu território submerso", "Que tem a maior frota de navios", "Que é vizinho do Polo Norte"],
      e: "É a plataforma continental. Rússia, Dinamarca e Canadá apresentaram dados sobre a Dorsal de Lomonossov.",
    },

    // ---- Livro 2: O Poder da Geografia ----
    "w1-australia:0": {
      p: "Por que quase todos os australianos vivem junto ao mar?",
      q: "Quanto do território australiano é árido ou semiárido?",
      o: ["Cerca de 70%", "Cerca de 20%", "Cerca de 40%"],
      e: "A maioria da população vive no leste e no sudeste, onde chove mais.",
    },
    "w1-australia:1": {
      p: "De que a Austrália depende no mar?",
      q: "Por que a Austrália é vulnerável a uma potência que dominasse as ilhas ao norte?",
      o: ["Seus navios cruzam estreitos entre as ilhas da Indonésia", "Não tem portos próprios", "Não exporta nada pelo mar"],
      e: "Daí a aliança com os Estados Unidos e o pacto AUKUS, de 2021.",
    },
    "w2-iran:0": {
      p: "Por que é tão difícil invadir o Irã por terra?",
      q: "Que dificuldade enfrentaria um exército vindo do Iraque?",
      o: ["Subir por vales estreitos do planalto, fáceis de defender", "Atravessar um grande rio", "Cruzar uma floresta"],
      e: "Os Montes Zagros a oeste e os Elburz ao norte formam uma muralha natural.",
    },
    "w2-iran:1": {
      p: "Como o Irã pressiona o comércio de energia sem ter uma grande marinha?",
      q: "Com que meios o Irã pode ameaçar a navegação em Ormuz?",
      o: ["Mísseis, drones, minas e lanchas rápidas", "Submarinos nucleares", "Porta-aviões"],
      e: "O Irã ocupa toda a margem norte do Golfo Pérsico e de Ormuz, por onde seus rivais árabes exportam petróleo e gás.",
    },
    "w3-saudi-arabia:0": {
      p: "Como a Arábia Saudita tenta escapar da dependência de Ormuz?",
      q: "Para que serve o oleoduto até o porto de Yanbu?",
      o: ["Dar uma saída ao Mar Vermelho que não dependa de Ormuz", "Levar água ao interior do deserto", "Ligar Meca a Medina"],
      e: "Ele atravessa a península desde os anos 1980 e foi muito usado na crise de 2026.",
    },
    "w3-saudi-arabia:1": {
      p: "Por que a rota alternativa também corre risco?",
      q: "Que estreito os navios saídos de Yanbu rumo à Ásia precisam cruzar?",
      o: ["Bab el-Mandeb, junto ao Iêmen", "Ormuz", "Gibraltar"],
      e: "Em 2026 os houthis declararam bloqueio aos navios sauditas no Mar Vermelho e tomaram o porto de Mocha e a ilha de Perim.",
    },
    "w4-uk:0": {
      p: "O que 33 km de mar fizeram pela história britânica?",
      q: "O que os 33 km de mar em Dover bastaram para deter?",
      o: ["Os planos de invasão de Napoleão e de Hitler", "Apenas a navegação comercial", "A construção de ferrovias"],
      e: "Protegido pela marinha, o país manteve um exército menor e investiu no comércio e nas colônias.",
    },
    "w4-uk:1": {
      p: "Por que o Reino Unido vigia o mar entre a Groenlândia e a Islândia?",
      q: "O que é o GIUK?",
      o: ["A passagem entre Groenlândia, Islândia e Reino Unido, por onde passam navios e submarinos russos", "Um acordo comercial britânico", "Uma base naval nas Malvinas"],
      e: "É vigiada com aviões, navios e sensores submarinos, o que explica a importância das bases na Escócia.",
    },
    "w5-greece:0": {
      p: "Por que a Grécia virou potência marítima?",
      q: "Por que a Grécia desenvolveu uma das maiores frotas mercantes do mundo?",
      o: ["Havia pouca terra plana; ir de barco era mais fácil do que atravessar as montanhas", "Tem muitos rios navegáveis", "Fica longe do mar"],
      e: "A Cordilheira do Pindo divide o país no sentido norte-sul.",
    },
    "w5-greece:1": {
      p: "Quem controla as portas de entrada da Europa?",
      q: "O que a estatal chinesa COSCO assumiu em 2016?",
      o: ["O controle do Porto do Pireu", "O Canal de Suez", "O Porto de Alexandrópolis"],
      e: "Isso dá à China um ponto de entrada no mercado europeu. Alexandrópolis, por sua vez, evita os estreitos turcos.",
    },
    "w6-turkey:0": {
      p: "Por que o Bósforo vale tanto?",
      q: "O que a Convenção de Montreux (1936) garante?",
      o: ["Passagem a navios mercantes em paz e poder da Turquia de restringir navios de guerra", "Que os estreitos pertencem à Rússia", "Que os estreitos ficam sempre fechados"],
      e: "Bósforo, Mar de Mármara e Dardanelos formam a única saída marítima do Mar Negro.",
    },
    "w6-turkey:1": {
      p: "Por que a Turquia pesa nas negociações de energia?",
      q: "O que o oleoduto Baku-Tbilisi-Ceyhan evita?",
      o: ["Passar pela Rússia e pelo Irã", "Cruzar o Bósforo", "Atravessar o Mar Negro"],
      e: "Desde 2006 leva petróleo do Azerbaijão ao Mediterrâneo, e a Turquia cobra pelo trânsito.",
    },
    "w7-sahel:0": {
      p: "O que é o Sahel, e por que é tão frágil?",
      q: "O que a palavra Sahel significa em árabe?",
      o: ["Margem ou costa", "Deserto", "Savana"],
      e: "Designa a faixa semiárida entre o Saara e as savanas mais úmidas, com chuvas curtas e irregulares.",
    },
    "w7-sahel:1": {
      p: "O que mudou no Sahel depois de 2020?",
      q: "Em quais países militares tomaram o poder entre 2020 e 2023?",
      o: ["Mali, Burkina Faso e Níger", "Senegal, Gana e Nigéria", "Chade, Sudão e Eritreia"],
      e: "Os três romperam com a França, buscaram apoio russo e formaram a Aliança dos Estados do Sahel.",
    },
    "w8-ethiopia:0": {
      p: "Por que a Etiópia dá tanta importância ao Nilo Azul?",
      q: "Que obra, inaugurada em 2025, gera cerca de 5.000 megawatts?",
      o: ["A Grande Represa do Renascimento", "A Represa de Assuã", "A Represa de Itaipu"],
      e: "Egito e Sudão querem regras obrigatórias para a liberação de água em anos de seca, e não houve acordo.",
    },
    "w8-ethiopia:1": {
      p: "Por que a Etiópia quer um porto próprio?",
      q: "Por que a Etiópia, com mais de 120 milhões de habitantes, busca acesso ao mar?",
      o: ["É o país sem litoral mais populoso do mundo e paga taxas portuárias altas em Djibuti", "Perdeu o acesso ao Nilo", "Quer sair da União Africana"],
      e: "A atenção voltou-se para Assab, na Eritreia, a cerca de 60 km da fronteira.",
    },
    "w9-spain:0": {
      p: "Por que a Espanha é tão diversa por dentro?",
      q: "O que é a Meseta?",
      o: ["O planalto central da Espanha, a 600–800 m de altitude", "Uma cadeia de montanhas nos Pirenéus", "Um rio navegável do interior"],
      e: "Rios pouco navegáveis tornaram lento e caro o transporte entre o interior e o litoral, o que ajudou a manter diferenças regionais.",
    },
    "w9-spain:1": {
      p: "Onde a Europa toca a África?",
      q: "Qual é a única fronteira terrestre da União Europeia com a África?",
      o: ["Ceuta e Melilla", "Gibraltar", "As Ilhas Canárias"],
      e: "Por isso a cooperação do Marrocos pesa no controle da migração. As Canárias recebem barcos numa travessia longa e perigosa.",
    },
    "w10-space:0": {
      p: "Por que os foguetes são lançados perto do Equador?",
      q: "Por que lançar para leste perto do Equador gasta menos combustível?",
      o: ["A rotação da Terra dá um impulso, maior no Equador", "A gravidade é menor no mar", "O ar é mais denso nessa região"],
      e: "No Equador a superfície gira a cerca de 1.670 km/h, o que ajuda sobretudo a chegar à órbita geoestacionária.",
    },
    "w10-space:1": {
      p: "Quem manda no espaço?",
      q: "Onde fica o principal alvo das missões lunares, onde há gelo?",
      o: ["No polo sul da Lua", "No polo norte da Lua", "No Equador lunar"],
      e: "O gelo pode virar água, oxigênio e combustível. O Tratado do Espaço (1967) é pouco claro sobre a extração de recursos.",
    },
  };
})(window);
