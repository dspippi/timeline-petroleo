/* capitulos.js — conteúdo do modo Estudar para o Atlas Geopolítico dos Estados Unidos (1859–2026).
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
    t: "De Titusville à Standard Oil",
    sub: "1859–1911 · Poço Drake, Spindletop e quebra do monopólio",
    ideia: "Nascida na Pensilvânia para iluminar residências com querosene, a indústria americana do petróleo foi consolidada pelo truste da Standard Oil, saltou para o Texas e a Califórnia e acabou reestruturada pela Suprema Corte em 1911.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lBas", "lExp"], exp: "all", city: "main", names: 1 },
    s: [
      {
        y: 1859,
        v: [-79.66, 41.61, 6.0],
        t: "Poço Drake inaugura a indústria na Pensilvânia",
        x: [
          "Em meados do século XIX o óleo de baleia ficava mais caro a cada ano, e um grupo de investidores de New Haven apostou que o óleo que minava dos riachos da Pensilvânia podia virar querosene para lâmpadas. Para tocar a empreitada escolheram, quase por acaso, Edwin Drake: um faz-tudo que já fora condutor de trem e estava parado por problemas de saúde. O banqueiro James Townsend mandou na frente cartas endereçadas ao “Coronel” Drake, para impressionar o povo da roça. Drake nunca foi coronel.",
          "Ele passou mais de um ano em Titusville, às margens do Oil Creek, enquanto os vizinhos o achavam maluco e os investidores, sem notícias boas, mandaram uma carta ordenando que encerrasse tudo. A carta ainda não tinha chegado quando, em **27 de agosto de 1859**, a 21 metros (69 pés), a broca caiu numa fenda e o poço começou a encher de óleo.",
          "Veio a corrida. A produção do oeste da Pensilvânia saltou de cerca de 450 mil barris em 1860 para 3 milhões em 1862, e o preço, que era de US$ 10 o barril em janeiro de 1861, caiu para 10 centavos antes do fim do ano. Como o dono da terra era dono do que havia embaixo, cada produtor tinha pressa de tirar o óleo antes do vizinho: é a **Regra da Captura**. Essa quebradeira foi o terreno em que Rockefeller entrou."
        ],
        ref: [{"b":"The Prize","c":"1","n":"Oil on the Brain: The Beginning","v":1}],
        fn: "Produção e preços do período: Yergin (The Prize, cap. 1).",
        o: "Titusville fica no noroeste da Pensilvânia, na extremidade norte da Bacia dos Apalaches, perto dos lagos Erie e Ontário.",
        hl: { b: ["Apalaches (Marcellus / Utica)"], f: ["Titusville (Poço Drake)"], m: [[-79.66, 41.61, "Titusville (1859)"]] }
      },
      {
        y: 1870,
        v: [-81.69, 41.50, 5.2],
        t: "Rockefeller e o império da Standard Oil",
        x: [
          "No fim dos anos 1860 havia óleo demais e refinaria demais: a capacidade de refino era cerca de três vezes o que o mercado consumia, e o querosene no varejo custava menos da metade do que custava cinco anos antes. John D. Rockefeller, já um dos grandes refinadores de Cleveland, viu na crise a chance de comprar os concorrentes.",
          "Em **10 de janeiro de 1870** ele e Henry Flagler, com outros três sócios, fundaram a **Standard Oil Company**. A empresa usou o tamanho para arrancar das ferrovias descontos no frete que os rivais não tinham. Em 1872, quando um acordo secreto com as ferrovias, a South Improvement Company, dobrou o frete cobrado dos independentes, três mil homens marcharam com faixas até a Ópera de Titusville contra “o Monstro”. O plano caiu em abril, mas a Standard continuou comprando refinarias, e em 1879 já controlava **90% da capacidade de refino** do país.",
          "Para proteger esse império de processos estaduais, os sócios assinaram em **2 de janeiro de 1882** o Standard Oil Trust, que reunia as ações de dezenas de empresas nas mãos de um grupo de curadores. “Truste” virou sinônimo de monopólio, e a reação política desembocaria na Lei Sherman, de 1890."
        ],
        ref: [{"b":"The Prize","c":"2","n":"“Our Plan”: John D. Rockefeller and the Combination of American Oil","v":1}],
        fn: "",
        o: "o eixo inicial do refino e do transporte ligava Cleveland e os campos da Pensilvânia às refinarias atlânticas em Nova Jersey e Filadélfia.",
        hl: { h: ["Bayway / Filadélfia (NJ/PA)"], m: [[-81.69, 41.50, "Cleveland (Standard Oil, 1870)"]] },
        hc: "standard",
        ch: { m: "e", f: "o", r: [1865, 1912], k: "standard" }
      },
      {
        y: 1901,
        v: [-94.07, 30.02, 6.2],
        t: "Spindletop desloca o centro para o Texas",
        x: [
          "O capitão Anthony Lucas, engenheiro nascido na Dalmácia, começou a furar em 1899 uma colina baixa perto de Beaumont, no Texas, a que o mecânico Pattillo Higgins chamava de Big Hill. Os geólogos riam: ninguém acreditava que um domo de sal escondesse petróleo. Lucas ficou sem dinheiro, foi recusado pela Standard Oil e só continuou com a ajuda de Guffey e Galey, uma dupla de Pittsburgh cuja empresa viraria a Gulf Oil, dos Mellon.",
          "Em **10 de janeiro de 1901** o poço Lucas nº 1 jorrou. Yergin fala em até 75 mil barris por dia, com um rugido que se ouvia em Beaumont e que alguns tomaram pelo fim do mundo (outras fontes citam 100 mil). A cidade foi de 10 mil para 50 mil habitantes em poucos meses, e logo havia 214 poços espremidos na colina, de pelo menos cem empresas, uma delas batizada de Young Ladies Oil Company.",
          "Joseph Cullinan, que estava em Corsicana, chegou a Beaumont no dia seguinte e acabou fundando a Texas Company, a futura **Texaco**. O Texas passou a oferecer óleo barato e em volume nunca visto, que servia pouco para o querosene (ameaçado pela lâmpada elétrica) e muito para queimar em navios, trens e fábricas."
        ],
        ref: [{"b":"The Prize","c":"4","n":"The New Century","v":1}],
        fn: "Data do jorro e fundação da Texaco: Yergin; vazão citada por outras fontes: 100 mil b/d.",
        o: "Spindletop fica junto ao litoral do Golfo em Beaumont e Port Arthur, com saída imediata para navios oceânicos.",
        hl: { b: ["East Texas / Gulf Coast"], f: ["Spindletop"], h: ["Motiva Port Arthur (TX)", "ExxonMobil Beaumont (TX)"] },
        hc: "texaco",
        ch: { m: "b", f: "o", r: [1895, 1915], k: "East Texas / Gulf Coast" }
      },
      {
        y: 1905,
        v: [-96.40, 35.95, 6.0],
        t: "Glenn Pool e o petróleo de Oklahoma",
        x: [
          "Depois de Spindletop, a febre foi para o Meio-Continente. Uma série de descobertas em Oklahoma, desde 1901, chegou ao auge em **1905** com **Glenn Pool**, perto de Tulsa. Em 1906 o estado respondia por mais da metade da produção da região, e o Texas só retomaria a liderança em 1928.",
          "Quem entendeu o jogo foi Harry Sinclair, que apostou tudo em Glenn Pool. O campo estava tão cheio que o óleo ainda não tinha oleoduto: Sinclair comprou tudo o que conseguiu a 10 centavos o barril, ergueu tanques de aço e, quando os dutos chegaram, vendeu a US$ 1,20. Antes da Primeira Guerra era o maior produtor independente do Meio-Continente.",
          "Oklahoma deu aos independentes o que o Leste negara: espaço para crescer fora do alcance da Standard Oil. A produção corria à frente dos dutos, e daí vem a importância de **Cushing**, descoberta em 1912, que viraria o grande cruzamento de oleodutos do país e, mais tarde, o ponto de entrega do WTI."
        ],
        ref: [{"b":"The Prize","c":"4","n":"The New Century","v":1},{"b":"The Prize","c":"11","n":"From Shortage to Surplus: The Age of Gasoline","v":1}],
        fn: "Cushing (1912): EIA e Oklahoma Historical Society.",
        o: "Glenn Pool e Cushing formam o núcleo histórico da Bacia Anadarko / Mid-Continent, ligado tanto ao Meio-Oeste quanto ao Golfo.",
        hl: { b: ["Anadarko / Mid-Continent"], f: ["Glenn Pool / Cushing"], h: ["Cushing (Oklahoma — Hub WTI)"] },
        ch: { m: "b", f: "o", r: [1900, 1920], k: "Anadarko / Mid-Continent" }
      },
      {
        y: 1909,
        v: [-119.35, 35.20, 5.5],
        t: "A Califórnia entra na era do combustível",
        x: [
          "Para quem vivia na Costa Oeste, o petróleo do Leste era assunto de outro país: as Rochosas e a distância faziam da Califórnia, nos negócios, quase uma ilha. O estado tinha pouco carvão e pagava caro pela energia que vinha de fora.",
          "Mas havia petróleo, e muito. No vale de San Joaquin, **Kern River** (1899) e **Midway-Sunset** colocaram a Califórnia entre os maiores produtores do país. Em 1910, o poço *Lakeview*, em Midway-Sunset, jorrou sem controle por meses e espalhou óleo pelo campo. O óleo era pesado, melhor para queimar do que para iluminar, e abasteceu locomotivas, navios e fábricas do Pacífico.",
          "Esse mercado local deu escala à Standard Oil of California, que a dissolução de 1911 deixaria como empresa independente: a futura **Chevron**. O petróleo da Califórnia também alimentou a explosão urbana de Los Angeles, onde mais tarde Signal Hill (1921) mostraria o que a região ainda guardava."
        ],
        ref: [{"b":"The Prize","c":"4","n":"The New Century","v":0},{"b":"The Prize","c":"11","n":"From Shortage to Surplus: The Age of Gasoline","v":0}],
        fn: "Campos e vazões: EIA, USGS e California Geological Survey (Yergin trata a Califórnia só de passagem).",
        o: "os grandes campos californianos alinham-se no Vale de San Joaquin e na Bacia de Los Angeles, perto do complexo de El Segundo.",
        hl: { b: ["Califórnia (San Joaquin / LA)"], f: ["Midway-Sunset", "Kern River", "Wilmington"], h: ["Chevron El Segundo (CA)"] },
        hc: "chevron",
        ch: { m: "b", f: "o", r: [1895, 1925], k: "Califórnia (San Joaquin / LA)" }
      },
      {
        y: 1911,
        v: [-77.04, 38.90, 5.0],
        t: "Suprema Corte dissolve a Standard Oil",
        x: [
          "Ida Tarbell era filha de um fabricante de tanques de Titusville e passou anos reunindo documentos sobre a Standard Oil. Sua série e seu livro, publicados em 1904, fizeram de Rockefeller o vilão da imprensa. Em 1906, no governo de Theodore Roosevelt, o Departamento de Justiça processou a empresa pela Lei Sherman.",
          "O processo levou mais de dois anos de audiências, com 444 testemunhas e 14.495 páginas de registro. Em **maio de 1911** a Suprema Corte mandou desmembrar a holding. No fim de julho a Standard anunciou como se dividiria, em dezenas de empresas (34, na contagem mais usada), e a maior delas era a Standard of New Jersey.",
          "O resultado foi menos dramático do que o nome do capítulo de Yergin, “O dragão morto”, sugere. Ninguém tinha pensado nas marcas, e todas as novas empresas continuaram vendendo sob os mesmos rótulos, o que as impediu de invadir os territórios umas das outras. A concorrência voltou devagar. Do desmembramento saíram **Exxon** (Jersey), **Mobil** (Nova York), **Chevron** (Califórnia) e **Amoco** (Indiana), justo quando o automóvel disparava a demanda por gasolina."
        ],
        ref: [{"b":"The Prize","c":"5","n":"The Dragon Slain","v":1}],
        fn: "Número de 34 empresas: contagem usual da decisão, não citado por Yergin.",
        o: "a decisão de Washington fragmentou o monopólio vertical, mas manteve empresas regionais gigantescas que logo competiram globalmente.",
        hl: { m: [[-77.04, 38.90, "Suprema Corte (Washington, 1911)"]], h: ["Bayway / Filadélfia (NJ/PA)"] },
        hc: "exxon",
        ch: { m: "e", f: "o", r: [1900, 1925], a: [[1911, "Cisão Standard Oil"]] }
      }
    ]
  },

  {
    id: "c2",
    t: "Motor, East Texas e guerras mundiais",
    sub: "1911–1945 · Ford T, Black Giant, Texas RRC e dutos Big Inch",
    ideia: "A motorização em massa multiplicou o consumo de gasolina enquanto descobertas gigantescas no Permian e em East Texas forçaram o estado do Texas a criar cotas de produção — e a Segunda Guerra integrou o petróleo texano à segurança nacional e ao Oriente Médio.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lHub", "lPip", "lBas"] },
    s: [
      {
        y: 1922,
        v: [-112.5, 39.5, 3.6],
        t: "Teapot Dome: o petróleo vira escândalo em Washington",
        x: [
          "Depois da Primeira Guerra, parte do petróleo americano ficava guardada como reserva naval: Teapot Dome, no Wyoming, e Elk Hills, na Califórnia. No governo de Warren Harding, o secretário do Interior, Albert Fall, um homem convencido de que as terras públicas deviam ser abertas aos negócios, conseguiu tirar as reservas das mãos da Marinha e passá-las ao seu ministério.",
          "Em **abril de 1922**, sem concorrência, Fall arrendou Teapot Dome a Harry Sinclair e Elk Hills a Edward Doheny, dois dos nomes mais conhecidos do petróleo, ambos homens que tinham se feito fora do mundo da Standard Oil. O negócio parecia bom demais. Walter Teagle, da Standard Oil de Nova Jersey, pediu a Albert Lasker, amigo do presidente, que avisasse Harding de que aquilo “cheirava mal”. Harding respondeu que, se Fall não fosse honesto, ele não servia para presidente.",
          "A prova veio devagar. Fall tinha reformado seu rancho no Novo México e comprado o vizinho com notas de cem dólares tiradas de uma latinha. Em **janeiro de 1924**, Doheny contou ao Senado que seu filho levara US$ 100 mil em dinheiro, “numa maletinha preta”, e insistiu que era um empréstimo a um velho amigo. A New Republic escreveu que Washington inteira andava com “óleo até os ombros”. Fall foi preso em **1931**, o primeiro ministro de Estado condenado e encarcerado por um crime cometido no cargo. Sinclair pegou seis meses e meio por desacato ao Senado, e Doheny foi absolvido."
        ],
        ref: [{"b":"The Prize","c":"11","n":"From Shortage to Surplus: The Age of Gasoline","v":1}],
        fn: "Coordenadas aproximadas dos campos: USGS e BLM.",
        o: "Teapot Dome fica no centro do Wyoming, e Elk Hills, no Vale de San Joaquin, na Califórnia: as duas reservas navais que Fall arrendou.",
        hl: {"m":[[-106.18,43.27,"Teapot Dome (WY)"],[-119.5,35.3,"Elk Hills (CA)"]]},
        ch: {"m":"","f":"o","r":[1915,1935],"a":[[1922,"Teapot Dome"]]}
      },
      {
        y: 1926,
        v: [-101.9, 31.4, 5.2],
        t: "Automóveis, Sete Irmãs e o Permian nascente",
        x: [
          "Até a Primeira Guerra, a gasolina era um subproduto do querosene, às vezes jogado fora. Os carros mudaram isso. O Ford Modelo T e a linha de montagem, a partir de 1913, fizeram dela o principal produto do refino, e a guerra mostrou que exércitos andavam sobre rodas. Nos anos 1920, o medo de que o petróleo acabasse deu lugar ao seu contrário: descobertas atrás de descobertas, como a de Signal Hill, na Califórnia.",
          "O Texas entrou nessa conta. Em 1926 a descoberta de **Yates** abriu a **Bacia Permian**, no oeste do estado, que no século XXI seria o maior motor da produção americana. Enquanto isso o Senado investigava os preços da gasolina e acabou desenterrando o caso Teapot Dome, em que reservas navais de petróleo foram arrendadas sem concorrência em troca de pagamentos a um ministro.",
          "Em 1928, no castelo escocês de Achnacarry, os chefes da Shell, da Anglo-Persian e da Jersey combinaram dividir mercados para segurar a oferta, o embrião do que depois se chamaria as Sete Irmãs. Nenhum acordo entre empresas, porém, impedia um perfurador americano de furar ao lado do vizinho."
        ],
        ref: [{"b":"The Prize","c":"11","n":"From Shortage to Surplus: The Age of Gasoline","v":1},{"b":"The Prize","c":"14","n":"“Friends” and Enemies","v":1}],
        fn: "Yates e Permian: EIA e Texas State Historical Association (Yergin não trata do campo).",
        o: "no oeste do Texas e sudeste do Novo México, a Bacia Permian começa com campos convencionais rasos como Yates, um século antes do boom do shale.",
        hl: { b: ["Permian (Midland / Delaware)"], f: ["Yates", "Wasson / Slaughter"] },
        ch: { m: "b", f: "o", r: [1915, 1940], k: "Permian (Midland / Delaware)" }
      },
      {
        y: 1930,
        v: [-94.88, 32.35, 6.2],
        t: "East Texas e a inundação de petróleo",
        x: [
          "Columbus Joiner, o “Dad” Joiner, tinha 70 anos em 1930, andava curvado por causa de uma febre reumática e vivia de vender cotas de poços a quem acreditasse nele. Guiado por um geólogo autodidata e charlatão, o “Doc” Lloyd, furou na fazenda de Daisy Bradford, no leste do Texas, onde os geólogos de verdade só faziam zombar da ideia.",
          "O poço deu petróleo em outubro de 1930 e foi só o começo: o campo era imenso, o maior da América do Norte até então, e milhares de pessoas correram para furar. Em meados de 1931 East Texas produzia mais de 1 milhão de barris por dia, quase metade da demanda americana. O preço, que em 1930 andara perto de US$ 1 o barril, caiu para 15 centavos em maio de 1931, e em alguns negócios chegou a 2 centavos.",
          "Em **17 de agosto de 1931**, o governador do Texas declarou que a região estava em “insurreição” e mandou milhares de guardas nacionais e os Texas Rangers, a cavalo porque as chuvas tinham fechado as estradas, para fechar os poços. Duas semanas antes, em Oklahoma, “Alfalfa Bill” Murray já tinha decretado lei marcial nos campos do estado. A força funcionou por um tempo e deixou claro que o mercado não se acertaria sozinho."
        ],
        ref: [{"b":"The Prize","c":"13","n":"The Flood","v":1}],
        fn: "",
        o: "East Texas concentra milhares de torres numa faixa estreita em torno de Kilgore e Longview, a caminho da Costa do Golfo.",
        hl: { b: ["East Texas / Gulf Coast"], f: ["East Texas (Black Giant)"] },
        ch: { m: "", f: "o", r: [1925, 1940], a: [[1930, "East Texas / US$ 0,10"]] }
      },
      {
        y: 1932,
        v: [-97.74, 30.27, 5.0],
        t: "Texas Railroad Commission impõe cotas",
        x: [
          "A Texas Railroad Commission tinha sido criada em 1891 pelo governador Jim Hogg, para controlar as ferrovias, e nos anos 1930 era sobretudo um cabide de empregos políticos. A lei, aprovada sob influência dos independentes, só a deixava impedir o “desperdício físico”: ela não podia limitar a produção para sustentar o preço, ao contrário da comissão de Oklahoma.",
          "A crise de East Texas mudou isso. Com a ajuda do governo Roosevelt, e de seu secretário do Interior, Harold Ickes, montou-se um sistema em que o Birô de Minas estimava a demanda, repartia uma cota entre os estados e cada estado dividia a sua entre os poços (o **prorationing**). Para impedir o “óleo quente”, produzido acima da cota, a Lei Connally de 1935 proibiu seu transporte entre estados.",
          "Durante quatro décadas a Railroad Commission fez o papel de banco central do petróleo americano: segurava poços, guardava capacidade ociosa e evitava o colapso de preços. Foi essa folga que serviu de seguro ao Ocidente nas crises de 1951, 1956 e 1967."
        ],
        ref: [{"b":"The Prize","c":"13","n":"The Flood","v":1},{"b":"The Prize","c":"28","n":"The Hinge Years: Countries Versus Companies","v":1}],
        fn: "A comparação com um “banco central” é do atlas, não de Yergin.",
        o: "a partir de Austin, as cotas texanas regulam os maiores polos do estado: East Texas, Permian e Costa do Golfo.",
        hl: { b: ["East Texas / Gulf Coast", "Permian (Midland / Delaware)"], f: ["East Texas (Black Giant)", "Yates"], m: [[-97.74, 30.27, "Austin (Texas RRC)"]] },
        ch: { m: "", f: "o", r: [1930, 1950], a: [[1932, "Cotas RRC"], [1935, "Lei Connally"]] }
      },
      {
        y: 1938,
        v: [-101.2, 36.5, 5.2],
        t: "Gasodutos pioneiros e o gás de Hugoton",
        x: [
          "Até os anos 1920, o gás que saía junto com o petróleo era queimado na boca do poço ou servia apenas às cidades vizinhas, porque os tubos vazavam sob pressão. A solda elétrica de dutos de aço de grande diâmetro mudou isso.",
          "Com os novos dutos, o gigantesco campo de **Hugoton–Panhandle**, entre Kansas, Oklahoma e o norte do Texas, passou a abastecer cidades do Meio-Oeste, como Chicago e Minneapolis. Em **1938** o Congresso aprovou o **Natural Gas Act**, que submeteu o transporte interestadual à regulação federal.",
          "Ficou montada a base física e legal para o que viria depois: levar o gás do Golfo a todo o país."
        ],
        ref: [],
        fn: "Fontes: FERC, EIA e Federal Power Commission (Yergin quase não cobre gás natural nesse período).",
        o: "Hugoton–Panhandle estende-se pela faixa entre o Panhandle do Texas, o oeste de Oklahoma e o sudoeste do Kansas.",
        hl: { b: ["Anadarko / Mid-Continent"], f: ["Hugoton–Panhandle"] },
        ch: { m: "", f: "g", r: [1925, 1950], a: [[1938, "Natural Gas Act"]] }
      },
      {
        y: 1943,
        v: [-85.5, 35.0, 3.8],
        t: "Big Inch vence os submarinos na Guerra",
        x: [
          "Quando os EUA entraram na guerra, em dezembro de 1941, o petróleo do Texas ia para as refinarias do Nordeste em navios-tanque, e os submarinos alemães tinham escolhido os petroleiros como alvo preferido. O governo hesitou: em 1941 o projeto de um oleoduto até a Costa Leste tinha sido recusado porque gastaria aço demais. Depois de Pearl Harbor e dos afundamentos em águas americanas, foi ressuscitado às pressas.",
          "A obra começou em agosto de 1942 e foi uma das proezas de engenharia da guerra. O **Big Inch**, com 1.254 milhas (cerca de 2.000 km), estava pronto no fim de 1943 e já levava metade de todo o petróleo bruto que chegava à Costa Leste. O **Little Inch**, ainda mais longo, para gasolina e outros derivados, foi construído entre abril de 1943 e março de 1944.",
          "Em 1947, os dois dutos foram vendidos à Texas Eastern Transmission e convertidos para gás natural, o que ajudou a levar gás do Golfo ao Nordeste (ver a parada de 1951). No total, os EUA produziam cerca de dois terços do petróleo do mundo e eram o arsenal de combustível dos Aliados."
        ],
        ref: [{"b":"The Prize","c":"19","n":"The Allies’ War","v":1},{"b":"The Prize","c":"21","n":"The Postwar Petroleum Order","v":1}],
        fn: "Dois terços da produção mundial: Yergin, cap. 20.",
        o: "veja o traçado diagonal do Big Inch e do Little Big Inch ligando East Texas diretamente ao corredor Filadélfia–Nova York.",
        hl: { p: ["Big Inch (Texas–NY/PA)", "Little Big Inch (derivados)", "Texas Eastern (TETCO)"], h: ["Bayway / Filadélfia (NJ/PA)"] },
        ch: { m: "", f: "o", r: [1938, 1948], a: [[1943, "Big Inch"]] }
      },
      {
        y: 1945,
        v: [-20.0, 31.0, 1.5],
        t: "Pacto com Ibn Saud e o pós-guerra",
        x: [
          "Os EUA produziam cerca de dois terços do petróleo do mundo, mas em Washington já havia quem temesse que as reservas americanas não aguentassem sozinhas a reconstrução da Europa e do Japão. Durante a guerra, só uns cem americanos do petróleo tinham ficado na Arábia Saudita, no que a lenda da empresa chamaria depois de “o tempo dos cem homens”.",
          "Na volta da conferência de Yalta, em **14 de fevereiro de 1945**, Franklin Roosevelt encontrou o rei Ibn Saud a bordo do cruzador *USS Quincy*, ancorado no lago Amargo Maior, no canal de Suez. A conversa tratou também da Palestina, então um mandato britânico em conflito, e o encontro ficou como símbolo da aproximação americano-saudita. Não houve tratado: a aliança foi tomando forma depois, com o petróleo no centro.",
          "Em 1945 a Aramco ainda era da Socal e da Texaco. Só depois da guerra a Jersey (futura Exxon) e a Socony (Mobil) entraram no negócio, com Ibn Saud exigindo que a empresa continuasse 100% americana. Nos anos seguintes o óleo barato do Golfo Pérsico permitiu aos EUA poupar parte das reservas internas até a virada dos anos 1970."
        ],
        ref: [{"b":"The Prize","c":"20","n":"The New Center of Gravity","v":1},{"b":"The Prize","c":"21","n":"The Postwar Petroleum Order","v":1}],
        fn: "",
        o: "o eixo entre a Costa Leste americana e o Golfo Pérsico torna-se pilar geopolítico da Guerra Fria.",
        hl: { c: ["Arábia Saudita", "Venezuela"], s: ["Oriente Médio → EUA (importação histórica)"], m: [[32.3, 30.6, "USS Quincy (Canal de Suez, 1945)"]] },
        ch: { m: "w", f: "o", r: [1935, 1955] }
      }
    ]
  },

  {
    id: "c3",
    t: "Do mar raso ao pico convencional",
    sub: "1945–1973 · Offshore no Golfo, Alasca e o pico de 1970",
    ideia: "A busca por novas reservas levou a indústria ao mar do Golfo do México e ao Ártico do Alasca, mas não impediu o pico histórico de 1970 — deixando os EUA expostos ao embargo árabe de 1973.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lHub", "lPip", "lBas", "lRel"] },
    s: [
      {
        y: 1947,
        v: [-90.92, 28.88, 6.0],
        t: "Ship Shoal 32 abre a fronteira marítima",
        x: [
          "Com as áreas terrestres mais fáceis já mapeadas, pequenas empresas começaram a olhar para as formações de sal que continuavam sob as águas rasas do Golfo do México, onde a Louisiana e o Texas já produziam em terra e nos pântanos.",
          "Em **1947** a Kerr-McGee, uma independente de Oklahoma, concluiu o poço **Kermac 16**, no bloco **Ship Shoal 32**, a cerca de 17 km da costa da Louisiana, em uns 6 metros de água. Foi o primeiro poço comercial fora da vista da terra firme.",
          "O Golfo virou uma nova província petrolífera, e a disputa sobre de quem eram as águas, dos estados ou da União, acabou nos tribunais e no Congresso: em 1953, o Submerged Lands Act deu aos estados as águas rasas e o Outer Continental Shelf Lands Act pôs os blocos mais afastados sob a administração federal."
        ],
        ref: [],
        fn: "Fontes: BOEM e Tyler Priest, The Offshore Imperative (Yergin não trata do episódio).",
        o: "Ship Shoal 32 fica na plataforma rasa ao sul da Louisiana, ponto de partida de toda a província offshore do Golfo.",
        hl: { b: ["Golfo do México (Offshore)"], f: ["Ship Shoal 32 (Kermac 16)"] },
        ch: { m: "b", f: "o", r: [1945, 1965], k: "Golfo do México (Offshore)" }
      },
      {
        y: 1951,
        v: [-84.0, 35.0, 3.8],
        t: "Malha transcontinental leva gás ao Nordeste",
        x: [
          "Depois da guerra, Nova York, Filadélfia e Boston ainda cozinhavam e aqueciam as casas com gás fabricado a partir do carvão, enquanto no Texas e na Louisiana grandes volumes de gás natural eram queimados nos campos. Faltava o duto.",
          "Os dutos de guerra Big Inch e Little Inch, vendidos em 1947 à Texas Eastern, foram convertidos para gás natural. Ao lado deles, o Tennessee Gas Pipeline e o Transco, que em 1951 ligou o Golfo a Nova York, cruzaram mais de 2.900 km até a Costa Leste. A escassez de aço da época e a pressão para poupar petróleo ajudaram: uma agência do governo chegou a recomendar que o gás ganhasse prioridade no aço.",
          "O gás virou energia de massa no Nordeste. Em 1954, porém, a Suprema Corte, no caso Phillips, submeteu o preço do gás vendido no poço à regulação federal, e os preços congelados desestimularam a oferta e ajudaram a produzir as faltas regionais dos anos 1970."
        ],
        ref: [{"b":"The Prize","c":"21","n":"The Postwar Petroleum Order","v":1}],
        fn: "Gasodutos e decisão Phillips (1954): FERC e EIA.",
        o: "Transco, Tennessee Gas e TETCO formam o feixe de gasodutos entre o Golfo (Texas/Louisiana) e o corredor industrial do Nordeste.",
        hl: { p: ["Transco (Golfo–Nova York)", "Tennessee Gas Pipeline", "Texas Eastern (TETCO)", "Colonial Pipeline (Houston–NY)"] },
        ch: { m: "", f: "g", r: [1945, 1973], a: [[1951, "Transco NY"]] }
      },
      {
        y: 1956,
        v: [-35, 32, 2.3],
        t: "Suez: o Texas segura a oferta e nascem as cotas",
        x: [
          "Em julho de 1956, o Egito de Nasser nacionalizou o Canal de Suez, e em **29 de outubro** Israel invadiu o Sinai, seguido por britânicos e franceses. O petróleo do Oriente Médio, em grande parte, continuou a correr. O problema era o transporte: sem o canal, os petroleiros tinham de contornar o Cabo da Boa Esperança, e um navio levando óleo do hemisfério ocidental à Europa carregava o dobro do que levaria saindo do Golfo Pérsico. A saída foi redirecionar a frota e buscar petróleo na América.",
          "Os EUA tinham a folga que a Europa procurava, com muita capacidade parada nos poços. Mas a Texas Railroad Commission, o órgão de cotas do estado, quase não liberou aumento de produção no inverno de **1957**, temendo que estoques inchados derrubassem os preços. Eden e depois Macmillan protestaram pessoalmente, e o *Daily Express* estampou: “Sem petróleo extra, dizem os sábios do Texas”. O comissário Thompson respondeu que a Inglaterra ainda via os Estados Unidos como uma província.",
          "A crise deixou uma conta política em Washington. Com a queda de preços que veio depois, os produtores independentes intensificaram o lobby por proteção. Eisenhower, que preferia o livre comércio, tentou primeiro restrições “voluntárias” e chegou a sugerir que o governo estocasse óleo estrangeiro barato em poços esgotados, ideia que seu comitê rejeitou como impraticável. Em **10 de março de 1959**, ele afinal impôs cotas obrigatórias à importação, que durariam 14 anos e limitaram as compras externas a 9% do consumo."
        ],
        ref: [{"b":"The Prize","c":"24","n":"The Suez Crisis","v":1},{"b":"The Prize","c":"26","n":"OPEC and the Surge Pot","v":1}],
        fn: "A data da nacionalização do canal (julho de 1956) é de referência geral; Yergin descreve o episódio no cap. 24.",
        o: "o canal de Suez liga o Mediterrâneo ao Mar Vermelho, e é por ele que o óleo do Golfo Pérsico chegava à Europa antes de a crise forçar o desvio pelo Cabo.",
        hl: {"c":["Egito","Reino Unido","França","Israel"],"s":["Oriente Médio → EUA (importação histórica)"],"m":[[32.3,30.6,"Canal de Suez"]]},
        ch: {"m":"","f":"o","r":[1948,1972],"a":[[1956,"Suez"],[1959,"Cotas de importação"]]}
      },
      {
        y: 1968,
        v: [-148.45, 70.26, 4.2],
        t: "Prudhoe Bay revela gigante no Ártico",
        x: [
          "Nos anos 1960 as maiores empresas americanas procuravam o próximo campo grande, e uma parte foi para o Alasca. Em 1965 a Atlantic Richfield (futura ARCO), associada à Humble, do grupo Jersey, ganhou cerca de dois terços das áreas na estrutura de Prudhoe Bay, na costa ártica. Era uma aposta cara: a BP já tinha furado seis poços secos na região, e um poço da ARCO ao sul, também seco, levou o presidente da empresa, Robert Anderson, a decidir se valia insistir.",
          "Anderson mandou furar mais uma vez. O poço encontrou óleo e gás, com um rugido que um geólogo comparou ao de quatro jatos, e em 1968 um poço vizinho confirmou um campo gigante. A consultoria DeGolyer and MacNaughton estimou até 10 bilhões de barris recuperáveis, o maior campo já descoberto na América do Norte (as estimativas atuais chegam a cerca de 13 bilhões).",
          "O problema era levar o óleo ao mercado: Prudhoe Bay fica no Ártico, a mais de mil quilômetros do porto livre de gelo mais próximo, e o óleo só sairia por um oleoduto que ninguém tinha construído."
        ],
        ref: [{"b":"The Prize","c":"28","n":"The Hinge Years: Countries Versus Companies","v":1}],
        fn: "Estimativa atual de 13 bilhões de barris: EIA e Alaska Oil and Gas Conservation Commission.",
        o: "Prudhoe Bay e Kuparuk situam-se na planície costeira do North Slope, voltada para o mar de Beaufort.",
        hl: { b: ["North Slope (Alasca)"], f: ["Prudhoe Bay", "Kuparuk River"] },
        hc: "exxon",
        ch: { m: "b", f: "o", r: [1960, 1985], k: "North Slope (Alasca)" }
      },
      {
        y: 1970,
        v: [-98.0, 38.0, 3.2],
        t: "O pico histórico de 1970 e a aposta de Hubbert",
        x: [
          "Em 1956, numa reunião em San Antonio, King Hubbert, geólogo da Shell, declarou que a produção de petróleo dos EUA chegaria ao pico entre 1965 e 1970 e depois cairia. Ele mesmo contou, anos mais tarde, que não tinha certeza de que não iam pendurá-lo no primeiro poste. A dúvida lhe viera ao ouvir um colega dizer que ainda havia 500 anos de petróleo no subsolo, o que lhe parecia impossível.",
          "Em **1970** o pico chegou: a produção americana de óleo (bruto, condensado e líquidos de gás natural) atingiu 11,3 milhões de barris por dia. Só de petróleo bruto, na conta da EIA, eram 9,6 milhões.",
          "Três anos depois o embargo mostrou que ele tinha razão, e Hubbert virou profeta. A ideia do pico americano marcou a política e a economia por quase quatro décadas, até o xisto desmontá-la."
        ],
        ref: [{"b":"The Quest","c":"11","n":"Is the World Running Out of Oil?","v":1},{"b":"The Prize","c":"28","n":"The Hinge Years: Countries Versus Companies","v":1}],
        fn: "Óleo com LGN (11,3 Mbpd): Energy Institute, Statistical Review 2026; só petróleo bruto (9,6 Mbpd): EIA.",
        o: "no gráfico de produção nacional de petróleo, observe a inflexão nítida exatamente em 1970.",
        hl: { b: ["East Texas / Gulf Coast", "Permian (Midland / Delaware)", "Califórnia (San Joaquin / LA)"] },
        ch: { m: "", f: "o", r: [1955, 1985], a: [[1970, "Pico: 11,3 Mbpd (bruto: 9,6)"]], big: 1 }
      },
      {
        y: 1971,
        v: [-97.74, 30.27, 4.6],
        t: "Fim do excesso ocioso e dependência externa",
        x: [
          "Durante décadas o Texas foi o seguro do mundo ocidental. Os poços do estado produziam abaixo da capacidade, por ordem da Railroad Commission, e bastava liberá-los para cobrir um corte no Oriente Médio, como em 1951, 1956 e 1967. De 1957 a 1963 a folga americana somava cerca de 4 milhões de barris por dia.",
          "Em 1970 só restava 1 milhão de barris por dia de capacidade ociosa, e foi o ano em que a produção americana chegou ao pico. Em **março de 1971**, pela primeira vez em um quarto de século, a comissão liberou os poços do Texas a 100% da capacidade. O presidente do órgão disse que era uma ocasião “histórica”, e triste: o velho guerreiro que sempre respondia à convocação já não conseguia se levantar.",
          "Sem folga em casa, os EUA passaram a depender do mercado mundial, e o poder de fixar preço migrou para quem ainda tinha capacidade sobrando, sobretudo a Arábia Saudita e o Golfo. Dois anos e meio depois, o embargo mostrou o tamanho da mudança."
        ],
        ref: [{"b":"The Prize","c":"28","n":"The Hinge Years: Countries Versus Companies","v":1},{"b":"The Prize","c":"24","n":"The Suez Crisis","v":1},{"b":"The Prize","c":"26","n":"OPEC and the Surge Pot","v":0}],
        fn: "",
        o: "com Texas e Louisiana no limite físico de capacidade, a diferença entre consumo e produção passa a ser coberta por importações.",
        hl: { b: ["East Texas / Gulf Coast", "Permian (Midland / Delaware)"], c: ["Arábia Saudita", "Venezuela", "Canadá"] },
        ch: { m: "", f: "o", r: [1960, 1978], a: [[1971, "RRC 100%"]] }
      },
      {
        y: 1973,
        v: [-35.0, 30.0, 1.5],
        t: "Embargo de 1973 e choque nos postos",
        x: [
          "Em outubro de 1973, durante a Guerra do Yom Kippur, os países do Golfo negociavam preços com as companhias em Viena e depois no Kuwait. No dia **16 de outubro**, sem esperar resposta, os cinco exportadores árabes e o Irã anunciaram por conta própria uma alta de 70% no preço de referência, para US$ 5,11 o barril. Foi uma decisão unilateral, de um tipo que as companhias nunca tinham visto.",
          "No dia seguinte, os ministros árabes decretaram cortes de produção e, logo depois, um embargo contra os países que apoiavam Israel, os EUA à frente, que tinham montado uma ponte aérea para reabastecer os israelenses. Para Henry Kissinger, o embargo mudou de forma irreversível o mundo construído depois da guerra. O petróleo tinha virado arma.",
          "Em poucos meses o barril foi de cerca de US$ 3 para perto de US$ 12. Vieram as filas nos postos, o medo de faltar combustível e a inflação, e a segurança energética virou assunto central de governo: controles de preço, a reserva estratégica e a ideia de que os EUA já não podiam produzir tudo o que consumiam."
        ],
        ref: [{"b":"The Prize","c":"29","n":"The Oil Weapon","v":1},{"b":"The Prize","c":"30","n":"Bidding for Our Life","v":1}],
        fn: "Barril a cerca de US$ 12 em janeiro de 1974: preço de referência anunciado no fim de 1973.",
        o: "a rota de importação do Oriente Médio para a Costa Leste e o Golfo sofre o corte abrupto de outubro de 1973.",
        hl: { c: ["Arábia Saudita"], s: ["Oriente Médio → EUA (importação histórica)"] },
        ch: { m: "", f: "o", r: [1965, 1982], b: [1973, 1974], a: [[1973, "Embargo OPEP"]], big: 1 }
      }
    ]
  },

  {
    id: "c4",
    t: "Choques, SPR e mercados de referência",
    sub: "1973–1998 · TAPS, Reserva Estratégica, Cushing WTI e Henry Hub",
    ideia: "Para responder aos choques da OPEP, os EUA criaram a Reserva Estratégica, abriram o Alasca pelo TAPS e desregularam os mercados — dando origem aos dois grandes referenciais de preço: WTI em Cushing e Henry Hub.",
    L: { p: "a", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lBas", "lFlow"] },
    s: [
      {
        y: 1975,
        v: [-93.45, 29.88, 5.2],
        t: "Reserva Estratégica e veto às exportações",
        x: [
          "Depois do embargo, Washington queria um seguro contra o próximo corte, e queria também manter o óleo nacional dentro do país. O Congresso, de maioria democrata, brigava com o presidente Gerald Ford sobre como fazer isso: preços controlados, metas de consumo, estoques. Em dezembro de 1975 o presidente sancionou o **Energy Policy and Conservation Act**, o EPCA.",
          "A lei criou a **Reserva Estratégica de Petróleo (SPR)**, guardada em cavernas de sal na Costa do Golfo, no Texas e na Louisiana, e também impôs as primeiras metas de eficiência dos carros (de 13 para 27,5 milhas por galão em dez anos) e restringiu a exportação de petróleo bruto, um veto que duraria 40 anos. No mesmo período, os países consumidores criaram a Agência Internacional de Energia para coordenar estoques de emergência.",
          "A reserva chegaria a mais de 700 milhões de barris de capacidade. Já o controle de preços, mantido até 1981, agravou o segundo choque, depois da Revolução Iraniana de **1979**: as filas voltaram."
        ],
        ref: [{"b":"The Prize","c":"32","n":"The Adjustment","v":1},{"b":"The Prize","c":"33","n":"The Second Shock: The Great Panic","v":0}],
        fn: "Capacidade nominal da SPR e detalhes do veto à exportação: DOE e EIA.",
        o: "as quatro unidades da SPR (Bryan Mound, Big Hill, West Hackberry e Bayou Choctaw) concentram-se na costa Texas–Louisiana.",
        hl: { h: ["Reserva Estratégica — SPR (TX/LA)"], c: ["Irã", "Arábia Saudita"] },
        ch: { m: "", f: "o", r: [1970, 1985], b: [1973, 1981], a: [[1975, "EPCA: SPR + Veto"]] }
      },
      {
        y: 1977,
        v: [-148.5, 65.5, 3.3],
        t: "Oleoduto Trans-Alaska chega a Valdez",
        x: [
          "Depois de Prudhoe Bay, o óleo ficou preso no Ártico por cinco anos. Em 1970 uma liminar federal, obtida por ambientalistas animados pelo vazamento de Santa Bárbara (1969), paralisou o projeto do oleoduto, e havia ainda a negociação das terras dos povos nativos do Alasca.",
          "O embargo de 1973 desbloqueou a obra: o Congresso autorizou o **Trans-Alaska Pipeline System (TAPS)**, um duto de **1.288 km** que cruza três cadeias de montanhas, sustentado sobre apoios que não deixam o calor do óleo derreter o permafrost, até **Valdez**, no Pacífico. O custo foi de cerca de US$ 8 bilhões, quase nove vezes a estimativa inicial (Alyeska Pipeline Service Co.). O óleo começou a correr em **junho de 1977**, e o TAPS chegaria a mais de 2 milhões de barris por dia em 1988.",
          "Yergin o chama de a mais importante contribuição nova para o suprimento de energia americano desde o East Texas de Dad Joiner. O fluxo ártico segurou a queda: a produção nacional ficou em cerca de 10,6 milhões de barris por dia de óleo em 1985 (9 milhões só de bruto, na conta da EIA), mas o declínio natural de Prudhoe Bay a derrubou de novo nos anos 1990."
        ],
        ref: [{"b":"The Prize","c":"28","n":"The Hinge Years: Countries Versus Companies","v":1},{"b":"The Prize","c":"32","n":"The Adjustment","v":0}],
        fn: "Extensão, vazão máxima e produção nacional de 1985: Alyeska e EIA.",
        o: "acompanhe o TAPS descendo de norte a sul por todo o Alasca até o terminal marítimo de Valdez, onde navios levam o óleo à Costa Oeste.",
        hl: { b: ["North Slope (Alasca)"], f: ["Prudhoe Bay", "Kuparuk River"], p: ["Trans-Alaska Pipeline (TAPS)"], h: ["Valdez Marine Terminal (AK)"], s: ["Alasca (Valdez) → Costa Oeste (petróleo)"] },
        hc: "bp",
        ch: { m: "b", f: "o", r: [1975, 2005], k: "North Slope (Alasca)" }
      },
      {
        y: 1979,
        v: [50, 30, 3],
        t: "Revolução iraniana, filas nos postos e Doutrina Carter",
        x: [
          "No fim de 1978, as exportações do Irã, o segundo maior exportador do mundo, pararam por causa da revolução. Outros países aumentaram a produção, e a Arábia Saudita passou de 8,5 para 10,5 milhões de barris por dia, mas no primeiro trimestre de 1979 o mundo livre produzia cerca de 2 milhões a menos do que no fim do ano anterior. Para uma demanda de 50 milhões, a falta era pequena. O pânico fez o resto, e o preço foi de US$ 13 para US$ 34 o barril. Era o segundo choque do petróleo em menos de uma década.",
          "Nos EUA, o pânico tomou a forma de **filas nos postos** que davam a volta no quarteirão. As regras pioraram o quadro: o controle de preços limitava a economia de combustível, o sistema federal de alocação congelava a distribuição pelo padrão histórico, e alguns estados limitaram a compra a US$ 5 por vez, o que obrigava o motorista a voltar mais vezes. Na Califórnia, onde os estoques eram baixos, os 12 milhões de veículos pareciam ter ido encher o tanque ao mesmo tempo. Em **abril de 1979**, Carter anunciou a desregulamentação dos preços, acompanhada de um imposto sobre lucros extraordinários das petroleiras.",
          "Em dezembro, a União Soviética invadiu o Afeganistão, e a pergunta passou a ser se Moscou queria chegar ao Golfo. Em **janeiro de 1980**, Carter respondeu com a doutrina que leva seu nome: qualquer tentativa de uma força externa de controlar a região do Golfo Pérsico seria vista como ataque aos interesses vitais dos EUA e “repelida por todos os meios necessários, inclusive a força militar”. Yergin observa que a frase tornava explícito o que presidentes americanos vinham dizendo desde a promessa de Truman a Ibn Saud, em 1950."
        ],
        ref: [{"b":"The Prize","c":"33","n":"The Second Shock: The Great Panic","v":1},{"b":"The Prize","c":"34","n":"“We’re Going Down”","v":1}],
        fn: "A série de preços usada é a do relato de Yergin (de US$ 13 a US$ 34); o atlas mostra o Brent emendado no gráfico.",
        o: "o Irã e a Arábia Saudita ficam nas duas margens do Golfo Pérsico, por onde passava então grande parte do petróleo exportado pelo mundo.",
        hl: {"c":["Irã","Arábia Saudita"],"m":[[51.4,35.7,"Teerã"]]},
        ch: {"m":"","f":"o","r":[1974,1986],"a":[[1979,"Segundo choque"]]}
      },
      {
        y: 1983,
        v: [-96.77, 35.98, 5.4],
        t: "Desregulamentação e criação do WTI em Cushing",
        x: [
          "Nos anos 1970 o governo fixou o preço do petróleo produzido no país, com valores diferentes para o óleo “velho” e o “novo”, e montou um sistema de cotas e direitos de compra que, nas palavras de Yergin, fazia o antigo regime de cotas de importação parecer simples como um haicai. O resultado foram distorções e filas.",
          "Jimmy Carter começou a desmontar o controle, e uma das primeiras decisões de Ronald Reagan, em janeiro de 1981, foi acelerar o processo. Sem o controle, os EUA deixaram de ser uma ilha: passaram a estar ligados ao mercado mundial.",
          "Em **30 de março de 1983** a bolsa NYMEX, em Nova York, lançou o contrato futuro do petróleo **WTI**, entregue em **Cushing**, Oklahoma. Antes, o petróleo se vendia sobretudo em contratos de longo prazo, a preço combinado entre as empresas e os governos. A partir dali virou mais uma mercadoria negociada todos os dias, e o preço do WTI passou a ser o que se vê nos noticiários."
        ],
        ref: [{"b":"The Prize","c":"35","n":"Just Another Commodity?","v":1},{"b":"The Prize","c":"34","n":"“We’re Going Down”","v":0}],
        fn: "Data de lançamento do contrato (30/03/1983): NYMEX/CME.",
        o: "Cushing está no centro do continente, onde convergem linhas de Oklahoma, Texas e Canadá.",
        hl: { h: ["Cushing (Oklahoma — Hub WTI)"], f: ["Glenn Pool / Cushing"], p: ["Seaway (Cushing–Freeport)", "Capline (Golfo–Midwest)"] },
        ch: { m: "", f: "o", r: [1978, 1992], a: [[1981, "Desregulamentação"], [1983, "WTI Cushing"]] }
      },
      {
        y: 1986,
        v: [-95.36, 29.76, 4.0],
        t: "Contracorrente de 1986 e fusões das majors",
        x: [
          "Depois dos preços altos de 1979 a 1981, o consumo recuou e o petróleo do Alasca, do Mar do Norte e do México tomou mercado da OPEP. Desde 1983 a Arábia Saudita cumpria o papel de produtor “regulador”, cortando a própria produção para sustentar o preço dos outros. Em 1985 o custo disso tinha ficado alto demais.",
          "No fim de 1985 os sauditas mudaram de estratégia: passaram a defender volume, não preço, com contratos “netback” que pagavam às companhias o que o refinador obtivesse no mercado. A produção saudita subiu e o petróleo desabou, de cerca de US$ 30 para menos de US$ 12 no WTI em 1986. Milhares de pequenos produtores do Texas quebraram, e as importações americanas voltaram a crescer.",
          "O choque acelerou uma onda de aquisições de empresas de petróleo, que já corria desde 1984 (a Chevron comprou a Gulf, por exemplo), e de reestruturação das majors. Com o barril barato e os poços convencionais em queda, quase ninguém apostava numa nova fronteira de produção em terra nos EUA."
        ],
        ref: [{"b":"The Prize","c":"36","n":"The Good Sweating: How Low Can It Go?","v":1},{"b":"The Prize","c":"35","n":"Just Another Commodity?","v":1}],
        fn: "Preços do WTI: EIA.",
        o: "no gráfico de preços, o tombo de 1986 marca o fim da escalada dos choques dos anos 1970.",
        hl: { c: ["Arábia Saudita", "México", "Canadá"], h: ["Houston Ship Channel (TX)", "Motiva Port Arthur (TX)"] },
        hc: "chevron",
        ch: { m: "", f: "o", r: [1978, 2000], a: [[1986, "Contrachoque"]], big: 1 }
      },
      {
        y: 1990,
        v: [-92.03, 29.96, 5.5],
        t: "Henry Hub unifica o preço do gás",
        x: [
          "O gás natural também tinha sido preso por regulação: com os preços controlados na boca do poço, os invernos dos anos 1970 trouxeram faltas, e o Congresso, em 1978, aprovou uma lei (NGPA) que previa liberar os preços aos poucos. Yergin descreve o resultado como um compromisso de categorias de preço tão intrincado que só especialistas o entendiam.",
          "Entre 1985 e 1992, as Ordens 436 e 636 da FERC separaram a venda do gás do aluguel do duto, o chamado acesso aberto. Em **abril de 1990**, a NYMEX lançou o contrato futuro de gás natural em **Henry Hub**, em Erath, na Louisiana, onde se cruzam 13 gasodutos.",
          "O mercado aberto e transparente criou o que os produtores de xisto precisariam duas décadas depois: um ponto de preço de referência onde qualquer pequeno produtor podia vender seu gás."
        ],
        ref: [],
        fn: "Fontes: FERC, EIA e CME Group (Yergin quase não cobre a regulação do gás natural).",
        o: "Henry Hub no sul da Louisiana liga a bacia do Golfo aos grandes troncos rumo ao Meio-Oeste e ao Nordeste.",
        hl: { h: ["Henry Hub (Erath, Louisiana)"], p: ["Transco (Golfo–Nova York)", "Tennessee Gas Pipeline", "Texas Eastern (TETCO)"] },
        ch: { m: "", f: "g", r: [1980, 2000], a: [[1990, "Henry Hub NYMEX"]] }
      },
      {
        y: 1991,
        v: [46, 29, 3.4],
        t: "Guerra do Golfo e o teste da Reserva Estratégica",
        x: [
          "Às 2 da manhã de **2 de agosto de 1990**, o Iraque invadiu o Kuwait. Em setembro, quando Saddam Hussein ameaçou destruir o sistema de petróleo da Arábia Saudita, o preço nos mercados futuros chegou perto de US$ 40 o barril, mais que o dobro do que era antes da crise.",
          "Dessa vez, porém, o sistema respondeu. Em dezembro a produção perdida já estava compensada: só a Arábia Saudita recolocou 3 milhões de barris por dia de capacidade parada, três quartos do que faltava, e Venezuela e Emirados Árabes completaram. Diferente de 1973 e 1979, os EUA não tinham controles de preço nem alocações, e não houve filas nem distorções importantes. A dúvida era a **Reserva Estratégica de Petróleo**, criada nos anos 1970, com cerca de 600 milhões de barris: ela serviria só para falta física ou também para conter uma disparada de preço? Em novembro, o debate se resolveu a favor da liberação antecipada.",
          "A guerra aérea começou em **17 de janeiro de 1991**, com 700 aviões da coalizão. O preço subiu US$ 10 de início, de US$ 30 para US$ 40, e em poucas horas caiu US$ 20, abaixo do nível anterior à invasão. O ataque mostrou que Saddam não conseguiria ferir o suprimento saudita, e a certeza de que a reserva seria usada, se preciso, tirou o medo do preço. Yergin vê aí o resultado do sistema de segurança montado depois de 1973, com a Agência Internacional de Energia e os estoques estratégicos."
        ],
        ref: [{"b":"The Prize","c":"37","n":"Crisis in the Gulf","v":1}],
        fn: "Posição das cavernas da SPR: DOE.",
        o: "o Kuwait e o Iraque ficam no extremo norte do Golfo Pérsico, e as cavernas da Reserva Estratégica estão na costa do Texas e da Louisiana.",
        hl: {"c":["Kuwait","Iraque","Arábia Saudita"],"h":["Reserva Estratégica — SPR (TX/LA)"],"m":[[47.9,29.4,"Kuwait"]]},
        ch: {"m":"","f":"o","r":[1985,1998],"a":[[1990,"Invasão do Kuwait"]]}
      },
      {
        y: 1995,
        v: [-89.4, 28.2, 5.6],
        t: "Águas profundas renascem com Mars no Golfo",
        x: [
          "Com os campos rasos do Golfo do México em declínio e o barril abaixo de US$ 20, as grandes empresas precisavam de um incentivo para ir para águas profundas. A sísmica 3D mostrava melhor o que havia embaixo do sal, e o Congresso ajudou: o **Deep Water Royalty Relief Act**, de 1995, isentou de royalties os blocos profundos.",
          "Em **1996** a **Shell** começou a produzir no gigante **Mars**, a cerca de 900 m de lâmina d’água, seguido por **Ursa**, **Atlantis** e **Thunder Horse** (BP, 2008). O Golfo profundo chegou a produzir perto de 2 milhões de barris por dia de óleo de boa qualidade.",
          "Mas não bastou: as importações americanas bateram recorde em 2005, ano do furacão Katrina, que paralisou a produção offshore e mostrou como o Golfo era também um ponto frágil."
        ],
        ref: [{"b":"The Quest","c":"6","n":"Aggregate Disruption","v":1}],
        fn: "Mars, Ursa, Atlantis e Thunder Horse: BOEM e Shell/BP (Yergin 1991 não cobre o período). Katrina: Quest, cap. 6.",
        o: "os grandes campos profundos (Mars / Ursa, Thunder Horse, Atlantis, Mad Dog) alinham-se ao sul do delta do Mississippi.",
        hl: { b: ["Golfo do México (Offshore)"], f: ["Mars / Ursa", "Thunder Horse", "Atlantis", "Mad Dog / Argos", "Eugene Island 330"], h: ["LOOP — Louisiana Offshore Oil Port"] },
        hc: "shell",
        ch: { m: "b", f: "o", r: [1990, 2015], k: "Golfo do México (Offshore)" }
      }
    ]
  },

  {
    id: "c5",
    t: "George Mitchell e o nascimento do shale gas",
    sub: "1981–2009 · Barnett Shale, fraturamento e a virada do gás não convencional",
    ideia: "A teimosia de George Mitchell no Barnett Shale, combinada à perfuração horizontal e aplicada a Marcellus e Haynesville, fez a produção americana de gás disparar, derrubou o Henry Hub e expulsou o carvão das usinas elétricas.",
    L: { p: "g", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lBas", "lFlow"] },
    s: [
      {
        y: 1998,
        v: [-97.5, 32.9, 6.2],
        t: "Barnett Shale: a teimosia de George Mitchell",
        x: [
          "George Mitchell era filho de um pastor de cabras grego que foi parar em Galveston, e começou sem um tostão: pagou a faculdade servindo mesa e consertando roupa dos colegas. No começo dos anos 1980 tinha uma empresa independente em Houston e um problema prático. A Mitchell Energy fornecia 10% do gás de Chicago por contrato, e o gás dos poços convencionais que sustentava esse contrato estava acabando.",
          "Mitchell passou a olhar para o Barnett Shale, uma rocha negra sob Dallas e Fort Worth que todos tratavam como a mãe do gás, e não como reservatório. Foram quase vinte anos de tentativa e erro, com geólogos e diretores céticos e a empresa perdendo dinheiro. Em 1997, a única grande companhia que ainda testava o Barnett fechou o escritório. Mitchell não desistiu.",
          "O engenheiro Nick Steinsberger experimentou em 1997 trocar o gel caro por água e areia, sem resultado. Numa última tentativa, no poço SH Griffin nº 4, em Dish, soltou a areia mais devagar, e na primavera de 1998 o poço superou todos os que a Mitchell já tinha furado. Estava quebrado o código do xisto. Ainda assim, quando Mitchell, com sessenta anos de ofício, pôs a empresa à venda, três companhias a examinaram e recusaram: para elas, o xisto era um fracasso comercial."
        ],
        ref: [{"b":"The Quest","c":"16","n":"The Natural Gas Revolution","v":1},{"b":"The New Map","c":"1","n":"The Gas Man","v":1}],
        fn: "",
        o: "o Barnett Shale estende-se sob a área metropolitana de Fort Worth e condados vizinhos no centro-norte do Texas.",
        hl: { b: ["Fort Worth (Barnett)"], f: ["Barnett Shale (Fort Worth)"] },
        hc: "mitchell",
        ch: { m: "b", f: "g", r: [1985, 2005], k: "Fort Worth (Barnett)" }
      },
      {
        y: 2002,
        v: [-97.4, 32.8, 5.6],
        t: "Slickwater e perfuração horizontal destravam a rocha",
        x: [
          "O método de Mitchell funcionava em poços verticais, mas a camada de xisto é fina, e cada poço retirava pouco. Larry Nichols, presidente da Devon, uma independente de Oklahoma City que já tinha recusado comprar a Mitchell, reparou em 2001 que a produção do Barnett subia de repente e quis saber por quê. A resposta era óbvia: a Mitchell tinha decifrado a rocha.",
          "Em **2002** a **Devon** comprou a Mitchell Energy por **US$ 3,5 bilhões**. Trazia o que faltava: a perfuração horizontal, que nascera nos anos 1980 e permitia desviar o poço para correr dentro da camada. Em 2002 furou sete poços horizontais; em 2003, outros 55. Nichols disse que, em 2003, a empresa já estava muito confiante de que aquilo funcionava, e funcionava.",
          "Foi a união das duas técnicas, fraturamento com pouca areia e poço horizontal, que abriu a revolução do gás de xisto. Independentes como Chesapeake, EOG e XTO correram para outras regiões, na Louisiana, no Arkansas, em Oklahoma e depois no Marcellus. E como o dono da terra nos EUA costuma ser dono do subsolo, os proprietários passaram a receber royalties, o que acelerou os arrendamentos."
        ],
        ref: [{"b":"The Quest","c":"16","n":"The Natural Gas Revolution","v":1},{"b":"The New Map","c":"1","n":"The Gas Man","v":1}],
        fn: "Produção do Barnett (> 5 Bcf/d): EIA e Texas Railroad Commission.",
        o: "no gráfico de bacias em gás, Fort Worth (Barnett) dispara após 2002, inaugurando a curva exponencial do shale.",
        hl: { b: ["Fort Worth (Barnett)"], f: ["Barnett Shale (Fort Worth)"] },
        hc: "devon",
        ch: { m: "b", f: "g", r: [1995, 2012], k: "Fort Worth (Barnett)", a: [[2002, "Devon + Mitchell"]] }
      },
      {
        y: 2005,
        v: [-90.5, 28.8, 4.8],
        t: "Katrina e Rita paralisam o Golfo",
        x: [
          "O Golfo do México é o maior complexo de energia dos EUA. Na época, quase 30% do petróleo e 20% do gás produzidos no país vinham de poços marítimos ali, e quase um terço de toda a capacidade de refino estendia-se pela costa. Em **28 de agosto de 2005**, o furacão Katrina, com ventos perto de 280 km/h, entrou direto nesse complexo. Os trabalhadores fecharam os poços e saíram de helicóptero antes da chegada da tempestade.",
          "Katrina e, semanas depois, Rita atingiram mais de 3 mil plataformas e cerca de 35 mil km de dutos submarinos. **115 plataformas** foram destruídas, na maioria antigas, que não seguiam o padrão de 1988, e outras 52 foram danificadas, mas as instalações não vazaram. No pior momento, os furacões tiraram do ar 29% da produção de petróleo e quase 30% da capacidade de refino dos EUA. Sem luz, os dutos que levam derivados à Costa Leste pararam, e a gasolina faltou no Sudeste e no Meio-Atlântico, mesmo com o combustível guardado nos tanques dos postos.",
          "Foi a maior interrupção da oferta de petróleo da história dos EUA, de até 1,5 milhão de barris por dia, e outros países mandaram estoques de emergência para o país. Para Yergin, Katrina e Rita se somaram a Venezuela, Nigéria e Iraque numa **perturbação agregada** que deixou o mercado sem folga, justamente quando o preço começava a subir."
        ],
        ref: [{"b":"The Quest","c":"6","n":"Aggregate Disruption","v":1}],
        fn: "A conversão de 175 milhas por hora para ≈ 280 km/h é do atlas.",
        o: "as plataformas e refinarias do Golfo, entre a Louisiana e o Texas, estavam todas na trajetória das tempestades.",
        hl: {"b":["Golfo do México (Offshore)"],"h":["Houston Ship Channel (TX)","Motiva Port Arthur (TX)"]},
        ch: {"m":"b","f":"o","r":[1995,2012],"k":"Golfo do México (Offshore)","a":[[2005,"Katrina e Rita"]]}
      },
      {
        y: 2007,
        v: [-78.2, 40.8, 5.0],
        t: "Marcellus transforma os Apalaches em potência",
        x: [
          "O Marcellus, uma camada espessa a uma milha ou mais de profundidade que se estende do oeste de Nova York à Pensilvânia, a Ohio e à Virgínia Ocidental, foi para onde as independentes levaram a técnica do Barnett depois de testá-la na Louisiana, no Arkansas e em Oklahoma. Era o que Yergin chama de “poderoso Marcellus”.",
          "Ele viria a ser a segunda maior província de gás do mundo, e possivelmente a maior, e o Utica, logo abaixo de parte dele, acrescentou ainda mais. O que empurrava as independentes a correr era o preço: depois de décadas de gás barato e abundante, o gás tinha ficado escasso e caro. A produção dos Apalaches passaria de 30 bilhões de pés cúbicos por dia, uma das maiores do mundo.",
          "Os Apalaches, berço do Poço Drake, voltaram ao centro do mapa energético. A falta de gasodutos virou assunto político: o estado de Nova York proibiu o fraturamento e barrou um duto que levaria gás barato do Marcellus à Nova Inglaterra, e em 2019 o condado de Westchester, ao norte de Nova York, passou a proibir novas ligações de gás em casas e pequenos negócios."
        ],
        ref: [{"b":"The Quest","c":"16","n":"The Natural Gas Revolution","v":1},{"b":"The New Map","c":"1","n":"The Gas Man","v":1},{"b":"The New Map","c":"3","n":"“If You Had Told Me Ten Years Ago”: The Manufacturing Renaissance","v":0}],
        fn: "Produção apalache (> 30 Bcf/d): EIA. O poço Renz nº 1 da Range Resources e o início da perfuração em larga escala (2004–2007) vêm de fontes complementares.",
        o: "Marcellus e Utica cobrem Pensilvânia, Virgínia Ocidental e leste de Ohio, junto ao antigo eixo industrial do Nordeste.",
        hl: { b: ["Apalaches (Marcellus / Utica)"], f: ["Marcellus (Pensilvânia / WV)", "Utica (Ohio / PA)"], p: ["Rover Pipeline (Marcellus–Midwest)", "Columbia Gas Appalachian", "Texas Eastern (TETCO)"] },
        hc: "eqt",
        ch: { m: "b", f: "g", r: [2004, 2022], k: "Apalaches (Marcellus / Utica)", big: 1 }
      },
      {
        y: 2008,
        v: [-93.5, 33.0, 5.2],
        t: "Haynesville e Fayetteville aceleram o gás",
        x: [
          "Com o sucesso no Texas e nos Apalaches, dezenas de empresas correram para outros folhelhos ricos em gás seco no Sul profundo. Na Louisiana e no Arkansas, o que Yergin chama de “shale gale” começou a aparecer nos números: em 2007 e 2008 a produção americana de gás subiu de forma que ninguém conseguia explicar.",
          "Em **2008**, a Chesapeake anunciou poços recordes no **Haynesville–Bossier**, no noroeste da Louisiana e no leste do Texas, a mais de 3.000 m de profundidade, e a Southwestern escalava o **Fayetteville**, no Arkansas. Os EUA deveriam estar enfrentando um declínio brusco da produção doméstica, para o qual o GNL importado parecia a única resposta. Aconteceu o oposto.",
          "Haynesville ficava perto de Henry Hub e dos polos químicos do Golfo, e virou o fornecedor mais ágil do futuro cinturão exportador de GNL. Em 2000 o xisto era 1% do gás americano; em 2011, 25%."
        ],
        ref: [{"b":"The Quest","c":"16","n":"The Natural Gas Revolution","v":1}],
        fn: "Profundidade e operadoras de Haynesville e Fayetteville: EIA e relatórios das empresas.",
        o: "Haynesville fica exatamente na divisa entre Texas e Louisiana, ligado diretamente à rede de Henry Hub.",
        hl: { b: ["Haynesville"], f: ["Haynesville–Bossier", "Fayetteville Shale"], h: ["Henry Hub (Erath, Louisiana)"] },
        hc: "expand",
        ch: { m: "b", f: "g", r: [2006, 2022], k: "Haynesville" }
      },
      {
        y: 2009,
        v: [-92.03, 29.96, 4.5],
        t: "Henry Hub despenca e descola da Europa e Ásia",
        x: [
          "Entre 2003 e 2008 o gás parecia tão escasso nos EUA, com o preço chegando a US$ 8–13 por MMBtu, que dezenas de terminais foram construídos ou planejados na Costa do Golfo e na Costa Leste para importar GNL. As empresas que acreditavam nisso, como a Cheniere, levantaram centenas de milhões de dólares para fazê-lo.",
          "O xisto virou tudo de cabeça para baixo. Em **2009** o preço médio do Henry Hub caiu para menos de **US$ 4/MMBtu**, e em 2012 chegaria a cerca de US$ 2,80, enquanto o gás na Europa e na Ásia, atado ao preço do petróleo, custava muito mais. O GNL, que parecia indispensável para os EUA, virou um suprimento marginal, e os terminais de importação ficaram sem função.",
          "A diferença de preço criou o incentivo para o que viria depois: converter os terminais de importação em terminais de exportação. Yergin conta que o Charif Souki, da Cheniere, recebeu em 2009 duas ligações, da Chesapeake e da Shell, com a mesma pergunta: o terminal que ele construía para importar poderia exportar?"
        ],
        ref: [{"b":"The Quest","c":"15","n":"Gas on Water","v":1},{"b":"The Quest","c":"16","n":"The Natural Gas Revolution","v":1},{"b":"The New Map","c":"4","n":"The New Gas Exporter","v":1}],
        fn: "Preços do Henry Hub: EIA; comparação com TTF/JKM: Energy Institute.",
        o: "no gráfico de preços de gás, a curva americana (Henry Hub) cai e se separa das cotações da Europa e da Ásia a partir de 2009.",
        hl: { h: ["Henry Hub (Erath, Louisiana)"], l: ["Sabine Pass LNG (LA)", "Cove Point LNG (MD)", "Elba Island LNG (GA)"] },
        hc: "cheniere",
        ch: { m: "", f: "g", r: [2000, 2020], a: [[2009, "Henry Hub descola"]], big: 1 }
      },
      {
        y: 2009,
        v: [-83.0, 38.5, 4.0],
        t: "Térmicas a gás substituem o carvão",
        x: [
          "Por décadas, as usinas a carvão da Pensilvânia, de Kentucky e da bacia de Powder River geraram cerca de metade da eletricidade americana. Depois da crise de preços de gás dos anos 1970, as elétricas, lembrando das faltas, relutavam em usar mais gás.",
          "Com o gás abundante e barato a partir de **2009**, as termelétricas de ciclo combinado passaram a gerar eletricidade mais barata do que o carvão. A fatia do carvão caiu de cerca de 45% em 2009 para menos de 17% nos anos 2020, e a do gás passou de 40%. Para Yergin, o gás barato também mudou a conta para a energia nuclear e para os novos parques eólicos, que passaram a competir com um preço de eletricidade menor.",
          "Essa troca explica a maior parte da queda das emissões de CO₂ do setor elétrico americano nos anos 2010 e devolveu competitividade à indústria química e siderúrgica."
        ],
        ref: [{"b":"The Quest","c":"16","n":"The Natural Gas Revolution","v":1},{"b":"The New Map","c":"3","n":"“If You Had Told Me Ten Years Ago”: The Manufacturing Renaissance","v":0}],
        fn: "Participação do carvão e do gás na geração: EIA (Electric Power Monthly).",
        o: "o gás dos Apalaches (Marcellus/Utica) abastece diretamente o antigo cinturão industrial e elétrico do Meio-Oeste e da Costa Leste.",
        hl: { b: ["Apalaches (Marcellus / Utica)", "Fort Worth (Barnett)", "Haynesville"] },
        ch: { m: "", f: "g", r: [2005, 2022], a: [[2009, "Coal-to-gas"], [2015, "Gás > carvão"]] }
      }
    ]
  },

  {
    id: "c6",
    t: "Tight oil e a corrida pelo Permian",
    sub: "2008–2016 · Bakken, Eagle Ford, Permian e queda do WTI",
    ideia: "Quando o gás barateou e o petróleo ultrapassou US$ 80–100, os perfuradores levaram o fraturamento hidráulico para formações de óleo no Bakken, em Eagle Ford e no Permian — dobrando a oferta dos EUA e levando o Congresso a derrubar o veto de exportação em 2015.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lBas", "lFlow"] },
    s: [
      {
        y: 2008,
        v: [-103.3, 48.1, 5.4],
        t: "Bakken leva um novo boom à Dakota do Norte",
        x: [
          "Em 2007, na véspera de uma reunião do conselho, Mark Papa, presidente da EOG, olhou os números do gás que a empresa tinha achado no Barnett e percebeu que o preço ia despencar. A EOG tinha três opções: ir para o exterior, onde enfrentaria Exxon e Shell sem escala para isso; ir para o Golfo profundo, onde não tinha experiência; ou apostar no que sabia fazer, o xisto, mas à procura de petróleo. A tese da indústria dizia que o óleo, com moléculas maiores que as do gás, não passaria pelos poros da rocha. A equipe mediu e descobriu que passava.",
          "Enquanto isso, na Dakota do Norte, o petróleo tinha sido achado em 1951 e a promessa de um “eldorado” murchou. Harold Hamm, filho de um meeiro de Oklahoma e dono da Continental, apostou no Bakken e no Three Forks, a duas milhas de profundidade. A solução foi fraturar o poço horizontal em estágios, e em 2009 funcionava. A produção do estado subiu de 85 mil barris por dia em 2004 para 419 mil em 2011 e 1,1 milhão em 2014, e a Dakota do Norte passou a Califórnia e o Alasca.",
          "Faltavam dutos, e a solução foi o trem: o petróleo transportado por ferrovia nos EUA foi de 50 mil barris por dia em 2010 para mais de 1 milhão em 2014, em composições de até cem vagões. O Dakota Access Pipeline, de ≈ 520–570 mil barris por dia em 2017 (≈ 750 mil após a expansão de 2021), só ficaria pronto em 2017, depois de uma longa batalha."
        ],
        ref: [{"b":"The New Map","c":"2","n":"The “Discovery” of Shale Oil","v":1},{"b":"The New Map","c":"6","n":"Pipeline Battles","v":1}],
        fn: "Produção estadual: EIA e North Dakota Industrial Commission (citadas por Yergin).",
        o: "Williston (Bakken) fica no extremo norte das Grandes Planícies, junto à fronteira canadense, longe das refinarias do Golfo.",
        hl: { b: ["Williston (Bakken)"], f: ["Bakken / Three Forks"], p: ["Dakota Access (DAPL — Bakken–IL)", "Northern Border / Alliance"] },
        hc: "eog",
        ch: { m: "b", f: "o", r: [2005, 2020], k: "Williston (Bakken)" }
      },
      {
        y: 2010,
        v: [-98.5, 28.8, 6.0],
        t: "Eagle Ford une óleo, condensado e gás",
        x: [
          "A EOG chegou ao Eagle Ford, no sul do Texas, por uma razão pouco óbvia: o folhelho era tido como a “cozinha” de outros campos do estado e visto como inútil por si só. Mas os geólogos da empresa encontraram perfis antigos de poços pequenos, que produziam pouco mas de um jeito idêntico ao dos poços de xisto: muito no começo e depois um fluxo baixo e estável.",
          "Papa mandou arrendar o máximo de terra, o mais discretamente possível. No fim a EOG tinha meio milhão de acres, a US$ 400 o acre, e achava ter quase um bilhão de barris. Quando perfurou, viu que tinha subestimado as reservas. Em 2010, num congresso de investidores, Papa disse que o petróleo horizontal em rocha não convencional seria um divisor de águas na América do Norte. Foi o que aconteceu: o preço do acre foi de US$ 400 para US$ 53 mil.",
          "O Eagle Ford produz óleo leve, condensado rico em líquidos de gás e gás seco em três faixas paralelas, perto de refinarias e terminais de Corpus Christi e Houston, e levou a produção do Texas a mais do que triplicar entre 2009 e 2014. Em 2014 o estado produzia mais petróleo do que o México, e mais do que qualquer país da OPEP exceto Arábia Saudita e Iraque."
        ],
        ref: [{"b":"The New Map","c":"2","n":"The “Discovery” of Shale Oil","v":1}],
        fn: "Eagle Ford acima de 1,5 Mbpd em 2014–2015 e faixas de óleo, condensado e gás: EIA.",
        o: "Eagle Ford forma uma faixa curva no sul do Texas ao lado do complexo portuário e de refino de Corpus Christi.",
        hl: { b: ["Eagle Ford"], f: ["Eagle Ford"], h: ["Complexo de Refino Corpus Christi (TX)", "Houston Ship Channel (TX)"] },
        hc: "conocophillips",
        ch: { m: "b", f: "o", r: [2008, 2022], k: "Eagle Ford" }
      },
      {
        y: 2010,
        v: [-88.4, 28.7, 5.6],
        t: "Deepwater Horizon e o poço Macondo",
        x: [
          "Em 2009, o Golfo do México respondia por 30% do petróleo produzido nos EUA, e a produção americana subiu pela primeira vez desde 1991, puxada pelas águas profundas. Era a província petrolífera que mais crescia no mundo. Na manhã de **20 de abril de 2010**, um helicóptero levou executivos da Transocean e da BP à Deepwater Horizon, a 48 milhas (≈ 77 km) da costa da Louisiana, para homenagear a equipe pelo histórico de segurança. O poço, chamado Macondo, tinha descido por quase 1.500 metros de água e mais de 4 mil metros de rocha, e faltava só tampá-lo com cimento.",
          "Na véspera, decidira-se dispensar o teste de aderência do cimento, tido como desnecessário. Às 19h55 do dia 20, o teste de pressão foi considerado satisfatório, e a leitura estava errada: petróleo e gás subiam pelo cimento. Às 21h41, o capitão de um navio vizinho viu a lama jorrar sobre a plataforma. O preventor de explosões, de 450 toneladas, a última defesa, não cortou o tubo por 1,4 polegada. Às 21h49 vieram as explosões, e a plataforma afundou em 22 de abril. Morreram 11 dos 126 tripulantes.",
          "Não existia método para conter um vazamento daquele tamanho a não ser perfurar um poço de alívio, o que levaria três meses ou mais. O executivo-chefe da BP, Tony Hayward, disse que era um acidente que “todas as nossas deliberações corporativas diziam que não poderia acontecer”. Entre 1971 e 2009, segundo o Departamento do Interior, os vazamentos por explosão em águas federais somaram apenas 1.800 barris. Macondo mudou a conversa sobre risco, regulação e o custo de produzir em águas profundas."
        ],
        ref: [{"b":"The Quest","c":"12","n":"Unconventional","v":1}],
        fn: "A última frase do 3º parágrafo é leitura do atlas, não de Yergin. Conversões: 5.000 pés ≈ 1.500 m; 13.000 pés ≈ 4.000 m.",
        o: "o poço Macondo, no bloco Mississippi Canyon 252, fica a mais de 60 km da costa da Louisiana, no Golfo do México profundo.",
        hl: {"b":["Golfo do México (Offshore)"],"m":[[-88.37,28.74,"Macondo (MC 252)"]]},
        ch: {"m":"b","f":"o","r":[2000,2016],"k":"Golfo do México (Offshore)","a":[[2010,"Macondo"]]}
      },
      {
        y: 2012,
        v: [-102.5, 31.9, 5.4],
        t: "Permian ressuscita em Midland e Delaware",
        x: [
          "A Bacia Permian tinha uma história de altos e baixos. Em 1920 diziam que tinha “pouco a recomendar”. O primeiro poço de sucesso foi em 1923, em terras da Universidade do Texas, o *Santa Rita 1*, nome dado em homenagem à padroeira dos impossíveis. Em outubro de 1926, numa concessão que quase expirou, uma descoberta abriu a província. Depois da guerra, o Permian atraiu um jovem veterano da Marinha formado em Yale, George H. W. Bush. Em 2007 a produção chegou ao ponto mais baixo, 850 mil barris por dia, e um geólogo escreveu em 2006 que o papel do Permian estava “no passado”.",
          "Em novembro de 2011, os diretores da Pioneer, em Dallas, ouviram durante três horas os geólogos da empresa, que tinham estudado dois anos o xisto sob os seus 900 mil acres. A conclusão foi uma surpresa: sob eles havia camadas de rocha empilhadas como panquecas, uma a duas milhas abaixo da superfície, cujo petróleo corria com fraturamento e perfuração horizontal. “Foi o momento do ‘ahá’”, disse o presidente, Scott Sheffield. Em 2012 a Pioneer perfurou o primeiro poço horizontal bem-sucedido ali.",
          "Outras empresas seguiram. A falta agora era de trabalhadores, de casas e de escritórios: planejou-se um prédio de 53 andares em Midland. Em 2014 o Permian chegou a 2 milhões de barris por dia, quase 25% do petróleo bruto americano."
        ],
        ref: [{"b":"The New Map","c":"2","n":"The “Discovery” of Shale Oil","v":1},{"b":"The Prize","c":"11","n":"From Shortage to Surplus: The Age of Gasoline","v":0}],
        fn: "Produção posterior (mais de 6 Mbpd): EIA.",
        o: "a Bacia Permian divide-se em duas grandes sub-bacias produtoras: Delaware (oeste/Novo México) e Midland (leste).",
        hl: { b: ["Permian (Midland / Delaware)"], f: ["Permian — Bacia Delaware", "Permian — Bacia Midland", "Spraberry Trend"] },
        hc: "diamondback",
        ch: { m: "b", f: "o", r: [2008, 2025], k: "Permian (Midland / Delaware)", big: 1 }
      },
      {
        y: 2013,
        v: [-96.5, 39.0, 3.6],
        t: "Gargalos em Cushing e veto a Keystone XL",
        x: [
          "O petróleo das areias betuminosas do Canadá e o do Bakken seguiam para Cushing, em Oklahoma, e o congestionamento fez o preço do WTI cair, em certas fases de 2011 a 2013, até US$ 20 abaixo do Brent. Em 2012, com a gasolina a US$ 4 o galão, Obama foi a Cushing, deixou-se fotografar saindo de uma floresta de tubos e anunciou que pediria que se acelerasse o duto de Cushing à Costa do Golfo, o trecho sul do sistema Keystone.",
          "O trecho sul e a reversão do Seaway, que passou a levar óleo de Cushing para Freeport, aliviaram o gargalo. O Keystone XL, que encurtaria a rota do Canadá até Nebraska, virou outra coisa: uma bandeira. Ativistas se acorrentaram à cerca da Casa Branca, e o cientista do clima James Hansen disse que aprová-lo seria o fim do jogo para o planeta, apesar de o duto transportar menos de 1% do petróleo do mundo.",
          "Dois órgãos do Departamento de Estado passaram sete anos examinando o projeto e concluíram, em 2015, num relatório de onze volumes, que ele devia ser aprovado e que não havia razão ambiental para recusá-lo. O secretário John Kerry discordou e negou a licença, por temer o efeito sobre a credibilidade americana na pressão por metas climáticas. A decisão foi recebida com consternação no Canadá. O projeto seria cancelado de vez em 2021."
        ],
        ref: [{"b":"The New Map","c":"6","n":"Pipeline Battles","v":1}],
        fn: "Diferencial WTI–Brent, reversão do Seaway e cancelamento de 2021: EIA e TC Energy.",
        o: "os oleodutos canadenses descem até Cushing, onde precisam de linhas como Seaway para chegar às refinarias do Golfo.",
        hl: { h: ["Cushing (Oklahoma — Hub WTI)"], p: ["Keystone (Canadá–Cushing/Golfo)", "Keystone XL (cancelado)", "Seaway (Cushing–Freeport)", "Enbridge Mainline / Line 3"], c: ["Canadá"] },
        ch: { m: "", f: "o", r: [2008, 2018], a: [[2012, "Reversão Seaway"], [2015, "Veto Keystone XL"]] }
      },
      {
        y: 2014,
        v: [-20.0, 31.0, 1.4],
        t: "OPEP tenta conter o shale na guerra de preços",
        x: [
          "Em 2014 o xisto americano já tinha acrescentado ao mercado mundial mais barris do que o crescimento da demanda. Na reunião da OPEP em Viena, em novembro de 2014, o ministro saudita Ali Al-Naimi disse que os produtores de fora da OPEP precisavam “sentar à mesa”, e a recusa em cortar a produção foi a resposta. Antes, ele tinha conversado em particular com mexicanos e russos, a convite do venezuelano Rafael Ramírez, para sondar uma saída.",
          "O barril, que passava de US$ 100 em meados de 2014, caiu abaixo de US$ 30 no começo de 2016. A aposta era que o xisto, mais caro, quebraria. Quebraram muitas empresas, mas o setor cortou custos, com poços mais longos e perfuração em bloco, e voltou a crescer.",
          "Em dezembro de 2016 a OPEP e onze produtores de fora, liderados pela Rússia, fecharam em Viena um acordo de cortes: 1,2 milhão de barris por dia da OPEP e mais 558 mil de fora, 300 mil deles russos. Nasceu a OPEP+, uma aliança com a qual os sauditas passaram a contar com a Rússia para equilibrar o mercado diante do xisto."
        ],
        ref: [{"b":"The New Map","c":"34","n":"Oil Shock","v":1}],
        fn: "Preços do WTI: EIA. Corte de custos da indústria do xisto em cerca de metade: estimativa do setor (a conferir).",
        o: "no gráfico de preços, a queda abrupta de 2014–2016 testa a sobrevivência do tight oil frente ao cartel saudita.",
        hl: { c: ["Arábia Saudita", "Rússia"], b: ["Permian (Midland / Delaware)", "Williston (Bakken)", "Eagle Ford"] },
        ch: { m: "", f: "o", r: [2010, 2020], b: [2014, 2016], a: [[2014, "Guerra de preços OPEP"]], big: 1 }
      },
      {
        y: 2015,
        v: [-77.04, 38.90, 4.4],
        t: "Congresso derruba o veto de 40 anos",
        x: [
          "Desde a lei de 1975, os EUA não podiam exportar petróleo bruto, mas as restrições a derivados tinham sido retiradas por Reagan, sem que ninguém notasse. O veto ao bruto ficou como estava até o aparecimento do petróleo de xisto. À medida que os volumes subiam, crescia o coro para suspender.",
          "A virada veio em abril de 2015, quando a senadora Lisa Murkowski, presidente da Comissão de Energia do Senado, disse que o veto era “um regime de sanções contra nós mesmos”. Por que, perguntou, o governo suspendia as sanções ao petróleo iraniano, no acordo nuclear de 2015, mantendo as sanções ao petróleo americano? As refinarias do Golfo, equipadas para processar óleos pesados do Canadá, do México e da Venezuela, tinham dificuldade com o óleo ultraleve do Eagle Ford, do Bakken e do Permian.",
          "Em **18 de dezembro de 2015**, um acordo bipartidário no Congresso, atrelado a incentivos para energia solar e eólica, **revogou o veto**, depois de 40 anos. Navios carregados em Corpus Christi e Houston passaram a levar o petróleo americano a Europa e Ásia."
        ],
        ref: [{"b":"The New Map","c":"7","n":"The Shale Era","v":1}],
        fn: "Data da lei (18/12/2015) e pacote com renováveis: Congresso dos EUA.",
        o: "com o fim do veto em Washington, o Golfo do Texas torna-se plataforma de exportação marítima de WTI.",
        hl: { h: ["Complexo de Refino Corpus Christi (TX)", "Houston Ship Channel (TX)"], s: ["Golfo dos EUA → Europa (petróleo WTI)", "Golfo dos EUA → Ásia (petróleo)"] },
        ch: { m: "t", f: "o", r: [2012, 2022], a: [[2015, "Fim do veto"]] }
      }
    ]
  },

  {
    id: "c7",
    t: "Sabine Pass e a virada exportadora de GNL",
    sub: "2016–2021 · Terminais revertidos, Panamá ampliado e pandemia",
    ideia: "A partir de 2016, a reversão de terminais na Costa do Golfo, a ampliação do Canal do Panamá e os dutos do Permian transformaram os Estados Unidos em exportadores líquidos de energia, mesmo após o choque pandêmico de 2020.",
    L: { p: "a", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lLng", "lSea", "lFlow"] },
    s: [
      {
        y: 2016,
        v: [-93.87, 29.74, 5.8],
        t: "Sabine Pass embarca o primeiro GNL do Lower 48",
        x: [
          "Charif Souki cresceu em Beirute, filho de um correspondente da Newsweek, e chegou ao negócio do petróleo vindo de banco de investimento e restaurantes no Colorado. Não tinha cara de homem do petróleo. No começo dos anos 2000, acreditando que os EUA ficariam sem gás, levantou centenas de milhões de dólares para construir em Sabine Pass, na divisa entre Texas e Louisiana, um terminal para importar GNL.",
          "Em 2009 recebeu duas ligações, uma da Chesapeake, na ponta do xisto, e outra da Shell, com a mesma pergunta: dava para transformar o terminal em uma planta de exportação? Souki tinha apostado na escassez, e a escassez tinha acabado. Fez o contrário do que planejara. Depois de um investimento que chegou a US$ 20 bilhões, o primeiro navio de GNL americano saiu de Sabine Pass para o Brasil em **24 de fevereiro de 2016**.",
          "O contrato era novidade: o preço era ligado ao Henry Hub, o gás americano, e não ao petróleo, e o comprador podia revender a carga para onde quisesse. A partir dali, a cada poucos dias, um navio de quase 300 metros deixava o cais rumo ao resto do mundo, e o terminal foi seguido por Cove Point, Cameron, Freeport e Elba Island."
        ],
        ref: [{"b":"The New Map","c":"4","n":"The New Gas Exporter","v":1},{"b":"The Quest","c":"15","n":"Gas on Water","v":1}],
        fn: "Cove Point, Cameron, Freeport e Elba Island: DOE e FERC.",
        o: "Sabine Pass fica no canal entre Texas e Louisiana, alimentado diretamente pelo Henry Hub Feeder e pelas malhas do Golfo.",
        hl: { l: ["Sabine Pass LNG (LA)", "Cameron LNG (LA)", "Freeport LNG (TX)"], p: ["Henry Hub–Sabine Pass Feeder"], h: ["Henry Hub (Erath, Louisiana)"], c: ["Brasil"] },
        hc: "cheniere",
        ch: { m: "t", f: "g", r: [2014, 2022], a: [[2016, "Sabine Pass"]] }
      },
      {
        y: 2016,
        v: [-90.0, 20.0, 2.7],
        t: "Canal do Panamá ampliado abre a Ásia",
        x: [
          "Até 2016 poucos navios metaneiros modernos cabiam nas eclusas do Canal do Panamá, e a carga do Golfo rumo ao Japão ou à Coreia do Sul tinha de dar a volta pelo Cabo da Boa Esperança ou pelo Cabo Horn.",
          "Em **junho de 2016**, quatro meses depois da primeira carga de Sabine Pass, o Canal do Panamá ampliado, com eclusas novas para navios “neopanamax”, entrou em operação e passou a aceitar a grande maioria da frota de GNL do mundo. A viagem da Costa do Golfo ao Nordeste da Ásia ficou bem mais curta (a conferir com a Autoridade do Canal o número de dias poupados).",
          "Com o frete menor, compradores do Japão, da Coreia do Sul e da China assinaram contratos de longo prazo com projetos americanos, e os EUA passaram a competir pelo mercado asiático."
        ],
        ref: [{"b":"The New Map","c":"4","n":"The New Gas Exporter","v":0}],
        fn: "Eclusas e frota: Autoridade do Canal do Panamá.",
        o: "a rota marítima do Golfo dos EUA cruza o Caribe e o Canal do Panamá rumo ao Pacífico asiático.",
        hl: { s: ["Golfo dos EUA → Ásia via Panamá (GNL)", "Golfo dos EUA → América Latina (GNL)"], c: ["Japão", "Coreia do Sul", "China"], m: [[-79.9, 9.1, "Canal do Panamá ampliado (2016)"]] },
        ch: { m: "t", f: "g", r: [2014, 2022] }
      },
      {
        y: 2018,
        v: [-98.5, 29.5, 4.8],
        t: "Corpus Christi e o corredor de saída do Permian",
        x: [
          "A produção do Permian disparou, e o litoral do Texas não estava pronto. O veto às exportações de petróleo bruto tinha caído em 2015, mas faltavam dutos entre o oeste árido do estado e os portos do Golfo.",
          "Entre 2018 e 2020 uma onda de obras privadas ligou o Permian ao litoral. O terminal **Corpus Christi LNG**, da Cheniere, começou a exportar no fim de 2018, o primeiro projeto de GNL construído do zero. Os oleodutos **EPIC**, **Gray Oak**, **Permian Express** e **BridgeTex** fizeram de **Corpus Christi** o maior porto exportador de petróleo dos EUA.",
          "Gasodutos como o NET Mexico e o Valley Crossing levaram gás do sul do Texas direto à rede elétrica e à indústria do **México**, que se tornou o maior cliente do gás americano por duto."
        ],
        ref: [{"b":"The New Map","c":"5","n":"Closing and Opening: Mexico and Brazil","v":0}],
        fn: "Dutos e terminais: EIA, FERC e relatórios das empresas.",
        o: "Corpus Christi concentra tanto os terminais exportadores de petróleo do Permian quanto a planta de GNL e o corredor para o México.",
        hl: { h: ["Complexo de Refino Corpus Christi (TX)", "Houston Ship Channel (TX)"], l: ["Corpus Christi LNG (TX)"], p: ["EPIC / Gray Oak (Permian–Corpus Christi)", "Permian Express / BridgeTex", "NET Mexico / Valley Crossing"], c: ["México"] },
        ch: { m: "t", f: "o", r: [2015, 2023], a: [[2018, "Corpus Christi LNG"]] }
      },
      {
        y: 2019,
        v: [-103.05, 31.26, 5.4],
        t: "Preços negativos em Waha e disciplina de capital",
        x: [
          "Cada barril de petróleo de xisto extraído do Permian traz junto gás natural, o gás associado. Em 2018 e 2019 a produção de óleo disparou muito antes dos novos gasodutos para o litoral.",
          "Sem saída física, e com restrições à queima, o preço do gás em **Waha**, o ponto de negociação do oeste do Texas, caiu abaixo de zero em **2019**: os produtores pagavam para que as transportadoras levassem o gás. O alívio chegou com novos gasodutos, como o Permian Highway Pipeline, em 2021, e o Matterhorn Express, em 2024.",
          "Ao mesmo tempo, os investidores, cansados de anos de endividamento, passaram a cobrar das empresas de xisto **disciplina de capital**: gerar caixa, pagar dividendos e recomprar ações, em vez de crescer a qualquer custo."
        ],
        ref: [],
        fn: "Fontes: EIA, Federal Reserve Bank of Dallas e relatórios das empresas (Yergin não trata do episódio).",
        o: "Waha Hub fica no coração da Bacia Permian, ponto de partida do Permian Highway Pipeline e do Matterhorn Express para o Golfo.",
        hl: { h: ["Waha Hub (Permian, TX)"], p: ["Permian Highway Pipeline (PHP)", "Matterhorn Express (Permian–Golfo)", "El Paso Natural Gas (Permian–CA)"], b: ["Permian (Midland / Delaware)"] },
        ch: { m: "b", f: "g", r: [2015, 2024], k: "Permian (Midland / Delaware)" }
      },
      {
        y: 2019,
        v: [-94.0, 32.0, 3.3],
        t: "EUA tornam-se exportadores líquidos totais",
        x: [
          "Desde 1953 os EUA consumiam mais energia do que produziam, e fechavam a conta com importações líquidas de petróleo e derivados.",
          "Em **2019**, na média do ano, pela primeira vez em 67 anos, os EUA exportaram mais energia do que importaram, somando petróleo bruto, derivados, GNL, gás por duto e carvão. O país seguiu importando muito petróleo pesado do Canadá, mas compensou com embarques de petróleo leve, derivados e gás.",
          "Segundo Yergin, o petróleo de xisto tinha reposicionado os EUA no mapa: em quatro anos de OPEP+, de 2016 a 2020, a produção americana de petróleo tinha subido 60%, o que os colocou como o primeiro produtor do mundo."
        ],
        ref: [{"b":"The New Map","c":"36","n":"The Plague","v":1},{"b":"The New Map","c":"8","n":"The Rebalancing of Geopolitics","v":0}],
        fn: "Balança energética: EIA (Monthly Energy Review).",
        o: "no gráfico de comércio exterior, observe as barras de exportação de petróleo e gás superando o saldo importador no fim da década de 2010.",
        hl: { c: ["Canadá", "México", "Países Baixos", "Coreia do Sul", "Japão", "Brasil"], h: ["LOOP — Louisiana Offshore Oil Port", "Houston Ship Channel (TX)"] },
        ch: { m: "t", f: "o", r: [2010, 2024], a: [[2019, "Exportador líquido"]], big: 1 }
      },
      {
        y: 2020,
        v: [-96.77, 35.98, 4.8],
        t: "WTI negativo na pandemia e recuperação rápida",
        x: [
          "A pandemia derrubou a demanda de petróleo em poucas semanas. Em abril de 2020 a queda era de 27 milhões de barris por dia, mais de um quarto do consumo mundial. E o mercado, que já estava abalado pelo coronavírus, sofreu antes um golpe político: em **6 de março**, em Viena, a Arábia Saudita e a Rússia não chegaram a acordo sobre novos cortes, e a OPEP+ explodiu. Os sauditas anunciaram que iriam produzir de 9,7 para 12,3 milhões de barris por dia. Começava uma guerra de preços.",
          "Em abril, depois de uma mediação de Washington, a OPEP+ fechou o maior corte de oferta da história. Não foi suficiente. Os tanques foram enchendo, e em **20 de abril** o contrato futuro do WTI para maio, a poucas horas do vencimento, fechou em **−US$ 37,63**: quem tinha de receber o petróleo, sem lugar para guardá-lo, pagava para se livrar do contrato.",
          "A indústria americana de xisto cortou a produção por conta própria (os maiores cortes de mercado foram nos EUA e no Canadá), mas voltou em 2021 com balanços muito mais enxutos e com poços já perfurados e ainda não completados (os DUCs) para acelerar."
        ],
        ref: [{"b":"The New Map","c":"36","n":"The Plague","v":1}],
        fn: "Fechamento de −US$ 37,63: CME e EIA.",
        o: "Cushing concentrou o gargalo físico mundial de estocagem no colapso de abril de 2020.",
        hl: { h: ["Cushing (Oklahoma — Hub WTI)"], b: ["Permian (Midland / Delaware)", "Williston (Bakken)"] },
        ch: { m: "", f: "o", r: [2016, 2023], b: [2020, 2020], a: [[2020, "WTI −US$ 37,63"]], big: 1 }
      }
    ]
  },

  {
    id: "c8",
    t: "Maior produtor e exportador global",
    sub: "2022–hoje · Crise europeia, consolidação no Permian e liderança de GNL",
    ideia: "A guerra na Ucrânia transformou o GNL e o petróleo americanos na âncora energética da Europa; na sequência, megafusões consolidaram o Permian e levaram os EUA à liderança mundial simultânea em óleo, gás e GNL.",
    L: { p: "a", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lLng", "lBas", "lSea", "lFlow"] },
    s: [
      {
        y: 2022,
        v: [-40.0, 38.0, 1.8],
        t: "Guerra na Ucrânia faz do GNL dos EUA âncora da Europa",
        x: [
          "Quando a Rússia invadiu a Ucrânia, em **fevereiro de 2022**, a Europa descobriu o tamanho da própria dependência: uma parte grande do gás que aquecia casas e movia fábricas vinha por gasoduto de Moscou. Ao longo do ano os fluxos foram sendo cortados, e em setembro as explosões no Nord Stream fecharam de vez essa porta. Os governos europeus passaram a procurar gás em qualquer lugar do mundo, e rápido.",
          "Os terminais americanos já existiam, e foi para eles que a Europa se virou. Cargas de GNL que antes iam para a Ásia foram redirecionadas a Roterdã, ao Reino Unido, à França e à Espanha, e a Alemanha, que não tinha um único terminal de regaseificação, montou unidades flutuantes em poucos meses. Segundo a EIA, mais de 60% do GNL exportado pelos EUA em 2022 foi para a Europa. Washington, por sua vez, proibiu a importação de petróleo russo em março, e em 2023 o WTI Midland entrou na cesta que forma o preço do Brent.",
          "Para o leitor de Yergin, o desfecho tem uma ironia: o gás de xisto, que parecia apenas uma solução para a indústria americana, virou instrumento de política externa. Em *The New Map*, Yergin trata dessa mudança de lugar dos EUA no mapa como uma das grandes transformações da década anterior; a invasão de 2022 veio depois do livro e é história recente, sem capítulo correspondente."
        ],
        ref: [{"b":"The New Map","c":"8","n":"The Rebalancing of Geopolitics (contexto)","v":0}],
        fn: "EIA (destino do GNL dos EUA em 2022), Comissão Europeia e S&P Global Platts (WTI Midland no Dated Brent, jun. 2023). Percentual exato a conferir antes de usar em apresentação.",
        o: "siga as rotas marítimas atlânticas ligando o cinturão de GNL e WTI do Golfo dos EUA diretamente aos portos europeus.",
        hl: {
          c: ["Alemanha", "Países Baixos", "Reino Unido", "Rússia"],
          l: ["Sabine Pass LNG (LA)", "Corpus Christi LNG (TX)", "Cameron LNG (LA)", "Freeport LNG (TX)", "Calcasieu Pass LNG (LA)"],
          s: ["Golfo dos EUA → Europa (GNL)", "Golfo dos EUA → Europa (petróleo WTI)"]
        },
        ch: { m: "t", f: "g", r: [2018, 2025], a: [[2022, "Crise na Europa"]], big: 1 }
      },
      {
        y: 2022,
        v: [-93.45, 29.88, 5.2],
        t: "Liberação histórica da SPR contém a disparada",
        x: [
          "No começo de 2022 o barril chegou perto de US$ 130 e a gasolina passou de US$ 5 o galão nos postos americanos. Era ano de eleição legislativa, e o governo de **Joe Biden** queria um alívio rápido que não dependesse de nenhuma sonda nova.",
          "A resposta foi abrir a **Reserva Estratégica de Petróleo (SPR)**, as cavernas de sal no Texas e na Louisiana criadas depois do embargo de 1973 justamente para uma emergência assim. Em março o governo anunciou a venda de cerca de **180 milhões de barris**, a um ritmo de até 1 milhão de barris por dia, a maior liberação já feita. Com isso os estoques caíram para perto de 350 milhões de barris, o menor nível desde o começo dos anos 1980.",
          "A medida ajudou a segurar o preço no verão, mas deixou um efeito colateral: a reserva ficou mais vazia justamente quando o mundo estava mais tenso. Nos anos seguintes o governo passou a recomprar petróleo aos poucos, e a discussão sobre o tamanho certo da reserva voltou ao debate de segurança energética."
        ],
        ref: [{"b":"The Prize","c":"37","n":"Crisis in the Gulf (origem da SPR e uso em 1991)","v":0}],
        fn: "DOE/Office of Petroleum Reserves e EIA (volume liberado e nível de estoque). Ano do menor nível histórico a conferir (1983 ou 1984 conforme a série).",
        o: "as quatro cavernas de sal da SPR no Texas e na Louisiana estão ligadas diretamente aos polos de refino do Houston Ship Channel e Port Arthur.",
        hl: { h: ["Reserva Estratégica — SPR (TX/LA)", "Houston Ship Channel (TX)", "Motiva Port Arthur (TX)"] },
        ch: { m: "", f: "o", r: [2018, 2025], a: [[2022, "SPR −180 Mbbl"]] }
      },
      {
        y: 2023,
        v: [-102.5, 31.9, 5.3],
        t: "Megafusões consolidam o Permian e Haynesville",
        x: [
          "Depois de mais de uma década de xisto, os melhores trechos do Permian já estavam mapeados e perfurados. O que sobrava era trabalho de escala: poços cada vez mais longos, em áreas contínuas, com custo baixo e capital barato. Quem tinha as melhores áreas e o balanço mais forte passou a comprar o vizinho.",
          "Entre 2023 e 2024 a indústria fez uma onda de fusões comparável à dos anos 1990. A **ExxonMobil** comprou a **Pioneer** por cerca de US$ 60 bilhões, a mesma Pioneer que em 2011 tinha decidido apostar nos poços horizontais do Permian. A **Chevron** fechou a compra da **Hess**, a **Occidental** comprou a **CrownRock**, a **ConocoPhillips** comprou a **Marathon Oil**, e a **Diamondback** se uniu à **Endeavor**. No gás, a **Chesapeake** e a **Southwestern** formaram a **Expand Energy**.",
          "A leitura histórica é quase um círculo. O xisto nasceu nas mãos de independentes como Mitchell e Pioneer, que as grandes empresas tinham ignorado. Duas décadas depois, as grandes voltaram para comprá-las. Na prática, o petróleo americano ficou mais concentrado e mais disciplinado com o capital, e menos disposto a crescer a qualquer custo."
        ],
        ref: [{"b":"The New Map","c":"7","n":"The Shale Era (origem da Pioneer, contexto)","v":0}],
        fn: "Comunicados das empresas e SEC (valores e datas de fechamento das operações). Chevron–Hess só fechou em 2025, depois de arbitragem; conferir antes de citar a data.",
        o: "a onda de consolidação concentra-se no Permian (Midland e Delaware) e nos grandes polos de gás de Haynesville e Marcellus.",
        hl: { b: ["Permian (Midland / Delaware)", "Haynesville", "Apalaches (Marcellus / Utica)"], f: ["Permian — Bacia Midland", "Permian — Bacia Delaware", "Haynesville–Bossier"] },
        hc: "exxon",
        ch: { m: "e", f: "o", r: [2018, 2025], k: ["exxon", "chevron", "conocophillips", "diamondback"] }
      },
      {
        y: 2024,
        v: [-96.5, 31.0, 3.8],
        t: "EUA atingem recorde de 20 Mbpd de óleo (13 de bruto)",
        x: [
          "Em 2018 os EUA já tinham ultrapassado a Arábia Saudita e a Rússia como maior produtor de petróleo do mundo. O que mudou depois foi a margem. Pelo Energy Institute, a produção de óleo (bruto, condensado e líquidos de gás natural, a mesma conta do gráfico) chegou a 19,4 milhões de barris por dia em 2023 e a **20,3 milhões em 2024**, um recorde para qualquer país. Só de petróleo bruto e condensado de campo, a EIA conta 12,9 milhões em 2023 e 13,2 milhões em 2024.",
          "O mais curioso é que isso veio com menos sondas do que em 2014 ou 2018. Poços laterais de três a cinco quilômetros, fraturas em várias etapas e anos de aprendizado fizeram cada sonda render muito mais. O **Permian** responde por quase metade do óleo americano, e o Golfo do México ganhou fôlego com projetos como **Mad Dog 2 (Argos)**, **Whale** e **Anchor**, este último em águas profundas.",
          "Os EUA produzem hoje bem mais petróleo bruto do que a Arábia Saudita ou a Rússia, e a diferença é de vários milhões de barris por dia. Quem leu Yergin lembra o ponto de partida: em 2007 a produção do Permian estava em 850 mil barris por dia, a menor em décadas, e tudo parecia em declínio. Em *The New Map*, Yergin conta essa virada, do declínio ao novo recorde, no capítulo sobre a era do xisto."
        ],
        ref: [{"b":"The New Map","c":"7","n":"The Shale Era","v":0},{"b":"The New Map","c":"2","n":"The \"Discovery\" of Shale Oil","v":1}],
        fn: "Energy Institute, Statistical Review 2026, para a produção de óleo; EIA (Monthly Energy Review / Petroleum Supply Monthly) para o petróleo bruto de 2023 e 2024; BOEM para os projetos do Golfo. Ano de primeira produção de Anchor a conferir.",
        o: "no gráfico Mundo e no gráfico de bacias, os EUA lideram isoladamente com a Bacia Permian muito à frente de qualquer outra província.",
        hl: { b: ["Permian (Midland / Delaware)", "Golfo do México (Offshore)"], f: ["Permian — Bacia Midland", "Permian — Bacia Delaware", "Mad Dog / Argos", "Whale / Anchor"] },
        hc: "chevron",
        ch: { m: "w", f: "o", r: [2010, 2025], big: 1 }
      },
      {
        y: 2024,
        v: [-92.0, 29.3, 5.4],
        t: "Liderança mundial em GNL e novos projetos no Golfo",
        x: [
          "O gás de xisto também mudou de lado no mercado externo. Depois de Sabine Pass, vieram Cameron, Freeport, Corpus Christi, Calcasieu Pass e outros, e a capacidade americana de liquefação cresceu a ponto de, em **2023**, os EUA passarem o Catar e a Austrália e se tornarem o **maior exportador de GNL do mundo**.",
          "A fila de novos projetos continuou na Louisiana e no Texas. A **Venture Global** colocou o **Calcasieu Pass** em operação em 2022 e iniciou as primeiras cargas de **Plaquemines**, ao sul de Nova Orleans, no fim de 2024. O **Golden Pass**, sociedade da QatarEnergy com a ExxonMobil, segue em construção perto de Sabine Pass, e as empresas falavam em início de operação em 2026 (a conferir).",
          "A política foi pendular. Em janeiro de 2024 o governo Biden suspendeu a aprovação de novas licenças de exportação para rever o impacto climático. Em 2025, já com **Donald Trump** de volta à Casa Branca, o Departamento de Energia retomou as autorizações. Para quem compra, a mensagem prática é que o gás americano, indexado ao Henry Hub, passou a ser uma peça fixa do mercado global e não uma sobra ocasional."
        ],
        ref: [{"b":"The New Map","c":"4","n":"The New Gas Exporter","v":1},{"b":"The Quest","c":"16","n":"The Natural Gas Revolution","v":0}],
        fn: "EIA (liderança em GNL em 2023), DOE (pausa de jan. 2024 e retomada em 2025) e comunicados da Venture Global e da QatarEnergy. Status do Golden Pass a conferir.",
        o: "o cinturão de nove terminais exportadores de GNL estende-se de Corpus Christi (TX) e Louisiana até Cove Point (MD) e Elba Island (GA).",
        hl: { l: ["Plaquemines LNG (LA)", "Calcasieu Pass LNG (LA)", "Golden Pass LNG (TX)", "Sabine Pass LNG (LA)", "Corpus Christi LNG (TX)"], s: ["Golfo dos EUA → Europa (GNL)", "Golfo dos EUA → Ásia via Panamá (GNL)"] },
        hc: "venture",
        ch: { m: "t", f: "g", r: [2016, 2025], big: 1 }
      },
      {
        y: 2025,
        v: [-98.0, 42.0, 2.7],
        t: "Mountain Valley, Willow e os limites da transição",
        x: [
          "Os EUA são, ao mesmo tempo, a maior potência de petróleo e gás do planeta e um grande investidor em energia limpa, desde a lei de 2022 chamada *Inflation Reduction Act (IRA)*. Essa dupla identidade aparece em disputas muito concretas sobre onde passa um duto ou quem recebe uma licença de perfuração.",
          "O **Mountain Valley Pipeline**, que leva gás dos Apalaches para a Virgínia, passou anos travado na Justiça e só entrou em operação em **2024**, depois de o Congresso ter intervindo para destravar as licenças. No Alasca, o projeto **Willow**, da **ConocoPhillips**, na reserva NPR-A, a oeste de Prudhoe Bay, foi aprovado pelo governo federal em 2023 e começou as obras logo depois. Em 2025, o novo governo passou a priorizar a abertura de mais áreas e licenças para óleo, gás e GNL.",
          "Um fio liga essa disputa às paradas anteriores do atlas: Prudhoe Bay, Keystone, o xisto. Cada nova fronteira americana de energia vem com uma briga de licença e de meio ambiente. O que mudou em 2025 é a demanda: os centros de dados de IA e a reindustrialização estão fazendo a eletricidade e o gás subirem na lista de prioridades do país."
        ],
        ref: [],
        fn: "FERC e Congresso (Mountain Valley, 2023–24), DOI/BLM (Willow, 2023), EIA (demanda de eletricidade de centros de dados). Sem cobertura de Yergin; conferir datas das ações de 2025.",
        o: "observe os dois extremos geográficos dos debates recentes de infraestrutura: o gasoduto Mountain Valley nos Apalaches e o projeto Willow no Ártico do Alasca.",
        hl: { p: ["Mountain Valley Pipeline (MVP)"], f: ["Alpine / Willow (NPR-A)", "Marcellus (Pensilvânia / WV)"], b: ["Apalaches (Marcellus / Utica)", "North Slope (Alasca)"] },
        hc: "conocophillips",
        ch: { m: "", f: "o", r: [2015, 2025], a: [[2024, "20,3 Mbpd (bruto: 13,2)"]] }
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
